import { getDb } from "../database/connection.mjs";

class Game {
  /**
   * Helper function to wrap sqlite3 methods in Promises
   * @param {string} method The sqlite3 method to call (e.g., 'all', 'get', 'run')
   * @param {string} sql The SQL query string
   * @param {Array} params Optional: Parameters for the SQL query
   * @returns {Promise<any>} A promise that resolves with the result of the query
   */
  static _query(method, sql, params = []) {
    const db = getDb();
    return new Promise((resolve, reject) => {
      db[method](sql, params, function (err, result) {
        if (err) {
          console.error(`Database ${method} error:`, err.message, sql, params);
          reject(err);
        } else {
          if (method === "run") {
            resolve({ lastID: this.lastID, changes: this.changes });
          } else {
            resolve(result);
          }
        }
      });
    });
  }

  /**
   * Creates a new game entry in the database.
   * @param {number} userId The ID of the user starting the game.
   * @returns {Promise<Object>} A promise that resolves with the created game object.
   */
  static async create(userId) {
    const startDate = new Date().toISOString();
    const result = await Game._query(
      "run",
      "INSERT INTO games (user_id, start_date, status, cards_collected, cards_lost) VALUES (?, ?, ?, ?, ?)",
      [userId, startDate, "in_progress", 0, 0]
    );
    return {
      id: result.lastID,
      user_id: userId,
      start_date: startDate,
      status: "in_progress",
      cards_collected: 0,
      cards_lost: 0,
    };
  }

  /**
   * Finds a game by its ID.
   * @param {number} gameId The ID of the game to find.
   * @returns {Promise<Object|undefined>} A promise that resolves with the game object or undefined if not found.
   */
  static async findById(gameId) {
    return Game._query("get", "SELECT * FROM games WHERE id = ?", [gameId]);
  }

  /**
   * Finds an active game for a specific user.
   * @param {number} userId The ID of the user.
   * @returns {Promise<Object|undefined>} A promise that resolves with the active game object or undefined if not found.
   */
  static async findActiveGameByUserId(userId) {
    return Game._query(
      "get",
      'SELECT * FROM games WHERE user_id = ? AND status = "in_progress"',
      [userId]
    );
  }

  /**
   * Updates the status and optionally cards_collected and cards_lost for a game.
   * @param {number} gameId The ID of the game to update.
   * @param {string} status The new status of the game.
   * @param {number} cardsCollected The current number of cards collected.
   * @param {number} cardsLost The current number of cards lost.
   * @returns {Promise<boolean>} A promise that resolves to true if the update was successful, false otherwise.
   */
  static async updateStatus(gameId, status, cardsCollected, cardsLost) {
    // Add cardsLost parameter
    const endDate = status !== "in_progress" ? new Date().toISOString() : null;

    // Always include cards_collected and cards_lost when updating status,
    // especially when changing game status (won/lost)
    let query =
      "UPDATE games SET status = ?, end_date = ?, cards_collected = ?, cards_lost = ? WHERE id = ?";
    const params = [status, endDate, cardsCollected, cardsLost, gameId];

    const result = await Game._query("run", query, params);
    return result.changes > 0;
  }

  /**
   * Increments the cards_collected count for a specific game.
   * @param {number} gameId The ID of the game to update.
   * @returns {Promise<boolean>} A promise that resolves to true if the update was successful, false otherwise.
   */
  static async incrementCollectedCards(gameId) {
    const result = await Game._query(
      "run",
      "UPDATE games SET cards_collected = cards_collected + 1 WHERE id = ?",
      [gameId]
    );
    return result.changes > 0;
  }

  /**
   * Increments the cards_lost count for a specific game.
   * @param {number} gameId The ID of the game to update.
   * @returns {Promise<boolean>} A promise that resolves to true if the update was successful, false otherwise.
   */
  static async incrementLostCards(gameId) {
    // <<< Make sure this method exists
    const result = await Game._query(
      "run",
      "UPDATE games SET cards_lost = cards_lost + 1 WHERE id = ?",
      [gameId]
    );
    return result.changes > 0;
  }

  static async getPlayedCardIds(gameId) {
    const rows = await Game._query(
      "all",
      "SELECT card_id FROM game_cards WHERE game_id = ?",
      [gameId]
    );
    return rows.map((row) => row.card_id);
  }

  /**
   * Adds a new card to a game.
   * @param {number} gameId The ID of the game.
   * @param {number} cardId The ID of the card.
   * @param {string} status The status of the card in the game (e.g., 'won', 'lost').
   * @param {number} roundNumber The round number when the card was added.
   * @returns {Promise<boolean>} A promise that resolves to true if the insertion was successful, false otherwise.
   */
  static async addGameCard(gameId, cardId, status, roundNumber) {
    const result = await Game._query(
      "run",
      "INSERT INTO game_cards (game_id, card_id, status, round_number) VALUES (?, ?, ?, ?)",
      [gameId, cardId, status, roundNumber]
    );
    return result.changes > 0;
  }

  /**
   * Retrieves all cards associated with a specific game, including card details.
   * This method fetches game_cards and joins with cards table.
   * @param {number} gameId The ID of the game.
   * @returns {Promise<Array<Object>>} A promise that resolves with an array of game card objects,
   * each including card details like name and bad_luck_index.
   */
  static async getGameCards(gameId) {
    return Game._query(
      "all",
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

  /**
   * Gets the count of cards collected (status 'won') for a specific game.
   * @param {number} gameId The ID of the game.
   * @returns {Promise<number>} A promise that resolves with the count of collected cards.
   */
  static async getCollectedCardsCount(gameId) {
    const result = await Game._query(
      "get", // Use 'get' because we expect a single row with COUNT(*)
      `
      SELECT COUNT(*) as count FROM game_cards
      WHERE game_id = ? AND status = 'won'
    `,
      [gameId]
    );
    return result ? result.count : 0;
  }

  /**
   * Retrieves all games played by a specific user, ordered by start date descending.
   * @param {number} userId The ID of the user.
   * @returns {Promise<Array<Object>>} A promise that resolves with an array of game objects.
   */
  static async getAllGamesByUserId(userId) {
    return Game._query(
      "all",
      "SELECT id, status, cards_collected, cards_lost, start_date, end_date FROM games WHERE user_id = ? ORDER BY start_date DESC",
      [userId]
    );
  }
}

export default Game;
