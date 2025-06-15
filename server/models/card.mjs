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

  static async getAll() {
    return Card._query(
      "all",
      "SELECT id, name, image, bad_luck_index FROM cards ORDER BY bad_luck_index ASC"
    );
  }

  static async findById(id) {
    return Card._query(
      "get",
      "SELECT id, name, image, bad_luck_index FROM cards WHERE id = ?",
      [id]
    );
  }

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
