import { getDb } from "../database/connection.mjs";

class Game {
  static async create(userId) {
    const db = getDb();
    const startDate = new Date().toISOString();
    const result = await db.run(
      "INSERT INTO games (user_id, start_date, status, cards_collected) VALUES (?, ?, ?, ?)",
      [userId, startDate, "in_progress", 0]
    );
    return {
      id: result.lastID,
      user_id: userId,
      start_date: startDate,
      status: "in_progress",
      cards_collected: 0,
    };
  }

  static async findById(gameId) {
    const db = getDb();
    return await db.get("SELECT * FROM games WHERE id = ?", [gameId]);
  }

  static async findActiveGameByUserId(userId) {
    const db = getDb();
    return await db.get(
      'SELECT * FROM games WHERE user_id = ? AND status = "in_progress"',
      [userId]
    );
  }

  static async updateStatus(gameId, status, cardsCollected = null) {
    const db = getDb();
    const endDate = status !== "in_progress" ? new Date().toISOString() : null;
    let query = "UPDATE games SET status = ?, end_date = ?";
    const params = [status, endDate];

    if (cardsCollected !== null) {
      query += ", cards_collected = ?";
      params.push(cardsCollected);
    }
    query += " WHERE id = ?";
    params.push(gameId);

    const result = await db.run(query, params);
    return result.changes > 0;
  }

  static async incrementCollectedCards(gameId) {
    const db = getDb();
    const result = await db.run(
      "UPDATE games SET cards_collected = cards_collected + 1 WHERE id = ?",
      [gameId]
    );
    return result.changes > 0;
  }

  static async addGameCard(gameId, cardId, status, roundNumber) {
    const db = getDb();
    const result = await db.run(
      "INSERT INTO game_cards (game_id, card_id, status, round_number) VALUES (?, ?, ?, ?)",
      [gameId, cardId, status, roundNumber]
    );
    return result.changes > 0;
  }

  static async getGameCards(gameId) {
    const db = getDb();
    // Join with cards table to get card details
    return await db.all(
      `
      SELECT gc.game_id, gc.card_id, gc.status, gc.round_number,
             c.name, c.image, c.bad_luck_index
      FROM game_cards gc
      JOIN cards c ON gc.card_id = c.id
      WHERE gc.game_id = ?
      ORDER BY gc.round_number ASC
    `,
      [gameId]
    );
  }

  static async getCollectedCardsCount(gameId) {
    const db = getDb();
    const result = await db.get(
      `
      SELECT COUNT(*) as count FROM game_cards
      WHERE game_id = ? AND status = 'won'
    `,
      [gameId]
    );
    return result ? result.count : 0;
  }
}

export default Game;
