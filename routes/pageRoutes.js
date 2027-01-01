const express = require("express");
const router = express.Router();
const { listPages, getPage, savePage, uploadImage } = require("../controllers/contentController");
const { requireAdmin } = require("../middleware/auth");
const upload = require("../middleware/upload");

router.get("/", requireAdmin, listPages);
router.put("/image", requireAdmin, upload.single("image"), uploadImage);
router.get("/:page", requireAdmin, getPage);
router.put("/:page", requireAdmin, savePage);

module.exports = router;
