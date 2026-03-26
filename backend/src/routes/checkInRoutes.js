import express from "express";
import { checkIn } from "../controllers/checkInController.js";
import { protect } from "../middlewares/authMiddleware.js";
import { allowRoles } from "../middlewares/roleMiddleware.js";

const router = express.Router();
router.post("/:id", protect, allowRoles("organizer"), checkIn);

export default router;
