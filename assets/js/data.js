/* ==========================================================================
   BLACK CREST — data layer + procedural garment artwork
   ========================================================================== */
window.BC = (function () {

  /* ---------- colour helpers ---------- */
  function clamp(n){ return Math.max(0, Math.min(255, n)); }
  function shade(hex, pct){
    const h = hex.replace('#','');
    const n = parseInt(h.length === 3 ? h.split('').map(c=>c+c).join('') : h, 16);
    let r = (n >> 16) & 255, g = (n >> 8) & 255, b = n & 255;
    if (pct >= 0){ r += (255-r)*pct; g += (255-g)*pct; b += (255-b)*pct; }
    else { r *= (1+pct); g *= (1+pct); b *= (1+pct); }
    return '#' + [r,g,b].map(v => clamp(Math.round(v)).toString(16).padStart(2,'0')).join('');
  }

  /* ---------- garment silhouettes ---------- */
  const SHAPE = {
    short : 'M120 70 L180 70 L230 90 L254 152 L212 169 L217 330 L83 330 L88 169 L46 152 L70 90 Z',
    long  : 'M120 70 L180 70 L230 90 L264 208 L218 222 L192 140 L198 330 L102 330 L108 140 L82 222 L36 208 L70 90 Z',
    robe  : 'M120 68 L180 68 L230 88 L264 206 L218 220 L192 138 L204 374 L96 374 L108 138 L82 220 L36 206 L70 88 Z',
    pants : 'M104 84 L196 84 L206 180 L200 356 L156 356 L150 200 L144 356 L100 356 L94 180 Z',
    shorts: 'M104 84 L196 84 L206 160 L202 252 L156 252 L150 182 L144 252 L98 252 L94 160 Z',
    cap   : 'M80 214 C80 132 220 132 220 214 Z'
  };

  /* type -> { base shape, detail paths, buttons } */
  const TYPES = {
    tshirt : { s:'short', d:['M120 70 Q150 94 180 70'] },
    polo   : { s:'short', d:['M124 70 L138 94 L150 84 L162 94 L176 70','M150 84 L150 126'], btn:[[150,96],[150,112]] },
    shirt  : { s:'long',  d:['M120 70 L136 98 L150 86 L164 98 L180 70','M150 86 L150 326','M108 140 L102 330','M192 140 L198 330'],
               btn:[[150,120],[150,158],[150,196],[150,234],[150,272]] },
    panjabi: { s:'robe',  d:['M126 68 L138 100 L150 88 L162 100 L174 68','M150 88 L150 240','M96 300 L204 300'],
               btn:[[150,110],[150,140],[150,170],[150,200]] },
    blazer : { s:'long',  d:['M124 70 L150 136 L176 70','M150 136 L150 330','M116 150 L110 300','M184 150 L190 300','M104 236 L128 236'],
               btn:[[152,196],[152,228]] },
    hoodie : { s:'long',  d:['M116 74 C128 24 172 24 184 74','M126 78 Q150 108 174 78','M138 108 L140 168','M162 108 L160 168','M92 254 L128 254','M208 254 L172 254'] },
    jacket : { s:'long',  d:['M120 70 L136 96 L150 84 L164 96 L180 70','M150 84 L150 330','M100 236 L132 236','M200 236 L168 236'] },
    sweater: { s:'long',  d:['M122 70 Q150 100 178 70','M102 306 L198 306','M120 140 L120 300','M180 140 L180 300'] },
    jeans  : { s:'pants', d:['M104 116 L196 116','M112 132 L136 132','M188 132 L164 132','M150 84 L150 200','M104 96 L196 96'],
               btn:[[150,100]] },
    chino  : { s:'pants', d:['M104 112 L196 112','M150 84 L150 200','M110 132 L134 132','M190 132 L166 132'] },
    shorts : { s:'shorts',d:['M104 112 L196 112','M150 84 L150 182','M112 132 L134 132'] },
    cap    : { s:'cap',   d:['M150 134 L150 214','M220 214 C262 216 272 236 266 242 L84 242 C78 236 80 216 80 214'] }
  };

  /* pattern overlays */
  function patternDefs(kind, id, ink){
    if (kind === 'stripe')
      return `<pattern id="${id}" width="14" height="14" patternUnits="userSpaceOnUse" patternTransform="rotate(0)">
        <rect width="6" height="14" fill="${ink}" opacity=".26"/></pattern>`;
    if (kind === 'check')
      return `<pattern id="${id}" width="26" height="26" patternUnits="userSpaceOnUse">
        <rect width="26" height="26" fill="none"/>
        <rect width="26" height="3" fill="${ink}" opacity=".3"/>
        <rect width="3" height="26" fill="${ink}" opacity=".3"/></pattern>`;
    if (kind === 'denim')
      return `<pattern id="${id}" width="6" height="6" patternUnits="userSpaceOnUse" patternTransform="rotate(45)">
        <rect width="6" height="1.4" fill="${ink}" opacity=".22"/></pattern>`;
    if (kind === 'dot')
      return `<pattern id="${id}" width="20" height="20" patternUnits="userSpaceOnUse">
        <circle cx="6" cy="6" r="2" fill="${ink}" opacity=".3"/></pattern>`;
    return '';
  }

  let uid = 0;

  /**
   * Build an SVG illustration of a garment.
   * @param {string} type   key of TYPES
   * @param {string} hex    fabric colour
   * @param {object} opt    { pattern, bg, crest }
   */
  function garment(type, hex, opt){
    opt = opt || {};
    const t = TYPES[type] || TYPES.tshirt;
    const path = SHAPE[t.s];
    const u = 'g' + (++uid);
    const light = shade(hex, .30);
    const dark  = shade(hex, -.42);
    const edge  = shade(hex, -.60);
    const ink   = shade(hex, -.55);
    const bgA   = opt.bg || '#141319';
    const bgB   = shade(bgA, .10);

    const pat = opt.pattern ? patternDefs(opt.pattern, u+'p', ink) : '';
    const patRect = opt.pattern
      ? `<path d="${path}" fill="url(#${u}p)" clip-path="url(#${u}c)"/>` : '';

    const details = (t.d || []).map(d =>
      `<path d="${d}" fill="none" stroke="${edge}" stroke-width="2" stroke-linecap="round" stroke-linejoin="round" opacity=".85"/>`
    ).join('');

    const buttons = (t.btn || []).map(b =>
      `<circle cx="${b[0]}" cy="${b[1]}" r="3.4" fill="${light}" stroke="${edge}" stroke-width="1"/>`
    ).join('');

    const crest = opt.crest === false ? '' : `
      <g opacity=".5" transform="translate(150,${t.s === 'pants' || t.s === 'shorts' ? 150 : 200}) scale(.42)">
        <path d="M0 -34 L30 -22 V10 C30 32 16 46 0 54 C-16 46 -30 32 -30 10 V-22 Z"
              fill="none" stroke="#d4af37" stroke-width="4"/>
        <path d="M-14 -22 L-9 -34 L-3 -26 L0 -40 L3 -26 L9 -34 L14 -22"
              fill="none" stroke="#d4af37" stroke-width="4" stroke-linejoin="round"/>
      </g>`;

    return `<svg class="garment" viewBox="0 0 300 400" xmlns="http://www.w3.org/2000/svg" preserveAspectRatio="xMidYMid meet">
  <defs>
    <linearGradient id="${u}f" x1="18%" y1="0%" x2="86%" y2="100%">
      <stop offset="0%" stop-color="${light}"/>
      <stop offset="46%" stop-color="${hex}"/>
      <stop offset="100%" stop-color="${dark}"/>
    </linearGradient>
    <radialGradient id="${u}b" cx="50%" cy="34%" r="72%">
      <stop offset="0%" stop-color="${bgB}"/>
      <stop offset="100%" stop-color="${bgA}"/>
    </radialGradient>
    <clipPath id="${u}c"><path d="${path}"/></clipPath>
    ${pat}
  </defs>
  <rect width="300" height="400" fill="url(#${u}b)"/>
  <circle cx="150" cy="150" r="118" fill="#d4af37" opacity=".05"/>
  <ellipse cx="150" cy="368" rx="96" ry="13" fill="#000" opacity=".38"/>
  <path d="${path}" fill="url(#${u}f)"/>
  ${patRect}
  <path d="${path}" fill="none" stroke="${edge}" stroke-width="2.4" stroke-linejoin="round"/>
  ${details}
  ${buttons}
  ${crest}
</svg>`;
  }

  /* ---------- categories ---------- */
  const categories = [
    { key:'shirts',    name:'Shirts',      count:'42 pieces', type:'shirt',   hex:'#dfd9cc' },
    { key:'panjabi',   name:'Panjabi',     count:'28 pieces', type:'panjabi', hex:'#1d2a3a' },
    { key:'blazers',   name:'Blazers',     count:'19 pieces', type:'blazer',  hex:'#232228' },
    { key:'denim',     name:'Denim',       count:'34 pieces', type:'jeans',   hex:'#3d5a78' },
    { key:'outerwear', name:'Outerwear',   count:'22 pieces', type:'jacket',  hex:'#2f3a33' },
    { key:'essentials',name:'Essentials',  count:'56 pieces', type:'tshirt',  hex:'#8a8579' }
  ];

  /* ---------- palette used across products ---------- */
  const C = {
    black:  { name:'Onyx',      hex:'#1a1a1e' },
    char:   { name:'Charcoal',  hex:'#3a3a41' },
    white:  { name:'Ivory',     hex:'#e8e3d7' },
    sand:   { name:'Sand',      hex:'#c2b193' },
    navy:   { name:'Navy',      hex:'#1e2b42' },
    olive:  { name:'Olive',     hex:'#4a5240' },
    maroon: { name:'Maroon',    hex:'#5b2530' },
    indigo: { name:'Indigo',    hex:'#39567a' },
    grey:   { name:'Stone',     hex:'#7c7a76' },
    camel:  { name:'Camel',     hex:'#a5763f' },
    teal:   { name:'Deep Teal', hex:'#20443f' },
    cream:  { name:'Cream',     hex:'#d9cdb4' }
  };

  const S = {
    tops:  ['S','M','L','XL','XXL'],
    waist: ['30','32','34','36','38'],
    one:   ['One Size']
  };

  /* ---------- products ---------- */
  let n = 0;
  const P = (o) => Object.assign({ id:'bc-' + (++n), rating:4.6, reviews:40, stock:true, badge:null, old:null, pattern:null, fit:'Regular fit' }, o);

  const products = [
    P({ name:'Onyx Wool Blazer', cat:'blazers', type:'blazer', price:8900, old:10500, badge:'sale',
        colors:[C.black,C.char,C.navy], sizes:S.tops, rating:4.9, reviews:212, added:98,
        fabric:'Italian merino wool blend', fit:'Tailored fit',
        desc:'A single-breasted blazer cut from brushed merino. Half-canvassed chest, horn buttons and a clean shoulder that holds its line for years.' }),

    P({ name:'Heritage Oxford Shirt', cat:'shirts', type:'shirt', price:2450,
        colors:[C.white,C.indigo,C.sand], sizes:S.tops, rating:4.8, reviews:340, added:96, badge:'new',
        fabric:'160gsm Egyptian oxford cotton', desc:'The shirt everything else is measured against. Button-down collar, single-needle side seams, and a weave that only softens with washing.' }),

    P({ name:'Midnight Silk Panjabi', cat:'panjabi', type:'panjabi', price:5600, old:6800, badge:'sale',
        colors:[C.navy,C.black,C.maroon], sizes:S.tops, rating:4.9, reviews:186, added:94,
        fabric:'Mulberry silk blend', fit:'Straight fit',
        desc:'Hand-finished placket with tonal thread work. Cut long and lean, weighted so it falls straight instead of clinging.' }),

    P({ name:'Selvedge Denim 14oz', cat:'denim', type:'jeans', price:4200, pattern:'denim',
        colors:[C.indigo,C.black], sizes:S.waist, rating:4.8, reviews:274, added:92,
        fabric:'14oz Japanese selvedge', fit:'Slim straight',
        desc:'Raw, unsanforized, and built to fade to your own pattern. Copper rivets, chain-stitched hem, hidden crest at the coin pocket.' }),

    P({ name:'Storm Field Jacket', cat:'outerwear', type:'jacket', price:7400, badge:'new',
        colors:[C.olive,C.black,C.sand], sizes:S.tops, rating:4.7, reviews:118, added:99,
        fabric:'Waxed cotton canvas', fit:'Relaxed fit',
        desc:'Four-pocket field jacket in dry-waxed canvas. Storm cuffs, a corduroy collar, and a shell that gets better the more weather it takes.' }),

    P({ name:'Essential Crew Tee', cat:'essentials', type:'tshirt', price:1100,
        colors:[C.white,C.black,C.grey,C.olive], sizes:S.tops, rating:4.7, reviews:512, added:70,
        fabric:'220gsm combed cotton', desc:'Heavyweight, opaque, and cut with a shoulder that actually sits on your shoulder. Ribbed collar that will not curl.' }),

    P({ name:'Charcoal Merino Sweater', cat:'essentials', type:'sweater', price:3900,
        colors:[C.char,C.navy,C.camel], sizes:S.tops, rating:4.8, reviews:164, added:88,
        fabric:'Extra-fine merino wool', desc:'Fully fashioned merino knit, thin enough for a blazer and warm enough without one.' }),

    P({ name:'Ivory Linen Shirt', cat:'shirts', type:'shirt', price:2800,
        colors:[C.white,C.sand,C.teal], sizes:S.tops, rating:4.6, reviews:142, added:86,
        fabric:'European washed linen', fit:'Relaxed fit',
        desc:'Garment-washed linen that skips the stiff break-in. Cut generous through the body for real airflow.' }),

    P({ name:'Royal Embroidered Panjabi', cat:'panjabi', type:'panjabi', price:7200, badge:'new',
        colors:[C.cream,C.maroon,C.teal], sizes:S.tops, rating:4.9, reviews:96, added:97,
        fabric:'Cotton silk with hand embroidery',
        desc:'Chest panel embroidered by hand over four days. Made in a run of sixty; each one carries its number inside the placket.' }),

    P({ name:'Black Crest Hoodie', cat:'essentials', type:'hoodie', price:3200, old:3800, badge:'sale',
        colors:[C.black,C.grey,C.olive], sizes:S.tops, rating:4.7, reviews:288, added:80,
        fabric:'400gsm loopback cotton', fit:'Oversized fit',
        desc:'Heavy loopback fleece with a double-layer hood that stands up on its own. Embroidered crest at the chest.' }),

    P({ name:'Camel Overcoat', cat:'outerwear', type:'blazer', price:11500,
        colors:[C.camel,C.char,C.black], sizes:S.tops, rating:4.9, reviews:74, added:90,
        fabric:'Wool cashmere blend', fit:'Long fit',
        desc:'Knee-length overcoat in a wool-cashmere melton. Notch lapel, welt pockets, and a drape that reads formal without trying.' }),

    P({ name:'Stone Chino Trouser', cat:'essentials', type:'chino', price:2600,
        colors:[C.sand,C.olive,C.navy,C.black], sizes:S.waist, rating:4.6, reviews:206, added:66,
        fabric:'Peached stretch twill', fit:'Slim tapered',
        desc:'Twill chino with two percent stretch so it moves without losing its press. Clean side-seam pockets, no branding.' }),

    P({ name:'Indigo Denim Jacket', cat:'denim', type:'jacket', price:4800, pattern:'denim',
        colors:[C.indigo,C.black], sizes:S.tops, rating:4.7, reviews:132, added:84,
        fabric:'12oz rigid denim', desc:'Type-III trucker in rigid indigo. Pointed flap pockets, adjustable waist tabs, and seams built to outlast the fabric.' }),

    P({ name:'Striped Poplin Shirt', cat:'shirts', type:'shirt', price:2650, pattern:'stripe',
        colors:[C.indigo,C.maroon,C.char], sizes:S.tops, rating:4.5, reviews:88, added:76,
        fabric:'Two-ply cotton poplin',
        desc:'Fine bengal stripe woven in two-ply yarn, so it stays crisp through a full day of meetings.' }),

    P({ name:'Checked Flannel Shirt', cat:'shirts', type:'shirt', price:2950, pattern:'check',
        colors:[C.maroon,C.olive,C.char], sizes:S.tops, rating:4.7, reviews:154, added:82,
        fabric:'Brushed cotton flannel', fit:'Relaxed fit',
        desc:'Double-brushed flannel in a muted house check. Warm enough to work as a light layer on its own.' }),

    P({ name:'Classic Pique Polo', cat:'essentials', type:'polo', price:1650,
        colors:[C.navy,C.white,C.olive,C.maroon], sizes:S.tops, rating:4.6, reviews:238, added:64,
        fabric:'Mercerised cotton pique',
        desc:'Mercerised pique with a collar that holds its shape past the fiftieth wash. Two-button placket, no logo.' }),

    P({ name:'Onyx Slim Jeans', cat:'denim', type:'jeans', price:3600, pattern:'denim',
        colors:[C.black,C.char], sizes:S.waist, rating:4.5, reviews:176, added:62,
        fabric:'11oz stretch denim', fit:'Slim fit',
        desc:'A true black that stays black. Comfort stretch through the thigh with a clean, narrow leg opening.' }),

    P({ name:'Teal Ceremonial Panjabi', cat:'panjabi', type:'panjabi', price:6400,
        colors:[C.teal,C.navy,C.maroon], sizes:S.tops, rating:4.8, reviews:64, added:78,
        fabric:'Raw silk', fit:'Straight fit',
        desc:'Deep teal raw silk with a tonal placket and side vents cut high for movement. Made for the evening, not the afternoon.' }),

    P({ name:'Quilted Gilet', cat:'outerwear', type:'jacket', price:5200, old:6100, badge:'sale',
        colors:[C.olive,C.black,C.navy], sizes:S.tops, rating:4.5, reviews:92, added:60,
        fabric:'Diamond-quilted shell',
        desc:'Lightweight quilted layer built to live under a coat or over a knit. Packs down to nothing in a weekend bag.' }),

    P({ name:'Grandad Collar Shirt', cat:'shirts', type:'shirt', price:2350,
        colors:[C.white,C.sand,C.navy], sizes:S.tops, rating:4.6, reviews:118, added:72,
        fabric:'Washed cotton twill',
        desc:'Collarless band shirt in soft washed twill. Works open over a tee or buttoned under a blazer.' }),

    P({ name:'Crest Signet Cap', cat:'essentials', type:'cap', price:900,
        colors:[C.black,C.olive,C.sand], sizes:S.one, rating:4.4, reviews:310, added:50,
        fabric:'Washed cotton canvas', fit:'Adjustable',
        desc:'Six-panel cap with a soft unstructured crown and the crest stitched in matte gold thread.' }),

    P({ name:'Tailored Wool Trouser', cat:'blazers', type:'chino', price:3800,
        colors:[C.char,C.black,C.navy], sizes:S.waist, rating:4.7, reviews:86, added:74,
        fabric:'Tropical wool', fit:'Tailored fit',
        desc:'The trouser half of the suit, sold on its own. Extended tab closure, unfinished hem for your own tailor.' }),

    P({ name:'Summer Linen Shorts', cat:'essentials', type:'shorts', price:1800,
        colors:[C.sand,C.navy,C.olive], sizes:S.waist, rating:4.4, reviews:124, added:44, stock:false,
        fabric:'Linen cotton blend', fit:'Relaxed fit',
        desc:'A seven-inch inseam short in a breathable linen mix. Elastic back waist, real pockets.' }),

    P({ name:'Navy Double-Breasted Blazer', cat:'blazers', type:'blazer', price:10200, badge:'new',
        colors:[C.navy,C.black], sizes:S.tops, rating:4.9, reviews:58, added:95,
        fabric:'Wool hopsack', fit:'Tailored fit',
        desc:'Six-on-two double-breasted in a breathable hopsack. Peak lapels rolled by hand, working cuffs as standard.' }),

    P({ name:'Charcoal Track Jacket', cat:'outerwear', type:'jacket', price:4400,
        colors:[C.char,C.black,C.teal], sizes:S.tops, rating:4.5, reviews:78, added:56,
        fabric:'Double-knit jersey',
        desc:'A track jacket with a tailored shoulder. Heavy double-knit that holds structure without a lining.' }),

    P({ name:'Ribbed Turtleneck', cat:'essentials', type:'sweater', price:3400,
        colors:[C.black,C.cream,C.maroon], sizes:S.tops, rating:4.7, reviews:102, added:68,
        fabric:'Fine gauge merino rib',
        desc:'A closer-fitting rib knit that layers flat under a blazer. The collar holds without choking.' }),

    P({ name:'Washed Cargo Trouser', cat:'denim', type:'chino', price:3100, old:3600, badge:'sale',
        colors:[C.olive,C.sand,C.black], sizes:S.waist, rating:4.3, reviews:96, added:52,
        fabric:'Garment-dyed ripstop', fit:'Relaxed tapered',
        desc:'Ripstop cargo cut narrow at the ankle so the pockets read considered rather than bulky.' }),

    P({ name:'Ivory Ceremonial Panjabi', cat:'panjabi', type:'panjabi', price:5900,
        colors:[C.cream,C.white,C.sand], sizes:S.tops, rating:4.8, reviews:88, added:58,
        fabric:'Handloom cotton', fit:'Straight fit',
        desc:'Handloom cotton with a self-tone placket. The plainest thing we make, and the one men rebuy most.' })
  ];

  /* ---------- lookbook ---------- */
  const lookbook = [
    { title:'The Evening Cut',   tag:'Formal',   type:'blazer',  hex:'#232228' },
    { title:'Festival Whites',   tag:'Panjabi',  type:'panjabi', hex:'#d9cdb4' },
    { title:'Raw Indigo',        tag:'Denim',    type:'jeans',   hex:'#39567a', pattern:'denim' },
    { title:'Winter Layers',     tag:'Outerwear',type:'jacket',  hex:'#4a5240' }
  ];

  /* ---------- testimonials ---------- */
  const testimonials = [
    { text:'The blazer fits better than anything I have had tailored. Three months in and it still holds its shape.', name:'Tanvir Ahmed', role:'Dhaka', stars:5 },
    { text:'Ordered the selvedge denim expecting the usual. It arrived heavier and better finished than jeans I paid double for.', name:'Rashed Karim', role:'Chattogram', stars:5 },
    { text:'The panjabi was the only thing anyone asked about at the wedding. Worth every taka.', name:'Imran Hossain', role:'Sylhet', stars:5 },
    { text:'Free alteration at the showroom sealed it. They took the sleeve in while I waited.', name:'Naimul Islam', role:'Gulshan', stars:5 },
    { text:'Fourth order this year. Nothing has faded, nothing has lost a button. That is the whole review.', name:'Sabbir Rahman', role:'Uttara', stars:5 }
  ];

  /* ==========================================================================
     CATALOG STORAGE
     The showroom ships with the list above. Anything saved from the admin
     panel (admin.html) is kept in localStorage and wins from then on, so the
     owner can change prices, discounts and stock from a phone.
     ========================================================================== */
  const KEY = 'bc_catalog';
  const clone = list => list.map(p => JSON.parse(JSON.stringify(p)));
  const DEFAULTS = clone(products);

  function loadCatalog(){
    try {
      const raw = localStorage.getItem(KEY);
      if (raw){
        const saved = JSON.parse(raw);
        if (Array.isArray(saved) && saved.length) return saved;
      }
    } catch (e) {}
    return clone(DEFAULTS);
  }

  function saveCatalog(list){
    try { localStorage.setItem(KEY, JSON.stringify(list)); return true; }
    catch (e) { return false; }
  }

  function resetCatalog(){
    try { localStorage.removeItem(KEY); } catch (e) {}
    return clone(DEFAULTS);
  }

  /* next free id, so added products never collide with bc-1 .. bc-28 */
  function nextId(list){
    const nums = list.map(p => parseInt(String(p.id).replace('bc-', ''), 10))
                     .filter(n => !isNaN(n));
    return 'bc-' + ((nums.length ? Math.max.apply(null, nums) : 0) + 1);
  }

  return {
    shade, garment, categories, lookbook, testimonials, TYPES,
    palette: C, sizeSets: S,
    products: loadCatalog(),
    defaults: DEFAULTS,
    loadCatalog, saveCatalog, resetCatalog, nextId, KEY
  };
})();
