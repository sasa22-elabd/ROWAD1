(function () {
  "use strict";
  const id = new URLSearchParams(location.search).get("id");
  const page = document.getElementById("productDetailsPage");
  if (!id || !page) return;
  const url = p => (/^https?:/i.test(p) ? p : "/uploads/" + p.split(/[\\/]/).pop());
  const P = "#productDetailsPage ";
  const style = document.createElement("style");
  style.textContent = `
${P}.pd-media{aspect-ratio:auto;max-height:none;overflow:visible;position:static;background:transparent;min-width:0}
${P}.pd-stage{position:relative;aspect-ratio:1;background:var(--card);border-radius:8px;overflow:hidden}
${P}.pd-stage>img{width:100%;height:100%;object-fit:contain;display:block}
${P}.pd-arrow{position:absolute;top:50%;transform:translateY(-50%);width:42px;height:42px;border:0;border-radius:50%;background:rgba(0,0,0,.55);color:#fff;font-size:24px;cursor:pointer}
${P}.pd-prev{right:10px}${P}.pd-next{left:10px}
${P}.pd-thumbs{display:flex;gap:8px;margin-top:10px;overflow-x:auto;padding-bottom:6px}
${P}.pd-thumbs img{width:76px;height:76px;flex:none;object-fit:cover;border-radius:8px;cursor:pointer;border:3px solid transparent;opacity:.65}
${P}.pd-thumbs img.on{border-color:#b8860b;opacity:1}`;
  document.head.appendChild(style);

  async function show(media) {
    const main = media.querySelector("img");
    const res = await fetch(`/api/products/${id}/images`);
    if (!res.ok) return;
    const text = page.querySelector(".pd-description");
    if (text) { text.style.whiteSpace = "pre-line"; text.textContent = text.textContent.split(" | ").join("\n"); }
    const list = [main.getAttribute("src"), ...(await res.json()).map(r => url(r.image))];
    const stage = document.createElement("div");
    stage.className = "pd-stage";
    stage.appendChild(main);
    media.appendChild(stage);
    if (list.length < 2) return;

    const bar = document.createElement("div");
    bar.className = "pd-thumbs";
    let current = 0;
    const thumbs = list.map((src, i) => {
      const img = document.createElement("img");
      img.src = src;
      img.alt = "";
      img.onclick = () => go(i);
      bar.appendChild(img);
      return img;
    });
    function go(i) {
      current = (i + list.length) % list.length;
      main.src = list[current];
      thumbs.forEach((t, n) => t.classList.toggle("on", n === current));
      const t = thumbs[current];
      bar.scrollBy({ left: t.getBoundingClientRect().left - bar.getBoundingClientRect().left - bar.clientWidth / 2 + 38, behavior: "smooth" });
    }
    [["pd-prev", "›", -1], ["pd-next", "‹", 1]].forEach(([cls, label, step]) => {
      const b = document.createElement("button");
      b.type = "button";
      b.dir = "ltr";
      b.className = "pd-arrow " + cls;
      b.textContent = label;
      b.onclick = () => go(current + step);
      stage.appendChild(b);
    });
    let x = null;
    stage.addEventListener("touchstart", e => (x = e.touches[0].clientX), { passive: true });
    stage.addEventListener("touchend", e => {
      const d = e.changedTouches[0].clientX - x;
      if (Math.abs(d) > 40) go(current + (d > 0 ? 1 : -1));
    });
    media.appendChild(bar);
    thumbs[0].className = "on";
    let paused = false;
    media.onmouseenter = () => (paused = true);
    media.onmouseleave = () => (paused = false);
    setInterval(() => { if (!paused && !document.hidden) go(current + 1); }, 3500);
  }

  const watcher = new MutationObserver(ready);
  function ready() {
    const media = page.querySelector(".pd-media");
    if (media) { watcher.disconnect(); show(media); }
  }
  watcher.observe(page, { childList: true, subtree: true });
  ready();
})();
