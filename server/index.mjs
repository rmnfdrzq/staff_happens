import express from "express";
import session from "express-session";
import passport from "passport";
import LocalStrategy from "passport-local";
import bcrypt from "bcrypt";
import SQLiteStore from "connect-sqlite3";
import cors from "cors";
import dotenv from "dotenv";
import flash from "connect-flash";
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
import userRoutes from "./routes/user.mjs";

dotenv.config();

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

    app.use(
      cors({
        origin: process.env.CLIENT_URL || "http://localhost:3000",
        credentials: true,
      })
    );
    app.use(express.json());
    app.use(express.urlencoded({ extended: true }));
    app.use("/images", express.static("data/images"));

    // Session configuration
    app.use(
      session({
        store: new SQLiteStoreSession({
          db: "sessions.sqlite",
          dir: CONFIG.SESSION_DB_DIR,
        }),
        secret: CONFIG.SESSION_SECRET || "sdf8-2h3287xy238h203r-2x38ex2h3f9",
        resave: false,
        saveUninitialized: false,
        cookie: {
          maxAge: 24 * 60 * 60 * 1000, // Valid for 24 hours
          // secure: CONFIG.NODE_ENV === 'production', // True for HTTPS in production
          httpOnly: true,
          sameSite: "Lax",
        },
      })
    );

    app.use(flash());
    app.use(passport.initialize());
    app.use(passport.session());

    // Passport local strategy
    passport.use(
      new LocalStrategy(async function verify(username, password, cb) {
        try {
          const user = await User.findByUsername(username);

          if (!user) {
            console.log("LOGIN ATTEMPT: User not found:", username);
            return cb(null, false, {
              message: "Incorrect username or password",
            });
          }

          if (!user.hashed_password) {
            console.error(
              `LOGIN ERROR: User ${username} found, but hashed_password is missing or null in DB`
            );
            console.log("user object received from DB: ", user);
            return cb(null, false, {
              message: "Authentication error: Missing password hash",
            });
          }

          const match = await bcrypt.compare(password, user.hashed_password);
          if (!match) {
            console.log("LOGIN ATTEMPT: Password mismatch for user:", username);
            return cb(null, false, {
              message: "Incorrect username or password.",
            });
          }

          console.log("LOGIN SUCCESS: User authenticated:", username);

          // Return the user object, which will be serialized
          return cb(null, user);
        } catch (err) {
          console.error("LOGIN ERROR: Exception in LocalStrategy:", err);
          return cb(err);
        }
      })
    );

    passport.serializeUser(function (user, cb) {
      process.nextTick(function () {
        cb(null, user.id);
      });
    });

    passport.deserializeUser(async function (id, cb) {
      try {
        const user = await User.findById(id); // Retrieve the full user object from DB by ID
        if (!user) {
          console.log(
            "DESERIALIZE ERROR: User with ID",
            id,
            "not found in DB."
          );
          return cb(null, false); // User not found
        }
        process.nextTick(function () {
          cb(null, user); // Pass the full user object to req.user
        });
      } catch (err) {
        console.error("DESERIALIZE ERROR: Exception in deserializeUser:", err);
        cb(err);
      }
    });

    app.use("/api/auth", authRoutes);
    app.use("/api/cards", cardRoutes);
    app.use("/api/games", gameRoutes);
    app.use("/api/user", userRoutes);

    app.listen(CONFIG.APP_PORT, () => {
      console.log(`Server listening on port ${CONFIG.APP_PORT}`);
    });
  } catch (error) {
    console.error("Failed to start server:", error);
    process.exit(1);
  }
}

startServer();
