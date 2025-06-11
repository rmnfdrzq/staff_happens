import dayjs from "dayjs";

export const createNewGame = async (db, userId, initialCards) => {
  const startDate = dayjs().format();
  const result = await db.run(
    "INSERT INTO games (user_id, start_date, status, cards_collected) VALUES (?, ?, ?, ?)",
    [userId, startDate, "in_progress", initialCards.length]
  );
  const gameId = result.lastID;

  for (const card of initialCards) {
    await db.run(
      "INSERT INTO game_cards (game_id, card_id, status, round_number) VALUES (?, ?, ?, ?)",
      [gameId, card.id, "initial", null]
    );
  }
  return gameId;
};

export const getGameById = async (db, gameId) => {
  const game = await db.get("SELECT * FROM games WHERE id = ?", [gameId]);
  if (!game) return null;

  const cardsInGame = await db.all(
    "SELECT c.*, gc.status as game_card_status, gc.round_number FROM game_cards gc JOIN cards c ON gc.card_id = c.id WHERE gc.game_id = ? ORDER BY c.bad_luck_index ASC",
    [gameId]
  );
  game.cards = cardsInGame;
  return game;
};

export const updateGameStatus = async (
  db,
  gameId,
  status,
  cardsCollected,
  endDate = null
) => {
  if (endDate) {
    await db.run(
      "UPDATE games SET status = ?, cards_collected = ?, end_date = ? WHERE id = ?",
      [status, cardsCollected, endDate, gameId]
    );
  } else {
    await db.run(
      "UPDATE games SET status = ?, cards_collected = ? WHERE id = ?",
      [status, cardsCollected, gameId]
    );
  }
};

export const addCardToGame = async (
  db,
  gameId,
  cardId,
  status,
  roundNumber
) => {
  await db.run(
    "INSERT INTO game_cards (game_id, card_id, status, round_number) VALUES (?, ?, ?, ?)",
    [gameId, cardId, status, roundNumber]
  );
};

export const getUserGamesHistory = async (db, userId) => {
  const games = await db.all(
    "SELECT id, start_date, end_date, status, cards_collected FROM games WHERE user_id = ? ORDER BY start_date DESC",
    [userId]
  );

  for (const game of games) {
    game.cards = await db.all(
      "SELECT c.name, gc.status, gc.round_number FROM game_cards gc JOIN cards c ON gc.card_id = c.id WHERE gc.game_id = ?",
      [game.id]
    );
  }
  return games;
};
