import mongoose from "mongoose";
import dotenv from "dotenv";
import User from "./src/models/User.js";

dotenv.config();

const finalSetup = async () => {
  try {
    await mongoose.connect(process.env.MONGO_URI);
    console.log("Connected to MongoDB for final setup");

    const users = [
      { name: "Admin User", email: "admin@eventify.com", role: "admin" },
      { name: "Organizer User", email: "organizer@eventify.com", role: "organizer" },
      { name: "Test User", email: "user@eventify.com", role: "user" }
    ];

    const password = "password123";

    // Delete existing to be safe
    const emails = users.map(u => u.email);
    await User.deleteMany({ email: { $in: emails } });
    console.log("Deleted old accounts.");

    for (const u of users) {
      await User.create({
        name: u.name,
        email: u.email,
        password: password,
        role: u.role
      });
      console.log(`Created ${u.role}: ${u.email}`);
    }

    // Verify
    const admin = await User.findOne({ email: "admin@eventify.com" }).select("+password");
    const isMatch = await admin.matchPassword(password);
    console.log(`Bcrypt Match Test for admin@eventify.com: ${isMatch}`);

    process.exit();
  } catch (error) {
    console.error("Final setup failed:", error);
    process.exit(1);
  }
};

finalSetup();
