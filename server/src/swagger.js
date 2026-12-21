// ---------- small helpers so we do not repeat ourselves ----------

// points to a schema defined at the bottom of the file
const ref = (name) => ({ $ref: `#/components/schemas/${name}` });

// a value inside the url, like /api/cards/{id}
const p = (name, description) => ({
  name,
  in: "path",
  required: true,
  description,
  schema: { type: "string" },
});

// the json body the client sends
const body = (properties, required = []) => ({
  required: true,
  content: {
    "application/json": {
      schema: { type: "object", required, properties },
    },
  },
});

// the success answer: { success: true, data: ... }
const ok = (data, description = "Success") => ({
  description,
  content: {
    "application/json": {
      schema: {
        type: "object",
        properties: {
          success: { type: "boolean", example: true },
          data,
        },
      },
    },
  },
});

// the error answers every route can give
const fail = (...codes) => {
  const names = {
    400: "BadRequest",
    401: "Unauthorized",
    403: "Forbidden",
    404: "NotFound",
    429: "TooManyRequests",
  };
  const result = {};
  codes.forEach((code) => {
    result[code] = { $ref: `#/components/responses/${names[code]}` };
  });
  return result;
};

const list = (name) => ({ type: "array", items: ref(name) });
const idOnly = { type: "object", properties: { id: { type: "string" } } };
const str = (example) => ({ type: "string", example });

// ---------- the document ----------

const swaggerDocument = {
  openapi: "3.0.0",
  info: {
    title: "Trello Clone API",
    version: "1.0.0",
    description:
      "REST API of the Trello clone. All routes start with /api. " +
      "Protected routes need the header Authorization: Bearer <token> (use the Authorize button). " +
      "Success answer: { success: true, data }. Error answer: { success: false, message }. " +
      "Real-time updates (Socket.IO events such as card:updated and board:updated) are not REST routes, so they are not listed here.",
  },
  servers: [{ url: "http://localhost:5000" }],
  tags: [
    { name: "Auth", description: "Register, login, Google login and profile" },
    { name: "Workspaces", description: "Workspaces that group boards and members" },
    { name: "Notifications", description: "Notifications of the logged in user" },
    { name: "Boards", description: "Boards and board members" },
    { name: "Lists", description: "Lists inside a board" },
    { name: "Cards", description: "Cards inside a list" },
    { name: "Card details", description: "Card members, due dates and labels" },
    { name: "Comments", description: "Comments on a card" },
    { name: "AI", description: "AI summary of a card's comments" },
    { name: "Search", description: "Search boards and cards" },
  ],
  security: [{ bearerAuth: [] }],

  paths: {
    // ===== Auth (Member 1) =====
    "/api/auth/register": {
      post: {
        tags: ["Auth"],
        summary: "Create a new account",
        security: [],
        requestBody: body(
          { name: str("Sarah"), email: str("sarah@mail.com"), password: str("123456") },
          ["name", "email", "password"]
        ),
        responses: { 200: ok(ref("AuthResult"), "User and token"), ...fail(400) },
      },
    },
    "/api/auth/login": {
      post: {
        tags: ["Auth"],
        summary: "Log in and get a token (rate limited)",
        security: [],
        requestBody: body(
          { email: str("sarah@mail.com"), password: str("123456") },
          ["email", "password"]
        ),
        responses: { 200: ok(ref("AuthResult"), "User and token"), ...fail(400, 401, 429) },
      },
    },
    "/api/auth/check-email": {
      post: {
        tags: ["Auth"],
        summary: "Check an email before registering (rate limited). Answer shape not confirmed",
        security: [],
        requestBody: body({ email: str("sarah@mail.com") }, ["email"]),
        responses: {
          200: ok({ type: "object" }, "Result of the check (shape to be confirmed by the owner)"),
          ...fail(400, 429),
        },
      },
    },
    "/api/auth/google": {
      post: {
        tags: ["Auth"],
        summary: "Log in with Google. Body field name not confirmed",
        security: [],
        requestBody: body(
          { credential: str("google id token") },
          ["credential"]
        ),
        responses: { 200: ok(ref("AuthResult"), "User and token"), ...fail(400, 401) },
      },
    },
    "/api/auth/me": {
      get: {
        tags: ["Auth"],
        summary: "Get the logged in user",
        responses: { 200: ok(ref("User")), ...fail(401) },
      },
    },
    "/api/users/me": {
      put: {
        tags: ["Auth"],
        summary: "Update my profile (name, avatar, password)",
        requestBody: body({
          name: str("Sarah Ayman"),
          avatar: str(""),
          password: str("newpassword"),
        }),
        responses: { 200: ok(ref("User")), ...fail(400, 401) },
      },
    },

    // ===== Boards (Member 2) =====
    "/api/boards": {
      post: {
        tags: ["Boards"],
        summary: "Create a board",
        requestBody: body({ title: str("My board") }, ["title"]),
        responses: { 200: ok(ref("Board")), ...fail(400, 401) },
      },
      get: {
        tags: ["Boards"],
        summary: "Get the boards of the logged in user",
        responses: { 200: ok(list("Board")), ...fail(401) },
      },
    },
    "/api/boards/{id}": {
      get: {
        tags: ["Boards"],
        summary: "Get one board with its members (board member only)",
        parameters: [p("id", "Board id")],
        responses: { 200: ok(ref("Board")), ...fail(401, 403, 404) },
      },
      put: {
        tags: ["Boards"],
        summary: "Rename a board (board member only)",
        parameters: [p("id", "Board id")],
        requestBody: body({ title: str("New title") }),
        responses: { 200: ok(ref("Board")), ...fail(400, 401, 403, 404) },
      },
      delete: {
        tags: ["Boards"],
        summary: "Delete a board (owner only)",
        parameters: [p("id", "Board id")],
        responses: { 200: ok(idOnly), ...fail(401, 403, 404) },
      },
    },
    "/api/boards/{id}/members": {
      post: {
        tags: ["Boards"],
        summary: "Add a member to the board by email (owner only)",
        parameters: [p("id", "Board id")],
        requestBody: body({ email: str("friend@mail.com") }, ["email"]),
        responses: { 200: ok(ref("Board")), ...fail(400, 401, 403, 404) },
      },
    },
    "/api/boards/{id}/members/{userId}": {
      delete: {
        tags: ["Boards"],
        summary: "Remove a member from the board (owner only)",
        parameters: [p("id", "Board id"), p("userId", "User id")],
        responses: { 200: ok(ref("Board")), ...fail(401, 403, 404) },
      },
    },

    // ===== Lists (Member 3) =====
    "/api/boards/{boardId}/lists": {
      get: {
        tags: ["Lists"],
        summary: "Get the lists of a board, each with its cards, sorted by position",
        parameters: [p("boardId", "Board id")],
        responses: { 200: ok(list("List")), ...fail(401, 403, 404) },
      },
      post: {
        tags: ["Lists"],
        summary: "Create a list in a board",
        parameters: [p("boardId", "Board id")],
        requestBody: body({ title: str("To do") }, ["title"]),
        responses: { 200: ok(ref("List")), ...fail(400, 401, 403, 404) },
      },
    },
    "/api/lists/{id}": {
      put: {
        tags: ["Lists"],
        summary: "Rename a list",
        parameters: [p("id", "List id")],
        requestBody: body({ title: str("Doing") }, ["title"]),
        responses: { 200: ok(ref("List")), ...fail(400, 401, 403, 404) },
      },
      delete: {
        tags: ["Lists"],
        summary: "Delete a list (also deletes its cards and comments)",
        parameters: [p("id", "List id")],
        responses: { 200: ok(idOnly), ...fail(401, 403, 404) },
      },
    },
    "/api/lists/{id}/move": {
      put: {
        tags: ["Lists"],
        summary: "Move a list to a new position",
        parameters: [p("id", "List id")],
        requestBody: body({ position: { type: "number", example: 65536 } }, ["position"]),
        responses: { 200: ok(ref("List")), ...fail(400, 401, 403, 404) },
      },
    },

    // ===== Cards (Member 4) =====
    "/api/lists/{listId}/cards": {
      post: {
        tags: ["Cards"],
        summary: "Create a card in a list",
        parameters: [p("listId", "List id")],
        requestBody: body({ title: str("Write report") }, ["title"]),
        responses: { 200: ok(ref("Card")), ...fail(400, 401, 403, 404) },
      },
    },
    "/api/cards/{id}": {
      get: {
        tags: ["Cards"],
        summary: "Get one card (populated)",
        parameters: [p("id", "Card id")],
        responses: { 200: ok(ref("Card")), ...fail(400, 401, 403, 404) },
      },
      put: {
        tags: ["Cards"],
        summary: "Change the title or description of a card",
        parameters: [p("id", "Card id")],
        requestBody: body({
          title: str("New title"),
          description: str("More details"),
        }),
        responses: { 200: ok(ref("Card")), ...fail(400, 401, 403, 404) },
      },
      delete: {
        tags: ["Cards"],
        summary: "Delete a card",
        parameters: [p("id", "Card id")],
        responses: { 200: ok(idOnly), ...fail(400, 401, 403, 404) },
      },
    },
    "/api/cards/{id}/move": {
      put: {
        tags: ["Cards"],
        summary: "Move a card to a list and position (drag and drop)",
        parameters: [p("id", "Card id")],
        requestBody: body(
          {
            toListId: str("list id"),
            position: { type: "number", example: 65536 },
          },
          ["toListId", "position"]
        ),
        responses: { 200: ok(ref("Card")), ...fail(400, 401, 403, 404) },
      },
    },

    // ===== Card details (Member 5) =====
    "/api/cards/{id}/members/{userId}": {
      post: {
        tags: ["Card details"],
        summary: "Add a member to a card (the user must be on the board)",
        parameters: [p("id", "Card id"), p("userId", "User id")],
        responses: { 200: ok(ref("Card"), "Updated card"), ...fail(400, 401, 403, 404) },
      },
      delete: {
        tags: ["Card details"],
        summary: "Remove a member from a card",
        parameters: [p("id", "Card id"), p("userId", "User id")],
        responses: { 200: ok(ref("Card"), "Updated card"), ...fail(400, 401, 403, 404) },
      },
    },
    "/api/cards/{id}/due": {
      put: {
        tags: ["Card details"],
        summary: "Set or remove the due date, or mark it done",
        parameters: [p("id", "Card id")],
        requestBody: body({
          dueDate: {
            type: "string",
            nullable: true,
            example: "2026-12-25T10:00:00.000Z",
            description: "ISO date, or null to remove the due date",
          },
          dueComplete: { type: "boolean", example: false },
        }),
        responses: { 200: ok(ref("Card"), "Updated card"), ...fail(400, 401, 403, 404) },
      },
    },
    "/api/cards/{id}/labels/{labelId}": {
      post: {
        tags: ["Card details"],
        summary: "Add a label to a card (the label must be on the board)",
        parameters: [p("id", "Card id"), p("labelId", "Label id")],
        responses: { 200: ok(ref("Card"), "Updated card"), ...fail(400, 401, 403, 404) },
      },
      delete: {
        tags: ["Card details"],
        summary: "Remove a label from a card",
        parameters: [p("id", "Card id"), p("labelId", "Label id")],
        responses: { 200: ok(ref("Card"), "Updated card"), ...fail(400, 401, 403, 404) },
      },
    },
    "/api/boards/{boardId}/labels": {
      post: {
        tags: ["Card details"],
        summary: "Create a label on a board",
        parameters: [p("boardId", "Board id")],
        requestBody: body(
          { name: str("Urgent"), color: str("#e11d1d") },
          ["name", "color"]
        ),
        responses: { 200: ok(ref("Board"), "Board with the new label"), ...fail(400, 401, 403) },
      },
    },
    "/api/boards/{boardId}/labels/{labelId}": {
      put: {
        tags: ["Card details"],
        summary: "Rename or recolor a label",
        parameters: [p("boardId", "Board id"), p("labelId", "Label id")],
        requestBody: body({ name: str("Done"), color: str("#16a34a") }),
        responses: { 200: ok(ref("Board"), "Board with the updated label"), ...fail(401, 403, 404) },
      },
      delete: {
        tags: ["Card details"],
        summary: "Delete a label from the board (also removes it from all cards)",
        parameters: [p("boardId", "Board id"), p("labelId", "Label id")],
        responses: { 200: ok(ref("Board"), "Board without the label"), ...fail(401, 403, 404) },
      },
    },

    // ===== Comments, AI, Search (Member 6) =====
    "/api/cards/{cardId}/comments": {
      get: {
        tags: ["Comments"],
        summary: "Get the comments of a card, newest last",
        parameters: [p("cardId", "Card id")],
        responses: { 200: ok(list("Comment")), ...fail(400, 401, 403, 404) },
      },
      post: {
        tags: ["Comments"],
        summary: "Add a comment to a card",
        parameters: [p("cardId", "Card id")],
        requestBody: body({ text: str("Looks good") }, ["text"]),
        responses: { 200: ok(ref("Comment")), ...fail(400, 401, 403, 404) },
      },
    },
    "/api/cards/{cardId}/comments/summary": {
      post: {
        tags: ["AI"],
        summary: "Ask the AI to summarize the comments of a card",
        parameters: [p("cardId", "Card id")],
        responses: {
          200: ok(
            { type: "object", properties: { summary: { type: "string" } } },
            "The summary text"
          ),
          ...fail(400, 401, 403, 404),
        },
      },
    },
    "/api/comments/{id}": {
      put: {
        tags: ["Comments"],
        summary: "Edit a comment (author only)",
        parameters: [p("id", "Comment id")],
        requestBody: body({ text: str("Edited text") }, ["text"]),
        responses: { 200: ok(ref("Comment")), ...fail(400, 401, 403, 404) },
      },
      delete: {
        tags: ["Comments"],
        summary: "Delete a comment (author only)",
        parameters: [p("id", "Comment id")],
        responses: { 200: ok(idOnly), ...fail(401, 403, 404) },
      },
    },
    "/api/comments/{id}/like": {
      post: {
        tags: ["Comments"],
        summary: "Like a comment, or remove my like if I already liked it (toggle)",
        parameters: [p("id", "Comment id")],
        responses: { 200: ok(ref("Comment"), "Updated comment (shape to be confirmed)"), ...fail(401, 403, 404) },
      },
    },
    "/api/search": {
      get: {
        tags: ["Search"],
        summary: "Search boards and cards (only the user's own boards)",
        parameters: [
          {
            name: "q",
            in: "query",
            required: true,
            description: "Text to search for",
            schema: { type: "string", example: "report" },
          },
        ],
        responses: {
          200: ok(
            {
              type: "object",
              properties: { boards: list("Board"), cards: list("Card") },
            },
            "Matching boards and cards"
          ),
          ...fail(400, 401),
        },
      },
    },

    // ===== Notifications =====
    "/api/notifications": {
      get: {
        tags: ["Notifications"],
        summary: "Get my notifications",
        responses: { 200: ok(list("Notification")), ...fail(401) },
      },
    },
    "/api/notifications/read-all": {
      put: {
        tags: ["Notifications"],
        summary: "Mark all my notifications as read",
        responses: { 200: ok({ type: "object" }, "Done (shape to be confirmed)"), ...fail(401) },
      },
    },
    "/api/notifications/{id}/read": {
      put: {
        tags: ["Notifications"],
        summary: "Mark one notification as read",
        parameters: [p("id", "Notification id")],
        responses: { 200: ok(ref("Notification")), ...fail(401, 404) },
      },
    },

    // ===== Workspaces =====
    "/api/workspaces": {
      get: {
        tags: ["Workspaces"],
        summary: "Get my workspaces",
        responses: { 200: ok(list("Workspace")), ...fail(401) },
      },
    },
    "/api/workspaces/{id}": {
      get: {
        tags: ["Workspaces"],
        summary: "Get one workspace",
        parameters: [p("id", "Workspace id")],
        responses: { 200: ok(ref("Workspace")), ...fail(401, 403, 404) },
      },
      patch: {
        tags: ["Workspaces"],
        summary: "Rename a workspace. Body field name not confirmed",
        parameters: [p("id", "Workspace id")],
        requestBody: body({ name: str("My workspace") }, ["name"]),
        responses: { 200: ok(ref("Workspace")), ...fail(400, 401, 403, 404) },
      },
    },
    "/api/workspaces/{id}/boards": {
      post: {
        tags: ["Workspaces"],
        summary: "Create a new board inside a workspace",
        parameters: [p("id", "Workspace id")],
        requestBody: body({ title: str("My board") }, ["title"]),
        responses: { 200: ok(ref("Board")), ...fail(400, 401, 403, 404) },
      },
    },
    "/api/workspaces/{id}/boards/{boardId}": {
      put: {
        tags: ["Workspaces"],
        summary: "Add an existing board to a workspace",
        parameters: [p("id", "Workspace id"), p("boardId", "Board id")],
        responses: { 200: ok(ref("Workspace")), ...fail(400, 401, 403, 404) },
      },
      delete: {
        tags: ["Workspaces"],
        summary: "Remove a board from a workspace (the board is not deleted)",
        parameters: [p("id", "Workspace id"), p("boardId", "Board id")],
        responses: { 200: ok(ref("Workspace")), ...fail(401, 403, 404) },
      },
    },
    "/api/workspaces/{id}/members": {
      get: {
        tags: ["Workspaces"],
        summary: "Get the members of a workspace",
        parameters: [p("id", "Workspace id")],
        responses: { 200: ok(list("User")), ...fail(401, 403, 404) },
      },
      post: {
        tags: ["Workspaces"],
        summary: "Add a member to a workspace by email. Body field name not confirmed",
        parameters: [p("id", "Workspace id")],
        requestBody: body({ email: str("friend@mail.com") }, ["email"]),
        responses: { 200: ok(ref("Workspace")), ...fail(400, 401, 403, 404) },
      },
    },
  },

  components: {
    securitySchemes: {
      bearerAuth: { type: "http", scheme: "bearer", bearerFormat: "JWT" },
    },
    schemas: {
      User: {
        type: "object",
        properties: {
          _id: { type: "string" },
          name: { type: "string" },
          email: { type: "string" },
          avatar: { type: "string" },
        },
      },
      AuthResult: {
        type: "object",
        properties: { user: ref("User"), token: { type: "string" } },
      },
      Label: {
        type: "object",
        properties: {
          _id: { type: "string" },
          name: { type: "string" },
          color: { type: "string" },
        },
      },
      Board: {
        type: "object",
        properties: {
          _id: { type: "string" },
          title: { type: "string" },
          owner: { type: "string" },
          members: { type: "array", items: ref("User") },
          labels: list("Label"),
        },
      },
      Card: {
        type: "object",
        properties: {
          _id: { type: "string" },
          board: { type: "string" },
          list: { type: "string" },
          title: { type: "string" },
          description: { type: "string" },
          position: { type: "number" },
          members: { type: "array", items: { type: "string" }, description: "user ids" },
          labels: { type: "array", items: { type: "string" }, description: "label ids from the board" },
          dueDate: { type: "string", nullable: true },
          dueComplete: { type: "boolean" },
        },
      },
      List: {
        type: "object",
        properties: {
          _id: { type: "string" },
          board: { type: "string" },
          title: { type: "string" },
          position: { type: "number" },
          cards: list("Card"),
        },
      },
      Comment: {
        type: "object",
        properties: {
          _id: { type: "string" },
          card: { type: "string" },
          board: { type: "string" },
          author: ref("User"),
          text: { type: "string" },
          createdAt: { type: "string" },
        },
      },
      Workspace: {
        type: "object",
        properties: {
          _id: { type: "string" },
          name: { type: "string" },
          owner: { type: "string" },
          members: { type: "array", items: { type: "string" } },
          boards: { type: "array", items: { type: "string" } },
        },
      },
      Notification: {
        type: "object",
        properties: {
          _id: { type: "string" },
          message: { type: "string" },
          read: { type: "boolean" },
          createdAt: { type: "string" },
        },
      },
      Error: {
        type: "object",
        properties: {
          success: { type: "boolean", example: false },
          message: { type: "string" },
        },
      },
    },
    responses: {
      BadRequest: {
        description: "Bad request (missing or invalid data)",
        content: { "application/json": { schema: ref("Error") } },
      },
      Unauthorized: {
        description: "Missing or invalid token",
        content: { "application/json": { schema: ref("Error") } },
      },
      Forbidden: {
        description: "You are not allowed (not a board member or not the owner or author)",
        content: { "application/json": { schema: ref("Error") } },
      },
      NotFound: {
        description: "Not found",
        content: { "application/json": { schema: ref("Error") } },
      },
      TooManyRequests: {
        description: "Too many requests, try again later (rate limit)",
        content: { "application/json": { schema: ref("Error") } },
      },
    },
  },
};

export default swaggerDocument;