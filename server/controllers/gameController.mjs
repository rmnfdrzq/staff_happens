import Game from "../models/game.mjs";
import Card from "../models/card.mjs";
import { getDb } from "../database/connection.mjs";

const gameController = {
  // Start a new game
  startGame: async (req, res) => {
    if (!req.user) {
      return res
        .status(401)
        .json({ error: "Authentication required to start a game" });
    }

    const db = getDb();
    let transactionActive = false; // Initial state

    try {
      const existingGame = await Game.findActiveGameByUserId(req.user.id);
      if (existingGame) {
        return res.status(409).json({
          error:
            "You already have an active game. Please finish it or continue.",
        });
      }

      await db.run("BEGIN TRANSACTION;");
      transactionActive = true; // Set to true right after successful BEGIN

      const newGame = await Game.create(req.user.id);

      const initialCardsCount = 3;
      const initialCards = await Card.getRandom(initialCardsCount);

      if (initialCards.length === 0) {
        console.error("startGame: No cards available.");
        throw new Error(
          "No cards available in the database to start the game."
        );
      }
      if (initialCards.length < initialCardsCount) {
        console.warn(
          `startGame: Only ${initialCards.length} cards found, requested ${initialCardsCount}.`
        );
      }

      const gameCardsData = [];
      for (const card of initialCards) {
        await Game.addGameCard(newGame.id, card.id, "initial", 0);
        gameCardsData.push({ ...card, status: "initial", round_number: 0 });
      }

      await db.run("COMMIT;");
      transactionActive = false; // Set to false after successful COMMIT

      res.status(201).json({
        message: "Game started successfully with initial cards",
        game: newGame,
        initialCards: gameCardsData,
      });
    } catch (error) {
      console.error("startGame: Error caught:", error);
      if (transactionActive) {
        // Check if transaction was truly active
        try {
          await db.run("ROLLBACK;");
        } catch (rollbackError) {
          console.error(
            "startGame: Error during transaction rollback:",
            rollbackError
          );
        }
      } else {
      }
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
        return res.status(200).json({
          info: null,
          cards: [],
          message: "No active game found",
        });
      }

      const gameCards = await Game.getGameCards(game.id);
      res.json({ info: game, cards: gameCards });
    } catch (error) {
      console.error("getActiveGame: Error fetching active game:", error);
      res.status(500).json({ error: "Internal server error" });
    }
  },

  // Get details for a specific game by its ID (for summary)
  getGameDetails: async (req, res) => {
    if (!req.user) {
      return res.status(401).json({ error: "Authentication required." });
    }

    const { id } = req.params; // Expecting game ID from URL parameter /api/games/details/123

    if (!id) {
      return res.status(400).json({ error: "Game ID is required." });
    }

    try {
      const game = await Game.findById(id);
      if (!game) {
        return res.status(404).json({ message: "Game not found." });
      }

      // Ensure the fetched game belongs to the authenticated user for security
      if (game.user_id !== req.user.id) {
        console.warn(
          `getGameDetails: User ${req.user.id} attempted to access game ${id} belonging to user ${game.user_id}.`
        );
        return res.status(403).json({
          message: "Access denied. This game does not belong to you.",
        });
      }

      const gameCards = await Game.getGameCards(game.id); // This fetches ALL associated game_cards (initial, won, lost)

      res.json({ info: game, cards: gameCards });
    } catch (error) {
      console.error("getGameDetails: Error fetching game details:", error);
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

    const { gameId, newCardId, proposedPosition } = req.body;

    if (!gameId || typeof proposedPosition !== "number") {
      console.error(
        "playRound: Invalid input received (missing gameId or proposedPosition)."
      );
      return res.status(400).json({
        error: "Invalid input: gameId and proposedPosition are required.",
      });
    }

    const db = getDb();
    let transactionActive = false;

    try {
      const game = await Game.findById(gameId);
      if (!game || game.user_id !== req.user.id) {
        return res
          .status(404)
          .json({ error: "Game not found or does not belong to the user." });
      }
      if (game.status !== "in_progress") {
        return res.status(400).json({ error: "Game is not in progress." });
      }

      if (proposedPosition === -2) {
        const playedCardIds = await Game.getPlayedCardIds(game.id);
        const [drawnCard] = await Card.getRandom(1, playedCardIds);

        if (!drawnCard) {
          return res.json({
            message: "No more unique cards available for this game.",
            game: game,
            newCard: null,
          });
        }

        return res.json({
          message: "New card drawn for placement.",
          game: game,
          newCard: drawnCard,
          isInitialDraw: true,
        });
      }

      if (newCardId === null || newCardId === undefined) {
        console.error("playRound: newCardId is required for regular round.");
        return res
          .status(400)
          .json({ error: "newCardId is required for regular round." });
      }
      await db.run("BEGIN TRANSACTION;");
      transactionActive = true;

      const newCard = await Card.findById(newCardId);
      if (!newCard) {
        await db.run("ROLLBACK;");
        transactionActive = false;
        return res.status(400).json({ error: "Invalid card ID provided." });
      }

      const playedCardsInGame = await Game.getGameCards(game.id);
      const sortedCurrentCards = playedCardsInGame
        .filter((c) => c.status === "initial" || c.status === "won")
        .sort((a, b) => a.bad_luck_index - b.bad_luck_index);

      let cardStatus;

      if (proposedPosition === -1) {
        cardStatus = "lost";
      } else {
        const isCorrectlyPlaced =
          newCard.bad_luck_index >
            (sortedCurrentCards[proposedPosition - 1]?.bad_luck_index ||
              -Infinity) &&
          newCard.bad_luck_index <
            (sortedCurrentCards[proposedPosition]?.bad_luck_index || Infinity);

        if (isCorrectlyPlaced) {
          cardStatus = "won";
        } else {
          cardStatus = "lost";
        }
      }

      const alreadyPlayed = playedCardsInGame.some(
        (gc) => gc.card_id === newCard.id
      );
      if (alreadyPlayed) {
        console.warn(
          `playRound: Card ${newCard.id} already played in game ${game.id}. Rolling back.`
        );
        await db.run("ROLLBACK;");
        transactionActive = false;
        return res
          .status(400)
          .json({ error: "This card has already been played in this game." });
      }

      const currentRoundNumber =
        playedCardsInGame.length >= 3 ? playedCardsInGame.length - 2 : 1;

      await Game.addGameCard(
        game.id,
        newCard.id,
        cardStatus,
        currentRoundNumber
      );

      let updatedGameStatus = "in_progress";

      if (cardStatus === "won") {
        await Game.incrementCollectedCards(game.id);
        game.cards_collected++;
      } else {
        await Game.incrementLostCards(game.id);
        game.cards_lost++;
      }

      if (game.cards_collected >= 3) {
        updatedGameStatus = "won";
      } else if (game.cards_lost >= 3) {
        updatedGameStatus = "lost";
      }

      if (updatedGameStatus !== "in_progress") {
        const statusUpdated = await Game.updateStatus(
          game.id,
          updatedGameStatus,
          game.cards_collected,
          game.cards_lost
        );
        if (statusUpdated) {
          game.status = updatedGameStatus;
        } else {
          console.error(
            "playRound: Failed to update game status in DB! Consider manual database check."
          );
        }
      }

      await db.run("COMMIT;");
      transactionActive = false;

      let message = "";
      if (cardStatus === "won") {
        message =
          "Round played. You placed the card correctly and collected it!";
        if (game.status === "won") {
          message += " Game won!";
        } else if (game.status === "lost") {
          message += " But the game is over!";
        }
      } else {
        message = "Round played. Incorrect placement. You lost the card!";
        if (game.status === "lost") {
          message += " Game over.";
        } else if (game.status === "won") {
          message += " But you also won the game somehow!";
        }
      }

      res.json({
        message: message,
        game: { ...game },
        playedCard: {
          ...newCard,
          status: cardStatus,
          round_number: currentRoundNumber,
        },
      });
    } catch (error) {
      console.error("playRound: Error caught in main try block:", error);
      if (transactionActive) {
        try {
          await db.run("ROLLBACK;");
        } catch (rollbackError) {
          console.error(
            "playRound: Error during transaction rollback:",
            rollbackError
          );
        }
      }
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

      // Update status to lost or ended_manually
      const ended = await Game.updateStatus(
        game.id,
        "lost",
        game.cards_collected,
        game.cards_lost // Pass current lost cards count when ending manually
      );

      if (!ended) {
        console.error("endGame: Failed to update game status.");
        throw new Error("Failed to update game status.");
      }
      res.json({ message: "Game ended successfully.", gameId: game.id });
    } catch (error) {
      console.error("endGame: Error ending game:", error);
      res.status(500).json({ error: "Internal server error" });
    }
  },

  deleteActiveGame: async (req, res) => {
    if (!req.user) {
      return res.status(401).json({ error: "Authentication required." });
    }

    const { id } = req.params; // Expecting game ID from URL parameter /api/games/delete/1

    if (!id) {
      return res.status(400).json({ error: "Game ID is required." });
    }

    try {
      // Get game details
      const game = await Game.findById(id);
      if (!game) {
        return res.status(404).json({ message: "Game not found." });
      }

      // Ensure the game belongs to the authenticated user for security
      if (game.user_id !== req.user.id) {
        console.warn(
          `deleteActiveGame: User ${req.user.id} attempted to access game ${id} belonging to user ${game.user_id}.`
        );
        return res.status(403).json({
          message: "Access denied. This game does not belong to you.",
        });
      }

      // Ensure the game is active
      if (game.status !== "in_progress") {
        return res.status(409).json({ message: "Game is not active." });
      }

      const result = await Game.deleteGameById(id);

      if (result.gameDeleted === true && result.success === true)
        return res.json({ message: "Finished" });
      else if (result.gameDeleted === false && result.success === true)
        return res.status(404).json({ message: "Game not found." });
      else
        return res.status(500).json({
          message: "Could not finish the game due to a database error.",
        });
    } catch (error) {
      console.error("deleteActiveGame: Error finishing game:", error);
      res.status(500).json({ error: "Internal server error" });
    }
  },
};

export default gameController;
