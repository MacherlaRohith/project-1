import User from "../models/User.js";
import Event from "../models/Event.js";
import Booking from "../models/Booking.js";

// @desc    Get dashboard statistics
export const getDashboardStats = async (req, res) => {
  try {
    const totalUsers = await User.countDocuments({ role: "user" });
    const totalOrganizers = await User.countDocuments({ role: "organizer" });
    const totalEvents = await Event.countDocuments();
    const totalBookings = await Booking.countDocuments();
    const pendingOrganizers = await User.countDocuments({ organizerRequest: "PENDING" });
    const pendingEvents = await Event.countDocuments({ status: "PENDING" });
    const activeEvents = await Event.countDocuments({ status: "ACTIVE" });

    // Aggregate Total Revenue
    const revenueData = await Booking.aggregate([
      { $match: { paymentStatus: "PAID" } },
      { $group: { _id: null, total: { $sum: "$totalAmount" } } }
    ]);
    const totalRevenue = revenueData.length > 0 ? revenueData[0].total : 0;

    // Daily Active Users (Mock or simple recent update count)
    const twentyFourHoursAgo = new Date(Date.now() - 24 * 60 * 60 * 1000);
    const dau = await User.countDocuments({ updatedAt: { $gte: twentyFourHoursAgo } });

    // Recent Activity Feed
    const recentUsers = await User.find().sort({ createdAt: -1 }).limit(5).select("name createdAt");
    const recentEvents = await Event.find().sort({ createdAt: -1 }).limit(5).select("title createdAt");
    const recentBookings = await Booking.find().sort({ createdAt: -1 }).limit(5).populate("user", "name").populate("event", "title");

    const recentActivity = [
      ...recentUsers.map(u => ({ type: "USER_JOINED", text: `New user joined: ${u.name}`, date: u.createdAt })),
      ...recentEvents.map(e => ({ type: "EVENT_CREATED", text: `New event created: ${e.title}`, date: e.createdAt })),
      ...recentBookings.map(b => ({ type: "BOOKING_MADE", text: `${b.user?.name || 'User'} booked ${b.event?.title || 'an event'}`, date: b.createdAt }))
    ].sort((a, b) => b.date - a.date).slice(0, 10);

    res.json({
      totalUsers,
      totalOrganizers,
      totalEvents,
      totalBookings,
      pendingOrganizers,
      pendingEvents,
      activeEvents,
      totalRevenue,
      dau,
      recentActivity
    });
  } catch (error) {
    res.status(500).json({ message: "Error fetching stats" });
  }
};

// @desc    Get all users (Admin only)
export const getAllUsers = async (req, res) => {
  try {
    const { search, role } = req.query;
    
    let query = {};
    if (role) {
      query.role = role;
    }
    
    if (search) {
      query.$or = [
        { name: { $regex: search, $options: "i" } },
        { email: { $regex: search, $options: "i" } }
      ];
    }

    const users = await User.find(query).select("-password").lean();

    // Add counts for bookings, wishlist, and organizer metrics
    const usersWithCounts = await Promise.all(users.map(async (user) => {
      const bookingCount = await Booking.countDocuments({ user: user._id });
      const wishlistCount = user.wishlist ? user.wishlist.length : 0;
      
      let eventCount = 0;
      let totalRevenue = 0;

      if (user.role === "organizer") {
        eventCount = await Event.countDocuments({ organizer: user._id });
        
        // Calculate total revenue for this organizer's events
        const organizerEvents = await Event.find({ organizer: user._id }).select("_id");
        const eventIds = organizerEvents.map(e => e._id);
        
        const revenueData = await Booking.aggregate([
          { $match: { event: { $in: eventIds }, paymentStatus: "PAID" } },
          { $group: { _id: null, total: { $sum: "$totalAmount" } } }
        ]);
        
        totalRevenue = revenueData.length > 0 ? revenueData[0].total : 0;
      }

      return { ...user, bookingCount, wishlistCount, eventCount, totalRevenue };
    }));

    res.json(usersWithCounts);
  } catch (error) {
    res.status(500).json({ message: "Error fetching users" });
  }
};

// @desc    Change user role (Admin only)
export const changeUserRole = async (req, res) => {
  try {
    const { role } = req.body;
    if (!["user", "organizer", "admin"].includes(role)) {
      return res.status(400).json({ message: "Invalid role" });
    }

    const user = await User.findById(req.params.id);
    if (!user) return res.status(404).json({ message: "User not found" });

    user.role = role;
    await user.save();

    res.json({ message: `User role updated to ${role}`, role: user.role });
  } catch (error) {
    res.status(500).json({ message: "Error updating user role" });
  }
};

// @desc    Get all pending organizer requests
export const getOrganizerRequests = async (req, res) => {
  try {
    const requests = await User.find({ organizerRequest: "PENDING" }).select("-password");
    res.json(requests);
  } catch (error) {
    res.status(500).json({ message: "Error fetching organizer requests" });
  }
};

// @desc    Approve an organizer request
export const approveOrganizer = async (req, res) => {
  try {
    const user = await User.findById(req.params.id);
    if (!user) return res.status(404).json({ message: "User not found" });

    user.role = "organizer";
    user.organizerRequest = "APPROVED";
    
    // Track history
    if (!user.statusHistory) user.statusHistory = [];
    user.statusHistory.push({
      status: "APPROVED",
      comment: "Admin approved the organizer request"
    });

    await user.save();

    // Send professional approval email
    const emailHtml = `
      <div style="font-family: Arial, sans-serif; max-width: 600px; margin: 0 auto; padding: 20px; border: 1px solid #e0e0e0; border-radius: 10px;">
        <h2 style="color: #00e5ff; text-align: center; background: #0a0e27; padding: 15px; border-radius: 8px;">Eventify</h2>
        <h3>Congratulations, ${user.name}! 🎉</h3>
        <p>Your request to become an Organizer has been <strong>approved</strong> by the admin team.</p>
        <p>You can now log in to your Organizer Dashboard to start creating, managing, and tracking your events.</p>
        <a href="${process.env.CLIENT_URL}/organizer/dashboard" style="display: block; width: 200px; margin: 20px auto; padding: 12px; font-weight: bold; font-size: 16px; text-align: center; text-decoration: none; color: #000; background-color: #00e5ff; border-radius: 8px;">Go to Dashboard</a>
        <p style="color: #777; font-size: 12px; margin-top: 30px;">Best regards,<br>The Eventify Team</p>
      </div>
    `;
    
    import("../utils/sendEmail.js").then(module => {
      module.default(user.email, "Your Organizer Account is Approved!", emailHtml).catch(console.error);
    });

    res.json({ message: "User approved as organizer" });
  } catch (error) {
    res.status(500).json({ message: "Approval failed" });
  }
};

// @desc    Reject an organizer request
export const rejectOrganizer = async (req, res) => {
  try {
    const { reason } = req.body;
    const user = await User.findById(req.params.id);
    if (!user) return res.status(404).json({ message: "User not found" });

    user.organizerRequest = "NONE"; // Revert to NONE so they can try again if they fix issues
    user.organizerMetadata.rejectionReason = reason;
    
    // Track history
    if (!user.statusHistory) user.statusHistory = [];
    user.statusHistory.push({
      status: "REJECTED",
      comment: reason || "No reason provided"
    });

    await user.save();

    // Send rejection email
    const emailHtml = `
      <div style="font-family: Arial, sans-serif; max-width: 600px; margin: 0 auto; padding: 20px; border: 1px solid #e0e0e0; border-radius: 10px;">
        <h2 style="color: #ff4081; text-align: center; background: #0a0e27; padding: 15px; border-radius: 8px;">Eventify</h2>
        <h3>Update on your Organizer Request</h3>
        <p>Hi ${user.name},</p>
        <p>Thank you for your interest in joining Eventify as an organizer. After reviewing your application, we are unable to approve your request at this time.</p>
        <p><strong>Reason for decision:</strong> ${reason || "Documentation incomplete or invalid."}</p>
          <p>You can update your profile or business details and submit a new request if you believe the issues have been addressed.</p>
        <p style="color: #777; font-size: 12px; margin-top: 30px;">Best regards,<br>The Eventify Admin Team</p>
      </div>
    `;

    import("../utils/sendEmail.js").then(module => {
      module.default(user.email, "Organizer Request Status Update", emailHtml).catch(console.error);
    });

    res.json({ message: "Organizer request rejected" });
  } catch (error) {
    res.status(500).json({ message: "Rejection failed" });
  }
};

// @desc    Get all events with search, filter and metrics (Admin only)
export const getAllEventsAdmin = async (req, res) => {
  try {
    const { search, status, featured } = req.query;
    
    let query = {};
    if (search) {
      query.title = { $regex: search, $options: "i" };
    }
    if (status) {
      query.status = status;
    }
    if (featured === "true") {
      query.isFeatured = true;
    }

    const events = await Event.find(query)
      .populate("organizer", "name email")
      .sort({ createdAt: -1 })
      .lean();

    // Fetch metrics for each event
    const enhancedEvents = await Promise.all(events.map(async (event) => {
      const bookings = await Booking.find({ event: event._id }).select("totalAmount");
      const ticketSales = bookings.length;
      const totalRevenue = bookings.reduce((acc, b) => acc + b.totalAmount, 0);
      
      return {
        ...event,
        ticketSales,
        totalRevenue
      };
    }));

    res.json(enhancedEvents);
  } catch (error) {
    res.status(500).json({ message: "Error fetching events" });
  }
};

// @desc    Approve a pending event
export const approveEvent = async (req, res) => {
  try {
    const event = await Event.findById(req.params.id);
    if (!event) return res.status(404).json({ message: "Event not found" });

    event.status = "ACTIVE";
    await event.save();
    res.json({ message: "Event approved successfully", status: event.status });
  } catch (error) {
    res.status(500).json({ message: "Approval failed" });
  }
};

// @desc    Toggle featured status of an event
export const toggleFeaturedEvent = async (req, res) => {
  try {
    const event = await Event.findById(req.params.id);
    if (!event) return res.status(404).json({ message: "Event not found" });

    event.isFeatured = !event.isFeatured;
    await event.save();
    res.json({ message: `Event ${event.isFeatured ? 'featured' : 'unfeatured'} successfully`, isFeatured: event.isFeatured });
  } catch (error) {
    res.status(500).json({ message: "Toggle featured failed" });
  }
};

// @desc    Flag an event for review
export const flagEvent = async (req, res) => {
  try {
    const { reason } = req.body;
    const event = await Event.findById(req.params.id);
    if (!event) return res.status(404).json({ message: "Event not found" });

    event.isFlagged = true;
    event.flagReason = reason;
    await event.save();
    res.json({ message: "Event flagged for review", isFlagged: true });
  } catch (error) {
    res.status(500).json({ message: "Flagging failed" });
  }
};

// @desc    Get all bookings with advanced filters (Admin only)
export const getAllBookingsAdmin = async (req, res) => {
  try {
    const { userId, eventId, startDate, endDate, status } = req.query;
    
    let query = {};
    if (userId) query.user = userId;
    if (eventId) query.event = eventId;
    if (status) query.paymentStatus = status;
    
    if (startDate || endDate) {
      query.createdAt = {};
      if (startDate) query.createdAt.$gte = new Date(startDate);
      if (endDate) query.createdAt.$lte = new Date(endDate);
    }

    const bookings = await Booking.find(query)
      .populate("user", "name email")
      .populate("event", "title date price")
      .populate("ticketType", "name price")
      .sort({ createdAt: -1 });

    res.json(bookings);
  } catch (error) {
    res.status(500).json({ message: "Error fetching all bookings" });
  }
};

// @desc    Refund a booking
export const refundBooking = async (req, res) => {
  try {
    const booking = await Booking.findById(req.params.id);
    if (!booking) return res.status(404).json({ message: "Booking not found" });

    booking.paymentStatus = "REFUNDED";
    booking.status = "CANCELLED";
    await booking.save();

    res.json({ message: "Booking refunded successfully", booking });
  } catch (error) {
    res.status(500).json({ message: "Refund failed" });
  }
};

// @desc    Export bookings to CSV
export const exportBookingsCSV = async (req, res) => {
  try {
    const bookings = await Booking.find()
      .populate("user", "name email")
      .populate("event", "title date")
      .populate("ticketType", "name price")
      .sort({ createdAt: -1 });

    let csv = "Booking ID,User,Email,Event,Date,Ticket,Quantity,Amount,Status,Payment Status\n";
    
    bookings.forEach(b => {
      csv += `${b._id},${b.user?.name},${b.user?.email},${b.event?.title},${new Date(b.event?.date).toLocaleDateString()},${b.ticketType?.name},${b.quantity},${b.totalAmount},${b.status},${b.paymentStatus}\n`;
    });

    res.setHeader("Content-Type", "text/csv");
    res.setHeader("Content-Disposition", "attachment; filename=bookings_export.csv");
    res.status(200).send(csv);
  } catch (error) {
    res.status(500).json({ message: "Export failed" });
  }
};

// @desc    Get bookings for a specific event (Admin only)
export const getBookingsByEvent = async (req, res) => {
  try {
    const { eventId } = req.params;
    const bookings = await Booking.find({ event: eventId })
      .populate("user", "name email")
      .populate("ticketType", "name price");
    
    res.json(bookings);
  } catch (error) {
    res.status(500).json({ message: "Error fetching event bookings" });
  }
};

// @desc    Verify a single booking (Admin manual check)
// @route   GET /api/admin/bookings/verify/:id
export const verifyBooking = async (req, res) => {
  try {
    const booking = await Booking.findById(req.params.id)
      .populate("user", "name email")
      .populate("event", "title date location");

    if (!booking) {
      return res.status(404).json({ message: "Booking not found or invalid" });
    }

    res.json({
      success: true,
      message: "Booking is valid",
      booking
    });
  } catch (error) {
    res.status(500).json({ message: "Verification failed" });
  }
};

// @desc    Delete a user (Admin only)
export const deleteUser = async (req, res) => {
  try {
    const user = await User.findById(req.params.id);
    if (!user) return res.status(404).json({ message: "User not found" });
    
    await user.deleteOne();
    res.json({ message: "User removed" });
  } catch (error) {
    res.status(500).json({ message: "Error deleting user" });
  }
};

// --- MODERATION TOOLS ---

// @desc    Toggle event status (Disable/Enable)
export const toggleEventStatus = async (req, res) => {
  try {
    const event = await Event.findById(req.params.id);
    if (!event) return res.status(404).json({ message: "Event not found" });

    event.status = event.status === "ACTIVE" ? "DISABLED" : "ACTIVE";
    await event.save();

    res.json({ message: `Event ${event.status.toLowerCase()} successfully`, status: event.status });
  } catch (error) {
    res.status(500).json({ message: "Error toggling event status" });
  }
};

// @desc    Delete event permanently
export const deleteEvent = async (req, res) => {
  try {
    const event = await Event.findById(req.params.id);
    if (!event) return res.status(404).json({ message: "Event not found" });

    // Hard delete bookings as well?
    await Booking.deleteMany({ event: req.params.id });
    await event.deleteOne();

    res.json({ message: "Event and associated bookings removed permanently" });
  } catch (error) {
    res.status(500).json({ message: "Error deleting event" });
  }
};

// @desc    Toggle user ban
export const toggleUserBan = async (req, res) => {
  try {
    const user = await User.findById(req.params.id);
    if (!user) return res.status(404).json({ message: "User not found" });

    if (user.role === "admin") {
      return res.status(403).json({ message: "Cannot ban an admin" });
    }

    user.isBanned = !user.isBanned;
    await user.save();

    res.json({ message: `User ${user.isBanned ? "banned" : "unbanned"} successfully`, isBanned: user.isBanned });
  } catch (error) {
    res.status(500).json({ message: "Error toggling user ban" });
  }
};

// @desc    Warn organizer (organizers only)
export const warnOrganizer = async (req, res) => {
  try {
    const { reason } = req.body;
    const user = await User.findById(req.params.id);
    if (!user) return res.status(404).json({ message: "User not found" });
    if (user.role !== "organizer") return res.status(400).json({ message: "Warnings can only be issued to organizers" });

    user.warningCount = (user.warningCount || 0) + 1;
    if (!user.warnings) user.warnings = [];
    user.warnings.push({ reason: reason || "Violation of platform terms of service." });
    await user.save();

    const emailHtml = `
      <div style="font-family: Arial, sans-serif; max-width: 600px; margin: 0 auto; padding: 20px; border: 1px solid #ffab40; border-radius: 10px;">
        <h2 style="color: #ffab40; text-align: center; background: #0a0e27; padding: 15px; border-radius: 8px;">Eventify Moderation</h2>
        <h3>Official Warning</h3>
        <p>Hi ${user.name},</p>
        <p>This is an official warning regarding your activities on Eventify.</p>
        <p><strong>Reason:</strong> ${reason || "Violation of platform terms of service."}</p>
        <p>Please review our community guidelines to ensure future compliance. Multiple warnings may lead to account suspension or a permanent ban.</p>
        <p style="color: #777; font-size: 12px; margin-top: 30px;">Best regards,<br>The Eventify Security Team</p>
      </div>
    `;

    import("../utils/sendEmail.js").then(module => {
      module.default(user.email, "Official Warning - Eventify Moderation", emailHtml).catch(console.error);
    });

    res.json({ message: "Warning sent and recorded", warningCount: user.warningCount });
  } catch (error) {
    res.status(500).json({ message: "Error sending warning" });
  }
};