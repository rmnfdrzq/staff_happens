import { getDb } from "../database/connection.mjs";

class User {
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
}

export default User;
