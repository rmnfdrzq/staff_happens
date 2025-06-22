import express from "express";
import cardController from "../controllers/cardController.mjs";

const router = express.Router();

router.post("/random", cardController.getRandomCards); // POST /api/cards/random

export default router;
