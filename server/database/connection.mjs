import sqlite3 from "sqlite3";
import bcrypt from "bcrypt";
import { CONFIG } from "../config.mjs";
import { initialCards } from "../data/initialCards.mjs";

let db;

function runQuery(method, sql, params = []) {
  if (!db) {
    return Promise.reject(new Error("Database not connected."));
  }
  return new Promise((resolve, reject) => {
    db[method](sql, params, function (err, result) {
      if (err) {
        console.error(`Database ${method} error:`, err.message, sql, params);
        reject(err);
      } else {
        resolve(result || this);
      }
    });
  });
}

const dbRun = (sql, params) => runQuery("run", sql, params);
const dbAll = (sql, params) => runQuery("all", sql, params);

/**
 * Asynchronously connects to the SQLite database and stores the connection object
 * @returns {Promise<sqlite3.Database>} A Promise that resolves with the DB object upon successful connection
 */
export async function connectDb() {
  if (db) {
    console.log("Database already connected.");
    return db; // Return the existing connection if already established
  }

  return new Promise((resolve, reject) => {
    const database = new sqlite3.Database(CONFIG.DB_NAME, (err) => {
      if (err) {
        console.error("Database connection error:", err.message);
        reject(err);
      } else {
        console.log("Connected to the SQLite database.");
        db = database; // Store the DB object
        resolve(db);
      }
    });
  });
}

/**
 * Closes the database connection.
 * @returns {Promise<void>} A Promise that resolves after the connection is closed.
 */
export async function closeDb() {
  if (db) {
    return new Promise((resolve, reject) => {
      db.close((err) => {
        if (err) {
          console.error("Database closing error:", err.message);
          reject(err);
        } else {
          console.log("Database connection closed.");
          db = null;
          resolve();
        }
      });
    });
  } else {
    console.log("No database connection to close.");
    return Promise.resolve();
  }
}

/**
 * Initializes the database schema by creating necessary tables if they don't already exist.
 * This function ensures the `users`, `cards`, `games`, and `game_cards` tables are present
 * in the connected SQLite database. It also enables foreign key constraints.
 *
 * @returns {Promise<void>} A promise that resolves when the database schema has been successfully
 * initialized, or rejects if a database connection is not established or an error occurs during schema creation.
 * @throws {Error} Throws an error if the database connection (`db`) is not yet established.
 */
export async function initializeDbSchema() {
  if (!db) {
    throw new Error("Database not connected. Call connectDb() first.");
  }

  await new Promise((resolve, reject) => {
    db.exec(
      `
      PRAGMA foreign_keys = ON;

      CREATE TABLE IF NOT EXISTS users (
        id INTEGER PRIMARY KEY AUTOINCREMENT,
        username TEXT UNIQUE NOT NULL,
        hashed_password TEXT NOT NULL
      );

      CREATE TABLE IF NOT EXISTS cards (
        id INTEGER PRIMARY KEY AUTOINCREMENT,
        name TEXT NOT NULL,
        image TEXT NOT NULL,
        bad_luck_index REAL UNIQUE NOT NULL
      );

      CREATE TABLE IF NOT EXISTS games (
        id INTEGER PRIMARY KEY AUTOINCREMENT,
        user_id INTEGER,
        start_date TEXT NOT NULL,
        end_date TEXT,
        status TEXT NOT NULL,
        cards_collected INTEGER DEFAULT 0,
        cards_lost INTEGER DEFAULT 0,
        FOREIGN KEY (user_id) REFERENCES users(id)
      );

      CREATE TABLE IF NOT EXISTS game_cards (
        game_id INTEGER,
        card_id INTEGER,
        status TEXT NOT NULL,
        round_number INTEGER,
        FOREIGN KEY (game_id) REFERENCES games(id),
        FOREIGN KEY (card_id) REFERENCES cards(id),
        PRIMARY KEY (game_id, card_id)
      );
    `,
      (err) => {
        // exec принимает колбэк
        if (err) reject(err);
        else resolve();
      }
    );
  });

  console.log("Database schema initialized (tables created/ensured).");
}

/**
 * Preloads default user data into the database if no users currently exist.
 * This function is useful for development or initial setup to ensure there's at least one
 * user available for testing purposes without manual creation.
 *
 * @returns {Promise<void>} A promise that resolves when the user preloading process is complete.
 * @throws {Error} Throws an error if the database connection (`db`) is not yet established.
 * Also propagates any errors from database queries or password hashing.
 */
export async function preloadUsers() {
  if (!db) {
    throw new Error("Database not connected. Call connectDb() first.");
  }

  const existingUsers = await dbAll("SELECT * FROM users");

  if (existingUsers.length === 0) {
    const hashedPassword1 = await bcrypt.hash("test1", 10);
    const hashedPassword2 = await bcrypt.hash("test2", 10);

    await dbRun("INSERT INTO users (username, hashed_password) VALUES (?, ?)", [
      "test1",
      hashedPassword1,
    ]);
    await dbRun("INSERT INTO users (username, hashed_password) VALUES (?, ?)", [
      "test2",
      hashedPassword2,
    ]);

    console.log("Default users inserted.");
  } else {
    console.log("Users already exist, skipping preload.");
  }
}

/**
 * Preloads default card data into the database if no cards currently exist.
 * This function iterates over a predefined list of `initialCards` (assumed to be
 * imported or defined elsewhere in the module) and inserts them into the `cards` table.
 *
 * @returns {Promise<void>} A promise that resolves when the card preloading process is complete.
 * @throws {Error} Throws an error if the database connection (`db`) is not yet established.
 * Also propagates any errors from database insert queries.
 */
export async function preloadCards() {
  if (!db) {
    throw new Error("Database not connected. Call connectDb() first.");
  }

  const existingCards = await dbAll("SELECT * FROM cards");

  if (existingCards.length === 0) {
    for (const card of initialCards) {
      await dbRun(
        "INSERT INTO cards (name, image, bad_luck_index) VALUES (?, ?, ?)",
        [card.name, card.image, card.bad_luck_index]
      );
    }
    console.log("Default cards inserted.");
  } else {
    console.log("Cards already exist, skipping preload.");
  }
}

/**
 * Returns the database object
 * @returns {sqlite3.Database} The database object
 */
export function getDb() {
  if (!db) {
    throw new Error("Database not connected.");
  }
  return db;
}
