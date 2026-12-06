import { Draggable } from "@hello-pangea/dnd";
import CardTile from "./CardTile";

export default function DraggableCard({ card, index, onOpen, isMoving }) {
    return (
        <Draggable
            draggableId={card._id}
            index={index}
            isDragDisabled={isMoving}
            disableInteractiveElementBlocking
        >
            {(p) => (
                <div ref={p.innerRef} {...p.draggableProps} {...p.dragHandleProps}>
                    <CardTile card={card} onOpen={onOpen} />
                </div>
            )}
        </Draggable>
    );
}