// يحوّل المقاسات المكتوبة في وصف المنتج لمقاسات العميل يختار منها
//   node sizes-from-description.js          معاينة بس
//   node sizes-from-description.js --apply  حفظ
const NUM = String.raw`(\d[\d,٬]*(?:\.\d+)?)\s*(?:ج\.?\s?م\.?|جنيه)?\.?`;
const ONE = new RegExp(`^${NUM}$`);
const PAIR = new RegExp(`^(.+?)\\s+${NUM}$`);
const toNum = (v) => Number(v.replace(/[,٬]/g, ""));

function parseLine(line, ctx) {
  const colon = line.match(/^(.*\d.*?)\s*:\s*(.+)$/);
  const size = colon ? colon[1].trim() : "";
  const rest = (colon ? colon[2] : line).trim();
  const join = (label) => [size, label].filter(Boolean).join(" - ");

  if (colon && ONE.test(rest)) return [{ name: size, price: toNum(rest.match(ONE)[1]) }];
  // "75,000 / 80,000" : الأنواع من العنوان أو من السطر اللي قبله
  const parts = rest.split("/").map((s) => s.trim());
  if (colon && parts.length > 1 && parts.every((s) => ONE.test(s))) {
    if (parts.length !== ctx.labels.length) return null;
    return parts.map((s, i) => ({ name: join(ctx.labels[i]), price: toNum(s.match(ONE)[1]) }));
  }
  // "كلارو 11,250، PVC 12,350"
  const pairs = rest.split("،").map((s) => s.trim().match(PAIR));
  if (pairs.every((m) => m && !/\d/.test(m[1]) && toNum(m[2]) >= 500)) {
    ctx.labels = pairs.map((m) => m[1]);
    return pairs.map((m) => ({ name: join(m[1]), price: toNum(m[2]) }));
  }
  return null;
}

function parseDescription(text) {
  const separator = text.includes("|") ? " | " : "\n";
  const lines = text.split(/\r?\n|\|/).map((s) => s.trim()).filter(Boolean);
  const start = lines.findIndex((l) => l.startsWith("تبدأ من"));
  if (start < 0) return null;
  const header = lines[start].match(/\((.+\/.+)\)/);
  const ctx = { labels: header ? header[1].split("/").map((s) => s.trim()) : [] };
  const sizes = [];
  let end = start + 1;
  for (; end < lines.length; end++) {
    const found = parseLine(lines[end], ctx);
    if (!found) break;
    sizes.push(...found);
  }
  const leftover = lines[end] || "";
  const unclear = /\d\s*[×xX]\s*\d.*:.*\d/.test(leftover);
  const names = new Set(sizes.map((s) => s.name));
  if (!sizes.length || unclear || names.size !== sizes.length || sizes.some((s) => !(s.price > 0))) return null;
  return { sizes, description: [...lines.slice(0, start), ...lines.slice(end)].join(separator) };
}

async function main() {
  require("dotenv").config();
  const fs = require("fs");
  const { sequelize, Product } = require("./models");
  if (!Product.rawAttributes.sizes) return console.log("❌ ركّب rowad-update.zip الأول");

  const apply = process.argv.includes("--apply");
  const query = sequelize.getQueryInterface();
  if (!(await query.describeTable("products")).sizes) {
    await query.addColumn("products", "sizes", { type: require("sequelize").DataTypes.TEXT, allowNull: true });
  }
  if (apply && sequelize.getDialect() === "sqlite") {
    fs.copyFileSync(sequelize.options.storage, sequelize.options.storage.replace(/\.sqlite$/, `-before-sizes-${Date.now()}.sqlite`));
  }

  let done = 0;
  const manual = [];
  for (const product of await Product.findAll({ order: [["id", "ASC"]] })) {
    if (product.sizes.length) continue;
    const text = product.description || "";
    const result = parseDescription(text);
    if (!result) {
      if (text.includes("تبدأ من")) manual.push(`${product.id} - ${product.title}`);
      continue;
    }
    console.log(`\n${product.id} - ${product.title}`);
    result.sizes.forEach((s) => console.log(`    ${s.name}  =  ${s.price}`));
    done++;
    if (apply) {
      product.sizes = result.sizes;
      product.description = result.description;
      product.price = Math.min(...result.sizes.map((s) => s.price));
      product.oldPrice = null;
      await product.save();
    }
  }
  console.log(`\n${apply ? "✅ اتحفظ" : "معاينة"}: ${done} منتج`);
  if (manual.length) console.log("محتاجين تضيف مقاساتهم بإيدك من لوحة التحكم:\n" + manual.join("\n"));
  await sequelize.close();
}

module.exports = { parseDescription };
if (require.main === module) main();
