import Game from "../models/game.mjs";
import Card from "../models/card.mjs";
import { getDb } from "../database/connection.mjs";

const gameController = {
  // Start a new game
  startGame: async (req, res) => {
    // A user must be logged in to start a game
    if (!req.user) {
      return res
        .status(401)
        .json({ error: "Authentication required to start a game" });
    }

    try {
      // Check if user already has an active game
      const existingGame = await Game.findActiveGameByUserId(req.user.id);
      if (existingGame) {
        return res.status(409).json({
          error:
            "You already have an active game. Please finish it or continue.",
        });
      }

      const newGame = await Game.create(req.user.id);
      res
        .status(201)
        .json({ message: "Game started successfully", game: newGame });
    } catch (error) {
      console.error("Error starting game:", error);
      res.status(500).json({ error: "Internal server error" });
    }
  },

  // Get current active game for the user
  getActiveGame: async (req, res) => {
    if (!req.user) {
      return res
        .status(401)
        .json({ error: "Authentication required to get game status" });
    }

    try {
      const game = await Game.findActiveGameByUserId(req.user.id);
      if (!game) {
        return res
          .status(404)
          .json({ message: "No active game found for this user." });
      }

      const gameCards = await Game.getGameCards(game.id);
      res.json({ game, cards: gameCards });
    } catch (error) {
      console.error("Error fetching active game:", error);
      res.status(500).json({ error: "Internal server error" });
    }
  },

  // Play a round (draw a card)
  playRound: async (req, res) => {
    if (!req.user) {
      return res
        .status(401)
        .json({ error: "Authentication required to play a round" });
    }

    const db = getDb(); // Get the DB connection for transaction

    let transaction; // To hold the transaction object
    try {
      transaction = await db.run("BEGIN TRANSACTION;"); // Start transaction

      const game = await Game.findActiveGameByUserId(req.user.id);
      if (!game) {
        await db.run("ROLLBACK;"); // Rollback if no active game
        return res
          .status(404)
          .json({ error: "No active game found. Please start a new game." });
      }
      if (game.status !== "in_progress") {
        await db.run("ROLLBACK;"); // Rollback if game is not in progress
        return res.status(400).json({ error: "Game is not in progress." });
      }

      const allCards = await Card.getAll();
      if (allCards.length === 0) {
        await db.run("ROLLBACK;");
        return res
          .status(500)
          .json({ error: "No cards available in the database." });
      }

      // Logic to pick a random card that hasn't been played in this game yet
      const playedCards = await Game.getGameCards(game.id);
      const playedCardIds = new Set(playedCards.map((gc) => gc.card_id));
      const availableCards = allCards.filter(
        (card) => !playedCardIds.has(card.id)
      );

      if (availableCards.length === 0) {
        // All cards played, game might end (or reset if infinite play is desired)
        await db.run("ROLLBACK;");
        return res.status(400).json({
          error: "All available cards have been played in this game.",
        });
      }

      // Pick a random card from available ones
      const randomCard =
        availableCards[Math.floor(Math.random() * availableCards.length)];

      // Determine card outcome based on bad_luck_index (example logic)
      const randomOutcome = Math.random() * 100; // Random number between 0 and 100
      let cardStatus = "initial"; // Default, will be 'won' or 'lost' based on game logic

      // Example game logic: if randomOutcome is less than bad_luck_index, you lose the card
      if (randomOutcome < randomCard.bad_luck_index) {
        cardStatus = "lost";
      } else {
        cardStatus = "won";
      }

      // Add the chosen card to game_cards for the current round
      const currentRoundNumber = playedCards.length + 1; // Simple round numbering
      await Game.addGameCard(
        game.id,
        randomCard.id,
        cardStatus,
        currentRoundNumber
      );

      let updatedGameStatus = "in_progress";
      let cardsCollected = game.cards_collected;

      if (cardStatus === "won") {
        await Game.incrementCollectedCards(game.id);
        cardsCollected = game.cards_collected + 1; // Update for response
        // Define winning condition (e.g., collect 5 cards)
        if (cardsCollected >= 5) {
          // Example win condition
          updatedGameStatus = "won";
          await Game.updateStatus(game.id, updatedGameStatus, cardsCollected);
          await db.run("COMMIT;");
          return res.json({
            message: "Round played. You collected a card! Game won!",
            game: {
              ...game,
              status: updatedGameStatus,
              cards_collected: cardsCollected,
            },
            drawnCard: {
              ...randomCard,
              status: cardStatus,
              round_number: currentRoundNumber,
            },
          });
        }
      } else {
        // cardStatus === 'lost'
        // Define losing condition (e.g., lose a critical card, or just losing any card means you lose the game)
        // For simplicity, let's say losing any card means game over
        updatedGameStatus = "lost";
        await Game.updateStatus(game.id, updatedGameStatus, cardsCollected); // Update with current cards_collected
        await db.run("COMMIT;");
        return res.json({
          message: "Round played. Oh no, you lost the card! Game over.",
          game: {
            ...game,
            status: updatedGameStatus,
            cards_collected: cardsCollected,
          },
          drawnCard: {
            ...randomCard,
            status: cardStatus,
            round_number: currentRoundNumber,
          },
        });
      }

      // If game is still in progress
      await db.run("COMMIT;");
      res.json({
        message: "Round played. Game in progress.",
        game: {
          ...game,
          status: updatedGameStatus,
          cards_collected: cardsCollected,
        }, // Update for response
        drawnCard: {
          ...randomCard,
          status: cardStatus,
          round_number: currentRoundNumber,
        },
      });
    } catch (error) {
      if (transaction) {
        await db.run("ROLLBACK;"); // Rollback on any error
      }
      console.error("Error playing round:", error);
      res.status(500).json({ error: "Internal server error" });
    }
  },

  // End/reset game (e.g., if user wants to quit current game)
  endGame: async (req, res) => {
    if (!req.user) {
      return res.status(401).json({ error: "Authentication required" });
    }

    try {
      const game = await Game.findActiveGameByUserId(req.user.id);
      if (!game) {
        return res
          .status(404)
          .json({ message: "No active game found to end." });
      }

      // Update status to 'lost' or 'ended_manually'
      const ended = await Game.updateStatus(
        game.id,
        "lost",
        game.cards_collected
      ); // Set to 'lost' for simplicity

      if (!ended) {
        throw new Error("Failed to update game status.");
      }
      res.json({ message: "Game ended successfully.", gameId: game.id });
    } catch (error) {
      console.error("Error ending game:", error);
      res.status(500).json({ error: "Internal server error" });
    }
  },
};

export default gameController;
