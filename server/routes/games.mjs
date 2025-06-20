import express from "express";
import gameController from "../controllers/gameController.mjs";

const router = express.Router();

// Check if the user is authenticated
function ensureAuthenticated(req, res, next) {
  if (req.isAuthenticated()) {
    return next();
  }
  res.status(401).json({ message: "Authentication required." });
}

router.post("/start", ensureAuthenticated, gameController.startGame); // POST /api/games/start
router.get("/active", ensureAuthenticated, gameController.getActiveGame); // GET /api/games/active
router.post("/play", ensureAuthenticated, gameController.playRound); // POST /api/games/play
router.post("/end", ensureAuthenticated, gameController.endGame); // POST /api/games/end
router.get("/details/:id", ensureAuthenticated, gameController.getGameDetails); // GET /api/games/details/:id
router.get("/finish/:id", ensureAuthenticated, gameController.deleteActiveGame); // GET /api/games/finish/:id

export default router;
