import { getDb } from "../database/connection.mjs";

class Card {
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
      // Use apply to pass params array to the sqlite3 method
      db[method](sql, params, (err, result) => {
        if (err) {
          console.error(`Database ${method} error:`, err.message, sql, params);
          reject(err);
        } else {
          resolve(result);
        }
      });
    });
  }

  /**
   * Retrieves all cards from the database, ordered by bad_luck_index in ascending order.
   * @returns {Promise<Array<Object>>} A promise that resolves with an array of all card objects,
   * each containing id, name, image, and bad_luck_index. Returns an empty array if no cards are found.
   */
  static async getAll() {
    return Card._query(
      "all",
      "SELECT id, name, image, bad_luck_index FROM cards ORDER BY bad_luck_index ASC"
    );
  }

  /**
   * Finds a single card by its ID.
   * @param {number} id The ID of the card to find.
   * @returns {Promise<Object|undefined>} A promise that resolves with the card object
   * (containing id, name, image, and bad_luck_index) or undefined if no card is found.
   */
  static async findById(id) {
    return Card._query(
      "get",
      "SELECT id, name, image, bad_luck_index FROM cards WHERE id = ?",
      [id]
    );
  }

  /**
   * Retrieves a specified number of unique random cards from the database.
   * The selection ensures that no duplicate cards are returned within the same call.
   * @param {number} count The number of random cards to retrieve.
   * @returns {Promise<Array<Object>>} A promise that resolves with an array of unique card objects,
   * each containing id, name, image, and bad_luck_index.
   * Returns an empty array if no cards are available or count is 0.
   */
  static async getRandom(count) {
    const allCardIdsRows = await Card._query("all", "SELECT id FROM cards");

    if (allCardIdsRows.length === 0) {
      return [];
    }

    const allCardIds = allCardIdsRows.map((row) => row.id);

    const shuffledIds = allCardIds.sort(() => 0.5 - Math.random());
    const selectedIds = shuffledIds.slice(0, count);

    if (selectedIds.length === 0) {
      return [];
    }

    const placeholders = selectedIds.map(() => "?").join(",");

    return await Card._query(
      "all",
      `SELECT id, name, image, bad_luck_index FROM cards WHERE id IN (${placeholders}) ORDER BY bad_luck_index ASC`, // Добавил сортировку
      selectedIds
    );
  }
}

export default Card;
