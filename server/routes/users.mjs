import express from "express";
import userController from "../controllers/userController.mjs";

const router = express.Router();

router.get("/", userController.getAllUsers); // GET /api/users
router.get("/:id", userController.getUserById); // GET /api/users/:id
router.post("/", userController.createUser); // POST /api/users (for registration)
router.delete("/:id", userController.deleteUser); // DELETE /api/users/:id

export default router;
