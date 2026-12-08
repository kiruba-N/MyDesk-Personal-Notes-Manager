
const dns = require("dns");
dns.setServers(["8.8.8.8", "8.8.4.4"]);

require("dotenv").config();

const mongoose = require("mongoose");
const bcrypt = require("bcryptjs");
const User = require("./models/User");

const createAdmin = async () => {
  try {
    await mongoose.connect(process.env.MONGO_URI);

    console.log("MongoDB Connected");

    const { ADMIN_NAME, ADMIN_EMAIL, ADMIN_PASSWORD } = process.env;

    if (!ADMIN_NAME || !ADMIN_EMAIL || !ADMIN_PASSWORD) {
      throw new Error("Admin environment variables are missing");
    }

    if (ADMIN_PASSWORD.length < 8 || !/\d/.test(ADMIN_PASSWORD)) {
      throw new Error("Admin password must contain at least 8 characters and one number");
    }

    const email = ADMIN_EMAIL.trim().toLowerCase();

    let admin = await User.findOne({ email });

    if (admin) {
      // Promote the existing account to admin
      admin.role = "admin";
      admin.fullName = ADMIN_NAME.trim();

      await admin.save();

      console.log("Existing account promoted to admin");
    } else {
      // Hash the admin password
      const hashedPassword = await bcrypt.hash(ADMIN_PASSWORD, 10);

      // Create a new admin account
      admin = await User.create({
        fullName: ADMIN_NAME.trim(),
        email,
        password: hashedPassword,
        role: "admin",
      });

      console.log("Admin account created successfully");
    }
  } catch (error) {
    console.error("Admin Creation Error:", error.message);
  } finally {
    await mongoose.connection.close();
    console.log("MongoDB connection closed");
  }
};

createAdmin();
