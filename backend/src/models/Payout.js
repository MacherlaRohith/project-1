import mongoose from "mongoose";

const payoutSchema = new mongoose.Schema(
  {
    organizer: {
      type: mongoose.Schema.Types.ObjectId,
      ref: "User",
      required: true
    },
    amount: {
      type: Number,
      required: true,
      min: 0
    },
    status: {
      type: String,
      enum: ["PENDING", "PAID"],
      default: "PAID" // For mock version, we'll mark them as PAID
    },
    paidAt: {
      type: Date,
      default: Date.now
    },
    payoutId: {
      type: String,
      unique: true
    },
    method: {
      type: String,
      default: "Bank Transfer"
    },
    reference: {
      type: String
    }
  },
  { timestamps: true }
);

export default mongoose.model("Payout", payoutSchema);
