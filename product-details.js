/* =========================================================
   رواد الظل | product-details.js
   صفحة تفاصيل المنتج — قراءة id من الرابط + عرض البيانات
   + كمية + إضافة للسلة + واتساب
   ✅ رقم الواتساب بقى بييجي من /api/settings (لوحة التحكم)
========================================================= */

(function () {
  "use strict";

  const API_BASE = "";

  const page = document.getElementById("productDetailsPage");
  if (!page) return;

  // رقم احتياطي بس لو السيرفر مش راد أو مفيش إعدادات لسه
  let WHATSAPP_NUMBER = "201000000000"; // بدون + وبدون أصفار زيادة

  let categories = [];
  let product = null;
  let qty = 1;

  /* ---------------------------------------------------
     أدوات مساعدة (نفس منطق store.js بالظبط)
  --------------------------------------------------- */

  function resolveImage(path) {
    if (!path) return "";
    if (/^https?:\/\//i.test(path)) return path;
    return API_BASE + "/uploads/" + path.replace(/^\/?(uploads\/)?/, "");
  }

  function extractList(data, keys) {
    if (Array.isArray(data)) return data;
    if (!data || typeof data !== "object") return [];

    for (const key of keys) {
      const val = data[key];
      if (Array.isArray(val)) return val;
    }

    for (const key of keys) {
      const val = data[key];
      if (val && typeof val === "object") {
        for (const innerKey of keys) {
          if (Array.isArray(val[innerKey])) return val[innerKey];
        }
      }
    }

    return [];
  }

  function getProductId(p) {
    const id = p.id ?? p._id ?? p.ID ?? p.productId ?? p.product_id;
    return id !== undefined && id !== null ? String(id) : null;
  }

  function getCategoryId(p) {
    if (p.Category && p.Category.id !== undefined) return p.Category.id;
    if (p.categoryId !== undefined && p.categoryId !== null) return p.categoryId;
    return p.category;
  }

  function categoryName(p) {
    if (p.Category && p.Category.name) return p.Category.name;
    const id = getCategoryId(p);
    const cat = categories.find((c) => String(c.id) === String(id));
    return cat ? cat.name : "منتجات";
  }

  function getIdFromUrl() {
    const params = new URLSearchParams(window.location.search);
    return params.get("id");
  }

  /* ---------------------------------------------------
     تحميل البيانات
  --------------------------------------------------- */

  async function loadCategories() {
    try {
      const res = await fetch(API_BASE + "/api/categories");
      const data = await res.json();
      categories = extractList(data, ["categories", "data", "rows"]);
    } catch (e) {
      console.error("تعذر تحميل التصنيفات:", e);
    }
  }

  // ✅ جلب رقم الواتساب من إعدادات الموقع (لوحة التحكم)
  async function loadSettings() {
    try {
      const res = await fetch(API_BASE + "/api/settings");
      if (!res.ok) return;

      const data = await res.json();

      if (data && data.whatsapp) {
        WHATSAPP_NUMBER = String(data.whatsapp).replace(/[^0-9]/g, "");
      }
    } catch (e) {
      console.warn("تعذر تحميل إعدادات الموقع، هيتم استخدام الرقم الاحتياطي:", e);
    }
  }

  // بيحاول أول حاجة /api/products/:id (لو موجود عندك في الباك اند)
  // ولو فشل أو مش موجود، بيرجع يجيب كل المنتجات ويفلتر بالـ id
  async function loadProduct(id) {
    try {
      const res = await fetch(API_BASE + "/api/products/" + encodeURIComponent(id));
      if (res.ok) {
        const data = await res.json();
        const single = data && typeof data === "object" && !Array.isArray(data)
          ? (data.product || data.data || data)
          : null;

        if (single && getProductId(single) === String(id)) {
          return single;
        }
      }
    } catch (e) {
      // تجاهل، هنستخدم fallback تحت
    }

    try {
      const res = await fetch(API_BASE + "/api/products?page=1&limit=1000");
      if (!res.ok) return null;
      const data = await res.json();
      const list = extractList(data, ["products", "data", "rows", "items"]);
      return list.find((p) => getProductId(p) === String(id)) || null;
    } catch (e) {
      console.error("تعذر تحميل المنتج:", e);
      return null;
    }
  }

  /* ---------------------------------------------------
     الرسم
  --------------------------------------------------- */

  function renderLoading() {
    page.innerHTML = `<div class="pd-loading">جاري تحميل بيانات المنتج...</div>`;
  }

  function renderNotFound() {
    page.innerHTML = `
      <div class="pd-not-found">
        لم يتم العثور على المنتج.<br><br>
        <a href="store.html" style="color:#b8860b;font-weight:700;text-decoration:none;">
          العودة إلى المتجر
        </a>
      </div>
    `;
  }

  function renderProduct(p) {
    document.title = (p.title || "المنتج") + " | رواد الظل";
    const titleEl = document.getElementById("pageTitle");
    if (titleEl) titleEl.textContent = (p.title || "المنتج") + " | رواد الظل";

    const priceNow = Number(p.price) || 0;
    const priceOld = p.oldPrice ? Number(p.oldPrice) : null;

    const sizes = p.sizes || [];
    const esc = (v) => String(v).replace(/[&<>"']/g, (c) => ({ "&": "&amp;", "<": "&lt;", ">": "&gt;", '"': "&quot;", "'": "&#39;" }[c]));

    page.innerHTML = `
      <style>
        .pd-sizes{margin:16px 0;border:0;padding:0}
        .pd-sizes legend{font-weight:800;margin-bottom:10px}
        .pd-sizes div{display:flex;flex-wrap:wrap;gap:10px}
        .pd-size{padding:10px 18px;border:2px solid var(--line,#dce3f2);border-radius:12px;background:none;color:inherit;font:700 15px inherit;font-family:inherit;cursor:pointer}
        .pd-size[aria-pressed="true"]{background:#204BB0;border-color:#204BB0;color:#fff}
        .pd-size-msg{color:#c92f2f;font-weight:700;margin:8px 0 0}
      </style>
      <div class="pd-breadcrumb">
        <a href="index.html">الرئيسية</a>
        <span>/</span>
        <a href="store.html">المتجر</a>
        <span>/</span>
        <span>${p.title || ""}</span>
      </div>

      <div class="pd-wrap">
        <div class="pd-media">
          <img src="${resolveImage(p.image)}" alt="${p.title || ""}">
        </div>

        <div class="pd-info">
          <span class="pd-category">${categoryName(p)}</span>
          <h1 class="pd-title">${p.title || ""}</h1>

          <div class="pd-price-row">
            <span class="pd-price-now">${sizes.length ? "يبدأ من " : ""}${priceNow} ج.م</span>
            <span class="pd-price-old" ${priceOld ? "" : "hidden"}>${priceOld || ""} ج.م</span>
          </div>

          ${p.discount ? `<span class="pd-discount-badge">${p.discount}</span>` : ""}

          <p class="pd-description">${p.description || "لا يوجد وصف لهذا المنتج حالياً."}</p>

          ${sizes.length ? `<fieldset class="pd-sizes"><legend>اختار المقاس</legend><div>${sizes.map((s, i) => `<button type="button" class="pd-size" data-i="${i}" aria-pressed="false">${esc(s.name)}</button>`).join("")}</div><p class="pd-size-msg" role="alert" hidden>اختار المقاس الأول</p></fieldset>` : ""}

          <div class="pd-qty-row">
            <label>الكمية</label>
            <div class="pd-qty-control">
              <button type="button" id="pdQtyMinus">-</button>
              <input type="text" id="pdQtyInput" value="1" inputmode="numeric">
              <button type="button" id="pdQtyPlus">+</button>
            </div>
          </div>

          <div class="pd-actions">
            <button type="button" class="pd-btn pd-btn-cart" id="pdAddCart">
              <i class="fa-solid fa-cart-shopping"></i>
              أضف إلى السلة
            </button>

            <div class="pd-added-msg" id="pdAddedMsg">تمت إضافة المنتج إلى السلة بنجاح</div>

            <a
              class="pd-btn pd-btn-whatsapp-contact"
              id="pdWhatsappContact"
              target="_blank"
              rel="noopener"
            >
              <i class="fa-brands fa-whatsapp"></i>
              استفسار عبر واتساب
            </a>

            <a
              class="pd-btn pd-btn-whatsapp-order"
              id="pdWhatsappOrder"
              target="_blank"
              rel="noopener"
            >
              <i class="fa-brands fa-whatsapp"></i>
              اطلب الآن عبر واتساب
            </a>
          </div>
        </div>
      </div>
    `;

    bindEvents(p);
  }

  function bindEvents(p) {
    const qtyInput = document.getElementById("pdQtyInput");
    const minusBtn = document.getElementById("pdQtyMinus");
    const plusBtn = document.getElementById("pdQtyPlus");
    const addBtn = document.getElementById("pdAddCart");
    const addedMsg = document.getElementById("pdAddedMsg");
    const waContact = document.getElementById("pdWhatsappContact");
    const waOrder = document.getElementById("pdWhatsappOrder");

    const sizes = p.sizes || [];
    let size = null;
    const sizeMsg = document.querySelector(".pd-size-msg");
    const needSize = () => {
      if (!sizes.length || size) return false;
      sizeMsg.hidden = false;
      document.querySelector(".pd-sizes").scrollIntoView({ behavior: "smooth", block: "center" });
      return true;
    };
    document.querySelectorAll(".pd-size").forEach((btn) => {
      btn.addEventListener("click", () => {
        size = sizes[Number(btn.dataset.i)];
        document.querySelectorAll(".pd-size").forEach((b) => b.setAttribute("aria-pressed", b === btn));
        sizeMsg.hidden = true;
        document.querySelector(".pd-price-now").textContent = size.price + " ج.م";
        const old = document.querySelector(".pd-price-old");
        old.hidden = !size.oldPrice;
        old.textContent = size.oldPrice + " ج.م";
        updateWhatsappLinks();
      });
    });
    waOrder.addEventListener("click", (e) => { if (needSize()) e.preventDefault(); });

    function syncQty() {
      qtyInput.value = String(qty);
      updateWhatsappLinks();
    }

    minusBtn.addEventListener("click", () => {
      if (qty > 1) qty -= 1;
      syncQty();
    });

    plusBtn.addEventListener("click", () => {
      qty += 1;
      syncQty();
    });

    qtyInput.addEventListener("change", () => {
      const val = parseInt(qtyInput.value, 10);
      qty = !val || val < 1 ? 1 : val;
      syncQty();
    });

    addBtn.addEventListener("click", () => {
      if (!window.RowadCart || needSize()) return;
      window.RowadCart.addItem({ ...p, selectedSize: size }, qty);

      addedMsg.style.display = "block";
      setTimeout(() => {
        addedMsg.style.display = "none";
      }, 2200);
    });

    function updateWhatsappLinks() {
      const unit = Number(size ? size.price : p.price) || 0;
      const sizeLine = size ? `\nالمقاس: ${size.name}` : "";
      const contactMsg = `مرحباً، عندي استفسار عن منتج "${p.title || ""}"${sizeLine}`;
      const orderMsg = [
        "مرحباً، عايز أطلب:",
        `المنتج: ${p.title || ""}${sizeLine}`,
        `الكمية: ${qty}`,
        `سعر القطعة: ${unit} ج.م`,
        `الإجمالي: ${unit * qty} ج.م`,
        location.href,
      ].join("\n");

      waContact.href =
        "https://wa.me/" + WHATSAPP_NUMBER + "?text=" + encodeURIComponent(contactMsg);
      waOrder.href =
        "https://wa.me/" + WHATSAPP_NUMBER + "?text=" + encodeURIComponent(orderMsg);
    }

    updateWhatsappLinks();
  }

  /* ---------------------------------------------------
     التشغيل
  --------------------------------------------------- */

  async function init() {
    const id = getIdFromUrl();

    if (!id) {
      renderNotFound();
      return;
    }

    renderLoading();

    // ✅ نجيب رقم الواتساب المحدّث والتصنيفات والمنتج مع بعض
    await Promise.all([loadSettings(), loadCategories()]);
    product = await loadProduct(id);

    if (!product) {
      renderNotFound();
      return;
    }

    renderProduct(product);
  }

  init();
})();