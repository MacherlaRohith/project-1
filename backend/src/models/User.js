import mongoose from "mongoose";
import bcrypt from "bcryptjs";

const userSchema = new mongoose.Schema({
  name: { type: String, required: true },
  email: { type: String, unique: true, required: true, lowercase: true },
  password: { type: String, required: true, select: false }, // 'select: false' hides password from queries by default

  role: {
    type: String,
    enum: ["user", "organizer", "admin"],
    default: "user"
  },
  
  isBanned: {
    type: Boolean,
    default: false
  },
  warningCount: {
    type: Number,
    default: 0
  },
  warnings: [
    {
      reason: String,
      issuedAt: { type: Date, default: Date.now }
    }
  ],

  organizerRequest: {
    type: String,
    enum: ["NONE", "PENDING", "APPROVED"],
    default: "NONE"
  },

  resetPasswordToken: String,
  resetPasswordExpire: Date,

  otpCode: String,
  otpExpire: Date,

  badge: String,
  rating: { type: Number, default: 0 },
  
  wishlist: [
    {
      type: mongoose.Schema.Types.ObjectId,
      ref: "Event"
    }
  ],

  preferences: {
    categories: [String],
    location: String
  },
  
  // Organizer Onboarding Meta
  organizerMetadata: {
    businessBio: String,
    documentLink: String,
    rejectionReason: String
  },
  
  statusHistory: [
    {
      status: String,
      comment: String,
      updatedAt: { type: Date, default: Date.now }
    }
  ],
  lastLogin: {
    type: Date
  }
}, { timestamps: true });

// 🔒 Automatically hash password before saving
userSchema.pre("save", async function () {
  if (!this.isModified("password")) return;
  const salt = await bcrypt.genSalt(10);
  this.password = await bcrypt.hash(this.password, salt);
});

// 🔑 Method to compare passwords during login
userSchema.methods.matchPassword = async function (enteredPassword) {
  console.log(`Comparing "${enteredPassword}" with stored hash...`);
  const isMatch = await bcrypt.compare(enteredPassword, this.password);
  console.log(`Comparison result: ${isMatch}`);
  return isMatch;
};

export default mongoose.model("User", userSchema);