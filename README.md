# Trello Clone (Team 17)

A team task management app: boards, lists and cards, with real-time updates.

**Live app:** `https://melodious-delight-production-5ecf14e5.up.railway.app/login` · **API docs (Swagger):** `https://minimal-trello-cloneteam-17-production-85f055a5.up.railway.app/api-docs/`

## Tech stack

React (Vite), Node.js, Express, MongoDB (Mongoose), Socket.IO, JWT

## How to run

You need Node.js 22+ and a MongoDB connection string.

```bash
# backend
cd server
npm install
npm run dev
Open http://localhost:5000/api/health in browser

# frontend (in a second terminal)
cd client
npm install
npm run dev
Open http://localhost:5173 in browser
```
OR
```bash
docker compose up --build
```

## Team contributions

| Member | Name | Feature | 
|---|---|---|---|
| 1 | Natalie David Nashaat | Authentication Logic, Google sign-up, profile, Socket.IO setup, deployment (Railway), Docker |
| 2 | Hla mohamed shebl sakr | Boards, members, access rule, notifications |
| 3 | Rana Saleh | Lists management (Create, Read, Update, Delete), List reordering using Drag and Drop, and real-time List updates using Socket.IO |
| 4 | Farida ahmed | Comments search boards and cards, workspace, Gemini api, notifactions in workspace, Database Schema |
| 5 | Sarah Ayman | Card members, due dates, labels, Swagger docs |
| 6 | Eman Tarek Mohamed | Card Management, workspace|

## API documentation

Protected routes need the header `Authorization: Bearer <token>`.

Most answers look like `{ "success": true, "data": ... }`.
Errors look like `{ "success": false, "message": "..." }`.

**Access:** Public = no login. Auth = logged in. Member = on the board. Owner = created it. Author = wrote it.

### Auth and profile

| Method | Route | Body | Access |
|---|---|---|---|
| POST | `/api/auth/register` | name, email, password | Public |
| POST | `/api/auth/login` | email, password | Public |
| POST | `/api/auth/check-email` | email | Public |
| POST | `/api/auth/google` | credential | Public |
| GET | `/api/auth/me` | none | Auth |
| PUT | `/api/users/me` | name, avatar, password, currentPassword | Auth |

Example: `POST /api/auth/login`

```json
// request
{ "email": "sara@mail.com", "password": "pass1234" }

// response
{ "success": true, "data": { "user": { "_id": "...", "name": "Sara", "email": "sara@mail.com", "avatar": "" }, "token": "..." } }
```

### Workspaces

| Method | Route | Body | Access |
|---|---|---|---|
| GET | `/api/workspaces` | none | Auth |
| GET | `/api/workspaces/:id` | none | Workspace member (if private) |
| PATCH | `/api/workspaces/:id` | name | Workspace owner |
| POST | `/api/workspaces/:id/boards` | title, background | Workspace member |
| PUT | `/api/workspaces/:id/boards/:boardId` | none | Board owner + workspace member |
| DELETE | `/api/workspaces/:id/boards/:boardId` | none | Board owner + workspace member |
| GET | `/api/workspaces/:id/members` | none | Workspace member |
| POST | `/api/workspaces/:id/members` | email | Workspace owner |

### Boards

| Method | Route | Body | Access |
|---|---|---|---|
| POST | `/api/boards` | title, background | Auth |
| GET | `/api/boards` | none | Auth |
| GET | `/api/boards/:id` | none | Member |
| PUT | `/api/boards/:id` | title | Member |
| DELETE | `/api/boards/:id` | none | Owner |
| POST | `/api/boards/:id/members` | email | Owner |
| DELETE | `/api/boards/:id/members/:userId` | none | Owner |

### Lists and cards

| Method | Route | Body | Access |
|---|---|---|---|
| GET | `/api/boards/:boardId/lists` | none | Member |
| POST | `/api/boards/:boardId/lists` | title | Member |
| PUT | `/api/lists/:id` | title | Member |
| DELETE | `/api/lists/:id` | none | Member |
| PUT | `/api/lists/:id/move` | listIds (all list ids in the new order) | Member |
| POST | `/api/lists/:listId/cards` | title | Member |
| GET | `/api/cards/:id` | none | Member |
| PUT | `/api/cards/:id` | title, description | Member |
| DELETE | `/api/cards/:id` | none | Member |
| PUT | `/api/cards/:id/move` | toListId, position | Member |

### Card details

| Method | Route | Body | Access |
|---|---|---|---|
| POST | `/api/boards/:boardId/labels` | name, color | Member |
| PUT | `/api/boards/:boardId/labels/:labelId` | name, color | Member |
| DELETE | `/api/boards/:boardId/labels/:labelId` | none | Member |
| POST | `/api/cards/:id/members/:userId` | none | Member |
| DELETE | `/api/cards/:id/members/:userId` | none | Member |
| PUT | `/api/cards/:id/due` | dueDate, dueComplete | Member |
| POST | `/api/cards/:id/labels/:labelId` | none | Member |
| DELETE | `/api/cards/:id/labels/:labelId` | none | Member |

### Comments, AI, search, notifications

| Method | Route | Body | Access |
|---|---|---|---|
| GET | `/api/cards/:cardId/comments` | none | Member |
| POST | `/api/cards/:cardId/comments` | text | Member |
| PUT | `/api/comments/:id` | text | Author |
| DELETE | `/api/comments/:id` | none | Author |
| POST | `/api/comments/:id/like` | none | Member |
| POST | `/api/cards/:cardId/comments/summary` | none (needs 3+ comments) | Member |
| GET | `/api/search?q=word` | none (optional `scope=boards`) | Auth |
| GET | `/api/notifications` | none | Auth |
| PUT | `/api/notifications/read-all` | none | Auth |
| PUT | `/api/notifications/:id/read` | none | Auth |

### Real-time events (Socket.IO)

The client sends `join-board` and `leave-board` with a board id. The server sends:

- `list:created`, `list:updated`, `list:moved`, `list:deleted`
- `card:created`, `card:updated`, `card:moved`, `card:deleted`
- `board:updated`, `board:memberAdded`, `board:memberRemoved`
- `comment:created`, `comment:updated`, `comment:deleted`
- `socket-error` (joining a board was refused)

## Database schema

```mermaid
erDiagram
    Workspace {
        ObjectId _id PK
        string name
        ObjectId owner FK, UK
        ObjectId[] members FK
        string visibility "private or public"
        date createdAt
        date updatedAt
    }
    User {
        ObjectId _id PK
        string name
        string email UK
        string passwordHash
        string googleId
        string avatar
        date createdAt
        date updatedAt
    }
    Board {
        ObjectId _id PK
        string title
        ObjectId owner FK
        ObjectId[] members FK
        ObjectId workspace FK "optional"
        Label[] labels "embedded"
        string background
        date createdAt
        date updatedAt
    }
    List {
        ObjectId _id PK
        ObjectId board FK
        string title
        number position
    }
    Card {
        ObjectId _id PK
        ObjectId board FK
        ObjectId list FK
        string title
        string description
        number position
        ObjectId[] members FK
        ObjectId[] labels FK
        date dueDate
        boolean dueComplete
        date createdAt
        date updatedAt
    }
    Label["Label (embedded in Board)"] {
        ObjectId _id PK
        string name
        string color
    }
    Comment {
        ObjectId _id PK
        ObjectId card FK
        ObjectId board FK
        ObjectId author FK
        string text
        boolean edited
        ObjectId[] likes FK
        date createdAt
        date updatedAt
    }
    Notification {
        ObjectId _id PK
        ObjectId recipient FK
        ObjectId actor FK
        string type "board:added or workspace:added"
        ObjectId board FK "optional"
        ObjectId workspace FK "optional"
        boolean read
        date createdAt
        date updatedAt
    }
    User |o--|| Workspace : "owns (1:1)"
    User }o--o{ Workspace : "member of"
    Workspace |o--o{ Board : "contains (optional)"
    User ||--o{ Board : owns
    User }o--o{ Board : "member of"
    Board ||--|{ List : "has (cascade)"
    Board ||--o{ Card : "has (cascade)"
    List ||--o{ Card : "has (cascade)"
    Board ||--o{ Label : embeds
    Card }o--o{ Label : "tagged with"
    User ||--o{ Comment : writes
    User }o--o{ Comment : likes
    Board ||--o{ Comment : "has (cascade)"
    Card ||--o{ Comment : "has (cascade)"
    User }o--o{ Card : "assigned to"
    User ||--o{ Notification : receives
    User ||..o{ Notification : triggers
    Notification }o..o| Workspace : references
    Notification }o..o| Board : references
```
