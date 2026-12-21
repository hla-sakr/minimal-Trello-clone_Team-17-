
import mongoose from "mongoose";
import List from "../models/List.js";
import Card from "../models/Card.js";
import Comment from "../models/Comment.js";
import { getBoardForMember } from "../middleware/boardAccess.js";
import { emitToBoard } from "../sockets/index.js";

// ==================================================
// 1. CREATE LIST
// Creates a new List inside a specific Board
// ==================================================

export async function createList(req, res) {
  try {
    // Get the Board ID from URL parameters
    const { boardId } = req.params;

    // Get the List title from the request body
    const { title } = req.body || {};

    // Validate the MongoDB ObjectId format
    if (!mongoose.isValidObjectId(boardId)) {
      return res.status(400).json({
        success: false,
        message: "Invalid board id"
      });
    }

    // Validate the title: it must be a non-empty string
    if (typeof title !== "string" || !title.trim()) {
      return res.status(400).json({
        success: false,
        message: "List title is required"
      });
    }

    // Check if the current user has access to this Board
    const board = await getBoardForMember(boardId, req.user._id);

    // Find the last List in this Board using descending position order
    const lastList = await List.findOne({
      board: boardId
    }).sort({ position: -1 });

    // Assign the next position, or 0 if this is the first List
    const position = lastList ? lastList.position + 1 : 0;

    // Create and save the new List in MongoDB
    const list = await List.create({
      board: board._id,
      title: title.trim(),
      position: position
    });

    // Notify all connected users in this Board using Socket.IO
    emitToBoard(board._id, "list:created", list);

    // Return 201 because a new resource was created
    return res.status(201).json({
      success: true,
      data: list
    });

  } catch (error) {
    // Return the error status, or 500 for unexpected server errors
    return res.status(error.status || 500).json({
      success: false,
      message: error.message
    });
  }
}


// ==================================================
// 2. GET LISTS
// Gets all Lists and their Cards inside a specific Board
// ==================================================

export async function getLists(req, res) {
  try {
    // Get the Board ID from URL parameters
    const { boardId } = req.params;

    // Validate the MongoDB ObjectId format
    if (!mongoose.isValidObjectId(boardId)) {
      return res.status(400).json({
        success: false,
        message: "Invalid board id"
      });
    }

    // Make sure the current user is a member of this Board
    await getBoardForMember(boardId, req.user._id);

    // Find all Lists belonging to this Board
    // Sort them by position in ascending order
    const lists = await List.find({
      board: boardId
    }).sort({ position: 1 });

    // Create an array to store Lists together with their Cards
    const listsWithCards = [];

    // Loop through every List
    for (const list of lists) {

      // Get all Cards belonging to the current List
      // Sort Cards by their position
      const cards = await Card.find({
        list: list._id
      }).sort({ position: 1 });

      // Convert the Mongoose document into a normal JavaScript object
      const listData = list.toObject();

      // Add the Cards array to the List object
      listData.cards = cards;

      // Add the updated List object to the result array
      listsWithCards.push(listData);
    }

    // Return all Lists with their Cards
    return res.status(200).json({
      success: true,
      data: listsWithCards
    });

  } catch (error) {
    // Handle errors and return an appropriate status code
    return res.status(error.status || 500).json({
      success: false,
      message: error.message
    });
  }
}


// ==================================================
// 3. UPDATE LIST
// Updates the title of an existing List
// ==================================================

export async function updateList(req, res) {
  try {
    // Get the List ID from URL parameters
    const { id } = req.params;

    // Get the new title from the request body
    const { title } = req.body || {};

    // Validate the List ID
    if (!mongoose.isValidObjectId(id)) {
      return res.status(400).json({
        success: false,
        message: "Invalid list id"
      });
    }

    // Make sure the new title is a non-empty string
    if (typeof title !== "string" || !title.trim()) {
      return res.status(400).json({
        success: false,
        message: "List title is required"
      });
    }

    // Find the List by its ID in MongoDB
    const list = await List.findById(id);

    // Return 404 if the List does not exist
    if (!list) {
      return res.status(404).json({
        success: false,
        message: "List not found"
      });
    }

    // Check if the current user has access to the Board containing this List
    await getBoardForMember(list.board, req.user._id);

    // Update the List title and remove extra spaces
    list.title = title.trim();

    // Save the changes to MongoDB
    await list.save();

    // Notify other users that the List was updated
    emitToBoard(list.board, "list:updated", list);

    // Return the updated List
    return res.status(200).json({
      success: true,
      data: list
    });

  } catch (error) {
    // Handle errors and return an appropriate status code
    return res.status(error.status || 500).json({
      success: false,
      message: error.message
    });
  }
}


// ==================================================
// 4. DELETE LIST
// Deletes a List and its related Cards and Comments
// ==================================================

export async function deleteList(req, res) {
  try {
    // Get the List ID from URL parameters
    const { id } = req.params;

    // Validate the List ID
    if (!mongoose.isValidObjectId(id)) {
      return res.status(400).json({
        success: false,
        message: "Invalid list id"
      });
    }

    // Find the List that should be deleted
    const list = await List.findById(id);

    // Return 404 if the List does not exist
    if (!list) {
      return res.status(404).json({
        success: false,
        message: "List not found"
      });
    }

    // Check if the current user has access to the Board
    await getBoardForMember(list.board, req.user._id);

    // Get all Cards that belong to this List
    const cards = await Card.find({
      list: list._id
    });

    // Delete all Comments related to each Card
    for (const card of cards) {
      await Comment.deleteMany({
        card: card._id
      });
    }

    // Delete all Cards belonging to this List
    await Card.deleteMany({
      list: list._id
    });

    // Delete the List itself
    await List.findByIdAndDelete(id);

    // Notify other users that the List was deleted
    // Only the deleted List ID is needed by the Frontend
    emitToBoard(list.board, "list:deleted", {
      _id: list._id
    });

    // Return a success message
    return res.status(200).json({
      success: true,
      message: "List deleted successfully"
    });

  } catch (error) {
    // Handle errors and return an appropriate status code
    return res.status(error.status || 500).json({
      success: false,
      message: error.message
    });
  }
}


// ==================================================
// 5. MOVE LIST
// Changes the order of Lists inside the same Board
// ==================================================

export async function moveList(req, res) {
  try {
    // Get the ID of the moved List from URL parameters
    const { id } = req.params;

    // Get the new order of all Lists from the request body
    const { listIds } = req.body || {};

    // Validate the moved List ID
    if (!mongoose.isValidObjectId(id)) {
      return res.status(400).json({
        success: false,
        message: "Invalid list id"
      });
    }

    // Make sure listIds is a non-empty array
    if (!Array.isArray(listIds) || listIds.length === 0) {
      return res.status(400).json({
        success: false,
        message: "Invalid list order"
      });
    }

    // Validate every List ID in the array
    for (const listId of listIds) {
      if (!mongoose.isValidObjectId(listId)) {
        return res.status(400).json({
          success: false,
          message: "Invalid list id"
        });
      }
    }

    // Find the List that was moved
    const movedList = await List.findById(id);

    // Return 404 if the List does not exist
    if (!movedList) {
      return res.status(404).json({
        success: false,
        message: "List not found"
      });
    }

    // Check if the current user has access to this Board
    const board = await getBoardForMember(movedList.board, req.user._id);

    // Get all Lists belonging to this Board
    const boardLists = await List.find({
      board: board._id
    });

    // The new order must contain exactly the same number of Lists
    if (listIds.length !== boardLists.length) {
      return res.status(400).json({
        success: false,
        message: "Invalid list order"
      });
    }

    // Make sure every List in this Board exists in the new order
    for (const list of boardLists) {
      if (!listIds.includes(list._id.toString())) {
        return res.status(400).json({
          success: false,
          message: "Invalid list order"
        });
      }
    }

    // Update each List position according to its new array index
    for (let i = 0; i < listIds.length; i++) {

      // Find the List using its ID
      const list = await List.findById(listIds[i]);

      // Use the array index as the new position
      list.position = i;

      // Save the updated position in MongoDB
      await list.save();
    }

    // Get all Lists again, sorted by their new positions
    const updatedLists = await List.find({
      board: board._id
    }).sort({ position: 1 });

    // Notify other users about the new order
    emitToBoard(board._id, "list:moved", updatedLists);

    // Return the updated Lists
    return res.status(200).json({
      success: true,
      data: updatedLists
    });

  } catch (error) {
    // Handle errors and return an appropriate status code
    return res.status(error.status || 500).json({
      success: false,
      message: error.message
    });
  }
}
