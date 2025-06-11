import express from "express";
import dayjs from "dayjs";
import {
  createNewGame,
  getGameById,
  updateGameStatus,
  addCardToGame,
  getUserGamesHistory,
} from "../models/games.mjs";
import {
  getRandomCards,
  getCardById,
  getCardsByIds,
} from "../models/cards.mjs";

const router = express.Router();

// Middleware for API protection (only registered users)
const isAuthenticated = (req, res, next) => {
  if (req.isAuthenticated()) {
    return next();
  }
  res.status(401).json({ message: "Unauthorized" });
};

// Start new game
router.post("/start", isAuthenticated, async (req, res) => {
  try {
    const userId = req.user.id;
    const initialCards = await getRandomCards(req.db, 3); // 3 start cards
    const gameId = await createNewGame(req.db, userId, initialCards);
    const game = await getGameById(req.db, gameId);
    res.status(201).json({
      gameId,
      initialCards: game.cards.filter((c) => c.game_card_status === "initial"),
    });
  } catch (error) {
    console.error("Error starting new game:", error);
    res.status(500).json({ message: "Internal server error" });
  }
});

// Get current game state
router.get("/:gameId", isAuthenticated, async (req, res) => {
  try {
    const gameId = parseInt(req.params.gameId, 10);
    if (isNaN(gameId)) {
      return res.status(400).json({ message: "Invalid game ID" });
    }
    const game = await getGameById(req.db, gameId);
    if (!game || game.user_id !== req.user.id) {
      return res
        .status(404)
        .json({ message: "Game not found or not authorized" });
    }
    res.json(game);
  } catch (error) {
    console.error("Error getting game state:", error);
    res.status(500).json({ message: "Internal server error" });
  }
});

// Propose new card
router.post("/:gameId/new-round", isAuthenticated, async (req, res) => {
  try {
    const gameId = parseInt(req.params.gameId, 10);
    if (isNaN(gameId)) {
      return res.status(400).json({ message: "Invalid game ID" });
    }

    const game = await getGameById(req.db, gameId);
    if (
      !game ||
      game.user_id !== req.user.id ||
      game.status !== "in_progress"
    ) {
      return res.status(404).json({
        message: "Game not found, not authorized, or not in progress",
      });
    }

    const playedCardIds = game.cards.map((c) => c.id);
    const availableCards = await req.db.all(
      "SELECT * FROM cards WHERE id NOT IN (" +
        playedCardIds.map(() => "?").join(",") +
        ") ORDER BY RANDOM() LIMIT 1",
      playedCardIds
    );

    if (availableCards.length === 0) {
      // If all cards passed but the game isn't finished yet
      await updateGameStatus(
        req.db,
        gameId,
        "lost",
        game.cards_collected,
        dayjs().format()
      );
      return res.json({
        message: "No more cards available. Game ended.",
        gameStatus: "lost",
      });
    }

    const newCard = availableCards[0];

    res.json({ id: newCard.id, name: newCard.name, image: newCard.image });
  } catch (error) {
    console.error("Error getting new round card:", error);
    res.status(500).json({ message: "Internal server error" });
  }
});

// Process player's move
router.post("/:gameId/play-round", isAuthenticated, async (req, res) => {
  try {
    const gameId = parseInt(req.params.gameId, 10);
    const { newCardId, proposedPositionIndex, roundNumber } = req.body;

    if (
      isNaN(gameId) ||
      isNaN(newCardId) ||
      proposedPositionIndex === undefined ||
      isNaN(roundNumber)
    ) {
      return res.status(400).json({ message: "Invalid input data" });
    }

    const game = await getGameById(req.db, gameId);
    if (
      !game ||
      game.user_id !== req.user.id ||
      game.status !== "in_progress"
    ) {
      return res.status(404).json({
        message: "Game not found, not authorized, or not in progress",
      });
    }

    const newCard = await getCardById(req.db, newCardId);
    if (!newCard) {
      return res.status(404).json({ message: "New card not found" });
    }

    const playerCards = game.cards
      .filter(
        (c) => c.game_card_status === "initial" || c.game_card_status === "won"
      )
      .sort((a, b) => a.bad_luck_index - b.bad_luck_index);

    let isCorrect = false;
    let newBadLuckIndex = newCard.bad_luck_index;

    if (playerCards.length === 0) {
      // If the player doesn't have any cards and this is the 1st one, eny 0 position is correct
      isCorrect = proposedPositionIndex === 0;
    } else if (proposedPositionIndex === 0) {
      // If player puts in the beginning
      isCorrect = newBadLuckIndex < playerCards[0].bad_luck_index;
    } else if (proposedPositionIndex === playerCards.length) {
      // If player puts in the end
      isCorrect =
        newBadLuckIndex > playerCards[playerCards.length - 1].bad_luck_index;
    } else if (
      proposedPositionIndex > 0 &&
      proposedPositionIndex < playerCards.length
    ) {
      // If player puts between cards
      isCorrect =
        newBadLuckIndex >
          playerCards[proposedPositionIndex - 1].bad_luck_index &&
        newBadLuckIndex < playerCards[proposedPositionIndex].bad_luck_index;
    }

    let cardsCollected = game.cards_collected;
    let gameStatus = "in_progress";
    let message = "";
    let fullNewCardInfo = null;

    if (isCorrect) {
      await addCardToGame(req.db, gameId, newCardId, "won", roundNumber);
      cardsCollected++;
      message = "Correct! You got the card.";
      fullNewCardInfo = newCard; // Give all info about card
      if (cardsCollected >= 6) {
        gameStatus = "won";
        message = "Congratulations! You won the game!";
        await updateGameStatus(
          req.db,
          gameId,
          gameStatus,
          cardsCollected,
          dayjs().format()
        );
      } else {
        await updateGameStatus(req.db, gameId, gameStatus, cardsCollected);
      }
    } else {
      await addCardToGame(req.db, gameId, newCardId, "lost", roundNumber);
      message = "Incorrect position. You did not get the card.";
      const lostCardsCount =
        game.cards.filter((c) => c.game_card_status === "lost").length + 1; // +1 for current lost
      if (lostCardsCount >= 3) {
        gameStatus = "lost";
        message = "You lost! Too many incorrect guesses.";
        await updateGameStatus(
          req.db,
          gameId,
          gameStatus,
          cardsCollected,
          dayjs().format()
        );
      } else {
        await updateGameStatus(req.db, gameId, gameStatus, cardsCollected);
      }
    }

    const updatedGame = await getGameById(req.db, gameId);
    res.json({
      success: isCorrect,
      message,
      gameStatus,
      collectedCards: updatedGame.cards.filter(
        (c) => c.game_card_status === "initial" || c.game_card_status === "won"
      ),
      newCardFullInfo: fullNewCardInfo,
      lostCardsCount: updatedGame.cards.filter(
        (c) => c.game_card_status === "lost"
      ).length,
    });
  } catch (error) {
    console.error("Error playing round:", error);
    res.status(500).json({ message: "Internal server error" });
  }
});

// Games history
router.get("/history", isAuthenticated, async (req, res) => {
  try {
    const userId = req.user.id;
    const history = await getUserGamesHistory(req.db, userId);
    res.json(history);
  } catch (error) {
    console.error("Error fetching user game history:", error);
    res.status(500).json({ message: "Internal server error" });
  }
});

export default router;
