import mongoose from "mongoose";

const ticketTypeSchema = new mongoose.Schema({
  event: { 
    type: mongoose.Schema.Types.ObjectId, 
    ref: "Event",
    required: [true, "A ticket type must belong to an event"]
  },
  name: { 
    type: String, 
    required: true,
    trim: true // e.g., "Early Bird", "VIP", "General"
  },
  price: { 
    type: Number, 
    required: true,
    min: [0, "Price cannot be negative"]
  },
  totalSeats: { 
    type: Number, 
    required: true,
    min: [1, "Total seats must be at least 1"]
  },
  bookedSeats: { 
    type: Number, 
    default: 0,
    min: 0
  }
}, { timestamps: true });

// 🔹 HELPER: Check if tickets are available
ticketTypeSchema.virtual("isAvailable").get(function () {
  return this.bookedSeats < this.totalSeats;
});

export default mongoose.model("TicketType", ticketTypeSchema);