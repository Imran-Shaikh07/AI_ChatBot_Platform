import express from "express";
import {
  changePassword,
  getProfilePhoto,
  updateProfile,
  uploadProfilePhoto,
} from "../controllers/authController.js";
import protect from "../middleware/authMiddleware.js";
import handleProfilePhotoUpload from "../middleware/profilePhotoUpload.js";

const router = express.Router();

router.use(protect);
router.patch("/", updateProfile);
router.patch("/password", changePassword);
router.get("/photo", getProfilePhoto);
router.post("/photo", handleProfilePhotoUpload, uploadProfilePhoto);

export default router;
