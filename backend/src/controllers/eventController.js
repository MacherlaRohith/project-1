import Event from "../models/Event.js";
import TicketType from "../models/TicketType.js";
import Booking from "../models/Booking.js";

// @desc    Create a new event
// @route   POST /api/events
export const createEvent = async (req, res) => {
  try {
    const { title, description, date, location, category, ticketTypes, image } = req.body;

    // Strict Validation
    if (!title || !description || !date || !location || !category) {
      return res.status(400).json({ message: "All fields are mandatory" });
    }

    if (!ticketTypes || ticketTypes.length === 0) {
      return res.status(400).json({ message: "At least one ticket type is required" });
    }

    // Ensure all ticket types have names and prices
    for (const t of ticketTypes) {
      if (!t.name || t.price === undefined || t.totalSeats === undefined) {
        return res.status(400).json({ message: "All ticket fields (Name, Price, Capacity) are required" });
      }
    }

    const event = new Event({
      title,
      description,
      date,
      location,
      category,
      image,
      organizer: req.user._id,
    });

    if (ticketTypes?.length) {
      const ticketsWithEventId = ticketTypes.map(t => ({
        ...t,
        price: Number(t.price),
        totalSeats: Number(t.totalSeats),
        event: event._id
      }));
      
      const createdTickets = await TicketType.insertMany(ticketsWithEventId);
      event.ticketTypes = createdTickets.map(t => t._id);
    }

    await event.save();
    res.status(201).json(event);
  } catch (err) {
    res.status(500).json({ message: "Event creation failed", error: err.message });
  }
};

// @desc    Get all events (with optional advanced filters)
// @route   GET /api/events
export const getEvents = async (req, res) => {
  try {
    const { search, category, location, timeframe, isFree, isFeatured, isFlagged } = req.query;
    
    let query = { status: "ACTIVE" };
    if (isFeatured === "true") query.isFeatured = true;
    if (isFlagged === "true") query.isFlagged = true;

    // 1. Search Query (Title or Description)
    if (search) {
      query.$or = [
        { title: { $regex: search, $options: "i" } },
        { description: { $regex: search, $options: "i" } }
      ];
    }

    // 2. Exact Category
    if (category && category !== "All") {
      query.category = category;
    }

    // 3. Location (Regex match)
    if (location && location !== "Anywhere") {
      query.location = { $regex: location, $options: "i" };
    }

    // 4. Timeframe Filtering
    if (timeframe) {
      const now = new Date();
      if (timeframe === "today") {
        query.date = { 
          $gte: new Date(now.setHours(0,0,0,0)), 
          $lt: new Date(now.setHours(23,59,59,999)) 
        };
      } else if (timeframe === "tomorrow") {
        const tomorrow = new Date(now);
        tomorrow.setDate(now.getDate() + 1);
        query.date = { 
          $gte: new Date(tomorrow.setHours(0,0,0,0)), 
          $lt: new Date(tomorrow.setHours(23,59,59,999)) 
        };
      } else if (timeframe === "thisWeek") {
        const endOfWeek = new Date(now);
        endOfWeek.setDate(now.getDate() + (7 - now.getDay()));
        query.date = { 
          $gte: new Date(), 
          $lte: new Date(endOfWeek.setHours(23,59,59,999)) 
        };
      } else if (timeframe === "thisMonth") {
        const endOfMonth = new Date(now.getFullYear(), now.getMonth() + 1, 0);
        query.date = { 
          $gte: new Date(), 
          $lte: new Date(endOfMonth.setHours(23,59,59,999)) 
        };
      }
    }

    let events = await Event.find(query)
      .populate("ticketTypes")
      .populate("organizer", "name email");

    // 5. Post-fetch filter for pricing
    if (isFree === "true") {
      events = events.filter(e => 
        e.ticketTypes && e.ticketTypes.some(t => t.price === 0)
      );
    } else if (isFree === "false") {
      events = events.filter(e => 
        e.ticketTypes && e.ticketTypes.every(t => t.price > 0)
      );
    }

    res.json(events);
  } catch (error) {
    res.status(500).json({ message: "Error fetching events" });
  }
};
// @route   GET /api/events/:id
export const getEventById = async (req, res) => {
  try {
    const event = await Event.findById(req.params.id)
      .populate("ticketTypes")
      .populate("organizer", "name email");

    if (!event) return res.status(404).json({ message: "Event not found" });
    res.json(event);
  } catch (error) {
    res.status(500).json({ message: "Error fetching event details" });
  }
};

// @desc    Update an existing event
// @route   PUT /api/events/:id
export const updateEvent = async (req, res) => {
  try {
    const { title, description, date, location, category, ticketTypes, image } = req.body;
    const event = await Event.findById(req.params.id);

    if (!event) {
      return res.status(404).json({ message: "Event not found" });
    }

    // Authorization: Only organizer or admin
    if (event.organizer.toString() !== req.user._id.toString() && req.user.role !== "admin") {
      return res.status(403).json({ message: "Not authorized to edit this event" });
    }

    // Update basic fields
    event.title = title || event.title;
    event.description = description || event.description;
    event.date = date || event.date;
    event.location = location || event.location;
    event.category = category || event.category;
    event.image = image !== undefined ? image : event.image;

    // Handle ticket updates
    if (ticketTypes) {
      // 1. Delete existing ticket types associated with this event
      await TicketType.deleteMany({ event: event._id });

      // 2. Insert new ones
      const ticketsWithEventId = ticketTypes.map(t => ({
        ...t,
        price: Number(t.price),
        totalSeats: Number(t.totalSeats),
        event: event._id
      }));
      
      const createdTickets = await TicketType.insertMany(ticketsWithEventId);
      event.ticketTypes = createdTickets.map(t => t._id);
    }

    await event.save();
    res.json(event);
  } catch (error) {
    console.error("Update Event Error:", error);
    res.status(500).json({ message: "Event update failed", error: error.message });
  }
};

// @desc    Get Trending Events
// @route   GET /api/events/trending
export const getTrendingEvents = async (req, res) => {
  try {
    const events = await Event.find({ status: "ACTIVE" })
      .sort({ popularityScore: -1, views: -1 })
      .limit(6);

    res.json(events);
  } catch (error) {
    res.status(500).json({ message: "Error fetching trending events" });
  }
};

// @desc    Get Recommended Events
// @route   GET /api/events/recommended
export const getRecommendedEvents = async (req, res) => {
  try {
    const preferences = req.user?.preferences;
    const userId = req.user?._id;
    const { isFeatured } = req.query;
    
    let query = {};
    if (isFeatured === "true") query.isFeatured = true;
    const orConditions = [];
    const allCategories = new Set();
    const allLocations = new Set();
    
    // 1. Add Explicit Preferences
    if (preferences) {
      if (preferences.categories?.length) {
        preferences.categories.forEach(c => allCategories.add(c));
      }
      if (preferences.location) {
        allLocations.add(preferences.location);
      }
    }
    
    // 2. Add Wishlist Derived Interests
    if (userId) {
       const user = await import("../models/User.js").then(m => m.default).findById(userId).populate("wishlist", "category location");
       if (user?.wishlist?.length) {
         user.wishlist.forEach(event => {
           if (event.category) allCategories.add(event.category);
           if (event.location) allLocations.add(event.location);
         });
       }
       
       // 3. Add Booking History Derived Interests
       const Booking = await import("../models/Booking.js").then(m => m.default);
       const Event = await import("../models/Event.js").then(m => m.default);
       
       const allBooked = await Booking.find({ user: userId }).select("event");
       const bookedEventIds = allBooked.map(b => b.event);
       if (bookedEventIds.length > 0) {
         const bookedEvents = await Event.find({ _id: { $in: bookedEventIds } }).select("category location");
         bookedEvents.forEach(event => {
            if (event.category) allCategories.add(event.category);
            // Optionally add locations from booking history if desired
            // if (event.location) allLocations.add(event.location);
         });
         
         // Exclude booked events from recommendations
         query._id = { $nin: bookedEventIds };
       }
    }

    if (allCategories.size > 0) {
      orConditions.push({ category: { $in: Array.from(allCategories) } });
    }
    if (allLocations.size > 0) {
       // Search for any of the derived locations
      orConditions.push({ location: { $in: Array.from(allLocations) } });
    }

    if (orConditions.length > 0) {
      query.$or = orConditions;
    }
    
    // Only fetch upcoming and ACTIVE events
    query.date = { $gte: new Date() };
    query.status = "ACTIVE";

    const EventModel = await import("../models/Event.js").then(m => m.default);
    let events = await EventModel.find(query).limit(6).populate("ticketTypes");

    // Fallback if no specific matches found or too few
    if (events.length < 3) {
      const fallbackQuery = { status: "ACTIVE", date: { $gte: new Date() } };
      if (query._id) fallbackQuery._id = query._id; // Still exclude booked
      
      const excludeIds = events.map(e => e._id);
      if (excludeIds.length > 0) {
        if (fallbackQuery._id) {
           fallbackQuery._id.$nin.push(...excludeIds);
        } else {
           fallbackQuery._id = { $nin: excludeIds };
        }
      }
      
      const fallback = await EventModel.find(fallbackQuery).sort({ popularityScore: -1 }).limit(6 - events.length).populate("ticketTypes");
      events = [...events, ...fallback];
    }

    res.json(events);
  } catch (error) {
    console.error("Recommendations Error:", error);
    res.status(500).json({ message: "Error fetching recommendations" });
  }
};

// @desc    Get detailed analytics for organizer
// @route   GET /api/events/organizer/analytics
export const getOrganizerAnalytics = async (req, res) => {
  try {
    const organizerId = req.user._id;

    // 1. Get all events by this organizer
    const myEvents = await Event.find({ organizer: organizerId });
    const eventIds = myEvents.map(e => e._id);

    if (eventIds.length === 0) {
      return res.json({
        totalRevenue: 0,
        ticketsSold: 0,
        conversionRate: 0,
        topEvent: null,
        salesOverTime: []
      });
    }

    // 2. Aggregate Bookings for these events
    const bookings = await Booking.find({ 
      event: { $in: eventIds },
      paymentStatus: "PAID"
    }).sort({ createdAt: 1 });

    const totalRevenue = bookings.reduce((sum, b) => sum + b.totalAmount, 0);
    const ticketsSold = bookings.reduce((sum, b) => sum + b.quantity, 0);
    
    const totalViews = myEvents.reduce((sum, e) => sum + (e.views || 0), 0);
    const conversionRate = totalViews > 0 ? ((bookings.length / totalViews) * 100).toFixed(2) : 0;

    // 3. Per-Event Stats Calculation
    const User = await import("../models/User.js").then(m => m.default);
    
    const perEventStats = await Promise.all(myEvents.map(async (event) => {
      const eventBookings = bookings.filter(b => b.event.toString() === event._id.toString());
      const eventRevenue = eventBookings.reduce((sum, b) => sum + b.totalAmount, 0);
      const eventScans = eventBookings.filter(b => b.status === "ATTENDED").length;
      
      // Count how many users have this event in their wishlist
      const wishlistCount = await User.countDocuments({ wishlist: event._id });

      return {
        _id: event._id,
        title: event.title,
        views: event.views || 0,
        wishlists: wishlistCount,
        bookings: eventBookings.length,
        revenue: eventRevenue,
        scans: eventScans,
        conversion: event.views > 0 ? ((eventBookings.length / event.views) * 100).toFixed(1) : 0
      };
    }));

    // 4. Sales Over Time (Chart Data) - Grouped by Date
    const salesMap = {};
    bookings.forEach(b => {
      const date = b.createdAt.toISOString().split("T")[0];
      salesMap[date] = (salesMap[date] || 0) + b.totalAmount;
    });
    const salesOverTime = Object.keys(salesMap).map(date => ({
      date,
      revenue: salesMap[date]
    }));

    // 4. Top Performing Event
    const eventPerformance = {};
    bookings.forEach(b => {
      eventPerformance[b.event] = (eventPerformance[b.event] || 0) + b.totalAmount;
    });

    let topEventId = null;
    let maxRev = -1;
    Object.keys(eventPerformance).forEach(id => {
      if (eventPerformance[id] > maxRev) {
        maxRev = eventPerformance[id];
        topEventId = id;
      }
    });

    const topEvent = myEvents.find(e => e._id.toString() === topEventId);

    res.json({
      stats: {
        totalRevenue,
        totalTickets: ticketsSold,
        avgPrice: ticketsSold > 0 ? totalRevenue / ticketsSold : 0,
      },
      chartData: salesOverTime,
      totalViews,
      perEventStats,
      topEvent: topEvent ? { title: topEvent.title, revenue: maxRev } : null,
    });

  } catch (error) {
    console.error("Analytics Error:", error);
    res.status(500).json({ message: "Error fetching analytics" });
  }
};

// @desc    Get events for the logged in organizer
// @route   GET /api/events/organizer/my
export const getOrganizerEvents = async (req, res) => {
  try {
    const events = await Event.find({ organizer: req.user._id })
      .populate("ticketTypes")
      .sort({ createdAt: -1 });

    // Include basic transaction-like data for the dashboard
    const Booking = await import("../models/Booking.js").then(m => m.default);
    const eventsWithStats = await Promise.all(events.map(async (event) => {
      const bookings = await Booking.find({ event: event._id, paymentStatus: "PAID" });
      return {
        ...event.toObject(),
        transactions: bookings
      };
    }));

    res.json(eventsWithStats);
  } catch (error) {
    res.status(500).json({ message: "Error fetching your events" });
  }
};

// @desc    Get all attendees for a specific event
// @route   GET /api/events/:id/attendees
export const getEventAttendees = async (req, res) => {
  try {
    const event = await Event.findById(req.params.id);

    if (!event) {
      return res.status(404).json({ message: "Event not found" });
    }

    // Authorization check: Only the organizer can view attendees
    if (event.organizer.toString() !== req.user._id.toString() && req.user.role !== "admin") {
      return res.status(403).json({ message: "Not authorized to view attendees for this event" });
    }

    const attendees = await Booking.find({ 
      event: req.params.id,
      paymentStatus: "PAID"
    })
      .populate("user", "name email")
      .populate("ticketType", "name price")
      .sort({ createdAt: -1 });

    res.json(attendees);
  } catch (error) {
    console.error("Fetch Attendees Error:", error);
    res.status(500).json({ message: "Error fetching attendee list" });
  }
};
