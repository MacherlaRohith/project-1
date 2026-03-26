import express from "express";
import { protect } from "../middlewares/authMiddleware.js";
import { getUserHomeData, toggleWishlist, getWishlist, applyToOrganizer, getMyWarnings } from "../controllers/userController.js";

const router = express.Router();

// USER HOME DATA
router.get("/home", protect, getUserHomeData);
router.get("/my-warnings", protect, getMyWarnings);
router.post("/wishlist/:eventId", protect, toggleWishlist);
router.get("/wishlist", protect, getWishlist);
router.post("/apply-organizer", protect, applyToOrganizer);

export default router;
