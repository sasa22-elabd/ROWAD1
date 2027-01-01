/* الهيدر: ثابت وظاهر دايمًا + الدارك مود بشد الحبل + مؤشر القائمة */
(() => {
  const root = document.documentElement;
  const header = document.querySelector('.site-header');
  const cord = document.getElementById('themeToggle');
  if (!header) return;

  const css = document.createElement('style');
  css.textContent = `
    body .site-header.site-header { position: fixed; top: 0; left: 0; right: 0; z-index: 2147483000 !important; transition: transform .35s ease; }
    /* القائمة الجانبية ونافذة الفيديو لازم يفضلوا فوق الهيدر علشان تعرف تقفلهم */
    body .mobile-nav, body .video-modal { z-index: 2147483100 !important; }
    /* الهيدر ثابت: يلغي أي إخفاء جاي من ملفات تانية */
    body .site-header.site-header { transform: none !important; translate: none !important; opacity: 1 !important; visibility: visible !important; display: block !important; }
    html[data-theme="dark"] { color-scheme: dark; }
    html[data-theme="dark"] body .mobile-nav { background: var(--card); color: var(--ink); }
    html[data-theme="dark"] body :is(.mobile-nav-head, .mobile-nav nav a) { border-color: var(--line); }
    html[data-theme="dark"] body :is(.mobile-cart-btn, .mobile-nav-head button) { background: var(--soft); color: var(--ink); }
    ::view-transition-old(root), ::view-transition-new(root) { animation: none; mix-blend-mode: normal; }
  `;
  document.head.appendChild(css);

  /* مساحة فوق الصفحة بطول الهيدر علشان ما يغطيش أولها */
  const space = () => { document.body.style.paddingTop = `${header.offsetHeight}px`; };
  space();
  addEventListener('resize', space);
  addEventListener('load', space);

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
    cord.addEventListener('click', () => {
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