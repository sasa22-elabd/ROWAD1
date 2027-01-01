const { requireAdmin } = require("../middleware/auth");
const express = require("express");
const router = express.Router();
const upload = require("../middleware/upload"); // نفس الملف اللي بيستخدمه المنتجات
const settingsController = require("../controllers/settingController"); // من غير s

router.get("/", settingsController.getSettings);
router.put("/", requireAdmin, upload.single("logo"), settingsController.updateSettings);

module.exports = router;
