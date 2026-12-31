/* Jembatan ke Apps Script (backend API).
   Frontend lama memanggil google.script.run.NAMA(...). Berkas ini menyediakan objek yang sama
   tetapi mengirimnya lewat fetch (POST text/plain, tanpa preflight CORS) ke URL /exec. */
(function () {
  var URL = (window.APP_CONFIG || {}).GAS_URL || '';
  var FN = ['login', 'logout', 'api', 'getMeetingForAbsen', 'submitAttendance', 'layarCutiData', 'layarAntrian', 'layarGambar', 'sdrVerifyData', 'sdrDownload', 'staf'];
  /* Aksi baca yang aman diulang otomatis bila jaringan putus. Tulis TIDAK pernah diulang. */
  function boleh(fn, args) {
    if (fn === 'api') return /^(get|list|load|layar|chBatch)/i.test(String(args[1] || ''));
    return /^(getMeetingForAbsen|layar|sdrVerifyData)/.test(fn);
  }
  /* Pengukur kecepatan: ketik Perf.table() di konsol. total = lama di layar, server = kerja server, jaringan = selisihnya (cold start, redirect, koneksi). */
  var PERF = window.Perf = { rows: [], catat: function (fn, args, total, server) {
    var nama = fn === 'api' ? 'api:' + String(args[1] || '') : fn;
    this.rows.push({ aksi: nama, total: total, server: server == null ? null : server, jaringan: server == null ? null : total - server, jam: new Date().toLocaleTimeString() });
    if (this.rows.length > 200) this.rows.shift();
  }, table: function () { if (window.console && console.table) console.table(this.rows.slice(-30)); return this.rows.slice(-30); } };
  function jeda(ms) { return new Promise(function (ok) { setTimeout(ok, ms); }); }
  function kirim(fn, args, coba) {
    var t0 = Date.now();
    if (!/^https:\/\/script\.google\.com\//.test(URL)) return Promise.reject(new Error('Alamat server belum diisi. Buka js/config.js lalu isi GAS_URL dengan URL /exec.'));
    var ctrl = window.AbortController ? new AbortController() : null;
    var t = setTimeout(function () { if (ctrl) ctrl.abort(); }, 45000);
    return fetch(URL, { method: 'POST', headers: { 'Content-Type': 'text/plain;charset=utf-8' }, body: JSON.stringify({ fn: fn, args: args }), redirect: 'follow', signal: ctrl ? ctrl.signal : undefined })
      .then(function (r) { clearTimeout(t); if (!r.ok) throw new Error('Server menjawab HTTP ' + r.status); return r.text(); })
      .then(function (txt) {
        var j; try { j = JSON.parse(txt); } catch (e) { throw new Error('Server tidak mengembalikan data yang benar. Pastikan URL berakhiran /exec dan akses "Siapa saja (Anyone)".'); }
        if (j.__error) throw new Error(j.__error);
        PERF.catat(fn, args, Date.now() - t0, j.ms);
        /* Server sibuk (kunci dipegang proses lain): belum ada yang tertulis, jadi aman diulang otomatis. */
        if (coba < 2 && j.r && j.r.success === false && /^Server sedang sibuk/.test(String(j.r.message || ''))) return jeda(900 * (coba + 1)).then(function () { return kirim(fn, args, coba + 1); });
        return j.r;
      }, function (err) {
        clearTimeout(t);
        if (coba < 2 && boleh(fn, args)) return jeda(600 * (coba + 1)).then(function () { return kirim(fn, args, coba + 1); });
        throw new Error(err && err.name === 'AbortError' ? 'Server tidak menjawab (batas waktu). Coba lagi.' : 'Tidak dapat terhubung ke server. Periksa koneksi internet.');
      });
  }
  function runner(ok, fail) {
    var r = {
      withSuccessHandler: function (f) { return runner(f, fail); },
      withFailureHandler: function (f) { return runner(ok, f); },
      withUserObject: function () { return r; }
    };
    FN.forEach(function (fn) {
      r[fn] = function () {
        var args = Array.prototype.slice.call(arguments);
        kirim(fn, args, 0).then(function (res) { if (ok) ok(res); }, function (e) { if (fail) fail(e); else if (window.console) console.error(fn, e); });
      };
    });
    return r;
  }
  window.google = { script: { run: runner(null, null) } };
  /* Bangunkan server lebih awal (ringan, tidak membaca Sheets). */
  try { if (/^https:\/\/script\.google\.com\//.test(URL)) fetch(URL + '?action=ping', { mode: 'no-cors' }).catch(function () { }); } catch (e) { /* abaikan */ }
})();
