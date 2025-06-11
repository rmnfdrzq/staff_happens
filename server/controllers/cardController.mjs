import Card from "../models/card.mjs";

const cardController = {
  // Get all cards
  getAllCards: async (req, res) => {
    try {
      const cards = await Card.getAll();
      res.json(cards);
    } catch (error) {
      console.error("Error fetching cards:", error);
      res.status(500).json({ error: "Internal server error" });
    }
  },

  // Get a single card by ID
  getCardById: async (req, res) => {
    try {
      const card = await Card.findById(req.params.id);
      if (!card) {
        return res.status(404).json({ error: "Card not found" });
      }
      res.json(card);
    } catch (error) {
      console.error("Error fetching card by ID:", error);
      res.status(500).json({ error: "Internal server error" });
    }
  },

  // Create a new card (if you have admin functionality to add cards)
  createCard: async (req, res) => {
    const { name, image, bad_luck_index } = req.body;
    if (!name || !image || bad_luck_index === undefined) {
      return res
        .status(400)
        .json({ error: "Name, image, and bad_luck_index are required" });
    }
    try {
      const newCard = await Card.create(name, image, bad_luck_index);
      res.status(201).json(newCard);
    } catch (error) {
      if (error.message.includes("UNIQUE constraint failed")) {
        return res
          .status(409)
          .json({ error: "Card with this bad_luck_index already exists" });
      }
      console.error("Error creating card:", error);
      res.status(500).json({ error: "Internal server error" });
    }
  },

  // Update an existing card (if you have admin functionality)
  updateCard: async (req, res) => {
    const { id } = req.params;
    const { name, image, bad_luck_index } = req.body;
    if (!name || !image || bad_luck_index === undefined) {
      return res.status(400).json({
        error: "Name, image, and bad_luck_index are required for update",
      });
    }
    try {
      const updated = await Card.update(id, name, image, bad_luck_index);
      if (!updated) {
        return res
          .status(404)
          .json({ error: "Card not found or no changes made" });
      }
      res.json({ message: "Card updated successfully" });
    } catch (error) {
      if (error.message.includes("UNIQUE constraint failed")) {
        return res.status(409).json({
          error: "Another card with this bad_luck_index already exists",
        });
      }
      console.error("Error updating card:", error);
      res.status(500).json({ error: "Internal server error" });
    }
  },

  // Delete a card (if you have admin functionality)
  deleteCard: async (req, res) => {
    try {
      const deleted = await Card.delete(req.params.id);
      if (!deleted) {
        return res.status(404).json({ error: "Card not found" });
      }
      res.status(204).send();
    } catch (error) {
      console.error("Error deleting card:", error);
      res.status(500).json({ error: "Internal server error" });
    }
  },
};

export default cardController;
