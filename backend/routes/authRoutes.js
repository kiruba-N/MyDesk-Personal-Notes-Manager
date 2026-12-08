
const express = require("express");

const router = express.Router();

const {
  registerUser,
  loginUser,
} = require("../controllers/authController");

const {
  protect,
} = require("../middleware/authMiddleware");

const {
  loginLimiter,
  registerLimiter,
} = require("../middleware/rateLimiter");

// Registration with rate limiting
router.post("/register", registerLimiter, registerUser);

// Login with rate limiting
router.post("/login", loginLimiter, loginUser);

// Protected route to check logged-in user
router.get("/me", protect, (req, res) => {
  res.status(200).json({
    message: "Authenticated successfully",
    user: req.user,
  });
});

module.exports = router;
