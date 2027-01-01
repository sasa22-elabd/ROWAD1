import fs from "node:fs";
const root = new URL("../", import.meta.url);
function patch(file, marker, anchor, code) {
  const path = new URL(file, root);
  const text = fs.readFileSync(path, "utf8");
  if (text.includes(marker)) return console.log("متعدل قبل كده:", file);
  if (!text.includes(anchor)) throw new Error(`مش لاقي مكان التعديل في ${file}`);
  fs.copyFileSync(path, new URL(file + ".before-gallery.bak", root));
  fs.writeFileSync(path, text.replace(anchor, () => code + "\n" + anchor));
  console.log("اتعدل:", file);
}
patch("models/index.js", "ProductImage", "module.exports = {", `const ProductImage = sequelize.define("ProductImage", {
  productId: { type: DataTypes.INTEGER, allowNull: false },
  image: { type: DataTypes.STRING, allowNull: false },
  source: { type: DataTypes.STRING },
}, { tableName: "product_images" });
sequelize.models.ProductImage = ProductImage;
`);
patch("routes/productRoutes.js", "/:id/images", "module.exports = router", `const { ProductImage } = require("../models").sequelize.models;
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
`);
patch("product-details.html", "gallery.js", '<script src="settings-loader.js"></script>', '<script src="gallery.js"></script>');
fs.copyFileSync(new URL("gallery.js", import.meta.url), new URL("gallery.js", root));
console.log("تمام. اقفل السيرفر وشغله تاني.");
