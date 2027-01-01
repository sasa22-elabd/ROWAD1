#!/usr/bin/env python3
# -*- coding: utf-8 -*-
"""
سيو موقع رواد الظل.   التشغيل:   python seo.py مسار_فولدر_الموقع
بيعمل: عنوان ووصف وcanonical لكل صفحة، صفحة مقالات + 3 مقالات، روابط داخلية، sitemap.xml و robots.txt
بياخد نسخة احتياطية قبل أي تعديل، وتشغيله أكتر من مرة مبيكررش حاجة.
"""
import sys, re, json, shutil, html
from pathlib import Path
from datetime import date

DOMAIN = "https://roadalzill.com"   # <-- اتأكد إن ده الدومين الحقيقي

# لكل صفحة موضوع واحد، علشان مفيش صفحتين بتنافس بعض. None = سيب العنوان والوصف الموجودين
PAGES = {
 "index.html": ("رواد الظل | حدادة وأعمال معدنية في مصر",
                "رواد الظل للحدادة والأعمال المعدنية في القاهرة: خبرة أكثر من 45 عامًا، من المعاينة والقياس حتى التصنيع والتركيب."),
 "about.html": None,
 "services.html": None,
 "categories.html": ("أقسام المنتجات المعدنية | رواد الظل",
                "تصفّح أقسام منتجات رواد الظل: أنظمة التظليل والسواتر والأثاث المعدني والمنشآت وأعمال الكريتال والفورجيه."),
 "store.html": ("المتجر: منتجات معدنية للبيع | رواد الظل",
                "منتجات معدنية من تصنيع رواد الظل. شوف الصور والتفاصيل واطلب اللي يناسبك."),
 "shamasy.html": ("تركيب مظلات وشماسي في مصر | رواد الظل",
                "مظلات سيارات وشماسي وبرجولات على مقاس المكان، مع المعاينة والتصنيع والتركيب."),
 "kretal.html": ("أعمال كريتال وفورجيه وبوابات حديد | رواد الظل",
                "بوابات وشبابيك وقواطيع كريتال ودرابزين فورجيه بتصميم على مقاس واجهتك."),
}
NOINDEX = ["cart.html"]

# المقالات: كل مقال بيجاوب على سؤال مختلف وبيودّي لصفحة الخدمة
ARTICLES = [
 {"file": "article-kretal-vs-forge.html",
  "title": "الفرق بين الكريتال والفورجيه: تختار إيه لواجهتك؟",
  "desc": "مقارنة عملية بين الكريتال والفورجيه في الشكل والاستخدام والصيانة، وأسئلة تسألها قبل التنفيذ.",
  "link": ("kretal.html", "شوف أعمال الكريتال والفورجيه"),
  "body": """<p>الاتنين حديد، بس كل واحد له شكل واستخدام. الاختيار الصح بيبدأ من طراز المبنى والمكان اللي هيتركب فيه.</p>
<h2>الكريتال</h2><p>قطاعات حديد رفيعة بخطوط مستقيمة، وغالبًا معاها زجاج. بيدّي إضاءة كتير وشكل هادي، وعلشان كده مناسب للشبابيك والقواطيع الداخلية وأبواب البلكونات والواجهات المودرن.</p>
<h2>الفورجيه</h2><p>حديد مشغول بانحناءات وزخارف. بيظهر أكتر في البوابات ودرابزين السلالم وحمايات الشبابيك، ومناسب للطابع الكلاسيك.</p>
<h2>تختار على أساس إيه؟</h2><ul><li><b>الهدف:</b> لو محتاج نور ورؤية فالكريتال أنسب، ولو محتاج حماية وزينة ففكّر في الفورجيه.</li><li><b>التنضيف:</b> الزخارف الكتير بتجمّع تراب ومحتاجة وقت أطول في التنضيف والدهان.</li><li><b>مكان التركيب:</b> الشغل المكشوف للمطر والرطوبة محتاج تجهيز سطح ودهان مناسب.</li></ul>
<h2>قبل ما تطلب</h2><p>ابعت صورة الواجهة والمقاس التقريبي، واطلب إن نوع القطاع وسُمكه يتكتبوا في عرض السعر.</p>"""},
 {"file": "article-choose-car-shade.html",
  "title": "إزاي تختار مظلة سيارة: المقاس والتغطية والتثبيت",
  "desc": "اللي لازم تحدده قبل تركيب مظلة سيارة: المساحة، نوع التغطية، أماكن الأعمدة والتثبيت.",
  "link": ("shamasy.html", "شوف المظلات والشماسي"),
  "body": """<p>المظلة الكويسة هي اللي تظلّل العربية وقت الشمس من غير ما تعطّل دخولها وخروجها.</p>
<h2>ابدأ من المكان</h2><p>حدد عدد العربيات وحجمها، واتجاه الشمس، وارتفاع أي عربية عالية، ومكان فتح الأبواب والبوابة.</p>
<h2>نوع التغطية</h2><ul><li><b>قماش مثقّب (شبك تظليل):</b> بيعدّي الهوا ويقلل الشمس، بس مش بيمنع المطر.</li><li><b>قماش مغطّى بطبقة PVC:</b> بيمنع المطر، ومحتاج ميل كويس علشان المية متتجمعش.</li><li><b>ألواح معدنية أو بولي كربونيت:</b> تغطية صلبة، ومحتاجة هيكل وتثبيت مناسبين لوزنها وللهوا.</li></ul>
<h2>الأعمدة والتثبيت</h2><p>مكان الأعمدة بيفرق في سهولة الركن. وعلى الأسطح والأماكن المفتوحة لازم القواعد تتحسب على قوة الهوا.</p>
<h2>قبل ما تطلب</h2><p>صوّر المكان من أكتر من زاوية وابعت المقاس التقريبي، والمقاس النهائي بيتاخد في المعاينة.</p>"""},
 {"file": "article-protect-steel-rust.html",
  "title": "حماية الحديد من الصدأ: التجهيز والدهان والصيانة",
  "desc": "ليه الحديد بيصدي، وإزاي التجهيز والبرايمر والدهان والصيانة الدورية بيطوّلوا عمر البوابة أو المظلة.",
  "link": ("services.html", "شوف خدمات رواد الظل"),
  "body": """<p>الصدأ بيحصل لما الحديد يتعرض للمية والأكسجين، وبيسرع مع الرطوبة والملح، زي المدن الساحلية.</p>
<h2>التجهيز قبل الدهان</h2><p>لازم السطح يتنضف من الصدأ والزيوت ومخلفات اللحام. الدهان فوق سطح مش متجهز بيقشّر بسرعة.</p>
<h2>طبقات الحماية</h2><ul><li><b>برايمر مانع للصدأ</b> قبل الدهان النهائي.</li><li><b>الدهان الإلكتروستاتيك</b> بيدّي طبقة متجانسة بتتثبت بالحرارة في الفرن.</li><li><b>الجلفنة</b> طبقة زنك، ومفيدة للشغل المكشوف.</li></ul>
<h2>صيانة بسيطة</h2><p>اغسل الأتربة من وقت للتاني، وافحص أماكن اللحام والأجزاء القريبة من الأرض، وعالج أي خدش قبل ما الصدأ يمد تحت الدهان.</p>
<h2>اسأل الورشة</h2><p>السطح هيتجهز إزاي؟ نوع البرايمر والدهان إيه؟ وهل ده مكتوب في عرض السعر؟</p>"""},
]
MARK = "<!-- seo.py -->"
BLOG = "blog.html"

def esc(t): return html.escape(t, quote=True)
def url(name): return DOMAIN + "/" + ("" if name == "index.html" else name)

def head_tags(name, title, desc, kind="website"):
    return (f'<link rel="canonical" href="{url(name)}">\n<meta property="og:type" content="{kind}">\n'
            f'<meta property="og:url" content="{url(name)}">\n<meta property="og:title" content="{esc(title)}">\n'
            f'<meta property="og:description" content="{esc(desc)}">\n')

def layout(name, title, desc, body, schema, kind):
    nav = "".join(f'<a href="{h}">{t}</a>' for h, t in [("index.html","الرئيسية"),("about.html","من نحن"),("services.html","خدماتنا"),("categories.html","تصنيفاتنا"),("store.html","المتجر"),(BLOG,"المقالات")])
    return f"""<!DOCTYPE html>
<html lang="ar" dir="rtl">
<head>
{MARK}
<meta charset="UTF-8">
<meta name="viewport" content="width=device-width, initial-scale=1">
<title>{esc(title)} | رواد الظل</title>
<meta name="description" content="{esc(desc)}">
{head_tags(name, title, desc, kind)}<link rel="stylesheet" href="style.css">
<link rel="stylesheet" href="footer.css">
<link rel="stylesheet" href="dark-mode.css">
<style>
.bl{{width:min(820px,92%);margin:0 auto;padding:40px 0 64px;line-height:2;font-size:18px}}
.bl-top{{display:flex;flex-wrap:wrap;justify-content:center;gap:8px 24px;padding:18px;background:#0C1838;color:#fff;font-weight:700}}
.bl h1{{font-size:clamp(28px,4.5vw,44px);line-height:1.5;color:#204BB0;margin-bottom:18px}}
.bl h2{{font-size:24px;margin:28px 0 8px}} .bl ul{{padding-inline-start:22px}} .bl p{{margin-bottom:12px}}
.bl-card{{display:block;border:2px solid #DCE3F2;border-radius:20px;padding:22px;margin-bottom:16px}}
.bl-card:hover{{border-color:#204BB0}}
.bl-btn{{display:inline-block;background:#204BB0;color:#fff;border-radius:14px;padding:8px 26px;margin-top:20px;font-weight:700}}
html[data-theme="dark"] body{{background:#0A1020;color:#EAEFFA}}
html[data-theme="dark"] .bl h1{{color:#8FAEFF}} html[data-theme="dark"] .bl-card{{border-color:#24304F}}
</style>
<script type="application/ld+json">{json.dumps(schema, ensure_ascii=False)}</script>
</head>
<body>
<nav class="bl-top">{nav}</nav>
<main class="bl">
{body}
</main>
<script src="dark-mode.js"></script>
</body>
</html>
"""

def main(root):
    root = Path(root)
    if not (root / "services.html").exists() and not (root / "index.html").exists():
        sys.exit("ده مش فولدر الموقع: مفيش index.html ولا services.html")
    backup = root.resolve().parent / f"{root.resolve().name}-backup-{date.today()}"
    if not backup.exists():
        shutil.copytree(root, backup, ignore=shutil.ignore_patterns("node_modules", ".git"))
    log = [f"النسخة الاحتياطية: {backup}"]

    def save(p, text):
        if not p.exists() or p.read_text(encoding="utf-8-sig") != text:
            p.write_text(text, encoding="utf-8"); log.append("اتعدل: " + p.name)

    # 1) المقالات وصفحتها
    made = []
    org = {"@type": "Organization", "name": "رواد الظل", "url": DOMAIN}
    for a in ARTICLES:
        p = root / a["file"]
        made.append(a["file"])
        if p.exists():
            continue  # منمسحش أي تعديل إنت عملته على المقال
        more = "".join(f'<li><a href="{o["file"]}">{o["title"]}</a></li>' for o in ARTICLES if o is not a)
        body = (f'<article><h1>{a["title"]}</h1>{a["body"]}'
                f'<a class="bl-btn" href="{a["link"][0]}">{a["link"][1]}</a></article><h2>اقرأ كمان</h2><ul>{more}</ul>')
        schema = {"@context": "https://schema.org", "@type": "BlogPosting", "headline": a["title"], "description": a["desc"],
                  "datePublished": str(date.today()), "inLanguage": "ar", "author": org, "publisher": org, "mainEntityOfPage": url(a["file"])}
        save(p, layout(a["file"], a["title"], a["desc"], body, schema, "article"))
    blog = root / BLOG
    if not blog.exists() or MARK in blog.read_text(encoding="utf-8-sig"):
        cards = "".join(f'<a class="bl-card" href="{a["file"]}"><h2>{a["title"]}</h2><p>{a["desc"]}</p></a>' for a in ARTICLES)
        title, desc = "مقالات الحدادة والمظلات", "إجابات عملية عن المظلات والكريتال والفورجيه وحماية الحديد من فريق رواد الظل."
        save(blog, layout(BLOG, title, desc, f"<h1>{title}</h1>{cards}", {"@context":"https://schema.org","@type":"Blog","name":title,"url":url(BLOG)}, "website"))
        made.append(BLOG)
    else:
        log.append("تنبيه: عندك blog.html قبل كده، سبته زي ما هو")

    # 2) الصفحات الموجودة
    for name in list(PAGES) + NOINDEX:
        p = root / name
        if not p.exists():
            log.append("مش موجودة: " + name); continue
        s = p.read_text(encoding="utf-8-sig")
        live = re.sub(r"<!--.*?-->", "", s, flags=re.S)
        if "</head>" not in s:
            log.append("من غير </head>، اتخطت: " + name); continue
        add = ""
        if name in NOINDEX:
            if 'name="robots"' not in live: add = '<meta name="robots" content="noindex,follow">\n'
        else:
            if PAGES[name]:
                title, desc = PAGES[name]
                t, d = f"<title>{esc(title)}</title>", f'<meta name="description" content="{esc(desc)}">'
                if re.search(r"<title>.*?</title>", s, re.S): s = re.sub(r"<title>.*?</title>", lambda m: t, s, count=1, flags=re.S)
                else: add += t + "\n"
                pat = r'<meta\s+name=["\']description["\'][^>]*>'
                if re.search(pat, s): s = re.sub(pat, lambda m: d, s, count=1)
                else: add += d + "\n"
            else:
                tm = re.search(r"<title>(.*?)</title>", live, re.S); title = html.unescape(tm.group(1).strip()) if tm else "رواد الظل"
                dm = re.search(r'<meta\s+name="description"\s+content="([^"]*)"', live); desc = html.unescape(dm.group(1)) if dm else ""
            if not re.search(r'rel=["\']canonical', live):
                tags = head_tags(name, title, desc)
                for prop in re.findall(r'property="(og:\w+)"', live):  # منكررش وسوم موجودة
                    tags = re.sub(rf'<meta property="{prop}"[^>]*>\n', "", tags)
                add += tags
        if add: s = s.replace("</head>", add + "</head>", 1)
        # 3) رابط المقالات مرة واحدة في كل صفحة
        if name not in NOINDEX and f'href="{BLOG}"' not in s:
            link = f'<a href="{BLOG}">المقالات</a>'
            foot = re.search(r"<footer\b.*?</footer>", s, re.S)
            if foot and "</nav>" in foot.group(0):
                s = s[:foot.start()] + foot.group(0).replace("</nav>", link + "</nav>", 1) + s[foot.end():]
            elif "</body>" in s:
                s = s.replace("</body>", f'<p style="text-align:center;padding:16px">{link}</p>\n</body>', 1)
        save(p, s)

    # 4) خريطة الموقع و robots
    urls = [n for n in PAGES if (root / n).exists()] + made
    save(root / "sitemap.xml", '<?xml version="1.0" encoding="UTF-8"?>\n<urlset xmlns="http://www.sitemaps.org/schemas/sitemap/0.9">\n'
         + "".join(f"  <url><loc>{url(n)}</loc></url>\n" for n in urls) + "</urlset>\n")
    r = root / "robots.txt"
    txt = r.read_text(encoding="utf-8-sig") if r.exists() else "User-agent: *\nAllow: /\n"
    if "Sitemap:" not in txt: txt = txt.rstrip() + f"\nSitemap: {DOMAIN}/sitemap.xml\n"
    save(r, txt)
    print("\n".join(log))

if __name__ == "__main__":
    main(sys.argv[1] if len(sys.argv) > 1 else ".")
