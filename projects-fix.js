/* يشغّل سلايدر "مشاريعنا" في الرئيسية وصفحة كل المشاريع projects.html */
(() => {
  const pick = (o, keys) => keys.map((k) => o[k]).find((v) => v !== undefined && v !== null && v !== '');

  function normalize(p) {
    let image = pick(p, ['image', 'coverImage', 'imageUrl', 'image_url', 'img', 'cover', 'thumbnail', 'photo', 'images']);
    if (Array.isArray(image)) image = image[0];
    if (image && typeof image === 'object') image = image.url || image.src;
    let category = pick(p, ['tag', 'category', 'categoryName', 'category_name', 'type']);
    if (category && typeof category === 'object') category = category.name || category.title;
    image = String(image || '');
    if (image && !/^(https?:|data:)/i.test(image)) image = '/uploads/' + image.replace(/^\/?(uploads\/)?/, '');
    return {
      id: p.id ?? p._id,
      gallery: [p.images, p.gallery].filter(Array.isArray).flat()
        .map((v) => String((v && (v.url || v.path || v.src)) || (typeof v === 'string' ? v : '')))
        .filter(Boolean)
        .map((v) => (/^(https?:|data:)/i.test(v) ? v : '/uploads/' + v.replace(/^\/?(uploads\/)?/, ''))),
      image,
      title: pick(p, ['title', 'name']) || 'مشروع',
      category: category || '',
      description: pick(p, ['description', 'desc', 'details']) || ''
    };
  }

  const load = () => fetch('/api/projects')
    .then((r) => { if (!r.ok) throw new Error(r.status); return r.json(); })
    .then((d) => (Array.isArray(d) ? d : d.projects || d.data || d.rows || d.items || []).map(normalize));

  const el = (tag, className, text) => {
    const node = document.createElement(tag);
    if (className) node.className = className;
    if (text) node.textContent = text;
    return node;
  };

  let modal;
  function open(project) {
    if (!modal) {
      modal = el('dialog', 'pf-modal');
      modal.addEventListener('click', (e) => { if (e.target === modal || e.target.closest('.pf-close')) modal.close(); });
      document.body.append(modal);
    }
    const close = el('button', 'pf-close', '×');
    close.setAttribute('aria-label', 'إغلاق');
    const img = el('img'); img.src = project.image; img.alt = project.title;
    const info = el('div');
    info.append(el('h3', '', project.title), el('p', '', project.description || project.category));
    modal.replaceChildren(close, img, info);
    modal.showModal();
  }

  function card(project, extraClass) {
    const button = el('button', 'pf-card ' + (extraClass || ''));
    button.type = 'button';
    if (project.id != null) button.dataset.id = project.id;
    const img = el('img'); img.src = project.image; img.alt = project.title; img.loading = 'lazy';
    const text = el('span', 'pf-text');
    text.append(el('small', '', project.category), el('b', '', project.title));
    button.append(img, text);
    /* نفتح صفحة تفاصيل المشروع، ولو ملوش رقم نكبّر الصورة */
    button.addEventListener('click', () => {
      if (project.id != null) location.href = 'project-details.html?id=' + encodeURIComponent(project.id);
      else open(project);
    });
    return button;
  }

  /* ===== السلايدر في الرئيسية ===== */
  const track = document.getElementById('projectsTrack');
  if (track) {
    const slider = track.parentElement;
    const step = () => (track.firstElementChild ? track.firstElementChild.offsetWidth + 20 : slider.clientWidth);

    /* ننسخ الزرارين علشان نشيل أي أوامر قديمة عليهم وما يتحركوش مرتين */
    [['.slider-next', -1], ['.slider-prev', 1]].forEach(([selector, direction]) => {
      const old = document.querySelector('.projects-slider-wrapper ' + selector);
      if (!old) return;
      const button = old.cloneNode(true);
      old.replaceWith(button);
      button.addEventListener('click', () => {
        const max = slider.scrollWidth - slider.clientWidth;
        const at = Math.abs(slider.scrollLeft);
        /* في العربي (RTL) السكرول لقدّام قيمته بالسالب */
        if (direction === -1 && at >= max - 5) slider.scrollTo({ left: 0, behavior: 'smooth' });
        else if (direction === 1 && at <= 5) slider.scrollTo({ left: -max, behavior: 'smooth' });
        else slider.scrollBy({ left: direction * step(), behavior: 'smooth' });
      });
    });

    /* السحب بالماوس (اللمس شغال لوحده) */
    let startX = null, startScroll = 0, moved = false;
    slider.addEventListener('pointerdown', (e) => {
      if (e.pointerType !== 'mouse' || e.button !== 0) return;
      startX = e.clientX; startScroll = slider.scrollLeft; moved = false;
    });
    addEventListener('pointermove', (e) => {
      if (startX === null) return;
      if (Math.abs(e.clientX - startX) > 5) { moved = true; slider.classList.add('dragging'); }
      if (moved) slider.scrollLeft = startScroll - (e.clientX - startX);
    });
    addEventListener('pointerup', () => { startX = null; slider.classList.remove('dragging'); });
    slider.addEventListener('click', (e) => { if (moved) { e.preventDefault(); e.stopPropagation(); moved = false; } }, true);

    /* لو projects.js ما عرضش حاجة، نعرض المشاريع بنفسنا */
    setTimeout(() => {
      if (track.querySelector('img')) return;
      load()
        .then((list) => track.replaceChildren(...list.map((p) => card(p, 'project-card'))))
        .catch((error) => console.warn('مشكلة في تحميل المشاريع /api/projects', error));
    }, 1500);
  }

  /* ===== صفحة كل المشاريع ===== */
  const grid = document.getElementById('allProjects');
  if (grid) {
    const filters = document.getElementById('projectFilters');
    const message = (text) => grid.replaceChildren(el('p', 'pf-empty', text));
    load().then((list) => {
      if (!list.length) return message('لسه مفيش مشاريع مضافة.');
      const show = (category) => {
        grid.replaceChildren(...list.filter((p) => !category || p.category === category).map((p) => card(p)));
        filters.querySelectorAll('button').forEach((b) => b.setAttribute('aria-pressed', String(b.dataset.category === category)));
      };
      const categories = [...new Set(list.map((p) => p.category).filter(Boolean))];
      if (categories.length > 1) {
        ['', ...categories].forEach((category) => {
          const button = el('button', '', category || 'الكل');
          button.type = 'button';
          button.dataset.category = category;
          button.addEventListener('click', () => show(category));
          filters.append(button);
        });
      }
      show('');
    }).catch((error) => {
      console.warn(error);
      message('تعذر تحميل المشاريع، حاول تحدّث الصفحة.');
    });
  }

  /* ===== صفحة تفاصيل المشروع project-details.html?id= ===== */
  if (document.getElementById('projectDetail')) {
    const $ = (id) => document.getElementById(id);
    const wanted = new URLSearchParams(location.search).get('id');
    load().then((list) => {
      const project = list.find((p) => String(p.id) === wanted);
      if (!project) { $('pdTitle').textContent = 'المشروع غير موجود'; return; }
      document.title = project.title + ' | رواد الظل';
      $('pdTitle').textContent = project.title;
      $('pdTag').textContent = project.category;
      $('pdText').textContent = project.description || 'تواصل معنا لمعرفة تفاصيل المشروع.';
      const main = $('pdImage');
      const images = [...new Set([project.image, ...project.gallery].filter(Boolean))];
      const select = (src) => { main.src = src; main.alt = project.title; main.hidden = false; };
      if (images.length) select(images[0]);
      if (images.length > 1) {
        $('pdThumbs').replaceChildren(...images.map((src) => {
          const button = el('button');
          button.type = 'button';
          const img = el('img'); img.src = src; img.alt = '';
          button.append(img);
          button.addEventListener('click', () => select(src));
          return button;
        }));
      }
      $('pdRelated').replaceChildren(...list.filter((p) => p !== project).slice(0, 3).map((p) => card(p)));
    }).catch((error) => { console.warn(error); $('pdTitle').textContent = 'تعذر تحميل المشروع'; });
  }
})();