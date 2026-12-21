
import { useEffect, useState } from "react";
import { useParams, useNavigate } from "react-router-dom";
import { Draggable, Droppable } from "@hello-pangea/dnd";
import { BoardLabelsContext } from "../components/cardDetails/BoardLabelsContext";


import { getBoard } from "../api/boards";


import {
    getLists,
    createList,
    updateList,
    deleteList
} from "../api/lists";

import { getToken } from "../utils/tokenStorage";

import BoardHeader from "../components/boards/BoardHeader";
// ===== MEMBER 2 (Hla): NEW imports (Share button + real-time handlers for the board events) =====
import ShareBoard from "../components/boards/ShareBoard";
import { createBoardHandlers } from "../components/boards/boardSocketHandlers";
import useAuth from "../hooks/useAuth";
// ===== END MEMBER 2 =====
import AddCard from "../components/cards/AddCard";
import DroppableCards from "../components/cards/DroppableCards";
import CardDragContext from "../components/cards/CardDragContext";
import EditCard from "../components/cards/EditCard";
import DeleteCard from "../components/cards/DeleteCard";
import CardDetailsPanel from "../components/cardDetails/CardDetailsPanel";



import useBoardSocket from "../hooks/useBoardSocket";
import getErrorMessage from "../utils/getErrorMessage";
import "./board.css";

export default function BoardPage() {
    const { boardId } = useParams();
    const navigate = useNavigate();
    const token = getToken();

    // ===== MEMBER 2 (Hla): NEW - the logged-in user, needed by the board socket handlers =====
    const { user } = useAuth();
    // ===== END MEMBER 2 =====

    const [board, setBoard] = useState(null);
    const [lists, setLists] = useState([]);

    const [newListTitle, setNewListTitle] = useState("");

    const [editingListId, setEditingListId] = useState(null);
    const [editListTitle, setEditListTitle] = useState("");

    const [selectedCard, setSelectedCard] = useState(null);

    const [isMoving, setIsMoving] = useState(false);
    const [loading, setLoading] = useState(true);
    const [error, setError] = useState("");

    // Load Board and Lists
    useEffect(() => {
        async function loadBoard() {
            try {
                const [boardData, listsData] = await Promise.all([
                    getBoard(boardId),
                    getLists(boardId)
                ]);

                setBoard(boardData);

                setLists(
                    listsData.map((list) => ({
                        ...list,
                        cards: list.cards || []
                    }))
                );
            } catch (err) {
                setError(getErrorMessage(err));
            } finally {
                setLoading(false);
            }
        }

        loadBoard();
    }, [boardId]);

    // Socket Events
    useBoardSocket(boardId, {

        // ===== MEMBER 2 (Hla): NEW - board events (board:updated, board:memberAdded, board:memberRemoved) =====
        // They replace the board in state, so the title and the members update live.
        // If the removed member is the current user, they are sent back to /boards.
        ...createBoardHandlers({
            setBoard,
            myId: user?._id || user?.id,
            onRemoved: () => navigate("/boards")
        }),
        // ===== END MEMBER 2 =====

        // Lists Events

        "list:created": (newList) => {
            setLists((prev) =>
                prev.some((list) => list._id === newList._id)
                    ? prev
                    : [...prev, { ...newList, cards: newList.cards || [] }]
            );
        },

        "list:updated": (updatedList) => {
            setLists((prev) =>
                prev.map((list) =>
                    list._id === updatedList._id
                        ? { ...updatedList, cards: list.cards }
                        : list
                )
            );
        },

        "list:deleted": (deletedList) => {
            setLists((prev) =>
                prev.filter((list) => list._id !== deletedList._id)
            );
        },

        "list:moved": (updatedLists) => {
            setLists((prev) =>
                updatedLists.map((updatedList) => ({
                    ...updatedList,
                    cards:
                        prev.find((list) => list._id === updatedList._id)?.cards || []
                }))
            );
        },

        // Cards Events

        "card:created": (newCard) => {
            setLists((prev) =>
                prev.map((list) =>
                    list._id === newCard.list
                        ? {
                            ...list,
                            cards: [
                                ...(list.cards || []).filter(
                                    (card) => card._id !== newCard._id
                                ),
                                newCard
                            ]
                        }
                        : list
                )
            );
        },

        "card:updated": (updatedCard) => {
            setLists((prev) =>
                prev.map((list) => ({
                    ...list,
                    cards: (list.cards || []).map((card) =>
                        card._id === updatedCard._id ? updatedCard : card
                    )
                }))
            );

            setSelectedCard((prev) =>
                prev?._id === updatedCard._id ? updatedCard : prev
            );
        },

        "card:deleted": (deletedCard) => {
            setLists((prev) =>
                prev.map((list) => ({
                    ...list,
                    cards: (list.cards || []).filter(
                        (card) => card._id !== deletedCard.id
                    )
                }))
            );

            setSelectedCard((prev) =>
                prev?._id === deletedCard.id ? null : prev
            );
        },

        "card:moved": (movedCard) => {
            setLists((prev) => {
                const newLists = prev.map((list) => ({
                    ...list,
                    cards: (list.cards || []).filter(
                        (card) => card._id !== movedCard._id
                    )
                }));

                return newLists.map((list) =>
                    list._id === movedCard.list
                        ? {
                            ...list,
                            cards: [...list.cards, movedCard].sort(
                                (a, b) => a.position - b.position
                            )
                        }
                        : list
                );
            });
        },

        // Comments Events

        "comment:created": (newComment) => {
            setLists((prev) =>
                prev.map((list) => ({
                    ...list,
                    cards: (list.cards || []).map((card) =>
                        card._id === newComment.card
                            ? {
                                ...card,
                                commentsCount: (card.commentsCount || 0) + 1
                            }
                            : card
                    )
                }))
            );
        },

        "comment:deleted": (deletedComment) => {
            setLists((prev) =>
                prev.map((list) => ({
                    ...list,
                    cards: (list.cards || []).map((card) =>
                        card._id === deletedComment.card
                            ? {
                                ...card,
                                commentsCount: Math.max(
                                    0,
                                    (card.commentsCount || 0) - 1
                                )
                            }
                            : card
                    )
                }))
            );
        }
    });

    // Add List
    async function handleAddList(e) {
        e.preventDefault();

        if (!newListTitle.trim()) return;

        try {
            const newList = await createList(boardId, newListTitle.trim());

            setLists((prev) =>
                prev.some((list) => list._id === newList._id)
                    ? prev
                    : [...prev, { ...newList, cards: newList.cards || [] }]
            );

            setNewListTitle("");
            setError("");
        } catch (err) {
            setError(getErrorMessage(err));
        }
    }

    // Edit List
    function handleEditList(list) {
        setEditingListId(list._id);
        setEditListTitle(list.title);
    }

    // Save List
    async function handleSaveList(listId) {
        if (!editListTitle.trim()) {
            setError("List title is required");
            return;
        }

        try {
            const updatedList = await updateList(
                listId,
                editListTitle.trim()
            );

            setLists((prev) =>
                prev.map((list) =>
                    list._id === listId
                        ? { ...list, title: updatedList.title }
                        : list
                )
            );

            setEditingListId(null);
            setEditListTitle("");
            setError("");
        } catch (err) {
            setError(getErrorMessage(err));
        }
    }

    // Delete List
    async function handleDeleteList(listId) {
        const confirmed = window.confirm(
            "Are you sure you want to delete this list and all its cards?"
        );

        if (!confirmed) return;

        try {
            await deleteList(listId);

            setLists((prev) =>
                prev.filter((list) => list._id !== listId)
            );

            setEditingListId(null);
            setError("");
        } catch (err) {
            setError(getErrorMessage(err));
        }
    }

    // Open Card
    function handleOpenCard(card) {
        setSelectedCard(card);
    }

    // Add Card
    function handleCardAdded(listId, card) {
        setLists((prev) =>
            prev.map((list) =>
                list._id === listId
                    ? {
                        ...list,
                        cards: [
                            ...(list.cards || []).filter(
                                (item) => item._id !== card._id
                            ),
                            card
                        ]
                    }
                    : list
            )
        );
    }

    // Update Card
    function handleCardUpdated(updatedCard) {
        setLists((prev) =>
            prev.map((list) => ({
                ...list,
                cards: (list.cards || []).map((card) =>
                    card._id === updatedCard._id ? updatedCard : card
                )
            }))
        );

        setSelectedCard(updatedCard);
    }

    // Delete Card
    function handleCardDeleted(cardId) {
        setLists((prev) =>
            prev.map((list) => ({
                ...list,
                cards: (list.cards || []).filter(
                    (card) => card._id !== cardId
                )
            }))
        );

        setSelectedCard(null);
    }

    if (loading) return <p>Loading board...</p>;
    if (error && !board) return <p>{error}</p>;
    if (!board) return <p>Board not found.</p>;

    return (
        <div className="board-page">

            {/* ===== MEMBER 2 (Hla): CHANGED - the header and the new Share button sit side by side ===== */}
            <div style={{ display: "flex", alignItems: "center", justifyContent: "space-between", gap: 12 }}>
                <BoardHeader
                    board={board}
                    onUpdated={setBoard}
                    onDeleted={() => navigate("/boards")}
                />

                {/* Share dialog: invite members by email, list members, remove members (owner only) */}
                <ShareBoard board={board} onChange={setBoard} />
            </div>
            {/* ===== END MEMBER 2 ===== */}

            {error && <p className="board-error">{error}</p>}
                                  <BoardLabelsContext.Provider
                value={{ labels: board.labels || [], members: board.members || [] }}
            >  
            <CardDragContext

                            
                lists={lists}
                setLists={setLists}
                token={token}
                isMoving={isMoving}
                setIsMoving={setIsMoving}
            >
                <div className="board-lists">

                    <Droppable
                        droppableId="board-lists"
                        type="LIST"
                        direction="horizontal"
                    >
                        {(provided) => (
                            <div
                                className="lists-droppable"
                                ref={provided.innerRef}
                                {...provided.droppableProps}
                            >
                                {lists.map((list, index) => (
                                    <Draggable
                                        key={list._id}
                                        draggableId={list._id}
                                        index={index}
                                        isDragDisabled={isMoving}
                                    >
                                        {(dragProvided) => (
                                            <div
                                                className="board-list"
                                                ref={dragProvided.innerRef}
                                                {...dragProvided.draggableProps}
                                            >
                                                <div className="list-heading">

                                                    {editingListId === list._id ? (
                                                        <div className="edit-list-form">
                                                            <input
                                                                value={editListTitle}
                                                                onChange={(e) =>
                                                                    setEditListTitle(e.target.value)
                                                                }
                                                                autoFocus
                                                            />

                                                            <button
                                                                type="button"
                                                                onClick={() =>
                                                                    handleSaveList(list._id)
                                                                }
                                                            >
                                                                Save
                                                            </button>

                                                            <button
                                                                type="button"
                                                                onClick={() => {
                                                                    setEditingListId(null);
                                                                    setEditListTitle("");
                                                                }}
                                                            >
                                                                Cancel
                                                            </button>
                                                        </div>
                                                    ) : (
                                                        <>
                                                            <h3
                                                                {...dragProvided.dragHandleProps}
                                                            >
                                                                {list.title}
                                                            </h3>

                                                            <div className="list-actions">
                                                                <button
                                                                    type="button"
                                                                    onClick={() =>
                                                                        handleEditList(list)
                                                                    }
                                                                >
                                                                    Edit
                                                                </button>

                                                                <button
                                                                    type="button"
                                                                    onClick={() =>
                                                                        handleDeleteList(list._id)
                                                                    }
                                                                >
                                                                    Delete
                                                                </button>
                                                            </div>
                                                        </>
                                                    )}

                                                </div>

                                                <DroppableCards
                                                    listId={list._id}
                                                    cards={list.cards || []}
                                                    onOpen={handleOpenCard}
                                                    isMoving={isMoving}
                                                />

                                                <AddCard
                                                    listId={list._id}
                                                    token={token}
                                                    onCardAdded={(card) =>
                                                        handleCardAdded(list._id, card)
                                                    }
                                                />
                                            </div>
                                        )}
                                    </Draggable>
                                ))}

                                {provided.placeholder}
                            </div>
                        )}
                    </Droppable>

                    <form
                        onSubmit={handleAddList}
                        className="add-list-form"
                    >
                        <input
                            type="text"
                            placeholder="Enter list title..."
                            value={newListTitle}
                            onChange={(e) => setNewListTitle(e.target.value)}
                        />

                        <button type="submit">Add list</button>
                    </form>

                </div>
            </CardDragContext>
                        </BoardLabelsContext.Provider>
            
            

            {selectedCard && (
                <div className="card-modal">
                    <div className="card-modal-content">

                        <button
                            type="button"
                            onClick={() => setSelectedCard(null)}
                        >
                            Close
                        </button>

                        <h2>Card details</h2>
                        <EditCard
                            key={selectedCard._id}
                            card={selectedCard}
                            token={token}
                            onCardUpdated={(updatedCard) => {
                                handleCardUpdated(updatedCard);
                                setSelectedCard(null);
                            }}
                        >
                            <CardDetailsPanel
                                card={selectedCard}
                                board={board}
                                onCardUpdated={handleCardUpdated}
                                onLabelsUpdated={(labels) =>
                                    setBoard((prev) => ({ ...prev, labels }))
                                }
                            />
                        </EditCard>
                        <DeleteCard
                            cardId={selectedCard._id}
                            token={token}
                            onCardDeleted={handleCardDeleted}
                        />

                    </div>
                </div>
            )}

        </div>
    );
}