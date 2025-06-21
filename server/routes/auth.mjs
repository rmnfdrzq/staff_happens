import express from "express";
import passport from "passport";
import authController from "../controllers/authController.mjs";

const router = express.Router();

router.post("/signup", authController.signup); // POST /api/auth/signup
router.post("/login", (req, res, next) => {
  passport.authenticate("local", (err, user, info) => {
    if (err) {
      console.error("Passport authentication error:", err);
      return res
        .status(500)
        .json({ message: "Internal server error during authentication." });
    }

    if (!user) {
      console.log("Login failed:", info.message);
      return res.status(401).json({
        message:
          info.message ||
          "Authentication failed. Please check your credentials.",
      });
    }

    req.logIn(user, (loginErr) => {
      if (loginErr) {
        console.error(
          "Error logging in after successful authentication:",
          loginErr
        );
        return res
          .status(500)
          .json({ message: "Error logging in user after authentication." });
      }

      res.json({
        message: "Login successful",
        user: { id: user.id, username: user.username },
      });
    });
  })(req, res, next);
}); // POST /api/auth/login
router.post("/logout", authController.logout); // POST /api/auth/logout
router.get("/check", authController.check); // GET /api/auth/check

export default router;
