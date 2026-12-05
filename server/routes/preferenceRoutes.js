
import express from "express";

import protect from "../middleware/authMiddleware.js";

import {
  getPreferences,
  updatePreferences,
} from "../controllers/preferenceController.js";

const router = express.Router();

router.get("/", protect, getPreferences);
router.patch("/", protect, updatePreferences);

export default router;
