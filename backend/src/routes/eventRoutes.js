import express from "express";
import {
  createEvent,
  getEvents,
  getEventById,
  getTrendingEvents,
  getRecommendedEvents,
  getOrganizerAnalytics,
  getEventAttendees,
  getOrganizerEvents,
  updateEvent
} from "../controllers/eventController.js";

import { protect } from "../middlewares/authMiddleware.js";
import { allowRoles } from "../middlewares/roleMiddleware.js";
import { addReview, getEventReviews } from "../controllers/reviewController.js";

const router = express.Router();

router.post("/", protect, allowRoles("organizer"), createEvent);
router.get("/trending", getTrendingEvents);
router.get("/recommended", protect, getRecommendedEvents);
router.get("/organizer/my", protect, allowRoles("organizer"), getOrganizerEvents);
router.get("/organizer/analytics", protect, allowRoles("organizer"), getOrganizerAnalytics);
router.put("/:id", protect, allowRoles("organizer"), updateEvent);
router.get("/", getEvents);
router.get("/:id", getEventById);

// Review Routes (Nested logically under events)
router.post("/:id/reviews", protect, addReview);
router.get("/:id/reviews", getEventReviews);

// Attendee Routes
router.get("/:id/attendees", protect, allowRoles("organizer"), getEventAttendees);

export default router;
