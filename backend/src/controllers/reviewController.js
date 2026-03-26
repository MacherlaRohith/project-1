import Review from "../models/Review.js";
import Event from "../models/Event.js";

// @desc    Add a review for an event
// @route   POST /api/events/:id/reviews
export const addReview = async (req, res) => {
  try {
    const { rating, comment } = req.body;
    const eventId = req.params.id;
    const userId = req.user._id;

    // Check if event exists
    const event = await Event.findById(eventId);
    if (!event) return res.status(404).json({ message: "Event not found" });

    // Check if user already reviewed
    const existingReview = await Review.findOne({ event: eventId, user: userId });
    if (existingReview) return res.status(400).json({ message: "You have already reviewed this event" });

    // Create the review
    const review = await Review.create({
      event: eventId,
      user: userId,
      rating: Number(rating),
      comment
    });

    // Update aggregate Event ratings
    const allReviews = await Review.find({ event: eventId });
    const numReviews = allReviews.length;
    const avgRating = allReviews.reduce((acc, item) => item.rating + acc, 0) / numReviews;

    event.rating = avgRating;
    event.numReviews = numReviews;
    await event.save();

    res.status(201).json({ message: "Review added successfully", review });
  } catch (error) {
    res.status(500).json({ message: "Failed to add review", error: error.message });
  }
};

// @desc    Get all reviews for an event
// @route   GET /api/events/:id/reviews
export const getEventReviews = async (req, res) => {
  try {
    const reviews = await Review.find({ event: req.params.id })
      .populate("user", "name email")
      .sort({ createdAt: -1 });
    
    res.json(reviews);
  } catch (error) {
    res.status(500).json({ message: "Failed to fetch reviews" });
  }
};
