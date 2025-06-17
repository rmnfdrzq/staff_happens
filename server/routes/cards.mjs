import express from "express";
import cardController from "../controllers/cardController.mjs";

const router = express.Router();

router.get("/", cardController.getAllCards); // GET /api/cards
router.get("/:id", cardController.getCardById); // GET /api/cards/:id
router.post("/random", cardController.getRandomCards); // POST /api/cards/random

export default router;
