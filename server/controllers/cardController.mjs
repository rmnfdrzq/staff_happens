import Card from "../models/card.mjs";

const cardController = {
  // Get all cards
  getAllCards: async (req, res) => {
    try {
      const cards = await Card.getAll();
      res.json({ status: 200, cards: cards, message: "All cards" });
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

  // Get a set of random cards
  getRandomCards: async (req, res) => {
    try {
      const { count, currentCards } = req.body;

      if (isNaN(count) || count <= 0) {
        return res.status(400).json({
          error: "Invalid count parameter. Must be a positive number.",
        });
      }

      const existingCardIds = new Set(
        currentCards ? currentCards.map((card) => card.id) : []
      );

      const uniqueRandomCards = [];

      let attempts = 0;
      const MAX_ATTEMPTS = 100;

      while (uniqueRandomCards.length < count && attempts < MAX_ATTEMPTS) {
        const [candidateCard] = await Card.getRandom(1);

        if (!candidateCard) {
          if (uniqueRandomCards.length === 0) {
            return res.status(404).json({
              error: "No new cards available to fulfill the request.",
            });
          } else {
            break;
          }
        }

        if (!existingCardIds.has(candidateCard.id)) {
          uniqueRandomCards.push(candidateCard);
          existingCardIds.add(candidateCard.id);
        }
        attempts++;
      }

      res.json(uniqueRandomCards);
    } catch (error) {
      console.error("Error fetching random cards:", error);
      res.status(500).json({ error: "Internal server error" });
    }
  },
};

export default cardController;
