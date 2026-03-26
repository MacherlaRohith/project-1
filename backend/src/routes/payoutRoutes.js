import express from "express";
import { getOrganizerPayouts } from "../controllers/payoutController.js";
import { protect } from "../middlewares/authMiddleware.js";
import { allowRoles } from "../middlewares/roleMiddleware.js";

const router = express.Router();

router.get("/", protect, allowRoles("organizer"), getOrganizerPayouts);

export default router;
