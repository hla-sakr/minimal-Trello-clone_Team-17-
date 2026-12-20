//GET /api/search?q=word&scope=boards -> matching boards, most recently updated first
import api from "./axios";

export const searchBoards = (q) =>
    api.get("/search", { params: { q, scope: "boards" } }).then((res) => res.data.data.boards);
