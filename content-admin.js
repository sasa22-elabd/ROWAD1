(() => {
  const $ = (id) => document.getElementById(id);
  const KINDS = { text: "نص", image: "صورة", alt: "وصف الصورة", link: "رابط", description: "وصف الصفحة في جوجل" };
  const TAGS = { h1: "عنوان رئيسي", h2: "عنوان", h3: "عنوان فرعي", p: "فقرة", a: "نص رابط أو زرار", button: "نص زرار", li: "عنصر قايمة", title: "عنوان التبويب" };
  const changes = new Map();
  let current = "";

  async function api(path, options = {}) {
    options.headers = { ...options.headers, Authorization: "Bearer " + localStorage.getItem("rw_admin_token") };
    const response = await fetch(path, options);
    const data = await response.json().catch(() => ({}));
    if (response.status === 401) $("logoutBtn").click();
    if (!response.ok) throw new Error(data.message || "حصل خطأ، حاول تاني");
    return data;
  }

  const fail = (err) => ($("pageError").textContent = err.message);

  function element(tag, props = {}, ...children) {
    const node = Object.assign(document.createElement(tag), props);
    node.append(...children);
    return node;
  }

  function fieldRow(field, index) {
    const id = "pf" + index;
    const long = field.kind === "text" || field.kind === "description";
    const input = element(long ? "textarea" : "input", { id, value: field.value, dir: ["image", "link"].includes(field.kind) ? "ltr" : "rtl" });
    if (long) input.rows = Math.min(5, Math.ceil(field.value.length / 80) || 1);
    else input.type = "text";

    const update = () => {
      const key = field.scope + "/" + field.key;
      if (input.value === field.value) changes.delete(key);
      else changes.set(key, { scope: field.scope, key: field.key, value: input.value });
    };
    input.oninput = update;

    const row = element("div", { className: "page-field" },
      element("label", { htmlFor: id, textContent: (field.kind === "text" && TAGS[field.tag]) || KINDS[field.kind] }), input);

    if (field.kind === "image") {
      const source = (value) => (/^(https?:|\/)/i.test(value) ? value : "/" + value);
      const preview = element("img", { src: source(field.value), alt: "", loading: "lazy" });
      const file = element("input", { type: "file", accept: "image/*" });
      file.setAttribute("aria-label", "ارفع صورة جديدة");
      file.onchange = async () => {
        if (!file.files[0]) return;
        const body = new FormData();
        body.append("image", file.files[0]);
        $("pageError").textContent = "جاري رفع الصورة...";
        try {
          const { url } = await api("/api/pages/image", { method: "PUT", body });
          input.value = preview.src = url;
          update();
          $("pageError").textContent = "الصورة اترفعت، اضغط حفظ التعديلات";
        } catch (err) {
          fail(err);
        }
      };
      input.addEventListener("change", () => (preview.src = source(input.value)));
      row.append(preview, file);
    }
    return row;
  }

  async function loadPage(page) {
    const fields = await api("/api/pages/" + page);
    current = page;
    changes.clear();
    $("pageError").textContent = "";
    $("pageOpen").href = "/" + page;
    $("pageSearch").value = "";
    const groups = new Map();
    fields.forEach((field, index) => {
      if (!groups.has(field.group)) groups.set(field.group, element("details", { className: "page-group" }, element("summary", { textContent: field.group })));
      groups.get(field.group).append(fieldRow(field, index));
    });
    $("pageFields").replaceChildren(...groups.values());
  }

  async function open() {
    if ($("pageSelect").options.length) return;
    try {
      const pages = await api("/api/pages");
      $("pageSelect").replaceChildren(...pages.map((p) => new Option(p.name, p.file)));
      $("pageSelect").value = "index.html";
      await loadPage($("pageSelect").value);
    } catch (err) {
      fail(err);
    }
  }

  $("pageSelect").onchange = () => {
    if (changes.size && !confirm("فيه تعديلات متحفظتش، تسيبها؟")) return ($("pageSelect").value = current);
    loadPage($("pageSelect").value).catch(fail);
  };

  $("pageSearch").oninput = () => {
    const query = $("pageSearch").value.trim();
    document.querySelectorAll(".page-group").forEach((group) => {
      let found = 0;
      group.querySelectorAll(".page-field").forEach((row) => {
        row.hidden = query && !row.querySelector("textarea, input").value.includes(query);
        if (!row.hidden) found++;
      });
      group.hidden = !found;
      group.open = Boolean(query && found);
    });
  };

  $("pageSave").onclick = async () => {
    if (!changes.size) return ($("pageError").textContent = "مفيش تعديلات للحفظ");
    $("pageSave").disabled = true;
    try {
      await api("/api/pages/" + current, {
        method: "PUT",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ changes: [...changes.values()] }),
      });
      await loadPage(current);
      $("pageError").textContent = "تم الحفظ ✓";
    } catch (err) {
      fail(err);
    } finally {
      $("pageSave").disabled = false;
    }
  };

  window.addEventListener("beforeunload", (event) => changes.size && event.preventDefault());
  document.querySelector('.nav-btn[data-tab="pages"]').addEventListener("click", open);
})();
