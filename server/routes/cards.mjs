import express from "express";
import cardController from "../controllers/cardController.mjs";

const router = express.Router();

router.get("/", cardController.getAllCards); // GET /api/cards
router.get("/:id", cardController.getCardById); // GET /api/cards/:id
router.post("/", cardController.createCard); // POST /api/cards (for admin)
router.put("/:id", cardController.updateCard); // PUT /api/cards/:id (for admin)
router.delete("/:id", cardController.deleteCard); // DELETE /api/cards/:id (for admin)

export default router;
