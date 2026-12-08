const User = require("../models/User");
const Note = require("../models/Note");
const bcrypt = require("bcryptjs");
const mongoose = require("mongoose");
const { deleteProfileImage } = require("../config/cloudinary");

// Dashboard statistics & user activity overview (no private note contents)
const getDashboardStats = async (req, res) => {
  try {
    const now = new Date();

    const startOfMonth = new Date(
      now.getFullYear(),
      now.getMonth(),
      1
    );

    const sevenDaysAgo = new Date(
      now.getTime() - 7 * 24 * 60 * 60 * 1000
    );

    const [totalUsers, totalNotes, newUsers, newUsersLast7Days, activeCreatorIds] =
      await Promise.all([
        User.countDocuments({ role: "user" }),
        Note.countDocuments(),
        User.countDocuments({
          role: "user",
          createdAt: { $gte: startOfMonth },
        }),
        User.countDocuments({
          role: "user",
          createdAt: { $gte: sevenDaysAgo },
        }),
        Note.distinct("user"),
      ]);

    const usersWithNotes =
      activeCreatorIds.length > 0
        ? await User.countDocuments({
            role: "user",
            _id: { $in: activeCreatorIds },
          })
        : 0;

    const usersWithoutNotes = Math.max(0, totalUsers - usersWithNotes);
    const avgNotesPerUser =
      totalUsers > 0 ? Number((totalNotes / totalUsers).toFixed(1)) : 0;

    const recentUserDocs = await User.find({ role: "user" })
      .select("-password")
      .sort({ createdAt: -1 })
      .limit(5);

    const recentUsers = await Promise.all(
      recentUserDocs.map(async (user) => {
        const notesCount = await Note.countDocuments({ user: user._id });

        return {
          _id: user._id,
          id: user._id,
          fullName: user.fullName,
          email: user.email,
          createdAt: user.createdAt,
          notesCount,
        };
      })
    );

    res.status(200).json({
      message: "Admin dashboard data fetched successfully",
      stats: {
        totalUsers,
        totalNotes,
        newUsers,
        newUsersLast7Days,
        usersWithNotes,
        usersWithoutNotes,
        avgNotesPerUser,
      },
      recentUsers,
    });
  } catch (error) {
    console.error("Admin Dashboard Error:", error);

    res.status(500).json({
      message: "Server error while fetching dashboard data",
    });
  }
};

// Get all users and search users
const getAllUsers = async (req, res) => {
  try {
    const search = req.query.search || "";

    const users = await User.find({
      role: "user",
      $or: [
        { fullName: { $regex: search, $options: "i" } },
        { email: { $regex: search, $options: "i" } },
      ],
    })
      .select("-password")
      .sort({ createdAt: -1 });

    const usersWithNotesCount = await Promise.all(
      users.map(async (user) => {
        const notesCount = await Note.countDocuments({
          user: user._id,
        });

        return {
          id: user._id,
          fullName: user.fullName,
          email: user.email,
          profilePicture: user.profilePicture,
          role: user.role,
          accountCreated: user.createdAt,
          notesCount,
        };
      })
    );

    res.status(200).json({
      message: "Users fetched successfully",
      totalUsers: usersWithNotesCount.length,
      users: usersWithNotesCount,
    });
  } catch (error) {
    console.error("Get All Users Error:", error);

    res.status(500).json({
      message: "Server error while fetching users",
    });
  }
};

// Get one user's details and note count (no private note contents)
const getUserDetails = async (req, res) => {
  try {
    if (!mongoose.isValidObjectId(req.params.id)) {
      return res.status(400).json({
        message: "Invalid user ID",
      });
    }

    const user = await User.findOne({
      _id: req.params.id,
      role: "user",
    }).select("-password");

    if (!user) {
      return res.status(404).json({
        message: "User not found",
      });
    }

    const notesCount = await Note.countDocuments({
      user: user._id,
    });

    res.status(200).json({
      message: "User details fetched successfully",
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
    console.error("Get User Details Error:", error);

    res.status(500).json({
      message: "Server error while fetching user details",
    });
  }
};

// Create a new user as admin
const createUser = async (req, res) => {
  try {
    const { fullName, email, password, confirmPassword } = req.body;

    if (!fullName || !email || !password || !confirmPassword) {
      return res.status(400).json({
        message: "Please fill in all fields",
      });
    }

    if (fullName.trim().length < 2) {
      return res.status(400).json({
        message: "Name must contain at least 2 characters",
      });
    }

    if (!/^\S+@\S+\.\S+$/.test(email.trim())) {
      return res.status(400).json({
        message: "Please enter a valid email address",
      });
    }

    if (password.length < 8 || !/\d/.test(password)) {
      return res.status(400).json({
        message: "Password must be at least 8 characters and contain a number",
      });
    }

    if (password !== confirmPassword) {
      return res.status(400).json({
        message: "Passwords do not match",
      });
    }

    const normalizedEmail = email.trim().toLowerCase();

    const existingUser = await User.findOne({
      email: normalizedEmail,
    });

    if (existingUser) {
      return res.status(409).json({
        message: "An account with this email already exists",
      });
    }

    const hashedPassword = await bcrypt.hash(password, 10);

    const user = await User.create({
      fullName: fullName.trim(),
      email: normalizedEmail,
      password: hashedPassword,
      role: "user",
    });

    res.status(201).json({
      message: "User created successfully",
      user: {
        id: user._id,
        fullName: user.fullName,
        email: user.email,
        role: user.role,
        accountCreated: user.createdAt,
        notesCount: 0,
      },
    });
  } catch (error) {
    console.error("Create User Error:", error);

    if (error.code === 11000) {
      return res.status(409).json({
        message: "An account with this email already exists",
      });
    }

    res.status(500).json({
      message: "Server error while creating user",
    });
  }
};

// Update a user's name and email
const updateUser = async (req, res) => {
  try {
    const { fullName, email } = req.body;

    if (!mongoose.isValidObjectId(req.params.id)) {
      return res.status(400).json({
        message: "Invalid user ID",
      });
    }

    if (!fullName || !email) {
      return res.status(400).json({
        message: "Please fill in all fields",
      });
    }

    if (fullName.trim().length < 2) {
      return res.status(400).json({
        message: "Name must contain at least 2 characters",
      });
    }

    if (!/^\S+@\S+\.\S+$/.test(email.trim())) {
      return res.status(400).json({
        message: "Please enter a valid email address",
      });
    }

    const user = await User.findOne({
      _id: req.params.id,
      role: "user",
    });

    if (!user) {
      return res.status(404).json({
        message: "User not found",
      });
    }

    const normalizedEmail = email.trim().toLowerCase();

    const existingUser = await User.findOne({
      email: normalizedEmail,
      _id: { $ne: user._id },
    });

    if (existingUser) {
      return res.status(409).json({
        message: "This email address is already in use",
      });
    }

    user.fullName = fullName.trim();
    user.email = normalizedEmail;

    await user.save();

    const notesCount = await Note.countDocuments({
      user: user._id,
    });

    res.status(200).json({
      message: "User updated successfully",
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
    console.error("Update User Error:", error);

    if (error.code === 11000) {
      return res.status(409).json({
        message: "This email address is already in use",
      });
    }

    res.status(500).json({
      message: "Server error while updating user",
    });
  }
};

// Delete a user and their notes
const deleteUser = async (req, res) => {
  try {
    if (!mongoose.isValidObjectId(req.params.id)) {
      return res.status(400).json({
        message: "Invalid user ID",
      });
    }

    const user = await User.findOne({
      _id: req.params.id,
      role: "user",
    });

    if (!user) {
      return res.status(404).json({
        message: "User not found",
      });
    }

    // Delete user's Cloudinary profile picture if one exists
    if (user.profilePicturePublicId) {
      await deleteProfileImage(user.profilePicturePublicId).catch((err) => {
        console.error("Failed to delete Cloudinary profile picture:", err.message);
      });
    }

    // Delete all notes belonging to this user
    await Note.deleteMany({
      user: user._id,
    });

    // Delete the user account
    await User.findByIdAndDelete(user._id);

    res.status(200).json({
      message: "User and associated notes deleted successfully",
    });
  } catch (error) {
    console.error("Delete User Error:", error);

    res.status(500).json({
      message: "Server error while deleting user",
    });
  }
};

module.exports = {
  getDashboardStats,
  getAllUsers,
  getUserDetails,
  createUser,
  updateUser,
  deleteUser,
};
