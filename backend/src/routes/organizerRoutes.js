import express from "express";
import { requestOrganizer } from "../controllers/organizerController.js";
import { protect } from "../middlewares/authMiddleware.js";

const router = express.Router();

router.post("/request", protect, requestOrganizer);

export default router;
