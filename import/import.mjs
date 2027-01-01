// التجربة:  node import.mjs
// الرفع:    SITE=http://localhost:4000 EMAIL=.. PASSWORD=.. node import.mjs --upload
import fs from "node:fs";
const dir = new URL(".", import.meta.url);
const items = JSON.parse(fs.readFileSync(new URL("products.json", dir), "utf8"));
const upload = process.argv.includes("--upload");
const SITE = (process.env.SITE || "http://localhost:4000").replace(/\/$/, "");
const norm = s => s.replace(/[أإآ]/g, "ا").replace(/ة/g, "ه").replace(/ى/g, "ي").replace(/\s+/g, " ").trim();

if (!upload) {
  for (const p of items) console.log(p.category, "|", p.title, "|", p.price);
  console.log(`\n${items.length} منتج. مفيش حاجة اترفعت.`);
  process.exit(0);
}

async function api(path, options = {}) {
  const res = await fetch(SITE + "/api" + path, options);
  const body = await res.json().catch(() => ({}));
  if (!res.ok) throw new Error(`${path}: ${res.status} ${body.message || ""}`);
  return body;
}

const { token } = await api("/auth/login", {
  method: "POST",
  headers: { "Content-Type": "application/json" },
  body: JSON.stringify({ email: process.env.EMAIL, password: process.env.PASSWORD }),
});
const auth = { Authorization: `Bearer ${token}` };
const image = name => new Blob([fs.readFileSync(new URL("images/" + name, dir))], { type: "image/webp" });
function post(path, fields, file) {
  const form = new FormData();
  for (const [k, v] of Object.entries(fields)) form.append(k, String(v));
  form.append("image", image(file), file);
  return api(path, { method: "POST", headers: auth, body: form });
}

const categories = new Map((await api("/categories")).map(c => [norm(c.name), c.id]));
const existing = new Set((await api("/products?limit=1000")).products.map(p => norm(p.title)));

for (const p of items) {
  if (existing.has(norm(p.title))) { console.log("موجود:", p.title); continue; }
  let categoryId = categories.get(norm(p.category));
  if (!categoryId) {
    categoryId = (await post("/categories", { name: p.category }, p.image)).id;
    categories.set(norm(p.category), categoryId);
  }
  await post("/products", { title: p.title, price: p.price, description: p.desc, categoryId }, p.image);
  console.log("اترفع:", p.title);
}
