import express from "express";
import passport from "passport";

const router = express.Router();

router.post("/login", passport.authenticate("local"), (req, res) => {
  res.json({ id: req.user.id, username: req.user.username });
});

router.post("/logout", (req, res, next) => {
  req.logout((err) => {
    if (err) {
      return next(err);
    }
    req.session.destroy(() => {
      res.status(200).json({ message: "Logged out successfully" });
    });
  });
});

router.get("/current", (req, res) => {
  if (req.isAuthenticated()) {
    res.json({ id: req.user.id, username: req.user.username });
  } else {
    res.status(401).json({ message: "Not authenticated" });
  }
});

export default router;
