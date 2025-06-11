import User from "../models/user.mjs";
import bcrypt from "bcrypt";

const userController = {
  // Get all users (for admin purposes, or remove if not needed)
  getAllUsers: async (req, res) => {
    try {
      const users = await User.getAll();
      res.json(users.map((u) => ({ id: u.id, username: u.username }))); // Don't send hashed passwords
    } catch (error) {
      console.error("Error fetching users:", error);
      res.status(500).json({ error: "Internal server error" });
    }
  },

  // Get a single user by ID (e.g., for profile)
  getUserById: async (req, res) => {
    try {
      const user = await User.findById(req.params.id);
      if (!user) {
        return res.status(404).json({ error: "User not found" });
      }
      res.json({ id: user.id, username: user.username });
    } catch (error) {
      console.error("Error fetching user by ID:", error);
      res.status(500).json({ error: "Internal server error" });
    }
  },

  // Create a new user (e.g., for registration, if not handled by auth controller)
  createUser: async (req, res) => {
    const { username, password } = req.body;
    if (!username || !password) {
      return res
        .status(400)
        .json({ error: "Username and password are required" });
    }
    try {
      const hashedPassword = await bcrypt.hash(password, 10);
      const newUser = await User.create(username, hashedPassword);
      res.status(201).json({
        id: newUser.id,
        username: newUser.username,
        message: "User created successfully",
      });
    } catch (error) {
      if (error.message.includes("UNIQUE constraint failed")) {
        return res.status(409).json({ error: "Username already exists" });
      }
      console.error("Error creating user:", error);
      res.status(500).json({ error: "Internal server error" });
    }
  },

  // Delete a user (for admin purposes)
  deleteUser: async (req, res) => {
    try {
      const deleted = await User.delete(req.params.id);
      if (!deleted) {
        return res.status(404).json({ error: "User not found" });
      }
      res.status(204).send(); // No content
    } catch (error) {
      console.error("Error deleting user:", error);
      res.status(500).json({ error: "Internal server error" });
    }
  },
};

export default userController;
