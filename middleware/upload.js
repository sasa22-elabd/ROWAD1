const multer = require("multer");
const path = require("path");
const fs = require("fs");

const UPLOAD_DIR = path.join(__dirname, "..", "uploads");
fs.mkdirSync(UPLOAD_DIR, { recursive: true });

const storage = multer.diskStorage({
  destination: (req, file, cb) => cb(null, UPLOAD_DIR),
  filename: (req, file, cb) => {
    const ext = path.extname(file.originalname).toLowerCase();
    cb(null, `${Date.now()}-${Math.round(Math.random() * 1e9)}${ext}`);
  },
});

const upload = multer({
  storage,
  limits: { fileSize: 50 * 1024 * 1024 }, // 50MB عشان الفيديو
  fileFilter: (req, file, cb) => {
    const isImage = /^image\/(jpeg|png|webp|gif)$/.test(file.mimetype);
    const isVideo =
      file.fieldname === "videoFile" &&
      /^video\/(mp4|webm|ogg)$/.test(file.mimetype);

    if (isImage || isVideo) return cb(null, true);
    cb(new Error("نوع الملف غير مسموح"));
  },
});

module.exports = upload;
module.exports.upload = upload;
module.exports.UPLOAD_DIR = UPLOAD_DIR;