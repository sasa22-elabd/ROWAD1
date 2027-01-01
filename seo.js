const fs = require("fs");
const path = require("path");
const bcrypt = require("bcryptjs");
const { DataTypes } = require("sequelize");
const { sequelize, Admin } = require("./models");

const { requireAdmin } = require("./middleware/auth");

const { renderPage } = require("./controllers/contentController");

const SiteCode = sequelize.define("SiteCode", {
  gsc: { type: DataTypes.STRING, defaultValue: "" },
  pinterest: { type: DataTypes.STRING, defaultValue: "" },
  ga: { type: DataTypes.STRING, defaultValue: "" },
  gtm: { type: DataTypes.STRING, defaultValue: "" },
});

const fields = {
  gsc: { name: "Search Console", tag: /google-site-verification["'][^>]*content=["']([\w-]{10,100})["']/i, id: /^[\w-]{10,100}$/ },
  pinterest: { name: "Pinterest", tag: /p:domain_verify["'][^>]*content=["']([\w-]{10,100})["']/i, id: /^[\w-]{10,100}$/ },
  ga: { name: "Google Analytics", tag: /\b(G-[A-Z0-9]{6,20})\b/i, id: /^G-[A-Z0-9]{6,20}$/i },
  gtm: { name: "Tag Manager", tag: /\b(GTM-[A-Z0-9]{4,20})\b/i, id: /^GTM-[A-Z0-9]{4,20}$/i },
};

function clean(key, value) {
  const text = String(value || "").trim();
  if (!text) return "";
  const found = text.match(fields[key].tag);
  if (found) return found[1];
  return fields[key].id.test(text) ? text : null;
}

function inject(html, codes) {
  let head = "";
  let body = "";
  if (codes.gsc) head += `<meta name="google-site-verification" content="${codes.gsc}">\n`;
  if (codes.pinterest) head += `<meta name="p:domain_verify" content="${codes.pinterest}">\n`;
  if (codes.gtm) {
    head += `<script>(function(w,d,s,l,i){w[l]=w[l]||[];w[l].push({'gtm.start':new Date().getTime(),event:'gtm.js'});var f=d.getElementsByTagName(s)[0],j=d.createElement(s);j.async=true;j.src='https://www.googletagmanager.com/gtm.js?id='+i;f.parentNode.insertBefore(j,f);})(window,document,'script','dataLayer','${codes.gtm}');</script>\n`;
    body += `<noscript><iframe src="https://www.googletagmanager.com/ns.html?id=${codes.gtm}" height="0" width="0" style="display:none;visibility:hidden"></iframe></noscript>\n`;
  }
  if (codes.ga) {
    head += `<script async src="https://www.googletagmanager.com/gtag/js?id=${codes.ga}"></script>\n<script>window.dataLayer=window.dataLayer||[];function gtag(){dataLayer.push(arguments);}gtag('js',new Date());gtag('config','${codes.ga}');</script>\n`;
  }
  return html
    .replace(/<\/head>/i, () => head + "</head>")
    .replace(/<body[^>]*>/i, (tag) => tag + "\n" + body);
}

const roots = [path.join(__dirname, "public"), __dirname];
const aliases = { "/": "index.html", "/store": "store.html", "/cart": "cart.html" };

function findPage(url) {
  const name = aliases[url] || url.slice(1);
  if (!/^[\w-]+\.html$/i.test(name) || /^admin\.html$/i.test(name)) return null;
  return roots.map((root) => path.join(root, name)).find((file) => fs.existsSync(file)) || null;
}

const attempts = new Map();

async function isAdmin(req) {
  const now = Date.now();
  const record = attempts.get(req.ip);
  if (record && record.count >= 5 && now - record.time < 15 * 60 * 1000) return "locked";
  const { email, password } = req.body || {};
  const admin = email && password ? await Admin.findOne({ where: { email: String(email) } }) : null;
  if (admin && (await bcrypt.compare(String(password), admin.password))) {
    attempts.delete(req.ip);
    return "ok";
  }
  const recent = record && now - record.time < 15 * 60 * 1000;
  attempts.set(req.ip, { count: recent ? record.count + 1 : 1, time: now });
  return "no";
}

module.exports = (app) => {
  app.get("/api/site-codes", async (req, res, next) => {
    try {
      const row = await SiteCode.findByPk(1);
      res.json(Object.fromEntries(Object.keys(fields).map((key) => [key, row ? row[key] : ""])));
    } catch (err) {
      next(err);
    }
  });

  app.put("/api/site-codes", requireAdmin, async (req, res, next) => {
    try {
      const auth = await isAdmin(req);
      if (auth === "locked") return res.status(429).json({ message: "محاولات كتير، جرّب بعد ربع ساعة" });
      if (auth !== "ok") return res.status(401).json({ message: "الإيميل أو كلمة المرور غلط" });
      const data = {};
      for (const key of Object.keys(fields)) {
        data[key] = clean(key, req.body[key]);
        if (data[key] === null) return res.status(400).json({ message: `كود ${fields[key].name} مش مظبوط` });
      }
      await SiteCode.upsert({ id: 1, ...data });
      res.json(data);
    } catch (err) {
      next(err);
    }
  });

  const siteUrl = (req) => (process.env.SITE_URL || `${req.protocol}://${req.get("host")}`).replace(/\/$/, "");

  app.get("/robots.txt", (req, res, next) => {
    if (roots.some((root) => fs.existsSync(path.join(root, "robots.txt")))) return next();
    res.type("text/plain").send(`User-agent: *\nDisallow: /admin\nDisallow: /api/auth\nSitemap: ${siteUrl(req)}/sitemap.xml\n`);
  });

  app.get("/sitemap.xml", (req, res, next) => {
    if (roots.some((root) => fs.existsSync(path.join(root, "sitemap.xml")))) return next();
    const pages = new Set(
      roots
        .filter((root) => fs.existsSync(root))
        .flatMap((root) => fs.readdirSync(root))
        .filter((name) => /^[\w-]+\.html$/i.test(name) && !/^(admin|cart|index)\.html$/i.test(name))
    );
    const urls = ["", ...pages].map((page) => `<url><loc>${siteUrl(req)}/${page}</loc></url>`).join("");
    res.type("application/xml").send(`<?xml version="1.0" encoding="UTF-8"?><urlset xmlns="http://www.sitemaps.org/schemas/sitemap/0.9">${urls}</urlset>`);
  });

  app.use(async (req, res, next) => {
    if (req.method !== "GET") return next();
    const file = findPage(req.path);
    if (!file) return next();
    try {
      const source = await fs.promises.readFile(file, "utf8");
      const html = await renderPage(path.basename(file), source).catch((err) => {
        console.error(err);
        return source;
      });
      const row = await SiteCode.findByPk(1).catch(() => null);
      res.set("Cache-Control", "no-cache").type("html").send(row ? inject(html, row) : html);
    } catch (err) {
      next(err);
    }
  });
};