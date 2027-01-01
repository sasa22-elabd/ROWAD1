const fs = require("fs");
const path = require("path");
const crypto = require("crypto");
const parse5 = require("parse5");
const { DataTypes } = require("sequelize");
const { sequelize } = require("../models");

const PageText = sequelize.define("PageText", {
  page: { type: DataTypes.STRING(60), allowNull: false },
  key: { type: DataTypes.STRING(40), allowNull: false },
  value: { type: DataTypes.TEXT, allowNull: false },
}, { tableName: "page_texts", indexes: [{ unique: true, fields: ["page", "key"] }] });

const roots = [path.join(__dirname, "..", "public"), path.join(__dirname, "..")];
const NAMES = {
  "index.html": "الرئيسية", "about.html": "من نحن", "services.html": "خدماتنا",
  "shamasy.html": "أنظمة التظليل", "sawatir.html": "السواتر", "athath.html": "الأثاث المعدني",
  "kretal.html": "الكريتال والفورجيه", "manshaat.html": "المنشآت المعدنية",
  "categories.html": "التصنيفات", "store.html": "المتجر", "cart.html": "سلة المشتريات",
  "articles-list.html": "المقالات", "article.html": "صفحة المقال", "product-details.html": "صفحة المنتج",
};
const SHARED = "_shared"; // الهيدر والفوتر: تعديل واحد يظهر في كل الصفحات

// أماكن بتتملي من أقسام الأدمن التانية (السلايدر، المنتجات، الإعدادات...)
const DYNAMIC_IDS = new Set(["heroSlides", "heroLabel", "heroTitle", "heroDescription", "videoText", "videoThumbnail",
  "currentSlide", "totalSlides", "projectsTrack", "shadowArticlesSlider", "rwProductsGrid", "rwProductsTrack", "rwPagination"]);
const DYNAMIC_CLASSES = ["hero-button", "rz-contact-text"];

function pagePath(name) {
  if (!/^[\w-]+\.html$/i.test(name) || /^admin\.html$/i.test(name)) return null;
  return roots.map((root) => path.join(root, name)).find((file) => fs.existsSync(file)) || null;
}

const attr = (node, name) => node.attrs?.find((a) => a.name === name)?.value;
const clean = (text) => text.replace(/\s+/g, " ").trim();
const textOf = (node) => (node.nodeName === "#text" ? node.value : (node.childNodes || []).map(textOf).join(" "));
const firstHeading = (node) => {
  if (/^h[1-3]$/.test(node.tagName || "")) return clean(textOf(node));
  for (const child of node.childNodes || []) {
    const found = firstHeading(child);
    if (found) return found;
  }
  return "";
};

// بيطلّع كل نص وصورة ورابط في الصفحة ومكانه بالظبط في الملف
function scan(html, page) {
  const fields = [];
  const seen = {};
  const add = (ctx, kind, original, start, end, extra = {}) => {
    const scope = ctx.shared ? SHARED : page;
    const hash = crypto.createHash("sha1").update(kind + "|" + original).digest("hex").slice(0, 24);
    const n = (seen[scope + hash] = (seen[scope + hash] || 0) + 1);
    fields.push({ page: scope, key: `${hash}-${n}`, kind, original, start, end, group: ctx.group, tag: ctx.tag, ...extra });
  };

  const walk = (node, ctx) => {
    const loc = node.sourceCodeLocation;
    if (node.nodeName === "#text") {
      const value = clean(node.value);
      if (loc && /[\p{L}\p{N}]/u.test(value)) {
        const raw = html.slice(loc.startOffset, loc.endOffset);
        add(ctx, "text", value, loc.startOffset, loc.endOffset, { before: raw.match(/^\s*/)[0], after: raw.match(/\s*$/)[0] });
      }
      return;
    }
    const tag = node.tagName;
    if (["script", "style", "svg", "noscript", "template", "select"].includes(tag)) return;
    if (node.attrs) {
      const classes = (attr(node, "class") || "").split(/\s+/);
      if (DYNAMIC_IDS.has(attr(node, "id")) || classes.some((c) => DYNAMIC_CLASSES.includes(c)) || attr(node, "data-settings") !== undefined) return;
      const shared = ctx.shared || (tag === "header" && classes.includes("site-header")) || classes.includes("rz-footer") || attr(node, "id") === "mobileNav";
      let group = shared ? "الهيدر والفوتر (كل الصفحات)" : ctx.group;
      if (!shared && (tag === "section" || tag === "header")) group = firstHeading(node) || group;
      ctx = { shared, group, tag };

      const addAttr = (name, kind) => {
        const where = loc?.attrs?.[name];
        if (where && attr(node, name).trim()) add(ctx, kind, attr(node, name), where.startOffset, where.endOffset, { attr: name });
      };
      if (tag === "img") { addAttr("src", "image"); addAttr("alt", "alt"); }
      if (tag === "video" || tag === "source") addAttr("src", "link");
      if (tag === "a" && !/^(#|javascript:)/i.test(attr(node, "href") || "#")) addAttr("href", "link");
      const background = (attr(node, "style") || "").match(/url\((['"]?)([^'")]+)\1\)/);
      if (background && loc?.attrs?.style) {
        add(ctx, "image", background[2], loc.attrs.style.startOffset, loc.attrs.style.endOffset, { attr: "style", style: attr(node, "style") });
      }
      if (tag === "meta" && attr(node, "name") === "description") addAttr("content", "description");
    }
    for (const child of node.childNodes || []) walk(child, ctx);
  };

  walk(parse5.parse(html, { sourceCodeLocationInfo: true }), { shared: false, group: "عام (عنوان الصفحة ووصف جوجل)", tag: "" });
  return fields;
}

const escape = (text) => String(text).replace(/&/g, "&amp;").replace(/</g, "&lt;").replace(/>/g, "&gt;").replace(/"/g, "&quot;");

async function saved(page) {
  const rows = await PageText.findAll({ where: { page: [page, SHARED] } });
  return new Map(rows.map((r) => [r.page + "/" + r.key, r.value]));
}

// بيتنادى قبل ما الصفحة تتبعت للزائر
async function renderPage(name, html) {
  const values = await saved(name);
  if (!values.size) return html;
  const changes = scan(html, name)
    .filter((f) => values.has(f.page + "/" + f.key))
    .sort((a, b) => b.start - a.start);
  for (const f of changes) {
    const value = values.get(f.page + "/" + f.key);
    let output;
    if (!f.attr) output = f.before + escape(value) + f.after;
    else if (f.attr === "style") output = `style="${escape(f.style.replace(f.original, () => value.replace(/['"()\\]/g, encodeURIComponent)))}"`;
    else output = `${f.attr}="${escape(value)}"`;
    html = html.slice(0, f.start) + output + html.slice(f.end);
  }
  return html;
}

function listPages(req, res) {
  const found = new Set(roots.flatMap((root) => (fs.existsSync(root) ? fs.readdirSync(root) : [])));
  res.json(
    [...found]
      .filter((file) => pagePath(file) && fs.statSync(pagePath(file)).size)
      .map((file) => ({ file, name: NAMES[file] || file }))
  );
}

async function getPage(req, res) {
  const file = pagePath(req.params.page);
  if (!file) return res.status(404).json({ message: "الصفحة غير موجودة" });
  const values = await saved(req.params.page);
  const fields = scan(await fs.promises.readFile(file, "utf8"), req.params.page);
  res.json(fields.map((f) => ({
    scope: f.page, key: f.key, kind: f.kind, tag: f.tag, group: f.group,
    value: values.get(f.page + "/" + f.key) ?? f.original,
  })));
}

async function savePage(req, res) {
  const file = pagePath(req.params.page);
  if (!file) return res.status(404).json({ message: "الصفحة غير موجودة" });
  const fields = scan(await fs.promises.readFile(file, "utf8"), req.params.page);
  const known = new Map(fields.map((f) => [f.page + "/" + f.key, f]));
  const changes = Array.isArray(req.body?.changes) ? req.body.changes : [];

  for (const { scope, key, value } of changes) {
    const field = known.get(scope + "/" + key);
    if (!field) return res.status(409).json({ message: "الصفحة اتغيرت، حدّثها وجرّب تاني" });
    if (["link", "image"].includes(field.kind) && /^\s*(javascript|data|vbscript):/i.test(value)) {
      return res.status(400).json({ message: "الرابط ده غير مسموح" });
    }
  }
  await sequelize.transaction(async (transaction) => {
    for (const { scope, key, value } of changes) {
      const text = String(value);
      await PageText.destroy({ where: { page: scope, key }, transaction });
      if (text !== known.get(scope + "/" + key).original) await PageText.create({ page: scope, key, value: text }, { transaction });
    }
  });
  res.json({ saved: changes.length });
}

function uploadImage(req, res) {
  if (!req.file) return res.status(400).json({ message: "اختار صورة" });
  res.json({ url: req.file.path });
}

module.exports = { renderPage, listPages, getPage, savePage, uploadImage };
