import mongoose from "mongoose";

const bookingSchema = new mongoose.Schema(
  {
    user: {
      type: mongoose.Schema.Types.ObjectId,
      ref: "User",
      required: true
    },
    event: {
      type: mongoose.Schema.Types.ObjectId,
      ref: "Event",
      required: true
    },
    ticketType: {
      type: mongoose.Schema.Types.ObjectId,
      ref: "TicketType",
      required: true
    },
    quantity: {
      type: Number,
      default: 1,
      min: [1, "Quantity cannot be less than 1"] // Safety check
    },
    totalAmount: {
      type: Number,
      required: true,
      min: 0
    },
    qrCode: {
      type: String
    },
    checkedInAt: {
      type: Date
    },
    paymentStatus: {
      type: String,
      enum: ["PENDING", "PAID", "FAILED", "REFUNDED"],
      default: "PAID" 
    },
    paymentId: {
      type: String
    },
    status: {
      type: String,
      enum: ["CONFIRMED", "CANCELLED", "ATTENDED"], // Explicitly define options
      default: "CONFIRMED"
    }
  },
  { timestamps: true }
);

export default mongoose.model("Booking", bookingSchema);