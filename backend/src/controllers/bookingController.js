import Booking from "../models/Booking.js";
import TicketType from "../models/TicketType.js";
import generateQR from "../utils/generateQR.js";
import sendEmail from "../utils/sendEmail.js";

// @desc    Create a new booking (payment status starts as PENDING)
// @route   POST /api/bookings
export const createBooking = async (req, res) => {
  try {
    const { eventId, ticketTypeId, quantity } = req.body;

    // Atomic update to check availability and increment bookedSeats
    const ticket = await TicketType.findOneAndUpdate(
      { 
        _id: ticketTypeId, 
        $expr: { $gte: [{ $subtract: ["$totalSeats", "$bookedSeats"] }, quantity] } 
      },
      { $inc: { bookedSeats: quantity } },
      { new: true }
    );

    if (!ticket) {
      return res.status(400).json({ message: "Not enough tickets available" });
    }

    const totalAmount = ticket.price * quantity;

    const booking = await Booking.create({
      user: req.user._id,
      event: eventId,
      ticketType: ticketTypeId,
      quantity,
      totalAmount,
      paymentStatus: "PENDING", // Will be updated to PAID after Razorpay verification
    });

    res.status(201).json(booking);
  } catch (error) {
    res.status(500).json({ message: "Booking failed", error: error.message });
  }
};

// @desc    Get logged in user's bookings
// @route   GET /api/bookings/my
export const getMyBookings = async (req, res) => {
  try {
    const bookings = await Booking.find({ user: req.user._id })
      .populate("event", "title date location category image")
      .populate("ticketType", "name price")
      .sort({ createdAt: -1 });
    res.json(bookings);
  } catch (error) {
    res.status(500).json({ message: "Error fetching bookings" });
  }
};

// @desc    Get booking history (past events)
// @route   GET /api/bookings/history
export const getBookingHistory = async (req, res) => {
  try {
    const bookings = await Booking.find({ user: req.user._id })
      .populate({
        path: "event",
        match: { date: { $lt: new Date() } },
        select: "title date location category"
      })
      .populate("ticketType", "name price")
      .sort({ createdAt: -1 });

    // Filter out bookings where event didn't match (null from populate match)
    const pastBookings = bookings.filter(b => b.event !== null);
    res.json(pastBookings);
  } catch (error) {
    res.status(500).json({ message: "Error fetching history" });
  }
};

// @desc    Get data for ticket download/view
// @route   GET /api/bookings/:id/download
export const downloadTicket = async (req, res) => {
  try {
    const booking = await Booking.findOne({
      _id: req.params.id,
      user: req.user._id
    })
      .populate("event", "title date location")
      .populate("ticketType", "name price");

    if (!booking) {
      return res.status(404).json({ message: "Ticket not found" });
    }

    res.json({
      bookingId: booking._id,
      event: booking.event,
      ticketType: booking.ticketType,
      quantity: booking.quantity,
      totalAmount: booking.totalAmount,
      qrCode: booking.qrCode,
      status: booking.status,
      paymentStatus: booking.paymentStatus,
      createdAt: booking.createdAt
    });
  } catch (error) {
    res.status(500).json({ message: "Error fetching ticket" });
  }
};

// @desc    Get upcoming bookings only
// @route   GET /api/bookings/upcoming
export const getUpcomingBookings = async (req, res) => {
  try {
    const today = new Date();
    const bookings = await Booking.find({ user: req.user._id })
      .populate({
        path: "event",
        match: { date: { $gte: today } },
        select: "title date location category"
      })
      .populate("ticketType", "name price")
      .sort({ createdAt: -1 });

    const upcoming = bookings.filter(b => b.event !== null);
    res.json(upcoming);
  } catch (error) {
    res.status(500).json({ message: "Error fetching upcoming bookings" });
  }
};

// @desc    Cancel a booking
// @route   PUT /api/bookings/:id/cancel
export const cancelBooking = async (req, res) => {
  try {
    const booking = await Booking.findOne({
      _id: req.params.id,
      user: req.user._id
    }).populate("event", "date");

    if (!booking) {
      return res.status(404).json({ message: "Booking not found" });
    }

    if (booking.status === "CANCELLED") {
      return res.status(400).json({ message: "Booking is already cancelled" });
    }

    if (booking.status === "ATTENDED") {
      return res.status(400).json({ message: "Cannot cancel an already attended booking" });
    }

    // Only allow cancellation for future events
    if (booking.event && new Date(booking.event.date) < new Date()) {
      return res.status(400).json({ message: "Cannot cancel a past event booking" });
    }

    // Release the seats back
    await TicketType.findByIdAndUpdate(booking.ticketType, {
      $inc: { bookedSeats: -booking.quantity }
    });

    booking.status = "CANCELLED";
    await booking.save();

    const cancelHtml = `
      <div style="font-family: Arial, sans-serif; max-width: 600px; margin: 0 auto; padding: 20px; border: 1px solid #e0e0e0; border-radius: 10px;">
        <h2 style="color: #ef4444; text-align: center; background: #0a0e27; padding: 15px; border-radius: 8px;">Eventify</h2>
        <h3>Booking Cancelled</h3>
        <p>Hi ${req.user.name},</p>
        <p>Your booking for <strong>${booking.event?.title || 'the event'}</strong> has been successfully cancelled.</p>
        <p>We've released your ${booking.quantity} seats back to the public pool.</p>
        <p style="color: #777; font-size: 12px; margin-top: 30px;">If this was a mistake, you can always book again on our platform.</p>
      </div>
    `;

    // non-blocking
    sendEmail(req.user.email, "Booking Cancelled - Eventify", cancelHtml).catch(console.error);

    res.json({ message: "Booking cancelled successfully", booking });
  } catch (error) {
    res.status(500).json({ message: "Failed to cancel booking", error: error.message });
  }
};