import Card from "../models/card.mjs";
import Game from "../models/game.mjs";

const cardController = {
  /**
   * Retrieves all cards from the database.
   *
   * @param {Object} req The Express request object.
   * @param {Object} res The Express response object.
   * @returns {Promise<void>} Sends a JSON response with status 200 or 500.
   */
  getAllCards: async (req, res) => {
    try {
      const cards = await Card.getAll();
      res.json({ status: 200, cards: cards, message: "All cards" });
    } catch (error) {
      console.error("Error fetching cards:", error);
      res.status(500).json({ error: "Internal server error" });
    }
  },

  /**
   * Retrieves a single card by its ID.
   *
   * @param {Object} req The Express request object, with `req.params.id` representing the card ID.
   * @param {Object} res The Express response object.
   * @returns {Promise<void>} Sends a JSON response with status 200, 404, or 500.
   */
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

  /**
   * Retrieves a specified count of random cards.
   * Optionally excludes cards that have already been played in a given game.
   * - Validates the `count` parameter to ensure it's a positive number.
   * - If `gameId` is provided, fetches the IDs of already played cards for exclusion.
   * - Fetches unique random cards, excluding those already played.
   * - Responds with the unique random cards, a 400 for invalid count, a 404 if no new cards are available,
   * or a 500 for internal server errors.
   *
   * @param {Object} req The Express request object, with `req.body` containing `count` (number of cards) and optional `gameId`.
   * @param {Object} res The Express response object.
   * @returns {Promise<void>} Sends a JSON response with status 200, 400, 404, or 500.
   */
  getRandomCards: async (req, res) => {
    try {
      const { count, gameId } = req.body;

      if (isNaN(count) || count <= 0) {
        return res.status(400).json({
          error: "Invalid count parameter. Must be a positive number.",
        });
      }

      let excludedCardIds = [];
      if (gameId) {
        excludedCardIds = await Game.getPlayedCardIds(gameId);
      }

      const uniqueRandomCards = await Card.getRandom(count, excludedCardIds);

      if (uniqueRandomCards.length === 0) {
        return res.status(404).json({
          error: "No new cards available to fulfill the request.",
        });
      }

      res.json(uniqueRandomCards);
    } catch (error) {
      console.error("Error fetching random cards:", error);
      res.status(500).json({ error: "Internal server error" });
    }
  },
};

export default cardController;
