import mongoose from "mongoose";

const eventSchema = new mongoose.Schema({
  title: { 
    type: String, 
    required: [true, "Event title is required"],
    trim: true 
  },
  description: { 
    type: String, 
    required: [true, "Description is required"] 
  },
  date: { 
    type: Date, 
    required: [true, "Event date is required"] 
  },
  location: { 
    type: String, 
    required: [true, "Location is required"] 
  },
  image: { 
    type: String // URL to the event banner
  },
  organizer: { 
    type: mongoose.Schema.Types.ObjectId, 
    ref: "User", 
    required: true 
  },
  // If TicketType is a separate model, this is correct. 
  // If not, consider an array of objects here.
  ticketTypes: [{ 
    type: mongoose.Schema.Types.ObjectId, 
    ref: "TicketType" 
  }],
  category: { 
    type: String, 
    index: true,
    required: true 
  },
  views: { 
    type: Number, 
    default: 0 
  },
  popularityScore: { 
    type: Number, 
    default: 0 
  },
  rating: {
    type: Number,
    default: 0
  },
  numReviews: {
    type: Number,
    default: 0
  },
  status: {
    type: String,
    enum: ["ACTIVE", "DISABLED", "PENDING"],
    default: "PENDING" // New events start as PENDING for moderation
  },
  isFeatured: {
    type: Boolean,
    default: false
  },
  isFlagged: {
    type: Boolean,
    default: false
  },
  flagReason: {
    type: String
  }
}, { timestamps: true }); // Timestamps are vital for "Recently Added" sorting

export default mongoose.model("Event", eventSchema);