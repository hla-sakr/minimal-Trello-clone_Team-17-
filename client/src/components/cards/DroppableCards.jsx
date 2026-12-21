import { Droppable } from "@hello-pangea/dnd";
import DraggableCard from "./DraggableCard";

export default function DroppableCards({ listId, cards, onOpen, isMoving }) {
    return (
        <Droppable droppableId={listId}>
            {(p) => (
                <div ref={p.innerRef} {...p.droppableProps}//Supplies the properties required for the container to act as a drop area
                    style={{ minHeight: "40px" }}>
                    {/* // map() — Returns a DraggableCard component for every card */}
                    {cards.map((card, index) => (
                        <DraggableCard
                            key={card._id}
                            card={card}
                            index={index}
                            onOpen={onOpen}
                            isMoving={isMoving}
                        />
                    ))}

                    {p.placeholder}
                </div>
            )}
        </Droppable>
    );
}