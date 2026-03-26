import User from "../models/User.js";
import generateToken from "../utils/generateToken.js";
import crypto from "crypto";
import sendEmail from "../utils/sendEmail.js";
import fs from "fs";

// @desc    Register a new user
export const register = async (req, res, next) => {
  try {
    const { name, email, password, role, businessBio, documentLink } = req.body;

    const userExists = await User.findOne({ email });
    if (userExists) return res.status(400).json({ message: "User already exists" });

    const userData = {
      name,
      email,
      password,
      role: "user",
      organizerRequest: role === "organizer" ? "PENDING" : "NONE"
    };

    if (role === "organizer") {
      userData.organizerMetadata = {
        businessBio: businessBio || "",
        documentLink: documentLink || ""
      };
      userData.statusHistory = [{
        status: "PENDING",
        comment: "Applied for organizer role during registration"
      }];
    }

    const user = await User.create(userData);

    res.status(201).json({
      token: generateToken(user._id, user.role),
      message: "Registration successful"
    });
  } catch (error) {
    next(error);
  }
};

// @desc    Authenticate user & get token
export const login = async (req, res, next) => {
  try {
    const { email, password } = req.body;
    fs.appendFileSync("login_debug.log", `\n[${new Date().toISOString()}] Login attempt for: ${email}\n`);
    console.log(`Login attempt for: ${email}`);

    const user = await User.findOne({ email }).select("+password");

    if (!user) {
      fs.appendFileSync("login_debug.log", `User not found: ${email}\n`);
      console.log(`User not found: ${email}`);
      return res.status(401).json({ message: "Invalid credentials" });
    }

    fs.appendFileSync("login_debug.log", `User found: ${user._id}, checking password...\n`);
    const isMatch = await user.matchPassword(password);
    fs.appendFileSync("login_debug.log", `Password match result: ${isMatch}\n`);
    console.log(`Password match for ${email}: ${isMatch}`);

    if (!isMatch) {
      return res.status(401).json({ message: "Invalid credentials" });
    }

    fs.appendFileSync("login_debug.log", `Updating lastLogin...\n`);
    // Update last login without triggering full document validation on legacy users
    await User.updateOne({ _id: user._id }, { $set: { lastLogin: Date.now() } });
    
    fs.appendFileSync("login_debug.log", `Login successful.\n`);

    res.json({
      token: generateToken(user._id, user.role),
      user: { id: user._id, name: user.name, role: user.role }
    });
  } catch (error) {
    next(error);
  }
};

// ─────────────────────────────────────────────────────────────────────────────
// OTP-BASED PASSWORD RESET
// ─────────────────────────────────────────────────────────────────────────────

// @desc    Send OTP to email for password reset
// @route   POST /api/auth/forgot-password
export const forgotPassword = async (req, res, next) => {
  try {
    const { email } = req.body;
    const user = await User.findOne({ email });

    if (!user) return res.status(404).json({ message: "No account found with that email" });

    // Generate a 6-digit numeric OTP
    const otp = Math.floor(100000 + Math.random() * 900000).toString();

    // Store hashed OTP + expiry (10 minutes)
    user.otpCode = crypto.createHash("sha256").update(otp).digest("hex");
    user.otpExpire = Date.now() + 10 * 60 * 1000;
    await user.save();

    const otpHtml = `
      <div style="font-family: Arial, sans-serif; max-width: 600px; margin: 0 auto; padding: 20px;">
        <div style="background: #0a0e27; padding: 24px; border-radius: 12px; text-align: center; margin-bottom: 24px;">
          <h1 style="color: #00e5ff; margin: 0; font-size: 28px; letter-spacing: 2px;">Eventify</h1>
        </div>
        <h2 style="color: #1a1a2e; margin-bottom: 8px;">Password Reset OTP</h2>
        <p style="color: #555; margin-bottom: 24px;">
          Hi <strong>${user.name}</strong>, you requested a password reset. Use the OTP below:
        </p>
        <div style="background: #f0f9ff; border: 2px dashed #00e5ff; border-radius: 12px; padding: 24px; text-align: center; margin: 20px 0;">
          <span style="font-size: 42px; font-weight: 900; letter-spacing: 10px; color: #0a0e27;">${otp}</span>
        </div>
        <p style="color: #888; font-size: 13px; text-align: center; margin-top: 16px;">
          ⏰ This OTP is valid for <strong>10 minutes</strong> only.
        </p>
        <p style="color: #aaa; font-size: 12px; text-align: center; margin-top: 20px;">
          If you didn't request this, please ignore this email. Your password will not change.
        </p>
      </div>
    `;

    try {
      await sendEmail(user.email, "🔐 Your Eventify Password Reset OTP", otpHtml);
      res.json({ message: "OTP sent to your email address" });
    } catch (err) {
      user.otpCode = undefined;
      user.otpExpire = undefined;
      await user.save();
      return res.status(500).json({ message: "Failed to send OTP email. Please try again." });
    }
  } catch (error) {
    next(error);
  }
};

// @desc    Verify OTP (step 2)
// @route   POST /api/auth/verify-otp
export const verifyOtp = async (req, res, next) => {
  try {
    const { email, otp } = req.body;

    const hashedOtp = crypto.createHash("sha256").update(otp).digest("hex");

    const user = await User.findOne({
      email,
      otpCode: hashedOtp,
      otpExpire: { $gt: Date.now() }
    });

    if (!user) {
      return res.status(400).json({ message: "Invalid or expired OTP" });
    }

    res.json({ message: "OTP verified successfully", verified: true });
  } catch (error) {
    next(error);
  }
};

// @desc    Reset password using OTP (step 3)
// @route   POST /api/auth/reset-password-otp
export const resetPasswordWithOtp = async (req, res, next) => {
  try {
    const { email, otp, newPassword } = req.body;

    if (!newPassword || newPassword.length < 6) {
      return res.status(400).json({ message: "Password must be at least 6 characters" });
    }

    const hashedOtp = crypto.createHash("sha256").update(otp).digest("hex");

    const user = await User.findOne({
      email,
      otpCode: hashedOtp,
      otpExpire: { $gt: Date.now() }
    }).select("+password");

    if (!user) {
      return res.status(400).json({ message: "Invalid or expired OTP. Please request a new one." });
    }

    user.password = newPassword;
    user.otpCode = undefined;
    user.otpExpire = undefined;
    await user.save({ validateModifiedOnly: true });

    res.json({ message: "Password reset successfully! You can now log in." });
  } catch (error) {
    next(error);
  }
};

// @desc    Reset Password (legacy link-based — kept for backward compatibility)
export const resetPassword = async (req, res, next) => {
  try {
    const hashedToken = crypto.createHash("sha256").update(req.params.token).digest("hex");
    const user = await User.findOne({
      resetPasswordToken: hashedToken,
      resetPasswordExpire: { $gt: Date.now() }
    });

    if (!user) return res.status(400).json({ message: "Invalid or expired token" });

    user.password = req.body.password;
    user.resetPasswordToken = undefined;
    user.resetPasswordExpire = undefined;
    await user.save({ validateModifiedOnly: true });

    res.json({ message: "Password reset successful" });
  } catch (error) {
    next(error);
  }
};