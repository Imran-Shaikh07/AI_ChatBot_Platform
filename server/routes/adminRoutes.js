import express from "express";
import protect from "../middleware/authMiddleware.js";
import authorizeRoles from "../middleware/roleMiddleware.js";
import { getAdminAnalytics } from "../controllers/adminAnalyticsController.js";

const router = express.Router();

router.get(
  "/analytics",
  protect,
  authorizeRoles("admin"),
  getAdminAnalytics
);

export default router;
