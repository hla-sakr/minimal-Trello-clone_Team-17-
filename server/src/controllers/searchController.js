import Board from "../models/Board.js";
import Card from "../models/Card.js";

export async function search(req, res) {
  //1. Read and clean the search word
  const word = (req.query.q || "").trim().toLowerCase();

  if (!word) {
    return res.status(400).json({ success: false, message: "Search query is required" });
  }

  // does this text contain the word?
  const matches = (text = "") => text.toLowerCase().includes(word);

  //2. Only the boards this user belongs to, most recently updated first
  const myBoards = await Board.find({ members: req.user._id }).sort({ updatedAt: -1 });

  //3. Boards whose title matches (filter keeps the recent-first order)
  const boards = myBoards.filter((board) => matches(board.title));

  //Navbar search bar only needs boards: ?scope=boards skips the cards query
  if (req.query.scope === "boards") {
    return res.json({ success: true, data: { boards: boards.slice(0, 20) } });
  }

  //4. All cards inside the user's boards (one query), then keep the matching ones
  const myBoardIds = myBoards.map((board) => board._id);
  //populate gives the frontend the board title/background to show next to each card
  const myCards = await Card.find({ board: { $in: myBoardIds } })
    .sort({ updatedAt: -1 })
    .populate("board", "title background");

  const cards = myCards
    .filter((card) => matches(card.title) || matches(card.description))
    .slice(0, 50);

  //5. Send both lists back
  res.json({ success: true, data: { boards, cards } });
}