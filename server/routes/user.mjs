import express from "express";
import userController from "../controllers/userController.mjs";

const router = express.Router();

// Check if the user is authenticated
function ensureAuthenticated(req, res, next) {
  if (req.isAuthenticated()) {
    return next();
  }
  res.status(401).json({ message: "Authentication required." });
}

router.get("/:id/history", ensureAuthenticated, userController.history); // GET /api/users/:id/history

export default router;
