// الاستخدام: node fix-admin.cjs المسار/admin.js
const fs = require("fs");

const file = process.argv[2] || "admin.js";
let code = fs.readFileSync(file, "utf8");

const newFn = String.raw`function resolveImage(value) {
    if (!value) return "";
    if (/^(https?:|data:|blob:)/i.test(value)) return value;

    // خد اسم الملف بس، سواء المسار فيه \ أو /
    const fileName = String(value).split(/[\\/]/).pop();
    return API_BASE + "/uploads/" + encodeURIComponent(fileName);
  }`;

const pattern = /function resolveImage\([^)]*\)\s*\{[\s\S]*?\r?\n[ \t]*\}/;
if (!pattern.test(code)) {
  console.error("❌ مش لاقي resolveImage في " + file + "، ومتغيرش أي حاجة");
  process.exit(1);
}

// نسخة احتياطية (مش بتتكتب فوق القديمة)
if (!fs.existsSync(file + ".bak")) fs.copyFileSync(file, file + ".bak");

code = code.replace(pattern, () => newFn);
code = code.replace(/loadSettings\(\);\s*\r?\n\s*loadSettings\(\);/, "loadSettings();");

fs.writeFileSync(file, code);
console.log("✅ تم تعديل " + file);