import mongoose from "mongoose";

// Define the structure of a List document in MongoDB
const listSchema = new mongoose.Schema(
    {
        // Reference to the Board that contains this List
        // ObjectId stores the ID of another document
        board: {
            type: mongoose.Schema.Types.ObjectId,
            ref: "Board",
            required: true,
            index: true,
        },

        // The name of the List
        // trim removes extra spaces from the beginning and end
        title: {
            type: String,
            required: true,
            trim: true,
        },

        // Determines the order of Lists inside the Board
        // A smaller position means the List appears first
        position: {
            type: Number,
            required: true,
        },
    },
);

// Create a Mongoose Model to interact with the Lists collection
const List = mongoose.model("List", listSchema);

// Export the Model so controllers can use it
export default List;
