import express from "express";
import {
  generateAndSaveSet,
  toggleFavorite,
  getMySets,
  getSetById,
  getFavorites,
} from "../controllers/flashcardController.js";
import { protect } from "../middleware/authMiddleware.js";

const router = express.Router();

router.use(protect);

router.post("/generate", protect, generateAndSaveSet);
router.get("/mysets", getMySets);
router.get("/favorites", getFavorites); // moved up before /:setId
router.get("/favourites", getFavorites); // optional alias
router.get("/:setId", getSetById);
router.patch("/:setId/favorite/:cardId", toggleFavorite);

export default router;
