/* Scan skates: live camera QR scan -> pair check-in / quick actions. */
(function(){
  let stream = null, raf = 0, detector = null, done = false;
  const canvas = document.createElement('canvas');
  function stop(){ done = true; if (raf) cancelAnimationFrame(raf); raf = 0; if (stream) { stream.getTracks().forEach(t => t.stop()); stream = null; } }
  function pairIdFrom(text){
    text = String(text || '').trim();
    let id = null;
    try { const u = new URL(text); id = u.searchParams.get('id'); } catch(e) {}
    if (!id) { const m = text.match(/GC-SK-\d{2,4}/i); if (m) id = m[0]; }
    return id ? id.toUpperCase() : null;
  }
  function onDecoded(text){
    if (done) return;
    const id = pairIdFrom(text);
    const p = id && CR.getPair(id);
    if (!p) { const msg = document.getElementById('scanMsg'); if (msg) msg.textContent = 'Code read, but it is not a club skate pair' + (id ? ' (' + id + ')' : '') + '. Try again.'; return; }
    stop();
    openScanned(p.id);
  }
  function openScanned(id){
    const p = CR.getPair(id);
    if (expectId) {
      if (id !== expectId) { CR.toast('That sticker is ' + id + ', not ' + expectId); return; }
      if (p.status === 'awaiting') { CR.updatePair(id, x => { x.handover = 'scanned'; x.handoverAt = CR.today(); x.history.unshift({ date: CR.today(), ts: new Date().toISOString(), type: 'Parent scan', note: 'Sticker scanned at handover.', by: 'Parent' }); }); render(); }
      openHandover(id); return;
    }
    if (p.status === 'awaiting') { openHandover(id); return; }
    if (p.status === 'rented' || p.status === 'overdue') { openAction('checkin', id); return; }
    openAction(p.status === 'available' ? 'checkout' : 'repaired', id);
  }
  async function decodeFrame(video){
    if (done || !video.videoWidth) return;
    if (detector) {
      try { const codes = await detector.detect(video); if (codes && codes.length) { onDecoded(codes[0].rawValue); return; } } catch(e) { detector = null; }
    }
    if (!detector && window.jsQR) {
      const w = 480, h = Math.round(video.videoHeight * w / video.videoWidth) || 360;
      canvas.width = w; canvas.height = h;
      const ctx = canvas.getContext('2d', { willReadFrequently: true });
      ctx.drawImage(video, 0, 0, w, h);
      const img = ctx.getImageData(0, 0, w, h);
      const res = jsQR(img.data, w, h, { inversionAttempts: 'dontInvert' });
      if (res && res.data) { onDecoded(res.data); return; }
    }
  }
  function loop(video){
    if (done) return;
    decodeFrame(video).finally(() => { if (!done) raf = requestAnimationFrame(() => loop(video)); });
  }
  function manual(msg){
    const m = document.getElementById('scanMsg'); if (m && msg) m.textContent = msg;
    const inp = document.getElementById('scanManual'); if (inp) inp.focus();
  }
  let expectId = null;
  async function openScan(expect){
    expectId = typeof expect === 'string' ? expect : null;
    done = false;
    openDlg('<h2>' + (expectId ? 'Scan sticker · ' + expectId : 'Scan skates') + '</h2>' + '<p class="small muted">Point the camera at the QR sticker on the skates. The pair opens straight into check-in.</p>'
      + '<div class="scan-view"><video id="scanVideo" playsinline muted autoplay></video><div class="scan-frame" aria-hidden="true"></div></div>'
      + '<p class="small" id="scanMsg" role="status">Starting camera…</p>'
      + '<label for="scanManual">Or enter pair ID</label><div class="row"><input type="text" id="scanManual" placeholder="e.g. GC-SK-027" autocapitalize="characters" style="flex:1"><button type="button" class="btn" id="scanGo">Open</button></div>'
      + '<div class="row" style="justify-content:flex-end;margin-top:12px"><button type="button" class="btn ghost" data-close>Close</button></div>');
    const go = () => {
      const v = document.getElementById('scanManual').value.trim().toUpperCase();
      const id = pairIdFrom(v) || v;
      const p = CR.getPair(id);
      if (!p) { CR.toast('No pair ' + (id || '')); return; }
      stop(); openScanned(p.id);
    };
    document.getElementById('scanGo').addEventListener('click', go);
    document.getElementById('scanManual').addEventListener('keydown', e => { if (e.key === 'Enter') { e.preventDefault(); go(); } });
    dlg.addEventListener('close', stop, { once: true });
    const video = document.getElementById('scanVideo');
    if (!navigator.mediaDevices || !navigator.mediaDevices.getUserMedia) { manual('Camera not available in this browser. Enter the pair ID below.'); return; }
    try {
      stream = await navigator.mediaDevices.getUserMedia({ video: { facingMode: { ideal: 'environment' } }, audio: false });
      if (done) { stream.getTracks().forEach(t => t.stop()); return; }
      video.srcObject = stream; await video.play().catch(() => {});
      if ('BarcodeDetector' in window) { try { const f = await BarcodeDetector.getSupportedFormats(); if (f.includes('qr_code')) detector = new BarcodeDetector({ formats: ['qr_code'] }); } catch(e) {} }
      document.getElementById('scanMsg').textContent = 'Scanning…';
      loop(video);
    } catch(e) {
      manual('Camera access was not allowed or no camera was found. Enter the pair ID below.');
    }
  }
  window.AdminScan = { openScan, pairIdFrom, decodeImageData: (d, w, h) => { const r = window.jsQR && jsQR(d, w, h); return r ? r.data : null; } };
  const btn = document.getElementById('scanSkates');
  if (btn) btn.addEventListener('click', openScan);
})();
