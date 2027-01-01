(() => {
  const $ = (id) => document.getElementById(id);
  const dashboard = $("dashboard");
  const SECTIONS = {
    products: ["المنتجات", "openAddProduct"],
    categories: ["التصنيفات", "openAddCategory"],
    articles: ["المقالات", "openAddArticle"],
    projects: ["أعمالنا", "openAddProject"],
    services: ["خدماتنا", "openAddService"],
    hero: ["السلايدر", "openAddHeroSlide"],
    settings: ["الإعدادات العامة"],
    seo: ["أكواد التتبع"],
    pages: ["صفحات الموقع"],
  };
  const ACTIONS = { view: "عرض", add: "إضافة", edit: "تعديل", delete: "حذف" };
  const FORMS_ONLY = ["settings", "seo", "pages"]; // أقسام فيها عرض وتعديل بس

  const rules = document.head.appendChild(document.createElement("style"));
  let me = null;
  let users = [];
  let editingId = null;

  async function api(path, method = "GET", body) {
    const response = await fetch(path, {
      method,
      headers: {
        "Content-Type": "application/json",
        Authorization: "Bearer " + localStorage.getItem("rw_admin_token"),
      },
      body: body && JSON.stringify(body),
    });
    const data = await response.json().catch(() => ({}));
    if (response.status === 401) $("logoutBtn").click();
    if (!response.ok) throw new Error(data.message || "حصل خطأ، حاول تاني");
    return data;
  }

  function toast(message, error) {
    const box = $("toast");
    box.textContent = message;
    box.className = "toast show" + (error ? " toast-error" : "");
    setTimeout(() => box.classList.remove("show"), 3000);
  }

  // إخفاء الأقسام والأزرار اللي المستخدم ملوش صلاحية عليها (السيرفر بيمنعها برضه)
  function applyPermissions() {
    const owner = me.role === "owner";
    const hidden = [];
    for (const [key, [, addButton]] of Object.entries(SECTIONS)) {
      const allowed = owner ? Object.keys(ACTIONS) : me.permissions[key] || [];
      if (!allowed.includes("view")) hidden.push(`.nav-btn[data-tab="${key}"]`, `#tab-${key}`);
      if (!allowed.includes("add") && addButton) hidden.push("#" + addButton);
      if (!allowed.includes("edit")) {
        hidden.push(`#tab-${key} .btn-edit`);
        if (FORMS_ONLY.includes(key)) hidden.push(`#tab-${key} .settings-save-bar`);
      }
      if (!allowed.includes("delete")) hidden.push(`#tab-${key} .btn-delete`);
    }
    rules.textContent = hidden.length ? hidden.join(",") + "{display:none !important}" : "";
    $("usersNav").hidden = !owner;

    const buttons = [...document.querySelectorAll(".nav-btn")];
    const visible = buttons.filter((b) => getComputedStyle(b).display !== "none");
    const active = visible.find((b) => b.classList.contains("active"));
    if (!active && visible[0]) visible[0].click();
    if (!visible.length) {
      document.querySelectorAll(".tab-panel.active").forEach((p) => p.classList.remove("active"));
      toast("حسابك لسه ملوش صلاحيات، كلّم المدير", true);
    }
  }

  async function start() {
    try {
      me = await api("/api/auth/me");
      applyPermissions();
      if (me.role === "owner") await loadUsers();
    } catch (err) {
      toast(err.message, true);
    }
  }

  async function loadUsers() {
    users = await api("/api/users");
    const body = $("usersTableBody");
    body.textContent = "";
    for (const user of users) {
      const row = body.insertRow();
      [user.name || "—", user.email, user.role === "owner" ? "مدير" : "موظف", user.isActive ? "شغال" : "موقوف"]
        .forEach((text) => (row.insertCell().textContent = text));
      const cell = row.insertCell();
      const button = (icon, title, className, action) => {
        const b = document.createElement("button");
        b.className = "btn-icon " + className;
        b.title = title;
        b.innerHTML = `<i class="fa-solid ${icon}"></i>`;
        b.onclick = action;
        cell.append(b, " ");
      };
      button("fa-pen", "تعديل", "btn-edit", () => openUser(user));
      if (user.id !== me.id) button("fa-trash", "حذف", "btn-delete", () => removeUser(user));
    }
  }

  function buildPermissions(permissions) {
    const head = Object.values(ACTIONS).map((a) => `<th>${a}</th>`).join("");
    const rows = Object.entries(SECTIONS).map(([key, [label]]) => {
      const cells = Object.keys(ACTIONS).map((action) => {
        if (FORMS_ONLY.includes(key) && (action === "add" || action === "delete")) return "<td>—</td>";
        const checked = permissions[key]?.includes(action) ? "checked" : "";
        return `<td><input type="checkbox" data-section="${key}" value="${action}" ${checked} aria-label="${ACTIONS[action]} ${label}"></td>`;
      });
      return `<tr><td>${label}</td>${cells.join("")}</tr>`;
    });
    $("userPermissions").innerHTML = `<table><thead><tr><th>القسم</th>${head}</tr></thead><tbody>${rows.join("")}</tbody></table>`;
  }

  function openUser(user) {
    editingId = user?.id || null;
    $("userForm").reset();
    $("userFormError").textContent = "";
    $("userModalTitle").textContent = user ? "تعديل مستخدم" : "إضافة مستخدم";
    $("userPasswordLabel").textContent = user ? "كلمة مرور جديدة (سيبها فاضية لو مش هتغيرها)" : "كلمة المرور (8 حروف على الأقل)";
    $("userPassword").required = !user;
    $("userName").value = user?.name || "";
    $("userEmail").value = user?.email || "";
    $("userRole").value = user?.role || "staff";
    $("userActive").checked = user ? user.isActive : true;
    buildPermissions(user?.permissions || {});
    $("userPermissions").hidden = $("userRole").value === "owner";
    $("userModal").classList.add("active");
    document.body.style.overflow = "hidden";
  }

  async function removeUser(user) {
    if (!confirm(`تحذف حساب ${user.email}؟`)) return;
    try {
      await api("/api/users/" + user.id, "DELETE");
      toast("تم حذف المستخدم");
      await loadUsers();
    } catch (err) {
      toast(err.message, true);
    }
  }

  $("openAddUser").onclick = () => openUser();
  $("userRole").onchange = () => ($("userPermissions").hidden = $("userRole").value === "owner");

  $("userForm").addEventListener("submit", async (event) => {
    event.preventDefault();
    const permissions = {};
    document.querySelectorAll("#userPermissions input:checked").forEach((box) => {
      (permissions[box.dataset.section] ||= []).push(box.value);
    });
    const button = event.target.querySelector("button[type=submit]");
    button.disabled = true;
    try {
      await api(editingId ? "/api/users/" + editingId : "/api/users", editingId ? "PUT" : "POST", {
        name: $("userName").value,
        email: $("userEmail").value,
        password: $("userPassword").value,
        role: $("userRole").value,
        isActive: $("userActive").checked,
        permissions,
      });
      $("userModal").classList.remove("active");
      document.body.style.overflow = "";
      toast("تم حفظ المستخدم");
      await loadUsers();
    } catch (err) {
      $("userFormError").textContent = err.message;
    } finally {
      button.disabled = false;
    }
  });

  // تحميل الصلاحيات كل ما لوحة التحكم تظهر (بعد الدخول أو تحديث الصفحة)
  let shown = false;
  const check = () => {
    const visible = dashboard.style.display !== "none";
    if (visible && !shown) start();
    shown = visible;
  };
  new MutationObserver(check).observe(dashboard, { attributes: true, attributeFilter: ["style"] });
  check();
})();
