import express from "express";
import {
  createBooking,
  getMyBookings,
  getUpcomingBookings,
  getBookingHistory,
  downloadTicket,
  cancelBooking
} from "../controllers/bookingController.js";
import { generateTicketPdf } from "../controllers/ticketPdfController.js";

import { protect } from "../middlewares/authMiddleware.js";

const router = express.Router();

router.post("/", protect, createBooking);
router.get("/my", protect, getMyBookings);
router.get("/upcoming", protect, getUpcomingBookings);
router.get("/history", protect, getBookingHistory);
router.get("/ticket/:id", protect, downloadTicket);
router.get("/:id/pdf", protect, generateTicketPdf);
router.put("/:id/cancel", protect, cancelBooking);

export default router;
