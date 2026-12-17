(() => {
  const products = window.EAW_PRODUCTS || [];
  const categories = window.EAW_CATEGORIES || [];
  const base = window.EAW_INVENTORY || {storeWhatsapp:'',products:{}};
  const STORAGE_KEY = 'eaw_inventory_admin_draft_v1';
  let draft;
  try { draft = JSON.parse(localStorage.getItem(STORAGE_KEY) || 'null') || structuredClone(base); }
  catch { draft = JSON.parse(JSON.stringify(base)); }
  if (!draft.products) draft.products = {};
  const list = document.getElementById('adminList');
  const search = document.getElementById('searchProducts');
  const filter = document.getElementById('filterCategory');
  const phone = document.getElementById('shopWhatsapp');
  phone.value = draft.storeWhatsapp || '';
  const catMap = Object.fromEntries(categories.map(c => [c.slug, c.title]));
  categories.forEach(c => { const o=document.createElement('option');o.value=c.slug;o.textContent=c.title;filter.appendChild(o); });
  const esc = s => String(s ?? '').replace(/[&<>"']/g, ch => ({'&':'&amp;','<':'&lt;','>':'&gt;','"':'&quot;',"'":'&#39;'}[ch]));
  function recordFor(product){
    if(!draft.products[product.id]) draft.products[product.id]={price:product.price||'Add price',variants:[{name:'Black',stock:3},{name:'Navy',stock:0},{name:'Maroon',stock:2}]};
    return draft.products[product.id];
  }
  function readCard(card){
    const id=card.dataset.id; const price=card.querySelector('.price-input').value.trim() || 'Price on enquiry';
    const lines=card.querySelector('.variant-input').value.split(/\r?\n/).map(s=>s.trim()).filter(Boolean);
    const variants=[];
    for(const line of lines){
      const split=line.lastIndexOf(':');
      if(split<1) continue;
      const name=line.slice(0,split).trim();
      const raw=line.slice(split+1).trim();
      const stock=Math.max(0,Math.floor(Number(raw)||0));
      if(name) variants.push({name,stock});
    }
    draft.products[id]={price,variants};
  }
  function stats(){
    let available=0,sold=0;
    products.forEach(p=>{const r=recordFor(p); if((r.variants||[]).some(v=>Number(v.stock)>0))available++;else sold++;});
    document.getElementById('totalProducts').textContent=products.length;
    document.getElementById('availableProducts').textContent=available;
    document.getElementById('soldOutProducts').textContent=sold;
  }
  function render(){
    const q=search.value.trim().toLowerCase(),cat=filter.value;
    list.replaceChildren(); let visible=0;
    products.forEach(p=>{
      if(cat!=='all'&&p.category!==cat)return;
      if(q&&!`${p.name} ${p.id} ${catMap[p.category]||p.category}`.toLowerCase().includes(q))return;
      visible++;
      const r=recordFor(p);
      const row=document.createElement('article');row.className='admin-row';row.dataset.id=p.id;
      const head=document.createElement('div');head.className='admin-row-head';
      const title=document.createElement('div');title.innerHTML=`<b>${esc(p.name)}</b><small>${esc(catMap[p.category]||p.category)} · ${esc(p.id)}</small>`;
      const status=document.createElement('span');const stocked=(r.variants||[]).some(v=>Number(v.stock)>0);status.className=stocked?'stock-pill in-stock':'stock-pill sold-out';status.textContent=stocked?'In stock':'Sold out';
      head.append(title,status);row.appendChild(head);
      const priceWrap=document.createElement('div');priceWrap.className='admin-field';priceWrap.innerHTML='<label>Price / price note</label>';
      const price=document.createElement('input');price.className='price-input';price.value=r.price||'';price.placeholder='Example: ₹1,499';priceWrap.appendChild(price);
      const variantWrap=document.createElement('div');variantWrap.className='admin-field';variantWrap.innerHTML='<label>Colour / option : stock quantity</label>';
      const area=document.createElement('textarea');area.className='variant-input';area.value=(r.variants||[]).map(v=>`${v.name}: ${v.stock}`).join('\n');area.placeholder='Black: 4\nNavy: 0';variantWrap.appendChild(area);
      const help=document.createElement('p');help.className='admin-help';help.textContent='One option per line. Use 0 to mark SOLD OUT.';variantWrap.appendChild(help);
      row.append(priceWrap,variantWrap);
      [price,area].forEach(el=>el.addEventListener('input',()=>{readCard(row);stats();}));
      list.appendChild(row);
    });
    document.getElementById('emptyFilter').style.display=visible?'none':'block';
    stats();
  }
  function collect(){
    phone.value=phone.value.trim();draft.storeWhatsapp=phone.value.replace(/\D/g,'');
    list.querySelectorAll('.admin-row').forEach(readCard);
    return draft;
  }
  function download(filename,content,type){
    const blob=new Blob([content],{type});const url=URL.createObjectURL(blob);const a=document.createElement('a');a.href=url;a.download=filename;document.body.appendChild(a);a.click();a.remove();URL.revokeObjectURL(url);
  }
  document.getElementById('saveLocal').addEventListener('click',()=>{
    collect();localStorage.setItem(STORAGE_KEY,JSON.stringify(draft));alert('Saved in this browser. To publish changes on the website, download inventory.js and upload it to assets/ in GitHub.');
  });
  document.getElementById('downloadJs').addEventListener('click',()=>{
    collect();const payload='/* Exported from Emirates Abaya World inventory admin. Upload as assets/inventory.js */\nwindow.EAW_INVENTORY = '+JSON.stringify(draft,null,2)+';\n';
    download('inventory.js',payload,'text/javascript');
  });
  document.getElementById('downloadJson').addEventListener('click',()=>{
    collect();download('inventory-backup.json',JSON.stringify(draft,null,2),'application/json');
  });
  search.addEventListener('input',render);filter.addEventListener('change',render);phone.addEventListener('input',()=>{draft.storeWhatsapp=phone.value.replace(/\D/g,'');});
  render();
})();
