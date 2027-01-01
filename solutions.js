/* كروت الحلول: ربط كل كارت بصفحته + سلايدر تلقائي */
(() => {
  /* عدّل أسماء الصفحات هنا: [كلمات في اسم الخدمة ، اسم الصفحة] */
  const PAGES = [
    [/تظليل|مظل|شماسي|برجول|سواتر/, 'shamasy.html'],
    [/كريتال|فورج/, 'kretal.html'],
  ];
  const FALLBACK = 'services.html';

  const track = document.getElementById('solGrid');
  const nav = document.getElementById('solNav');
  const prev = document.getElementById('solPrev');
  const next = document.getElementById('solNext');
  if (!track || !nav) return;

  document.head.insertAdjacentHTML('beforeend', `<style>
  .sol .sol-grid{padding-block:10px;margin-block:-10px}
  .sol a.sol-card{color:inherit;text-decoration:none}
  .sol a.sol-dark{color:#fff}.sol a.sol-light{color:#0C1838}
  .sol .sol-card{cursor:pointer;transition:translate .35s,box-shadow .35s}
  .sol .sol-go{transition:translate .3s}
  .sol .sol-card:is(:hover,:focus-visible){translate:0 -8px;box-shadow:0 14px 24px -14px rgb(12 24 56/.55)}
  .sol .sol-card:hover .sol-go{translate:-6px 0}
  .sol .sol-nav{align-items:center}
  .sol-bar{position:relative;flex:1;height:4px;margin-inline-end:18px;border-radius:4px;background:var(--line);overflow:hidden}
  .sol-bar i{position:absolute;top:0;bottom:0;border-radius:4px;background:#204BB0;transition:right .2s}
  </style>`);

  const esc = (v) => String(v ?? '').replace(/[&<>"']/g, (c) => ({ '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;', "'": '&#39;' }[c]));
  const src = (v) => !v ? '' : /^(https?:|data:|\/)/.test(v) ? v : (v.includes('/') ? '/' + v : '/uploads/' + v);
  const pageFor = (text) => (PAGES.find(([re]) => re.test(text)) || [0, FALLBACK])[1];
  const icons = ['fa-umbrella-beach', 'fa-screwdriver-wrench', 'fa-hammer', 'fa-ruler-combined'];
  const order = (s) => Number(s.order ?? s.sortOrder ?? s.displayOrder ?? 0);

  /* ===== السلايدر (RTL: التالي ناحية الشمال) ===== */
  const bar = document.createElement('div');
  bar.className = 'sol-bar';
  bar.innerHTML = '<i></i>';
  nav.prepend(bar);
  const thumb = bar.firstChild;
  const max = () => track.scrollWidth - track.clientWidth;
  const pos = () => Math.abs(track.scrollLeft);

  function update() {
    nav.hidden = max() < 5;
    const size = track.clientWidth / track.scrollWidth * 100;
    thumb.style.width = size + '%';
    thumb.style.right = (max() > 0 ? pos() / max() * (100 - size) : 0) + '%';
  }
  /* لما يوصل للآخر يلف من الأول، والعكس */
  function move(step) {
    const card = track.firstElementChild;
    if (!card) return;
    if (step > 0 && pos() > max() - 5) track.scrollTo({ left: 0, behavior: 'smooth' });
    else if (step < 0 && pos() < 5) track.scrollTo({ left: -max(), behavior: 'smooth' });
    else track.scrollBy({ left: -step * (card.offsetWidth + 20), behavior: 'smooth' });
  }

  /* حركة تلقائية، وبتقف مع الماوس أو اللمس أو الكيبورد أو لو السيكشن مش ظاهر */
  const section = track.closest('.sol');
  const reduced = matchMedia('(prefers-reduced-motion: reduce)').matches;
  let timer, hover = false, visible = false;
  function auto() {
    clearInterval(timer);
    if (!reduced && !hover && visible) timer = setInterval(() => { if (!document.hidden) move(1); }, 3500);
  }
  const pause = (state) => { hover = state; auto(); };
  section.addEventListener('mouseenter', () => pause(true));
  section.addEventListener('mouseleave', () => pause(false));
  section.addEventListener('focusin', () => pause(true));
  section.addEventListener('focusout', () => pause(false));
  track.addEventListener('touchstart', () => pause(true), { passive: true });
  track.addEventListener('touchend', () => setTimeout(() => pause(false), 3000));
  new IntersectionObserver(([e]) => { visible = e.isIntersecting; auto(); }, { threshold: .4 }).observe(track);

  prev.onclick = () => move(-1);
  next.onclick = () => move(1);

  /* سحب بالماوس */
  let x = null, start = 0, moved = false;
  track.addEventListener('pointerdown', (e) => {
    moved = false;
    if (e.pointerType !== 'mouse' || e.button !== 0) return;
    x = e.clientX; start = track.scrollLeft;
  });
  addEventListener('pointermove', (e) => {
    if (x === null) return;
    if (Math.abs(e.clientX - x) > 5) { moved = true; track.style.scrollSnapType = 'none'; }
    if (moved) track.scrollLeft = start - (e.clientX - x);
  });
  addEventListener('pointerup', () => { x = null; track.style.scrollSnapType = ''; });
  track.addEventListener('dragstart', (e) => e.preventDefault());

  /* الكارت كله رابط، والسحب ما يفتحش الصفحة */
  track.addEventListener('click', (e) => {
    if (moved) { e.preventDefault(); moved = false; return; }
    const card = e.target.closest('.sol-card');
    if (!card || e.target.closest('a')) return;
    location.href = card.querySelector('.sol-go')?.getAttribute('href') || pageFor(card.textContent);
  });

  track.addEventListener('scroll', update, { passive: true });
  addEventListener('resize', update);
  update();

  /* ===== الخدمات من لوحة التحكم ===== */
  fetch('/api/services')
    .then((r) => { if (!r.ok) throw new Error(r.status); return r.json(); })
    .then((data) => {
      const list = Array.isArray(data) ? data : data.services || data.data || data.rows || [];
      if (!list.length) return;
      track.innerHTML = [...list].sort((a, b) => order(a) - order(b)).map((s, i) => {
        const title = s.title || s.name || '';
        const image = src(s.image || s.imageUrl || s.image_url);
        const href = esc(pageFor(title + ' ' + (s.tag || '')));
        if (i % 3 === 1 && image) {
          return `<a class="sol-card sol-photo" href="${href}"><img src="${esc(image)}" alt="${esc(title)}" loading="lazy"><span>${esc(title)}</span></a>`;
        }
        return `<a class="sol-card ${i % 3 === 2 ? 'sol-light' : 'sol-dark'}" href="${href}">
          <span class="sol-icon"><i class="fa-solid ${icons[i % icons.length]}"></i></span>
          <h3>${esc(title)}</h3>
          <p>${esc(s.description)}</p>
          <div class="sol-foot"><small>${esc(s.tag)}</small><span class="sol-go"><i class="fa-solid fa-arrow-left"></i></span></div></a>`;
      }).join('');
      update();
    })
    .catch((e) => console.error('services:', e));
})();