/* مقاسات المنتج في لوحة التحكم */
(() => {
  const box = document.getElementById('productSizes');
  const price = document.getElementById('productPrice');
  const add = document.getElementById('addSize');
  if (!box) return;
  const rows = () => [...box.children].map((r) => {
    const [name, p, old] = r.querySelectorAll('input');
    return { name: name.value.trim(), price: Number(p.value), oldPrice: Number(old.value) || null };
  });
  /* لما يكون فيه مقاسات، السعر الأساسي بيبقى أقل سعر فيهم */
  function sync() {
    const prices = rows().map((r) => r.price).filter((n) => n > 0);
    price.readOnly = box.children.length > 0;
    if (price.readOnly) price.value = prices.length ? Math.min(...prices) : '';
  }
  function addRow(s = {}) {
    const row = document.createElement('div');
    row.style.cssText = 'display:flex;gap:8px;margin-bottom:8px';
    row.innerHTML = '<input type="text" placeholder="المقاس (مثال: 2×3 متر)" aria-label="المقاس"><input type="number" min="0" step="0.01" placeholder="السعر" aria-label="السعر"><input type="number" min="0" step="0.01" placeholder="قبل الخصم" aria-label="السعر قبل الخصم"><button type="button" aria-label="حذف المقاس">✕</button>';
    const inputs = row.querySelectorAll('input');
    inputs[0].value = s.name || '';
    inputs[1].value = s.price || '';
    inputs[2].value = s.oldPrice || '';
    inputs.forEach((i) => { i.style.cssText = 'flex:1;min-width:0;margin:0'; });
    row.querySelector('button').onclick = () => { row.remove(); sync(); };
    box.appendChild(row);
    sync();
  }
  box.addEventListener('input', sync);
  add.onclick = () => addRow();
  window.ProductSizes = {
    set(list) { box.innerHTML = ''; (list || []).forEach(addRow); sync(); },
    get() {
      const list = rows();
      const names = new Set(list.map((r) => r.name));
      return list.every((r) => r.name && r.price > 0) && names.size === list.length ? list : null;
    },
  };
})();
