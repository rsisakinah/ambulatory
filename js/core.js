/* AMBULATORY DEPT (v3) — MODUL 1/3: INTI (tanpa library eksternal) */
var MODUL = ['USG Kandungan', 'Panoramic', 'Jadwal Rehab'];
var MODUL_BADGE = { 'USG Kandungan': 'b-green', 'Panoramic': 'b-teal', 'Jadwal Rehab': 'b-gold', 'Ijin Cuti Dokter': 'b-blue', 'Ijin Perubahan Jadwal': 'b-purple' };
var JENIS = ['USG Kandungan', 'Panoramic', 'Jadwal Rehab', 'Ijin Cuti Dokter', 'Ijin Perubahan Jadwal'];
var COLORS = ['#15803D', '#0D9488', '#D97706', '#2563EB', '#7C3AED'];
var S = { token: null, user: null, config: {}, doctors: [], templates: {}, dash: null, rendered: {}, section: 'portal', pdfUrl: null, presetQuery: '', presetFilter: '', initError: '' };
var ADMIN_ONLY = ['dokter', 'template', 'pengguna', 'rapat', 'pengumuman'];

var ICONS = {
  grid: '<rect x="3" y="3" width="7" height="7"/><rect x="14" y="3" width="7" height="7"/><rect x="14" y="14" width="7" height="7"/><rect x="3" y="14" width="7" height="7"/>',
  user: '<path d="M20 21v-2a4 4 0 0 0-4-4H8a4 4 0 0 0-4 4v2"/><circle cx="12" cy="7" r="4"/>',
  smile: '<circle cx="12" cy="12" r="10"/><path d="M8 14s1.5 2 4 2 4-2 4-2"/><line x1="9" y1="9" x2="9.01" y2="9"/><line x1="15" y1="9" x2="15.01" y2="9"/>',
  clipboard: '<path d="M16 4h2a2 2 0 0 1 2 2v14a2 2 0 0 1-2 2H6a2 2 0 0 1-2-2V6a2 2 0 0 1 2-2h2"/><rect x="8" y="2" width="8" height="4" rx="1"/>',
  clock: '<circle cx="12" cy="12" r="10"/><polyline points="12 6 12 12 16 14"/>',
  pie: '<path d="M21.21 15.89A10 10 0 1 1 8 2.83"/><path d="M22 12A10 10 0 0 0 12 2v10z"/>',
  users: '<path d="M17 21v-2a4 4 0 0 0-4-4H5a4 4 0 0 0-4 4v2"/><circle cx="9" cy="7" r="4"/><path d="M23 21v-2a4 4 0 0 0-3-3.87"/><path d="M16 3.13a4 4 0 0 1 0 7.75"/>',
  file: '<path d="M14 2H6a2 2 0 0 0-2 2v16a2 2 0 0 0 2 2h12a2 2 0 0 0 2-2V8z"/><polyline points="14 2 14 8 20 8"/>',
  plus: '<line x1="12" y1="5" x2="12" y2="19"/><line x1="5" y1="12" x2="19" y2="12"/>',
  search: '<circle cx="11" cy="11" r="8"/><line x1="21" y1="21" x2="16.65" y2="16.65"/>',
  download: '<path d="M21 15v4a2 2 0 0 1-2 2H5a2 2 0 0 1-2-2v-4"/><polyline points="7 10 12 15 17 10"/><line x1="12" y1="15" x2="12" y2="3"/>',
  eye: '<path d="M1 12s4-8 11-8 11 8 11 8-4 8-11 8-11-8-11-8z"/><circle cx="12" cy="12" r="3"/>',
  trash: '<polyline points="3 6 5 6 21 6"/><path d="M19 6l-1 14a2 2 0 0 1-2 2H8a2 2 0 0 1-2-2L5 6"/><path d="M10 11v6"/><path d="M14 11v6"/><path d="M9 6V4a1 1 0 0 1 1-1h4a1 1 0 0 1 1 1v2"/>',
  edit: '<path d="M12 20h9"/><path d="M16.5 3.5a2.121 2.121 0 0 1 3 3L7 19l-4 1 1-4L16.5 3.5z"/>',
  upload: '<path d="M21 15v4a2 2 0 0 1-2 2H5a2 2 0 0 1-2-2v-4"/><polyline points="17 8 12 3 7 8"/><line x1="12" y1="3" x2="12" y2="15"/>',
  check: '<polyline points="20 6 9 17 4 12"/>',
  x: '<line x1="18" y1="6" x2="6" y2="18"/><line x1="6" y1="6" x2="18" y2="18"/>',
  menu: '<line x1="3" y1="12" x2="21" y2="12"/><line x1="3" y1="6" x2="21" y2="6"/><line x1="3" y1="18" x2="21" y2="18"/>',
  alert: '<circle cx="12" cy="12" r="10"/><line x1="12" y1="8" x2="12" y2="12"/><line x1="12" y1="16" x2="12.01" y2="16"/>',
  hospital: '<rect x="3" y="3" width="18" height="18" rx="3"/><line x1="12" y1="8" x2="12" y2="16"/><line x1="8" y1="12" x2="16" y2="12"/>',
  id: '<rect x="2" y="5" width="20" height="14" rx="2"/><circle cx="8" cy="12" r="2"/><line x1="13" y1="10" x2="18" y2="10"/><line x1="13" y1="14" x2="18" y2="14"/>',
  shield: '<path d="M12 22s8-4 8-10V5l-8-3-8 3v7c0 6 8 10 8 10z"/><polyline points="9 12 11 14 15 10"/>',
  table: '<rect x="3" y="3" width="18" height="18" rx="2"/><line x1="3" y1="9" x2="21" y2="9"/><line x1="3" y1="15" x2="21" y2="15"/><line x1="9" y1="3" x2="9" y2="21"/>',
  refresh: '<polyline points="23 4 23 10 17 10"/><path d="M20.49 15a9 9 0 1 1-2.12-9.36L23 10"/>',
  logout: '<path d="M9 21H5a2 2 0 0 1-2-2V5a2 2 0 0 1 2-2h4"/><polyline points="16 17 21 12 16 7"/><line x1="21" y1="12" x2="9" y2="12"/>',
  lock: '<rect x="3" y="11" width="18" height="11" rx="2"/><path d="M7 11V7a5 5 0 0 1 10 0v4"/>',
  calendar: '<rect x="3" y="4" width="18" height="18" rx="2"/><line x1="16" y1="2" x2="16" y2="6"/><line x1="8" y1="2" x2="8" y2="6"/><line x1="3" y1="10" x2="21" y2="10"/>',
  copy: '<rect x="9" y="9" width="13" height="13" rx="2"/><path d="M5 15H4a2 2 0 0 1-2-2V4a2 2 0 0 1 2-2h9a2 2 0 0 1 2 2v1"/>',
  send: '<line x1="22" y1="2" x2="11" y2="13"/><polygon points="22 2 15 22 11 13 2 9 22 2"/>',
  briefcase: '<rect x="2" y="7" width="20" height="14" rx="2"/><path d="M16 21V5a2 2 0 0 0-2-2h-4a2 2 0 0 0-2 2v16"/>',
  monitor: '<rect x="2" y="3" width="20" height="14" rx="2"/><line x1="8" y1="21" x2="16" y2="21"/><line x1="12" y1="17" x2="12" y2="21"/>',
  image: '<rect x="3" y="3" width="18" height="18" rx="2"/><circle cx="8.5" cy="8.5" r="1.5"/><polyline points="21 15 16 10 5 21"/>',
  repeat: '<polyline points="17 1 21 5 17 9"/><path d="M3 11V9a4 4 0 0 1 4-4h14"/><polyline points="7 23 3 19 7 15"/><path d="M21 13v2a4 4 0 0 1-4 4H3"/>'
};
function ic(name, size) {
  var s = size || 18;
  return '<svg class="ic" width="' + s + '" height="' + s + '" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round">' + (ICONS[name] || '') + '</svg>';
}

var NAV = {
  portal: ['grid', 'Portal Utama'], usg: ['user', 'USG Kandungan'], panoramic: ['smile', 'Panoramic'],
  rehab: ['clipboard', 'Jadwal Rehab'], riwayat: ['clock', 'Riwayat Dokumen'], statistik: ['pie', 'Statistik'],
  dokter: ['users', 'Dokter & TTD'], template: ['file', 'Template Dokumen'], pengguna: ['shield', 'Kelola Pengguna'],
  rapat: ['calendar', 'Rapat & Absensi'],
  cuti: ['briefcase', 'Ijin Cuti Dokter'], jadwal: ['repeat', 'Ijin Perubahan Jadwal'], foto: ['image', 'Foto ke PDF'], sdr: ['shield', 'Surat Istirahat (SDR)'], pengumuman: ['monitor', 'Pengumuman TV']
};

/* ---------- Utilitas ---------- */
function $(id) { return document.getElementById(id); }
function esc(s) {
  return (s === undefined || s === null) ? '' : String(s).replace(/[&<>"']/g, function (c) {
    return { '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;', "'": '&#39;' }[c];
  });
}
function pad2(n) { return (n < 10 ? '0' : '') + n; }
function toISO(d) { return d.getFullYear() + '-' + pad2(d.getMonth() + 1) + '-' + pad2(d.getDate()); }
function todayISO() { return toISO(new Date()); }
function isoToDMY(iso) { if (!iso) return ''; var p = String(iso).split('-'); return p.length === 3 ? p[2] + '/' + p[1] + '/' + p[0] : iso; }
function dmyToISO(dmy) { var p = String(dmy || '').split('/'); return p.length === 3 ? p[2] + '-' + p[1] + '-' + p[0] : ''; }
function fmtTime(iso) {
  try { return new Date(iso).toLocaleString('id-ID', { day: '2-digit', month: 'short', year: 'numeric', hour: '2-digit', minute: '2-digit' }); }
  catch (e) { return String(iso || ''); }
}
function formData(form) {
  var o = {};
  for (var i = 0; i < form.elements.length; i++) {
    var el = form.elements[i];
    if (el.name && el.type !== 'file' && el.type !== 'checkbox' && el.type !== 'button') o[el.name] = String(el.value).trim();
  }
  return o;
}
function setBusy(btn, busy, label) {
  if (!btn) return;
  if (busy) { btn.setAttribute('data-html', btn.innerHTML); btn.innerHTML = '<span class="spin sm"></span> ' + (label || 'Memproses…'); btn.disabled = true; }
  else { if (btn.hasAttribute('data-html')) btn.innerHTML = btn.getAttribute('data-html'); btn.disabled = false; }
}

/* ---------- Toast & modal ---------- */
function toast(title, msg, type) {
  var t = document.createElement('div');
  t.className = 'toast' + (type ? ' ' + type : '');
  t.innerHTML = '<b>' + esc(title) + '</b>' + (msg ? esc(msg) : '');
  var box = $('toasts'); box.appendChild(t);
  while (box.children.length > 4) box.removeChild(box.firstChild);
  setTimeout(function () { if (t.parentNode) t.parentNode.removeChild(t); }, type === 'err' ? 9000 : 4500);
}
function openModal(id) { $(id).classList.add('open'); }
function closeModal(id) {
  $(id).classList.remove('open');
  if (id === 'pdfModal') $('pdfFrame').removeAttribute('src');
}
function confirmBox(text, onOk) {
  $('confirmText').textContent = text;
  $('confirmOk').onclick = function () { closeModal('confirmModal'); onOk(); };
  openModal('confirmModal');
}

/* ---------- Panggilan server ----------
   Semua data & aksi (kecuali login) lewat satu pintu api(token, nama, args) di server,
   yang memeriksa sesi dan peran di sisi server — bukan hanya disembunyikan di tampilan. */
function call(name, args, onOk, onFail) {
  var fail = function (m) { if (onFail) onFail(m); else toast('Terjadi kesalahan', m, 'err'); };
  if (!window.google || !google.script || !google.script.run) { fail('Halaman harus dibuka dari URL Web App Apps Script.'); return; }
  var runner = google.script.run
    .withSuccessHandler(function (res) {
      if (res && res.code === 'AUTH') { forceLogout(res.message || 'Sesi berakhir, silakan masuk kembali.'); return; }
      if (res && res.success === false) fail(res.message || 'Gagal');
      else if (onOk) onOk(res ? res.data : null, res);
    })
    .withFailureHandler(function (err) { fail(err && err.message ? err.message : String(err)); });
  runner.api(S.token, name, args || []);
}

/* ---------- Viewer PDF ---------- */
function showPdf(p, warns) {
  try {
    if (S.pdfUrl) URL.revokeObjectURL(S.pdfUrl);
    var bin = atob(p.base64), n = bin.length, arr = new Uint8Array(n);
    for (var i = 0; i < n; i++) arr[i] = bin.charCodeAt(i);
    S.pdfUrl = URL.createObjectURL(new Blob([arr], { type: 'application/pdf' }));
  } catch (e) { toast('PDF tidak dapat ditampilkan', e.message, 'err'); return; }
  $('pdfTitle').textContent = p.name;
  $('pdfOpen').href = S.pdfUrl;
  $('pdfDownload').href = S.pdfUrl;
  $('pdfDownload').setAttribute('download', p.name);
  $('pdfFrame').src = S.pdfUrl;
  $('pdfWarn').innerHTML = (warns && warns.length)
    ? '<div class="alert warn mb-3">' + ic('alert') + '<div>' + warns.map(esc).join('<br>') + '</div></div>' : '';
  openModal('pdfModal');
}
function viewPdf(fileId) {
  if (!fileId) { toast('Tidak ada file', 'Dokumen ini tidak memiliki PDF tersimpan.', 'warn'); return; }
  toast('Memuat PDF…', '');
  call('getPdfData', [fileId], function (d) { showPdf(d); });
}

/* ---------- Tema & sidebar ---------- */
function setTheme(t) {
  document.documentElement.setAttribute('data-theme', t);
  $('themeBtn').textContent = t === 'dark' ? 'Mode terang' : 'Mode gelap';
  try { localStorage.setItem('ags_theme', t); } catch (e) { /* diabaikan */ }
}
function closeSidebar() { $('sidebar').classList.remove('open'); $('scrim').classList.remove('show'); }

function buildChrome() {
  $('brandIcon').innerHTML = ic('hospital', 22);
  $('loginIcon').innerHTML = ic('hospital', 22);
  $('menuBtn').innerHTML = ic('menu');
  $('searchIcon').innerHTML = ic('search', 16);
  $('pdfClose').innerHTML = ic('x', 14);
  $('fotoClose').innerHTML = ic('x', 14);
  $('feClose').innerHTML = ic('x', 14);
  $('pwCloseBtn').innerHTML = ic('x', 14);
  $('logoutBtn').innerHTML = ic('logout', 15);
  $('topNew').innerHTML = ic('plus', 16) + ' Buat Dokumen';
  var links = document.querySelectorAll('#nav a[data-go]');
  for (var i = 0; i < links.length; i++) {
    var k = links[i].getAttribute('data-go');
    links[i].innerHTML = ic(NAV[k][0]) + '<span>' + NAV[k][1] + '</span>';
  }
  $('menuBtn').addEventListener('click', function () { $('sidebar').classList.toggle('open'); $('scrim').classList.toggle('show'); });
  $('scrim').addEventListener('click', closeSidebar);
  $('themeBtn').addEventListener('click', function () { setTheme(document.documentElement.getAttribute('data-theme') === 'dark' ? 'light' : 'dark'); });
  $('topNew').addEventListener('click', function () { go('portal'); });
  $('loginBtn').addEventListener('click', doLogin);
  $('loginPass').addEventListener('keydown', function (e) { if (e.key === 'Enter') doLogin(); });
  $('loginUser').addEventListener('keydown', function (e) { if (e.key === 'Enter') $('loginPass').focus(); });
  $('logoutBtn').addEventListener('click', function () { confirmBox('Keluar dari aplikasi?', doLogout); });
  $('accountBtn').addEventListener('click', function () { openChangePassword(false); });
  $('pwSaveBtn').addEventListener('click', savePassword);
  $('editDocSave').addEventListener('click', function () { if (typeof saveEditDoc === 'function') saveEditDoc(); });
  document.addEventListener('click', function (e) {
    var g = e.target.closest ? e.target.closest('[data-go]') : null;
    if (g) { e.preventDefault(); go(g.getAttribute('data-go')); return; }
    var c = e.target.closest ? e.target.closest('[data-close]') : null;
    if (c) { closeModal(c.getAttribute('data-close')); return; }
    if (e.target.classList && e.target.classList.contains('modal') && !(e.target.id === 'pwModal' && S.pwForced)) closeModal(e.target.id);
  });
  var timer;
  $('globalSearch').addEventListener('input', function () {
    var v = this.value.trim();
    clearTimeout(timer);
    if (v.length < 2) return;
    timer = setTimeout(function () { S.presetQuery = v; S.presetFilter = 'Semua'; go('riwayat'); }, 450);
  });
}

function isAdmin() { return !!(S.user && S.user.role === 'admin'); }

function applyRoleUI() {
  var adm = isAdmin();
  var els = document.querySelectorAll('[data-role="admin"]');
  for (var i = 0; i < els.length; i++) els[i].style.display = adm ? '' : 'none';
  $('sideUserName').textContent = S.user ? S.user.nama : '';
  $('sideUserRole').textContent = adm ? 'Admin' : 'Petugas';
}

function go(id) {
  if (!NAV[id]) id = 'portal';
  if (ADMIN_ONLY.indexOf(id) >= 0 && !isAdmin()) { toast('Akses ditolak', 'Menu ini khusus admin.', 'warn'); id = 'portal'; }
  S.section = id;
  Object.keys(NAV).forEach(function (s) { $('section-' + s).classList.toggle('hidden', s !== id); });
  var links = document.querySelectorAll('#nav a');
  for (var i = 0; i < links.length; i++) links[i].classList.toggle('active', links[i].getAttribute('data-go') === id);
  $('pageTitle').textContent = NAV[id][1];
  closeSidebar();
  var f = window['render_' + id];
  if (typeof f === 'function') f();
  window.scrollTo(0, 0);
}
function goHistory(jenis) { S.presetFilter = jenis; S.presetQuery = ''; go('riwayat'); }

/* ---------- Komponen bersama ---------- */
function donut(values, centerLabel) {
  var total = 0; values.forEach(function (v) { total += v; });
  var r = 54, c = 2 * Math.PI * r, off = 0, segs = '';
  if (!total) segs = '<circle cx="70" cy="70" r="54" fill="none" stroke="var(--line)" stroke-width="18"/>';
  else values.forEach(function (v, i) {
    if (!v) return;
    var len = c * v / total;
    segs += '<circle cx="70" cy="70" r="54" fill="none" stroke="' + COLORS[i] + '" stroke-width="18" stroke-dasharray="' + len.toFixed(2) + ' ' + (c - len).toFixed(2) + '" stroke-dashoffset="' + (-off).toFixed(2) + '" transform="rotate(-90 70 70)"/>';
    off += len;
  });
  return '<svg viewBox="0 0 140 140" class="donut" role="img" aria-label="Diagram donat">' + segs +
    '<text x="70" y="68" text-anchor="middle" class="d-num">' + total + '</text>' +
    '<text x="70" y="85" text-anchor="middle" class="d-sub">' + esc(centerLabel || 'dokumen') + '</text></svg>';
}
function legendHtml(labels, values) {
  var total = 0; values.forEach(function (v) { total += v; });
  return labels.map(function (l, i) {
    var pct = total ? Math.round(values[i] * 100 / total) : 0;
    return '<div class="legend"><span><span class="dot" style="background:' + COLORS[i] + '"></span>' + esc(l) + '</span><span><b>' + values[i] + '</b> <span class="muted">(' + pct + '%)</span></span></div>';
  }).join('');
}
function docsTable(rows, showActions) {
  if (!rows || !rows.length) return '<div class="empty">Belum ada dokumen.</div>';
  var adm = isAdmin();
  return '<div class="tbl-wrap"><table><thead><tr><th>Waktu dibuat</th><th>No. RM</th><th>Nama pasien / dokter</th><th>Jenis</th><th>Dokter</th><th></th></tr></thead><tbody>' +
    rows.map(function (r) {
      var actions = '<button class="btn sm" type="button" onclick="viewPdf(\'' + esc(r.PdfFileId) + '\')">' + ic('eye', 14) + ' Buka</button>';
      if (showActions) {
        actions += ' <button class="btn sm" type="button" onclick="openEditDoc(\'' + esc(r.Jenis) + '\',\'' + esc(r.ID) + '\')" title="Edit dokumen">' + ic('edit', 14) + '</button>';
        if (adm) actions += ' <button class="btn sm icon danger" type="button" onclick="confirmDeleteDoc(\'' + esc(r.Jenis) + '\',\'' + esc(r.ID) + '\',\'' + esc(r.Nama) + '\')" title="Hapus dokumen">' + ic('trash', 14) + '</button>';
      }
      return '<tr><td>' + esc(fmtTime(r.Timestamp)) + '</td><td>' + (esc(r.NoRM) || '-') + '</td><td>' + esc(r.Nama) + '</td>' +
        '<td><span class="badge ' + (MODUL_BADGE[r.Jenis] || 'b-green') + '">' + esc(r.Jenis) + '</span></td><td>' + esc(r.NamaDokter) + '</td>' +
        '<td style="text-align:right;white-space:nowrap">' + actions + '</td></tr>';
    }).join('') + '</tbody></table></div>';
}
function refreshDash() {
  call('getDashboardData', [], function (d) { S.dash = d; if (S.section === 'portal') render_portal(); }, function () { /* diam */ });
}

/* ---------- Portal Utama ---------- */
function render_portal() {
  var d = S.dash || { total: 0, usg: 0, panoramic: 0, rehab: 0, cuti: 0, jadwal: 0, today: 0, recent: [] };
  var h = '';
  if (S.initError) h += '<div class="alert err mb-3">' + ic('alert') + '<div><b>Data belum dapat dimuat.</b><br>' + esc(S.initError) + '</div></div>';
  var names = { Usg: 'USG Kandungan', Panoramic: 'Panoramic', Rehab: 'Jadwal Rehab', Cuti: 'Ijin Cuti Dokter', JadwalPraktek: 'Ijin Perubahan Jadwal' };
  var miss = Object.keys(names).filter(function (k) { return !(S.templates[k] && S.templates[k].active); });
  if (miss.length) h += '<div class="alert warn mb-3">' + ic('alert') + '<div class="grow">Template belum diatur untuk: <b>' + miss.map(function (k) { return names[k]; }).join(', ') + '</b>. Dokumen tidak dapat dibuat sebelum template diatur.</div><button class="btn sm" type="button" data-go="template">Atur template</button></div>';
  if (!S.doctors.length) h += '<div class="alert warn mb-3">' + ic('alert') + '<div class="grow">Belum ada dokter terdaftar. Tambahkan dokter beserta tanda tangannya.</div><button class="btn sm" type="button" data-go="dokter">Tambah dokter</button></div>';

  h += '<div class="card hero mb-3"><div class="row-flex between"><div class="grow"><span class="badge b-green">' + ic('shield', 12) + ' Auto-generate sesuai template resmi</span>' +
    '<h2>Aplikasi Otomatisasi Dokumen Medis</h2><p class="muted" style="max-width:640px">Isi formulir, pilih dokter, dan PDF sesuai template RSI Sakinah dibuat otomatis lengkap dengan tanda tangan digital dokter.</p></div>' +
    '<div class="row-flex"><div class="card flat" style="text-align:center;min-width:110px"><div class="num" style="font:700 28px \'Plus Jakarta Sans\',sans-serif">' + d.today + '</div><div class="small muted">dibuat hari ini</div></div>' +
    '<div class="card flat" style="text-align:center;min-width:110px"><div class="num" style="font:700 28px \'Plus Jakarta Sans\',sans-serif">' + d.total + '</div><div class="small muted">total arsip</div></div></div></div></div>';

  var mods = [
    { k: 'usg', ic: 'user', t: 'Hasil Bacaan USG Kandungan', p: 'Poli Obgyn', txt: 'Bacaan USG kandungan: DJJ, biometri janin, plasenta, dan kesimpulan dokter.', n: d.usg, c: 'b-green', bg: 'var(--primary-soft)', fg: 'var(--primary)', j: 'USG Kandungan' },
    { k: 'panoramic', ic: 'smile', t: 'Hasil Bacaan Panoramic', p: 'Poli Gigi & Mulut', txt: 'Bacaan rontgen panoramic (OPG) beserta kesimpulan dokter.', n: d.panoramic, c: 'b-teal', bg: 'var(--teal-soft)', fg: 'var(--teal)', j: 'Panoramic' },
    { k: 'rehab', ic: 'clipboard', t: 'Jadwal Kunjungan Terapi', p: 'Rehab Medik', txt: 'Kartu kontrol terapi lengkap dengan tabel sesi & kolom TTD pasien/dokter/terapis.', n: d.rehab, c: 'b-gold', bg: 'var(--gold-soft)', fg: 'var(--gold)', j: 'Jadwal Rehab' },
    { k: 'cuti', ic: 'briefcase', t: 'Surat Ijin Cuti Dokter', p: 'Surat Dokter', txt: 'Pengajuan cuti dokter kepada Direktur: hari, tanggal, dan dokter pengganti.', n: d.cuti, c: 'b-blue', bg: 'var(--blue-soft)', fg: 'var(--blue)', j: 'Ijin Cuti Dokter' },
    { k: 'jadwal', ic: 'repeat', t: 'Surat Ijin Perubahan Jadwal', p: 'Surat Dokter', txt: 'Pengajuan perubahan hari dan jam praktek poli oleh dokter.', n: d.jadwal, c: 'b-purple', bg: 'var(--purple-soft)', fg: 'var(--purple)', j: 'Ijin Perubahan Jadwal' }
  ];
  h += '<h6 class="mb-2">Pilih dokumen yang akan dibuat</h6><div class="grid cols-3 mb-3">' + mods.map(function (m) {
    return '<div class="card module"><div class="row-flex between"><div class="mico" style="background:' + m.bg + ';color:' + m.fg + '">' + ic(m.ic, 22) + '</div><span class="badge ' + m.c + '">' + m.p + '</span></div>' +
      '<h5>' + m.t + '</h5><p>' + m.txt + '</p>' +
      '<button class="btn primary" type="button" data-go="' + m.k + '">' + ic('plus', 16) + ' Buat dokumen</button>' +
      '<button class="btn sm" type="button" onclick="goHistory(\'' + m.j + '\')">' + ic('clock', 14) + ' Lihat riwayat (' + m.n + ' arsip)</button></div>';
  }).join('') + '</div>';

  h += '<div class="grid cols-6-4"><div class="card"><div class="row-flex between mb-2"><h6>Dokumen terbaru</h6><button class="btn sm" type="button" data-go="riwayat">Lihat semua</button></div>' + docsTable(d.recent) + '</div>' +
    '<div class="grid"><div class="card"><h6 class="mb-2">Komposisi dokumen</h6><div class="row-flex" style="align-items:center"><div>' + donut([d.usg, d.panoramic, d.rehab, d.cuti, d.jadwal], 'dokumen') + '</div><div class="grow">' + legendHtml(JENIS, [d.usg, d.panoramic, d.rehab, d.cuti, d.jadwal]) + '</div></div></div>' +
    '<div class="card"><h6 class="mb-2">Alur 3 langkah</h6><ul class="steps"><li><span class="n">1</span><div><b>Isi identitas pasien</b><div class="small muted">Ketik No. RM lalu "Isi otomatis" bila pasien pernah tercatat.</div></div></li><li><span class="n">2</span><div><b>Pilih dokter</b><div class="small muted">Hanya dokter poli terkait yang muncul; tanda tangan otomatis.</div></div></li><li><span class="n">3</span><div><b>Buat &amp; unduh PDF</b><div class="small muted">Hasil identik dengan template, tersimpan di arsip.</div></div></li></ul></div></div></div>';
  $('section-portal').innerHTML = h;
}

/* ---------- Login, sesi & ganti password ---------- */
function showLogin(msg) {
  $('sidebar').classList.add('hidden'); closeSidebar();
  $('mainWrap').classList.add('hidden');
  $('loginScreen').classList.remove('hidden');
  if (msg) { $('loginErr').textContent = msg; $('loginErr').classList.remove('hidden'); } else { $('loginErr').classList.add('hidden'); }
  setTimeout(function () { $('loginUser').focus(); }, 30);
}
function showApp() {
  $('loginScreen').classList.add('hidden');
  $('sidebar').classList.remove('hidden');
  $('mainWrap').classList.remove('hidden');
}
function forceLogout(msg) {
  S.token = null; S.user = null;
  try { sessionStorage.removeItem('ags_token'); } catch (e) { /* diabaikan */ }
  finishBoot();
  showLogin(msg);
}
function doLogout() {
  var tok = S.token;
  forceLogout();
  if (tok) { try { google.script.run.logout(tok); } catch (e) { /* diabaikan */ } }
}
function doLogin() {
  var u = $('loginUser').value.trim(), p = $('loginPass').value;
  if (!u || !p) { $('loginErr').textContent = 'Isi username dan password.'; $('loginErr').classList.remove('hidden'); return; }
  var btn = $('loginBtn'); setBusy(btn, true, 'Memeriksa…');
  google.script.run
    .withSuccessHandler(function (res) {
      setBusy(btn, false);
      if (!res || !res.success) { $('loginErr').textContent = (res && res.message) || 'Login gagal.'; $('loginErr').classList.remove('hidden'); return; }
      $('loginErr').classList.add('hidden'); $('loginPass').value = '';
      S.token = res.data.token; S.user = res.data.user;
      try { sessionStorage.setItem('ags_token', S.token); } catch (e) { /* diabaikan */ }
      afterLogin();
    })
    .withFailureHandler(function (err) { setBusy(btn, false); $('loginErr').textContent = err.message; $('loginErr').classList.remove('hidden'); })
    .login(u, p);
}
function afterLogin() {
  showApp(); applyRoleUI();
  call('getInitData', [], function (d) {
    S.user = d.user || S.user; S.config = d.config || {}; S.doctors = d.doctors || []; S.dash = d.dashboard; S.templates = d.templates || {};
    if (S.config.appName) $('appTitle').textContent = S.config.appName;
    applyRoleUI(); go('portal');
    if (S.user && S.user.mustChange) openChangePassword(true);
  }, function (msg) { S.initError = msg; go('portal'); });
}

S.pwForced = false;
function openChangePassword(forced) {
  S.pwForced = forced;
  $('pwOld').value = ''; $('pwNew').value = ''; $('pwNew2').value = ''; $('pwErr').classList.add('hidden');
  $('pwOldWrap').classList.toggle('hidden', false);
  $('pwCloseBtn').style.visibility = forced ? 'hidden' : 'visible';
  $('pwCancelBtn').style.display = forced ? 'none' : '';
  $('pwTitle').textContent = forced ? 'Buat Password Baru' : 'Ganti Password';
  $('pwHint').textContent = forced
    ? 'Ini password sementara. Buat password baru sebelum melanjutkan.'
    : 'Gunakan password minimal 8 karakter, berbeda dari yang lama.';
  openModal('pwModal');
}
function showPwErr(m) { $('pwErr').textContent = m; $('pwErr').classList.remove('hidden'); }
function savePassword() {
  var oldP = $('pwOld').value, n1 = $('pwNew').value, n2 = $('pwNew2').value;
  if (!oldP || !n1 || !n2) { showPwErr('Semua kolom wajib diisi.'); return; }
  if (n1 !== n2) { showPwErr('Konfirmasi password baru tidak sama.'); return; }
  setBusy($('pwSaveBtn'), true, 'Menyimpan…');
  call('changePassword', [oldP, n1], function () {
    setBusy($('pwSaveBtn'), false); closeModal('pwModal');
    if (S.pwForced) { S.user.mustChange = false; S.pwForced = false; }
    toast('Berhasil', 'Password diperbarui.');
  }, function (msg) { setBusy($('pwSaveBtn'), false); showPwErr(msg); });
}

/* ---------- Mulai aplikasi ---------- */
function finishBoot() { window.__booted = true; $('boot').classList.add('hidden'); }
function initApp() {
  try { var t = localStorage.getItem('ags_theme'); if (t) document.documentElement.setAttribute('data-theme', t); } catch (e) { /* diabaikan */ }
  buildChrome();
  setTheme(document.documentElement.getAttribute('data-theme') || 'light');
  var tok = null;
  try { tok = sessionStorage.getItem('ags_token'); } catch (e) { /* diabaikan */ }
  if (!tok) { finishBoot(); showLogin(); return; }
  S.token = tok;
  call('getInitData', [], function (d) {
    S.user = d.user; S.config = d.config || {}; S.doctors = d.doctors || []; S.dash = d.dashboard; S.templates = d.templates || {};
    if (S.config.appName) $('appTitle').textContent = S.config.appName;
    finishBoot(); showApp(); applyRoleUI(); go('portal');
    if (S.user && S.user.mustChange) openChangePassword(true);
  }, function (msg) {
    // Sesi tersimpan sudah tidak berlaku (mis. dihapus admin) — bukan error AUTH eksplisit tapi tetap arahkan ke login.
    finishBoot(); showLogin(msg && /sesi|token/i.test(msg) ? msg : null);
  });
}
window.__mods.core = true;
