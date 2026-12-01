/* ==========================================================================
   BLACK CREST STUDIO — catalog manager
   Built by FAHAD TOGOR
   ========================================================================== */
(function () {
'use strict';

const $  = (s, r) => (r || document).querySelector(s);
const $$ = (s, r) => Array.from((r || document).querySelectorAll(s));
const money = n => '৳' + Number(n || 0).toLocaleString('en-IN');
const PIN_KEY = 'bc_pin';
const DEFAULT_PIN = '1234';

let list = BC.products.map(p => JSON.parse(JSON.stringify(p)));
let view = { q:'', cat:'all', sort:'name' };
let draft = null;          /* product currently open in the editor */
let bulk  = { cat:'all', pct:0 };

/* ==========================================================================
   TOAST
   ========================================================================== */
function toast(title, msg){
  const el = document.createElement('div');
  el.className = 'toast';
  el.innerHTML = '<svg viewBox="0 0 24 24"><path d="M20 6L9 17l-5-5"/></svg><div><b></b><small></small></div>';
  $('b', el).textContent = title;
  $('small', el).textContent = msg || '';
  $('#toastWrap').appendChild(el);
  setTimeout(() => { el.classList.add('out'); setTimeout(() => el.remove(), 420); }, 2400);
}

/* ==========================================================================
   PIN LOCK
   ========================================================================== */
(function lock(){
  const pad = $('#pinPad'), dots = $('#pinDots');
  let entry = '';

  const stored = () => { try { return localStorage.getItem(PIN_KEY) || DEFAULT_PIN; } catch(e){ return DEFAULT_PIN; } };
  const paint = () => $$('i', dots).forEach((d, i) => d.classList.toggle('on', i < entry.length));

  if (stored() !== DEFAULT_PIN) $('#lockNote').textContent = 'Forgot it? Reset clears the PIN and your saved catalog.';

  function open(){
    $('#lock').classList.add('off');
    $('#app').hidden = false;
    setTimeout(() => { $('#lock').remove(); }, 600);
    boot();
  }

  pad.addEventListener('click', e => {
    const b = e.target.closest('button'); if (!b) return;
    const k = b.dataset.k;

    if (k === 'del') { entry = entry.slice(0, -1); paint(); return; }

    if (k === 'forgot') {
      if (!confirm('Reset the PIN back to 1234? Your saved catalog changes on this device will also be cleared.')) return;
      try { localStorage.removeItem(PIN_KEY); } catch(e){}
      BC.resetCatalog();
      entry = ''; paint();
      $('#lockNote').textContent = 'PIN is 1234 again.';
      return;
    }

    if (entry.length >= 4) return;
    entry += k;
    paint();

    if (entry.length === 4) {
      if (entry === stored()) setTimeout(open, 180);
      else {
        dots.classList.add('err');
        setTimeout(() => { dots.classList.remove('err'); entry = ''; paint(); }, 420);
      }
    }
  });
})();

/* ==========================================================================
   PERSIST
   ========================================================================== */
function persist(msg, keepList){
  const ok = BC.saveCatalog(list);
  BC.products = list.map(p => JSON.parse(JSON.stringify(p)));
  if (!ok) { toast('Could not save', 'Browser storage is full or blocked.'); return false; }
  if (msg) toast('Saved', msg);
  stats();
  srcNote();
  /* a stock flick redraws only its own row, so the list never jumps under your finger */
  if (!keepList) renderList();
  return true;
}

/* ==========================================================================
   STATS + LIST
   ========================================================================== */
function stats(){
  const onSale = list.filter(p => p.old && p.old > p.price).length;
  const out    = list.filter(p => !p.stock).length;
  const value  = list.reduce((s, p) => s + (+p.price || 0), 0);
  $('#aStats').innerHTML = [
    ['Products', list.length],
    ['On sale',  onSale],
    ['Sold out', out],
    ['Avg price', money(Math.round(value / (list.length || 1)))]
  ].map(s => `<div class="a-stat"><b>${s[1]}</b><small>${s[0]}</small></div>`).join('');
}

function srcNote(){
  let local = false;
  try { local = !!localStorage.getItem(BC.KEY); } catch(e){}
  $('#srcNote').innerHTML = local
    ? 'You are viewing <b>your edited catalog</b>, saved on this device. Open Settings to export it and publish to the live site.'
    : 'You are viewing the <b>shipped catalog</b>. Any change you make is saved on this device straight away.';
}

function visible(){
  let out = list.filter(p => {
    if (view.cat !== 'all' && p.cat !== view.cat) return false;
    if (view.q && !(p.name + ' ' + p.cat).toLowerCase().includes(view.q)) return false;
    return true;
  });
  const by = {
    name : (a, b) => a.name.localeCompare(b.name),
    low  : (a, b) => a.price - b.price,
    high : (a, b) => b.price - a.price,
    sale : (a, b) => (b.old ? 1 : 0) - (a.old ? 1 : 0),
    out  : (a, b) => (a.stock ? 1 : 0) - (b.stock ? 1 : 0)
  };
  return out.sort(by[view.sort] || by.name);
}

function off(p){ return p.old && p.old > p.price ? Math.round((1 - p.price / p.old) * 100) : 0; }

function renderList(){
  const rows = visible();
  $('#aEmpty').hidden = rows.length > 0;
  $('#aList').innerHTML = rows.map(p => `
    <article class="a-item ${p.stock ? '' : 'out'}" data-id="${p.id}">
      <div class="a-thumb">${BC.garment(p.type, p.colors[0].hex, { pattern:p.pattern, crest:false })}</div>
      <div class="a-info">
        <div class="a-name"></div>
        <div class="a-sub">${p.cat}</div>
        <div class="a-money">
          <b>${money(p.price)}</b>
          ${p.old && p.old > p.price ? `<s>${money(p.old)}</s><span class="a-off">-${off(p)}%</span>` : ''}
          ${p.stock ? '' : '<span class="a-oos">Sold out</span>'}
        </div>
      </div>
      <div class="a-act">
        <button class="sw-toggle ${p.stock ? 'on' : ''}" data-stock="${p.id}" aria-label="In stock"></button>
        <button class="a-edit" data-edit="${p.id}" aria-label="Edit">
          <svg viewBox="0 0 24 24"><path d="M12 20h9"/><path d="M16.5 3.5a2.1 2.1 0 013 3L7 19l-4 1 1-4z"/></svg>
        </button>
      </div>
    </article>`).join('');

  /* names as text, never markup */
  rows.forEach((p, i) => { $$('.a-item .a-name')[i].textContent = p.name; });
}

function paintAll(){ stats(); srcNote(); renderList(); }

/* ==========================================================================
   LIST INTERACTIONS
   ========================================================================== */
$('#aList').addEventListener('click', e => {
  const sw = e.target.closest('[data-stock]');
  if (sw){
    const p = list.find(x => x.id === sw.dataset.stock);
    p.stock = !p.stock;

    const row = sw.closest('.a-item');
    sw.classList.toggle('on', p.stock);
    row.classList.toggle('out', !p.stock);
    const badge = $('.a-oos', row);
    if (!p.stock && !badge) $('.a-money', row).insertAdjacentHTML('beforeend', '<span class="a-oos">Sold out</span>');
    if (p.stock && badge) badge.remove();

    persist(p.name + (p.stock ? ' is back in stock.' : ' marked sold out.'), true);
    return;
  }
  const ed = e.target.closest('[data-edit]') || e.target.closest('.a-item');
  if (ed) openEditor(ed.dataset.edit || ed.dataset.id);
});

$('#aSearch').addEventListener('input', e => { view.q = e.target.value.trim().toLowerCase(); renderList(); });
$('#aSort').addEventListener('change', e => { view.sort = e.target.value; renderList(); });

$('#aCats').innerHTML = [{ key:'all', name:'All' }].concat(BC.categories)
  .map((c, i) => `<button class="a-chip ${i === 0 ? 'on' : ''}" data-c="${c.key}">${c.name}</button>`).join('');
$('#aCats').addEventListener('click', e => {
  const b = e.target.closest('.a-chip'); if (!b) return;
  view.cat = b.dataset.c;
  $$('.a-chip').forEach(x => x.classList.toggle('on', x === b));
  renderList();
});

/* ==========================================================================
   SHEETS
   ========================================================================== */
function openSheet(sel){
  $(sel).classList.add('open');
  $(sel).setAttribute('aria-hidden', 'false');
  $('#sheetScrim').classList.add('on');
  document.body.classList.add('locked');
}
function closeSheets(){
  $$('.sheet.open').forEach(s => { s.classList.remove('open'); s.setAttribute('aria-hidden', 'true'); });
  $('#sheetScrim').classList.remove('on');
  document.body.classList.remove('locked');
}
$('#sheetScrim').addEventListener('click', closeSheets);
document.addEventListener('click', e => { if (e.target.closest('[data-sheet-close]')) closeSheets(); });
addEventListener('keydown', e => { if (e.key === 'Escape') closeSheets(); });

/* ==========================================================================
   EDITOR
   ========================================================================== */
const PATTERNS = [
  { v:'',       n:'Plain'  }, { v:'stripe', n:'Stripe' },
  { v:'check',  n:'Check'  }, { v:'denim',  n:'Denim'  }, { v:'dot', n:'Dot' }
];
const SIZE_POOL = ['S','M','L','XL','XXL','30','32','34','36','38','40','One Size'];

function blank(){
  return {
    id:null, name:'', cat:'shirts', type:'shirt', price:1500, old:null,
    colors:[BC.palette.black], sizes:['S','M','L','XL'], stock:true, badge:'new',
    pattern:null, rating:4.6, reviews:0, fabric:'', fit:'Regular fit', desc:'',
    added:Math.max.apply(null, list.map(p => +p.added || 0).concat([0])) + 1
  };
}

function openEditor(id){
  const src = id ? list.find(p => p.id === id) : null;
  draft = src ? JSON.parse(JSON.stringify(src)) : blank();
  $('#edTitle').textContent = src ? 'Edit product' : 'New product';
  $('#edDelete').hidden = !src;
  buildEditor();
  openSheet('#editSheet');
}

function buildEditor(){
  const d = draft;
  $('#edBody').innerHTML = `
    <div class="ed-preview">
      <div class="m" id="edArt"></div>
      <p>The artwork is drawn from the <b>garment type</b> and the first <b>colour</b> you pick &mdash; no photo upload needed.</p>
    </div>

    <div class="a-fld">
      <label class="a-lab" for="edName">Product name</label>
      <input class="a-in" id="edName" placeholder="e.g. Onyx Wool Blazer" />
    </div>

    <div class="a-grid2 a-fld">
      <div>
        <label class="a-lab" for="edCat">Category</label>
        <select class="a-sel" id="edCat" style="width:100%">
          ${BC.categories.map(c => `<option value="${c.key}">${c.name}</option>`).join('')}
        </select>
      </div>
      <div>
        <label class="a-lab" for="edType">Garment type</label>
        <select class="a-sel" id="edType" style="width:100%">
          ${Object.keys(BC.TYPES).map(t => `<option value="${t}">${t}</option>`).join('')}
        </select>
      </div>
    </div>

    <label class="a-lab">Pricing</label>
    <div class="price-box">
      <div class="a-grid2">
        <div>
          <label class="a-lab" for="edPrice">Selling price</label>
          <input class="a-in" id="edPrice" inputmode="numeric" />
        </div>
        <div>
          <label class="a-lab" for="edOld">Was price</label>
          <input class="a-in" id="edOld" inputmode="numeric" placeholder="none" />
        </div>
      </div>
      <label class="a-lab">Quick discount</label>
      <div class="pct-row" id="edPct">
        ${[10,15,20,25,30,40].map(p => `<button data-p="${p}">${p}% off</button>`).join('')}
      </div>
      <div class="price-live" id="edLive"></div>
    </div>

    <div class="row-switch">
      <div><span>In stock</span><small>Off shows a “Sold out” badge on the shop</small></div>
      <button class="sw-toggle ${d.stock ? 'on' : ''}" id="edStock" aria-label="In stock"></button>
    </div>

    <div class="a-fld">
      <label class="a-lab">Sizes</label>
      <div class="opt-chips" id="edSizes">
        ${SIZE_POOL.map(s => `<button data-s="${s}" class="${d.sizes.includes(s) ? 'on' : ''}">${s}</button>`).join('')}
      </div>
    </div>

    <div class="a-fld">
      <label class="a-lab">Colours <span id="edColourNames" style="color:var(--gold)"></span></label>
      <div class="opt-sw" id="edColors">
        ${Object.keys(BC.palette).map(k => {
          const c = BC.palette[k];
          const on = d.colors.some(x => x.name === c.name);
          return `<button data-col="${k}" title="${c.name}" class="${on ? 'on' : ''}" style="background:${c.hex}"></button>`;
        }).join('')}
      </div>
    </div>

    <details class="a-more">
      <summary>More details</summary>
      <div class="a-more-in">
        <div class="a-grid2 a-fld">
          <div>
            <label class="a-lab" for="edPattern">Fabric pattern</label>
            <select class="a-sel" id="edPattern" style="width:100%">
              ${PATTERNS.map(p => `<option value="${p.v}">${p.n}</option>`).join('')}
            </select>
          </div>
          <div>
            <label class="a-lab" for="edBadge">Badge</label>
            <select class="a-sel" id="edBadge" style="width:100%">
              <option value="">None</option><option value="new">New</option>
            </select>
          </div>
        </div>
        <div class="a-grid2 a-fld">
          <div><label class="a-lab" for="edFabric">Fabric</label><input class="a-in" id="edFabric" placeholder="e.g. Merino wool" /></div>
          <div><label class="a-lab" for="edFit">Fit</label><input class="a-in" id="edFit" placeholder="e.g. Tailored fit" /></div>
        </div>
        <div class="a-grid2 a-fld">
          <div><label class="a-lab" for="edRating">Rating</label><input class="a-in" id="edRating" inputmode="decimal" /></div>
          <div><label class="a-lab" for="edReviews">Reviews</label><input class="a-in" id="edReviews" inputmode="numeric" /></div>
        </div>
        <div class="a-fld">
          <label class="a-lab" for="edDesc">Description</label>
          <textarea class="a-ta" id="edDesc" placeholder="What makes this piece worth buying?"></textarea>
        </div>
      </div>
    </details>`;

  /* fill values without going through innerHTML */
  $('#edName').value    = d.name;
  $('#edCat').value     = d.cat;
  $('#edType').value    = d.type;
  $('#edPrice').value   = d.price;
  $('#edOld').value     = d.old || '';
  $('#edPattern').value = d.pattern || '';
  $('#edBadge').value   = d.badge === 'new' ? 'new' : '';
  $('#edFabric').value  = d.fabric || '';
  $('#edFit').value     = d.fit || '';
  $('#edRating').value  = d.rating;
  $('#edReviews').value = d.reviews;
  $('#edDesc').value    = d.desc || '';

  bindEditor();
  paintArt();
  paintLive();
}

function bindEditor(){
  const d = draft;
  const num = v => { const n = parseFloat(String(v).replace(/[^0-9.]/g, '')); return isNaN(n) ? 0 : n; };

  $('#edName').addEventListener('input', e => { d.name = e.target.value; });
  $('#edCat').addEventListener('change', e => { d.cat = e.target.value; });
  $('#edType').addEventListener('change', e => { d.type = e.target.value; paintArt(); });
  $('#edPattern').addEventListener('change', e => { d.pattern = e.target.value || null; paintArt(); });
  $('#edBadge').addEventListener('change', e => { d.badge = e.target.value || null; });
  $('#edFabric').addEventListener('input', e => { d.fabric = e.target.value; });
  $('#edFit').addEventListener('input', e => { d.fit = e.target.value; });
  $('#edDesc').addEventListener('input', e => { d.desc = e.target.value; });
  $('#edRating').addEventListener('input', e => { d.rating = Math.min(5, num(e.target.value)); });
  $('#edReviews').addEventListener('input', e => { d.reviews = Math.round(num(e.target.value)); });

  $('#edPrice').addEventListener('input', e => { d.price = Math.round(num(e.target.value)); paintLive(); });
  $('#edOld').addEventListener('input', e => {
    const v = Math.round(num(e.target.value));
    d.old = v > 0 ? v : null;
    paintLive();
  });

  $('#edPct').addEventListener('click', e => {
    const b = e.target.closest('[data-p]'); if (!b) return;
    const pct = +b.dataset.p;
    /* the "was" price is whatever the piece normally sells for */
    const base = d.old && d.old > d.price ? d.old : d.price;
    if (!base) { toast('Set a price first', 'Enter the selling price, then pick a discount.'); return; }
    d.old = base;
    d.price = Math.round(base * (1 - pct / 100));
    $('#edPrice').value = d.price;
    $('#edOld').value = d.old;
    $$('#edPct button').forEach(x => x.classList.toggle('on', x === b));
    paintLive();
  });

  $('#edStock').addEventListener('click', e => {
    d.stock = !d.stock;
    e.currentTarget.classList.toggle('on', d.stock);
  });

  $('#edSizes').addEventListener('click', e => {
    const b = e.target.closest('[data-s]'); if (!b) return;
    const s = b.dataset.s, i = d.sizes.indexOf(s);
    if (i > -1) d.sizes.splice(i, 1); else d.sizes.push(s);
    b.classList.toggle('on', d.sizes.includes(s));
  });

  $('#edColors').addEventListener('click', e => {
    const b = e.target.closest('[data-col]'); if (!b) return;
    const c = BC.palette[b.dataset.col];
    const i = d.colors.findIndex(x => x.name === c.name);
    if (i > -1){
      if (d.colors.length === 1){ toast('Keep one colour', 'A product needs at least one colour.'); return; }
      d.colors.splice(i, 1);
    } else d.colors.push({ name:c.name, hex:c.hex });
    b.classList.toggle('on', d.colors.some(x => x.name === c.name));
    paintArt();
  });
}

function paintArt(){
  $('#edArt').innerHTML = BC.garment(draft.type, draft.colors[0].hex, { pattern:draft.pattern });
  $('#edColourNames').textContent = draft.colors.map(c => c.name).join(', ');
}

function paintLive(){
  const d = draft;
  const hasOff = d.old && d.old > d.price;
  const pct = hasOff ? Math.round((1 - d.price / d.old) * 100) : 0;
  $('#edLive').innerHTML = hasOff
    ? `<b>${money(d.price)}</b><s>${money(d.old)}</s><em>-${pct}%</em>`
    : `<b>${money(d.price)}</b><span class="none">No discount &mdash; pick a percentage or type a “was” price.</span>`;
}

/* save / delete */
$('#edSave').addEventListener('click', () => {
  const d = draft;
  if (!d.name.trim()){ toast('Name needed', 'Give the product a name first.'); return; }
  if (!(d.price > 0)){ toast('Price needed', 'Selling price must be more than zero.'); return; }
  if (!d.sizes.length){ toast('Pick a size', 'Choose at least one size.'); return; }
  if (d.old && d.old <= d.price) d.old = null;   /* a "was" price below the selling price is not a discount */

  d.name = d.name.trim();
  if (d.id){
    const i = list.findIndex(p => p.id === d.id);
    list[i] = d;
  } else {
    d.id = BC.nextId(list);
    list.unshift(d);
  }
  closeSheets();
  persist(d.name + ' updated.');
});

$('#edDelete').addEventListener('click', () => {
  if (!draft.id) return;
  if (!confirm('Delete "' + draft.name + '" from the catalog?')) return;
  list = list.filter(p => p.id !== draft.id);
  closeSheets();
  persist('Product deleted.');
});

$('#addBtn').addEventListener('click', () => openEditor(null));

/* ==========================================================================
   BULK DISCOUNT
   ========================================================================== */
$('#bulkCat').innerHTML = '<option value="all">Every product</option>' +
  BC.categories.map(c => `<option value="${c.key}">${c.name}</option>`).join('');

function bulkTargets(){ return list.filter(p => bulk.cat === 'all' || p.cat === bulk.cat); }

function bulkPreview(){
  const n = bulkTargets().length;
  $('#bulkApply').disabled = !bulk.pct;
  $('#bulkPreview').textContent = bulk.pct
    ? `${bulk.pct}% off ${n} product${n === 1 ? '' : 's'}. The current price becomes the “was” price.`
    : 'Pick a discount to preview.';
}

$('#bulkBtn').addEventListener('click', () => { bulk = { cat:'all', pct:0 };
  $('#bulkCat').value = 'all'; $$('#bulkPct button').forEach(b => b.classList.remove('on'));
  bulkPreview(); openSheet('#bulkSheet'); });
$('#bulkCat').addEventListener('change', e => { bulk.cat = e.target.value; bulkPreview(); });
$('#bulkPct').addEventListener('click', e => {
  const b = e.target.closest('[data-p]'); if (!b) return;
  bulk.pct = +b.dataset.p;
  $$('#bulkPct button').forEach(x => x.classList.toggle('on', x === b));
  bulkPreview();
});

$('#bulkApply').addEventListener('click', () => {
  const targets = bulkTargets();
  targets.forEach(p => {
    const base = p.old && p.old > p.price ? p.old : p.price;
    p.old = base;
    p.price = Math.round(base * (1 - bulk.pct / 100));
  });
  closeSheets();
  persist(bulk.pct + '% off applied to ' + targets.length + ' products.');
});

$('#bulkClear').addEventListener('click', () => {
  const targets = bulkTargets().filter(p => p.old && p.old > p.price);
  targets.forEach(p => { p.price = p.old; p.old = null; });
  closeSheets();
  persist('Discount cleared on ' + targets.length + ' products.');
});

/* ==========================================================================
   TOOLS: export / import / pin / reset
   ========================================================================== */
const json = () => JSON.stringify(list, null, 2);

$('#toolsBtn').addEventListener('click', () => openSheet('#toolsSheet'));

$('#copyJson').addEventListener('click', async () => {
  const text = json();
  try {
    await navigator.clipboard.writeText(text);
    toast('Copied', 'Catalog JSON is on your clipboard.');
  } catch (e) {
    /* clipboard API needs https or localhost — fall back to a selectable field */
    const ta = document.createElement('textarea');
    ta.value = text;
    ta.style.cssText = 'position:fixed;top:10%;left:5%;width:90%;height:60%;z-index:99;';
    document.body.appendChild(ta);
    ta.select();
    let ok = false;
    try { ok = document.execCommand('copy'); } catch (err) {}
    ta.remove();
    toast(ok ? 'Copied' : 'Copy manually', ok ? 'Catalog JSON is on your clipboard.' : 'Use Download instead.');
  }
});

$('#downloadJson').addEventListener('click', () => {
  const blob = new Blob([json()], { type:'application/json' });
  const url = URL.createObjectURL(blob);
  const a = document.createElement('a');
  a.href = url; a.download = 'catalog.json';
  document.body.appendChild(a); a.click(); a.remove();
  setTimeout(() => URL.revokeObjectURL(url), 1000);
  toast('Downloading', 'Save it as assets/data/catalog.json');
});

if (navigator.share){
  const btn = $('#shareJson');
  btn.hidden = false;
  btn.addEventListener('click', async () => {
    const file = new File([json()], 'catalog.json', { type:'application/json' });
    try {
      if (navigator.canShare && navigator.canShare({ files:[file] })) await navigator.share({ files:[file], title:'Black Crest catalog' });
      else await navigator.share({ title:'Black Crest catalog', text:json() });
    } catch (e) { /* the user dismissed the share sheet */ }
  });
}

$('#importJson').addEventListener('change', e => {
  const file = e.target.files && e.target.files[0];
  if (!file) return;
  const fr = new FileReader();
  fr.onload = () => {
    let data;
    try { data = JSON.parse(fr.result); }
    catch (err) { toast('Bad file', 'That is not valid JSON.'); return; }
    if (!Array.isArray(data) || !data.length){ toast('Bad file', 'Expected a list of products.'); return; }
    const bad = data.find(p => !p || typeof p.name !== 'string' || !(p.price > 0) || !Array.isArray(p.colors) || !p.colors.length);
    if (bad){ toast('Bad file', 'Every product needs a name, price and colour.'); return; }
    if (!confirm('Replace the current catalog with ' + data.length + ' products from this file?')) return;
    list = data;
    persist(data.length + ' products imported.');
  };
  fr.readAsText(file);
  e.target.value = '';
});

$('#savePin').addEventListener('click', () => {
  const v = $('#newPin').value.trim();
  if (!/^\d{4}$/.test(v)){ toast('Four digits', 'The PIN must be exactly four numbers.'); return; }
  try { localStorage.setItem(PIN_KEY, v); toast('PIN updated', 'You will need it next time.'); $('#newPin').value = ''; }
  catch (e) { toast('Could not save', 'Browser storage is blocked.'); }
});

$('#resetCat').addEventListener('click', () => {
  if (!confirm('Throw away every local change and restore the original 28 products?')) return;
  list = BC.resetCatalog();
  BC.products = list.map(p => JSON.parse(JSON.stringify(p)));
  closeSheets();
  paintAll();
  toast('Catalog reset', 'Back to the shipped 28 products.');
});

/* ==========================================================================
   BOOT
   ========================================================================== */
function boot(){ paintAll(); }

})();
