import express from "express";
import cardController from "../controllers/cardController.mjs";

const router = express.Router();

router.get("/", cardController.getAllCards); // GET /api/cards
router.get("/:id", cardController.getCardById); // GET /api/cards/:id
router.get("/random/:count", cardController.getRandomCards); // GET /api/cards/random/:count

export default router;
