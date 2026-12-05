import bcrypt from "bcryptjs";
import jwt from "jsonwebtoken";
import mongoose from "mongoose";
import User from "../models/User.js";

const profilePhotoTypes = ["image/jpeg", "image/png", "image/webp"];
const maxProfilePhotoSize = 2 * 1024 * 1024;
const registrationNamePattern = /^[\p{L}]+(?: +[\p{L}]+)*$/u;
const registrationEmailPattern = /^[^\s@]+@[^\s@]+\.[^\s@]+$/;
const registrationPasswordRequirements = [
  /[A-Z]/,
  /[a-z]/,
  /\d/,
  /[^A-Za-z0-9\s]/,
];

const serializeUser = (user) => ({
  id: user._id,
  name: user.name,
  email: user.email,
  role: user.role,
  hasProfilePicture: Boolean(user.profilePictureId),
  profilePictureUpdatedAt: user.profilePictureUpdatedAt || null,
});

const getProfilePictureBucket = () =>
  new mongoose.mongo.GridFSBucket(mongoose.connection.db, {
    bucketName: "profilePictures",
  });

const detectImageContentType = (buffer) => {
  if (!Buffer.isBuffer(buffer)) {
    return null;
  }

  if (
    buffer.length >= 3 &&
    buffer[0] === 0xff &&
    buffer[1] === 0xd8 &&
    buffer[2] === 0xff
  ) {
    return "image/jpeg";
  }

  if (
    buffer.length >= 8 &&
    buffer.subarray(0, 8).equals(
      Buffer.from([0x89, 0x50, 0x4e, 0x47, 0x0d, 0x0a, 0x1a, 0x0a])
    )
  ) {
    return "image/png";
  }

  if (
    buffer.length >= 12 &&
    buffer.toString("ascii", 0, 4) === "RIFF" &&
    buffer.toString("ascii", 8, 12) === "WEBP"
  ) {
    return "image/webp";
  }

  return null;
};

// Create JWT token
const generateToken = (userId) => {
  return jwt.sign(
    { id: userId },
    process.env.JWT_SECRET,
    { expiresIn: process.env.JWT_EXPIRES_IN || "7d" }
  );
};

// Configure authentication cookie
const setTokenCookie = (res, token) => {
  const isProduction = process.env.NODE_ENV === "production";

  res.cookie("token", token, {
    httpOnly: true,
    secure: isProduction,
    sameSite: isProduction ? "none" : "lax",
    maxAge: 7 * 24 * 60 * 60 * 1000,
  });
};

// REGISTER
export const register = async (req, res) => {
  try {
    const { name, email, password } = req.body;

    if (
      typeof name !== "string" ||
      typeof email !== "string" ||
      typeof password !== "string" ||
      !name.trim() ||
      !email.trim() ||
      !password
    ) {
      return res.status(400).json({
        success: false,
        message: "Please complete all required fields.",
      });
    }

    const normalizedName = name.trim().replace(/ +/g, " ");

    if (normalizedName.length < 2 || normalizedName.length > 50) {
      return res.status(400).json({
        success: false,
        message: "Name must be between 2 and 50 characters.",
      });
    }

    if (!registrationNamePattern.test(normalizedName)) {
      return res.status(400).json({
        success: false,
        message: "Name can contain letters and spaces only.",
      });
    }

    const normalizedEmail = email.trim().toLowerCase();

    if (
      normalizedEmail.length > 100 ||
      !registrationEmailPattern.test(normalizedEmail)
    ) {
      return res.status(400).json({
        success: false,
        message: "Please enter a valid email address.",
      });
    }

    if (
      password.length < 8 ||
      registrationPasswordRequirements.some(
        (requirement) => !requirement.test(password)
      )
    ) {
      return res.status(400).json({
        success: false,
        message:
          "Password must be at least 8 characters and include an uppercase letter, a lowercase letter, a number, and a special character.",
      });
    }

    const existingUser = await User.findOne({
      email: normalizedEmail,
    });

    if (existingUser) {
      return res.status(409).json({
        success: false,
        message: "An account with this email already exists",
      });
    }

    const hashedPassword = await bcrypt.hash(password, 12);

    const user = await User.create({
      name: normalizedName,
      email: normalizedEmail,
      password: hashedPassword,
      // Never accept role from public registration input.
    });

    const token = generateToken(user._id);
    setTokenCookie(res, token);

    return res.status(201).json({
      success: true,
      message: "Registration successful",
      user: serializeUser(user),
    });
  } catch (error) {
    if (error.code === 11000) {
      return res.status(409).json({
        success: false,
        message: "An account with this email already exists",
      });
    }

    console.error("Registration error:", error.message);

    return res.status(500).json({
      success: false,
      message: "Unable to register user",
    });
  }
};

// LOGIN
export const login = async (req, res) => {
  try {
    const { email, password } = req.body;

    if (!email || !password) {
      return res.status(400).json({
        success: false,
        message: "Please provide email and password",
      });
    }

    const user = await User.findOne({
      email: email.trim().toLowerCase(),
    }).select("+password");

    if (!user) {
      return res.status(401).json({
        success: false,
        message: "Invalid email or password",
      });
    }

    if (!user.isActive) {
      return res.status(403).json({
        success: false,
        message: "Your account has been deactivated",
      });
    }

    const isPasswordCorrect = await bcrypt.compare(
      password,
      user.password
    );

    if (!isPasswordCorrect) {
      return res.status(401).json({
        success: false,
        message: "Invalid email or password",
      });
    }

    const token = generateToken(user._id);
    setTokenCookie(res, token);

    return res.status(200).json({
      success: true,
      message: "Login successful",
      user: serializeUser(user),
    });
  } catch (error) {
    console.error("Login error:", error.message);

    return res.status(500).json({
      success: false,
      message: "Unable to log in",
    });
  }
};

// GET LOGGED-IN USER
export const getMe = async (req, res) => {
  return res.status(200).json({
    success: true,
    user: serializeUser(req.user),
  });
};

export const updateProfile = async (req, res) => {
  const name = typeof req.body?.name === "string" ? req.body.name.trim() : "";

  if (name.length < 2 || name.length > 50) {
    return res.status(400).json({
      success: false,
      message: "Name must be between 2 and 50 characters",
    });
  }

  try {
    req.user.name = name;
    await req.user.save();

    return res.status(200).json({
      success: true,
      message: "Profile updated successfully",
      user: serializeUser(req.user),
    });
  } catch (error) {
    console.error("Profile update error:", error.message);

    return res.status(500).json({
      success: false,
      message: "Unable to update profile",
    });
  }
};

export const changePassword = async (req, res) => {
  const { currentPassword, newPassword } = req.body || {};

  if (
    typeof currentPassword !== "string" ||
    typeof newPassword !== "string" ||
    !currentPassword ||
    !newPassword
  ) {
    return res.status(400).json({
      success: false,
      message: "Provide your current password and a new password",
    });
  }

  if (newPassword.length < 8) {
    return res.status(400).json({
      success: false,
      message: "New password must be at least 8 characters",
    });
  }

  if (currentPassword === newPassword) {
    return res.status(400).json({
      success: false,
      message: "New password must be different from your current password",
    });
  }

  try {
    const user = await User.findById(req.user._id).select("+password");

    if (!user) {
      return res.status(404).json({
        success: false,
        message: "User account not found",
      });
    }

    const isCurrentPasswordCorrect = await bcrypt.compare(
      currentPassword,
      user.password
    );

    if (!isCurrentPasswordCorrect) {
      return res.status(400).json({
        success: false,
        message: "Current password is incorrect",
      });
    }

    user.password = await bcrypt.hash(newPassword, 12);
    await user.save();

    return res.status(200).json({
      success: true,
      message: "Password changed successfully",
    });
  } catch (error) {
    console.error("Password change error:", error.message);

    return res.status(500).json({
      success: false,
      message: "Unable to change password",
    });
  }
};

export const uploadProfilePhoto = async (req, res) => {
  if (!req.file) {
    return res.status(400).json({
      success: false,
      message: "Choose a profile photo to upload",
    });
  }

  const contentType = detectImageContentType(req.file.buffer);

  if (!contentType || contentType !== req.file.mimetype) {
    return res.status(400).json({
      success: false,
      message: "Upload a valid JPEG, PNG, or WebP image",
    });
  }

  if (mongoose.connection.readyState !== 1 || !mongoose.connection.db) {
    return res.status(503).json({
      success: false,
      message: "Profile photo storage is temporarily unavailable",
    });
  }

  const bucket = getProfilePictureBucket();
  const previousPictureId = req.user.profilePictureId;

  try {
    const uploadStream = bucket.openUploadStream("profile-photo", {
      metadata: {
        userId: req.user._id.toString(),
        contentType,
      },
    });

    await new Promise((resolve, reject) => {
      uploadStream.once("finish", resolve);
      uploadStream.once("error", reject);
      uploadStream.end(req.file.buffer);
    });

    req.user.profilePictureId = uploadStream.id;
    req.user.profilePictureUpdatedAt = new Date();

    try {
      await req.user.save();
    } catch (error) {
      try {
        await bucket.delete(uploadStream.id);
      } catch (cleanupError) {
        console.error(
          "Unable to remove unreferenced profile photo:",
          cleanupError.message
        );
      }

      throw error;
    }

    if (previousPictureId) {
      try {
        await bucket.delete(previousPictureId);
      } catch (error) {
        console.error("Unable to remove previous profile photo:", error.message);
      }
    }

    return res.status(200).json({
      success: true,
      message: "Profile photo updated successfully",
      user: serializeUser(req.user),
    });
  } catch (error) {
    console.error("Profile photo upload error:", error.message);

    return res.status(500).json({
      success: false,
      message: "Unable to save profile photo",
    });
  }
};

export const getProfilePhoto = async (req, res, next) => {
  if (!req.user.profilePictureId) {
    return res.status(404).json({
      success: false,
      message: "No profile photo has been uploaded",
    });
  }

  if (mongoose.connection.readyState !== 1 || !mongoose.connection.db) {
    return res.status(503).json({
      success: false,
      message: "Profile photo storage is temporarily unavailable",
    });
  }

  const bucket = getProfilePictureBucket();
  const [file] = await bucket
    .find({ _id: req.user.profilePictureId })
    .toArray();

  if (!file) {
    return res.status(404).json({
      success: false,
      message: "Profile photo not found",
    });
  }

  let contentType = file.metadata?.contentType || file.contentType;
  let photoBuffer;

  if (!profilePhotoTypes.includes(contentType)) {
    if (Number.isFinite(file.length) && file.length > maxProfilePhotoSize) {
      return res.status(404).json({
        success: false,
        message: "Profile photo not found",
      });
    }

    const chunks = [];
    const downloadStream = bucket.openDownloadStream(file._id);

    for await (const chunk of downloadStream) {
      chunks.push(chunk);
    }

    photoBuffer = Buffer.concat(chunks);
    contentType = detectImageContentType(photoBuffer);
  }

  if (!profilePhotoTypes.includes(contentType)) {
    return res.status(404).json({
      success: false,
      message: "Profile photo not found",
    });
  }

  res.set({
    "Cache-Control": "private, no-store",
    "Content-Type": contentType,
    "X-Content-Type-Options": "nosniff",
  });

  if (photoBuffer) {
    return res.send(photoBuffer);
  }

  const downloadStream = bucket.openDownloadStream(file._id);
  downloadStream.once("error", (error) => {
    if (res.headersSent) {
      res.destroy(error);
      return;
    }

    next(error);
  });
  downloadStream.pipe(res);
};

// LOGOUT
export const logout = async (req, res) => {
  res.clearCookie("token", {
    httpOnly: true,
    secure: process.env.NODE_ENV === "production",
    sameSite:
      process.env.NODE_ENV === "production" ? "none" : "lax",
  });

  return res.status(200).json({
    success: true,
    message: "Logged out successfully",
  });
};