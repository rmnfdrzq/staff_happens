import { getDb } from "../database/connection.mjs";

class Card {
  static async getAll() {
    const db = getDb();
    return await db.all("SELECT id, name, image, bad_luck_index FROM cards");
  }

  static async findById(id) {
    const db = getDb();
    return await db.get(
      "SELECT id, name, image, bad_luck_index FROM cards WHERE id = ?",
      [id]
    );
  }

  static async create(name, image, bad_luck_index) {
    const db = getDb();
    const result = await db.run(
      "INSERT INTO cards (name, image, bad_luck_index) VALUES (?, ?, ?)",
      [name, image, bad_luck_index]
    );
    return { id: result.lastID, name, image, bad_luck_index };
  }

  static async update(id, name, image, bad_luck_index) {
    const db = getDb();
    const result = await db.run(
      "UPDATE cards SET name = ?, image = ?, bad_luck_index = ? WHERE id = ?",
      [name, image, bad_luck_index, id]
    );
    return result.changes > 0;
  }

  static async delete(id) {
    const db = getDb();
    const result = await db.run("DELETE FROM cards WHERE id = ?", [id]);
    return result.changes > 0;
  }
}

export default Card;
