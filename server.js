
require("dotenv").config();

const express = require("express");
const cors = require("cors");
const path = require("path");
const bcrypt = require("bcryptjs");

const { sequelize, Admin } = require("./models");

const authRoutes = require("./routes/authRoutes");
const categoryRoutes = require("./routes/categoryRoutes");
const productRoutes = require("./routes/productRoutes");
const articleRoutes = require("./routes/articleRoutes");
const projectRoutes = require("./routes/projectRoutes");
const serviceRoutes = require("./routes/serviceRoutes");
const heroSlideRoutes = require("./routes/heroSlideRoutes");
const settingsRoutes = require("./routes/settingRoutes");
const pageRoutes = require("./routes/pageRoutes");
const userRoutes = require("./routes/userRoutes");

const { prepareUsers } = require("./controllers/userController");

// Initialize Express
const app = express();

// Middleware
app.use(cors());
app.use(express.json({ limit: "2mb" }));
app.use(express.urlencoded({ extended: true }));

// SEO
require("./seo")(app);

// SEO
require("./seo")(app);

// Uploads
// لو الرابط جاي فيه مسار ويندوز كامل، حوّله لاسم الملف بس
app.use("/uploads", (req, res, next) => {
  const requested = decodeURIComponent(req.path);
  if (!/[a-z]:/i.test(requested)) return next();

  const fileName = requested.split(/[\\/]/).pop();
  res.redirect("/uploads/" + encodeURIComponent(fileName));
});

app.use(
  "/uploads",
  express.static(path.join(__dirname, "uploads"))
);

// Website pages

// Website pages
app.get("/", (req, res) => {
  res.sendFile(path.join(__dirname, "index.html"));
});

app.get("/index.html", (req, res) => {
  res.sendFile(path.join(__dirname, "index.html"));
});

app.get("/admin", (req, res) => {
  res.sendFile(path.join(__dirname, "admin.html"));
});

app.get("/store", (req, res) => {
  res.sendFile(path.join(__dirname, "store.html"));
});

app.get("/cart", (req, res) => {
  res.sendFile(path.join(__dirname, "cart.html"));
});

// Block sensitive files
app.use((req, res, next) => {
  const p = path.posix.normalize(decodeURIComponent(req.path));

  const blocked =
    /^\/(models|routes|controllers|config|middlewares?|node_modules)(\/|$)|^\/(server\.js|fix-admin\.js|seo\.js|package(-lock)?\.json)$|\.(sqlite3?|db|sql|log|bak|zip)$|^\/backup-js(\/|$)/i;

  return blocked.test(p) ? res.sendStatus(404) : next();
});

// Static files
app.use(express.static(path.join(__dirname, "public")));
app.use(express.static(__dirname));

// API Routes
app.use("/api/auth", authRoutes);
app.use("/api/categories", categoryRoutes);
app.use("/api/products", productRoutes);
app.use("/api/articles", articleRoutes);
app.use("/api/projects", projectRoutes);
app.use("/api/services", serviceRoutes);
app.use("/api/hero-slides", heroSlideRoutes);
app.use("/api/settings", settingsRoutes);
app.use("/api/users", userRoutes);
app.use("/api/pages", pageRoutes);

// Error handler
app.use((err, req, res, next) => {
  console.error(err);

  if (res.headersSent) {
    return next(err);
  }

  res.status(err.status || 500).json({
    message:
      "تعذر الحفظ: " + (err.message || "خطأ في السيرفر"),
  });
});

// Create admin if not exists
async function ensureAdminExists() {
  const email = process.env.ADMIN_EMAIL;
  const password = process.env.ADMIN_PASSWORD;

  if (!email || !password) {
    console.log(
      "ℹ️ ADMIN_EMAIL أو ADMIN_PASSWORD غير موجودين في Environment، تم تخطي إنشاء الأدمن التلقائي"
    );
    return;
  }

  try {
    const existing = await Admin.findOne({
      where: { email },
    });

    if (existing) {
      console.log("ℹ️ حساب الأدمن موجود بالفعل:", email);
      return;
    }

    const hashedPassword = await bcrypt.hash(password, 10);

    await Admin.create({
      email,
      password: hashedPassword,
      role: "owner",
    });

    console.log("✅ تم إنشاء حساب الأدمن تلقائياً:", email);
  } catch (err) {
    console.error("❌ فشل إنشاء حساب الأدمن التلقائي:");
    console.error(err);
  }
}

// Start server
const PORT = process.env.PORT || 4000;

sequelize
  .sync()
  .then(async () => {
    console.log("✅ Database connected");

    // إضافة عمود المقاسات لقاعدة البيانات القديمة (من غير ما يمسح حاجة)
    const queryInterface = sequelize.getQueryInterface();
    if (!(await queryInterface.describeTable("products")).sizes) {
      await queryInterface.addColumn("products", "sizes", { type: require("sequelize").DataTypes.TEXT, allowNull: true });
    }

    await prepareUsers();
    await ensureAdminExists();

    app.listen(PORT, () => {
      console.log(`✅ Server running on http://localhost:${PORT}`);
      console.log(`🛠️ Admin panel: http://localhost:${PORT}/admin`);
      console.log(`🛍️ Store: http://localhost:${PORT}/store`);
      console.log(`🛒 Cart: http://localhost:${PORT}/cart`);
    });
  })
  .catch((err) => {
    console.error("❌ Failed to connect to database:");
    console.error(err);
  });
