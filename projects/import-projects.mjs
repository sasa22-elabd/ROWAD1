import fs from "node:fs";
const dir = new URL(".", import.meta.url);
const items = JSON.parse(fs.readFileSync(new URL("projects.json", dir), "utf8"));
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
const existing = new Set((await api("/projects")).map(p => p.title));
for (const p of items) {
  if (existing.has(p.title)) { console.log("موجود:", p.title); continue; }
  const form = new FormData();
  for (const k of ["title", "tag", "order"]) form.append(k, String(p[k]));
  form.append("image", new Blob([fs.readFileSync(new URL("images/" + p.image, dir))], { type: "image/webp" }), p.image);
  await api("/projects", { method: "POST", headers: auth, body: form });
  console.log("اترفع:", p.title);
}
