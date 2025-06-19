import express from "express";
import passport from "passport";
import authController from "../controllers/authController.mjs";

const router = express.Router();

router.post("/signup", authController.signup); // POST /api/auth/signup
router.post(
  "/login",
  passport.authenticate("local", {
    session: true,
    failureFlash: true,
  }),
  authController.login
); // POST /api/auth/login
router.post("/logout", authController.logout); // POST /api/auth/logout
router.get("/check", authController.check); // GET /api/auth/check

export default router;
