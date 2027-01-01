// شغّله من فولدر المشروع:  node fix-admin.js
const fs = require("fs");

const results = [];
const backups = [];

function patch(file, doneMark, edits) {
  const raw = fs.readFileSync(file, "utf8");
  if (raw.includes(doneMark)) return console.log("متعدل قبل كده: " + file);
  const crlf = raw.includes("\r\n");
  let text = raw.replace(/\r\n/g, "\n");
  for (const [find, replace] of edits) {
    const found = typeof find === "string" ? text.includes(find) : find.test(text);
    if (!found) throw new Error(file + " : مش لاقي " + find);
    text = text.replace(find, () => replace);
  }
  backups.push([file, raw]);
  results.push([file, crlf ? text.replace(/\n/g, "\r\n") : text]);
}

const resets = ["Category", "Product", "Article", "Project", "Service", "HeroSlide"].map((n) => [
  `state.editing${n}Id = id;`,
  `reset${n}Form();\n    state.editing${n}Id = id;` +
    (n === "Article" ? "\n    slugTouchedManually = true;" : ""),
]);

const wrapper = `async function apiRequest(path, options = {}) {
    const buttons = options.method && options.method !== "GET"
      ? document.querySelectorAll('button[type="submit"]') : [];
    buttons.forEach((b) => (b.disabled = true));
    try {
      return await sendRequest(path, options);
    } finally {
      buttons.forEach((b) => (b.disabled = false));
    }
  }

  async function sendRequest(path, options) {`;

patch("admin.js", "function sendRequest", [
  ["async function apiRequest(path, options) {", wrapper],
  ["loadHeroSlides();", "loadHeroSlides();\n    loadSettings();"],
  ["renderCategoriesGrid();", "renderCategoriesGrid();\n      if (state.products.length) renderProductsTable();"],
  ["let slugTouchedManually = false;", ""],
  ["function resetArticleForm() {", "let slugTouchedManually = false;\n\n  function resetArticleForm() {\n    slugTouchedManually = false;"],
  ...resets,
  // منع الحفظ لو الإعدادات ما اتحمّلتش
  [`elSettings.linkedin.value = data.linkedin || "";`,
   `elSettings.linkedin.value = data.linkedin || "";\n    elSettings.form.dataset.loaded = "1";`],
  [`elSettings.error.textContent = "";`,
   `elSettings.error.textContent = "";\n    if (!elSettings.form.dataset.loaded) {\n      elSettings.error.textContent = "الإعدادات لسه ما اتحمّلتش، اعمل تحديث للصفحة";\n      return;\n    }`],
  [`showToast("تم حفظ الإعدادات بنجاح");`,
   `showToast("تم حفظ الإعدادات بنجاح");\n      elSettings.logo.value = "";\n      loadSettings();`],
]);

patch("admin.html", '<!-- hero modal -->', [
  [/^=+ -->[ \t]*$/m, "<!-- hero modal -->"],
]);

const guard = `// منع تحميل ملفات السيرفر
app.use((req, res, next) => {
  const p = path.posix.normalize(decodeURIComponent(req.path));
  const blocked = /^\\/(models|routes|controllers|config|middlewares?|node_modules)(\\/|$)|^\\/(server\\.js|fix-admin\\.js|package(-lock)?\\.json)$|\\.(sqlite3?|db|sql|log|bak)$/i;
  return blocked.test(p) ? res.sendStatus(404) : next();
});

`;
const firstStatic = 'app.use(express.static(path.join(__dirname, "public")));';
patch("server.js", "const blocked =", [[firstStatic, guard + firstStatic]]);

// الكتابة بتحصل بس لو كل التعديلات نجحت
backups.forEach(([f, t]) => fs.writeFileSync(f + ".bak", t));
results.forEach(([f, t]) => fs.writeFileSync(f, t));
console.log("تم ✅  النسخ القديمة محفوظة بامتداد .bak");