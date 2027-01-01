const jwt = require("jsonwebtoken");
const { Admin } = require("../models");

// مسار الـ API => اسم القسم
const SECTIONS = {
  products: "products",
  categories: "categories",
  articles: "articles",
  projects: "projects",
  services: "services",
  "hero-slides": "hero",
  settings: "settings",
  "site-codes": "seo",
  pages: "pages",
};
const ACTIONS = { GET: "view", POST: "add", PUT: "edit", PATCH: "edit", DELETE: "delete" };

function parsePermissions(value) {
  try {
    return JSON.parse(value) || {};
  } catch {
    return {};
  }
}

// بيقرا المستخدم من قاعدة البيانات في كل طلب، فالإيقاف أو تغيير الصلاحية بيتنفذ فوراً
async function loadUser(req, res, next) {
  try {
    const token = (req.headers.authorization || "").replace(/^Bearer /, "");
    const { id } = jwt.verify(token, process.env.JWT_SECRET);
    const user = await Admin.findByPk(id);
    if (!user || user.isActive === false) throw new Error("inactive");
    req.admin = user;
    next();
  } catch {
    res.status(401).json({ message: "انتهت الجلسة، سجّل الدخول تاني" });
  }
}

function requireAdmin(req, res, next) {
  loadUser(req, res, () => {
    if (req.admin.role === "owner") return next();
    const section = SECTIONS[req.originalUrl.split("?")[0].split("/")[2].toLowerCase()];
    const allowed = parsePermissions(req.admin.permissions)[section] || [];
    if (allowed.includes(ACTIONS[req.method])) return next();
    res.status(403).json({ message: "ليس عندك صلاحية للعملية دي" });
  });
}

function requireOwner(req, res, next) {
  loadUser(req, res, () => {
    if (req.admin.role === "owner") return next();
    res.status(403).json({ message: "إدارة المستخدمين للمدير بس" });
  });
}

module.exports = { requireAdmin, requireOwner, loadUser, parsePermissions, SECTIONS };
