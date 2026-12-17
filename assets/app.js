(() => {
  const categories = window.EAW_CATEGORIES || [];
  const products = window.EAW_PRODUCTS || [];
  const inventory = window.EAW_INVENTORY || { storeWhatsapp: '', products: {} };
  const jumpGrid = document.getElementById('jumpGrid');
  const footerCollections = document.getElementById('footerCollections');
  const homeView = document.getElementById('homeView');
  const collectionView = document.getElementById('collectionView');
  const productGrid = document.getElementById('categoryProducts');
  const menuButton = document.getElementById('menuBtn');
  const navLinks = document.getElementById('navLinks');
  const orderModal = document.getElementById('orderModal');
  const variantSelect = document.getElementById('orderVariant');
  const quantityInput = document.getElementById('orderQuantity');
  const stockText = document.getElementById('variantStock');
  const whatsappButton = document.getElementById('whatsappOrderBtn');
  const configuredPhone = String(inventory.storeWhatsapp || '').replace(/\D/g, '');
  document.querySelectorAll('a[href="https://wa.me/"]').forEach(link => {
    if (configuredPhone) link.href = `https://wa.me/${configuredPhone}`;
    else link.addEventListener('click', event => { event.preventDefault(); alert('The shop WhatsApp number has not been configured yet. Please set it in admin.html and publish assets/inventory.js.'); });
  });
  let activeProduct = null;
  let activeVariant = null;

  const categoryLabel = (category) => category.title.replace(/ Collection$/i, '');
  const categoryProducts = (slug) => products.filter((product) => product.category === slug);
  const inventoryFor = (product) => inventory.products?.[product.id] || { price: product.price || 'Price on enquiry', variants: [] };
  const productVariants = (product) => inventoryFor(product).variants || [];
  const totalStock = (product) => productVariants(product).reduce((sum, v) => sum + Math.max(0, Number(v.stock) || 0), 0);
  const esc = (value) => String(value ?? '').replace(/[&<>"']/g, ch => ({'&':'&amp;','<':'&lt;','>':'&gt;','"':'&quot;',"'":'&#39;'}[ch]));

  function makeProductCard(product, category) {
    const card = document.createElement('article');
    card.className = 'product-card';
    const image = `assets/${product.image}`;
    const available = totalStock(product) > 0;
    const variants = productVariants(product);
    const availColors = variants.filter(v => Number(v.stock) > 0).length;
    const stockBadge = available
      ? `<span class="stock-pill in-stock">In stock · ${availColors} option${availColors===1?'':'s'}</span>`
      : '<span class="stock-pill sold-out">Sold out</span>';
    card.innerHTML = `
      <div class="product-image">
        <span class="demo-label">Demo image</span>
        <img loading="lazy" src="${esc(image)}" alt="${esc(product.name)}">
      </div>
      <div class="product-detail">
        <small>${esc(categoryLabel(category))}</small>
        <h3>${esc(product.name)}</h3>
        <p>${esc(product.subtitle)}</p>
        <div class="product-stock-line">${stockBadge}</div>
        <div class="product-bottom"><span>${esc(inventoryFor(product).price || 'Price on enquiry')}</span><b aria-hidden="true">↗</b></div>
        <button class="product-order-btn" type="button">Choose options & order</button>
      </div>`;
    card.querySelector('.product-order-btn').addEventListener('click', () => openOrder(product));
    return card;
  }

  function updateVariantState() {
    const idx = Number(variantSelect.value);
    const variants = activeProduct ? productVariants(activeProduct) : [];
    activeVariant = variants[idx] || null;
    const stock = Math.max(0, Number(activeVariant?.stock) || 0);
    stockText.textContent = stock > 0 ? `Available · ${stock} in stock` : 'SOLD OUT · This option is currently unavailable';
    stockText.className = stock > 0 ? 'variant-stock available' : 'variant-stock unavailable';
    quantityInput.max = String(Math.max(1, stock));
    if (stock > 0) {
      quantityInput.disabled = false;
      quantityInput.value = '1';
      whatsappButton.disabled = false;
      whatsappButton.textContent = 'Order on WhatsApp ↗';
    } else {
      quantityInput.value = '1';
      quantityInput.disabled = true;
      whatsappButton.disabled = true;
      whatsappButton.textContent = 'Currently sold out';
    }
  }

  function openOrder(product) {
    activeProduct = product;
    const inv = inventoryFor(product);
    const variants = productVariants(product);
    document.getElementById('orderProductImage').src = `assets/${product.image}`;
    document.getElementById('orderProductImage').alt = product.name;
    document.getElementById('orderTitle').textContent = product.name;
    document.getElementById('orderProductSubtitle').textContent = product.subtitle || '';
    document.getElementById('orderProductPrice').textContent = inv.price || 'Price on enquiry';
    variantSelect.replaceChildren();
    if (!variants.length) {
      const option = document.createElement('option');
      option.value = '0'; option.textContent = 'Option details to be confirmed';
      variantSelect.appendChild(option);
    } else {
      variants.forEach((variant, i) => {
        const option = document.createElement('option');
        option.value = String(i);
        const stock = Math.max(0, Number(variant.stock) || 0);
        option.textContent = stock > 0 ? `${variant.name} · In stock (${stock})` : `${variant.name} · SOLD OUT`;
        option.disabled = stock <= 0;
        variantSelect.appendChild(option);
      });
      const firstAvailable = variants.findIndex(v => Number(v.stock) > 0);
      variantSelect.value = String(firstAvailable >= 0 ? firstAvailable : 0);
    }
    quantityInput.value = '1';
    quantityInput.disabled = false;
    document.getElementById('orderCustomerName').value = '';
    orderModal.hidden = false;
    orderModal.setAttribute('aria-hidden', 'false');
    document.body.classList.add('modal-open');
    updateVariantState();
    document.querySelector('.order-close')?.focus();
  }

  function closeOrder() {
    orderModal.hidden = true;
    orderModal.setAttribute('aria-hidden', 'true');
    document.body.classList.remove('modal-open');
    activeProduct = null; activeVariant = null;
  }

  function sendWhatsAppOrder() {
    if (!activeProduct || !activeVariant) return;
    const stock = Math.max(0, Number(activeVariant.stock) || 0);
    const qty = Math.max(1, Number(quantityInput.value) || 1);
    if (stock <= 0) return;
    if (qty > stock) {
      alert(`Only ${stock} item(s) are currently available in this option.`);
      quantityInput.value = String(stock);
      return;
    }
    const phone = String(inventory.storeWhatsapp || '').replace(/\D/g, '');
    if (!phone) {
      alert('The shop WhatsApp number has not been set yet. Please add it in admin.html, export inventory.js, and upload that file to the assets folder.');
      return;
    }
    const category = categories.find(c => c.slug === activeProduct.category);
    const customer = document.getElementById('orderCustomerName').value.trim();
    const price = inventoryFor(activeProduct).price || 'Price on enquiry';
    const message = [
      'Hello Emirates Abaya World & Boutique, I would like to place an order.',
      '',
      `Product: ${activeProduct.name}`,
      `Product ID: ${activeProduct.id}`,
      `Collection: ${category ? categoryLabel(category) : activeProduct.category}`,
      `Colour / Option: ${activeVariant.name}`,
      `Quantity: ${qty}`,
      `Price: ${price}`,
      customer ? `Customer name: ${customer}` : ''
    ].filter(Boolean).join('\n');
    const url = `https://wa.me/${phone}?text=${encodeURIComponent(message)}`;
    window.open(url, '_blank', 'noopener,noreferrer');
  }

  function renderCategory(category) {
    const list = categoryProducts(category.slug);
    const firstProduct = list[0];
    document.getElementById('collectionKicker').textContent = `Department · ${String(categories.indexOf(category) + 1).padStart(2, '0')} / ${String(categories.length).padStart(2, '0')}`;
    document.getElementById('collectionTitle').textContent = category.title;
    document.getElementById('collectionTagline').textContent = category.tagline;
    document.getElementById('collectionCount').textContent = `${list.length} demo styles`;
    const cover = document.getElementById('collectionCover');
    if (firstProduct) { cover.src = `assets/${firstProduct.image}`; cover.alt = `${category.title} preview`; }
    else { cover.removeAttribute('src'); cover.alt = ''; }
    productGrid.replaceChildren();
    list.forEach((product) => productGrid.appendChild(makeProductCard(product, category)));
  }

  function routeFromHash() {
    const match = window.location.hash.match(/^#collection\/([a-z0-9-]+)$/i);
    const category = match ? categories.find((item) => item.slug === match[1]) : null;
    if (category) {
      renderCategory(category); homeView.hidden = true; collectionView.hidden = false;
      window.scrollTo({ top: 0, behavior: 'smooth' });
    } else {
      collectionView.hidden = true; homeView.hidden = false;
      const targetId = window.location.hash.slice(1);
      if (targetId && targetId !== 'top') requestAnimationFrame(() => document.getElementById(targetId)?.scrollIntoView({ behavior: 'smooth', block: 'start' }));
      else if (!targetId) window.scrollTo({ top: 0, behavior: 'smooth' });
    }
    navLinks?.classList.remove('open');
  }

  categories.forEach((category, index) => {
    const list = categoryProducts(category.slug);
    const card = document.createElement('a');
    card.className = 'jump-card collection-tile'; card.href = `#collection/${category.slug}`;
    card.setAttribute('aria-label', `Open ${category.title} collection`);
    const cover = list[0] ? `assets/${list[0].image}` : '';
    card.innerHTML = `<div class="tile-art"><span class="tile-index">${String(index + 1).padStart(2, '0')}</span><img loading="lazy" src="${esc(cover)}" alt="" aria-hidden="true"><span class="tile-open">Open collection ↗</span></div><div class="tile-info"><div><small>Department ${String(index + 1).padStart(2, '0')}</small><b>${esc(category.title)}</b><span>${esc(category.tagline)}</span></div><i aria-hidden="true">↗</i></div>`;
    jumpGrid.appendChild(card);
    const footerLink = document.createElement('a'); footerLink.href = card.href; footerLink.textContent = category.title;
    footerCollections.appendChild(footerLink); if (index !== categories.length - 1) footerCollections.appendChild(document.createElement('br'));
  });

  menuButton?.addEventListener('click', () => navLinks.classList.toggle('open'));
  navLinks?.querySelectorAll('a').forEach((link) => link.addEventListener('click', () => navLinks.classList.remove('open')));
  orderModal?.querySelectorAll('[data-close-order]').forEach(el => el.addEventListener('click', closeOrder));
  variantSelect?.addEventListener('change', updateVariantState);
  whatsappButton?.addEventListener('click', sendWhatsAppOrder);
  quantityInput?.addEventListener('change', () => {
    if (activeVariant) {
      const stock = Math.max(0, Number(activeVariant.stock) || 0);
      const qty = Math.max(1, Number(quantityInput.value) || 1);
      quantityInput.value = String(Math.min(qty, Math.max(1, stock)));
    }
  });
  document.addEventListener('keydown', event => { if (event.key === 'Escape' && orderModal && !orderModal.hidden) closeOrder(); });
  window.addEventListener('hashchange', routeFromHash);
  routeFromHash();
})();
