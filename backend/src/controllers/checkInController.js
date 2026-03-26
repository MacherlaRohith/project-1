import Booking from "../models/Booking.js";

export const checkIn = async (req, res) => {
  try {
    const booking = await Booking.findById(req.params.id);

    // 1. Check if booking exists
    if (!booking) {
      return res.status(404).json({ message: "Booking not found" });
    }

    // 2. Prevent checking in unpaid or cancelled tickets
    if (booking.paymentStatus !== "PAID") {
      return res.status(400).json({ message: "Ticket has not been paid for" });
    }

    // 3. Prevent double check-in (using the 'status' field from your model)
    if (booking.status === "ATTENDED" || booking.status === "USED") {
      return res.status(400).json({ message: "Ticket already used" });
    }

    // 4. Update status and log the time
    booking.status = "ATTENDED";
    booking.checkedInAt = new Date(); 
    
    await booking.save();

    const populatedBooking = await Booking.findById(booking._id).populate("user", "name email");

    res.json({ 
      success: true,
      message: "Check-in successful! Welcome to the event.",
      attendee: populatedBooking.user 
    });

  } catch (error) {
    res.status(500).json({ message: "Check-in failed", error: error.message });
  }
};