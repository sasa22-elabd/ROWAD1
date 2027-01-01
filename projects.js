/* =========================================================
   رواد الظل | projects.js
   جلب المشاريع من لوحة التحكم وعرضها في سكشن "أحدث مشاريعنا"
========================================================= */

(function () {
  "use strict";

  const track = document.getElementById("projectsTrack");
  if (!track) return;

  function resolveImage(path) {
    if (!path) return "";
    if (/^(https?:|data:)/i.test(path)) return path;
    return "/uploads/" + path.replace(/^\/?(uploads\/)?/, "");
  }

  function buildCard(project) {
    const img = resolveImage(project.image || project.coverImage);

    return `
      <article class="project-card" data-id="${project.id ?? project._id ?? ""}" data-image="${img}">
        <img src="${img}" alt="${project.title || ""}">
        <div class="project-dark"></div>
        <div class="project-info">
          <span class="project-category">${project.tag || "مشاريعنا"}</span>
          <h3>${project.title || ""}</h3>
          <p>${project.description || ""}</p>
          <a href="#" class="project-button">
            تفاصيل المشروع
            <span>←</span>
          </a>
        </div>
      </article>
    `;
  }

  async function loadProjects() {
    try {
      const res = await fetch("/api/projects");
      const data = await res.json();

      const projects = Array.isArray(data) ? data : data.projects || data.data || data.rows || [];

      if (!projects.length) return; // سيبها فاضية أو حط كروت افتراضية لو حابب

      track.innerHTML = projects.map(buildCard).join("");

      // إعادة تفعيل أي سلايدر/تأثيرات hover بتتعلق بالكروت الجديدة
      document.dispatchEvent(new CustomEvent("projectsRendered"));
    } catch (err) {
      console.error("تعذر تحميل المشاريع:", err);
    }
  }

  loadProjects();
})();
/* الضغط على كارت المشروع يفتح صفحة تفاصيله */
(() => {
  const track = document.getElementById('projectsTrack');
  if (!track) return;
  const file = (v) => decodeURIComponent(String(v?.url || v?.path || v || '').split('?')[0].split('/').pop());
  const list = fetch('/api/projects').then((r) => r.json())
    .then((d) => (Array.isArray(d) ? d : d.projects || d.data || d.rows || [])).catch(() => []);
  let x = 0;
  track.style.cursor = 'pointer';
  track.addEventListener('pointerdown', (e) => { x = e.clientX; }, true);
  track.addEventListener('click', async (e) => {
    /* لو كان بيسحب السلايدر ما نفتحش */
    if (Math.abs(e.clientX - x) > 8) return;
    const card = e.target.closest('.project-card');
    if (!card) return;
    e.preventDefault();
    let id = card.dataset.id || card.dataset.projectId;
    if (!id) {
      const img = file(card.querySelector('img')?.getAttribute('src'));
      const p = (await list).find((o) => img && [o.image, o.coverImage].some((v) => file(v) === img));
      id = p && (p.id ?? p._id);
    }
    if (id != null) location.href = 'project-details.html?id=' + encodeURIComponent(id);
  });
})(); 