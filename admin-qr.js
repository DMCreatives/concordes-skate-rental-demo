/* Back-end QR / sticker generation for the admin dashboard. */
(function(){
  const logo = new Image(); logo.src = 'assets/concordes-logo.png';
  function drawQR(canvas, text, px){
    const qr = qrcode(0, 'M'); qr.addData(text); qr.make();
    const n = qr.getModuleCount(), quiet = 4, total = n + quiet * 2;
    const cell = Math.max(1, Math.floor(px / total));
    canvas.width = canvas.height = cell * total;
    const ctx = canvas.getContext('2d');
    ctx.fillStyle = '#fff'; ctx.fillRect(0, 0, canvas.width, canvas.height);
    ctx.fillStyle = '#141733';
    for (let r = 0; r < n; r++) for (let c = 0; c < n; c++) if (qr.isDark(r, c)) ctx.fillRect((c + quiet) * cell, (r + quiet) * cell, cell, cell);
    return canvas;
  }
  function roundRect(x, a, b, w, h, r){ x.beginPath(); x.moveTo(a + r, b); x.arcTo(a + w, b, a + w, b + h, r); x.arcTo(a + w, b + h, a, b + h, r); x.arcTo(a, b + h, a, b, r); x.arcTo(a, b, a + w, b, r); x.closePath(); }
  function stickerCanvas(id, inches){
    const url = CR.pairUrl(id);
    const dpi = 300, W = Math.round(inches * dpi), H = W;
    const c = document.createElement('canvas'); c.width = W; c.height = H;
    const x = c.getContext('2d');
    x.fillStyle = '#fff'; x.fillRect(0, 0, W, H);
    const m = W * 0.035;
    x.strokeStyle = '#1e2349'; x.lineWidth = W * 0.022;
    roundRect(x, m, m, W - 2 * m, H - 2 * m, W * 0.08); x.stroke();
    const m2 = m + W * 0.022;
    x.strokeStyle = '#14a6bd'; x.lineWidth = W * 0.006;
    roundRect(x, m2, m2, W - 2 * m2, H - 2 * m2, W * 0.065); x.stroke();
    const logoH = H * 0.24, top = H * 0.065;
    if (logo.complete && logo.naturalWidth) { const logoW = logoH * logo.naturalWidth / logo.naturalHeight; x.drawImage(logo, (W - logoW) / 2, top, logoW, logoH); }
    const qs = W * 0.47, qy = top + logoH + H * 0.015;
    const q = drawQR(document.createElement('canvas'), url, 600);
    x.imageSmoothingEnabled = false;
    x.drawImage(q, (W - qs) / 2, qy, qs, qs);
    x.textAlign = 'center'; x.fillStyle = '#1e2349';
    x.font = '700 ' + Math.round(W * 0.08) + 'px "Barlow Condensed", "Arial Narrow", sans-serif';
    x.fillText(id, W / 2, qy + qs + H * 0.055);
    x.fillStyle = '#0e8ea6';
    x.font = '600 ' + Math.round(W * 0.048) + 'px "Barlow Condensed", "Arial Narrow", sans-serif';
    x.fillText('SCAN ME', W / 2, qy + qs + H * 0.112);
    return c;
  }
  function download(url, name){ const a = document.createElement('a'); a.href = url; a.download = name; document.body.appendChild(a); a.click(); a.remove(); }
  function nextId(){
    let max = 0;
    CR.loadState().pairs.forEach(p => { const m = /GC-SK-(\d+)/i.exec(p.id); if (m) max = Math.max(max, parseInt(m[1], 10)); });
    return 'GC-SK-' + String(max + 1).padStart(3, '0');
  }
  function stickerBlock(id, title){
    return '<div class="sticker-result">' + (title ? '<h2>' + title + '</h2>' : '')
      + '<p class="small muted">QR sticker for <b>' + CR.esc(id) + '</b> generated automatically. It opens this pair\'s record page.</p>'
      + '<div class="sticker-preview"><img id="stkImg" alt="Sticker for ' + CR.esc(id) + '" style="width:200px;height:200px"></div>'
      + '<div class="small" style="word-break:break-all;text-align:center;margin-top:6px"><a href="' + CR.pairUrl(id) + '" target="_blank" rel="noopener">' + CR.esc(CR.pairUrl(id)) + '</a></div>'
      + '<div class="row no-print" style="justify-content:center;margin-top:12px">'
      + '<button type="button" class="btn" id="stkPrint">Print sticker</button>'
      + '<button type="button" class="btn secondary" id="stkPng">Download sticker PNG</button>'
      + '<button type="button" class="btn secondary" id="stkQr">Download QR PNG</button></div>'
      + '<div id="stkPrintArea" class="print-only"></div></div>';
  }
  function wireSticker(id){
    const draw = () => { const c = stickerCanvas(id, 2); document.getElementById('stkImg').src = c.toDataURL('image/png'); };
    if (logo.complete) draw(); else { draw(); logo.addEventListener('load', draw, { once: true }); }
    document.getElementById('stkPng').addEventListener('click', () => download(stickerCanvas(id, 2).toDataURL('image/png'), id + '-sticker-2in.png'));
    document.getElementById('stkQr').addEventListener('click', () => download(drawQR(document.createElement('canvas'), CR.pairUrl(id), 1200).toDataURL('image/png'), id + '-qr.png'));
    document.getElementById('stkPrint').addEventListener('click', () => {
      const img = stickerCanvas(id, 2).toDataURL('image/png');
      const w = window.open('', '_blank');
      if (!w) { CR.toast('Allow pop-ups to print, or download the PNG'); return; }
      w.document.write('<!doctype html><title>' + id + ' sticker</title><style>@page{margin:12mm}body{font-family:Arial,sans-serif}.g{display:flex;flex-wrap:wrap;gap:6mm}img{width:2in;height:2in}</style><p style="font-size:12px">Gloucester Concordes · ' + id + ' · print at 100% (Actual size)</p><div class="g">' + [1,2,3,4,5,6].map(() => '<img src="' + img + '">').join('') + '</div><script>window.onload=function(){setTimeout(function(){window.print()},300)}<\/script>');
      w.document.close();
    });
  }
  window.AdminQR = {
    openSticker: function(id, title){
      openDlg(stickerBlock(id, title || 'Sticker · ' + id) + '<div class="row" style="justify-content:flex-end;margin-top:14px"><button type="button" class="btn ghost" data-close>Close</button></div>');
      wireSticker(id);
    },
    openAdd: function(){
      const nid = nextId();
      openDlg('<h2>Add new pair</h2><p class="small muted">Add the pair to the inventory. Its QR code and sticker are generated automatically when you save.</p>'
        + '<div class="fields two"><div><label for="npId">Pair ID</label><input type="text" id="npId" value="' + nid + '" autocapitalize="characters"></div>'
        + '<div><label for="npSize">Size</label><input type="text" id="npSize" placeholder="e.g. 35"></div></div>'
        + '<div class="fields two"><div><label for="npBrand">Brand</label><input type="text" id="npBrand" placeholder="e.g. TBC"></div>'
        + '<div><label for="npCond">Condition</label><select id="npCond"><option>Good</option><option>Fair</option><option>New</option></select></div></div>'
        + '<div class="row" style="justify-content:flex-end;margin-top:14px"><button type="button" class="btn ghost" data-close>Cancel</button><button type="button" class="btn" id="npSave">Save &amp; generate QR sticker</button></div>');
      document.getElementById('npSave').addEventListener('click', () => {
        const id = document.getElementById('npId').value.trim().toUpperCase();
        if (!/^[A-Z0-9-]{3,20}$/.test(id)) { CR.toast('Enter a valid pair ID'); return; }
        const st = CR.loadState();
        if (st.pairs.find(p => p.id.toUpperCase() === id)) { CR.toast(id + ' already exists'); return; }
        const size = document.getElementById('npSize').value.trim() || 'TBC';
        const brand = document.getElementById('npBrand').value.trim() || 'TBC';
        st.pairs.push({ id, size, brand, model: 'Short Track (club fleet)', condition: document.getElementById('npCond').value, status: 'available', renter: null, checkedOut: null, due: null, deposit: null,
          history: [{ date: CR.today(), ts: new Date().toISOString(), type: 'Added to inventory', note: 'Pair added by the rental desk; QR sticker generated.', by: 'Admin' }] });
        CR.saveState(st);
        render();
        AdminQR.openSticker(id, id + ' added · QR sticker ready');
        CR.toast(id + ' added to inventory');
      });
    }
  };
(function(){
  const q = new URLSearchParams(location.search);
  if (q.get('reprint') && CR.getPair(q.get('reprint').toUpperCase())) AdminQR.openSticker(q.get('reprint').toUpperCase(), 'Reprint sticker · ' + q.get('reprint').toUpperCase());
  const add = document.getElementById('addPair');
  if (add) add.addEventListener('click', () => AdminQR.openAdd());
})();
})();
