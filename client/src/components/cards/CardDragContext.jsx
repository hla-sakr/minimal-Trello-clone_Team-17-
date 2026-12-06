import { DragDropContext } from "@hello-pangea/dnd";
import { moveCard } from "../../api/cards";

export default function CardDragContext({
    children, lists, setLists, token, isMoving, setIsMoving
}) {

    // Calculate the new database position
    function calculatePosition(cards, index) {

        // Empty list
        if (cards.length === 0) {
            return 65536;
        }

        // Beginning of the list
        if (index === 0) {
            return cards[0].position / 2;
        }

        // End of the list
        if (index === cards.length) {
            return cards[index - 1].position + 65536;
        }

        // Between two cards
        return (cards[index - 1].position + cards[index].position) / 2;
    }

    async function handleDragEnd(result) {

        // Prevent another movement while saving
        if (isMoving) {
            return;
        }

        const { source, destination, draggableId } = result;

        // Check if the card was dropped outside a list
        if (!destination) {
            return;
        }

        // Check if the card was dropped in the same location
        if (source.droppableId === destination.droppableId &&
            source.index === destination.index) {
            return;
        }

        // Copy the original lists and their cards
        const newLists = lists.map(list => ({
            ...list,
            cards: [...list.cards]
        }));

        // Find the original list
        const sourceList = newLists.find(
            list => list._id === source.droppableId
        );

        // Find the destination list
        const destinationList = newLists.find(
            list => list._id === destination.droppableId
        );

        // Check that both lists exist
        if (!sourceList || !destinationList) {
            return;
        }

        // Remove the card from its original list
        const removed = sourceList.cards.splice(source.index, 1);

        // Calculate the new position
        const position = calculatePosition(
            destinationList.cards,
            destination.index
        );

        // Update the card's list and position
        const movedCard = {
            ...removed[0],
            list: destination.droppableId,
            position: position
        };

        // Insert the card into its new location
        destinationList.cards.splice(
            destination.index, 0, movedCard
        );

        // Block additional movements
        setIsMoving(true);

        // Update the frontend
        setLists(newLists);

        try {

            // Save the movement in MongoDB
            await moveCard(
                draggableId,
                destination.droppableId,
                position,
                token
            );

        } catch (error) {

            // Restore the original lists if the request fails
            setLists(lists);
            alert("Failed to move card");

        } finally {

            // Allow another movement
            setIsMoving(false);
        }
    }

    return (
        <DragDropContext onDragEnd={handleDragEnd}>
            {children}
        </DragDropContext>
    );
}