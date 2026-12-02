//Search endpoint
import { Router } from "express";
import { auth } from "../middleware/authToken.js";
import { search } from "../controllers/searchController.js";

const router = Router();

//endpoint: GET /api/search?q=keyword
router.get("/", auth, search);

export default router;