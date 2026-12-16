CR.mountHeader('admin.html');
const $ = s => document.querySelector(s);
const esc = CR.esc;
const dlg = $('#dlg');

function sizeCell(p){ return esc(p.size) + (CR.isPlaceholder(p.size) ? ' <span class="placeholder-tag">placeholder</span>' : ''); }
function brandCell(p){ return esc(p.brand) + (CR.isPlaceholder(p.brand) ? ' <span class="placeholder-tag">placeholder</span>' : ''); }
function isRowan(p){ return p.renter && /Rowan McDonell/.test(p.renter.name); }

function render(){
  const st = CR.loadState();
  const pairs = st.pairs;
  const count = s => pairs.filter(p => p.status === s).length;
  const deposits = pairs.filter(p => p.renter && p.deposit).length;
  $('#stats').innerHTML = [
    ['Rented', count('rented') + count('overdue'), 'var(--info-bg)'],
    ['Available', count('available'), 'var(--ok-bg)'],
    ['Overdue', count('overdue'), 'var(--bad-bg)'],
    ['Deposits on file', deposits, 'var(--accent-l)'],
  ].map(s => '<div class="stat" style="--c:' + s[2] + '"><b>' + s[1] + '</b><span>' + s[0] + '</span></div>').join('');

  // signups
  const su = st.signups || [];
  $('#signupsCard').style.display = su.length ? '' : 'none';
  $('#signups').innerHTML = su.map((r, i) => '<div class="row between" style="padding:8px 0;border-bottom:1px solid var(--line)"><div><b>' + esc(r.skater) + '</b>' + (r.age ? ' · age ' + esc(r.age) : '') + '<div class="muted small">' + esc(r.parent) + ' · ' + (r.assignedPair ? 'assigned <b>' + esc(r.assignedPair) + '</b>' : 'size assigned at fitting') + ' · fee $' + esc(r.fee) + ' · card ···· ' + esc(r.cardLast4) + ' · ' + esc(r.conf) + '</div></div>' + (r.assignedPair ? '<span class="badge available">Pair assigned</span>' : '<span class="badge rented">Awaiting fitting</span> <button class="btn sm" data-assign="' + i + '">Assign pair at fitting</button>') + '</div>').join('');

  // inventory
  const q = $('#search').value.trim().toLowerCase();
  const f = $('#filter').value;
  const list = pairs.filter(p => (!f || p.status === f) && (!q || [p.id, p.size, p.brand, p.renter && p.renter.name].join(' ').toLowerCase().includes(q)))
    .sort((a,b) => a.id.localeCompare(b.id));
  $('#invBody').innerHTML = list.map(p => '<tr class="' + (isRowan(p) ? 'rowan' : '') + '"><td><a href="skate.html?id=' + p.id + '"><b>' + p.id + '</b></a>' + (isRowan(p) ? ' <span class="star" aria-label="Rowan">&#9733;</span>' : '') + '</td><td>' + sizeCell(p) + '</td><td>' + brandCell(p) + '</td><td>' + esc(p.condition) + '</td><td><span class="badge ' + p.status + '">' + CR.statusLabel(p.status) + '</span></td><td>' + (p.renter ? esc(p.renter.name) : '<span class="muted">—</span>') + '</td><td>' + (p.deposit ? esc(p.deposit) + (p.cardLast4 ? ' ···· ' + esc(p.cardLast4) : '') : '<span class="muted">—</span>') + '</td><td style="white-space:nowrap">' + actions(p) + '</td></tr>').join('') || '<tr><td colspan="8" class="muted">No pairs match.</td></tr>';
  $('#invCards').innerHTML = list.map(p => '<div class="inv-card ' + (isRowan(p) ? 'rowan' : '') + '"><div class="row between"><div><a href="skate.html?id=' + p.id + '"><b>' + p.id + '</b></a>' + (isRowan(p) ? ' <span class="star" aria-label="Rowan">&#9733;</span>' : '') + ' <span class="muted small">· size ' + sizeCell(p) + ' · ' + brandCell(p) + '</span></div><span class="badge ' + p.status + '">' + CR.statusLabel(p.status) + '</span></div><div class="small" style="margin:4px 0 8px">' + (p.renter ? '' + esc(p.renter.name) : '<span class="muted">Not assigned</span>') + ' · ' + esc(p.condition) + (p.deposit ? ' · ' + esc(p.deposit) : '') + '</div><div class="row">' + actions(p) + '</div></div>').join('') || '<div class="muted">No pairs match.</div>';

  // overdue
  const od = pairs.filter(p => p.status === 'overdue');
  $('#overdue').innerHTML = od.length ? od.map(p => '<div class="row between" style="padding:10px 0;border-bottom:1px solid var(--line)"><div><b>' + p.id + '</b> · ' + (p.renter ? esc(p.renter.name) : '') + '<div class="muted small">Due ' + CR.fmtDate(p.due) + (p.reminded ? ' · reminder sent ' + CR.fmtDate(p.reminded) : '') + '</div></div><button class="btn sm ' + (p.reminded ? 'ghost' : '') + '" data-remind="' + p.id + '">' + (p.reminded ? 'Send again' : 'Send reminder') + '</button></div>').join('') : '<div class="muted">No overdue pairs </div>';

  // activity: latest events across pairs
  const evs = [];
  pairs.forEach(p => (p.history || []).forEach(h => evs.push(Object.assign({ id: p.id }, h))));
  evs.sort((a,b) => (b.ts || b.date).localeCompare(a.ts || a.date));
  $('#activity').innerHTML = evs.slice(0, 7).map(h => '<li class="' + (/damage/i.test(h.type) ? 'damage' : '') + '"><div class="when">' + CR.fmtDate(h.date) + ' · ' + h.id + '</div><b>' + esc(h.type) + '</b> <span class="muted small">' + esc(h.note) + '</span></li>').join('');
}
function actions(p){
  let h = '';
  if (p.status === 'available') h += '<button class="btn sm" data-act="checkout" data-id="' + p.id + '">Check out</button> ';
  if (p.status === 'rented' || p.status === 'overdue') h += '<button class="btn sm ok" data-act="checkin" data-id="' + p.id + '">Check in</button> <button class="btn sm secondary" data-act="damage" data-id="' + p.id + '">Charge damage</button> ';
  if (p.status === 'awaiting') h += '<button class="btn sm secondary" data-act="handover" data-id="' + p.id + '">Hand over</button> ';
  if (p.status === 'repair') h += '<button class="btn sm ok" data-act="repaired" data-id="' + p.id + '">Mark repaired</button> ';
  if (p.id === 'GC-SK-027') h += '<a class="btn sm ghost" href="skate.html?id=' + p.id + '&view=admin">Photos</a> ';
  h += '<button class="btn sm ghost" data-act="edit" data-id="' + p.id + '">Edit</button> <button class="btn sm ghost" data-act="reprint" data-id="' + p.id + '">Reprint sticker</button>';
  return h;
}

$('#search').addEventListener('input', render);
$('#filter').addEventListener('change', render);

document.addEventListener('click', async e => {
  const b = e.target.closest('button'); if (!b) return;
  if (b.dataset.remind) {
    CR.updatePair(b.dataset.remind, p => { p.reminded = CR.today(); p.history.unshift({ date: CR.today(), ts: new Date().toISOString(), type: 'Reminder sent', note: 'Return reminder emailed/texted to parent (prototype).', by: 'Admin' }); });
    CR.toast('Reminder recorded (prototype: no message is sent)'); render(); return;
  }
  if (b.dataset.assign !== undefined) { openAssign(Number(b.dataset.assign)); return; }
  if (b.dataset.act === 'handover') { openHandover(b.dataset.id); return; }
  if (b.dataset.act === 'reprint') { AdminQR.openSticker(b.dataset.id, 'Reprint sticker · ' + b.dataset.id); return; }
  if (b.dataset.act) openAction(b.dataset.act, b.dataset.id);
});

let pendingPhoto = null;
function photoField(label){
  pendingPhoto = null;
  return '<label>' + label + '</label><input type="file" id="photo" accept="image/*" capture="environment"><div class="hint">On a phone this opens the camera.</div><div id="photoPrev" class="photo-grid" style="margin-top:8px"></div>';
}
function wirePhoto(){
  const inp = $('#photo'); if (!inp) return;
  inp.addEventListener('change', async () => { if (inp.files[0]) { pendingPhoto = await CR.fileToDataUrl(inp.files[0]); $('#photoPrev').innerHTML = '<figure><img src="' + pendingPhoto + '" alt="Condition photo"></figure>'; } });
}
function closeBtn(){ return '<button type="button" class="btn ghost" data-close>Cancel</button>'; }
function openDlg(html){ $('#dlgBody').innerHTML = html; if (!dlg.open) dlg.showModal(); const c = dlg.querySelector('[data-close]'); if (c) c.addEventListener('click', () => dlg.close()); }
dlg.addEventListener('click', e => { if (e.target === dlg) dlg.close(); });

function openAction(act, id){
  const p = CR.getPair(id); if (!p) return;
  const head = '<div class="row between"><h2 style="margin:0">' + id + '</h2><span class="badge ' + p.status + '">' + CR.statusLabel(p.status) + '</span></div><div class="muted small" style="margin-bottom:8px">Size ' + sizeCell(p) + ' · ' + brandCell(p) + (p.renter ? ' · ' + esc(p.renter.name) : '') + '</div>';
  if (act === 'checkout') {
    openDlg(head + '<h3>Hand over skates · assign pair</h3><p class="small muted">After assigning, the parent scans the sticker with their phone. The pair stays <b>Awaiting handover scan</b> until then.</p><div class="fields two"><div><label>Skater name</label><input type="text" id="coName"></div><div><label>Age</label><input type="number" id="coAge"></div></div><label>Parent / guardian</label><input type="text" id="coParent"><div class="fields two"><div><label>Return due</label><input type="date" id="coDue" value="2027-03-28"></div><div><label>Condition</label><select id="coCond"><option>Good</option><option>Fair</option></select></div></div>' + photoField('Condition photo at check-out') + '<div class="callout info small">The parent\'s card on file covers the $200 deposit authorization. Nothing is charged.</div><div class="row between" style="margin-top:12px">' + closeBtn() + '<button class="btn" id="coSave">Assign pair</button></div>');
    wirePhoto();
    $('#coSave').addEventListener('click', () => {
      const name = $('#coName').value.trim(); if (!name) { CR.toast('Enter the skater name'); return; }
      CR.updatePair(id, x => { x.status = 'awaiting'; x.handover = 'awaiting'; x.renter = { name, age: $('#coAge').value, parent: $('#coParent').value.trim() }; x.checkedOut = CR.today(); x.due = $('#coDue').value; x.deposit = 'Card on file'; x.condition = $('#coCond').value; x.history.unshift({ date: CR.today(), ts: new Date().toISOString(), type: 'Checked out', note: 'Assigned to ' + name + '.', photo: pendingPhoto, by: 'Admin' }); });
      dlg.close(); CR.toast(id + ' assigned · awaiting handover scan'); render();
    });
  } else if (act === 'checkin') {
    openDlg(head + '<h3>Check in returned skates</h3><label>Condition on return</label><select id="ciCond"><option>Good</option><option>Fair</option><option>Damaged</option></select><label>Notes</label><textarea id="ciNotes" rows="2" placeholder="e.g. normal wear, blades need sharpening"></textarea>' + photoField('Condition photo at return') + '<div class="row between" style="margin-top:12px">' + closeBtn() + '<button class="btn ok" id="ciSave">Confirm check-in</button></div>');
    wirePhoto();
    $('#ciSave').addEventListener('click', () => {
      const cond = $('#ciCond').value;
      CR.updatePair(id, x => { const who = x.renter ? x.renter.name : ''; x.lastRenter = x.renter; x.status = cond === 'Damaged' ? 'repair' : 'available'; x.condition = cond; x.renter = null; x.checkedOut = null; x.due = null; if (cond !== 'Damaged') x.deposit = null; x.history.unshift({ date: CR.today(), ts: new Date().toISOString(), type: 'Checked in', note: 'Returned by ' + who + '. Condition: ' + cond + '. ' + $('#ciNotes').value.trim() + (cond === 'Damaged' ? ' Deposit authorization kept until damage is assessed.' : ' Deposit authorization released — nothing charged.'), photo: pendingPhoto, by: 'Admin' }); });
      dlg.close(); CR.toast(id + ' checked in'); render();
    });
  } else if (act === 'damage') {
    openDlg(head + '<h3>Charge damage to saved card</h3><div class="callout warn small">Only for damage beyond normal wear, loss, or non-return. Maximum $200. </div><p class="proto-note"><span class="proto-label">Prototype note</span>No real charge is made in this prototype.</p><label>Amount (CAD, max $200)</label><input type="number" id="dmgAmt" min="1" max="200" value="45"><label>Reason</label><input type="text" id="dmgReason" placeholder="e.g. blade badly nicked, boot torn">' + photoField('Photo evidence (sent to parent)') + '<div class="row between" style="margin-top:12px">' + closeBtn() + '<button class="btn danger" id="dmgSave">Charge saved card</button></div>');
    wirePhoto();
    $('#dmgSave').addEventListener('click', () => {
      const amt = Math.min(200, Math.max(1, parseFloat($('#dmgAmt').value) || 0));
      const btn = $('#dmgSave'); btn.disabled = true; btn.innerHTML = '<span class="spinner"></span> Processing…';
      setTimeout(() => {
        CR.updatePair(id, x => { x.history.unshift({ date: CR.today(), ts: new Date().toISOString(), type: 'Damage charge', note: '$' + amt.toFixed(2) + ' charged to saved card' + (x.cardLast4 ? ' ···· ' + x.cardLast4 : '') + '. ' + $('#dmgReason').value.trim() + ' Parent notified with photo evidence.', photo: pendingPhoto, by: 'Admin' }); });
        openDlg('<div style="text-align:center"><div class="success-mark"><svg width="24" height="24" viewBox="0 0 24 24"><path d="M5 12.5l4.5 4.5L19 7.5"/></svg></div><h2>$' + amt.toFixed(2) + ' recorded</h2><p class="proto-note"><span class="proto-label">Prototype note</span>In the finished system a receipt and photo evidence would be emailed to the parent. No real payment is processed in this prototype.</p><p></p><button class="btn" data-close>Done</button></div>');
        render();
      }, 900);
    });
  } else if (act === 'repaired') {
    CR.updatePair(id, x => { x.status = 'available'; x.condition = 'Good'; x.deposit = null; x.history.unshift({ date: CR.today(), ts: new Date().toISOString(), type: 'Repaired', note: 'Back in service.', by: 'Admin' }); });
    CR.toast(id + ' marked available'); render();
  } else if (act === 'edit') {
    openDlg(head + '<h3>Edit pair details</h3>' + (p.placeholder ? '<div class="callout warn small">Size and brand for this pair are placeholders. Enter the real ones.</div>' : '') + '<div class="fields two"><div><label>Size</label><input type="text" id="edSize" value="' + esc(p.size) + '"></div><div><label>Brand</label><input type="text" id="edBrand" value="' + esc(p.brand) + '"></div></div><label>Model / notes</label><input type="text" id="edModel" value="' + esc(p.model || '') + '"><label>Condition</label><select id="edCond">' + ['Good','Fair','Needs repair'].map(c => '<option' + (c === p.condition ? ' selected' : '') + '>' + c + '</option>').join('') + '</select>' + (p.renter ? '<div class="fields two"><div><label>Assigned skater</label><input type="text" id="edRenter" value="' + esc(p.renter.name) + '"></div><div><label>Age</label><input type="number" id="edAge" value="' + esc(p.renter.age || '') + '"></div></div>' : '') + '<p class="proto-note"><span class="proto-label">Prototype note</span>Changes are saved on this device only. To show them on another phone that scans the sticker, the QR generator can put size and brand into the QR link.</p><div class="row between" style="margin-top:12px">' + closeBtn() + '<button class="btn" id="edSave">Save</button></div>');
    $('#edSave').addEventListener('click', () => {
      CR.updatePair(id, x => { x.size = $('#edSize').value.trim() || 'TBD'; x.brand = $('#edBrand').value.trim() || 'TBD'; x.model = $('#edModel').value.trim(); x.condition = $('#edCond').value; if (x.renter && $('#edRenter')) { x.renter.name = $('#edRenter').value.trim(); x.renter.age = $('#edAge').value; } if (!CR.isPlaceholder(x.size) && !CR.isPlaceholder(x.brand)) x.placeholder = false; });
      dlg.close(); CR.toast(id + ' updated'); render();
    });
  }
}

render();
const params = new URLSearchParams(location.search);
if (params.get('action') && params.get('id')) openAction(params.get('action'), params.get('id'));

// Assign a pair to an online sign-up at the season skate fitting: admin picks the size, then an available pair of that size.
function openAssign(i){
  const st = CR.loadState(); const r = (st.signups || [])[i]; if (!r) return;
  const avail = st.pairs.filter(p => p.status === 'available');
  const sizes = [...new Set(avail.map(p => p.size))].sort((a, b) => Number(a) - Number(b));
  openDlg('<h2>Assign pair at fitting</h2><div class="muted small" style="margin-bottom:8px">' + esc(r.skater) + (r.age ? ' · age ' + esc(r.age) : '') + ' · ' + esc(r.parent) + '</div>'
    + '<div class="callout info small">The skater is sized at the season skate fitting. Choose the fitted size, then pick an available pair.</div>'
    + (avail.length ? '<label>Fitted size</label><select id="asSize"><option value="">All sizes</option>' + sizes.map(z => '<option>' + esc(z) + '</option>').join('') + '</select><label>Available pair</label><select id="asPair"></select><div class="row between" style="margin-top:12px">' + closeBtn() + '<button class="btn" id="asSave">Assign &amp; check out</button></div>' : '<p>No pairs are available right now.</p><div class="row" style="justify-content:flex-end">' + closeBtn() + '</div>'));
  if (!avail.length) return;
  const fill = () => { const z = $('#asSize').value; $('#asPair').innerHTML = avail.filter(p => !z || p.size === z).map(p => '<option value="' + p.id + '">' + p.id + ' · size ' + esc(p.size) + ' · ' + esc(p.brand) + ' · ' + esc(p.condition) + '</option>').join(''); };
  fill(); $('#asSize').addEventListener('change', fill);
  $('#asSave').addEventListener('click', () => {
    const id = $('#asPair').value; if (!id) { CR.toast('No pair available in that size'); return; }
    const st2 = CR.loadState();
    const p = st2.pairs.find(x => x.id === id);
    p.status = 'awaiting'; p.handover = 'awaiting'; p.renter = { name: r.skater, age: r.age, parent: 'Parent: ' + r.parent }; p.checkedOut = CR.today(); p.due = '2027-03-28'; p.deposit = 'Card on file' + (r.cardLast4 ? ' ···· ' + r.cardLast4 : '');
    p.history.unshift({ date: CR.today(), ts: new Date().toISOString(), type: 'Checked out', note: 'Sized at the season skate fitting and assigned to ' + r.skater + ' (online sign-up ' + r.conf + ').', photo: CR.PHOTOS ? CR.PHOTOS.good : null, by: 'Admin' });
    st2.signups[i].assignedPair = id;
    CR.saveState(st2);
    dlg.close(); CR.toast(id + ' (size ' + p.size + ') assigned to ' + r.skater + ' · awaiting handover scan'); render();
  });
}


function openHandover(id){
  const p = CR.getPair(id); if (!p) return;
  if (p.status !== 'awaiting') { CR.toast(id + ' is not awaiting handover'); return; }
  const scanned = p.handover === 'scanned';
  openDlg('<div class="row between"><h2 style="margin:0">' + id + '</h2><span class="badge awaiting">' + (scanned ? 'Parent scanned' : 'Awaiting handover scan') + '</span></div>'
    + '<div class="muted small" style="margin-bottom:8px">Size ' + sizeCell(p) + ' · ' + brandCell(p) + (p.renter ? ' · ' + esc(p.renter.name) : '') + '</div>'
    + '<h3>Hand over skates</h3>'
    + (scanned
        ? '<div class="callout ok small"><b>Parent scan received.</b> The parent opened this pair\'s record on their phone' + (p.handoverAt ? ' (' + CR.fmtDate(p.handoverAt) + ')' : '') + '.</div>'
        : '<div class="callout warn small"><b>Awaiting handover scan.</b> Ask the parent to scan the sticker on these skates with their own phone. That opens the record page with the damage-report reminder.</div>')
    + '<div class="row" style="gap:8px;margin-top:10px"><button type="button" class="btn secondary" id="hoScan"><svg class="i" viewBox="0 0 24 24" width="24" height="24" aria-hidden="true"><path d="M3 7V5a2 2 0 0 1 2-2h2M17 3h2a2 2 0 0 1 2 2v2M21 17v2a2 2 0 0 1-2 2h-2M7 21H5a2 2 0 0 1-2-2v-2M7 12h10"/></svg> Scan sticker</button>'
    + '<a class="btn ghost" target="_blank" rel="noopener" href="skate.html?id=' + id + '&handover=1">Open parent record page</a>'
    + (scanned ? '' : '<button type="button" class="btn ghost" id="hoSim">Simulate parent scan</button>') + '</div>'
    + '<p class="proto-note"><span class="proto-label">Prototype note</span>In this demo each phone keeps its own data, so the parent\'s scan can\'t reach the admin phone. "Simulate parent scan" stands in for it. In production the parent\'s scan syncs live and unlocks "Mark handed over" automatically.</p>'
    + '<div class="row between" style="margin-top:12px">' + closeBtn() + '<button class="btn" id="hoDone"' + (scanned ? '' : ' disabled') + '>Mark handed over</button></div>');
  const sim = document.getElementById('hoSim');
  if (sim) sim.addEventListener('click', () => { CR.updatePair(id, x => { x.handover = 'scanned'; x.handoverAt = CR.today(); x.history.unshift({ date: CR.today(), ts: new Date().toISOString(), type: 'Parent scan', note: 'Parent scanned the sticker at handover (simulated in demo).', by: 'Parent' }); }); render(); openHandover(id); });
  document.getElementById('hoScan').addEventListener('click', () => { dlg.close(); if (window.AdminScan) AdminScan.openScan(id); });
  document.getElementById('hoDone').addEventListener('click', () => {
    CR.updatePair(id, x => { x.status = 'rented'; x.handover = 'done'; x.history.unshift({ date: CR.today(), ts: new Date().toISOString(), type: 'Handed over', note: 'Handed over to ' + (x.renter ? x.renter.name : 'skater') + ' after parent scan.', by: 'Admin' }); });
    dlg.close(); CR.toast(id + ' handed over'); render();
  });
}
window.openHandover = openHandover;
