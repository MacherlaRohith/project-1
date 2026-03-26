import User from "../models/User.js";
import Event from "../models/Event.js"; // 👈 Added to verify event existence

export const getWishlist = async (req, res) => {
  try {
    const user = await User.findById(req.user._id).populate({
      path: "wishlist",
      populate: { path: "ticketTypes" }
    });
    if (!user) return res.status(404).json({ message: "User not found" });
    
    res.json(user.wishlist);
  } catch (error) {
    res.status(500).json({ message: "Error fetching wishlist" });
  }
};

export const addToWishlist = async (req, res) => {
  try {
    const { eventId } = req.body;

    // 1. Verify the event exists so we don't save broken links
    const event = await Event.findById(eventId);
    if (!event) return res.status(404).json({ message: "Event not found" });

    // 2. $addToSet ensures no duplicates even if clicked twice
    await User.findByIdAndUpdate(req.user._id, {
      $addToSet: { wishlist: eventId }
    });

    res.json({ message: "Added to wishlist" });
  } catch (error) {
    res.status(500).json({ message: "Failed to add to wishlist" });
  }
};

export const removeFromWishlist = async (req, res) => {
  try {
    const { eventId } = req.params;

    await User.findByIdAndUpdate(req.user._id, {
      $pull: { wishlist: eventId }
    });

    res.json({ message: "Removed from wishlist" });
  } catch (error) {
    res.status(500).json({ message: "Failed to remove from wishlist" });
  }
};