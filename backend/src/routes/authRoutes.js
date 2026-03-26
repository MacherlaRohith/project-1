import express from "express";
import {
  register,
  login,
  forgotPassword,
  verifyOtp,
  resetPasswordWithOtp,
  resetPassword
} from "../controllers/authController.js";

const router = express.Router();

router.post("/register", register);
router.post("/login", login);
router.post("/forgot-password", forgotPassword);
router.post("/verify-otp", verifyOtp);
router.post("/reset-password-otp", resetPasswordWithOtp);
router.post("/reset-password/:token", resetPassword); // legacy

export default router;