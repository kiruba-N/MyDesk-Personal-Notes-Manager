const User = require("../models/User");
const Note = require("../models/Note");
const bcrypt = require("bcryptjs");
const {
  uploadProfileImage,
  deleteProfileImage,
} = require("../config/cloudinary");

// Get logged-in user's profile
const getProfile = async (req, res) => {
  try {
    const user = await User.findById(req.user._id).select("-password");

    if (!user) {
      return res.status(404).json({
        message: "User not found",
      });
    }

    // Get total notes belonging to this user
    const notesCount = await Note.countDocuments({
      user: req.user._id,
    });

    res.status(200).json({
      message: "Profile fetched successfully",
      user: {
        id: user._id,
        fullName: user.fullName,
        email: user.email,
        profilePicture: user.profilePicture,
        role: user.role,
        accountCreated: user.createdAt,
        notesCount,
      },
    });
  } catch (error) {
    console.error("Get Profile Error:", error);

    res.status(500).json({
      message: "Server error while fetching profile",
    });
  }
};

// Update user's profile
const updateProfile = async (req, res) => {
  try {
    const { fullName, email } = req.body;

    if (!fullName || !email || !fullName.trim() || !email.trim()) {
      return res.status(400).json({
        message: "Full name and email are required",
      });
    }

    const normalizedEmail = email.trim().toLowerCase();

    // Check whether another user already uses this email
    const existingUser = await User.findOne({
      email: normalizedEmail,
      _id: { $ne: req.user._id },
    });

    if (existingUser) {
      return res.status(409).json({
        message: "Email is already in use",
      });
    }

    const user = await User.findByIdAndUpdate(
      req.user._id,
      {
        fullName: fullName.trim(),
        email: normalizedEmail,
      },
      {
        returnDocument: "after",
        runValidators: true,
      }
    ).select("-password");

    if (!user) {
      return res.status(404).json({
        message: "User not found",
      });
    }

    res.status(200).json({
      message: "Profile updated successfully",
      user: {
        id: user._id,
        fullName: user.fullName,
        email: user.email,
        profilePicture: user.profilePicture,
        role: user.role,
      },
    });
  } catch (error) {
    console.error("Update Profile Error:", error);

    res.status(500).json({
      message: "Server error while updating profile",
    });
  }
};

// Upload or replace user's profile picture in Cloudinary
const updateProfilePicture = async (req, res) => {
  try {
    if (!req.file) {
      return res.status(400).json({
        message: "Please select an image file to upload.",
      });
    }

    const user = await User.findById(req.user._id);

    if (!user) {
      return res.status(404).json({
        message: "User not found",
      });
    }

    const uploadResult = await uploadProfileImage(req.file.buffer);
    const previousPublicId = user.profilePicturePublicId;

    user.profilePicture = uploadResult.secure_url;
    user.profilePicturePublicId = uploadResult.public_id;
    await user.save();

    if (previousPublicId && previousPublicId !== uploadResult.public_id) {
      await deleteProfileImage(previousPublicId).catch((err) => {
        console.error("Failed to remove previous Cloudinary image:", err.message);
      });
    }

    res.status(200).json({
      message: "Profile photo updated successfully",
      user: {
        id: user._id,
        fullName: user.fullName,
        email: user.email,
        profilePicture: user.profilePicture,
        role: user.role,
      },
    });
  } catch (error) {
    console.error("Update Profile Picture Error:", error);

    res.status(500).json({
      message: "Unable to upload profile picture. Please try again.",
    });
  }
};

// Remove user's profile picture from Cloudinary and MongoDB
const removeProfilePicture = async (req, res) => {
  try {
    const user = await User.findById(req.user._id);

    if (!user) {
      return res.status(404).json({
        message: "User not found",
      });
    }

    if (user.profilePicturePublicId) {
      await deleteProfileImage(user.profilePicturePublicId).catch((err) => {
        console.error("Failed to remove Cloudinary image:", err.message);
      });
    }

    user.profilePicture = "";
    user.profilePicturePublicId = "";
    await user.save();

    res.status(200).json({
      message: "Profile photo removed successfully",
      user: {
        id: user._id,
        fullName: user.fullName,
        email: user.email,
        profilePicture: "",
        role: user.role,
      },
    });
  } catch (error) {
    console.error("Remove Profile Picture Error:", error);

    res.status(500).json({
      message: "Unable to remove profile picture. Please try again.",
    });
  }
};

// Change user's password
const changePassword = async (req, res) => {
  try {
    const { currentPassword, newPassword, confirmPassword } = req.body;

    if (!currentPassword || !newPassword || !confirmPassword) {
      return res.status(400).json({
        message: "Please fill in all password fields",
      });
    }

    if (newPassword.length < 8 || !/\d/.test(newPassword)) {
      return res.status(400).json({
        message: "New password must contain at least 8 characters and one number",
      });
    }

    if (newPassword !== confirmPassword) {
      return res.status(400).json({
        message: "New passwords do not match",
      });
    }

    const user = await User.findById(req.user._id);

    if (!user) {
      return res.status(404).json({
        message: "User not found",
      });
    }

    // Verify current password
    const isPasswordMatch = await bcrypt.compare(
      currentPassword,
      user.password
    );

    if (!isPasswordMatch) {
      return res.status(401).json({
        message: "Current password is incorrect",
      });
    }

    // Hash and save new password
    user.password = await bcrypt.hash(newPassword, 10);

    await user.save();

    res.status(200).json({
      message: "Password changed successfully",
    });
  } catch (error) {
    console.error("Change Password Error:", error);

    res.status(500).json({
      message: "Server error while changing password",
    });
  }
};

module.exports = {
  getProfile,
  updateProfile,
  updateProfilePicture,
  removeProfilePicture,
  changePassword,
};
