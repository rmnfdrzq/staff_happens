import { getDb } from "../database/connection.mjs";

class User {
  static async findById(id) {
    const db = getDb();
    return await db.get(
      "SELECT id, username, hashed_password FROM users WHERE id = ?",
      [id]
    );
  }

  static async findByUsername(username) {
    const db = getDb();
    return await db.get(
      "SELECT id, username, hashed_password FROM users WHERE username = ?",
      [username]
    );
  }

  static async create(username, hashedPassword) {
    const db = getDb();
    const result = await db.run(
      "INSERT INTO users (username, hashed_password) VALUES (?, ?)",
      [username, hashedPassword]
    );
    return { id: result.lastID, username, hashedPassword };
  }

  static async getAll() {
    const db = getDb();
    return await db.all("SELECT id, username FROM users");
  }

  static async delete(id) {
    const db = getDb();
    const result = await db.run("DELETE FROM users WHERE id = ?", [id]);
    return result.changes > 0; // True if a row was deleted
  }
}

export default User;
