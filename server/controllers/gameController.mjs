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
        return res
          .status(404)
          .json({ message: "No active game found for this user." });
      }

      const gameCards = await Game.getGameCards(game.id);
      console.log(
        `getActiveGame: Found game ${game.id} with ${gameCards.length} cards.`
      );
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

    const { id } = req.params; // Expecting game ID from URL parameter, e.g., /api/games/details/123

    if (!id) {
      return res.status(400).json({ error: "Game ID is required." });
    }

    try {
      const game = await Game.findById(id); // Assuming Game.findById can fetch any game by ID
      if (!game) {
        console.log(`getGameDetails: Game with ID ${id} not found.`);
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
      console.log(
        `getGameDetails: Found game ${game.id} with ${gameCards.length} cards.`
      );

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
        console.log("playRound: Game not found or does not belong to user.");
        return res
          .status(404)
          .json({ error: "Game not found or does not belong to the user." });
      }
      if (game.status !== "in_progress") {
        console.log("playRound: Game is not in progress. Status:", game.status);
        return res.status(400).json({ error: "Game is not in progress." });
      }

      if (proposedPosition === -2) {
        console.log(
          "playRound: Initial card draw request (proposedPosition === -2)."
        );
        const playedCardIds = await Game.getPlayedCardIds(game.id);
        const [drawnCard] = await Card.getRandom(1, playedCardIds);

        if (!drawnCard) {
          console.log(
            "playRound: No more unique cards available for initial draw."
          );
          return res.json({
            message: "No more unique cards available for this game.",
            game: game,
            newCard: null,
          });
        }
        console.log("playRound: Initial card drawn:", drawnCard.name);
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

      console.log(
        "playRound: Attempting to BEGIN TRANSACTION for gameId:",
        gameId
      );
      await db.run("BEGIN TRANSACTION;");
      transactionActive = true;
      console.log(
        "playRound: Transaction started. transactionActive:",
        transactionActive
      );

      const newCard = await Card.findById(newCardId);
      if (!newCard) {
        console.log("playRound: newCardId provided not found.");
        await db.run("ROLLBACK;");
        transactionActive = false;
        return res.status(400).json({ error: "Invalid card ID provided." });
      }
      console.log("playRound: Card for placement:", newCard.name);

      const playedCardsInGame = await Game.getGameCards(game.id);
      const sortedCurrentCards = playedCardsInGame
        .filter((c) => c.status === "initial" || c.status === "won")
        .sort((a, b) => a.bad_luck_index - b.bad_luck_index);
      console.log(
        "playRound: Existing collected cards count:",
        sortedCurrentCards.length
      );

      let cardStatus;

      if (proposedPosition === -1) {
        cardStatus = "lost";
        console.log(
          "playRound: Card status set to lost due to proposedPosition -1 (timeout)."
        );
      } else {
        const isCorrectlyPlaced =
          newCard.bad_luck_index >
            (sortedCurrentCards[proposedPosition - 1]?.bad_luck_index ||
              -Infinity) &&
          newCard.bad_luck_index <
            (sortedCurrentCards[proposedPosition]?.bad_luck_index || Infinity);

        if (isCorrectlyPlaced) {
          cardStatus = "won";
          console.log("playRound: Card placed correctly. Status: won.");
        } else {
          cardStatus = "lost";
          console.log("playRound: Card placed incorrectly. Status: lost.");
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

      const currentRoundNumber = playedCardsInGame.length + 1;

      await Game.addGameCard(
        game.id,
        newCard.id,
        cardStatus,
        currentRoundNumber
      );
      console.log(
        `playRound: Added game card for game ${game.id}, card ${newCard.id} with status ${cardStatus}.`
      );

      let updatedGameStatus = "in_progress";

      console.log(
        `playRound: Before increment - game.cards_collected: ${game.cards_collected}, game.cards_lost: ${game.cards_lost}`
      );

      if (cardStatus === "won") {
        await Game.incrementCollectedCards(game.id);
        game.cards_collected++;
        console.log(
          `playRound: After won increment - game.cards_collected: ${game.cards_collected}`
        );
      } else {
        await Game.incrementLostCards(game.id);
        game.cards_lost++;
        console.log(
          `playRound: After lost increment - game.cards_lost: ${game.cards_lost}`
        );
      }

      console.log(
        `playRound: Final check before status update - game.cards_collected: ${game.cards_collected}, game.cards_lost: ${game.cards_lost}`
      );

      if (game.cards_collected >= 3) {
        updatedGameStatus = "won";
        console.log(
          "playRound: Win condition met. Setting updatedGameStatus to 'won'."
        );
      } else if (game.cards_lost >= 3) {
        updatedGameStatus = "lost";
        console.log(
          "playRound: Lose condition met. Setting updatedGameStatus to 'lost'."
        );
      } else {
        console.log(
          "playRound: No win/lose condition met. updatedGameStatus remains 'in_progress'."
        );
      }

      if (updatedGameStatus !== "in_progress") {
        console.log(
          `playRound: Calling Game.updateStatus for game ${game.id} with status ${updatedGameStatus}, collected ${game.cards_collected}, lost ${game.cards_lost}`
        );
        const statusUpdated = await Game.updateStatus(
          game.id,
          updatedGameStatus,
          game.cards_collected,
          game.cards_lost
        );
        if (statusUpdated) {
          game.status = updatedGameStatus;
          console.log(
            `playRound: Game status successfully updated in DB and local object to: ${game.status}`
          );
        } else {
          console.error(
            "playRound: Failed to update game status in DB! Consider manual database check."
          );
        }
      }

      console.log("playRound: Attempting to COMMIT TRANSACTION.");
      await db.run("COMMIT;");
      transactionActive = false;
      console.log(
        "playRound: Transaction committed. transactionActive:",
        transactionActive
      );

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
        console.log("playRound: Transaction was active, attempting ROLLBACK.");
        try {
          await db.run("ROLLBACK;");
          console.log("playRound: Transaction rolled back successfully.");
        } catch (rollbackError) {
          console.error(
            "playRound: Error during transaction rollback:",
            rollbackError
          );
        }
      } else {
        console.log(
          "playRound: Transaction was not active, no rollback needed."
        );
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
      console.log("endGame: Searching for active game for user:", req.user.id);
      const game = await Game.findActiveGameByUserId(req.user.id);
      if (!game) {
        console.log("endGame: No active game found to end.");
        return res
          .status(404)
          .json({ message: "No active game found to end." });
      }

      // Update status to 'lost' or 'ended_manually'
      console.log(`endGame: Setting game ${game.id} status to 'lost'.`);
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
      console.log(`endGame: Game ${game.id} ended successfully.`);
      res.json({ message: "Game ended successfully.", gameId: game.id });
    } catch (error) {
      console.error("endGame: Error ending game:", error);
      res.status(500).json({ error: "Internal server error" });
    }
  },
};

export default gameController;
