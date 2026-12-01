/* ==========================================================================
   BLACK CREST — application
   ========================================================================== */
(function () {
'use strict';

const $  = (s, r) => (r || document).querySelector(s);
const $$ = (s, r) => Array.from((r || document).querySelectorAll(s));
const money = n => '৳' + Number(n).toLocaleString('en-IN');
const FREE_SHIP = 5000;
const SHIP_COST = 120;
const PAGE = 8;

const store = {
  get(k, f){ try { return JSON.parse(localStorage.getItem(k)) ?? f; } catch(e){ return f; } },
  set(k, v){ try { localStorage.setItem(k, JSON.stringify(v)); } catch(e){} }
};

const state = {
  cart : store.get('bc_cart', []),
  wish : store.get('bc_wish', []),
  f : { cats:[], sizes:[], colors:[], max:12000, sale:false, stock:false, q:'', sort:'featured' },
  shown : PAGE,
  testi : 0
};

/* ==========================================================================
   1. PRELOADER
   ========================================================================== */
(function preloader(){
  const el = $('#preloader'), bar = $('#preBar'), num = $('#preNum');
  let p = 0;
  const tick = setInterval(() => {
    p += Math.random() * 16 + 6;
    if (p >= 100) { p = 100; clearInterval(tick); done(); }
    bar.style.width = p + '%';
    num.textContent = Math.round(p);
  }, 130);

  function done(){
    setTimeout(() => {
      el.classList.add('done');
      document.body.classList.add('loaded');
      setTimeout(() => el.classList.add('hide'), 1500);
    }, 380);
  }
})();

/* ==========================================================================
   2. CUSTOM CURSOR
   ========================================================================== */
(function cursor(){
  if (matchMedia('(hover:none)').matches || innerWidth < 900) return;
  const dot = $('#cursorDot'), ring = $('#cursorRing');
  let mx = 0, my = 0, rx = 0, ry = 0;

  addEventListener('mousemove', e => {
    mx = e.clientX; my = e.clientY;
    dot.style.transform = `translate(${mx}px,${my}px)`;
  }, { passive:true });

  (function loop(){
    rx += (mx - rx) * 0.16;
    ry += (my - ry) * 0.16;
    ring.style.transform = `translate(${rx}px,${ry}px)`;
    requestAnimationFrame(loop);
  })();

  document.addEventListener('mouseover', e => {
    const t = e.target.closest('a,button,.card-media,[data-cursor]');
    ring.classList.remove('link', 'view');
    if (!t) return;
    if (t.classList.contains('card-media') || t.dataset.cursor === 'view') ring.classList.add('view');
    else ring.classList.add('link');
  });
})();

/* ==========================================================================
   3. SCROLL: progress, header, nav highlight, to-top, parallax
   ========================================================================== */
(function scrollFx(){
  const bar = $('#scrollBar'), header = $('#header'), toTop = $('#toTop');
  const parallax = $$('[data-parallax]');
  let last = 0, ticking = false;

  function frame(){
    const y = scrollY;
    const h = document.documentElement.scrollHeight - innerHeight;
    bar.style.width = (h > 0 ? (y / h) * 100 : 0) + '%';

    header.classList.toggle('stuck', y > 20);
    header.classList.toggle('hide', y > 420 && y > last && !document.body.classList.contains('locked'));
    toTop.classList.toggle('on', y > 700);

    parallax.forEach(el => {
      el.style.transform = `translate(-50%,calc(-50% + ${y * parseFloat(el.dataset.parallax)}px))`;
    });

    last = y;
    ticking = false;
  }

  addEventListener('scroll', () => {
    if (!ticking) { ticking = true; requestAnimationFrame(frame); }
  }, { passive:true });

  toTop.addEventListener('click', () => scrollTo({ top:0, behavior:'smooth' }));

  /* nav highlight */
  const links = $$('.nav-link');
  const secs = links.map(l => $(l.getAttribute('href'))).filter(Boolean);
  const navIO = new IntersectionObserver(entries => {
    entries.forEach(en => {
      if (!en.isIntersecting) return;
      links.forEach(l => l.classList.toggle('active', l.getAttribute('href') === '#' + en.target.id));
    });
  }, { rootMargin:'-45% 0px -50% 0px' });
  secs.forEach(s => navIO.observe(s));
})();

/* ==========================================================================
   4. REVEAL / SPLIT TITLES / COUNTERS
   ========================================================================== */
const io = new IntersectionObserver(entries => {
  entries.forEach(en => {
    if (!en.isIntersecting) return;
    en.target.classList.add('in');
    io.unobserve(en.target);
  });
}, { threshold:0.12, rootMargin:'0px 0px -60px 0px' });

function observe(root){
  $$('.reveal,.card,.cat-card,.lb-item', root || document).forEach((el, i) => {
    if (el.dataset.obs) return;
    el.dataset.obs = '1';
    el.style.transitionDelay = Math.min(i % 8, 7) * 0.06 + 's';
    io.observe(el);
  });
}

function splitTitles(){
  $$('.split-title').forEach(el => {
    if (el.dataset.split) return;
    el.dataset.split = '1';
    const words = el.textContent.trim().split(/\s+/);
    el.textContent = '';
    let i = 0;
    words.forEach((word, w) => {
      /* one wrapper per word so a heading never breaks mid-word */
      const wrap = document.createElement('span');
      wrap.className = 'wd';
      word.split('').forEach(c => {
        const sp = document.createElement('span');
        sp.className = 'ch';
        sp.textContent = c;
        sp.style.animationDelay = (i++ * 0.022) + 's';
        wrap.appendChild(sp);
      });
      el.appendChild(wrap);
      if (w < words.length - 1) el.appendChild(document.createTextNode(' '));
    });
    io.observe(el);
  });
}

const countIO = new IntersectionObserver(entries => {
  entries.forEach(en => {
    if (!en.isIntersecting) return;
    const el = en.target, to = +el.dataset.to, suf = el.dataset.suffix || '';
    const start = performance.now(), dur = 1600;
    (function step(t){
      const p = Math.min((t - start) / dur, 1);
      const e = 1 - Math.pow(1 - p, 3);
      el.textContent = Math.round(to * e).toLocaleString('en-IN') + suf;
      if (p < 1) requestAnimationFrame(step);
    })(start);
    countIO.unobserve(el);
  });
}, { threshold:0.5 });

/* ==========================================================================
   5. THEME
   ========================================================================== */
(function theme(){
  const saved = store.get('bc_theme', 'dark');
  document.documentElement.dataset.theme = saved;
  $('#themeBtn').addEventListener('click', () => {
    const next = document.documentElement.dataset.theme === 'dark' ? 'light' : 'dark';
    document.documentElement.dataset.theme = next;
    store.set('bc_theme', next);
    toast('Theme switched', next === 'dark' ? 'Back to the dark crest.' : 'Ivory mode on.');
  });
})();

/* ==========================================================================
   6. MOBILE MENU
   ========================================================================== */
(function menu(){
  const burger = $('#burger'), mm = $('#mobileMenu');
  const toggle = on => {
    burger.classList.toggle('on', on);
    mm.classList.toggle('open', on);
    document.body.classList.toggle('locked', on);
  };
  burger.addEventListener('click', () => toggle(!mm.classList.contains('open')));
  $$('.mm-link').forEach(a => a.addEventListener('click', () => toggle(false)));
})();

/* ==========================================================================
   7. MAGNETIC BUTTONS
   ========================================================================== */
function magnetic(root){
  if (innerWidth < 900) return;
  $$('.magnetic', root || document).forEach(el => {
    if (el.dataset.mag) return;
    el.dataset.mag = '1';
    el.addEventListener('mousemove', e => {
      const r = el.getBoundingClientRect();
      el.style.transform = `translate(${(e.clientX - r.left - r.width / 2) * 0.22}px,${(e.clientY - r.top - r.height / 2) * 0.3}px)`;
    });
    el.addEventListener('mouseleave', () => { el.style.transform = ''; });
  });
}

/* ==========================================================================
   8. HERO
   ========================================================================== */
(function hero(){
  const stage = $('#heroStage');
  /* preferred pieces, topped up from the catalog if any were removed */
  let picks = ['bc-1', 'bc-5', 'bc-3']
    .map(id => BC.products.find(p => p.id === id))
    .filter(Boolean);
  if (picks.length < 3)
    picks = picks.concat(BC.products.filter(p => !picks.includes(p))).slice(0, 3);
  if (!picks.length) return;

  stage.innerHTML = picks.map(p => `
    <div class="hs-card" data-id="${p.id}">
      ${BC.garment(p.type, p.colors[0].hex, { pattern:p.pattern })}
      <span class="hs-tag">${p.name}</span>
    </div>`).join('');

  $$('.hs-card', stage).forEach(c => c.addEventListener('click', () => openQuick(c.dataset.id)));

  if (innerWidth > 1024) {
    stage.addEventListener('mousemove', e => {
      const r = stage.getBoundingClientRect();
      const x = (e.clientX - r.left) / r.width - 0.5;
      const y = (e.clientY - r.top) / r.height - 0.5;
      $$('.hs-card', stage).forEach((c, i) => {
        const d = [16, -12, 22][i];
        c.style.transform = `translate3d(${x * d}px,${y * d}px,0) rotateY(${x * 7}deg) rotateX(${-y * 7}deg)`;
      });
    });
    stage.addEventListener('mouseleave', () => {
      $$('.hs-card', stage).forEach(c => { c.style.transform = ''; });
    });
  }

  /* rotating featured tag */
  let feat = BC.products.filter(p => p.rating >= 4.7).slice(0, 6);
  if (!feat.length) feat = BC.products.slice(0, 6);
  if (!feat.length) return;
  const nameEl = $('#heroTagName'), priceEl = $('#heroTagPrice');
  let i = 0;
  const show = () => {
    const p = feat[i % feat.length];
    nameEl.style.opacity = priceEl.style.opacity = 0;
    setTimeout(() => {
      nameEl.textContent = p.name;
      priceEl.textContent = money(p.price);
      nameEl.style.opacity = priceEl.style.opacity = 1;
    }, 320);
    i++;
  };
  nameEl.style.transition = priceEl.style.transition = 'opacity .3s ease';
  show();
  setInterval(show, 3800);
})();

/* ==========================================================================
   9. CATEGORIES
   ========================================================================== */
(function cats(){
  const countIn = key => {
    const n = BC.products.filter(p => p.cat === key).length;
    return n + (n === 1 ? ' piece' : ' pieces');
  };
  $('#catGrid').innerHTML = BC.categories.map(c => `
    <article class="cat-card" data-cat="${c.key}">
      <div class="cat-art">${BC.garment(c.type, c.hex, { bg:'transparent', crest:false })}</div>
      <div class="cat-body">
        <h3>${c.name}</h3>
        <p>${countIn(c.key)}</p>
      </div>
      <span class="cat-arrow"><svg viewBox="0 0 24 24"><path d="M5 12h14M13 6l6 6-6 6"/></svg></span>
    </article>`).join('');

  $$('.cat-card').forEach(c => c.addEventListener('click', () => {
    state.f.cats = [c.dataset.cat];
    state.shown = PAGE;
    syncFilterUI();
    render();
    $('#shop').scrollIntoView({ behavior:'smooth' });
    toast('Filtered', BC.categories.find(x => x.key === c.dataset.cat).name + ' only.');
  }));
})();

/* ==========================================================================
   10. LOOKBOOK
   ========================================================================== */
(function lb(){
  $('#lbGrid').innerHTML = BC.lookbook.map(l => `
    <figure class="lb-item">
      ${BC.garment(l.type, l.hex, { pattern:l.pattern })}
      <figcaption class="lb-cap"><span>${l.tag}</span><b>${l.title}</b></figcaption>
    </figure>`).join('');
})();

/* ==========================================================================
   11. FILTER UI
   ========================================================================== */
(function filterUI(){
  $('#fCat').innerHTML = BC.categories
    .map(c => `<button class="chip" data-cat="${c.key}">${c.name}</button>`).join('');

  const sizes = [...new Set(BC.products.flatMap(p => p.sizes))];
  $('#fSize').innerHTML = sizes.map(s => `<button class="chip" data-size="${s}">${s}</button>`).join('');

  const colors = [];
  BC.products.forEach(p => p.colors.forEach(c => {
    if (!colors.some(x => x.name === c.name)) colors.push(c);
  }));
  $('#fColor').innerHTML = colors
    .map(c => `<button class="sw" data-color="${c.name}" title="${c.name}" style="background:${c.hex}"></button>`).join('');

  const multi = (arr, v) => {
    const i = arr.indexOf(v);
    if (i > -1) arr.splice(i, 1); else arr.push(v);
  };

  $('#fCat').addEventListener('click', e => {
    const b = e.target.closest('.chip'); if (!b) return;
    multi(state.f.cats, b.dataset.cat); after();
  });
  $('#fSize').addEventListener('click', e => {
    const b = e.target.closest('.chip'); if (!b) return;
    multi(state.f.sizes, b.dataset.size); after();
  });
  $('#fColor').addEventListener('click', e => {
    const b = e.target.closest('.sw'); if (!b) return;
    multi(state.f.colors, b.dataset.color); after();
  });
  $('#fPrice').addEventListener('input', e => {
    state.f.max = +e.target.value;
    $('#priceOut').textContent = money(state.f.max);
    after();
  });
  $('#fSale').addEventListener('change', e => { state.f.sale = e.target.checked; after(); });
  $('#fStock').addEventListener('change', e => { state.f.stock = e.target.checked; after(); });
  $('#sortSel').addEventListener('change', e => { state.f.sort = e.target.value; after(); });

  let t;
  $('#gridSearch').addEventListener('input', e => {
    clearTimeout(t);
    t = setTimeout(() => { state.f.q = e.target.value.trim().toLowerCase(); after(); }, 220);
  });

  const reset = () => {
    state.f = { cats:[], sizes:[], colors:[], max:12000, sale:false, stock:false, q:'', sort:'featured' };
    $('#gridSearch').value = '';
    $('#sortSel').value = 'featured';
    $('#fSale').checked = $('#fStock').checked = false;
    $('#fPrice').value = 12000;
    $('#priceOut').textContent = money(12000);
    after();
  };
  $('#resetF').addEventListener('click', reset);
  $('#emptyReset').addEventListener('click', reset);

  function after(){ state.shown = PAGE; syncFilterUI(); render(); }

  /* mobile drawer */
  $('#filterToggle').addEventListener('click', () => {
    $('#filters').classList.add('open');
    $('#scrim').classList.add('on');
    document.body.classList.add('locked');
  });
  $('#closeFilters').addEventListener('click', closeAll);

  $('#priceOut').textContent = money(12000);
})();

function syncFilterUI(){
  $$('#fCat .chip').forEach(b => b.classList.toggle('on', state.f.cats.includes(b.dataset.cat)));
  $$('#fSize .chip').forEach(b => b.classList.toggle('on', state.f.sizes.includes(b.dataset.size)));
  $$('#fColor .sw').forEach(b => b.classList.toggle('on', state.f.colors.includes(b.dataset.color)));
}

/* ==========================================================================
   12. PRODUCT GRID
   ========================================================================== */
function filtered(){
  const f = state.f;
  let list = BC.products.filter(p => {
    if (f.cats.length && !f.cats.includes(p.cat)) return false;
    if (f.sizes.length && !p.sizes.some(s => f.sizes.includes(s))) return false;
    if (f.colors.length && !p.colors.some(c => f.colors.includes(c.name))) return false;
    if (p.price > f.max) return false;
    if (f.sale && !p.old) return false;
    if (f.stock && !p.stock) return false;
    if (f.q) {
      const hay = (p.name + ' ' + p.cat + ' ' + p.type + ' ' + p.fabric + ' ' + p.desc).toLowerCase();
      if (!hay.includes(f.q)) return false;
    }
    return true;
  });

  const by = {
    new    : (a, b) => b.added - a.added,
    low    : (a, b) => a.price - b.price,
    high   : (a, b) => b.price - a.price,
    rating : (a, b) => b.rating - a.rating || b.reviews - a.reviews,
    featured: (a, b) => (b.rating * 20 + b.added) - (a.rating * 20 + a.added)
  };
  return list.sort(by[f.sort] || by.featured);
}

function stars(r){
  return '<svg viewBox="0 0 24 24"><path d="M12 2l3 6.5 7 .9-5 4.8 1.2 7L12 18l-6.2 3.2L7 14.2l-5-4.8 7-.9z"/></svg>'
    + '<span>' + r.toFixed(1) + '</span>';
}

function cardHTML(p){
  const fav = state.wish.includes(p.id);
  const off = p.old ? Math.round((1 - p.price / p.old) * 100) : 0;
  return `
  <article class="card ${p.stock ? '' : 'sold'}" data-id="${p.id}">
    <div class="card-media" data-id="${p.id}">
      ${BC.garment(p.type, p.colors[0].hex, { pattern:p.pattern })}
      <span class="card-shine"></span>
      <div class="tags">
        ${p.badge === 'new' ? '<span class="tag new">New</span>' : ''}
        ${p.old ? `<span class="tag">-${off}%</span>` : ''}
        ${p.stock ? '' : '<span class="tag out">Sold out</span>'}
      </div>
      <button class="card-fav ${fav ? 'on' : ''}" data-fav="${p.id}" aria-label="Save">
        <svg viewBox="0 0 24 24"><path d="M12 20s-7.5-4.6-9.3-9A5 5 0 0112 5.6 5 5 0 0121.3 11C19.5 15.4 12 20 12 20z"/></svg>
      </button>
      <div class="card-hover">
        <button class="mini-btn" data-add="${p.id}">${p.stock ? 'Add to Bag' : 'Notify Me'}</button>
        <button class="mini-btn alt" data-quick="${p.id}" aria-label="Quick view">
          <svg viewBox="0 0 24 24"><path d="M2 12s3.6-7 10-7 10 7 10 7-3.6 7-10 7-10-7-10-7z"/><circle cx="12" cy="12" r="3"/></svg>
        </button>
      </div>
    </div>
    <div class="card-body">
      <div class="card-cat">${p.cat}</div>
      <h3 class="card-title">${p.name}</h3>
      <div class="card-foot">
        <div class="price"><b>${money(p.price)}</b>${p.old ? `<s>${money(p.old)}</s>` : ''}</div>
        <div class="rate">${stars(p.rating)}</div>
      </div>
      <div class="card-colors">${p.colors.map(c => `<i style="background:${c.hex}" title="${c.name}"></i>`).join('')}</div>
    </div>
  </article>`;
}

function render(){
  const list = filtered();
  const slice = list.slice(0, state.shown);
  const grid = $('#productGrid');

  grid.innerHTML = slice.map(cardHTML).join('');
  $('#resultCount').textContent = list.length + (list.length === 1 ? ' product' : ' products');
  $('#emptyState').hidden = list.length !== 0;
  $('#loadMore').parentElement.style.display = state.shown < list.length ? 'flex' : 'none';

  observe(grid);
  requestAnimationFrame(() => $$('.card', grid).forEach(c => c.classList.add('in')));
}

$('#loadMore').addEventListener('click', () => {
  state.shown += PAGE;
  render();
});

/* delegated card actions */
$('#productGrid').addEventListener('click', e => {
  const fav = e.target.closest('[data-fav]');
  if (fav) { toggleWish(fav.dataset.fav); return; }

  const add = e.target.closest('[data-add]');
  if (add) { quickAdd(add.dataset.add); return; }

  const q = e.target.closest('[data-quick]');
  if (q) { openQuick(q.dataset.quick); return; }

  const media = e.target.closest('.card-media');
  if (media) openQuick(media.dataset.id);
});

/* ==========================================================================
   13. CART
   ========================================================================== */
function keyOf(id, size, color){ return id + '::' + size + '::' + color; }

function addToCart(id, size, color, qty){
  const p = BC.products.find(x => x.id === id);
  if (!p) return;
  if (!p.stock) { toast('Sold out', 'We will restock this piece soon.'); return; }

  const k = keyOf(id, size, color);
  const found = state.cart.find(i => i.key === k);
  if (found) found.qty += (qty || 1);
  else state.cart.push({ key:k, id, size, color, qty: qty || 1 });

  saveCart();
  bump('#cartCount');
  toast('Added to bag', `${p.name} · ${size} · ${color}`);
}

function quickAdd(id){
  const p = BC.products.find(x => x.id === id);
  if (!p) return;
  if (!p.stock) { toast('Sold out', 'Tap the eye icon to join the waitlist.'); return; }
  addToCart(id, p.sizes[Math.min(1, p.sizes.length - 1)], p.colors[0].name, 1);
}

function saveCart(){
  store.set('bc_cart', state.cart);
  drawCart();
}

function cartLines(){
  return state.cart.map(i => {
    const p = BC.products.find(x => x.id === i.id);
    return p ? { ...i, p } : null;
  }).filter(Boolean);
}

function drawCart(){
  const lines = cartLines();
  const qty = lines.reduce((s, l) => s + l.qty, 0);
  const sub = lines.reduce((s, l) => s + l.qty * l.p.price, 0);
  const ship = sub === 0 || sub >= FREE_SHIP ? 0 : SHIP_COST;

  $('#cartCount').textContent = qty;
  $('#cartCount').classList.toggle('on', qty > 0);
  $('#tabCartCount').textContent = qty;
  $('#tabCartCount').classList.toggle('on', qty > 0);
  $('#cartQty').textContent = qty;
  $('#cartSub').textContent = money(sub);
  $('#cartShip').textContent = ship ? money(ship) : 'Free';
  $('#cartTotal').textContent = money(sub + ship);

  const pct = Math.min(100, (sub / FREE_SHIP) * 100);
  $('#shipFill').style.width = pct + '%';
  $('#shipTxt').innerHTML = sub >= FREE_SHIP
    ? 'Free delivery unlocked — <b>enjoy</b>'
    : `Spend <b>${money(FREE_SHIP - sub)}</b> more for free delivery`;

  $('#cartItems').innerHTML = lines.length ? lines.map(l => `
    <div class="line-item" data-key="${l.key}">
      <div class="li-media">${BC.garment(l.p.type, colorHex(l.p, l.color), { pattern:l.p.pattern, crest:false })}</div>
      <div class="li-info">
        <h6>${l.p.name}</h6>
        <div class="li-meta">${l.size} · ${l.color}</div>
        <div class="qty">
          <button data-dec="${l.key}">−</button><span>${l.qty}</span><button data-inc="${l.key}">+</button>
        </div>
      </div>
      <div class="li-right">
        <b>${money(l.p.price * l.qty)}</b>
        <button class="li-del" data-del="${l.key}">Remove</button>
      </div>
    </div>`).join('') : emptyBox('Your bag is empty', 'Nothing chosen yet. The collection is waiting.');

  $('#checkoutBtn').disabled = lines.length === 0;
  $('#checkoutBtn').style.opacity = lines.length ? 1 : .45;
}

function colorHex(p, name){
  const c = p.colors.find(x => x.name === name);
  return c ? c.hex : p.colors[0].hex;
}

function emptyBox(h, s){
  return `<div class="drawer-empty">
    <svg viewBox="0 0 24 24"><path d="M6 8h12l1 12H5L6 8z"/><path d="M9 8V6a3 3 0 116 0v2"/></svg>
    <h5>${h}</h5><p>${s}</p></div>`;
}

$('#cartItems').addEventListener('click', e => {
  const inc = e.target.closest('[data-inc]'), dec = e.target.closest('[data-dec]'), del = e.target.closest('[data-del]');
  if (inc) { const i = state.cart.find(x => x.key === inc.dataset.inc); if (i) i.qty++; saveCart(); }
  if (dec) {
    const i = state.cart.find(x => x.key === dec.dataset.dec);
    if (i) { i.qty--; if (i.qty <= 0) state.cart = state.cart.filter(x => x.key !== i.key); }
    saveCart();
  }
  if (del) { state.cart = state.cart.filter(x => x.key !== del.dataset.del); saveCart(); toast('Removed', 'Item taken out of your bag.'); }
});

/* ==========================================================================
   14. WISHLIST
   ========================================================================== */
function toggleWish(id){
  const i = state.wish.indexOf(id);
  const p = BC.products.find(x => x.id === id);
  if (i > -1) { state.wish.splice(i, 1); toast('Removed', p.name + ' left your wishlist.'); }
  else { state.wish.push(id); bump('#wishCount'); toast('Saved', p.name + ' added to wishlist.'); }
  store.set('bc_wish', state.wish);
  drawWish();
  $$(`[data-fav="${id}"]`).forEach(b => b.classList.toggle('on', state.wish.includes(id)));
}

function drawWish(){
  const list = state.wish.map(id => BC.products.find(p => p.id === id)).filter(Boolean);
  $('#wishCount').textContent = list.length;
  $('#wishCount').classList.toggle('on', list.length > 0);
  $('#tabWishCount').textContent = list.length;
  $('#tabWishCount').classList.toggle('on', list.length > 0);
  $('#wishQty').textContent = list.length;

  $('#wishItems').innerHTML = list.length ? list.map(p => `
    <div class="line-item">
      <div class="li-media">${BC.garment(p.type, p.colors[0].hex, { pattern:p.pattern, crest:false })}</div>
      <div class="li-info">
        <h6>${p.name}</h6>
        <div class="li-meta">${p.cat} · ${p.fit}</div>
        <button class="mini-btn" style="max-width:130px" data-wadd="${p.id}">Add to Bag</button>
      </div>
      <div class="li-right">
        <b>${money(p.price)}</b>
        <button class="li-del" data-wdel="${p.id}">Remove</button>
      </div>
    </div>`).join('') : emptyBox('No saved pieces', 'Tap the heart on anything you want to keep an eye on.');
}

$('#wishItems').addEventListener('click', e => {
  const a = e.target.closest('[data-wadd]'), d = e.target.closest('[data-wdel]');
  if (a) quickAdd(a.dataset.wadd);
  if (d) toggleWish(d.dataset.wdel);
});

/* ==========================================================================
   15. QUICK VIEW
   ========================================================================== */
let qv = { id:null, size:null, color:null, qty:1 };

function openQuick(id){
  const p = BC.products.find(x => x.id === id);
  if (!p) return;
  qv = { id, size:p.sizes[Math.min(1, p.sizes.length - 1)], color:p.colors[0].name, qty:1 };
  paintQuick();
  openLayer('#quickView');
}

function paintQuick(){
  const p = BC.products.find(x => x.id === qv.id);
  const off = p.old ? Math.round((1 - p.price / p.old) * 100) : 0;

  $('#qvMedia').innerHTML = BC.garment(p.type, colorHex(p, qv.color), { pattern:p.pattern });
  $('#qvInfo').innerHTML = `
    <div class="qv-cat">${p.cat} · ${p.fit}</div>
    <h3>${p.name}</h3>
    <div class="rate" style="margin-bottom:14px">${stars(p.rating)} <span style="color:var(--txt-dim)">(${p.reviews} reviews)</span></div>
    <div class="qv-price">
      <b>${money(p.price)}</b>
      ${p.old ? `<s>${money(p.old)}</s><span class="tag">-${off}%</span>` : ''}
    </div>
    <p class="qv-desc">${p.desc}</p>

    <div class="opt-row">
      <h6>Colour — <span style="color:var(--gold)">${qv.color}</span></h6>
      <div class="swatches">
        ${p.colors.map(c => `<button class="sw ${c.name === qv.color ? 'on' : ''}" data-qc="${c.name}" title="${c.name}" style="background:${c.hex}"></button>`).join('')}
      </div>
    </div>

    <div class="opt-row">
      <h6>Size</h6>
      <div class="chips sizes">
        ${p.sizes.map(s => `<button class="chip ${s === qv.size ? 'on' : ''}" data-qs="${s}">${s}</button>`).join('')}
      </div>
    </div>

    <div class="opt-row">
      <h6>Quantity</h6>
      <div class="qty"><button data-qq="-1">−</button><span>${qv.qty}</span><button data-qq="1">+</button></div>
    </div>

    <div class="qv-actions">
      <button class="btn btn-gold magnetic" data-qadd><span>${p.stock ? 'Add to Bag — ' + money(p.price * qv.qty) : 'Sold Out'}</span></button>
      <button class="btn btn-ghost" data-qfav><span>${state.wish.includes(p.id) ? 'Saved' : 'Wishlist'}</span></button>
    </div>

    <div class="qv-meta">
      <span>Fabric: <b>${p.fabric}</b></span>
      <span>Delivery: <b>Free over ${money(FREE_SHIP)}, 2–4 days nationwide</b></span>
      <span>Returns: <b>7-day exchange, free showroom alteration</b></span>
    </div>`;
  magnetic($('#qvInfo'));
}

$('#qvInfo').addEventListener('click', e => {
  const c = e.target.closest('[data-qc]'), s = e.target.closest('[data-qs]'),
        q = e.target.closest('[data-qq]'), a = e.target.closest('[data-qadd]'),
        f = e.target.closest('[data-qfav]');
  if (c) { qv.color = c.dataset.qc; paintQuick(); }
  if (s) { qv.size = s.dataset.qs; paintQuick(); }
  if (q) { qv.qty = Math.max(1, qv.qty + (+q.dataset.qq)); paintQuick(); }
  if (f) { toggleWish(qv.id); paintQuick(); }
  if (a) {
    addToCart(qv.id, qv.size, qv.color, qv.qty);
    closeAll();
    setTimeout(() => openLayer('#cartDrawer'), 320);
  }
});

/* ==========================================================================
   16. SEARCH OVERLAY
   ========================================================================== */
(function search(){
  const input = $('#soInput'), out = $('#soResults');

  function run(q){
    q = q.trim().toLowerCase();
    if (!q) {
      out.innerHTML = '<div class="so-note">Start typing to search 28 pieces across six categories.</div>';
      return;
    }
    const hits = BC.products.filter(p =>
      (p.name + ' ' + p.cat + ' ' + p.type + ' ' + p.fabric).toLowerCase().includes(q)
    ).slice(0, 8);

    out.innerHTML = hits.length ? hits.map((p, i) => `
      <div class="so-hit" data-hit="${p.id}" style="animation-delay:${i * 0.04}s">
        <div class="m">${BC.garment(p.type, p.colors[0].hex, { pattern:p.pattern, crest:false })}</div>
        <div><b>${p.name}</b><span>${money(p.price)}</span></div>
      </div>`).join('')
      : `<div class="so-note">No match for "${q}". Try shirt, blazer, denim or panjabi.</div>`;
  }

  input.addEventListener('input', e => run(e.target.value));
  $$('.so-tags button').forEach(b => b.addEventListener('click', () => { input.value = b.dataset.q; run(b.dataset.q); }));
  out.addEventListener('click', e => {
    const h = e.target.closest('[data-hit]');
    if (!h) return;
    closeAll();
    setTimeout(() => openQuick(h.dataset.hit), 320);
  });

  $('#searchBtn').addEventListener('click', () => {
    openLayer('#searchOverlay');
    run(input.value);
    setTimeout(() => input.focus(), 380);
  });
})();

/* ==========================================================================
   17. CHECKOUT
   ========================================================================== */
$('#checkoutBtn').addEventListener('click', () => {
  if (!state.cart.length) return;
  paintCheckout();
  closeAll();
  setTimeout(() => openLayer('#checkoutModal'), 320);
});

function paintCheckout(){
  const lines = cartLines();
  const sub = lines.reduce((s, l) => s + l.qty * l.p.price, 0);
  const ship = sub >= FREE_SHIP ? 0 : SHIP_COST;

  $('#coBody').innerHTML = `
    <div>
      <h3>Checkout</h3>
      <p class="sub">${lines.reduce((s, l) => s + l.qty, 0)} item(s) · delivered in 2–4 working days</p>

      <div class="co-sum">
        ${lines.map(l => `<div><span>${l.p.name} × ${l.qty}</span><b>${money(l.p.price * l.qty)}</b></div>`).join('')}
        <div><span>Delivery</span><b>${ship ? money(ship) : 'Free'}</b></div>
        <div class="g"><span>Total</span><b>${money(sub + ship)}</b></div>
      </div>

      <form id="coForm">
        <div class="field"><label>Full name</label><input required placeholder="Your name" /></div>
        <div class="field two">
          <div><label>Phone</label><input required placeholder="01XXXXXXXXX" /></div>
          <div><label>Email</label><input type="email" placeholder="you@email.com" /></div>
        </div>
        <div class="field"><label>Delivery address</label><textarea rows="2" required placeholder="House, road, area, city"></textarea></div>

        <label style="display:block;font-size:.6rem;letter-spacing:.2em;text-transform:uppercase;color:var(--txt-dim);margin-bottom:8px">Payment</label>
        <div class="pay-opts">
          <div class="pay-opt on" data-pay>Cash on Delivery</div>
          <div class="pay-opt" data-pay>bKash</div>
          <div class="pay-opt" data-pay>Card</div>
        </div>

        <button class="btn btn-gold full magnetic" type="submit"><span>Place Order — ${money(sub + ship)}</span></button>
      </form>
    </div>`;

  magnetic($('#coBody'));

  $$('#coBody [data-pay]').forEach(o => o.addEventListener('click', () => {
    $$('#coBody [data-pay]').forEach(x => x.classList.remove('on'));
    o.classList.add('on');
  }));

  $('#coForm').addEventListener('submit', e => {
    e.preventDefault();
    const pay = $('#coBody .pay-opt.on').textContent.trim();
    const oid = 'BC' + Date.now().toString().slice(-7);
    $('#coBody').innerHTML = `
      <div class="co-done">
        <div class="tick"><svg viewBox="0 0 24 24"><path d="M20 6L9 17l-5-5"/></svg></div>
        <h3>Order Confirmed</h3>
        <div class="oid">ORDER ${oid}</div>
        <p>Thank you. We will call to confirm your ${pay} order within the hour.<br>Delivery in 2–4 working days.</p>
        <button class="btn btn-gold magnetic" data-codone><span>Continue Shopping</span></button>
      </div>`;
    magnetic($('#coBody'));
    $('[data-codone]').addEventListener('click', closeAll);

    state.cart = [];
    saveCart();
    toast('Order placed', 'Reference ' + oid);
  });
}

/* ==========================================================================
   18. TESTIMONIALS
   ========================================================================== */
(function testi(){
  const track = $('#testiTrack'), dots = $('#testiDots');
  track.innerHTML = BC.testimonials.map(t => `
    <div class="t-card">
      <div class="t-stars">${'<svg viewBox="0 0 24 24"><path d="M12 2l3 6.5 7 .9-5 4.8 1.2 7L12 18l-6.2 3.2L7 14.2l-5-4.8 7-.9z"/></svg>'.repeat(t.stars)}</div>
      <blockquote>“${t.text}”</blockquote>
      <div class="t-who">
        <div class="t-av">${t.name.charAt(0)}</div>
        <div style="text-align:left"><b>${t.name}</b><span>${t.role}</span></div>
      </div>
    </div>`).join('');

  dots.innerHTML = BC.testimonials.map((_, i) => `<i data-d="${i}"></i>`).join('');

  function go(i){
    state.testi = (i + BC.testimonials.length) % BC.testimonials.length;
    track.style.transform = `translateX(-${state.testi * 100}%)`;
    $$('#testiDots i').forEach((d, j) => d.classList.toggle('on', j === state.testi));
  }

  $('#tPrev').addEventListener('click', () => { go(state.testi - 1); restart(); });
  $('#tNext').addEventListener('click', () => { go(state.testi + 1); restart(); });
  dots.addEventListener('click', e => {
    const d = e.target.closest('[data-d]');
    if (d) { go(+d.dataset.d); restart(); }
  });

  let timer = setInterval(() => go(state.testi + 1), 6000);
  function restart(){ clearInterval(timer); timer = setInterval(() => go(state.testi + 1), 6000); }

  go(0);
})();

/* ==========================================================================
   19. LAYERS (drawers / modals / scrim)
   ========================================================================== */
function openLayer(sel){
  const el = $(sel);
  el.classList.add(el.classList.contains('drawer') ? 'open' : 'open');
  $('#scrim').classList.add('on');
  document.body.classList.add('locked');
}

function closeAll(){
  $$('.drawer.open,.modal.open,.search-overlay.open,.filters.open').forEach(el => el.classList.remove('open'));
  $('#scrim').classList.remove('on');
  document.body.classList.remove('locked');
}

$('#cartBtn').addEventListener('click', () => openLayer('#cartDrawer'));
$('#wishBtn').addEventListener('click', () => openLayer('#wishDrawer'));
$('#scrim').addEventListener('click', closeAll);
$$('[data-close]').forEach(b => b.addEventListener('click', closeAll));
addEventListener('keydown', e => { if (e.key === 'Escape') closeAll(); });

/* ==========================================================================
   20. TOASTS + BADGE BUMP
   ========================================================================== */
function toast(title, msg){
  const el = document.createElement('div');
  el.className = 'toast';
  el.innerHTML = `<svg viewBox="0 0 24 24"><path d="M20 6L9 17l-5-5"/></svg><div><b>${title}</b><small>${msg}</small></div>`;
  $('#toastWrap').appendChild(el);
  setTimeout(() => {
    el.classList.add('out');
    setTimeout(() => el.remove(), 420);
  }, 2600);
}

function bump(sel){
  const b = $(sel);
  b.classList.add('pop');
  setTimeout(() => b.classList.remove('pop'), 520);
}

/* ==========================================================================
   21. NEWSLETTER
   ========================================================================== */
$('#newsForm').addEventListener('submit', e => {
  e.preventDefault();
  const v = $('#newsEmail').value.trim();
  if (!v) return;
  $('#newsEmail').value = '';
  toast('Welcome to the Crest', 'Your 10% code is on its way to ' + v);
});

/* ==========================================================================
   22. POINTER SPOTLIGHT
   ========================================================================== */
(function spotlight(){
  if (innerWidth < 900 || matchMedia('(hover:none)').matches) return;
  const el = $('#spotlight');
  el.classList.add('on');
  addEventListener('mousemove', e => {
    el.style.setProperty('--sx', e.clientX + 'px');
    el.style.setProperty('--sy', e.clientY + 'px');
  }, { passive:true });
})();

/* ==========================================================================
   23. SCROLL-REACTIVE MARQUEE
   Scrolling leans the type; it settles back when you stop.
   ========================================================================== */
(function marqueeLean(){
  const root = document.documentElement;
  let last = scrollY, v = 0, idle = null;

  addEventListener('scroll', () => {
    const y = scrollY;
    v = Math.max(-70, Math.min(70, y - last));
    last = y;
    root.style.setProperty('--mq-skew', (-v * 0.16).toFixed(2) + 'deg');
    clearTimeout(idle);
    idle = setTimeout(() => root.style.setProperty('--mq-skew', '0deg'), 160);
  }, { passive:true });
})();

/* ==========================================================================
   24. PRODUCT CARD TILT
   ========================================================================== */
(function cardTilt(){
  if (innerWidth < 900 || matchMedia('(hover:none)').matches) return;
  const grid = $('#productGrid');

  grid.addEventListener('mousemove', e => {
    const card = e.target.closest('.card');
    if (!card || !card.classList.contains('in')) return;
    const r = card.getBoundingClientRect();
    const x = (e.clientX - r.left) / r.width - 0.5;
    const y = (e.clientY - r.top) / r.height - 0.5;
    card.style.transform =
      `translateY(-6px) rotateY(${(x * 7).toFixed(2)}deg) rotateX(${(-y * 7).toFixed(2)}deg)`;
  }, { passive:true });

  grid.addEventListener('mouseout', e => {
    const card = e.target.closest('.card');
    if (card && !card.contains(e.relatedTarget)) card.style.transform = '';
  });
})();

/* ==========================================================================
   25. SECTION RAIL + MOBILE TAB BAR
   ========================================================================== */
(function railAndTabs(){
  const spy = (links, key) => {
    const secs = links.map(l => $(key(l))).filter(Boolean);
    if (!secs.length) return;
    const ob = new IntersectionObserver(entries => {
      entries.forEach(en => {
        if (!en.isIntersecting) return;
        links.forEach(l => l.classList.toggle('on', key(l) === '#' + en.target.id));
      });
    }, { rootMargin:'-45% 0px -50% 0px' });
    secs.forEach(s => ob.observe(s));
  };

  spy($$('#rail a'), l => l.getAttribute('href'));
  spy($$('#tabbar .tab[data-tab]'), l => '#' + l.dataset.tab);

  $('#tabSearch').addEventListener('click', () => $('#searchBtn').click());
  $('#tabWish').addEventListener('click', () => openLayer('#wishDrawer'));
  $('#tabCart').addEventListener('click', () => openLayer('#cartDrawer'));
})();

/* ==========================================================================
   26. PUBLISHED CATALOG
   A catalog.json uploaded from the Studio replaces the built-in list for
   everyone. Anything this device edited locally still wins over it.
   ========================================================================== */
(function publishedCatalog(){
  let local = false;
  try { local = !!localStorage.getItem(BC.KEY); } catch (e) {}
  if (local || !window.fetch) return;

  fetch('assets/data/catalog.json', { cache:'no-store' })
    .then(r => r.ok ? r.json() : null)
    .then(data => {
      if (!Array.isArray(data) || !data.length) return;
      if (JSON.stringify(data) === JSON.stringify(BC.products)) return;
      BC.products = data;
      state.shown = PAGE;
      render();
      drawCart();
      drawWish();
    })
    .catch(() => {});
})();

/* ==========================================================================
   27. BOOT
   ========================================================================== */
$('#year').textContent = new Date().getFullYear();
splitTitles();
render();
drawCart();
drawWish();
observe();
magnetic();
$$('.count').forEach(el => countIO.observe(el));

/* tells the tail script in index.html that the app booted */
window.__BC_READY = true;

})();
