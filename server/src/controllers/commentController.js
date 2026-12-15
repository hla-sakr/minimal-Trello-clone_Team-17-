import mongoose from "mongoose";
import Comment from "../models/Comment.js";
import Card from "../models/Card.js";
import { getBoardForMember } from "../middleware/boardAccess.js";
import { summarizeText } from "../services/AI.js";
import { emitToBoard } from "../sockets/index.js";

//*----------------- GET /api/cards/:cardId/comments-----------------------

export const getComments = async (req, res) => {
  const { cardId } = req.params;

  if (!mongoose.isValidObjectId(cardId)) { // Check if the cardId is a valid MongoDB ObjectId
    return res.status(400).json({ success: false, message: "Invalid card id" }); // Return a 400 Bad Request response if the cardId is invalid
  }

  const card = await Card.findById(cardId);

  if (!card) {// Check if the card exists in the database
    return res.status(404).json({ success: false, message: "Card not found" });
  }

  await getBoardForMember(card.board, req.user._id);// Check if the user making the request is a member of the board associated with the card

  const comments = await Comment.find({ card: cardId }) // Find all comments connected with the specified cardId
    .sort({ createdAt: 1 }) // oldest first, newest last
    .populate("author", "name avatar");

  return res.json({ success: true, data: comments });// Return the comments in the response
};
//*--------------------------------------------------------------------------------------------*/

//*------------------------------- POST /api/cards/:cardId/comments-------------------------------
export const createComment = async (req, res) => {

  const { cardId } = req.params;
  const text = req.body.text?.trim();// Get the comment text from the request body and trim whitespace

  if (!mongoose.isValidObjectId(cardId)) {// Check if the cardId is a valid MongoDB ObjectId
    return res.status(400).json({ success: false, message: "Invalid card id" });
  }
  if (!text) {
    return res.status(400).json({ success: false, message: "Comment text is required" });
  }

  const card = await Card.findById(cardId);
  if (!card) {
    return res.status(404).json({ success: false, message: "Card not found" });
  }

  await getBoardForMember(card.board, req.user._id);// Check if the user making the request is a member of the board associated with the card

  const created = await Comment.create({// Create a new comment in the database
    card: card._id,
    board: card.board,
    author: req.user._id,
    text,
  });


  //?populate usage: 
  // It swaps the author's id for the author's actual details
  // so the frontend can show who wrote the comment.

  const comment = await created.populate("author", "name avatar");

  // It broadcasts the new comment to everyone currently viewing that board
  // so their screens update without a refresh.

  emitToBoard(card.board, "comment:created", comment);
  //*           which board?  what happened?   the data

  return res.status(201).json({ success: true, data: comment });
};
//*--------------------------------------------------------------------------------------------*/


//*---------------------------- PUT /api/comments/:id   (author only)-------------------------------

export const updateComment = async (req, res) => {
  const { id } = req.params;
  const text = req.body.text?.trim();

  if (!mongoose.isValidObjectId(id)) {
    return res.status(400).json({ success: false, message: "Invalid comment id" });
  }
  if (!text) {
    return res.status(400).json({ success: false, message: "Comment text is required" });
  }

  const comment = await Comment.findById(id);

  if (!comment) {
    return res.status(404).json({ success: false, message: "Comment not found" });
  }

  await getBoardForMember(comment.board, req.user._id);

  if (!comment.author.equals(req.user._id)) {
    return res.status(403).json({ success: false, message: "Only the author can edit this comment" });
  }


// Update the comment's text and save it to the database
  comment.text = text;
  comment.edited = true;      // new line
 await comment.populate("author", "name avatar");
  await comment.populate("likes", "_id");

  emitToBoard(comment.board, "comment:updated", comment);

  return res.json({ success: true, data: comment });
};
//*--------------------------------------------------------------------------------------------*/


//*------------------------------- DELETE /api/comments/:id   (author only)------------------------------------

export const deleteComment = async (req, res) => {

  const { id } = req.params;

  if (!mongoose.isValidObjectId(id)) {
    return res.status(400).json({ success: false, message: "Invalid comment id" });
  }

  const comment = await Comment.findById(id);
  if (!comment) {
    return res.status(404).json({ success: false, message: "Comment not found" });
  }

  await getBoardForMember(comment.board, req.user._id);

  if (!comment.author.equals(req.user._id)) {
    return res.status(403).json({ success: false, message: "Only the author can delete this comment" });
  }

  await comment.deleteOne();

  emitToBoard(comment.board, "comment:deleted", { id, card: comment.card });

  return res.json({ success: true, data: { id } });
};
//*--------------------------------------------------------------------------------------------*/

//!-------------------------------------Summary of comments using AI------------------------------------------------
const MIN_COMMENTS_FOR_SUMMARY = 3;
//*------------------------------- POST /api/cards/:cardId/comments/summary------------------------------------*/

export const summarizeComments = async (req, res) => {
  const { cardId } = req.params;

  if (!mongoose.isValidObjectId(cardId)) {
    return res.status(400).json({ success: false, message: "Invalid card id" });
  }

  const card = await Card.findById(cardId);

  if (!card) {
    return res.status(404).json({ success: false, message: "Card not found" });
  }

  await getBoardForMember(card.board, req.user._id);

  const comments = await Comment.find({ card: cardId })
    .sort({ createdAt: -1 })//newest first
    .limit(30) // only the latest 30
    .populate("author", "name");

  if (comments.length < MIN_COMMENTS_FOR_SUMMARY) {
    return res.status(400).json({
      success: false,
      message: "Not enough comments to summarize at the moment.",
    });
  }

  const text = comments
    .reverse() // oldest first
    .map((c) => `${c.author?.name || "Someone"}: ${c.text}`) //turns each comment into one line like
    .join("\n");

  const summary = await summarizeText(text);

  if (!summary) {
    return res.status(502).json({ success: false, message: "Could not generate summary" });
  }

  return res.json({ success: true, data: { summary } });
};
//*--------------------------------------------------------------------------------------------*/

//*------------------------------------- Like/Unlike a comment (// POST /api/comments/:id/like)------------------------------------------------


export const likeToggle = async (req, res) => {
  const { id } = req.params;

  if (!mongoose.isValidObjectId(id)) {
    return res.status(400).json({
      success: false,
      message: "Invalid comment id"
    });
  }

  const comment = await Comment.findById(id);

  if (!comment) {
    return res.status(404).json({
      success: false,
      message: "Comment not found"
    });
  }

  await getBoardForMember(comment.board, req.user._id);

  const alreadyLiked = comment.likes.some(
    (u) => u.equals(req.user._id)
  );

  if (alreadyLiked) {
    comment.likes.pull(req.user._id);
  } else {
    comment.likes.push(req.user._id);
  }

  await comment.save();

  await comment.populate("author", "name avatar");
  await comment.populate("likes", "_id");

  emitToBoard(comment.board, "comment:updated", comment);

  return res.json({
    success: true,
    data: comment
  });
};
