(function () {
  "use strict";
  const id = new URLSearchParams(location.search).get("id");
  const page = document.getElementById("productDetailsPage");
  if (!id || !page) return;
  let token = null;
  try { token = localStorage.getItem("rw_admin_token"); } catch (e) {}
  const url = p => (/^https?:/i.test(p) ? p : "/uploads/" + p.split(/[\\/]/).pop());
  const style = document.createElement("style");
  style.textContent = ".pd-description{white-space:pre-line}.pd-thumbs{display:flex;flex-wrap:wrap;gap:8px;margin-top:12px}.pd-thumbs span{position:relative}.pd-thumbs img{width:76px!important;height:76px!important;object-fit:cover;border-radius:8px;cursor:pointer;border:2px solid transparent}.pd-thumbs img.on{border-color:#b8860b}.pd-thumbs button{position:absolute;top:0;right:0;border:0;border-radius:50%;cursor:pointer}";
  document.head.appendChild(style);

  async function show(media) {
    const main = media.querySelector("img");
    const first = main.getAttribute("src");
    const list = await (await fetch(`/api/products/${id}/images`)).json();
    media.querySelectorAll(".pd-thumbs, .pd-upload").forEach(e => e.remove());
    const box = document.createElement("div");
    box.className = "pd-thumbs";
    [{ image: null }, ...list].forEach((row, i) => {
      const item = document.createElement("span");
      const img = document.createElement("img");
      img.src = row.image ? url(row.image) : first;
      img.alt = "";
      img.loading = "lazy";
      if (!i) img.className = "on";
      img.onclick = () => {
        main.src = img.src;
        box.querySelectorAll("img").forEach(e => e.classList.toggle("on", e === img));
      };
      item.appendChild(img);
      if (token && row.image) {
        const del = document.createElement("button");
        del.textContent = "×";
        del.onclick = async () => {
          const res = await fetch(`/api/products/${id}/images/${row.id}`, { method: "DELETE", headers: { Authorization: "Bearer " + token } });
          if (res.ok) { main.src = first; show(media); }
        };
        item.appendChild(del);
      }
      box.appendChild(item);
    });
    media.appendChild(box);
    if (!token) return;
    const input = document.createElement("input");
    input.type = "file";
    input.multiple = true;
    input.accept = "image/jpeg,image/png,image/webp";
    input.className = "pd-upload";
    input.title = "إضافة صور";
    input.onchange = async () => {
      const form = new FormData();
      [...input.files].forEach(f => form.append("images", f));
      const res = await fetch(`/api/products/${id}/images`, { method: "POST", headers: { Authorization: "Bearer " + token }, body: form });
      if (res.ok) { main.src = first; show(media); }
    };
    media.appendChild(input);
  }

  const watcher = new MutationObserver(ready);
  function ready() {
    const media = page.querySelector(".pd-media");
    if (media) { watcher.disconnect(); show(media); }
  }
  watcher.observe(page, { childList: true, subtree: true });
  ready();
})();
