import { getDb } from "../database/connection.mjs";

class User {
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
   * Finds a user by their username.
   * @param {string} username The username of the user to find.
   * @returns {Promise<Object|undefined>} A promise that resolves with the user object (containing id, username, and hashed_password) or undefined if no user is found.
   */
  static async findByUsername(username) {
    return User._query(
      "get",
      "SELECT id, username, hashed_password FROM users WHERE username = ?",
      [username]
    );
  }

  /**
   * Finds a user by their ID.
   * @param {string} id The ID of the user to find.
   * @returns {Promise<Object|undefined>} A promise that resolves with the user object (containing id, username, and hashed_password) or undefined if no user is found.
   */
  static async findById(id) {
    return User._query(
      "get",
      "SELECT id, username, hashed_password FROM users WHERE id = ?",
      [id]
    );
  }

  /**
   * Creates a new user.
   * @param {string} username Username.
   * @param {string} hashedPassword Hashed password.
   * @returns {Promise<Object>} A promise that resolves with the created user.
   */
  static async create(username, hashedPassword) {
    const result = await User._query(
      "run",
      "INSERT INTO users (username, hashed_password) VALUES (?, ?)",
      [username, hashedPassword]
    );

    return { id: result.lastID, username };
  }
}

export default User;
