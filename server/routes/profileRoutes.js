
import express from "express";
import { authenticate } from "../middleware/authMiddleware.js";
import { updateMyProfile } from "../controllers/profileController.js";

const router = express.Router();

// All profile routes require authentication
router.use(authenticate);

// Update authenticated user's profile
router.put("/me", updateMyProfile);

export default router;
