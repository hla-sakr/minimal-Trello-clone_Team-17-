import { useEffect, useState } from "react";
import { useParams, useNavigate, useLocation } from "react-router-dom";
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
import ConfirmDialog from "../components/boards/ConfirmDialog";
import { backgroundOf } from "../components/boards/boardBackgrounds";

// MEMBER 2: Board sharing and board-related event handlers.
import ShareBoard from "../components/boards/ShareBoard";
import { createBoardHandlers } from "../components/boards/boardSocketHandlers";
import useAuth from "../hooks/useAuth";
// END MEMBER 2

// Import components responsible for displaying and managing Cards.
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
    // Get the Board ID from the URL.
    const { boardId } = useParams();

    // Used to navigate to another page.
    const navigate = useNavigate();

    // Used to read data passed from the search bar.
    const location = useLocation();

    // Get the authentication token from storage.
    const token = getToken();

    // MEMBER 2: Get the currently logged-in user.
    const { user } = useAuth();
    // END MEMBER 2

    // Store the Board and its Lists.
    const [board, setBoard] = useState(null);
    const [lists, setLists] = useState([]);

    // Store the title entered when creating a new List.
    const [newListTitle, setNewListTitle] = useState("");

    // Store the List being edited and its new title.
    const [editingListId, setEditingListId] = useState(null);
    const [editListTitle, setEditListTitle] = useState("");

    // Store the Card currently opened in the details panel.
    const [selectedCard, setSelectedCard] = useState(null);

    // Store the ID of the List waiting for deletion confirmation.
    const [listToDelete, setListToDelete] = useState(null);

    // Prevent dragging while another move operation is running.
    const [isMoving, setIsMoving] = useState(false);

    // Track loading and error states.
    const [loading, setLoading] = useState(true);
    const [error, setError] = useState("");

    // Load the Board and its Lists when the page opens or boardId changes.
    useEffect(() => {
        async function loadBoard() {
            try {
                // Send both requests at the same time instead of waiting for each one.
                const [boardData, listsData] = await Promise.all([
                    getBoard(boardId),
                    getLists(boardId)
                ]);

                setBoard(boardData);

                // Make sure every List has a cards array.
                setLists(
                    listsData.map((list) => ({
                        ...list,
                        cards: list.cards || []
                    }))
                );

                // MEMBER 2: Opened from the search bar on a card, so show that card's details.
                const openCardId = location.state?.openCardId;
                if (openCardId) {
                    const card = listsData
                        .flatMap((list) => list.cards || [])
                        .find((c) => c._id === openCardId);
                    if (card) setSelectedCard(card);
                }
                // END MEMBER 2
            } catch (err) {
                // Display a readable error message if loading fails.
                setError(getErrorMessage(err));
            } finally {
                // Stop the loading state whether the request succeeds or fails.
                setLoading(false);
            }
        }

        loadBoard();
    }, [boardId]);

    // Listen for real-time updates from other users on this Board.
    useBoardSocket(boardId, {

        // MEMBER 2: Handle Board-related socket events.
        ...createBoardHandlers({
            setBoard,
            myId: user?._id || user?.id,
            onRemoved: () => navigate("/boards")
        }),
        // END MEMBER 2

        // Add a new List when the server sends a creation event.
        "list:created": (newList) => {
            setLists((prev) =>
                // Prevent adding the same List more than once.
                prev.some((list) => list._id === newList._id)
                    ? prev
                    : [...prev, { ...newList, cards: newList.cards || [] }]
            );
        },

        // Update the changed List while keeping its existing Cards.
        "list:updated": (updatedList) => {
            setLists((prev) =>
                prev.map((list) =>
                    list._id === updatedList._id
                        ? { ...updatedList, cards: list.cards }
                        : list
                )
            );
        },

        // Remove the deleted List from the UI.
        "list:deleted": (deletedList) => {
            setLists((prev) =>
                prev.filter((list) => list._id !== deletedList._id)
            );
        },

        // Update the order of Lists after a move event.
        "list:moved": (updatedLists) => {
            setLists((prev) =>
                updatedLists.map((updatedList) => ({
                    ...updatedList,
                    // Keep the Cards belonging to each List.
                    cards:
                        prev.find((list) => list._id === updatedList._id)?.cards || []
                }))
            );
        },

        // Add a new Card to the List specified by the server event.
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

        // Update the Card wherever it appears in the Lists.
        "card:updated": (updatedCard) => {
            setLists((prev) =>
                prev.map((list) => ({
                    ...list,
                    cards: (list.cards || []).map((card) =>
                        card._id === updatedCard._id ? updatedCard : card
                    )
                }))
            );

            // Also update the Card if its details panel is currently open.
            setSelectedCard((prev) =>
                prev?._id === updatedCard._id ? updatedCard : prev
            );
        },

        // Remove the deleted Card from all Lists.
        "card:deleted": (deletedCard) => {
            setLists((prev) =>
                prev.map((list) => ({
                    ...list,
                    cards: (list.cards || []).filter(
                        (card) => card._id !== deletedCard.id
                    )
                }))
            );

            // Close the details panel if it belongs to the deleted Card.
            setSelectedCard((prev) =>
                prev?._id === deletedCard.id ? null : prev
            );
        },

        // Move a Card from its old List to its new List.
        "card:moved": (movedCard) => {
            setLists((prev) => {
                // First remove the Card from all Lists.
                const newLists = prev.map((list) => ({
                    ...list,
                    cards: (list.cards || []).filter(
                        (card) => card._id !== movedCard._id
                    )
                }));

                // Then add it to the destination List and sort by position.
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

        // Increase the Card's comments count when a comment is created.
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

        // Decrease the Card's comments count when a comment is deleted.
        "comment:deleted": (deletedComment) => {
            setLists((prev) =>
                prev.map((list) => ({
                    ...list,
                    cards: (list.cards || []).map((card) =>
                        card._id === deletedComment.card
                            ? {
                                ...card,
                                // Prevent the comments count from becoming negative.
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

    // Create a new List.
    async function handleAddList(e) {
        // Prevent the browser from refreshing the page after form submission.
        e.preventDefault();

        // Do not create a List if the title is empty.
        if (!newListTitle.trim()) return;

        try {
            const newList = await createList(boardId, newListTitle.trim());

            // Add the new List to the current UI without reloading the page.
            setLists((prev) =>
                prev.some((list) => list._id === newList._id)
                    ? prev
                    : [...prev, { ...newList, cards: newList.cards || [] }]
            );

            // Clear the input after successful creation.
            setNewListTitle("");
            setError("");
        } catch (err) {
            setError(getErrorMessage(err));
        }
    }

    // Open edit mode and fill the input with the current List title.
    function handleEditList(list) {
        setEditingListId(list._id);
        setEditListTitle(list.title);
    }

    // Save the updated List title.
    async function handleSaveList(listId) {
        // Validate the title before sending the request.
        if (!editListTitle.trim()) {
            setError("List title is required");
            return;
        }

        try {
            const updatedList = await updateList(
                listId,
                editListTitle.trim()
            );

            // Update only the List whose ID matches listId.
            setLists((prev) =>
                prev.map((list) =>
                    list._id === listId
                        ? { ...list, title: updatedList.title }
                        : list
                )
            );

            // Exit edit mode and clear the input.
            setEditingListId(null);
            setEditListTitle("");
            setError("");
        } catch (err) {
            setError(getErrorMessage(err));
        }
    }

    // Open the confirmation dialog for deleting a List.
    function handleDeleteList(listId) {
        setListToDelete(listId);
    }

    // Delete the selected List after confirmation.
    async function confirmDeleteList() {
        if (!listToDelete) return;

        try {
            await deleteList(listToDelete);

            // Remove the deleted List from the UI.
            setLists((prev) =>
                prev.filter((list) => list._id !== listToDelete)
            );

            setEditingListId(null);
            setError("");
        } catch (err) {
            setError(getErrorMessage(err));
        } finally {
            // Close the confirmation dialog after the operation.
            setListToDelete(null);
        }
    }

    // Open the selected Card's details.
    function handleOpenCard(card) {
        setSelectedCard(card);
    }

    // Add a newly created Card to its List.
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

    // Update a Card in the current Lists and details panel.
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

    // Remove a deleted Card from the current Lists.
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

    // Show a loading message while the Board data is being fetched.
    if (loading) return <p>Loading board...</p>;

    // Show an error if the Board could not be loaded.
    if (error && !board) return <p>{error}</p>;

    // Handle the case where the Board does not exist.
    if (!board) return <p>Board not found.</p>;

    return (
        <div
            className="board-page"
            style={{
                // Set the background based on the Board's saved background.
                background: backgroundOf(board.background),
                minHeight: "100vh"
            }}
        >

            {/* MEMBER 2: Board Header and Share button */}
            <div className="board-toolbar">
                <BoardHeader
                    board={board}
                    onUpdated={setBoard}
                    onDeleted={() => navigate("/boards")}
                />

                <ShareBoard board={board} onChange={setBoard} />
            </div>
            {/* END MEMBER 2 */}

            {/* Display errors without hiding the Board. */}
            {error && <p className="board-error">{error}</p>}

            {/* Make Board labels and members available to child components. */}
            <BoardLabelsContext.Provider
                value={{
                    labels: board.labels || [],
                    members: board.members || []
                }}
            >
                {/* Provide shared drag-and-drop behavior for Lists and Cards. */}
                <CardDragContext
                    lists={lists}
                    setLists={setLists}
                    token={token}
                    isMoving={isMoving}
                    setIsMoving={setIsMoving}
                >
                    <div className="board-lists">

                        {/* Make the Lists container horizontally droppable. */}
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
                                    {/* Render each List as a draggable item. */}
                                    {lists.map((list, index) => (
                                        <Draggable
                                            key={list._id}
                                            draggableId={list._id}
                                            index={index}
                                            isDragDisabled={isMoving}
                                        >
                                            {(dragProvided, snapshot) => (
                                                <div
                                                    className={`board-list ${snapshot.isDragging ? "list-dragging" : ""}`}
                                                    ref={dragProvided.innerRef}
                                                    {...dragProvided.draggableProps}
                                                >
                                                    <div className="list-heading">

                                                        {/* Show an input when this List is being edited. */}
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
                                                                {/* Use the heading as the drag handle. */}
                                                                <h3 {...dragProvided.dragHandleProps}>
                                                                    {list.title}
                                                                </h3>

                                                                {/* Display actions for editing and deleting the List. */}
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

                                                    {/* Display Cards and allow them to be dropped into this List. */}
                                                    <DroppableCards
                                                        listId={list._id}
                                                        cards={list.cards || []}
                                                        onOpen={handleOpenCard}
                                                        isMoving={isMoving}
                                                    />

                                                    {/* Render the form used to add a Card to this List. */}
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

                                    {/* Required placeholder to keep the layout correct while dragging. */}
                                    {provided.placeholder}
                                </div>
                            )}
                        </Droppable>

                        {/* Form for creating a new List. */}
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

            {/* Show a confirmation dialog before deleting a List and its Cards. */}
            {listToDelete && (
                <ConfirmDialog
                    title="Delete List?"
                    message="Are you sure you want to delete this list and all its cards?"
                    confirmLabel="Delete"
                    danger={true}
                    onConfirm={confirmDeleteList}
                    onCancel={() => setListToDelete(null)}
                />
            )}

            {/* Show the selected Card's details in a modal. */}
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

                        {/* Provide the option to delete the selected Card. */}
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