/**
 * this file job is to connect the frontend to Socket.IO and listen for real-time board updates
 * 
 */

// useEffect: Handles socket connection, listeners and cleanup
// useRef: Stores the latest handlers without causing re-renders
// getSocket: Gets the Socket.IO client instance
import { useEffect, useRef } from "react";
import { getSocket } from "../api/socket";


//1. boardId: Identifies the board the user is currently viewing
//2. handlers: An object containing functions that should execute when socket events arrive
export default function useBoardSocket(boardId, handlers) {
    // Keep the latest handlers in a ref so we don't re-subscribe every render
    const handlersRef = useRef(handlers);

    //Its purpose is to make sure handlersRef.current always contains the newest handlers
    useEffect(() => {
        // - handlersRef.current stores the handlers
        // - It can be updated whenever new handlers are provided
        // - Updating it doesn't cause another render
        handlersRef.current = handlers;
    });//no dependency array, This effect runs after every render

    useEffect(() => {
        if (!boardId) 
            return;

        const socket = getSocket();

        //Join function
        //It simply defines what should happen when join() is called
        //emit() sends an event from the frontend to the backend
        //tells the server: "I want to join the room belonging to this board."
        const join = () => socket.emit("join-board", boardId);

        const listeners = {}; //Creates an empty object to store the event listeners
        const handlers = handlersRef.current;//Gets the latest handlers from the ref
        
        if (handlers) {
            const events = Object.keys(handlers);//Get event names ex:"card:created","card:deleted"

            // Loop through events
            for (const event of events) {
                // Create a function that calls the latest handler for this event
                const listener = (payload) => {
                const latestHandler = handlersRef.current[event];
                if (latestHandler) {
                    //Calls that function with the received card
                    latestHandler(payload);
                }
                };

                //Save it so you can remove it later with socket.off()
                listeners[event] = listener;
                // tells Socket.IO:"Whenever this event arrives, execute this listener"
                socket.on(event, listener);
            }
        }

        // Connect and join the room
        socket.on("connect", join); 
        if (socket.connected) 
            join();
        else 
            socket.connect();

        //Cleanup function
        //Now imagine you leave Board A and open Board B, We don't want the old Board A listeners to remain active
        //
        return () => {
            //Tells the backend that the user wants to leave this board
            socket.emit("leave-board", boardId);
            //Remove the connect listener
            socket.off("connect", join);
            //Remove board event listeners
            Object.entries(listeners).forEach(([e, fn]) => socket.off(e, fn));
        };
    }, [boardId]);
}