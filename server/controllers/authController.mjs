import User from "../models/user.mjs";
import bcrypt from "bcrypt";

const authController = {
  // Register a new user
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

  // Login
  login: async (req, res) => {
    res.json({
      message: "Login successful",
      user: { id: req.user.id, username: req.user.username },
    });
  },

  // Logout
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

  // Check if user is authenticated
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
