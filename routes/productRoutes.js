const express = require("express");
const router = express.Router();

const {
  getProducts,
  getProduct,
  createProduct,
  updateProduct,
  deleteProduct,
} = require("../controllers/productController");

const { requireAdmin } = require("../middleware/auth");
const upload = require("../middleware/upload");

// Public
router.get("/", getProducts);
router.get("/:id", getProduct);

// Admin only
router.post("/", requireAdmin, upload.single("image"), createProduct);
router.put("/:id", requireAdmin, upload.single("image"), updateProduct);
router.delete("/:id", requireAdmin, deleteProduct);

const { ProductImage } = require("../models").sequelize.models;
router.get("/:id/images", async (req, res) => {
  res.json(await ProductImage.findAll({ where: { productId: req.params.id }, order: [["id", "ASC"]] }));
});
router.post("/:id/images", requireAdmin, upload.array("images", 40), async (req, res) => {
  const rows = (req.files || []).map(f => ({ productId: req.params.id, image: "/uploads/" + f.filename, source: f.originalname }));
  res.status(201).json(await ProductImage.bulkCreate(rows));
});
router.delete("/:id/images/:imageId", requireAdmin, async (req, res) => {
  await ProductImage.destroy({ where: { id: req.params.imageId, productId: req.params.id } });
  res.json({ ok: true });
});

module.exports = router;