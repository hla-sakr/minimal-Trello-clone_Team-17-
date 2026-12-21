import { Draggable } from "@hello-pangea/dnd";//@hello-pangea/dnd is a React drag-and-drop library
import CardTile from "./CardTile";

export default function DraggableCard({ card, index, onOpen, isMoving }) {
    return (
        <Draggable
            draggableId={card._id}
            index={index}
            isDragDisabled={isMoving}
            disableInteractiveElementBlocking
        >
           {(provided) => (
        <div
            ref={provided.innerRef}//Which HTML container should be draggable
            {...provided.draggableProps}//contains the necessary props for the draggable element
            {...provided.dragHandleProps}//allows the user to grab and drag the box 
        >
        <CardTile card={card} onOpen={onOpen} />
         </div>
                        )}
        </Draggable>
    );
}