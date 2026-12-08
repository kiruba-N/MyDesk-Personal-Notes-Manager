
const express = require("express");
const router = express.Router();

const {
  requestPasswordReset,
  resetUserPassword,
} = require("../controllers/passwordResetController");

router.post("/forgot-password", requestPasswordReset);
router.post("/reset-password/:token", resetUserPassword);

module.exports = router;
