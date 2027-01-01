/* بيرتب كروت products.js من غير ما يعيد رسمها، فالأحداث (السلة وغيرها) بتفضل شغالة */
(() => {
  const grid = document.getElementById('rwProductsGrid');
  if (!grid) return;

  const hasOwnCurrency = (el) =>
    [...el.childNodes].some((n) => n.nodeType === 3 && /ج\.?\s?م|EGP/.test(n.textContent));

  function decorate(card) {
    if (card.dataset.pc || card.classList.contains('rw-products-empty')) return;
    const img = card.querySelector('img');
    if (!img) return;

    // حاوية الصورة
    let media = card.querySelector('.rw-product-image') || img.parentElement;
    if (media === card) {
      media = document.createElement('div');
      img.before(media);
      media.append(img);
    }
    media.classList.add('pc-media');

    // كل اللي مش صورة يتجمع في جزء البيانات
    let top = media;
    while (top.parentElement !== card) top = top.parentElement;
    const body = document.createElement('div');
    body.className = 'pc-body';
    body.append(...[...card.children].filter((el) => el !== top));
    card.append(body);

    const all = [...body.querySelectorAll('*')];
    const price = body.querySelector('.rw-product-price, [class*="price"]') || all.find(hasOwnCurrency);
    const title = body.querySelector('h2, h3, h4, [class*="title"], [class*="name"]');
    const cat = body.querySelector('[class*="categ"], [class*="-cat"]') || title?.previousElementSibling;
    const cart = body.querySelector('.rw-add-cart, button[class*="cart"]');

    price?.classList.add('pc-price');
    title?.classList.add('pc-title');
    cat?.classList.add('pc-cat');
    cart?.classList.add('pc-cart');
    card.dataset.pc = '1';
  }

  const run = () => [...grid.children].forEach(decorate);
  new MutationObserver(run).observe(grid, { childList: true });
  run();
})();