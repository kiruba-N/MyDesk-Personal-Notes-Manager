const multer = require("multer");

const MAX_FILE_SIZE_BYTES = 5 * 1024 * 1024; // 5 MB

const storage = multer.memoryStorage();

const upload = multer({
  storage,
  limits: {
    fileSize: MAX_FILE_SIZE_BYTES,
  },
  fileFilter: (_req, file, cb) => {
    if (!file.mimetype || !file.mimetype.startsWith("image/")) {
      return cb(new Error("Please select a valid image file."));
    }
    cb(null, true);
  },
});

function handleProfilePictureUpload(req, res, next) {
  upload.single("profilePicture")(req, res, (err) => {
    if (!err) return next();

    if (err instanceof multer.MulterError) {
      if (err.code === "LIMIT_FILE_SIZE") {
        return res.status(400).json({
          message: "Image size should be less than 5 MB.",
        });
      }

      return res.status(400).json({
        message: err.message || "Invalid file upload.",
      });
    }

    return res.status(400).json({
      message: err.message || "Please select a valid image file.",
    });
  });
}

module.exports = { handleProfilePictureUpload };

