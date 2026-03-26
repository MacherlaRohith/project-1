import express from "express";
import {
  getDashboardStats,
  approveOrganizer,
  rejectOrganizer,
  getAllUsers,
  getAllEventsAdmin,
  getAllBookingsAdmin,
  getBookingsByEvent,
  verifyBooking,
  deleteUser,
  toggleEventStatus,
  deleteEvent,
  toggleUserBan,
  warnOrganizer,
  changeUserRole,
  getOrganizerRequests,
  approveEvent,
  toggleFeaturedEvent,
  flagEvent,
  refundBooking,
  exportBookingsCSV
} from "../controllers/adminController.js";

import { protect } from "../middlewares/authMiddleware.js";
import { allowRoles } from "../middlewares/roleMiddleware.js";

const router = express.Router();

// ADMIN PROTECTION
router.use(protect, allowRoles("admin"));

// DASHBOARD
router.get("/dashboard", getDashboardStats);

// ORGANIZER APPROVAL
router.put("/approve/:id", approveOrganizer);
router.put("/reject/:id", rejectOrganizer);

// MANAGEMENT ROUTES
router.get("/users", getAllUsers);
router.get("/organizers/requests", getOrganizerRequests);
router.delete("/users/:id", deleteUser); // 👈 ADD THIS LINE
router.get("/events", getAllEventsAdmin);
router.get("/bookings", getAllBookingsAdmin);
router.get("/bookings/export", exportBookingsCSV);
router.put("/bookings/refund/:id", refundBooking);
router.get("/bookings/event/:eventId", getBookingsByEvent);

// MODERATION
router.put("/events/toggle/:id", toggleEventStatus);
router.put("/events/approve/:id", approveEvent);
router.put("/events/featured/:id", toggleFeaturedEvent);
router.put("/events/flag/:id", flagEvent);
router.delete("/events/:id", deleteEvent);
router.put("/users/ban/:id", toggleUserBan);
router.post("/users/warn/:id", warnOrganizer);
router.put("/users/role/:id", changeUserRole);

// Match the controller req.params.id
router.put("/bookings/verify/:id", verifyBooking); 

export default router;