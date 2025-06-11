import express from "express";
import { getRandomCards, getCardById } from "../models/cards.mjs";

const router = express.Router();

// Middleware for API protection
const isAuthenticated = (req, res, next) => {
  if (req.isAuthenticated()) {
    return next();
  }
  res.status(401).json({ message: "Unauthorized" });
};

// Get random cards (to start game, for all users)
router.get("/random/:count", async (req, res) => {
  try {
    const count = parseInt(req.params.count, 10);
    if (isNaN(count) || count <= 0) {
      return res.status(400).json({ message: "Invalid count parameter" });
    }
    const cards = await getRandomCards(req.db, count);

    const cardsWithoutIndex = cards.map((c) => ({
      id: c.id,
      name: c.name,
      image: c.image,
    }));
    res.json(cardsWithoutIndex);
  } catch (error) {
    console.error("Error fetching random cards:", error);
    res.status(500).json({ message: "Internal server error" });
  }
});

// Get card info by id
router.get("/:id", isAuthenticated, async (req, res) => {
  try {
    const cardId = parseInt(req.params.id, 10);
    if (isNaN(cardId)) {
      return res.status(400).json({ message: "Invalid card ID" });
    }
    const card = await getCardById(req.db, cardId);
    if (!card) {
      return res.status(404).json({ message: "Card not found" });
    }
    res.json(card);
  } catch (error) {
    console.error("Error fetching card by ID:", error);
    res.status(500).json({ message: "Internal server error" });
  }
});

export default router;
