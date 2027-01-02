/* AMBULATORY DEPT — Chief (PRD v1.4) MODUL A: inti
   Mode staf (tanpa login, tautan berkode), peran, PIN petugas, cache SWR, komponen formulir/tabel bersama. */
var CH = { pin: null, cache: {}, ver: 0 };
window.__mods = window.__mods || {};

/* ---------- Hak akses menu: s = staf (tanpa login), p = Penanggung jawab, k = Kepala Poli ---------- */
CH.ACCESS = {
  portal: 'spk', usg: 'spk', panoramic: 'spk', rehab: 'spk', cuti: 'spk', jadwal: 'spk', foto: 'spk', sdr: 'spk',
  lapor: 'spk', rehabmedik: 'spk', rusak: 'spk', info: 'spk',
  dash: 'pk', lapharian: 'pk', jwd: 'pk', jdl: 'pk', hadir: 'k', pgm: 'pk', mutu: 'pk', rapat: 'pk', pengumuman: 'pk', rusakrekap: 'pk',
  riwayat: 'k', statistik: 'k', arsip: 'k', rekap: 'k', kunjungan: 'k', komplain: 'k', iki: 'k', px: 'k', master: 'k', pengaturan: 'k',
  dokter: 'k', template: 'k', pengguna: 'k', dokumen: 'k'
};
/* Kepala Poli: menu dokumen & alat digabung jadi satu menu "Dokumen & Alat" (di bawah Laporan) */
CH.K_HIDE = ['usg', 'panoramic', 'rehab', 'cuti', 'jadwal', 'sdr', 'foto'];
CH.NAV2 = {
  info: ['bell', 'Pengumuman'], pgm: ['bell', 'Kelola Pengumuman'], lapor: ['clipboard', 'Isi Laporan Harian Poli'], lapharian: ['table', 'Laporan Harian'], rehabmedik: ['repeat', 'Rehab Medik Harian'], rusak: ['alert', 'Lapor Kerusakan'],
  dash: ['grid', 'Dashboard'], jwd: ['calendar', 'Jadwal Mingguan'], jdl: ['clipboard', 'Jadwal per Lantai'], hadir: ['clock', 'Ketepatan Dokter'], mutu: ['pie', 'Indikator Mutu'], rusakrekap: ['alert', 'Rekap Kerusakan'],
  rekap: ['table', 'Rekap Laporan'], kunjungan: ['pie', 'Kunjungan Bulanan'], komplain: ['alert', 'Komplain'], iki: ['shield', 'Penilaian IKI'], px: ['lock', 'Poli Exclusive'],
  dokumen: ['file', 'Dokumen & Alat'], master: ['briefcase', 'Data Master'], pengaturan: ['id', 'Pengaturan'], arsip: ['file', 'Arsip Surat']
};
/* kelompok menu (urutan sidebar) */
CH.GROUPS = [
  ['', ['portal']],
  ['Harian', ['dash', 'info', 'lapor', 'rehabmedik', 'rusak', 'lapharian']],
  ['Buat Dokumen', ['usg', 'panoramic', 'rehab']],
  ['Surat Dokter', ['cuti', 'jadwal', 'sdr']],
  ['Alat', ['foto']],
  ['Jadwal & Ketepatan', ['jwd', 'jdl', 'hadir']],
  ['Mutu', ['mutu', 'komplain', 'rusakrekap']],
  ['Rapat & Layar TV', ['rapat', 'pgm', 'pengumuman']],
  ['Laporan', ['rekap', 'kunjungan', 'px', 'iki']],
  ['Dokumen & Alat', ['dokumen']],
  ['Arsip', ['riwayat', 'arsip', 'statistik']],
  ['Pengaturan', ['master', 'dokter', 'template', 'pengguna', 'pengaturan']]
];
Object.keys(CH.NAV2).forEach(function (k) { NAV[k] = CH.NAV2[k]; });
NAV.riwayat = ['clock', 'Riwayat Dokumen']; NAV.pengumuman = ['monitor', 'Slide Layar TV'];
['dokter', 'template', 'pengguna'].forEach(function (k) { /* tetap khusus Kepala */ });
ADMIN_ONLY.length = 0; ['dokter', 'template', 'pengguna', 'riwayat', 'statistik', 'arsip', 'rekap', 'kunjungan', 'komplain', 'iki', 'px', 'master', 'pengaturan'].forEach(function (k) { ADMIN_ONLY.push(k); });
ICONS.bell = '<path d="M18 8a6 6 0 0 0-12 0c0 7-3 9-3 9h18s-3-2-3-9"/><path d="M13.73 21a2 2 0 0 1-3.46 0"/>';

CH.mode = function () { return S.mode === 'staf' ? 's' : (S.user && S.user.role === 'admin' ? 'k' : 'p'); };
CH.roleLabel = function () { return S.mode === 'staf' ? 'Staf (tanpa login)' : (isAdmin() ? 'Kepala Poli' : 'Penanggung jawab'); };

/* ---------- Susun ulang sidebar & buat section bagi menu baru ---------- */
(function () {
  var nav = document.getElementById('nav'), main = document.querySelector('main.content');
  var old = {}; [].forEach.call(nav.querySelectorAll('a[data-go]'), function (a) { old[a.getAttribute('data-go')] = a; });
  nav.innerHTML = '';
  CH.GROUPS.forEach(function (g) {
    if (g[0]) { var sp = document.createElement('div'); sp.className = 'sep'; sp.textContent = g[0]; nav.appendChild(sp); }
    g[1].forEach(function (id) {
      var a = old[id] || document.createElement('a'); a.setAttribute('data-go', id); a.removeAttribute('data-role'); nav.appendChild(a);
      if (!document.getElementById('section-' + id) && NAV[id]) { var s = document.createElement('section'); s.id = 'section-' + id; s.className = 'hidden'; main.appendChild(s); }
    });
  });
})();

CH.applyAccess = function () {
  var m = CH.mode(), nav = document.getElementById('nav'), kids = [].slice.call(nav.children), anyInGroup = false, lastSep = null;
  kids.forEach(function (el) {
    if (el.className === 'sep') { if (lastSep) lastSep.style.display = anyInGroup ? '' : 'none'; lastSep = el; anyInGroup = false; return; }
    var id = el.getAttribute('data-go'), ok = (CH.ACCESS[id] || 'k').indexOf(m) >= 0 && !(m === 'k' && CH.K_HIDE.indexOf(id) >= 0);
    el.style.display = ok ? '' : 'none'; if (ok) anyInGroup = true;
  });
  if (lastSep) lastSep.style.display = anyInGroup ? '' : 'none';
  var lb = $('logoutBtn'), ac = $('accountBtn');
  if (S.mode === 'staf') { lb.style.display = 'none'; ac.textContent = 'Masuk sebagai Kepala/PJ'; ac.onclick = function () { location.href = location.pathname; }; }
  else { lb.style.display = ''; ac.textContent = 'Ganti password'; ac.onclick = function () { openChangePassword(false); }; }
  $('sideUserRole').textContent = CH.roleLabel();
  $('topNew').style.display = S.mode === 'staf' ? 'none' : '';
  var gs = $('globalSearch'); if (gs && gs.parentNode) gs.parentNode.style.display = (S.mode === 'staf' || !isAdmin()) ? 'none' : '';
};
var _applyRoleUI0 = applyRoleUI;
applyRoleUI = function () { _applyRoleUI0(); CH.applyAccess(); };
var _go0 = go;
go = function (id) {
  if (!NAV[id]) id = 'portal';
  if ((CH.ACCESS[id] || 'k').indexOf(CH.mode()) < 0) { toast('Akses ditolak', 'Menu ini tidak tersedia untuk peran Anda.', 'warn'); id = 'portal'; }
  _go0(id);
  if (CH.mode() === 'k' && CH.K_HIDE.indexOf(id) >= 0) { [].forEach.call(document.querySelectorAll('#nav a'), function (a) { a.classList.toggle('active', a.getAttribute('data-go') === 'dokumen'); }); }
};

/* ---------- Panggilan server: mode staf lewat staf(kode, pengenal, nama, args) ---------- */
CH.PINFN = { generateCutiPdf: 1, sdrNewCode: 1, saveSdr: 1, saveCutiFinal: 1, sendSdrWa: 1 };
CH.stafId = function () { try { return localStorage.getItem('ch_staf_id') || ''; } catch (e) { return ''; } };
CH.setStafId = function (id) { try { localStorage.setItem('ch_staf_id', id || ''); } catch (e) { /* abaikan */ } };
var _call0 = call;
call = function (name, args, onOk, onFail) {
  if (S.mode !== 'staf') return _call0(name, args, onOk, onFail);
  var fail = function (m) { if (onFail) onFail(m); else toast('Terjadi kesalahan', m, 'err'); };
  var run = function (pen) {
    google.script.run
      .withSuccessHandler(function (res) {
        if (res && res.code === 'KODE') { CH.kodeSalah(res.message); return; }
        if (res && res.code === 'PIN') { CH.pin = null; fail(res.message); return; }
        if (res && res.success === false) fail(res.message || 'Gagal'); else if (onOk) onOk(res ? res.data : null, res);
      })
      .withFailureHandler(function (err) { fail(err && err.message ? err.message : String(err)); })
      .staf(S.kode, pen, name, args || []);
  };
  if (CH.PINFN[name]) CH.askPin(function (pen) { run(pen); }, function () { fail('Dibatalkan.'); });
  else run({ id: CH.stafId() });
};
CH.kodeSalah = function (m) {
  finishBoot(); $('mainWrap').classList.add('hidden'); $('sidebar').classList.add('hidden');
  var l = $('loginScreen'); l.classList.remove('hidden');
  l.innerHTML = '<div class="login-card card"><h5 style="text-align:center">Tautan tidak berlaku</h5><p class="muted small mt-2" style="text-align:center">' + esc(m || 'Tautan staf tidak valid.') + '</p><a class="btn primary mt-3" style="width:100%" href="' + location.pathname + '">Masuk sebagai Kepala / Penanggung jawab</a></div>';
};

/* ---------- PIN petugas (bukan login): dipakai saat menerbitkan surat istirahat / cuti dokter ---------- */
CH.askPin = function (ok, cancel) {
  var p = CH.pin; if (p && Date.now() - p.t < 180000) { p.t = Date.now(); ok({ pin: p.pin }); return; }
  var m = $('chPinModal');
  if (!m) { m = document.createElement('div'); m.className = 'modal top'; m.id = 'chPinModal'; document.body.appendChild(m); }
  m.innerHTML = '<div class="modal-box"><div class="modal-head"><h5>Masukkan PIN</h5></div><div class="modal-body">' +
    '<p class="small muted mb-2">Masukkan PIN staf untuk menerbitkan dokumen ini. PIN sama untuk semua staf dan bukan kata sandi login.</p>' +
    '<div class="field mb-2"><label>PIN</label><input class="input" id="chPinVal" type="password" inputmode="numeric" maxlength="8" autocomplete="off"></div>' +
    '<div id="chPinErr" class="alert err hidden mt-2"></div></div><div class="modal-foot"><button class="btn" type="button" id="chPinNo">Batal</button><button class="btn primary" type="button" id="chPinOk">Lanjut</button></div></div>';
  m.classList.add('open');
  var close = function () { m.classList.remove('open'); };
  $('chPinNo').onclick = function () { close(); if (cancel) cancel(); };
  var go1 = function () {
    var pin = $('chPinVal').value.trim();
    if (!/^\d{4,8}$/.test(pin)) { $('chPinErr').textContent = 'PIN terdiri dari 4–8 angka.'; $('chPinErr').classList.remove('hidden'); return; }
    CH.pin = { pin: pin, t: Date.now() }; close(); ok({ pin: pin });
  };
  $('chPinOk').onclick = go1;
  $('chPinVal').onkeydown = function (e) { if (e.key === 'Enter') go1(); };
  setTimeout(function () { var f = $('chPinVal'); if (f) f.focus(); }, 30);
};

/* ---------- Mulai aplikasi: ?s=KODE → mode staf; selain itu login seperti biasa ---------- */
var _initApp0 = initApp;
initApp = function () {
  var m = /[?&]s=([A-Za-z0-9]{8,64})/.exec(location.search), kode = m ? m[1] : null;
  try { if (!kode) kode = null; else sessionStorage.setItem('ch_kode', kode); } catch (e) { /* abaikan */ }
  if (!kode) { try { if (S.mode === 'staf') kode = sessionStorage.getItem('ch_kode'); } catch (e) { /* abaikan */ } }
  if (!kode) return _initApp0();
  S.mode = 'staf'; S.kode = kode; S.user = { username: 'staf', nama: 'Staf', role: 'staf' };
  try { var t = localStorage.getItem('ags_theme'); if (t) document.documentElement.setAttribute('data-theme', t); } catch (e) { /* abaikan */ }
  buildChrome(); setTheme(document.documentElement.getAttribute('data-theme') || 'light');
  CH.stafBoot();
};
CH.stafBoot = function () {
  call('stafInit', [], function (d) {
    S.config = { appName: d.appName }; S.petugas = d.petugas; S.poli = d.poli; S.ruangan = d.ruangan; S.jadwalHariIni = d.jadwalHariIni; S.dokterPoli = d.dokterPoli || {}; S.pengumuman = d.pengumuman;
    S.templates = d.templates || {}; S.toleransi = d.toleransi; S.tanggal = d.tanggal; S.dash = { total: 0, usg: 0, panoramic: 0, rehab: 0, cuti: 0, jadwal: 0, today: 0, recent: [] };
    call('getDoctors', [], function (docs) {
      S.doctors = docs || d.dokter;
      if (d.appName) $('appTitle').textContent = d.appName;
      finishBoot(); showApp(); applyRoleUI(); go('portal');
    }, function () { S.doctors = d.dokter; finishBoot(); showApp(); applyRoleUI(); go('portal'); });
  }, function (msg) { finishBoot(); CH.kodeSalah(msg); });
};

/* ---------- Surat cuti: stempel QR verifikasi di PDF lalu simpan versi final ---------- */
CH.stampCuti = function (data, done) {
  var p = data.pdf || {}, url = data.url, id = data.id;
  if (!url || !id || !p.base64) { done(p, ['Surat belum berkode verifikasi.']); return; }
  var fail = function (m) { done(p, ['QR verifikasi gagal ditempel (' + m + '). Surat tetap tersimpan tanpa QR.']); };
  sdrLibs().then(function () {
    return new Promise(function (ok, no) { sdrQrLoad(function (cfg) { ok(cfg); }); });
  }).then(function (cfg) {
    var PL = window.PDFLib, size = Math.max(40, Math.min(120, Number(cfg && cfg.size) || 68)), L = sdrLayout(size), mat = sdrMatrix(url);
    var bin = atob(p.base64), u8 = new Uint8Array(bin.length); for (var i = 0; i < bin.length; i++) u8[i] = bin.charCodeAt(i);
    return PL.PDFDocument.load(u8).then(function (doc) {
      var page = doc.getPage(0), cb = page.getCropBox ? page.getCropBox() : page.getMediaBox();
      var x0 = cb.x + cb.width - L.W - 40, yTop = cb.y + L.H + 36;           // kanan-bawah halaman 1
      page.drawRectangle({ x: x0, y: yTop - L.H, width: L.W, height: L.H, color: PL.rgb(1, 1, 1), borderColor: PL.rgb(.72, .72, .72), borderWidth: .6 });
      var m = L.qr / mat.length;
      for (var r = 0; r < mat.length; r++) { var c = 0; while (c < mat.length) { if (!mat[r][c]) { c++; continue; } var c1 = c; while (c1 < mat.length && mat[r][c1]) c1++; page.drawRectangle({ x: x0 + L.pad + c * m - .06, y: yTop - L.pad - (r + 1) * m - .06, width: (c1 - c) * m + .12, height: m + .12, color: PL.rgb(0, 0, 0), borderWidth: 0 }); c = c1; } }
      doc.setKeywords(['verifikasi:' + data.kode]);
      return doc.save({ useObjectStreams: false });
    });
  }).then(function (out) {
    var b64 = sdrB64(out);
    call('saveCutiFinal', [id, b64], function () { done({ base64: b64, name: p.name }, []); }, function (m) { done({ base64: b64, name: p.name }, ['Versi berQR belum tersimpan di arsip: ' + m]); });
  }).catch(function (e) { fail(e && e.message ? e.message : e); });
};
submitLetter = function (key) {
  var c = LETTER[key], f = $('form-' + key);
  if (!f.reportValidity()) return;
  if (!(S.templates[c.tmpl] && S.templates[c.tmpl].active)) { toast('Template belum diatur', 'Minta Kepala Poli mengatur template dokumen.', 'err'); return; }
  var d = convertLetterDates(formData(f));
  if (key === 'cuti') { var rc = rgCollect('new'); if (rc.error) { toast('Tanggal cuti belum lengkap', rc.error, 'err'); return; } d.Rentang = rc.list; }
  if (key === 'jadwal') { var jc = jdCollect('new'); if (jc.error) { toast('Jadwal belum lengkap', jc.error, 'err'); return; } d.Jadwal = jc.list; }
  var btn = f.querySelector('button.primary');
  setBusy(btn, true, 'Membuat PDF…');
  call(c.fn, [d], function (data) {
    if (key === 'cuti') {
      setBusy(btn, true, 'Menempel QR…');
      CH.stampCuti(data, function (pdf, warns) { setBusy(btn, false); toast('Berhasil', 'Surat dibuat dan diterbitkan.'); showPdf(pdf, warns); resetLetter(key); if (S.mode !== 'staf') refreshDash(); });
      return;
    }
    setBusy(btn, false);
    toast('Berhasil', S.mode === 'staf' ? 'Dokumen dibuat. Unduh PDF-nya sekarang (tidak disimpan di server).' : 'Surat dibuat dan tersimpan di arsip.');
    showPdf(data.pdf, data.warnings);
    resetLetter(key); if (S.mode !== 'staf') refreshDash();
  }, function (msg) { setBusy(btn, false); toast('Gagal membuat surat', msg, 'err'); });
};

/* ---------- Cache SWR: tampil dari cache dulu, segarkan di latar; render ulang hanya bila data berubah ---------- */
CH.hash = function (o) { var s = JSON.stringify(o), h = 5381, i; for (i = 0; i < s.length; i++) h = ((h << 5) + h + s.charCodeAt(i)) | 0; return h + ':' + s.length; };
CH.key = function (name, args) { return (S.user ? S.user.username : '') + '|' + name + '|' + JSON.stringify(args || []); };
CH.read = function (name, args, render, opt) {
  opt = opt || {}; var k = CH.key(name, args), c = CH.cache[k], fromCache = false;
  if (!c) { try { var raw = sessionStorage.getItem('chc_' + k); if (raw) { c = CH.cache[k] = JSON.parse(raw); c.old = true; } } catch (e) { /* abaikan */ } }
  if (c && !opt.fresh) { render(c.d, true); fromCache = true; if (!c.old && Date.now() - c.t < (opt.ttl || 20000) && c.ver === CH.ver) return; }
  call(name, args || [], function (d) {
    var h = CH.hash(d), same = c && c.h === h;
    CH.cache[k] = { d: d, h: h, t: Date.now(), ver: CH.ver };
    try { sessionStorage.setItem('chc_' + k, JSON.stringify(CH.cache[k])); } catch (e) { /* kuota */ }
    if (!(fromCache && same)) render(d, false);
  }, function (m) { if (!fromCache) { if (opt.onErr) opt.onErr(m); else toast('Gagal memuat', m, 'err'); } });
};
CH.bust = function () { CH.ver++; CH.cache = {}; try { Object.keys(sessionStorage).forEach(function (k) { if (k.indexOf('chc_') === 0) sessionStorage.removeItem(k); }); } catch (e) { /* abaikan */ } };
/* Isi cache baca dengan data yang sudah didapat dari panggilan lain (tanpa panggilan server tambahan). */
CH.prime = function (name, args, data) {
  var k = CH.key(name, args); CH.cache[k] = { d: data, h: CH.hash(data), t: Date.now(), ver: CH.ver };
  try { sessionStorage.setItem('chc_' + k, JSON.stringify(CH.cache[k])); } catch (e) { /* kuota */ }
};
/* Terapkan data rujukan (petugas, poli, ruangan, dokter per poli) ke state. */
CH.applyRef = function (d) {
  S.petugas = d.petugas; S.poli = d.poli; S.ruangan = d.ruangan; S.jadwalHariIni = d.jadwalHariIni; S.dokterPoli = d.dokterPoli || {};
  if (d.pengumuman !== undefined) S.pengumuman = d.pengumuman; if (d.toleransi !== undefined) S.toleransi = d.toleransi; if (d.tanggal !== undefined) S.tanggal = d.tanggal;
  CH.refStale = false;
};
/* Beberapa bacaan dalam satu panggilan; hasil tiap aksi mengisi cache dan diserahkan ke cb(daftarData). */
CH.batch = function (calls, cb, fail) {
  call('chBatch', [calls], function (res) {
    var ok = true, datas = res.map(function (r, i) { if (!r || r.success === false) { ok = false; return null; } if (calls[i][0] !== 'chStafInit') CH.prime(calls[i][0], calls[i][1], r.data); return r.data; });
    if (!ok) { var bad = res.filter(function (r) { return !r || r.success === false; })[0]; if (fail) fail((bad && bad.message) || 'Gagal memuat'); else toast('Gagal memuat', (bad && bad.message) || '', 'err'); return; }
    cb(datas);
  }, fail);
};
CH.write = function (name, args, ok, fail, btn, label) {
  if (btn) setBusy(btn, true, label || 'Menyimpan…');
  if (/^(chImpor|chPoliGabung|chJadwalBersihkan)$/.test(name) || ((name === 'chSave' || name === 'chRemove') && /^(Petugas|Poli|Ruangan|JadwalDokter|LiburPengganti)$/.test(String((args || [])[0])))) CH.refStale = true;
  call(name, args || [], function (d, r) { if (btn) setBusy(btn, false); CH.bust(); if (ok) ok(d, r); },
    function (m) { if (btn) setBusy(btn, false); if (fail) fail(m); else toast('Gagal', m, 'err'); });
};

/* ---------- Komponen bersama ---------- */
CH.fmtTgl = function (iso) { if (!iso) return ''; var b = ['Jan', 'Feb', 'Mar', 'Apr', 'Mei', 'Jun', 'Jul', 'Agu', 'Sep', 'Okt', 'Nov', 'Des'], p = String(iso).substring(0, 10).split('-'); return p.length === 3 ? Number(p[2]) + ' ' + b[Number(p[1]) - 1] + ' ' + p[0] : iso; };
CH.hariTgl = function (iso) { var h = ['Minggu', 'Senin', 'Selasa', 'Rabu', 'Kamis', "Jum'at", 'Sabtu']; return iso ? h[new Date(iso + 'T12:00:00').getDay()] + ', ' + CH.fmtTgl(iso) : ''; };
CH.addDays = function (iso, n) { var d = new Date(iso + 'T12:00:00'); d.setDate(d.getDate() + n); return toISO(d); };
CH.monday = function (iso) { var d = new Date(iso + 'T12:00:00'), w = d.getDay(); return CH.addDays(iso, w === 0 ? -6 : 1 - w); };
CH.today = function () { return S.tanggal && S.mode === 'staf' ? S.tanggal : todayISO(); };
CH.opt = function (list, sel, empty) { return (empty ? '<option value="">' + esc(empty) + '</option>' : '') + list.map(function (x) { var v = x[0], l = x[1]; return '<option value="' + esc(v) + '"' + (String(v) === String(sel) ? ' selected' : '') + '>' + esc(l) + '</option>'; }).join(''); };
/** Dokter sesuai poli (dari jadwal dokter yang diimpor) → [[nama, nama]] */
/* Pemilih nama dengan kolom cari dan batas jumlah. boxId = elemen kosong; list = [[id, label]]; sel = id terpilih awal.
   Mengembalikan { get() }. */
CH.picker = function (boxId, list, sel, max) {
  var box = $(boxId), pilih = (sel || []).filter(function (x) { return list.some(function (l) { return l[0] === x; }); }).slice(0, max || 99), peta = {};
  list.forEach(function (l) { peta[l[0]] = l[1]; });
  box.innerHTML = '<div class="pk-chips row-flex" style="flex-wrap:wrap;gap:6px;margin-bottom:6px"></div><input class="input pk-q" placeholder="Cari nama…" autocomplete="off"><div class="pk-list" style="max-height:170px;overflow:auto;margin-top:6px;border:1px solid var(--line,#ddd);border-radius:8px"></div><div class="tiny muted mt-1 pk-info"></div>';
  var chips = box.querySelector('.pk-chips'), q = box.querySelector('.pk-q'), ls = box.querySelector('.pk-list'), inf = box.querySelector('.pk-info');
  function gambar() {
    chips.innerHTML = pilih.map(function (id) { return '<span class="badge b-green" style="gap:6px">' + esc(peta[id]) + ' <a href="#" data-x="' + esc(id) + '" style="text-decoration:none" aria-label="Hapus">×</a></span>'; }).join('') || '<span class="tiny muted">Belum ada yang dipilih.</span>';
    var k = q.value.trim().toLowerCase(), pe = list.filter(function (l) { return !k || String(l[1]).toLowerCase().indexOf(k) >= 0; });
    ls.innerHTML = pe.length ? pe.map(function (l) { var on = pilih.indexOf(l[0]) >= 0, pen = !on && max && pilih.length >= max; return '<button type="button" class="pk-it" data-id="' + esc(l[0]) + '" style="display:flex;width:100%;justify-content:space-between;padding:8px 10px;border:0;border-bottom:1px solid var(--line,#eee);background:' + (on ? 'rgba(0,160,90,.12)' : 'transparent') + ';opacity:' + (pen ? .45 : 1) + ';text-align:left;cursor:pointer"><span>' + esc(l[1]) + '</span><b>' + (on ? '✓' : '') + '</b></button>'; }).join('') : '<div class="tiny muted" style="padding:8px">Tidak ada nama yang cocok.</div>';
    inf.textContent = max ? 'Dipilih ' + pilih.length + ' dari maksimal ' + max + '.' : 'Dipilih ' + pilih.length + '.';
    [].forEach.call(chips.querySelectorAll('[data-x]'), function (a) { a.onclick = function (e) { e.preventDefault(); pilih.splice(pilih.indexOf(a.getAttribute('data-x')), 1); gambar(); }; });
    [].forEach.call(ls.querySelectorAll('.pk-it'), function (b) { b.onclick = function () { var id = b.getAttribute('data-id'), i = pilih.indexOf(id); if (i >= 0) pilih.splice(i, 1); else { if (max && pilih.length >= max) { toast('Maksimal ' + max + ' orang', 'Hapus salah satu dulu.', 'warn'); return; } pilih.push(id); } gambar(); }; });
  }
  q.oninput = gambar; gambar();
  return { get: function () { return pilih.slice(); }, count: function () { return pilih.length; } };
};
CH.dokterDiPoli = function (idPoli) { return ((S.dokterPoli || {})[idPoli] || []).map(function (d) { return [d.nama, d.nama]; }); };
CH.petugasOpt = function (sel, empty) { return CH.opt((S.petugas || []).map(function (p) { return [p.id, p.nama]; }), sel, empty); };
CH.badge = function (t, c) { return '<span class="badge ' + (c || 'b-blue') + '">' + esc(t) + '</span>'; };
CH.empty = function (t) { return '<div class="empty small muted" style="padding:18px;text-align:center">' + esc(t) + '</div>'; };
CH.skel = function () { return '<div class="empty"><span class="spin sm"></span> Memuat…</div>'; };
CH.table = function (cols, rows, o) {
  o = o || {};
  if (!rows.length) return CH.empty(o.empty || 'Belum ada data.');
  return '<div class="tbl-wrap"><table><thead><tr>' + cols.map(function (c) { return '<th' + (c.r ? ' style="text-align:right"' : '') + '>' + esc(c.h) + '</th>'; }).join('') + '</tr></thead><tbody>' +
    rows.map(function (r, i) { return '<tr>' + cols.map(function (c) { var v = c.f ? c.f(r, i) : esc(r[c.k]); return '<td' + (c.r ? ' style="text-align:right"' : '') + '>' + (v === undefined || v === null ? '' : v) + '</td>'; }).join('') + '</tr>'; }).join('') + '</tbody></table></div>';
};
CH.kpi = function (label, val, sub, tone) { return '<div class="card flat" style="text-align:center;padding:12px"><div style="font:700 24px \'Plus Jakarta Sans\',sans-serif;' + (tone ? 'color:var(--' + tone + ')' : '') + '">' + esc(val) + '</div><div class="small muted">' + esc(label) + '</div>' + (sub ? '<div class="tiny muted">' + esc(sub) + '</div>' : '') + '</div>'; };

/* Modal formulir serbaguna. fields: {k,label,type,opts,req,hint,ph,max,min,step,w} */
CH.form = function (title, fields, vals, onSave, o) {
  o = o || {}; vals = vals || {};
  var m = $('chFormModal');
  if (!m) { m = document.createElement('div'); m.className = 'modal top'; m.id = 'chFormModal'; document.body.appendChild(m); }
  var body = fields.map(function (f) {
    var v = vals[f.k] === undefined || vals[f.k] === null ? (f.def === undefined ? '' : f.def) : vals[f.k], id = 'chf_' + f.k, inp;
    if (f.type === 'select') inp = '<select class="input" id="' + id + '">' + CH.opt(f.opts, v, f.empty) + '</select>';
    else if (f.type === 'textarea') inp = '<textarea class="input" id="' + id + '" rows="' + (f.rows || 3) + '" placeholder="' + esc(f.ph || '') + '">' + esc(v) + '</textarea>';
    else if (f.type === 'multi') { var sel = String(v).split(','); inp = '<div id="' + id + '" class="row-flex" style="flex-wrap:wrap;gap:6px 14px">' + f.opts.map(function (x) { return '<label class="check"><input type="checkbox" value="' + esc(x[0]) + '"' + (sel.indexOf(String(x[0])) >= 0 ? ' checked' : '') + '> ' + esc(x[1]) + '</label>'; }).join('') + '</div>'; }
    else if (f.type === 'file') inp = '<input class="input" type="file" id="' + id + '" accept="' + esc(f.accept || '') + '">';
    else if (f.type === 'checkbox') inp = '<label class="check"><input type="checkbox" id="' + id + '"' + (String(v) === '1' || v === true ? ' checked' : '') + '> ' + esc(f.hint || 'Ya') + '</label>';
    else inp = '<input class="input" id="' + id + '" type="' + (f.type || 'text') + '" value="' + esc(v) + '" placeholder="' + esc(f.ph || '') + '"' + (f.max !== undefined ? ' max="' + f.max + '"' : '') + (f.min !== undefined ? ' min="' + f.min + '"' : '') + (f.step ? ' step="' + f.step + '"' : '') + (f.type === 'number' ? ' inputmode="decimal"' : '') + (f.pw ? ' autocomplete="new-password"' : '') + '>';
    return '<div class="field mb-2"' + (f.w ? ' style="grid-column:span ' + f.w + '"' : '') + '><label>' + esc(f.label) + (f.req ? ' <span style="color:var(--danger)">*</span>' : '') + '</label>' + inp + (f.hint && f.type !== 'checkbox' ? '<div class="tiny muted mt-1">' + esc(f.hint) + '</div>' : '') + '</div>';
  }).join('');
  m.innerHTML = '<div class="modal-box' + (o.wide ? ' wide' : '') + '"><div class="modal-head"><h5>' + esc(title) + '</h5><button class="btn sm icon" type="button" id="chFormX">' + ic('x', 14) + '</button></div><div class="modal-body"><div class="grid ' + (o.cols === 1 ? '' : 'cols-2') + '">' + body + '</div><div id="chFormErr" class="alert err hidden mt-2"></div></div>' +
    '<div class="modal-foot"><button class="btn" type="button" id="chFormNo">Batal</button>' + (o.extra || '') + '<button class="btn primary" type="button" id="chFormOk">' + esc(o.okLabel || 'Simpan') + '</button></div></div>';
  m.classList.add('open');
  var close = function () { m.classList.remove('open'); };
  $('chFormX').onclick = close; $('chFormNo').onclick = close;
  $('chFormOk').onclick = function () {
    var out = {};
    for (var i = 0; i < fields.length; i++) {
      var f = fields[i], el = $('chf_' + f.k), v = f.type === 'file' ? ((el.files && el.files[0]) || '') : f.type === 'checkbox' ? (el.checked ? '1' : '') : (f.type === 'multi' ? [].filter.call(el.querySelectorAll('input'), function (c) { return c.checked; }).map(function (c) { return c.value; }).join(',') : el.value.trim());
      if (f.req && v === '') { $('chFormErr').textContent = f.label + ' wajib diisi.'; $('chFormErr').classList.remove('hidden'); el.focus(); return; }
      out[f.k] = v;
    }
    onSave(out, function (errMsg) { if (errMsg) { $('chFormErr').textContent = errMsg; $('chFormErr').classList.remove('hidden'); } else close(); }, $('chFormOk'));
  };
  setTimeout(function () { var f = m.querySelector('input,select,textarea'); if (f) f.focus(); }, 30);
  return m;
};
CH.pageHead = function (title, sub, actions) { return '<div class="row-flex between mb-3" style="flex-wrap:wrap;gap:8px"><div><h5>' + esc(title) + '</h5>' + (sub ? '<div class="small muted">' + sub + '</div>' : '') + '</div><div class="row-flex" style="gap:8px;flex-wrap:wrap">' + (actions || '') + '</div></div>'; };
CH.download = function (name, mime, content) { var b = new Blob([content], { type: mime }), a = document.createElement('a'); a.href = URL.createObjectURL(b); a.download = name; document.body.appendChild(a); a.click(); setTimeout(function () { URL.revokeObjectURL(a.href); a.remove(); }, 500); };
CH.csv = function (head, rows) { var q = function (v) { v = v === undefined || v === null ? '' : String(v); return /[",\n;]/.test(v) ? '"' + v.replace(/"/g, '""') + '"' : v; }; return '\ufeff' + [head].concat(rows).map(function (r) { return r.map(q).join(','); }).join('\r\n'); };
CH.lib = function (key, urls) {
  CH._lib = CH._lib || {};
  if (CH._lib[key]) return CH._lib[key];
  return (CH._lib[key] = new Promise(function (ok, no) {
    var i = 0, next = function () { if (i >= urls.length) { no(new Error('Pustaka ' + key + ' gagal dimuat (periksa koneksi internet).')); return; } var s = document.createElement('script'); s.src = urls[i++]; s.onload = ok; s.onerror = function () { s.remove(); next(); }; document.head.appendChild(s); };
    next();
  }));
};
CH.xlsxLib = function () { return window.XLSX ? Promise.resolve() : CH.lib('xlsx', ['https://cdnjs.cloudflare.com/ajax/libs/xlsx/0.18.5/xlsx.full.min.js', 'https://cdn.jsdelivr.net/npm/xlsx@0.18.5/dist/xlsx.full.min.js']); };
CH.xlsx = function (name, sheets) {
  CH.xlsxLib().then(function () { var wb = XLSX.utils.book_new(); sheets.forEach(function (s) { XLSX.utils.book_append_sheet(wb, XLSX.utils.aoa_to_sheet([s.head].concat(s.rows)), s.name.substring(0, 31)); }); XLSX.writeFile(wb, name); }, function (e) { toast('Excel gagal dibuat', e.message, 'err'); });
};
/* Cetak ke PDF lewat dialog cetak peramban (tanpa pustaka): kop + tabel + kolom tanda tangan */
CH.printPdf = function (judul, sub, html, ttd, opt) {
  var w = window.open('', '_blank'); if (!w) { toast('Pop-up diblokir', 'Izinkan pop-up untuk mencetak.', 'warn'); return; }
  var kop = (S.config && S.config.appName ? 'Poliklinik Rawat Jalan — RSI Sakinah Mojokerto' : '');
  w.document.write('<!doctype html><html><head><meta charset="utf-8"><title>' + esc(judul) + '</title><style>body{font:12px Arial,sans-serif;margin:24px;color:#111}h2{margin:0}h3{margin:4px 0 12px;font-weight:600}.kop{border-bottom:2px solid #1D4ED8;padding-bottom:8px;margin-bottom:12px}table{border-collapse:collapse;width:100%;margin-bottom:12px}th,td{border:1px solid #999;padding:4px 6px;text-align:left}th{background:#E8EEFC}td.r,th.r{text-align:right}.ttd{display:flex;justify-content:space-around;margin-top:36px;text-align:center}.ttd div{width:30%}.ttd .sp{height:64px}@media print{.noprint{display:none}}' + (opt && opt.css ? opt.css : '') + '</style></head><body><div class="kop"><h2>RSI Sakinah Mojokerto</h2><div>' + esc(kop) + '</div></div><h3>' + esc(judul) + '<div style="font-weight:400;font-size:11px">' + esc(sub || '') + '</div></h3>' + html +
    '<div class="ttd">' + (ttd || ['Dibuat oleh', 'Mengetahui', 'Disetujui']).map(function (t) { return '<div>' + esc(t) + '<div class="sp"></div>( ........................ )</div>'; }).join('') + '</div><p class="noprint"><button onclick="window.print()">Cetak / Simpan PDF</button></p></body></html>');
  w.document.close(); setTimeout(function () { try { w.focus(); w.print(); } catch (e) { /* abaikan */ } }, 400);
};
CH.printTable = function (cols, rows) { return '<table><thead><tr>' + cols.map(function (c) { return '<th' + (c.r ? ' class="r"' : '') + '>' + esc(c.h) + '</th>'; }).join('') + '</tr></thead><tbody>' + rows.map(function (r) { return '<tr>' + cols.map(function (c) { return '<td' + (c.r ? ' class="r"' : '') + '>' + esc(c.p ? c.p(r) : r[c.k]) + '</td>'; }).join('') + '</tr>'; }).join('') + '</tbody></table>'; };

/* Grafik batang/garis SVG ringan (tanpa pustaka) */
CH.bars = function (items, o) {
  o = o || {}; if (!items.length) return CH.empty('Belum ada data untuk grafik.');
  var W = 560, H = 140, pad = 24, mx = Math.max.apply(null, items.map(function (x) { return x.v; }).concat([1])), bw = Math.max(4, Math.min(34, (W - pad * 2) / items.length - 4));
  var s = '<svg viewBox="0 0 ' + W + ' ' + (H + 30) + '" style="width:100%;max-height:200px" role="img" aria-label="' + esc(o.label || 'grafik') + '">';
  items.forEach(function (x, i) {
    var step = (W - pad * 2) / items.length, cx = pad + step * i + step / 2, h = Math.round(x.v / mx * H);
    s += '<rect x="' + (cx - bw / 2) + '" y="' + (H - h + 6) + '" width="' + bw + '" height="' + h + '" rx="2" fill="var(--primary)"><title>' + esc(x.l + ': ' + x.v) + '</title></rect>';
    if (items.length <= 16 || i % Math.ceil(items.length / 16) === 0) s += '<text x="' + cx + '" y="' + (H + 22) + '" font-size="10" text-anchor="middle" fill="currentColor" opacity=".7">' + esc(x.l) + '</text>';
  });
  return s + '</svg>';
};

/* Pesan aman bila pustaka SDR (qr/pdf) belum dimuat untuk surat cuti */
window.__mods.chief_core = true;
