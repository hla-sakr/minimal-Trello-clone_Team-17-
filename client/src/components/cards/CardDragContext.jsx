
import { DragDropContext } from "@hello-pangea/dnd";
import { moveCard } from "../../api/cards";
import { moveList } from "../../api/lists";

export default function CardDragContext({
    children, lists, setLists, token, isMoving, setIsMoving
}) {

    function calculatePosition(cards, index) {
        if (cards.length === 0) {
            return 65536;
        }

        if (index === 0) {
            return cards[0].position / 2;
        }

        if (index === cards.length) {
            return cards[index - 1].position + 65536;
        }

        return (cards[index - 1].position + cards[index].position) / 2;
    }

    async function handleListDrag(source, destination, draggableId) {
        const newLists = [...lists];

        const [movedList] = newLists.splice(source.index, 1);

        newLists.splice(destination.index, 0, movedList);

        setIsMoving(true);
        setLists(newLists);

        try {
            await moveList(
                draggableId,
                newLists.map((list) => list._id),
                token
            );
        } catch (error) {
            setLists(lists);
            alert("Failed to move list");
        } finally {
            setIsMoving(false);
        }
    }

    async function handleCardDrag(source, destination, draggableId) {
        const newLists = lists.map((list) => ({
            ...list,
            cards: [...(list.cards || [])]
        }));

        const sourceList = newLists.find(
            (list) => list._id === source.droppableId
        );

        const destinationList = newLists.find(
            (list) => list._id === destination.droppableId
        );

        if (!sourceList || !destinationList) {
            return;
        }

        const removed = sourceList.cards.splice(source.index, 1);

        if (!removed.length) return;

        const position = calculatePosition(
            destinationList.cards,
            destination.index
        );

        const movedCard = {
            ...removed[0],
            list: destination.droppableId,
            position
        };

        destinationList.cards.splice(
            destination.index,
            0,
            movedCard
        );

        setIsMoving(true);
        setLists(newLists);

        try {
            await moveCard(
                draggableId,
                destination.droppableId,
                position,
                token
            );
        } catch (error) {
            setLists(lists);
            alert("Failed to move card");
        } finally {
            setIsMoving(false);
        }
    }

    async function handleDragEnd(result) {
        if (isMoving) return;

        const { source, destination, draggableId, type } = result;

        if (!destination) return;

        if (
            source.droppableId === destination.droppableId &&
            source.index === destination.index
        ) {
            return;
        }

        if (type === "LIST") {
            await handleListDrag(source, destination, draggableId);
        } else {
            await handleCardDrag(source, destination, draggableId);
        }
    }

    return (
        <DragDropContext onDragEnd={handleDragEnd}>
            {children}
        </DragDropContext>
    );
}
