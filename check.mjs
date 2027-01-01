import fs from "node:fs";
const SITE = (process.env.SITE || "http://localhost:4000").replace(/\/$/, "");
const expected = JSON.parse(fs.readFileSync(new URL("gallery/gallery.json", import.meta.url), "utf8"));
const url = p => SITE + "/uploads/" + encodeURIComponent(p.split(/[\\/]/).pop());
const get = async path => (await fetch(SITE + "/api" + path)).json();
const { products } = await get("/products?limit=1000");
let problems = 0;
for (const item of expected) {
  const found = products.filter(p => p.title === item.title);
  if (found.length !== 1) { console.log(found.length ? "متكرر:" : "ناقص:", item.title); problems++; continue; }
  const rows = await get(`/products/${found[0].id}/images`);
  const names = new Set(rows.map(r => r.source));
  const missing = item.images.filter(n => !names.has(n)).length;
  let broken = 0;
  for (const image of [found[0].image, ...rows.map(r => r.image)]) {
    if (!(await fetch(url(image), { method: "HEAD" })).ok) broken++;
  }
  if (missing || broken) { console.log(item.title, "| صور ناقصة:", missing, "| صور مش بتفتح:", broken); problems++; }
}
console.log(`اتفحص ${expected.length} منتج. عدد المشاكل: ${problems}`);
