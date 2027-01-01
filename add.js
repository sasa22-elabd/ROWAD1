const fs = require("fs");
let h = fs.readFileSync("index.html", "utf8");
fs.writeFileSync("index-backup.html", h);

const feat = [
  ["ruler-combined", "معاينة وقياس", "نقيس المكان بدقة قبل التصنيع."],
  ["swatchbook", "اعتماد الخامات", "تختار الخامة المناسبة قبل التنفيذ."],
  ["screwdriver-wrench", "تصنيع على المقاس", "كل قطعة تتجهز حسب مشروعك."],
  ["helmet-safety", "تركيب وتنفيذ", "فريقنا يتابع الشغل حتى التسليم."],
  ["award", "خبرة +45 سنة", "في الحدادة والأعمال المعدنية."]
].map(([i, t, p]) => `<article><i class="fa-solid fa-${i}"></i><h3>${t}</h3><p>${p}</p></article>`).join("\n");

const top = `<section class="feat" dir="rtl">
<style>
.feat,.spot,.seo{width:min(1180px,92%);margin:0 auto;font-family:"zain",Tahoma,sans-serif;color:var(--ink)}
.feat{padding:64px 0 40px;text-align:center}
.feat h2{font-size:clamp(30px,3.4vw,42px);margin:0 0 28px}
.feat-row{display:grid;grid-template-columns:repeat(5,1fr);gap:12px;text-align:right}
.feat article{background:var(--card);border:1px solid var(--line);border-radius:14px;padding:18px}
.feat i{font-size:24px;color:var(--accent)}
.feat h3{font-size:18px;margin:20px 0 8px}
.feat p{font-size:14px;color:var(--muted)}
.feat article:last-child{background:#0C1838;color:#fff}
.feat article:last-child :is(i,p){color:#C5D2F2}
.spot{display:grid;grid-template-columns:1.2fr 1fr;gap:32px;align-items:center;padding:40px;margin-bottom:64px;border-radius:22px;background:#1B2C57;color:#fff}
.spot h2{color:#fff}
.spot img{width:100%;height:320px;object-fit:contain}
.spot-dots{display:flex;gap:10px;margin-top:40px}
.spot-dots button{width:12px;height:12px;border:0;border-radius:50%;background:#62709a;cursor:pointer}
.spot-dots button[aria-current="true"]{background:#fff}
.seo{max-width:900px;padding:64px 0;line-height:2}
@media(max-width:950px){.feat-row{grid-template-columns:1fr 1fr}}
@media(max-width:700px){.feat-row,.spot{grid-template-columns:1fr}.spot{padding:24px}}
</style>
<h2>مزايا رواد الظل</h2>
<div class="feat-row">${feat}</div>
</section>
<section class="spot" dir="rtl" id="spot" style="display:none">
<div><h2 id="spotName"></h2><p id="spotText"></p><div class="spot-dots" id="spotDots"></div></div>
<img id="spotImg" alt="">
</section>
<script>
(async () => {
  const data = await (await fetch("/api/products")).json();
  const list = (Array.isArray(data) ? data : data.products || data.data || []).slice(0, 7);
  if (!list.length) return;
  const el = (id) => document.getElementById(id);
  const show = (i) => {
    const p = list[i];
    el("spotName").textContent = p.name || p.title || "";
    el("spotText").textContent = p.description || "";
    el("spotImg").src = p.image || p.imageUrl || p.image_url || "";
    [...el("spotDots").children].forEach((d, n) => d.setAttribute("aria-current", n === i));
  };
  list.forEach((p, i) => {
    const b = document.createElement("button");
    b.type = "button";
    b.setAttribute("aria-label", p.name || p.title || "منتج");
    b.onclick = () => show(i);
    el("spotDots").appendChild(b);
  });
  el("spot").style.display = "";
  show(0);
})();
</script>
`;

const services = [
  ["shamasy", "مظلات وشماسي", "للجراجات والحدائق والأسطح والمحلات، بمقاس يناسب المكان."],
  ["sawatir", "سواتر", "للأسوار والبلكونات والأسطح، للخصوصية والحماية من الهواء."],
  ["kretal", "كريتال وفورجيه", "أبواب وبوابات وشبابيك ودرابزين تناسب واجهة المبنى."],
  ["manshaat", "هياكل ومنشآت معدنية", "أسقف حديدية ومخازن ومنشآت تجارية وصناعية."],
  ["athath", "أثاث معدني", "قطع داخلية وخارجية حسب المقاس المطلوب."]
].map(([f, t, p]) => `<h3><a href="${f}.html">${t}</a></h3><p>${p}</p>`).join("\n");

const seo = `<section class="seo" dir="rtl">
<h2>مظلات وسواتر وأعمال حدادة على مقاس مكانك</h2>
<p>رواد الظل تعمل في الحدادة والأعمال المعدنية منذ أكثر من 45 عامًا. نعاين المكان ونأخذ المقاسات، ثم نتفق على الخامة وعرض السعر، وبعدها نصنّع ونركّب.</p>
${services}
<h2>أسئلة قبل ما تطلب</h2>
<h3>سعر المظلة بيتحسب إزاي؟</h3>
<p>حسب المساحة ونوع الخامة وشكل الهيكل وصعوبة التركيب.</p>
<h3>أجهّز إيه قبل ما أكلمكم؟</h3>
<p>صور للمكان، ومقاسات تقريبية، وعنوانك.</p>
</section>
`;

if (!h.includes('class="feat"')) h = h.replace('<section class="rw-about-area"', () => top + '<section class="rw-about-area"');
if (!h.includes('class="seo"')) h = h.replace('<footer class="rz-footer"', () => seo + '<footer class="rz-footer"');
h = h.replace(/<title>.*?<\/title>/, "<title>مظلات وسواتر وأعمال حدادة في مصر | رواد الظل</title>");
if (!h.includes('name="description"')) h = h.replace("</title>", '</title>\n<meta name="description" content="رواد الظل لتصنيع وتركيب المظلات والسواتر والكريتال والفورجيه والهياكل المعدنية في مصر.">');

fs.writeFileSync("index.html", h);
console.log("تم");