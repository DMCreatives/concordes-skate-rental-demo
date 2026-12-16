/* Shared demo data + helpers. All data is example data stored in the browser (localStorage). */
(function(){
  const KEY = 'concordes-rental-demo-v2';
  const SEASON = '2026–27';

  // Placeholder skate photos drawn as SVG (no real photos in the demo).
  function skateSvg(boot, blade, label, mark){
    const svg = '<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 320 240">'
      + '<defs><linearGradient id="b" x1="0" y1="0" x2="0" y2="1"><stop offset="0" stop-color="' + boot + '"/><stop offset="1" stop-color="#f3ddcd"/></linearGradient></defs>'
      + '<rect width="320" height="240" fill="#eef4f8"/>'
      + '<rect y="200" width="320" height="40" fill="#dff2ff"/>'
      + '<path d="M4 214 h40 M60 226 h30 M120 212 h44 M200 224 h36 M262 214 h40" stroke="#1e2349" stroke-width="3" opacity=".25" stroke-linecap="round"/>'
      + '<path d="M92 44 q-2 -14 14 -14 h44 q12 0 13 12 l3 30 q2 22 14 34 q22 20 52 26 q20 4 20 20 v12 H84 q-6 -40 0 -80 z" fill="url(#b)" stroke="#1e2349" stroke-width="3.5" stroke-linejoin="round"/>'
      + '<path d="M104 50 q22 -6 44 0 l1 40 q-24 6 -46 0 z" fill="#3baabb" stroke="#1e2349" stroke-width="2.5"/>'
      + '<path d="M86 150 q80 8 156 4 v12 q-78 4 -156 -4 z" fill="#6f6a78" stroke="#1e2349" stroke-width="3"/>'
      + '<rect x="104" y="166" width="12" height="16" rx="3" fill="#ffffff" stroke="#1e2349" stroke-width="2.5"/>'
      + '<rect x="214" y="166" width="12" height="16" rx="3" fill="#ffffff" stroke="#1e2349" stroke-width="2.5"/>'
      + '<path d="M70 184 h196 q6 0 6 5 t-6 5 H70 q-6 0 -6 -5 t6 -5 z" fill="#ffffff" stroke="#1e2349" stroke-width="3"/>'
      + (mark === 'wear' ? '<path d="M222 128 l8 6 M228 124 l8 6" stroke="#9a5a00" stroke-width="3" stroke-linecap="round"/>' : '')
      + (mark === 'scratch' ? '<path d="M110 112 l14 18 M118 110 l12 16" stroke="#9a5a00" stroke-width="3" stroke-linecap="round"/>' : '')
      + (mark === 'damage' ? '<path d="M150 183 l6 11 l6 -11" fill="#c4222d"/><circle cx="170" cy="130" r="16" fill="none" stroke="#c4222d" stroke-width="3.5"/><path d="M163 123 l14 14 M177 123 l-14 14" stroke="#c4222d" stroke-width="3.5" stroke-linecap="round"/>' : '')
      + (label ? '<g><rect x="70" y="206" width="180" height="24" rx="12" fill="#ffffff" opacity=".9"/><text x="160" y="223" font-family="sans-serif" font-size="14" font-weight="bold" text-anchor="middle" fill="#1e2349">' + label + '</text></g>' : '')
      + '</svg>';
    return 'data:image/svg+xml;charset=utf-8,' + encodeURIComponent(svg);
  }
  const PHOTOS = {
    good: skateSvg('#ffe6d6', '', 'Condition: good'),
    wear: skateSvg('#ffe6d6', '', 'Light wear on toe', 'wear'),
    scratch: skateSvg('#ffe6d6', '', 'Scuff on boot', 'scratch'),
    damage: skateSvg('#ffe6d6', '', 'Blade nick / boot tear', 'damage'),
  };

  function ev(date, type, note, photo, by){ return { date, type, note, photo: photo || null, by: by || 'Rental desk' }; }

  const SEED_PAIRS = [
    { id:'GC-SK-001', size:'30', brand:'Bont', model:'Short Track (club fleet)', condition:'Good', status:'rented', renter:{name:'Léa Tremblay (example)', age:8, parent:'Parent: M. Tremblay'}, checkedOut:'2026-09-14', due:'2027-03-28', deposit:'Card on file', history:[ev('2026-09-14','Checked out','Assigned at skate fitting night.',PHOTOS.good), ev('2026-09-10','Inspection','Blades sharpened, boots cleaned.',PHOTOS.good)] },
    { id:'GC-SK-002', size:'31', brand:'Maple', model:'Short Track (club fleet)', condition:'Good', status:'available', renter:null, checkedOut:null, due:null, deposit:null, history:[ev('2026-09-08','Inspection','Ready for rental.',PHOTOS.good)] },
    { id:'GC-SK-003', size:'32', brand:'Evo', model:'Short Track (club fleet)', condition:'Fair', status:'rented', renter:{name:'Noah Gagnon (example)', age:9, parent:'Parent: S. Gagnon'}, checkedOut:'2026-09-15', due:'2027-03-28', deposit:'Card on file', history:[ev('2026-09-15','Checked out','Light wear on toe noted at check-out.',PHOTOS.wear)] },
    { id:'GC-SK-004', size:'33', brand:'Bont', model:'Short Track (club fleet)', condition:'Good', status:'overdue', renter:{name:'Emma Roy (example)', age:10, parent:'Parent: J. Roy'}, checkedOut:'2026-09-14', due:'2026-12-12', deposit:'Card on file', history:[ev('2026-12-12','Return due','Mid-season size check; skates not yet returned.',null), ev('2026-09-14','Checked out','Assigned at skate fitting night.',PHOTOS.good)] },
    { id:'GC-SK-005', size:'34', brand:'Maple', model:'Short Track (club fleet)', condition:'Good', status:'rented', renter:{name:'Liam Bouchard (example)', age:11, parent:'Parent: A. Bouchard'}, checkedOut:'2026-09-15', due:'2027-03-28', deposit:'Card on file', history:[ev('2026-09-15','Checked out','Assigned at skate fitting night.',PHOTOS.good)] },
    { id:'GC-SK-006', size:'35', brand:'Viking', model:'Long Track (club fleet)', condition:'Needs repair', status:'repair', renter:null, checkedOut:null, due:null, deposit:null, history:[ev('2026-11-30','Sent for repair','Blade holder loose; at the skate shop.',PHOTOS.damage)] },
    { id:'GC-SK-007', size:'36', brand:'Bont', model:'Short Track (club fleet)', condition:'Good', status:'available', renter:null, checkedOut:null, due:null, deposit:null, history:[ev('2026-09-08','Inspection','Ready for rental.',PHOTOS.good)] },
    { id:'GC-SK-008', size:'33', brand:'Evo', model:'Short Track (club fleet)', condition:'Good', status:'rented', renter:{name:'Chloé Lavoie (example)', age:10, parent:'Parent: P. Lavoie'}, checkedOut:'2026-09-14', due:'2027-03-28', deposit:'Card on file', history:[ev('2026-09-14','Checked out','Assigned at skate fitting night.',PHOTOS.good)] },
    { id:'GC-SK-009', size:'37', brand:'Maple', model:'Short Track (club fleet)', condition:'Fair', status:'overdue', renter:{name:'Ethan Côté (example)', age:12, parent:'Parent: R. Côté'}, checkedOut:'2026-09-15', due:'2026-12-05', deposit:'Card on file', history:[ev('2026-12-05','Return due','Skater moved up a size; swap not yet returned.',PHOTOS.scratch)] },
    { id:'GC-SK-010', size:'38', brand:'Bont', model:'Short Track (club fleet)', condition:'Good', status:'available', renter:null, checkedOut:null, due:null, deposit:null, history:[ev('2026-09-08','Inspection','Ready for rental.',PHOTOS.good)] },
    { id:'GC-SK-011', size:'32', brand:'Viking', model:'Short Track (club fleet)', condition:'Good', status:'rented', renter:{name:'Zoé Pelletier (example)', age:9, parent:'Parent: D. Pelletier'}, checkedOut:'2026-09-14', due:'2027-03-28', deposit:'Card on file', history:[ev('2026-09-14','Checked out','Assigned at skate fitting night.',PHOTOS.good)] },
    { id:'GC-SK-012', size:'34', brand:'Evo', model:'Short Track (club fleet)', condition:'Good', status:'available', renter:null, checkedOut:null, due:null, deposit:null, history:[ev('2026-09-08','Inspection','Ready for rental.',PHOTOS.good)] },
    // Rowan's example pair. Size 35; brand TBC (to be confirmed) — editable in the app.
    { id:'GC-SK-027', size:'35', brand:'TBC', model:'Club rental pair', condition:'Good', status:'rented', placeholder:true,
      renter:{name:'Rowan McDonell', age:9, parent:'Parent: Darcy McDonell'}, checkedOut:'2026-09-14', due:'2027-03-28', deposit:'Card on file',
      history:[ev('2026-09-14','Checked out','Assigned to Rowan McDonell (age 9) for the 2026–27 season. Condition photo taken at pickup.',PHOTOS.good), ev('2026-09-08','Inspection','Blades checked and sharpened before the season.',PHOTOS.good)] },
    { id:'GC-SK-013', size:'35', brand:'Maple', model:'Short Track (club fleet)', condition:'Good', status:'rented', renter:{name:'Olivier Fortin (example)', age:11, parent:'Parent: C. Fortin'}, checkedOut:'2026-09-15', due:'2027-03-28', deposit:'Card on file', history:[ev('2026-09-15','Checked out','Assigned at skate fitting night.',PHOTOS.good)] },
    { id:'GC-SK-014', size:'39', brand:'Bont', model:'Long Track (club fleet)', condition:'Good', status:'available', renter:null, checkedOut:null, due:null, deposit:null, history:[ev('2026-09-08','Inspection','Ready for rental.',PHOTOS.good)] },
  ];

  function clone(o){ return JSON.parse(JSON.stringify(o)); }

  function loadState(){
    let st = null;
    try { st = JSON.parse(localStorage.getItem(KEY) || 'null'); } catch(e) { st = null; }
    if (!st || !Array.isArray(st.pairs)) st = { pairs: clone(SEED_PAIRS), signups: [], log: [] };
    // make sure every seeded pair exists (e.g. after a partial save)
    for (const p of SEED_PAIRS) if (!st.pairs.find(x => x.id === p.id)) st.pairs.push(clone(p));
    return st;
  }
  function saveState(st){ try { localStorage.setItem(KEY, JSON.stringify(st)); } catch(e) { toast('Could not save (storage full?)'); } }
  function resetState(){ localStorage.removeItem(KEY); }

  function getPair(id){
    if (!id) return null;
    id = String(id).trim().toUpperCase();
    return loadState().pairs.find(p => p.id.toUpperCase() === id) || null;
  }
  function updatePair(id, fn){
    const st = loadState();
    const p = st.pairs.find(x => x.id.toUpperCase() === String(id).toUpperCase());
    if (p) { fn(p, st); saveState(st); }
    return p;
  }
  function seedPair(id){ return clone(SEED_PAIRS.find(p => p.id === String(id).toUpperCase()) || null); }

  function esc(s){ return String(s == null ? '' : s).replace(/[&<>"']/g, c => ({'&':'&amp;','<':'&lt;','>':'&gt;','"':'&quot;',"'":'&#39;'}[c])); }
  function fmtDate(d){ if(!d) return '—'; const dt = new Date(d + 'T12:00:00'); return isNaN(dt) ? d : dt.toLocaleDateString('en-CA', { year:'numeric', month:'short', day:'numeric' }); }
  function today(){ const d = new Date(); return d.getFullYear()+'-'+String(d.getMonth()+1).padStart(2,'0')+'-'+String(d.getDate()).padStart(2,'0'); }
  function statusLabel(s){ return ({available:'Available', rented:'Rented', overdue:'Overdue', repair:'Repair', awaiting:'Awaiting handover scan'})[s] || s; }
  function isPlaceholder(v){ return !v || /^tb[cd]$/i.test(String(v).trim()); }

  let toastTimer;
  function toast(msg){
    let t = document.getElementById('toast');
    if (!t) { t = document.createElement('div'); t.id = 'toast'; document.body.appendChild(t); }
    t.textContent = msg; t.classList.add('show');
    clearTimeout(toastTimer); toastTimer = setTimeout(() => t.classList.remove('show'), 2800);
  }

  // Resize an uploaded photo to keep localStorage small.
  function fileToDataUrl(file, maxDim){
    maxDim = maxDim || 640;
    return new Promise((resolve, reject) => {
      const img = new Image();
      const url = URL.createObjectURL(file);
      img.onload = () => {
        const sc = Math.min(1, maxDim / Math.max(img.width, img.height));
        const c = document.createElement('canvas');
        c.width = Math.round(img.width * sc); c.height = Math.round(img.height * sc);
        c.getContext('2d').drawImage(img, 0, 0, c.width, c.height);
        URL.revokeObjectURL(url);
        resolve(c.toDataURL('image/jpeg', 0.78));
      };
      img.onerror = reject;
      img.src = url;
    });
  }

  function header(active){
    const links = [['index.html','Overview'],['signup.html','Parent sign-up'],['admin.html','Admin'],['skate.html?id=GC-SK-027',"<span class=\"nav-long\">Rowan's skates</span><span class=\"nav-short\">Rowan's pair</span>"]];
    return '<div class="demo-banner"><b>Demo</b> · Gloucester Concordes skate rental concept · example data</div>'
      + '<header class="top"><div class="top-in"><a class="brand" href="index.html"><img class="brand-logo" src="assets/concordes-wordmark-badge.png" alt="Gloucester Concordes"><span class="brand-text">Skate Rental<small>Season ' + SEASON + '</small></span></a>'
      + '<nav class="main">' + links.map(l => '<a href="'+l[0]+'"'+(l[0]===active?' class="active"':'')+'>'+l[1]+'</a>').join('') + '</nav></div></header>';
  }
  function mountHeader(active){
    const el = document.getElementById('site-header');
    if (el) el.innerHTML = header(active);
    const f = document.getElementById('site-footer');
    if (f) f.innerHTML = '<div class="footer">Demo for the Gloucester Concordes Speed Skating Club · December 2026 · Names marked “example”, sizes, fees and photos are illustrative. Data stays in this browser only. <a href="#" id="reset-demo">Reset demo data</a></div>';
    const r = document.getElementById('reset-demo');
    if (r) r.addEventListener('click', e => { e.preventDefault(); if (confirm('Reset all demo data on this device?')) { resetState(); location.reload(); } });
  }

  function pairUrl(id, extra){
    const base = location.href.replace(/[?#].*$/, '').replace(/[^\/]*$/, '');
    let u = base + 'skate.html?id=' + encodeURIComponent(id);
    if (extra) for (const k in extra) if (extra[k]) u += '&' + k + '=' + encodeURIComponent(extra[k]);
    return u;
  }

  window.CR = { SEASON, KEY, PHOTOS, skateSvg, SEED_PAIRS, loadState, saveState, resetState, getPair, updatePair, seedPair, esc, fmtDate, today, statusLabel, isPlaceholder, toast, fileToDataUrl, mountHeader, pairUrl, clone };
})();
