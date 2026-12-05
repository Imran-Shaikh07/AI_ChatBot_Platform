import multer from "multer";

const upload = multer({
  storage: multer.memoryStorage(),
  limits: {
    fileSize: 2 * 1024 * 1024,
    files: 1,
  },
  fileFilter(req, file, callback) {
    const supportedTypes = ["image/jpeg", "image/png", "image/webp"];

    if (!supportedTypes.includes(file.mimetype)) {
      const error = new Error("Upload a JPEG, PNG, or WebP image");
      error.code = "INVALID_PROFILE_PHOTO_TYPE";
      callback(error);
      return;
    }

    callback(null, true);
  },
});

const handleProfilePhotoUpload = (req, res, next) => {
  upload.single("photo")(req, res, (error) => {
    if (!error) {
      next();
      return;
    }

    if (error instanceof multer.MulterError) {
      const status = error.code === "LIMIT_FILE_SIZE" ? 413 : 400;
      const message =
        error.code === "LIMIT_FILE_SIZE"
          ? "Profile photos must be 2 MB or smaller"
          : "Choose one profile photo to upload";

      res.status(status).json({ success: false, message });
      return;
    }

    if (error.code === "INVALID_PROFILE_PHOTO_TYPE") {
      res.status(400).json({ success: false, message: error.message });
      return;
    }

    next(error);
  });
};

export default handleProfilePhotoUpload;
