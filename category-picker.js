/* صورة التصنيف من صور المنتجات: اختار من 1 لـ 4 صور وتتجمع في صورة واحدة.
   بيشتغل فوق admin.js من غير أي تعديل فيه. */
(() => {
  'use strict';
  const modal = document.getElementById('categoryModal');
  const form = document.getElementById('categoryForm');
  const input = document.getElementById('categoryImage');
  const preview = document.getElementById('categoryImagePreview');
  const idField = document.getElementById('categoryId');
  if (!modal || !form || !input) return;

  const style = document.createElement('style');
  style.textContent = `
    .cat-card-img{object-fit:contain!important;background:#f3f5fb}
    #categoryModal .modal-box{max-height:90vh;overflow-y:auto}
    .pk{margin:12px 0}
    .pk-head{display:flex;justify-content:space-between;align-items:center;gap:8px;flex-wrap:wrap;font-weight:700}
    .pk-head button{border:1px solid #204BB0;background:none;color:#204BB0;border-radius:8px;padding:6px 14px;font:inherit;font-size:13px;cursor:pointer}
    .pk-note{font-size:12px;color:#6b7280;margin:6px 0}
    .pk-grid{display:grid;grid-template-columns:repeat(4,1fr);gap:8px;max-height:230px;overflow-y:auto}
    .pk-item{position:relative;aspect-ratio:1;padding:0;border:2px solid transparent;border-radius:10px;overflow:hidden;cursor:pointer;background:#eee}
    .pk-item img{width:100%;height:100%;object-fit:cover;display:block}
    .pk-item[aria-pressed="true"]{border-color:#204BB0}
    .pk-item[aria-pressed="true"]::after{content:attr(data-n);position:absolute;top:4px;right:4px;width:22px;height:22px;border-radius:50%;background:#204BB0;color:#fff;font-size:12px;line-height:22px}`;
  document.head.appendChild(style);

  const box = document.createElement('div');
  box.className = 'pk';
  box.innerHTML = '<div class="pk-head"><span>أو اعمل الصورة من صور المنتجات</span><button type="button">اختار تلقائي</button></div><p class="pk-note" role="status"></p><div class="pk-grid"></div>';
  form.querySelector('button[type="submit"]').before(box);
  const note = box.querySelector('.pk-note');
  const grid = box.querySelector('.pk-grid');
  const auto = box.querySelector('.pk-head button');

  let items = [], picked = [], ticket = 0, openFor = null;

  const src = (v) => !v ? '' : /^(https?:|data:|blob:)/i.test(v) ? v : '/uploads/' + encodeURIComponent(String(v).split(/[\\/]/).pop());
  const catOf = (p) => {
    const c = p.categoryId ?? p.CategoryId ?? p.category_id ?? p.Category ?? p.category;
    return c && typeof c === 'object' ? c.id ?? c._id : c;
  };

  async function allProducts() {
    const out = [];
    for (let page = 1; page <= 50; page++) {
      const res = await fetch(`/api/products?page=${page}&limit=100`, { headers: { Authorization: 'Bearer ' + (localStorage.getItem('rw_admin_token') || '') } });
      if (!res.ok) throw new Error(res.status);
      const d = await res.json();
      out.push(...(Array.isArray(d) ? d : d.products || d.data || []));
      if (Array.isArray(d) || page >= (d.totalPages || 1)) break;
    }
    return out;
  }

  const loadImg = (url) => new Promise((ok, fail) => {
    const img = new Image();
    img.crossOrigin = 'anonymous';
    img.onload = () => ok(img);
    img.onerror = fail;
    img.src = url;
  });

  function setFile(file) {
    const dt = new DataTransfer();
    if (file) dt.items.add(file);
    input.files = dt.files;
    if (file) input.dispatchEvent(new Event('change'));
  }

  /* تجميع الصور المختارة في صورة مربعة واحدة */
  async function compose() {
    const mine = ++ticket;
    const save = form.querySelector('button[type="submit"]');
    if (!picked.length) { setFile(null); preview.src = ''; preview.style.display = 'none'; save.disabled = false; return; }
    save.disabled = true;
    try {
      const imgs = await Promise.all(picked.map(loadImg));
      if (mine !== ticket) return;
      const S = 1000, g = 10, h = (S - g) / 2;
      const cells = [[[0, 0, S, S]], [[0, 0, h, S], [h + g, 0, h, S]], [[0, 0, S, h], [0, h + g, h, h], [h + g, h + g, h, h]],
        [[0, 0, h, h], [h + g, 0, h, h], [0, h + g, h, h], [h + g, h + g, h, h]]][imgs.length - 1];
      const canvas = document.createElement('canvas');
      canvas.width = canvas.height = S;
      const ctx = canvas.getContext('2d');
      ctx.fillStyle = '#fff';
      ctx.fillRect(0, 0, S, S);
      imgs.forEach((img, i) => {
        const [x, y, w, ht] = cells[i];
        const k = Math.max(w / img.naturalWidth, ht / img.naturalHeight);
        const sw = w / k, sh = ht / k;
        ctx.drawImage(img, (img.naturalWidth - sw) / 2, (img.naturalHeight - sh) / 2, sw, sh, x, y, w, ht);
      });
      const blob = await new Promise((ok) => canvas.toBlob(ok, 'image/jpeg', 0.9));
      if (mine !== ticket) return;
      setFile(new File([blob], `category-${Date.now()}.jpg`, { type: 'image/jpeg' }));
      note.textContent = 'شوف المعاينة، ولو عاجباك اضغط «حفظ التصنيف».';
      save.disabled = false;
    } catch (e) {
      if (mine !== ticket) return;
      setFile(null);
      note.textContent = 'في صورة مش راضية تتحمّل، جرّب صورة غيرها.';
      save.disabled = false;
    }
  }

  function mark() {
    grid.querySelectorAll('.pk-item').forEach((b) => {
      const i = picked.indexOf(b.dataset.src);
      b.setAttribute('aria-pressed', i >= 0);
      b.dataset.n = i + 1;
    });
  }

  async function open() {
    picked = []; items = []; ticket++;
    const current = (openFor = idField.value);
    grid.innerHTML = '';
    form.querySelector('button[type="submit"]').disabled = false;
    note.textContent = 'جاري تحميل صور المنتجات…';
    try {
      const products = await allProducts();
      if (current !== openFor) return;
      const own = products.filter((p) => current && String(catOf(p)) === String(current));
      const list = own.length ? own : products;
      items = [...new Set(list.map((p) => src(p.image || p.imageUrl)).filter(Boolean))];
      note.textContent = !items.length ? 'مفيش صور منتجات لسه.'
        : own.length ? 'صور منتجات القسم ده. اختار من 1 لـ 4.'
        : 'القسم ده مفيهوش منتجات بصور، فدي صور كل المنتجات. اختار اللي يليق.';
      grid.innerHTML = '';
      items.forEach((url) => {
        const b = document.createElement('button');
        b.type = 'button';
        b.className = 'pk-item';
        b.dataset.src = url;
        b.setAttribute('aria-pressed', 'false');
        const img = document.createElement('img');
        img.src = url; img.alt = ''; img.loading = 'lazy';
        img.onerror = () => { b.remove(); items = items.filter((u) => u !== url); };
        b.appendChild(img);
        b.addEventListener('click', () => {
          const i = picked.indexOf(url);
          if (i >= 0) picked.splice(i, 1);
          else if (picked.length < 4) picked.push(url);
          else { note.textContent = 'أقصى حاجة 4 صور.'; return; }
          mark(); compose();
        });
        grid.appendChild(b);
      });
    } catch (e) {
      note.textContent = 'تعذر تحميل المنتجات.';
    }
  }

  auto.addEventListener('click', () => { picked = items.slice(0, 4); mark(); compose(); });
  /* لو رفعت ملف بإيدك يلغي الاختيار */
  input.addEventListener('change', (e) => { if (e.isTrusted) { picked = []; ticket++; mark(); form.querySelector('button[type="submit"]').disabled = false; } });

  let wasOpen = false;
  new MutationObserver(() => {
    const isOpen = modal.classList.contains('active');
    if (isOpen && !wasOpen) open();
    wasOpen = isOpen;
  }).observe(modal, { attributes: true, attributeFilter: ['class'] });
})();