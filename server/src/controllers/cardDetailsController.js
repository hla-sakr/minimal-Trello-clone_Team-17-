
import mongoose from "mongoose";
import Card from "../models/Card.js";
import { getBoardForMember } from "../middleware/boardAccess.js";
import { emitToBoard } from "../sockets/index.js";

//reusable function for creating errors, the error handler in app.js reads err.status
function httpError(status, message) {
  const err = new Error(message);
  err.status = status;
  return err;
}

//finds a card and checks that the user is a member of the card's board
//returns the card and its board
async function getCardForMember(cardId, userId) {
  if (!mongoose.isObjectIdOrHexString(cardId))
    throw httpError(400, "Invalid card id");
  const card = await Card.findById(cardId);
  if (!card) throw httpError(404, "Card not found");
  const board = await getBoardForMember(card.board, userId);
  return { card, board };
}

//Creates a new label inside a board
//POST /api/boards/:boardId/labels
export async function createLabel(req, res) {
  const { name, color } = req.body || {};

  //checks if the name or the color is missing
  if (!name || !color) {
    return res
      .status(400)
      .json({ success: false, message: "name and color are required" });
  }

  //requireBoardMember already found the board for us
  const board = req.board;

  //adds the label to the board and saves it
  board.labels.push({ name, color });
  await board.save();

  //tells everyone on the board that the board changed
  emitToBoard(board._id, "board:updated", board);

  res.json({ success: true, data: board });
}

//Edits the name or the color of a label
//PUT /api/boards/:boardId/labels/:labelId
export async function updateLabel(req, res) {
  const { name, color } = req.body || {};
  const board = req.board;

  //finds the label inside the board using its id from the URL
  const label = board.labels.id(req.params.labelId);
  if (!label) {
    return res
      .status(404)
      .json({ success: false, message: "Label not found" });
  }

  //changes only the fields that were sent
  if (name) label.name = name;
  if (color) label.color = color;
  await board.save();

  //tells everyone on the board that the board changed
  emitToBoard(board._id, "board:updated", board);

  res.json({ success: true, data: board });
}

//Deletes a label from a board
//DELETE /api/boards/:boardId/labels/:labelId
export async function deleteLabel(req, res) {
  const board = req.board;

  //makes sure the label exists before deleting it
  const label = board.labels.id(req.params.labelId);
  if (!label) {
    return res
      .status(404)
      .json({ success: false, message: "Label not found" });
  }

  //removes the label from the board and saves
  board.labels.pull(req.params.labelId);
  await board.save();

  //removes this label from every card of the board
  await Card.updateMany(
    { board: board._id },
    { $pull: { labels: req.params.labelId } }
  );

  //tells everyone on the board that the board changed
  emitToBoard(board._id, "board:updated", board);

  res.json({ success: true, data: board });
}

//Adds a person to a card
//POST /api/cards/:id/members/:userId
export async function addCardMember(req, res) {
  const { card, board } = await getCardForMember(req.params.id, req.user._id);
  const { userId } = req.params;

  //the person must be a member of the board
  if (!board.members.some((m) => m.equals(userId))) {
    return res
      .status(400)
      .json({ success: false, message: "User is not on this board" });
  }

  //adds the person only if they are not already on the card
  if (!card.members.some((m) => m.equals(userId))) {
    card.members.push(userId);
    await card.save();
  }

  //tells everyone on the board that the card changed
  emitToBoard(card.board, "card:updated", card);

  res.json({ success: true, data: card });
}

//Removes a person from a card
//DELETE /api/cards/:id/members/:userId
export async function removeCardMember(req, res) {
  const { card } = await getCardForMember(req.params.id, req.user._id);

  card.members.pull(req.params.userId);
  await card.save();

  //tells everyone on the board that the card changed
  emitToBoard(card.board, "card:updated", card);

  res.json({ success: true, data: card });
}

//Sets the due date of a card and whether it is done
//PUT /api/cards/:id/due
export async function setDueDate(req, res) {
  const { dueDate, dueComplete } = req.body || {};
  const { card } = await getCardForMember(req.params.id, req.user._id);

  //checks the date is valid (null removes the due date)
  if (dueDate && isNaN(new Date(dueDate))) {
    return res
      .status(400)
      .json({ success: false, message: "Invalid due date" });
  }

  //checks dueComplete is true or false
  if (dueComplete !== undefined && typeof dueComplete !== "boolean") {
    return res
      .status(400)
      .json({ success: false, message: "dueComplete must be true or false" });
  }

  //changes only the fields that were sent
  if (dueDate !== undefined) card.dueDate = dueDate;
  if (dueComplete !== undefined) card.dueComplete = dueComplete;
  await card.save();

  //tells everyone on the board that the card changed
  emitToBoard(card.board, "card:updated", card);

  res.json({ success: true, data: card });
}

//Puts a label of the board on a card
//POST /api/cards/:id/labels/:labelId
export async function addCardLabel(req, res) {
  const { card, board } = await getCardForMember(req.params.id, req.user._id);
  const { labelId } = req.params;

  //the label must exist on the board
  if (!board.labels.id(labelId)) {
    return res
      .status(400)
      .json({ success: false, message: "Label is not on this board" });
  }

  //the card only stores the label id
  if (!card.labels.some((l) => l.equals(labelId))) {
    card.labels.push(labelId);
    await card.save();
  }

  //tells everyone on the board that the card changed
  emitToBoard(card.board, "card:updated", card);

  res.json({ success: true, data: card });
}

//Takes a label off a card
//DELETE /api/cards/:id/labels/:labelId
export async function removeCardLabel(req, res) {
  const { card } = await getCardForMember(req.params.id, req.user._id);

  card.labels.pull(req.params.labelId);
  await card.save();

  //tells everyone on the board that the card changed
  emitToBoard(card.board, "card:updated", card);

  res.json({ success: true, data: card });
}
