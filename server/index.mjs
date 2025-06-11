import express from "express";
import session from "express-session";
import passport from "passport";
import LocalStrategy from "passport-local";
import bcrypt from "bcrypt";
import SQLiteStore from "connect-sqlite3";
import cors from "cors";
import { CONFIG } from "./config.mjs";
import {
  connectDb,
  initializeDbSchema,
  preloadUsers,
  preloadCards,
} from "./database/connection.mjs";
import User from "./models/user.mjs";

// Routes
import authRoutes from "./routes/auth.mjs";
import cardRoutes from "./routes/cards.mjs";
import gameRoutes from "./routes/games.mjs";
import userRoutes from "./routes/users.mjs";

const app = express();
const SQLiteStoreSession = SQLiteStore(session);

async function startServer() {
  try {
    // Database connection and initialization
    await connectDb();
    await initializeDbSchema();
    await preloadUsers();
    await preloadCards();
    console.log("Database initialized and data preloaded.");

    app.use(cors());

    app.use(express.json()); // For JSON parsing requests' body
    app.use(express.urlencoded({ extended: true })); // For parsing URL-encoded bodies

    // Session configuration
    app.use(
      session({
        store: new SQLiteStoreSession({
          db: "sessions.sqlite",
          dir: CONFIG.SESSION_DB_DIR,
        }),
        secret: "safd78y23d9h0ada9",
        resave: false,
        saveUninitialized: false,
        cookie: { secure: false, maxAge: 24 * 60 * 60 * 1000 }, // 24 hours
      })
    );

    // Passport.js configuration
    app.use(passport.initialize());
    app.use(passport.session());

    // Passport Local Strategy
    passport.use(
      new LocalStrategy(async function verify(username, password, cb) {
        try {
          const user = await User.findByUsername(username); // Use the User model here
          if (!user) {
            return cb(null, false, {
              message: "Incorrect username or password.",
            });
          }
          const match = await bcrypt.compare(password, user.hashed_password);
          if (!match) {
            return cb(null, false, {
              message: "Incorrect username or password.",
            });
          }
          return cb(null, user);
        } catch (err) {
          return cb(err);
        }
      })
    );

    passport.serializeUser(function (user, cb) {
      process.nextTick(function () {
        cb(null, { id: user.id, username: user.username });
      });
    });

    passport.deserializeUser(function (user, cb) {
      process.nextTick(function () {
        return cb(null, user);
      });
    });

    // Route connections
    app.use("/api/auth", authRoutes);
    app.use("/api/cards", cardRoutes);
    app.use("/api/games", gameRoutes);
    app.use("/api/users", userRoutes); // New user management route

    app.listen(CONFIG.APP_PORT, () => {
      console.log(`Server listening on port ${CONFIG.APP_PORT}`);
    });
  } catch (error) {
    console.error("Failed to start server:", error);
    process.exit(1);
  }
}

startServer();
