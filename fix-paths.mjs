import fs from "node:fs";
for (const name of ["productController", "categoryController", "projectController"]) {
  const file = new URL(`controllers/${name}.js`, import.meta.url);
  const text = fs.readFileSync(file, "utf8");
  if (!text.includes("req.file.path")) { console.log("متعدل قبل كده:", name); continue; }
  fs.copyFileSync(file, new URL(`controllers/${name}.js.bak`, import.meta.url));
  fs.writeFileSync(file, text.replaceAll("req.file.path", '("/uploads/" + req.file.filename)'));
  console.log("اتعدل:", name);
}
