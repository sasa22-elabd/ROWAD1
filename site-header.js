/* هيدر موحد لكل الصفحات + الدارك مود. حطه أول حاجة بعد <body> */
(() => {
  const root = document.documentElement;
  const links = [['index.html','الرئيسية'],['about.html','من نحن'],['services.html','خدماتنا'],['categories.html','تصنيفاتنا'],['store.html','المتجر']];
  const page = location.pathname.split('/').pop() || 'index.html';
  const active = (href) => (href === page || href === page + '.html') ? ' active' : '';

  document.querySelectorAll('.site-header, .mobile-nav').forEach((el) => el.remove());
  document.body.insertAdjacentHTML('afterbegin', `
<header class="site-header" dir="rtl"><div class="header-container">
  <a href="index.html" class="brand-logo"><img src="images/logo.png" data-settings-logo alt="رواد الظل">
    <span class="brand-name"><strong data-settings="siteName">رواد الظل</strong><small data-settings="siteNameEn">ROAD ALZILL</small></span></a>
  <nav class="main-nav"><span class="nav-pill" aria-hidden="true"></span>
    ${links.map(([h, t]) => `<a href="${h}" class="nav-link${active(h)}">${t}</a>`).join('')}
    <a href="cart.html" class="nav-link cart-badge" aria-label="سلة المشتريات"><i class="fa-solid fa-cart-shopping"></i><span class="cart-count" id="cartCountBadge" style="display:none">0</span></a>
  </nav>
  <a href="cart.html" class="mobile-cart-btn" aria-label="سلة المشتريات"><i class="fa-solid fa-cart-shopping"></i><span class="mobile-cart-count" id="mobileCartCount" style="display:none">0</span></a>
  <a href="tel:+201000000000" data-settings-href="tel:phoneIntl" class="header-contact"><i class="fa-solid fa-phone"></i> كلّمنا الآن</a>
  <button type="button" class="mobile-menu-btn" aria-label="فتح قائمة الأقسام"><i class="fa-solid fa-bars"></i></button>
  <button type="button" class="cord" id="themeToggle" aria-label="تبديل الوضع الداكن" title="شدّ الحبل"><span class="cord-knob"></span></button>
</div></header>
<div class="mobile-nav" id="mobileNav" dir="rtl">
  <button type="button" id="mobileClose" aria-label="إغلاق"><i class="fa-solid fa-xmark"></i></button>
  <nav>${[...links, ['cart.html','سلة المشتريات']].map(([h, t]) => `<a href="${h}" class="${active(h)}">${t}</a>`).join('')}</nav>
</div>`);

  const header = document.querySelector('.site-header');
  const cord = document.getElementById('themeToggle');

  const css = document.createElement('style');
  css.textContent = `
  :root { --card:#fff; --soft:#F3F5FB; --ink:#101828; --muted:#5B6780; --line:#DCE3F2; --accent:#204BB0; --page:#fff; }
  html[data-theme="dark"] { --card:#17213B; --soft:#111A31; --ink:#EAEFFA; --muted:#A9B5D0; --line:#24304F; --accent:#8FAEFF; --page:#0A1020; color-scheme:dark; }
  html[data-theme="dark"] body { background:var(--page); color:var(--ink); }
  html body .site-header.site-header { position:fixed; inset:0 0 auto; height:auto; margin:0; padding:12px 0; background:transparent !important; box-shadow:none !important; transform:none !important; z-index:2147483000 !important; }
  .site-header *, .mobile-nav * { box-sizing:border-box; margin:0; font-family:"zain","Cairo",Tahoma,sans-serif; }
  .site-header i, .mobile-nav i { font-family:"Font Awesome 6 Free"; }
  .site-header a, .mobile-nav a { text-decoration:none; }
  body .site-header .header-container { position:relative; display:flex; align-items:center; gap:14px; width:min(1280px, calc(100% - 24px)); height:72px; margin:auto; padding:0 14px; background:var(--card); border:1px solid var(--line); border-radius:22px; box-shadow:0 12px 32px rgb(16 42 107 / .12); }
  body .site-header.scrolled .header-container { box-shadow:0 16px 40px rgb(5 12 35 / .24); }
  .site-header .brand-logo { display:flex; align-items:center; gap:8px; }
  .site-header .brand-logo img { width:52px; height:52px; object-fit:contain; }
  .brand-name { display:flex; flex-direction:column; line-height:1.2; }
  .brand-name strong { font-size:21px; font-weight:900; color:var(--ink); }
  .brand-name small { font-size:11px; color:var(--muted); }
  body .site-header .main-nav { position:relative; isolation:isolate; flex:1; display:flex; justify-content:center; align-items:center; gap:4px; }
  body .site-header .nav-link:not(.cart-badge) { padding:10px 16px; border-radius:12px; font-size:16px; font-weight:700; color:var(--ink); }
  body .site-header .nav-link::after { display:none; }
  body .site-header .nav-link:not(.cart-badge):is(:hover,.active,.lit) { color:var(--accent); }
  .nav-pill { position:absolute; z-index:-1; top:0; left:0; width:0; height:0; border-radius:12px; background:var(--soft); transition:.4s; }
  body .site-header :is(.cart-badge,.mobile-cart-btn,.mobile-menu-btn) { position:relative; display:flex; align-items:center; justify-content:center; width:44px; height:44px; padding:0; border:0; border-radius:50%; background:var(--soft); color:var(--ink); cursor:pointer; flex-shrink:0; }
  body .site-header :is(.cart-count,.mobile-cart-count) { position:absolute; top:-4px; left:-4px; min-width:18px; height:18px; display:flex; align-items:center; justify-content:center; border-radius:9px; background:#204BB0; color:#fff; font-size:10px; }
  body .site-header .header-contact { display:inline-flex; align-items:center; gap:8px; padding:12px 22px; border-radius:14px; background:#204BB0; color:#fff; font-weight:800; white-space:nowrap; }
  body .site-header :is(.mobile-cart-btn,.mobile-menu-btn) { display:none; }
  body .site-header .cord { position:absolute; top:100%; left:30px; width:44px; height:66px; padding:0; border:0; background:none; cursor:grab; touch-action:none; }
  .cord::before { content:""; position:absolute; top:0; bottom:20px; left:calc(50% - 1.5px); width:3px; background:#b9c2d6; }
  .cord-knob { position:absolute; bottom:0; left:calc(50% - 12px); width:24px; height:24px; border-radius:50%; background:#dfe820; box-shadow:0 0 0 5px rgb(223 232 32 / .25); }
  html[data-theme="dark"] .cord-knob { box-shadow:0 0 28px 8px rgb(223 232 32 / .55); }
  .cord.pulled { animation:cordPull .7s ease-out; }
  @keyframes cordPull { 20% { height:104px; } 45% { height:52px; } 70% { height:74px; } }
  html body .mobile-nav { position:fixed; top:0; right:0; width:min(350px,88%); height:100dvh; padding:20px; background:var(--card); color:var(--ink); transform:translateX(100%); visibility:hidden; transition:.35s; z-index:2147483100 !important; overflow:auto; }
  html body .mobile-nav.active { transform:none; visibility:visible; }
  .mobile-nav #mobileClose { width:42px; height:42px; border:0; border-radius:50%; background:var(--soft); color:var(--ink); }
  .mobile-nav nav { display:flex; flex-direction:column; margin-top:20px; }
  .mobile-nav nav a { padding:16px 4px; border-bottom:1px solid var(--line); color:var(--ink); font-weight:700; }
  .mobile-nav nav a.active { color:var(--accent); }
  @media (max-width:1150px) { .brand-name { display:none; } body .site-header .nav-link:not(.cart-badge) { padding-inline:9px; font-size:14px; } }
  @media (max-width:950px) {
    body .site-header .header-container { height:64px; padding:0 10px; gap:8px; }
    body .site-header .brand-logo { margin-inline-end:auto; }
    body .site-header :is(.main-nav,.header-contact) { display:none; }
    body .site-header :is(.mobile-cart-btn,.mobile-menu-btn) { display:flex; }
    body .site-header .cord { left:16px; }
    .brand-name { display:flex; }
  }
  @media (max-width:400px) { .brand-name { display:none; } }
  ::view-transition-old(root), ::view-transition-new(root) { animation:none; mix-blend-mode:normal; }
  `;
  document.head.appendChild(css);

  const space = () => { document.body.style.paddingTop = `${header.offsetHeight}px`; };
  space(); addEventListener('resize', space); addEventListener('load', space);

  /* ---------- قائمة الموبايل ---------- */
  const menu = document.getElementById('mobileNav');
  const setMenu = (open) => { menu.classList.toggle('active', open); document.body.style.overflow = open ? 'hidden' : ''; };
  [['.mobile-menu-btn', true], ['#mobileClose', false]].forEach(([sel, open]) =>
    document.querySelector(sel).addEventListener('click', (e) => { e.stopImmediatePropagation(); setMenu(open); }));
  addEventListener('keydown', (e) => { if (e.key === 'Escape' && menu.classList.contains('active')) setMenu(false); });

  /* ---------- عداد السلة في الموبايل ---------- */
  const count = document.getElementById('cartCountBadge');
  const mobileCount = document.getElementById('mobileCartCount');
  new MutationObserver(() => { mobileCount.textContent = count.textContent; mobileCount.style.display = count.style.display; })
    .observe(count, { childList:true, characterData:true, subtree:true, attributes:true });

  /* ---------- السكرول: ظل بس تحت الهيدر ---------- */
  const onScroll = () => header.classList.toggle('scrolled', window.scrollY > 10);
  addEventListener('scroll', onScroll, { passive: true });
  onScroll();

  /* ---------- الدارك مود ---------- */
  const read = () => { try { return localStorage.getItem('theme'); } catch { return null; } };
  const save = (t) => { try { localStorage.setItem('theme', t); } catch {} };

  function apply(theme) {
    root.setAttribute('data-theme', theme);
    cord?.setAttribute('aria-pressed', String(theme === 'dark'));
  }
  apply(read() || (matchMedia('(prefers-color-scheme: dark)').matches ? 'dark' : 'light'));

  function toggleTheme() {
    const next = root.getAttribute('data-theme') === 'dark' ? 'light' : 'dark';
    const change = () => { apply(next); save(next); };

    if (!document.startViewTransition || matchMedia('(prefers-reduced-motion: reduce)').matches) {
      change();
      return;
    }
    // الوضع الجديد بينتشر دايرة من مكان الحبل
    const box = cord.getBoundingClientRect();
    const x = box.left + box.width / 2;
    const y = box.bottom - 12;
    const r = Math.hypot(Math.max(x, innerWidth - x), Math.max(y, innerHeight - y));
    document.startViewTransition(change).ready.then(() => {
      root.animate(
        { clipPath: [`circle(0 at ${x}px ${y}px)`, `circle(${r}px at ${x}px ${y}px)`] },
        { duration: 600, easing: 'ease-in-out', pseudoElement: '::view-transition-new(root)' }
      );
    }).catch(() => {});
  }

  /* ---------- شد الحبل ---------- */
  if (cord) {
    let startY = null;
    let pulled = 0;

    cord.addEventListener('pointerdown', (e) => {
      if (e.button !== 0) return;
      startY = e.clientY;
      pulled = 0;
      cord.classList.remove('pulled');
      cord.classList.add('dragging');
      cord.setPointerCapture(e.pointerId);
    });
    cord.addEventListener('pointermove', (e) => {
      if (startY === null) return;
      pulled = Math.min(Math.max(e.clientY - startY, 0), 70);
      cord.style.height = `${66 + pulled}px`;
    });
    const release = () => {
      startY = null;
      cord.classList.remove('dragging');
      cord.style.height = '';
    };
    cord.addEventListener('pointerup', release);
    cord.addEventListener('pointercancel', () => { release(); pulled = 0; });

    // click بيشتغل مع الضغطة والسحب ولوحة المفاتيح
    cord.addEventListener('click', (e) => {
      e.stopImmediatePropagation();
      const tooShort = pulled > 5 && pulled < 25;
      pulled = 0;
      if (tooShort) return;
      cord.classList.remove('pulled');
      void cord.offsetWidth;               // إعادة تشغيل الأنيميشن
      cord.classList.add('pulled');
      toggleTheme();
    });
  }

  // لو الوضع اتغير من تاب تاني
  addEventListener('storage', (e) => { if (e.key === 'theme' && e.newValue) apply(e.newValue); });

  /* ---------- مؤشر القائمة ---------- */
  const nav = header.querySelector('.main-nav');
  const pill = nav?.querySelector('.nav-pill');
  if (pill) {
    const links = nav.querySelectorAll('.nav-link:not(.cart-badge)');
    const move = (link) => {
      links.forEach((l) => l.classList.toggle('lit', l === link));
      if (!link) { pill.style.width = '0'; return; }
      pill.style.width = `${link.offsetWidth}px`;
      pill.style.height = `${link.offsetHeight}px`;
      pill.style.transform = `translate(${link.offsetLeft}px, ${link.offsetTop}px)`;
    };
    const reset = () => move(nav.querySelector('.nav-link.active:not(.cart-badge)'));
    links.forEach((l) => l.addEventListener('mouseenter', () => move(l)));
    nav.addEventListener('mouseleave', reset);
    addEventListener('resize', reset);
    addEventListener('load', reset);
    reset();
  }
})();

/* ---------- قايمة "اتضاف للسلة" من الشمال ---------- */
(() => {
  const css = document.createElement('style');
  css.textContent = `
  .cd-bg { position:fixed; inset:0; z-index:2147483200; background:rgb(5 10 25 / .55); opacity:0; visibility:hidden; transition:.3s; }
  .cd { position:fixed; top:0; bottom:0; left:0; z-index:2147483201; display:flex; flex-direction:column; width:min(400px,92%); background:var(--card,#fff); color:var(--ink,#101828); font-family:"zain","Cairo",Tahoma,sans-serif; transform:translateX(-100%); visibility:hidden; transition:transform .4s cubic-bezier(.22,1,.36,1), visibility .4s; }
  .cd-open .cd { transform:none; visibility:visible; }
  .cd-open .cd-bg { opacity:1; visibility:visible; }
  .cd-head, .cd-foot { padding:22px; border-bottom:1px solid var(--line,#dce3f2); }
  .cd-head { display:flex; justify-content:space-between; align-items:center; font-size:20px; font-weight:800; }
  .cd-head button { border:0; background:none; color:inherit; font-size:30px; line-height:1; cursor:pointer; }
  .cd-list { flex:1; overflow:auto; padding:0 22px; }
  .cd-item { display:flex; gap:14px; padding:18px 0; border-bottom:1px solid var(--line,#dce3f2); }
  .cd-item.new { background:var(--soft,#f3f5fb); box-shadow:0 0 0 12px var(--soft,#f3f5fb); }
  .cd-qty { display:flex; align-items:center; gap:12px; margin-top:8px; }
  .cd-qty button { min-width:30px; height:30px; border:1px solid var(--line,#dce3f2); border-radius:4px; background:none; color:inherit; cursor:pointer; }
  .cd-total { display:flex; justify-content:space-between; font-size:19px; font-weight:900; margin-bottom:4px; }
  .cd-item img { width:78px; height:96px; object-fit:cover; border-radius:4px; background:var(--soft,#f3f5fb); }
  .cd-item h4 { margin:0 0 4px; font-size:17px; line-height:1.6; }
  .cd-item p { margin:0 0 4px; color:var(--muted,#5b6780); }
  .cd-item strong { font-size:16px; }
  .cd-foot { border:0; border-top:1px solid var(--line,#dce3f2); display:grid; gap:10px; }
  .cd-foot > :is(a,button) { min-height:50px; display:flex; align-items:center; justify-content:center; border:1px solid var(--line,#dce3f2); border-radius:4px; background:none; color:inherit; font:800 15px "zain","Cairo",sans-serif; text-decoration:none; cursor:pointer; }
  .cd-foot a { background:#204BB0; border-color:#204BB0; color:#fff; }
  `;
  document.head.appendChild(css);

  const box = document.createElement('div');
  box.dir = 'rtl';
  box.innerHTML = `<div class="cd-bg"></div>
  <aside class="cd" role="dialog" aria-modal="true" aria-label="سلة المشتريات">
    <div class="cd-head"><span>سلة المشتريات</span><button type="button" aria-label="إغلاق">×</button></div>
    <div class="cd-list"></div>
    <div class="cd-foot"><div class="cd-total"><span>الإجمالي</span><span class="cd-sum"></span></div><a href="cart.html">عرض السلة وإتمام الطلب</a><button type="button">كمّل تسوق</button></div>
  </aside>`;
  document.body.appendChild(box);

  const $ = (s) => box.querySelector(s);
  let lastFocus = null;
  const close = () => {
    if (!box.classList.contains('cd-open')) return;
    box.classList.remove('cd-open');
    lastFocus?.focus();
  };
  const src = (v) => !v || /^(https?:|data:|\/|images\/)/.test(v) ? v : '/uploads/' + v.replace(/^uploads\//, '');
  const money = (n) => `${Number(n).toLocaleString('en-US')} ج.م`;
  let lastId = null;

  function render() {
    const cart = window.RowadCart.getCart();
    const list = $('.cd-list');
    list.replaceChildren();
    if (!cart.length) list.textContent = 'السلة فاضية';
    cart.forEach((item) => {
      const row = document.createElement('div');
      row.className = 'cd-item' + (String(item.id) === lastId ? ' new' : '');
      row.innerHTML = `<img alt=""><div><h4></h4><strong></strong>
        <div class="cd-qty"><button type="button" aria-label="زوّد">+</button><span></span><button type="button" aria-label="قلّل">−</button><button type="button">حذف</button></div></div>`;
      row.querySelector('img').src = src(item.image || '');
      row.querySelector('h4').textContent = item.title + (item.size ? ' — ' + item.size : '');
      row.querySelector('strong').textContent = money(item.price * item.qty);
      row.querySelector('.cd-qty span').textContent = item.qty;
      const [plus, minus, del] = row.querySelectorAll('button');
      plus.onclick = () => window.RowadCart.updateQty(item.id, item.qty + 1);
      minus.onclick = () => window.RowadCart.updateQty(item.id, item.qty - 1);
      del.onclick = () => window.RowadCart.removeItem(item.id);
      list.appendChild(row);
    });
    $('.cd-sum').textContent = money(window.RowadCart.getTotal());
  }
  document.addEventListener('rowadcart:updated', render);

  const open = (p) => {
    lastId = window.RowadCart.normalizeId(p);
    if (!lastId) return;
    render();
    lastFocus = document.activeElement;
    box.classList.add('cd-open');
    setTimeout(() => $('.cd-head button').focus(), 50);
  };
  [$('.cd-bg'), $('.cd-head button'), $('.cd-foot button')].forEach((el) => el.addEventListener('click', close));
  addEventListener('keydown', (e) => { if (e.key === 'Escape') close(); });

  /* بنراقب إضافة المنتج من cart.js من غير ما نعدّل فيه */
  const hook = () => {
    const cart = window.RowadCart;
    if (!cart?.addItem || cart.drawerReady) return;
    const add = cart.addItem;
    cart.addItem = function (product, qty) {
      const result = add.apply(this, arguments);
      if (result !== false) open({ id: result });
      return result;
    };
    cart.drawerReady = true;
  };
  document.addEventListener('DOMContentLoaded', hook);
  addEventListener('load', hook);
})();

/* ---------- فوتر موحد لكل الصفحات (نفس فوتر الرئيسية) ---------- */
document.addEventListener('DOMContentLoaded', () => {
  if (!document.querySelector('link[href$="footer.css"]')) {
    document.head.insertAdjacentHTML('beforeend', '<link rel="stylesheet" href="footer.css">');
  }
  document.querySelectorAll('footer.rz-footer, footer.ft').forEach((el) => el.remove());

  const tel = 'href="tel:+201000000000" data-settings-href="tel:phoneIntl"';
  const nav = [['index.html','الرئيسية'],['about.html','من نحن'],['services.html','خدماتنا'],['categories.html','تصنيفاتنا'],['store.html','المتجر'],['cart.html','السلة']]
    .map(([h, t]) => `<a href="${h}">${t}</a>`).join('');

  document.body.insertAdjacentHTML('beforeend', `
<footer class="ft" id="contact" dir="rtl"><div class="w">
<div class="ft-cta"><div><h2>عندك بوابة أو شغل حديد؟</h2><p>ابعتلنا صورة المكان والمقاس التقريبي.</p></div><div class="ft-btns"><a class="wa" data-wa href="https://wa.me/201000000000" target="_blank" rel="noopener"><i class="fa-brands fa-whatsapp"></i> واتساب</a><a class="ghost" ${tel}><i class="fa-solid fa-phone"></i> اتصل بينا</a></div></div>
<div class="ft-main"><a href="index.html" class="ft-logo rz-logo-text"><strong data-settings="siteName">رواد الظل</strong><small data-settings="siteNameEn">ROAD ALZILL</small></a><nav>${nav}</nav></div>
<div class="ft-info"><a ${tel}><i class="fa-solid fa-phone"></i><span data-settings="phone">01000000000</span></a><a href="mailto:info@roadalzill.com" data-settings-href="mailto:email"><i class="fa-solid fa-envelope"></i><span data-settings="email">info@roadalzill.com</span></a><span><i class="fa-solid fa-location-dot"></i><span data-settings="address">مصر - القاهرة</span></span><span class="ft-copy">© 2026 <span data-settings="siteName">رواد الظل</span></span></div>
</div></footer>`);

  fetch('/api/settings').then((r) => r.json()).then((d) => {
    const n = String(d?.whatsapp || '').replace(/\D/g, '');
    if (n) document.querySelectorAll('[data-wa]').forEach((a) => { a.href = 'https://wa.me/' + n; });
  }).catch(() => {});
});

/* ---------- ألوان الدارك مود الموحدة (بتغلب dark-mode.css) ---------- */
(() => {
  const css = document.createElement('style');
  const d = 'html[data-theme="dark"]';
  css.textContent = `
  ${d} { --page:#0A1020; --soft:#111A31; --card:#17213B; --ink:#EAEFFA; --muted:#A9B5D0; --line:#24304F; --accent:#8FAEFF; --dm-text:#EAEFFA; color-scheme:dark; }
  ${d} body, ${d} body :is(main, .who-we, .sol, .rw-about-area, .rw-stats-section, .rw-about-section, .rw-special-services, .process-section, .shadow-articles-section) { background-color:var(--page) !important; color:var(--ink) !important; }
  ${d} body .projects-section { background-color:var(--soft) !important; }
  ${d} body :is(.rw-stats-container, .project-info, .rw-service-info, .step-content, .cart-summary, .pd-info, .slider-btn, .sol-nav button) { background-color:var(--card) !important; border-color:var(--line) !important; color:var(--ink) !important; }
  ${d} body :is(h1, h2, h3, h4, .rw-about-left-title, .rw-stat-title):not(.rw-products *, .ft *, .hero-section *, .shadow-article-card *, .sol-card *) { color:var(--ink) !important; }
  ${d} body :is(.rw-services-header p, .projects-header p, .shadow-articles-header p, .who-text p, .project-info p, .rw-service-info p, .projects-note p) { color:var(--muted) !important; }
  ${d} body .sol-light { background:#1B2C5C !important; color:#EAEFFA !important; }
  ${d} body .shadow-articles-more a { background:transparent !important; color:var(--accent) !important; border-color:var(--accent) !important; }
  ${d} body .shadow-articles-more a:hover { background:#204BB0 !important; color:#fff !important; }
  ${d} body :is(input, select, textarea):not(.cart-item-qty input, .pd-qty-control input) { background-color:var(--card) !important; color:var(--ink) !important; border-color:var(--line) !important; }
  `;
  document.head.appendChild(css);
})();

/* ---------- كارت المنتج في صفحة السلة ---------- */
(() => {
  const css = document.createElement('style');
  const d = 'html[data-theme="dark"] body .cart-page';
  css.textContent = `
  html body .cart-page .cart-item { margin:16px 0 0; padding:18px; border:1px solid var(--line) !important; border-radius:4px; box-shadow:none !important; }
  ${d} .cart-item { background:var(--card) !important; }
  ${d} .cart-item-title { color:var(--ink) !important; }
  ${d} .cart-item-price { color:var(--accent) !important; }
  ${d} .cart-item-qty { border-color:var(--line) !important; background:var(--soft) !important; }
  ${d} .cart-item-qty :is(button, input) { background:transparent !important; color:var(--ink) !important; border:0 !important; }
  ${d} .cart-item-qty button:hover { background:#204BB0 !important; }
  `;
  document.head.appendChild(css);
})();

/* ---------- أنيميشن دخول السيكشنات مع السكرول ---------- */
document.addEventListener('DOMContentLoaded', () => {
  if (!('IntersectionObserver' in window) || matchMedia('(prefers-reduced-motion: reduce)').matches) return;

  const css = document.createElement('style');
  css.textContent = `
  /* بنلغي أنيميشن الظهور القديم علشان ما يتعارضوش */
  html body :is(.sr, .scroll-reveal, .scroll-reveal-item) { opacity:1; translate:none; filter:none; transition-delay:0s; }
  html body .rv-wait { opacity:0 !important; }
  `;
  document.head.appendChild(css);

  const blocks = '.rw-stats-container, .who-top, .who-goals, .sol-head, .sol-grid, .rw-products-header, .rw-product-card, .process-header, .process-timeline, .projects-header, .projects-slider-wrapper, .projects-bottom, .shadow-articles-header, .shadow-article-card, .shadow-articles-more, .pd-media, .pd-info, #cartItemsContainer, #cartSummaryContainer, .ft-cta, .ft-main, .ft-info';

  const observer = new IntersectionObserver((entries) => {
    let order = 0;   // العناصر اللي بتظهر مع بعض بتدخل ورا بعض
    entries.forEach(({ isIntersecting, target }) => {
      if (!isIntersecting) return;
      observer.unobserve(target);
      target.classList.remove('rv-wait');
      target.animate(
        [{ opacity: 0, translate: '0 44px' }, { opacity: 1, translate: '0 0' }],
        { duration: 900, delay: Math.min(order++, 5) * 110, easing: 'cubic-bezier(.16,1,.3,1)', fill: 'backwards' }
      );
    });
  });

  const seen = new WeakSet();
  const scan = () => {
    const others = [...document.querySelectorAll('body > section:not(.hero-section), main > section:not(.hero-section)')]
      .filter((s) => !s.querySelector(blocks));   // سيكشنات الصفحات التانية
    [...document.querySelectorAll(blocks), ...others].forEach((el) => {
      if (seen.has(el)) return;
      seen.add(el);
      el.classList.add('rv-wait');
      observer.observe(el);
    });
  };
  scan();
  new MutationObserver(scan).observe(document.body, { childList: true, subtree: true });
});

/* ---------- رسم خطوط الهيرو في صفحة المتجر ---------- */
document.addEventListener('DOMContentLoaded', () => {
  const paths = document.querySelectorAll('.st-hero svg path');
  if (!paths.length || matchMedia('(prefers-reduced-motion: reduce)').matches) return;

  let delay = 0.3;   // الدايرة الأول، وبعدها السهم، وبعدها راسه
  paths.forEach((path) => {
    // كل جزء منفصل في الرسمة بيبقى خط لوحده علشان يترسم بالترتيب
    path.getAttribute('d').split(/(?=M)/).forEach((d) => {
      const line = path.cloneNode();
      line.setAttribute('d', d);
      line.setAttribute('pathLength', '1');
      line.classList.add('st-draw');
      line.style.animationDelay = `${delay}s`;
      delay += 0.6;
      path.before(line);
    });
    path.remove();
  });

  const css = document.createElement('style');
  css.textContent = `
  .st .st-hero path.st-draw { vector-effect:none; stroke-width:2.2; stroke-dasharray:1 2; stroke-dashoffset:1; opacity:0; animation:stDraw 6s ease-in-out infinite; }
  @keyframes stDraw {
    0% { stroke-dashoffset:1; opacity:0; }
    2% { opacity:1; }
    22%, 85% { stroke-dashoffset:0; opacity:1; }
    95%, 100% { stroke-dashoffset:0; opacity:0; }
  }`;
  document.head.appendChild(css);
});