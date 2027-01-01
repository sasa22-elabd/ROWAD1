/* سيكشن الأقسام والمنتجات: فلاتر فوق + كروت بإطار وظل مزاح */
(() => {
  const root = document.getElementById('catalog');
  if (!root) return;

  const css = `
#catalog{--bk-line:#0C1838;--bk-shade:#2B4677;--bk-card:#fff;--bk-ink:#0C1838;--bk-mut:#5B6780;--bk-hi:#204BB0;--bk-hi-ink:#fff;--bk-page:#F5F8FB;
  background:var(--bk-page);color:var(--bk-ink);padding:40px 0 72px;scroll-margin-top:90px}
html[data-theme="dark"] #catalog{--bk-line:#8FAEFF;--bk-shade:#204BB0;--bk-card:#121B33;--bk-ink:#EAEFFA;--bk-mut:#A9B5D0;--bk-hi:#8FAEFF;--bk-hi-ink:#0A1020;--bk-page:#0A1020}
#catalog .bk-wrap{width:min(1300px,100% - 40px);margin-inline:auto}
#catalog h2{font-size:clamp(26px,3vw,34px);font-weight:900;margin:0 0 20px}
#catalog .bk-tabs{display:inline-flex;max-width:100%;overflow-x:auto;gap:4px;padding:5px;background:var(--bk-card);border:2px solid var(--bk-line);border-radius:16px;box-shadow:-3px 5px 0 var(--bk-shade);scrollbar-width:none}
#catalog .bk-tab{flex:none;width:auto;margin:0;padding:10px 18px;border:0;border-radius:12px;background:none;color:var(--bk-ink);font:700 15px/1.4 inherit;font-family:inherit;white-space:nowrap;cursor:pointer}
#catalog .bk-tab.on{background:var(--bk-hi);color:var(--bk-hi-ink)}
#catalog .bk-count{margin:16px 0 14px;font-size:13px;color:var(--bk-mut)}
#catalog .bk-grid{display:grid;grid-template-columns:repeat(4,minmax(0,1fr));gap:24px 20px}
#catalog .bk-card{display:flex;flex-direction:column;overflow:hidden;background:var(--bk-card);border:2px solid var(--bk-line);border-radius:18px;box-shadow:-5px 6px 0 var(--bk-shade)}
#catalog .bk-img{position:relative;display:block;aspect-ratio:4/5;background:var(--bk-page)}
#catalog .bk-img img{width:100%;height:100%;object-fit:cover}
#catalog .bk-badge{position:absolute;top:10px;right:10px;padding:3px 12px;border-radius:99px;background:#fff;color:#0C1838;font-size:13px;font-weight:700}
#catalog .bk-body{flex:1;display:flex;flex-direction:column;align-items:flex-start;gap:6px;padding:10px 12px 8px}
#catalog .bk-cat{font-size:12px;color:var(--bk-mut)}
#catalog h3{margin:0;font-size:17px;font-weight:800;line-height:1.6}
#catalog h3 a{color:inherit;text-decoration:none}
#catalog .bk-price{padding:2px 14px;border:2px solid var(--bk-line);border-radius:99px;font-weight:900;font-size:18px}
#catalog .bk-price small{font-size:12px}
#catalog .bk-price s{margin-inline-start:8px;font-size:12px;font-weight:400;color:var(--bk-mut)}
#catalog .bk-btn{display:flex;justify-content:center;align-items:center;gap:8px;margin:0 10px 10px;padding:11px;border-radius:12px;background:var(--bk-hi);color:var(--bk-hi-ink);font-weight:800;font-size:15px;text-decoration:none}
#catalog .bk-btn:hover{filter:brightness(1.15)}
#catalog :focus-visible{outline:3px solid var(--bk-hi);outline-offset:2px}
#catalog .bk-empty{grid-column:1/-1;color:var(--bk-mut)}
@media(max-width:1050px){#catalog .bk-grid{grid-template-columns:repeat(3,minmax(0,1fr))}}
@media(max-width:760px){#catalog .bk-grid{grid-template-columns:repeat(2,minmax(0,1fr));gap:18px 14px}#catalog h3{font-size:15px}#catalog .bk-btn{font-size:13px;padding:9px 4px}}
@media(max-width:380px){#catalog .bk-grid{grid-template-columns:minmax(0,1fr)}}
#catalog .bk-tabs{display:flex;flex-wrap:wrap;overflow:visible;gap:8px;padding:8px}
#catalog .bk-tab{transition:background .25s,color .25s,transform .25s}
#catalog .bk-tab i[hidden]{display:none}
#catalog .bk-tab:not(.on):hover{background:var(--bk-page);transform:translateY(-2px)}
#catalog .bk-card{transition:transform .35s cubic-bezier(.2,.8,.2,1),box-shadow .35s}
#catalog .bk-img{overflow:hidden}
#catalog .bk-img img{transition:transform .6s cubic-bezier(.2,.8,.2,1)}
#catalog .bk-img::after{content:"";position:absolute;top:0;bottom:0;left:-60%;width:40%;background:linear-gradient(90deg,transparent,rgba(255,255,255,.45),transparent);transform:skewX(-20deg);pointer-events:none}
#catalog .bk-badge{z-index:1}
#catalog .bk-btn{transition:filter .25s,letter-spacing .25s}
#catalog .bk-btn i{transition:transform .35s}
@media(hover:hover){
#catalog .bk-card:hover{transform:translate(4px,-8px);box-shadow:-10px 14px 0 var(--bk-shade)}
#catalog .bk-card:hover .bk-img img{transform:scale(1.07)}
#catalog .bk-card:hover .bk-img::after{left:130%;transition:left .8s}
#catalog .bk-card:hover .bk-btn i{transform:translateX(-6px) rotate(-10deg)}
}
@media(prefers-reduced-motion:reduce){#catalog *,#catalog *::after{transition:none!important}#catalog .bk-card:hover,#catalog .bk-card:hover img{transform:none}}`;
  document.head.insertAdjacentHTML('beforeend', `<style>${css}</style>`);

  root.innerHTML = `<div class="bk-wrap" id="categories">
    <h2>كل المنتجات</h2>
    <div class="bk-tabs" role="group" aria-label="الأقسام"></div>
    <p class="bk-count" aria-live="polite">جاري التحميل…</p>
    <div class="bk-grid"></div></div>`;
  const tabs = root.querySelector('.bk-tabs'), count = root.querySelector('.bk-count'), grid = root.querySelector('.bk-grid');

  const esc = (v) => String(v ?? '').replace(/[&<>"']/g, (c) => ({ '&':'&amp;', '<':'&lt;', '>':'&gt;', '"':'&quot;', "'":'&#39;' }[c]));
  const image = (p) => /^https?:\/\//i.test(p) ? p : '/uploads/' + p.replace(/^\/?(uploads\/)?/, '');
  const idOf = (p) => p.id ?? p._id ?? p.ID ?? p.productId ?? p.product_id;
  const catOf = (p) => p.Category?.id ?? (p.category && typeof p.category === 'object' ? p.category.id : p.category);
  const num = (v) => Number(v).toLocaleString('en-US');
  const countLabel = (n) => n === 0 ? 'مفيش منتجات' : n === 1 ? 'منتج واحد' : n === 2 ? 'منتجين' : n <= 10 ? `${n} منتجات` : `${n} منتج`;

  async function load(url, key) {
    const res = await fetch(url);
    if (!res.ok) throw new Error(url + ' ' + res.status);
    const data = await res.json();
    return Array.isArray(data) ? data : data[key] || data.data || [];
  }

  /* الـ API ممكن يرجّع المنتجات على صفحات، فبنجمعهم كلهم */
  async function loadAll() {
    const all = new Map();
    for (let page = 1; page <= 100; page++) {
      const list = await load(`/api/products?page=${page}&limit=1000`, 'products');
      const before = all.size;
      list.forEach((x) => all.set(idOf(x) ?? JSON.stringify(x), x));
      if (all.size === before) break;
    }
    return [...all.values()];
  }

  function card(p, names) {
    const id = idOf(p);
    const url = id == null ? 'store.html' : 'product-details.html?id=' + encodeURIComponent(id);
    return `<article class="bk-card">
      <a class="bk-img" href="${url}" tabindex="-1">${p.image ? `<img src="${esc(image(p.image))}" alt="${esc(p.title)}" loading="lazy">` : ''}${p.discount ? `<span class="bk-badge">${esc(p.discount)}</span>` : ''}</a>
      <div class="bk-body"><span class="bk-cat">${esc(names.get(String(catOf(p))) || '')}</span>
        <h3><a href="${url}">${esc(p.title)}</a></h3>
        ${p.price ? `<span class="bk-price">${p.sizes?.length ? "<small>يبدأ من</small> " : ""}${num(p.price)} <small>ج.م</small>${p.oldPrice ? `<s>${num(p.oldPrice)}</s>` : ''}</span>` : ''}</div>
      <a class="bk-btn" href="${url}"><i class="fa-solid fa-cart-shopping"></i> عرض وإضافة للسلة</a></article>`;
  }

  async function init() {
    const [c, p] = await Promise.allSettled([load('/api/categories', 'categories'), loadAll()]);
    if (p.status === 'rejected') { count.textContent = 'تعذر تحميل المنتجات، جرّب تحدّث الصفحة.'; return; }
    const cats = c.status === 'fulfilled' ? c.value : [];
    const names = new Map(cats.map((x) => [String(x.id), x.name]));

    function show(catId, btn) {
      const items = catId == null ? p.value : p.value.filter((x) => String(catOf(x)) === String(catId));
      tabs.querySelectorAll('.bk-tab').forEach((b) => {
        const on = b === btn;
        b.classList.toggle('on', on);
        b.setAttribute('aria-pressed', on);
        b.querySelector('i').hidden = !on;
      });
      count.textContent = countLabel(items.length);
      grid.innerHTML = items.map((x) => card(x, names)).join('') || '<p class="bk-empty">لا توجد منتجات في هذا القسم حالياً</p>';
    }

    [{ id: null, name: 'كل المنتجات' }, ...cats].forEach((cat) => {
      const b = document.createElement('button');
      b.type = 'button';
      b.className = 'bk-tab';
      b.innerHTML = `<i class="fa-solid fa-check" hidden></i> ${esc(cat.name)}`;
      b.addEventListener('click', () => show(cat.id, b));
      tabs.appendChild(b);
    });
    show(null, tabs.firstElementChild);
  }
  init();
})();