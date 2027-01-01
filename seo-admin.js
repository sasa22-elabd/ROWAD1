(() => {
  const form = document.getElementById("seoForm");
  if (!form) return;
  const message = document.getElementById("seoFormError");
  const keys = ["gsc", "pinterest", "ga", "gtm"];

  const fill = (data) => keys.forEach((key) => { form.elements[key].value = data[key] || ""; });

  let loaded = false;
  const load = async () => {
    try {
      const response = await fetch("/api/site-codes");
      if (!response.ok) throw new Error();
      fill(await response.json());
      loaded = true;
      message.textContent = "";
    } catch {
      message.textContent = "تعذر تحميل الأكواد، حدّث الصفحة";
    }
  };
  load();

  form.addEventListener("submit", async (event) => {
    event.preventDefault();
    if (!loaded) return load();
    const button = form.querySelector("button[type=submit]");
    button.disabled = true;
    message.textContent = "جاري الحفظ...";
    try {
      const response = await fetch("/api/site-codes", {
        method: "PUT",
        headers: {
          "Content-Type": "application/json",
          Authorization: "Bearer " + localStorage.getItem("rw_admin_token"),
        },
        body: JSON.stringify(Object.fromEntries(new FormData(form))),
      });
      const data = await response.json();
      if (!response.ok) throw new Error(data.message);
      fill(data);
      form.elements.password.value = "";
      message.textContent = "تم الحفظ ✓";
    } catch (err) {
      message.textContent = err.message || "حصل خطأ في الحفظ";
    } finally {
      button.disabled = false;
    }
  });
})();