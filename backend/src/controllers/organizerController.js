import User from "../models/User.js";

export const requestOrganizer = async (req, res) => {
  try {
    const user = await User.findById(req.user._id);

    if (!user) {
      return res.status(404).json({ message: "User not found" });
    }

    // 1. Check if already approved
    if (user.organizerRequest === "APPROVED" || user.role === "organizer") {
      return res.status(400).json({ message: "You are already an organizer" });
    }

    // 2. Check if already pending
    if (user.organizerRequest === "PENDING") {
      return res.status(400).json({ message: "Your request is already being reviewed" });
    }

    // 3. Update status
    const { businessBio, documentLink } = req.body;
    
    user.organizerRequest = "PENDING";
    user.organizerMetadata = {
      businessBio,
      documentLink,
      rejectionReason: "" // Reset on new request
    };

    // Initialize history if it doesn't exist
    if (!user.statusHistory) user.statusHistory = [];
    user.statusHistory.push({
      status: "PENDING",
      comment: "Organizer request submitted"
    });

    await user.save();

    res.json({ 
      success: true,
      message: "Organizer request submitted successfully. Please wait for admin approval." 
    });
    
  } catch (error) {
    res.status(500).json({ message: "Request failed", error: error.message });
  }
};