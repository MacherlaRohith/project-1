import express from "express";
import cors from "cors";
// dotenv and connectDB removed because they are handled in server.js

import authRoutes from "./routes/authRoutes.js";
import eventRoutes from "./routes/eventRoutes.js";
import bookingRoutes from "./routes/bookingRoutes.js";
import checkInRoutes from "./routes/checkInRoutes.js";
import adminRoutes from "./routes/adminRoutes.js";
import userRoutes from "./routes/userRoutes.js";
import wishlistRoutes from "./routes/wishlistRoutes.js";
import organizerRoutes from "./routes/organizerRoutes.js";
import payoutRoutes from "./routes/payoutRoutes.js";
import errorHandler from "./middlewares/errorMiddleware.js";

import paymentRoutes from "./routes/paymentRoutes.js";

const app = express();

// Improved CORS to use your .env variable
app.use(cors({
  origin: process.env.CLIENT_URL || "http://localhost:5173",
  credentials: true
}));

app.use(express.json());

// Routes
app.use("/api/auth", authRoutes);
app.use("/api/events", eventRoutes);
app.use("/api/bookings", bookingRoutes);
app.use("/api/checkin", checkInRoutes);
app.use("/api/admin", adminRoutes);
app.use("/api/users", userRoutes);
app.use("/api/wishlist", wishlistRoutes);
app.use("/api/organizer", organizerRoutes);
app.use("/api/payouts", payoutRoutes);

app.use("/api/payments", paymentRoutes);

app.get("/", (req, res) => {
  res.send("Eventify API is running 🚀");
});

// Error Handler MUST be last
app.use(errorHandler);

export default app;