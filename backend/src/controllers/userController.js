import User from "../models/User.js";
import Booking from "../models/Booking.js";
import Event from "../models/Event.js";

// @desc    Get user dashboard data (Bookings + Smart Recommendations)
// @route   GET /api/users/home
export const getUserHomeData = async (req, res) => {
  try {
    const userId = req.user._id;

    // 1. Fetch last 3 bookings for display
    const myBookings = await Booking.find({ user: userId })
      .populate("event", "title date location category")
      .sort({ createdAt: -1 })
      .limit(3);

    // 2. Get ALL booked event IDs (to exclude from recommendations)
    const allBooked = await Booking.find({ user: userId }).select("event");
    const bookedEventIds = allBooked.map(b => b.event);

    // 3. SMART RECOMMENDATIONS – derive categories from booking history
    const bookedEvents = await Event.find({ _id: { $in: bookedEventIds } }).select("category");
    const categoryCount = {};
    bookedEvents.forEach(e => {
      if (e.category) {
        categoryCount[e.category] = (categoryCount[e.category] || 0) + 1;
      }
    });

    // Sort categories by frequency (most booked first)
    const topCategories = Object.entries(categoryCount)
      .sort((a, b) => b[1] - a[1])
      .map(([cat]) => cat);

    // 4. Also check user's explicitly set preferences and WISHLIST behavior
    const user = await User.findById(userId).populate("wishlist", "category location").select("preferences wishlist");
    const prefCategories = user?.preferences?.categories || [];
    const prefLocation = user?.preferences?.location;
    
    const wishlistCategories = [];
    const wishlistLocations = [];
    if (user?.wishlist?.length) {
      user.wishlist.forEach(item => {
        if (item.category) wishlistCategories.push(item.category);
        if (item.location) wishlistLocations.push(item.location);
      });
    }

    // Merge: booking-derived + wishlist-derived + explicit preferences (de-duplicated)
    const allCategories = [...new Set([...topCategories, ...prefCategories, ...wishlistCategories])];
    
    // Choose primary location fallback
    const primaryLocation = prefLocation || (wishlistLocations.length > 0 ? wishlistLocations[0] : null);

    let recommendedEvents = [];

    if (allCategories.length > 0 || primaryLocation) {
      const query = {
        _id: { $nin: bookedEventIds },
        date: { $gte: new Date() }, // only future events
      };

      // Build $or conditions
      const orConditions = [];
      if (allCategories.length > 0) {
        orConditions.push({ category: { $in: allCategories } });
      }
      if (primaryLocation) {
        orConditions.push({ location: { $regex: primaryLocation, $options: "i" } });
      }
      if (orConditions.length > 0) {
        query.$or = orConditions;
      }

      recommendedEvents = await Event.find(query)
        .populate("ticketTypes")
        .sort({ date: 1 })
        .limit(6);
    }

    // 5. Fallback: if no category-based recs, show newest upcoming events
    if (recommendedEvents.length < 3) {
      const fallback = await Event.find({
        _id: { $nin: [...bookedEventIds, ...recommendedEvents.map(e => e._id)] },
        date: { $gte: new Date() }
      })
        .populate("ticketTypes")
        .sort({ date: 1 })
        .limit(6 - recommendedEvents.length);

      recommendedEvents = [...recommendedEvents, ...fallback];
    }

    res.json({
      myBookings,
      recommendedEvents,
      topCategories: allCategories.slice(0, 5) // send top 5 for UI display
    });
  } catch (error) {
    res.status(500).json({ message: "Failed to load home data" });
  }
};

// @desc    Toggle item in wishlist (Add/Remove)
// @route   POST /api/users/wishlist/:eventId
export const toggleWishlist = async (req, res) => {
  try {
    const user = await User.findById(req.user._id);
    const { eventId } = req.params;

    if (!user) return res.status(404).json({ message: "User not found" });

    const exists = user.wishlist.includes(eventId);

    if (exists) {
      user.wishlist.pull(eventId);
    } else {
      user.wishlist.push(eventId);
    }

    await user.save();
    res.json(user.wishlist);
  } catch (error) {
    res.status(500).json({ message: "Wishlist update failed" });
  }
};

// @desc    Get all wishlisted events
// @route   GET /api/users/wishlist
export const getWishlist = async (req, res) => {
  try {
    const user = await User.findById(req.user._id)
      .populate("wishlist", "title date location category");

    if (!user) return res.status(404).json({ message: "User not found" });

    res.json(user.wishlist);
  } catch (error) {
    res.status(500).json({ message: "Error fetching wishlist" });
  }
};

// @desc    Apply to become an organizer
// @route   POST /api/users/apply-organizer
export const applyToOrganizer = async (req, res) => {
  try {
    const { businessBio, documentLink } = req.body;
    const user = await User.findById(req.user._id);

    if (!user) return res.status(404).json({ message: "User not found" });

    user.organizerRequest = "PENDING";
    user.organizerMetadata = {
      ...user.organizerMetadata,
      businessBio,
      documentLink
    };

    // Track history
    if (!user.statusHistory) user.statusHistory = [];
    user.statusHistory.push({
      status: "PENDING",
      comment: "User submitted application for organizer role"
    });

    await user.save();
    res.json({ message: "Application submitted successfully", status: "PENDING" });
  } catch (error) {
    res.status(500).json({ message: "Application failed" });
  }
};

// @desc    Get organizer's own warnings
// @route   GET /api/users/my-warnings
export const getMyWarnings = async (req, res) => {
  try {
    const user = await User.findById(req.user._id).select("warnings warningCount");
    if (!user) return res.status(404).json({ message: "User not found" });
    res.json({ warnings: user.warnings || [], warningCount: user.warningCount || 0 });
  } catch (error) {
    res.status(500).json({ message: "Error fetching warnings" });
  }
};
