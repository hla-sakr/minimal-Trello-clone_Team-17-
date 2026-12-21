import mongoose from "mongoose";
import Workspace from "../models/Workspace.js";
import Board from "../models/Board.js";
import User from "../models/User.js";
import Notification from "../models/Notification.js";
import { removeUserFromBoardRoom } from "../sockets/index.js";

const fail = (res, status, message) => res.status(status).json({ success: false, message });
const ok = (res, data, status = 200) => res.status(status).json({ success: true, data });
const isMember = (ws, userId) => ws.members.some((m) => m.equals(userId));

async function findWorkspace(id) {
  return mongoose.isValidObjectId(id) ? Workspace.findById(id) : null;
}

// GET /api/workspaces - workspaces I own or was invited to
export async function getWorkspaces(req, res) {
  const me = req.user._id;
  // make sure the owner is in their own members list
  await Workspace.updateOne({ owner: me }, { $addToSet: { members: me } });
  const workspaces = await Workspace.find({ members: me }).sort({ createdAt: 1 });
  ok(res, workspaces);
}

// GET /api/workspaces/:id - private workspaces are visible to members only
export async function getWorkspace(req, res) {
  const workspace = await findWorkspace(req.params.id);
  const hidden = workspace?.visibility === "private" && !isMember(workspace, req.user._id);
  if (!workspace || hidden) return fail(res, 404, "Workspace not found");

  const boards = await Board.find({ workspace: workspace._id }).sort({ updatedAt: -1 });
  ok(res, { workspace, boards });
}

// PATCH /api/workspaces/:id - owner only, renames the workspace
export async function renameWorkspace(req, res) {
  const workspace = await findWorkspace(req.params.id);
  if (!workspace) return fail(res, 404, "Workspace not found");
  if (!workspace.owner.equals(req.user._id)) {
    return fail(res, 403, "Only the owner can rename this workspace");
  }

  const name = req.body?.name?.trim();
  if (!name) return fail(res, 400, "Name is required");

  workspace.name = name;
  await workspace.save();
  ok(res, workspace);
}

// POST /api/workspaces/:id/boards - create a board inside the workspace
export async function createWorkspaceBoard(req, res) {
  const me = req.user._id;
  const workspace = await findWorkspace(req.params.id);
  if (!workspace || !isMember(workspace, me)) return fail(res, 403, "Not a workspace member");

  const { title, background } = req.body;
  if (!title?.trim()) return fail(res, 400, "Title is required");

  const board = await Board.create({
    title,
    background,
    workspace: workspace._id,
    owner: me,
    members: [me],
  });
  ok(res, board, 201);
}

// PUT /api/workspaces/:id/boards/:boardId - move my existing board into the workspace
export async function addExistingBoard(req, res) {
  const me = req.user._id;
  const workspace = await findWorkspace(req.params.id);
  if (!workspace || !isMember(workspace, me)) return fail(res, 403, "Not a workspace member");

  const { boardId } = req.params;
  if (!mongoose.isValidObjectId(boardId)) return fail(res, 400, "Invalid board id");

  const board = await Board.findOneAndUpdate(
    { _id: boardId, owner: me },
    { workspace: workspace._id },
    { returnDocument: "after" }
  );
  if (!board) return fail(res, 403, "Only the board owner can move it");
  ok(res, board);
}
// Remove an existing board from its workspace
export async function removeExistingBoard(req, res) {

    const me = req.user._id;

    const workspace = await findWorkspace(req.params.id);

    if (!workspace || !isMember(workspace, me)) {
        return fail(res, 403, "Not a workspace member");
    }

    const { boardId } = req.params;

    if (!mongoose.isValidObjectId(boardId)) {
        return fail(res, 400, "Invalid board id");
    }

    const board = await Board.findOneAndUpdate(
        {
            _id: boardId,
            owner: me,
            workspace: workspace._id
        },
        {
            workspace: null
        },
        {
            returnDocument: "after"
        }
    );

    if (!board) {
        return fail(res, 403, "Cannot remove this board from the workspace");
    }

    ok(res, board);
}
// Get all members of a workspace
export async function getWorkspaceMembers(req, res) {

    const workspace = await findWorkspace(req.params.id);

    if (!workspace || !isMember(workspace, req.user._id)) {
        return fail(res, 403, "Not a workspace member");
    }

    const members = await User.find({
        _id: { $in: workspace.members }
    }).select("name email avatar");

    ok(res, members);
}

// Add a workspace member by email
export async function addWorkspaceMember(req, res) {

    const workspace = await findWorkspace(req.params.id);

    if (!workspace) {
        return fail(res, 404, "Workspace not found");
    }

    // Only the workspace owner can add members
    if (!workspace.owner.equals(req.user._id)) {
        return fail(res, 403, "Only the owner can add members");
    }

    const { email } = req.body || {};

    if (typeof email !== "string" || !email.trim()) {
        return fail(res, 400, "Email is required");
    }

    // Find the registered user
    const user = await User.findOne({
        email: email.trim().toLowerCase()
    }).select("name email avatar");

    if (!user) {
        return fail(res, 404, "User not found");
    }

    const result = await Workspace.updateOne(
        {
            _id: workspace._id,
            members: { $ne: user._id }
        },
        {
            $addToSet: { members: user._id }
        }
    );

    if (result.modifiedCount === 0) {
        return fail(res, 400, "User is already a workspace member");
    }

    // tell the added user (reached once per add, thanks to the atomic update above)
    await Notification.create({
        recipient: user._id,
        actor: req.user._id,
        workspace: workspace._id,
        type: "workspace:added",
    });

    ok(res, user, 201);
}

// DELETE /api/workspaces/:id/members/:userId (owner only)
export async function removeWorkspaceMember(req, res) {

    const workspace = await findWorkspace(req.params.id);

    if (!workspace) {
        return fail(res, 404, "Workspace not found");
    }

    if (!workspace.owner.equals(req.user._id)) {
        return fail(res, 403, "Only the owner can remove members");
    }

    const { userId } = req.params;

    if (!mongoose.isValidObjectId(userId)) {
        return fail(res, 400, "Invalid user id");
    }

    if (workspace.owner.equals(userId)) {
        return fail(res, 400, "The owner cannot be removed from the workspace");
    }

    if (!isMember(workspace, userId)) {
        return fail(res, 404, "User is not a member of this workspace");
    }

    await Workspace.updateOne({ _id: workspace._id }, { $pull: { members: userId } });

    // remove their "you were added" notification
    await Notification.deleteMany({
        recipient: userId,
        workspace: workspace._id,
        type: "workspace:added",
    });

    // stop live updates from boards they could only open through the workspace
    const boards = await Board.find({
        workspace: workspace._id,
        members: { $ne: userId },
    }).select("_id");
    boards.forEach((b) => removeUserFromBoardRoom(b._id, userId));

    ok(res, { userId });
}