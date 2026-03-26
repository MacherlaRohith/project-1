import Razorpay from "razorpay";
import crypto from "crypto";
import Booking from "../models/Booking.js";
import Payment from "../models/Payment.js";
import TicketType from "../models/TicketType.js";
import generateQR from "../utils/generateQR.js";
import sendEmail from "../utils/sendEmail.js";

// Initialize lazily to prevent server crash if keys are missing on startup
let razorpay;
try {
  if (process.env.RAZORPAY_KEY_ID && process.env.RAZORPAY_KEY_ID !== "rzp_test_xxxxx") {
    razorpay = new Razorpay({
      key_id: process.env.RAZORPAY_KEY_ID,
      key_secret: process.env.RAZORPAY_KEY_SECRET
    });
  }
} catch (err) {
  console.warn("Razorpay not configured correctly in .env. Payment features will fail.");
}

/**
 * CREATE RAZORPAY ORDER
 * POST /api/payments/create-order
 */
export const createPaymentOrder = async (req, res) => {
  try {
    if (!razorpay) {
      return res.status(500).json({ message: "Razorpay keys not configured. Payment disabled." });
    }

    const { bookingId } = req.body;

    const booking = await Booking.findById(bookingId).populate("user event ticketType");
    if (!booking) {
      return res.status(404).json({ message: "Booking not found" });
    }

    // Guard: only create order if booking is still PENDING
    if (booking.paymentStatus === "PAID") {
      return res.status(400).json({ message: "Booking is already paid" });
    }

    const options = {
      amount: booking.totalAmount * 100, // in paise
      currency: "INR",
      receipt: `booking_${booking._id}`
    };

    const order = await razorpay.orders.create(options);

    // Upsert Payment record
    await Payment.findOneAndUpdate(
      { booking: booking._id },
      {
        booking: booking._id,
        amount: booking.totalAmount,
        razorpayOrderId: order.id,
        status: "created"
      },
      { upsert: true, new: true }
    );

    res.json({
      orderId: order.id,
      amount: order.amount,
      currency: order.currency,
      bookingId: booking._id,
      eventName: booking.event?.title || "Event",
      customerName: booking.user?.name || "",
      customerEmail: booking.user?.email || ""
    });
  } catch (error) {
    console.error("Razorpay order creation error:", error);
    res.status(500).json({ message: "Payment order creation failed", error: error.message });
  }
};

/**
 * VERIFY PAYMENT (webhook-style, called from frontend after Razorpay success)
 * POST /api/payments/verify
 */
export const verifyPayment = async (req, res) => {
  try {
    if (!process.env.RAZORPAY_KEY_SECRET || process.env.RAZORPAY_KEY_SECRET === "xxxxxxxx") {
      return res.status(500).json({ message: "Razorpay secret not configured. Payment verification disabled." });
    }

    const {
      razorpay_order_id,
      razorpay_payment_id,
      razorpay_signature,
      bookingId
    } = req.body;

    // Verify HMAC signature
    const body = razorpay_order_id + "|" + razorpay_payment_id;
    const expectedSignature = crypto
      .createHmac("sha256", process.env.RAZORPAY_KEY_SECRET)
      .update(body)
      .digest("hex");

    if (expectedSignature !== razorpay_signature) {
      return res.status(400).json({ message: "Payment signature mismatch. Possible fraud." });
    }

    // Update Payment record
    const payment = await Payment.findOneAndUpdate(
      { razorpayOrderId: razorpay_order_id },
      {
        razorpayPaymentId: razorpay_payment_id,
        razorpaySignature: razorpay_signature,
        status: "success"
      },
      { new: true }
    );

    if (!payment) {
      return res.status(404).json({ message: "Payment record not found" });
    }

    // Update Booking — mark as PAID and generate QR
    const booking = await Booking.findById(bookingId || payment.booking)
      .populate("user", "name email")
      .populate("event", "title date location")
      .populate("ticketType", "name price");

    if (!booking) {
      return res.status(404).json({ message: "Booking not found" });
    }

    // Generate QR code
    const qrCode = await generateQR({
      bookingId: booking._id.toString(),
      bookingUser: booking.user?.name,
      event: booking.event?.title,
      ticket: booking.ticketType?.name,
      quantity: booking.quantity
    });

    booking.paymentStatus = "PAID";
    booking.paymentId = razorpay_payment_id;
    booking.qrCode = qrCode;
    await booking.save();

    // Send confirmation email (non-blocking)
    const confirmHtml = `
      <div style="font-family: Arial, sans-serif; max-width: 600px; margin: 0 auto; padding: 20px; border: 1px solid #e0e0e0; border-radius: 10px;">
        <div style="background: #0a0e27; padding: 20px; border-radius: 10px; text-align: center; margin-bottom: 20px;">
          <h1 style="color: #00e5ff; margin: 0; letter-spacing: 2px;">Eventify</h1>
        </div>
        <h2 style="color: #1a1a2e;">🎟️ Booking Confirmed!</h2>
        <p>Hi <strong>${booking.user?.name}</strong>, your payment was successful and your booking is confirmed!</p>
        <div style="background: #f0f9ff; padding: 16px; border-radius: 8px; margin: 16px 0;">
          <p><strong>Event:</strong> ${booking.event?.title}</p>
          <p><strong>Ticket:</strong> ${booking.ticketType?.name} × ${booking.quantity}</p>
          <p><strong>Amount Paid:</strong> ₹${booking.totalAmount}</p>
          <p><strong>Payment ID:</strong> ${razorpay_payment_id}</p>
          <p><strong>Booking ID:</strong> ${booking._id}</p>
        </div>
        <a href="${process.env.CLIENT_URL}/my-bookings" style="display:block;width:200px;margin:20px auto;padding:12px;font-weight:bold;font-size:16px;text-align:center;text-decoration:none;color:#000;background:#00e5ff;border-radius:8px;">View My Tickets</a>
      </div>
    `;
    sendEmail(booking.user?.email, "🎟️ Booking Confirmed - Eventify", confirmHtml).catch(console.error);

    res.json({
      message: "Payment verified and booking confirmed!",
      booking
    });
  } catch (error) {
    console.error("Payment verification error:", error);
    res.status(500).json({ message: "Payment verification failed", error: error.message });
  }
};
