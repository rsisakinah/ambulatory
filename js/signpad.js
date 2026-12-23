/* Kanvas tanda tangan sederhana (pointer events: mouse, jari, pena). */
function makeSignPad(canvas) {
  var ctx = canvas.getContext('2d'), drawing = false, dirty = false, last = null;
  function fit() {
    var r = canvas.getBoundingClientRect(), dpr = window.devicePixelRatio || 1;
    if (!r.width) return;
    var snap = dirty ? canvas.toDataURL() : null;
    canvas.width = Math.round(r.width * dpr); canvas.height = Math.round(r.height * dpr);
    ctx.setTransform(dpr, 0, 0, dpr, 0, 0); ctx.lineWidth = 2.2; ctx.lineCap = 'round'; ctx.lineJoin = 'round'; ctx.strokeStyle = '#111';
    if (snap) { var im = new Image(); im.onload = function () { ctx.drawImage(im, 0, 0, r.width, r.height); }; im.src = snap; }
  }
  fit(); window.addEventListener('resize', fit);
  canvas.style.touchAction = 'none';
  function pos(e) { var r = canvas.getBoundingClientRect(); return { x: e.clientX - r.left, y: e.clientY - r.top }; }
  canvas.addEventListener('pointerdown', function (e) { drawing = true; last = pos(e); canvas.setPointerCapture(e.pointerId); ctx.beginPath(); ctx.arc(last.x, last.y, 1.1, 0, 6.3); ctx.fillStyle = '#111'; ctx.fill(); dirty = true; e.preventDefault(); });
  canvas.addEventListener('pointermove', function (e) { if (!drawing) return; var p = pos(e); ctx.beginPath(); ctx.moveTo(last.x, last.y); ctx.lineTo(p.x, p.y); ctx.stroke(); last = p; e.preventDefault(); });
  var stop = function () { drawing = false; };
  canvas.addEventListener('pointerup', stop); canvas.addEventListener('pointercancel', stop); canvas.addEventListener('pointerleave', stop);
  return {
    clear: function () { var r = canvas.getBoundingClientRect(); ctx.clearRect(0, 0, r.width, r.height); dirty = false; },
    isEmpty: function () { return !dirty; },
    /* PNG transparan, dipotong rapat ke goresan */
    toTrimmedDataURL: function () {
      var w = canvas.width, h = canvas.height, d = ctx.getImageData(0, 0, w, h).data, x0 = w, y0 = h, x1 = 0, y1 = 0;
      for (var y = 0; y < h; y++) for (var x = 0; x < w; x++) if (d[(y * w + x) * 4 + 3] > 10) { if (x < x0) x0 = x; if (x > x1) x1 = x; if (y < y0) y0 = y; if (y > y1) y1 = y; }
      if (x1 < x0) return canvas.toDataURL('image/png');
      var pad = 6, sx = Math.max(0, x0 - pad), sy = Math.max(0, y0 - pad), sw = Math.min(w - sx, x1 - x0 + 2 * pad), sh = Math.min(h - sy, y1 - y0 + 2 * pad);
      var c = document.createElement('canvas'); c.width = sw; c.height = sh;
      c.getContext('2d').drawImage(canvas, sx, sy, sw, sh, 0, 0, sw, sh);
      return c.toDataURL('image/png');
    }
  };
}
