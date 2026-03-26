import Payout from "../models/Payout.js";
import Booking from "../models/Booking.js";
import Event from "../models/Event.js";

// @desc    Get detailed payout stats for organizer
// @route   GET /api/payouts
export const getOrganizerPayouts = async (req, res) => {
  try {
    const organizerId = req.user._id;

    // 1. Get all events by this organizer
    const myEvents = await Event.find({ organizer: organizerId }).select("_id");
    const eventIds = myEvents.map(e => e._id);

    // 2. Aggregate Total Revenue from paid bookings
    const bookings = await Booking.find({ 
      event: { $in: eventIds },
      paymentStatus: "PAID"
    });
    
    const totalEarnings = bookings.reduce((sum, b) => sum + b.totalAmount, 0);

    // 3. Fetch Payout History
    const payoutHistory = await Payout.find({ organizer: organizerId }).sort({ paidAt: -1 });
    const totalPaid = payoutHistory
      .filter(p => p.status === "PAID")
      .reduce((sum, p) => sum + p.amount, 0);

    const pendingPayout = totalEarnings - totalPaid;

    res.json({
      totalEarnings,
      totalPaid,
      pendingPayout,
      payoutHistory
    });
  } catch (error) {
    console.error("Payout Analytics Error:", error);
    res.status(500).json({ message: "Error fetching payout data" });
  }
};
