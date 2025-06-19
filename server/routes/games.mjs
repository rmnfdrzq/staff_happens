import express from "express";
import passport from "passport";
import gameController from "../controllers/gameController.mjs";

const router = express.Router();

router.post("/start", gameController.startGame); // POST /api/games/start
router.get("/active", gameController.getActiveGame); // GET /api/games/active
router.post("/play", gameController.playRound); // POST /api/games/play
router.post("/end", gameController.endGame); // POST /api/games/end
router.get("/details/:id", gameController.getGameDetails); // GET /api/games/details/:id

export default router;
