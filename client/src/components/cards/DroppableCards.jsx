import { Droppable } from "@hello-pangea/dnd";
import DraggableCard from "./DraggableCard";

export default function DroppableCards({ listId, cards, onOpen, isMoving }) {
    return (
        <Droppable droppableId={listId}>
            {(p) => (
                <div ref={p.innerRef} {...p.droppableProps}
                    style={{ minHeight: "40px" }}>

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