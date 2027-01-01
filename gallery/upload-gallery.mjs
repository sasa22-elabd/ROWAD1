import fs from "node:fs";
const dir = new URL(".", import.meta.url);
const items = JSON.parse(fs.readFileSync(new URL("gallery.json", dir), "utf8"));
const SITE = (process.env.SITE || "http://localhost:4000").replace(/\/$/, "");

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
const products = (await api("/products?limit=1000")).products;
for (const item of items) {
  const product = products.find(p => p.title === item.title);
  if (!product) { console.log("المنتج مش موجود، ارفع المنتجات الأول:", item.title); continue; }
  const path = `/products/${product.id}/images`;
  const rows = await api(path);
  // يمسح بس الصور اللي السكريبت رفعها وبقت مش تبع المنتج
  for (const r of rows) {
    if (/^\d\d_\d\d\.webp$/.test(r.source || "") && !item.images.includes(r.source)) {
      await api(`${path}/${r.id}`, { method: "DELETE", headers: auth });
      console.log("اتشالت صورة غلط من:", item.title);
    }
  }
  const done = new Set(rows.map(r => r.source));
  const left = item.images.filter(n => !done.has(n));
  for (let i = 0; i < left.length; i += 5) {
    const form = new FormData();
    for (const n of left.slice(i, i + 5)) form.append("images", new Blob([fs.readFileSync(new URL("images/" + n, dir))], { type: "image/webp" }), n);
    await api(path, { method: "POST", headers: auth, body: form });
  }
  console.log(item.title, "+" + left.length);
}
