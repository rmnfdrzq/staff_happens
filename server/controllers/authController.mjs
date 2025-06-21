import User from "../models/user.mjs";
import bcrypt from "bcrypt";

const authController = {
  /**
   * Registers a new user.
   * - Validates if username and password are provided.
   * - Checks if the username already exists to prevent duplicates.
   * - Hashes the user's password for secure storage.
   * - Creates the new user in the database.
   * - Automatically logs in the user upon successful registration by calling `req.login()`.
   * - Responds with a 201 Created status and user details on success.
   * - Handles various error conditions (missing fields, duplicate username, internal server errors).
   *
   * @param {Object} req The Express request object, containing `body` with `username` and `password`.
   * @param {Object} res The Express response object.
   * @returns {Promise<void>} Sends a JSON response with status 201, 400, 409, or 500.
   */
  signup: async (req, res) => {
    const { username, password } = req.body;
    if (!username || !password) {
      return res
        .status(400)
        .json({ message: "Username and password are required." });
    }

    try {
      const existingUser = await User.findByUsername(username);
      if (existingUser) {
        return res.status(409).json({ message: "Username already taken." });
      }

      const hashedPassword = await bcrypt.hash(password, 10);
      const newUser = await User.create(username, hashedPassword);
      // Optionally log in the user immediately after registration
      req.login(newUser, (err) => {
        if (err) {
          return res
            .status(500)
            .json({ message: "Error logging in after registration." });
        }
        res.status(201).json({
          message: "Registration successful",
          user: { id: newUser.id, username: newUser.username },
        });
      });
    } catch (error) {
      console.error("Registration error:", error);
      res
        .status(500)
        .json({ message: "Internal server error during registration." });
    }
  },

  /**
   * Handles user login after successful Passport.js authentication.
   * This endpoint is typically reached only if Passport's local strategy successfully
   * authenticates the user, meaning `req.user` will be populated.
   *
   * @param {Object} req The Express request object, with `req.user` populated by Passport.
   * @param {Object} res The Express response object.
   * @returns {Promise<void>} Sends a JSON response with status 200 and authenticated user details.
   */
  login: async (req, res) => {
    res.json({
      message: "Login successful",
      user: { id: req.user.id, username: req.user.username },
    });
  },

  /**
   * Handles user logout.
   * - Destroys the user's session.
   * - Clears the session cookie (`connect.sid`).
   * - Responds with a 200 OK status and a success message.
   * - Handles errors during the logout or session destruction process.
   *
   * @param {Object} req The Express request object.
   * @param {Object} res The Express response object.
   * @returns {Promise<void>} Sends a JSON response with status 200 or 500.
   */
  logout: async (req, res) => {
    req.logout((err) => {
      if (err) {
        return res.status(500).json({ message: "Error during logout." });
      }
      req.session.destroy((err) => {
        if (err) {
          return res.status(500).json({ message: "Error destroying session." });
        }
        res.clearCookie("connect.sid"); // Clear session cookie
        res.json({ message: "Logout successful" });
      });
    });
  },

  /**
   * Checks if a user is currently authenticated.
   * - Uses `req.isAuthenticated()` provided by Passport.js.
   * - Responds with a boolean `isAuthenticated` status and user details if authenticated.
   *
   * @param {Object} req The Express request object.
   * @param {Object} res The Express response object.
   * @returns {Promise<void>} Sends a JSON response indicating authentication status and user details if applicable.
   */
  check: async (req, res) => {
    if (req.isAuthenticated()) {
      res.json({
        isAuthenticated: true,
        user: { id: req.user.id, username: req.user.username },
      });
    } else {
      res.json({ isAuthenticated: false });
    }
  },
};

export default authController;
