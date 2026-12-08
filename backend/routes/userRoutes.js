const express = require("express");

const router = express.Router();

const {
  getProfile,
  updateProfile,
  updateProfilePicture,
  removeProfilePicture,
  changePassword,
} = require("../controllers/userController");

const { protect } = require("../middleware/authMiddleware");
const { handleProfilePictureUpload } = require("../middleware/uploadMiddleware");

// All profile routes require authentication
router.use(protect);

// Get profile
router.get("/profile", getProfile);

// Update profile
router.put("/profile", updateProfile);

// Upload or replace profile picture
router.put(
  "/profile-picture",
  handleProfilePictureUpload,
  updateProfilePicture
);

// Remove profile picture
router.delete("/profile-picture", removeProfilePicture);

// Change password
router.put("/change-password", changePassword);

module.exports = router;
