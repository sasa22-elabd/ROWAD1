/* محرر مرئي لتبويب "صفحات الموقع": اضغط على النص أو الصورة وعدّل — يتربط بعد content-admin.js */
(() => {
  const $ = (id) => document.getElementById(id);
  const panel = $('tab-pages');
  const fields = $('pageFields');
  if (!panel || !fields) return;

  document.head.insertAdjacentHTML('beforeend', `<style>
    .pv-grid{display:grid;grid-template-columns:minmax(0,1fr);gap:18px;align-items:start}
    .pv-grid #pageFields{display:none;max-height:82vh;overflow:auto}
    .pv-grid.pv-list{grid-template-columns:340px minmax(0,1fr)}
    .pv-grid.pv-list #pageFields{display:block}
    .pv-box{position:sticky;top:12px;min-width:0}
    .pv-tools .pv-save{background:#159447;border-color:#159447;color:#fff;font-weight:800;padding-inline:30px}
    .pv-grid.pv-full{position:fixed;inset:0;z-index:9000;background:var(--bg,#f6f7f9);padding:12px;align-content:start}
    .pv-grid.pv-full .pv-box{position:static}
    .pv-grid.pv-full .pv-view{height:calc(100vh - 100px)}
    .pv-grid.pv-full #pageFields{max-height:calc(100vh - 24px)}
    .pv-hint{margin-inline-start:auto;align-self:center;font-size:14px;opacity:.75}
    .pv-tools{display:flex;flex-wrap:wrap;gap:8px;margin-bottom:8px}
    .pv-tools button{padding:8px 18px;border-radius:8px;border:1px solid var(--border);background:#fff}
    .pv-tools button[aria-pressed="true"]{background:#204BB0;color:#fff}
    .pv-view{height:82vh;overflow:hidden;border:1px solid var(--border);border-radius:12px;background:#fff;direction:ltr}
    .pv-view iframe{border:0;transform-origin:0 0;display:block}
    .page-field.pv-on{background:#EAF0FF;box-shadow:inset -4px 0 0 #204BB0}
    @media(max-width:1000px){.pv-grid.pv-list{grid-template-columns:minmax(0,1fr)}.pv-box{position:static;order:-1}}
  </style>`);

  const grid = Object.assign(document.createElement('div'), { className: 'pv-grid' });
  const box = Object.assign(document.createElement('div'), { className: 'pv-box' });
  box.innerHTML = `<div class="pv-tools"><button type="button" class="pv-save" data-save>حفظ</button><button type="button" data-full aria-pressed="false">ملء الشاشة</button><button type="button" data-w="1280" aria-pressed="true">كمبيوتر</button><button type="button" data-w="390" aria-pressed="false">موبايل</button><button type="button" data-list aria-pressed="false">كل الخانات</button><span class="pv-hint">اضغط على أي نص أو صورة علشان تغيّرها، وبعدين احفظ.</span></div>
    <div class="pv-view"><iframe title="معاينة الصفحة"></iframe></div>`;
  fields.before(grid);
  grid.append(fields, box);

  const view = box.querySelector('.pv-view');
  const frame = box.querySelector('iframe');
  let width = 1280;

  const fit = () => {
    if (!view.clientWidth) return;
    const scale = Math.min(1, view.clientWidth / width);
    frame.style.width = width + 'px';
    frame.style.height = view.clientHeight / scale + 'px';
    frame.style.transform = `scale(${scale})`;
  };
  new ResizeObserver(fit).observe(view);
  box.querySelectorAll('[data-w]').forEach((b) => (b.onclick = () => {
    width = Number(b.dataset.w);
    box.querySelectorAll('[data-w]').forEach((x) => x.setAttribute('aria-pressed', x === b));
    fit();
  }));

  const listButton = box.querySelector('[data-list]');
  const showList = (on) => {
    grid.classList.toggle('pv-list', on);
    listButton.setAttribute('aria-pressed', on);
  };
  listButton.onclick = () => showList(!grid.classList.contains('pv-list'));

  /* سطر الحالة: بيقول إيه اللي شغال وإيه اللي لأ */
  const hint = box.querySelector('.pv-hint');
  const say = (text) => { hint.textContent = text; };
  say('المحرر الجديد جاهز، مستني خانات الصفحة…');

  const fullButton = box.querySelector('[data-full]');
  fullButton.onclick = () => {
    const on = grid.classList.toggle('pv-full');
    fullButton.textContent = on ? 'خروج من ملء الشاشة' : 'ملء الشاشة';
    fullButton.setAttribute('aria-pressed', on);
    document.body.style.overflow = on ? 'hidden' : '';
    fit();
  };

  // الحفظ بيتم بنفس زرار اللوحة، ونتيجته بتظهر هنا
  box.querySelector('[data-save]').onclick = () => $('pageSave')?.click();
  const result = $('pageError');
  if (result) new MutationObserver(() => result.textContent.trim() && say(result.textContent.trim()))
    .observe(result, { childList: true, characterData: true, subtree: true });

  const clean = (s) => String(s || '').replace(/<[^>]*>/g, '').replace(/\s+/g, '');
  const path = (s) => String(s || '').replace(/^\.?\//, '');

  /* بنغيّر النص بس، من غير ما نمسح الأيقونات أو العناصر اللي جوه */
  function setText(el, value) {
    const wrap = el.querySelector(':scope > [data-pv]');
    if (wrap) { wrap.textContent = value + ' '; return; }
    const nodes = [...el.childNodes].filter((n) => n.nodeType === 3 && n.textContent.trim());
    if (el.children.length && nodes.length === 1) nodes[0].textContent = value + ' ';
    else el.textContent = value;
  }

  /* بنربط كل خانة بالعنصر اللي قيمته زيها في الصفحة */
  function link() {
    const doc = frame.contentDocument;
    if (!doc?.body) return say('الصفحة مش راضية تتفتح جوه اللوحة.');
    doc.head.insertAdjacentHTML('beforeend', `<style>
      [data-ed]{outline:2px dashed rgba(32,75,176,.55)!important;outline-offset:2px;cursor:pointer!important}
      [data-ed]:hover{outline:3px solid #204BB0!important;background-color:rgba(32,75,176,.08)}
      [data-ed].pv-on,[contenteditable]{outline:4px solid #F5A914!important;cursor:text!important}
      .rv-wait,.sr,.scroll-reveal,.scroll-reveal-item,.rv{opacity:1!important;translate:none!important;filter:none!important}
    </style>`);

    const images = [...doc.querySelectorAll('img')];
    const texts = [...doc.body.querySelectorAll('h1,h2,h3,h4,p,a,button,li,span,b,strong,small,summary,div')]
      .filter((el) => !el.closest('.site-header,.mobile-nav,footer'));
    const map = new Map();
    let editing = null;

    /* بنرجّع الجزء اللي ينفع يتكتب فيه، أو null لو النص متنسّق ولازم يتعدل من الخانة */
    function editable(el, value) {
      if (/<[^>]+>/.test(value)) return null;
      if (!el.children.length) return el;
      const wrapped = el.querySelector(':scope > [data-pv]');
      if (wrapped) return wrapped;
      const nodes = [...el.childNodes].filter((n) => n.nodeType === 3 && n.textContent.trim());
      if (nodes.length !== 1 || clean(nodes[0].textContent) !== clean(value)) return null;
      const span = doc.createElement('span');
      span.dataset.pv = '';
      nodes[0].replaceWith(span);
      span.append(nodes[0]);
      return span;
    }

    function startEditing(el, input) {
      const target = editable(el, input.value);
      if (!target) return false;
      const before = input.value;
      const write = (value) => { input.value = value; input.dispatchEvent(new Event('input', { bubbles: true })); };
      const onInput = () => write(target.innerText.replace(/\u00a0/g, ' ').trim());
      const onKey = (e) => {
        e.stopPropagation();
        if (e.key === 'Escape') { target.textContent = before; write(before); target.blur(); }
        else if (e.key === 'Enter' && !(e.shiftKey && input.tagName === 'TEXTAREA')) { e.preventDefault(); target.blur(); }
      };
      editing = target;
      target.setAttribute('contenteditable', 'plaintext-only');
      if (target.contentEditable !== 'plaintext-only') target.setAttribute('contenteditable', 'true');
      target.addEventListener('input', onInput);
      target.addEventListener('keydown', onKey);
      target.addEventListener('blur', () => {
        target.removeAttribute('contenteditable');
        target.removeEventListener('input', onInput);
        target.removeEventListener('keydown', onKey);
        editing = null;
      }, { once: true });
      target.focus();
      doc.getSelection().selectAllChildren(target);
      return true;
    }

    // لو أكتر من عنصر بنفس النص (زي div جواه p) بناخد الأعمق
    const findText = (value) => {
      const wanted = clean(value);
      const same = (t) => clean(t.textContent) === wanted;
      return wanted && texts.find((t) => !t.dataset.ed && same(t) && ![...t.querySelectorAll('*')].some(same));
    };

    fields.querySelectorAll('.page-field').forEach((row, i) => {
      const input = row.querySelector('textarea, input');
      input.dataset.start ??= input.value;
      const isImage = Boolean(row.querySelector('input[type="file"]'));
      const el = isImage
        ? images.find((img) => !img.dataset.ed && path(img.getAttribute('src')) === path(input.dataset.start))
        : findText(input.dataset.start);
      if (!el) return;
      el.dataset.ed = i;
      map.set(String(i), row);
      const update = () => {
        if (editing && el.contains(editing)) return; // بتكتب فيه دلوقتي
        if (isImage) el.src = /^(https?:|\/)/.test(input.value) ? input.value : '/' + input.value;
        else setText(el, input.value);
      };
      // الصورة المرفوعة بتتكتب في الخانة من غير حدث، فبنتابع معاينتها
      const thumb = row.querySelector('img');
      if (thumb) new MutationObserver(update).observe(thumb, { attributes: true, attributeFilter: ['src'] });
      input.addEventListener('input', update);
      if (input.value !== input.dataset.start) update();
      input.addEventListener('focus', () => {
        doc.querySelectorAll('.pv-on').forEach((x) => x.classList.remove('pv-on'));
        el.classList.add('pv-on');
        el.scrollIntoView({ block: 'center', behavior: 'smooth' });
      });
    });

    doc.addEventListener('click', (e) => {
      e.preventDefault();
      e.stopPropagation();
      if (editing?.contains(e.target)) return;
      // elementsFromPoint علشان نوصل للصورة حتى لو فوقها طبقة
      const hit = doc.elementsFromPoint(e.clientX, e.clientY).find((x) => x.closest('[data-ed]'));
      const el = hit?.closest('[data-ed]');
      const row = el && map.get(el.dataset.ed);
      if (!row) return say('العنصر ده مالوش خانة في اللوحة.');
      const file = row.querySelector('input[type="file"]');
      if (file) return file.click();
      if (startEditing(el, row.querySelector('textarea, input'))) return;
      // نص متنسّق: بنفتح خانته في القائمة
      showList(true);
      $('pageSearch').value = '';
      $('pageSearch').dispatchEvent(new Event('input'));
      fields.querySelectorAll('.pv-on').forEach((x) => x.classList.remove('pv-on'));
      const group = row.closest('details');
      if (group) group.open = true;
      row.classList.add('pv-on');
      row.scrollIntoView({ block: 'center', behavior: 'smooth' });
      row.querySelector('textarea, input').focus({ preventScroll: true });
    }, true);

    say(map.size
      ? `تقدر تعدّل ${map.size} عنصر: اضغط على أي واحد حواليه إطار، وبعدين احفظ.`
      : `ولا عنصر اتربط (الخانات: ${fields.querySelectorAll('.page-field').length}، الصفحة: ${doc.location.pathname}).`);
  }

  // المحتوى اللي بيتحمل من الـ API محتاج لحظة بعد فتح الصفحة
  frame.addEventListener('load', () => setTimeout(link, 1500));
  const open = () => {
    if (!fields.querySelector('.page-field')) return;
    say('بفتح الصفحة…');
    frame.src = '/' + $('pageSelect').value + '?preview=' + Date.now();
    fit();
  };
  new MutationObserver(open).observe(fields, { childList: true });
  open(); // لو الخانات اتحمّلت قبل السكريبت
})();