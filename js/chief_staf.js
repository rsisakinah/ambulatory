/* AMBULATORY DEPT — Chief MODUL B: halaman staf (tanpa login) — beranda, laporan harian, rehab medik, kerusakan, pengumuman */

/* Data rujukan (petugas, poli, ruangan, jadwal hari ini). Staf sudah memuatnya saat boot; PJ/Kepala memuat lewat chStafInit. */
CH.ref = function (cb) {
  if (S.petugas && S.poli && !CH.refStale) { cb(); return; }
  call('chStafInit', [], function (d) {
    CH.applyRef(d);
    cb();
  });
};
var _renderPortal0 = render_portal;
render_portal = function () {
  if (S.mode !== 'staf') return _renderPortal0();
  var sel = CH.stafId(), now = CH.today();
  var tiles = [
    ['lapor', 'clipboard', 'Laporan Harian Poli', 'Isi jumlah pasien setelah praktik selesai.', 'var(--primary-soft)', 'var(--primary)'],
    ['rehabmedik', 'repeat', 'Rehab Medik Harian', 'Jumlah pasien rawat inap per ruangan.', 'var(--teal-soft)', 'var(--teal)'],
    ['rusak', 'alert', 'Lapor Kerusakan', 'Alat kesehatan atau jaringan bermasalah.', 'var(--gold-soft)', 'var(--gold)'],
    ['info', 'bell', 'Pengumuman', 'Baca dan tandai sudah dibaca.', 'var(--purple-soft)', 'var(--purple)'],
    ['usg', 'user', 'USG Kandungan', 'Buat hasil bacaan (PDF).', 'var(--primary-soft)', 'var(--primary)'],
    ['panoramic', 'smile', 'Panoramic', 'Buat hasil bacaan (PDF).', 'var(--teal-soft)', 'var(--teal)'],
    ['rehab', 'clipboard', 'Jadwal Rehab', 'Kartu kontrol terapi.', 'var(--gold-soft)', 'var(--gold)'],
    ['cuti', 'briefcase', 'Ijin Cuti Dokter', 'Perlu PIN. Tampil di layar TV.', 'var(--blue-soft)', 'var(--blue)'],
    ['jadwal', 'repeat', 'Ijin Perubahan Jadwal', 'Surat perubahan jam praktik.', 'var(--purple-soft)', 'var(--purple)'],
    ['sdr', 'shield', 'Surat Istirahat (SDR)', 'Perlu PIN. Impor PDF Zicare + QR.', 'var(--teal-soft)', 'var(--teal)'],
    ['foto', 'image', 'Foto ke PDF', 'Gabungkan foto jadi satu PDF.', 'var(--gold-soft)', 'var(--gold)']
  ];
  var h = '<div class="card mb-3"><div class="row-flex between" style="flex-wrap:wrap;gap:10px"><div><h5>Selamat bekerja</h5><div class="small muted">' + esc(CH.hariTgl(now)) + '</div></div>' +
    '<div class="field" style="min-width:220px"><label>Nama Anda (disimpan di perangkat ini)</label><select class="input" id="stafWho">' + CH.petugasOpt(sel, '— pilih nama —') + '</select></div></div></div>';
  h += '<div id="stafInfoBanner"></div>';
  h += '<div class="grid cols-3 mb-3">' + tiles.map(function (t) {
    return '<div class="card module" style="cursor:pointer" data-go="' + t[0] + '"><div class="row-flex"><div class="mico" style="background:' + t[4] + ';color:' + t[5] + '">' + ic(t[1], 22) + '</div><h6>' + esc(t[2]) + '</h6></div><p class="small muted mt-2">' + esc(t[3]) + '</p></div>';
  }).join('') + '</div>';
  h += '<div class="card"><h6 class="mb-2">Jadwal praktik dokter hari ini</h6>' + CH.table([
    { h: 'Poli', k: 'poli' }, { h: 'Dokter', k: 'nama_dokter' }, { h: 'Jam', f: function (r) { return esc(r.jam_mulai + (r.jam_selesai ? '–' + r.jam_selesai : '')); } },
    { h: 'Keterangan', f: function (r) { return r.libur ? CH.badge('Libur', 'b-gold') : (r.pengganti ? CH.badge('Pengganti: ' + r.pengganti, 'b-purple') : ''); } }
  ], S.jadwalHariIni || [], { empty: 'Tidak ada jadwal praktik tercatat untuk hari ini.' }) + '</div>' +
    '<p class="tiny muted mt-3">Halaman ini tidak menampilkan data pasien, arsip surat, atau data rahasia lainnya. Kepala Poli / Penanggung jawab dapat <a href="' + location.pathname + '">masuk dengan akun</a>.</p>';
  $('section-portal').innerHTML = h;
  $('stafWho').onchange = function () { CH.setStafId(this.value); CH.pin = null; render_portal(); };
  if (sel) call('stafPengumuman', [sel], function (rows) {
    var n = (rows || []).filter(function (x) { return !x.dibaca; }).length;
    if (n && $('stafInfoBanner')) $('stafInfoBanner').innerHTML = '<div class="alert warn mb-3">' + ic('bell') + '<div class="grow">Ada <b>' + n + ' pengumuman</b> yang belum Anda baca.</div><button class="btn sm" type="button" data-go="info">Buka</button></div>';
  });
};

/* Selama di mode staf / non-Kepala: bagian arsip & statistik tidak ada; hindari panggilan admin */
var _refreshDash0 = refreshDash;
refreshDash = function () { if (S.section === 'rehab') CH.rehabHist(true); if (S.mode === 'staf' || !isAdmin()) return; return _refreshDash0(); };

/* ---------- Jadwal Rehab: riwayat kartu di bawah form (bisa diperbaiki bila ada yang tidak sesuai) ---------- */
CH.rehabQ = '';
CH.rehabHist = function (fresh) {
  var box = $('rehabHist'); if (!box) return;
  CH.read('rehabRiwayat', [CH.rehabQ], function (rows) {
    var b = $('rehabHistBody'); if (!b) return;
    b.innerHTML = !rows || !rows.length ? '<div class="empty">' + (CH.rehabQ ? 'Tidak ada kartu yang cocok.' : 'Belum ada kartu jadwal.') + '</div>' :
      '<div class="tbl-wrap"><table><thead><tr><th>Dibuat</th><th>No. RM</th><th>Nama pasien</th><th>Dokter</th><th></th></tr></thead><tbody>' + rows.map(function (r) {
        return '<tr><td>' + esc(fmtTime(r.Timestamp)) + '</td><td>' + (esc(r.NoRM) || '-') + '</td><td>' + esc(r.Nama) + '</td><td>' + esc(r.NamaDokter) + '</td>' +
          '<td style="text-align:right;white-space:nowrap"><button class="btn sm" type="button" data-rpdf="' + esc(r.PdfFileId) + '">' + ic('eye', 14) + ' Buka</button> ' +
          '<button class="btn sm primary" type="button" data-redit="' + esc(r.ID) + '">' + ic('edit', 14) + ' Edit</button></td></tr>';
      }).join('') + '</tbody></table></div>';
  }, { fresh: !!fresh, onErr: function (m) { var b = $('rehabHistBody'); if (b) b.innerHTML = '<div class="alert err">' + esc(m) + '</div>'; } });
};
CH.rehabEditOpen = function (id) {
  S.editJenis = 'Jadwal Rehab'; S.editId = id;
  $('editDocTitle').textContent = 'Edit — Jadwal Rehab';
  $('editDocBody').innerHTML = '<div class="empty"><span class="spin sm"></span> Memuat data kartu…</div>';
  openModal('editDocModal');
  call('rehabEdit', [id], function (r) { renderEditDocForm('Jadwal Rehab', r); }, function (m) { $('editDocBody').innerHTML = '<div class="alert err">' + esc(m) + '</div>'; });
};
var _renderRehab0 = render_rehab;
render_rehab = function () {
  _renderRehab0();
  var sec = $('section-rehab'); if (!sec) return;
  if (!$('rehabHist')) {
    var d = document.createElement('div'); d.id = 'rehabHist'; d.className = 'card mt-3';
    d.innerHTML = '<div class="row-flex between mb-2" style="flex-wrap:wrap;gap:8px"><h6>' + ic('clock', 16) + ' Riwayat kartu jadwal</h6>' +
      '<input class="input" id="rehabQ" placeholder="Cari nama / No. RM…" style="max-width:240px" autocomplete="off"></div>' +
      '<div class="small muted mb-2">Kartu yang sudah dibuat dapat dibuka atau diperbaiki; menyimpan perubahan membuat PDF baru.</div><div id="rehabHistBody"><div class="empty"><span class="spin sm"></span> Memuat…</div></div>';
    sec.appendChild(d);
    var tm; $('rehabQ').addEventListener('input', function () { var v = this.value; clearTimeout(tm); tm = setTimeout(function () { CH.rehabQ = v; CH.rehabHist(true); }, 350); });
    d.addEventListener('click', function (e) {
      var a = e.target.closest('[data-redit]'), b = e.target.closest('[data-rpdf]');
      if (a) CH.rehabEditOpen(a.getAttribute('data-redit'));
      else if (b) call('rehabPdf', [b.getAttribute('data-rpdf')], function (x) { showPdf(x); }, function (m) { toast('PDF tidak dapat dibuka', m, 'err'); });
    });
  }
  CH.rehabHist();
};
var _sdrLoadList0 = sdrLoadList;
sdrLoadList = function () {
  if (S.mode === 'staf' || !isAdmin()) { var el = $('sdrList'); if (el) el.innerHTML = '<div class="small muted">Arsip surat hanya dapat dilihat Kepala Poli.</div>'; return; }
  return _sdrLoadList0();
};

/* Landing: setelah login Kepala/PJ buka Dashboard, bukan portal dokumen */
var _go1 = go;
go = function (id) {
  if (id === 'portal' && S.mode !== 'staf' && S.user && !CH.landed) { CH.landed = true; id = 'dash'; }
  return _go1(id);
};

/* ---------- Pengumuman ---------- */
function render_info() {
  var box = $('section-info');
  box.innerHTML = CH.pageHead('Pengumuman', 'Baca setiap pengumuman, lalu tandai sudah dibaca.') + '<div id="infoList">' + CH.skel() + '</div>';
  var who = CH.stafId();
  var draw = function (rows) {
    var el = $('infoList'); if (!el) return;
    if (!rows.length) { el.innerHTML = CH.empty('Tidak ada pengumuman aktif.'); return; }
    el.innerHTML = rows.map(function (p) {
      return '<div class="card mb-2"><div class="row-flex between"><b>' + esc(p.judul) + '</b>' + (p.dibaca ? CH.badge('Sudah dibaca', 'b-green') : '') + '</div>' +
        '<div class="small mt-2" style="white-space:pre-wrap">' + esc(p.isi) + '</div>' + (p.lampiran ? '<div class="mt-2" data-lamp="' + esc(p.id) + '"></div>' : '') +
        '<div class="tiny muted mt-2">' + (p.berlaku_sampai ? 'Berlaku s.d. ' + esc(CH.fmtTgl(p.berlaku_sampai)) : '') + '</div>' +
        (who && !p.dibaca ? '<button class="btn sm primary mt-2" type="button" data-baca="' + esc(p.id) + '">' + ic('check', 14) + ' Tandai sudah dibaca</button>' : '') + '</div>';
    }).join('') + (!who ? '<div class="alert warn">Pilih nama Anda di halaman utama agar bisa menandai pengumuman.</div>' : '');
    [].forEach.call(el.querySelectorAll('[data-lamp]'), function (b) { var pg = rows.filter(function (x) { return x.id === b.getAttribute('data-lamp'); })[0]; CH.lampiran(b, pg.id, pg.lampiran, false); });
    [].forEach.call(el.querySelectorAll('[data-baca]'), function (b) {
      b.onclick = function () { CH.write('stafPengumumanBaca', [b.getAttribute('data-baca'), who], function () { toast('Tercatat', 'Terima kasih.'); render_info(); }, null, b, 'Mencatat…'); };
    });
  };
  if (S.mode === 'staf') { if (!who) draw((S.pengumuman || []).map(function (p) { p.dibaca = ''; return p; })); else call('stafPengumuman', [who], draw); }
  else CH.ref(function () { call('stafPengumuman', [''], draw); });
}

/* ---------- Laporan harian poli ---------- */
S.lap = { asu: [{ jenis: '', jumlah: '' }] };
function render_lapor() {
  CH.ref(function () {
    var who = CH.stafId(), today = CH.today();
    var poliList = (S.poli || []).filter(function (p) { return p.status !== 'nonaktif'; });
    $('section-lapor').innerHTML = CH.pageHead('Laporan Harian Poli', 'Isi setelah praktik dokter selesai. Satu laporan untuk satu sesi (poli + dokter + jam).') +
      '<form id="lapForm" class="card mb-3" onsubmit="return false"><div class="grid cols-2">' +
      '<div class="field"><label>Tanggal</label><input class="input" type="date" id="lpTgl" value="' + today + '" max="' + today + '"></div>' +
      '<div class="field"><label>Poli / layanan</label><select class="input" id="lpPoli">' + CH.opt(poliList.map(function (p) { return [p.id, p.nama]; }), '', '— pilih —') + '</select></div>' +
      '<div class="field" id="lpDokF"><label id="lpDokL">Dokter</label><select class="input" id="lpDok"></select><div class="tiny muted mt-1" id="lpJam"></div></div>' +
      '<div class="field"><label>Asisten / perawat (maksimal 2)</label><div id="lpPt"></div>' +
      '<input class="input mt-1" id="lpPtLain" maxlength="80" placeholder="' + ((S.petugas || []).length ? 'Nama lain bila tidak ada di daftar (dihitung dalam batas 2)' : 'Ketik nama asisten / perawat; pisahkan dengan koma') + '" autocomplete="off">' +
      ((S.petugas || []).length ? '' : '<div class="tiny muted mt-1">Daftar petugas belum diisi Kepala Poli, jadi nama diketik manual.</div>') + '</div>' +
      '<div class="field" id="lpMulaiF"><label>Jam mulai praktik</label><input class="input" type="time" id="lpMulai"></div>' +
      '<div class="field" id="lpSelesaiF"><label>Jam selesai</label><input class="input" type="time" id="lpSelesai"></div></div></form>' +
      '<div class="card mb-3"><h6 class="mb-2">Jumlah pasien</h6><div class="grid cols-3" id="lpNum">' +
      [['daftar', 'Pasien mendaftar'], ['datang', 'Pasien datang'], ['baru', 'Pasien baru'], ['laki', 'Laki-laki'], ['rawat_luka', 'Rawat luka'], ['prb', 'PRB'], ['iter', 'Iter']].map(function (x) {
        return '<div class="field"><label>' + x[1] + '</label><input class="input" type="number" min="0" inputmode="numeric" id="lp_' + x[0] + '"></div>';
      }).join('') + '</div>' +
      '<div class="field mt-3" style="max-width:260px"><label>Tunai</label><input class="input" type="number" min="0" inputmode="numeric" id="lp_tunai"></div>' +
      '<h6 class="mt-2 mb-2">Asuransi lain (selain BPJS)</h6><div id="lpAsu"></div><button class="btn sm mt-1" type="button" id="lpAsuAdd">' + ic('plus', 14) + ' Tambah jenis asuransi</button>' +
      '<div class="alert mt-3" id="lpHit"></div><div id="lpWarn"></div>' +
      '<div class="field mt-2"><label>Catatan (opsional)</label><input class="input" id="lpCat" maxlength="300"></div>' +
      '<div class="row-flex mt-3"><button class="btn primary" type="button" id="lpKirim">' + ic('send', 16) + ' Periksa &amp; kirim</button></div></div>';
    S.lap = { asu: [{ jenis: '', jumlah: '' }] };
    S.lapPt = CH.picker('lpPt', (S.petugas || []).map(function (p) { return [p.id, p.panggilan || p.nama]; }), who ? [who] : [], 2);
    lapAsu(); lapDokter(); lapHitung();
    $('lpPoli').onchange = lapDokter; $('lpTgl').onchange = lapDokter; $('lpDok').onchange = lapJam;
    $('lpAsuAdd').onclick = function () { lapAsuRead(); S.lap.asu.push({ jenis: '', jumlah: '' }); lapAsu(); };
    $('lpNum').addEventListener('input', lapHitung); $('lp_tunai').addEventListener('input', lapHitung);
    $('lpKirim').onclick = lapKirim;
  });
}
function lapAsu() {
  $('lpAsu').innerHTML = S.lap.asu.map(function (a, i) {
    return '<div class="row-flex mb-1" style="gap:8px"><input class="input" placeholder="Nama asuransi, mis. JKK" value="' + esc(a.jenis) + '" data-a="j" data-i="' + i + '" style="flex:2"><input class="input" type="number" min="0" placeholder="Jumlah" value="' + esc(a.jumlah) + '" data-a="n" data-i="' + i + '" style="flex:1">' +
      '<button class="btn sm icon" type="button" data-adel="' + i + '" title="Hapus">' + ic('x', 14) + '</button></div>';
  }).join('');
  [].forEach.call($('lpAsu').querySelectorAll('input'), function (el) { el.oninput = function () { lapAsuRead(); lapHitung(); }; });
  [].forEach.call($('lpAsu').querySelectorAll('[data-adel]'), function (b) { b.onclick = function () { lapAsuRead(); S.lap.asu.splice(Number(b.getAttribute('data-adel')), 1); if (!S.lap.asu.length) S.lap.asu.push({ jenis: '', jumlah: '' }); lapAsu(); lapHitung(); }; });
}
function lapAsuRead() { [].forEach.call($('lpAsu').querySelectorAll('input'), function (el) { var i = Number(el.getAttribute('data-i')), k = el.getAttribute('data-a'); if (S.lap.asu[i]) S.lap.asu[i][k === 'j' ? 'jenis' : 'jumlah'] = el.value; }); }
function lapNum(k) { var v = $('lp_' + k).value; return v === '' ? NaN : Math.round(Number(v)); }
/** Tugas non-poli (Aff Stand, Phaco, dst.): tanpa jam, dokter boleh kosong, keterlambatan tidak dihitung. */
function lapTugas() { var p = (S.poli || []).filter(function (x) { return x.id === $('lpPoli').value; })[0]; return !!p && p.jenis === 'tugas'; }
function lapJenis() {
  var t = lapTugas();
  ['lpMulaiF', 'lpSelesaiF'].forEach(function (id) { if ($(id)) $(id).style.display = t ? 'none' : ''; });
  if ($('lpDokL')) $('lpDokL').textContent = t ? 'Dokter (opsional)' : 'Dokter';
  if (t) { $('lpMulai').value = ''; $('lpSelesai').value = ''; $('lpJam').textContent = 'Tugas non-poli: tanpa jam dan tanpa hitung keterlambatan.'; }
}
function lapDokter() {
  var poli = $('lpPoli').value, tgl = $('lpTgl').value, rows = (tgl === CH.today() ? (S.jadwalHariIni || []) : []).filter(function (r) { return r.id_poli === poli && !r.libur; });
  var list = [], seen = {}, ids = {};
  (S.dokterPoli && S.dokterPoli[poli] || []).forEach(function (d) { ids[d.nama] = d.id; });
  rows.forEach(function (r) { var n = r.pengganti || r.nama_dokter; if (seen[n]) return; seen[n] = 1; list.push([(r.id_dokter || ids[n] || '') + '|' + n, n + ' (' + r.jam_mulai + ')']); });
  (S.dokterPoli && S.dokterPoli[poli] || []).forEach(function (d) { if (!seen[d.nama]) { seen[d.nama] = 1; list.push([(d.id || '') + '|' + d.nama, d.nama]); } });
  $('lpDok').innerHTML = CH.opt(list, list.length && rows.length ? list[0][0] : '', poli ? (list.length ? '— pilih dokter —' : (lapTugas() ? '— tanpa dokter —' : '— belum ada jadwal dokter untuk poli ini —')) : '— pilih poli dulu —');
  lapJenis(); lapJam();
}
function lapJam() {
  var v = $('lpDok').value.split('|'), poli = $('lpPoli').value, tgl = $('lpTgl').value; $('lpJam').textContent = '';
  if (lapTugas()) { lapJenis(); return; }
  if (!v[0] && !v[1] || !poli) return;
  call('stafJamLayanan', [tgl, poli, v[0], v[1] || ''], function (d) {
    if (!d || !d.jam) { $('lpJam').textContent = 'Jadwal praktik belum tercatat atau ini bukan poli spesialis — keterlambatan tidak dihitung.'; return; }
    $('lpJam').textContent = 'Jadwal praktik: ' + d.jam + ' • toleransi ' + d.toleransi + ' menit';
    if (!$('lpMulai').value) $('lpMulai').value = d.jam;
  });
}
function lapHitung() {
  var datang = lapNum('datang'), laki = lapNum('laki'), tunai = lapNum('tunai'), daftar = lapNum('daftar'), baru = lapNum('baru'), lama = (isNaN(datang) || isNaN(baru)) ? NaN : datang - baru;
  var asu = 0; S.lap.asu.forEach(function (a) { asu += Math.round(Number(a.jumlah) || 0); });
  var perem = isNaN(datang) || isNaN(laki) ? '–' : datang - laki, bpjs = isNaN(datang) ? '–' : datang - ((isNaN(tunai) ? 0 : tunai) + asu);
  $('lpHit').innerHTML = '<div class="row-flex" style="gap:24px;flex-wrap:wrap"><span>Perempuan (otomatis): <b>' + perem + '</b></span><span>BPJS (otomatis): <b' + (bpjs < 0 ? ' style="color:var(--danger)"' : '') + '>' + bpjs + '</b></span><span>Pasien lama (otomatis): <b' + (!isNaN(lama) && lama < 0 ? ' style="color:var(--danger)"' : '') + '>' + (isNaN(lama) ? '–' : lama) + '</b></span><span>Asuransi lain: <b>' + asu + '</b></span></div>';
  var w = [];
  if (!isNaN(datang) && !isNaN(daftar) && datang > daftar) w.push('Pasien datang lebih banyak daripada yang mendaftar — periksa lagi.');
  if (!isNaN(lama) && lama < 0) w.push('Pasien baru melebihi pasien datang.');
  if (!isNaN(datang) && !isNaN(laki) && laki > datang) w.push('Laki-laki melebihi pasien datang.');
  if (typeof bpjs === 'number' && bpjs < 0) w.push('Tunai + asuransi melebihi pasien datang (BPJS minus).');
  $('lpWarn').innerHTML = w.length ? '<div class="alert warn mt-2">' + ic('alert') + '<div>' + w.map(esc).join('<br>') + '</div></div>' : '';
}
function lapKirim() {
  lapAsuRead();
  var dv = $('lpDok').value.split('|'), pt = (S.lapPt ? S.lapPt.get() : []).concat(($('lpPtLain').value || '').split(',').map(function (n) { return n.replace(/\s+/g, ' ').trim(); }).filter(function (n) { return n.length >= 2; }).map(function (n) { return 'x:' + n; }));
  if (pt.length > 2) { toast('Asisten maksimal 2 orang', 'Kurangi pilihan asisten.', 'warn'); return; }
  var asu = S.lap.asu.filter(function (a) { return String(a.jenis).trim(); }).map(function (a) { return { jenis: a.jenis.trim(), jumlah: Math.round(Number(a.jumlah) || 0) }; });
  var f = { tanggal: $('lpTgl').value, id_poli: $('lpPoli').value, id_dokter: dv[0] || '', nama_dokter: dv[1] || '', id_petugas: pt.join(','), jam_mulai: $('lpMulai').value, jam_selesai: $('lpSelesai').value, catatan: $('lpCat').value.trim(), asuransi: asu };
  ['daftar', 'datang', 'baru', 'laki', 'tunai', 'rawat_luka', 'prb', 'iter'].forEach(function (k) { var v = lapNum(k); f[k] = isNaN(v) ? (k === 'daftar' || k === 'datang' || k === 'baru' || k === 'rawat_luka' ? '' : 0) : v; });
  var miss = [];
  var tugas = lapTugas(); if (tugas) { f.jam_mulai = ''; f.jam_selesai = ''; }
  if (!f.id_poli) miss.push('Poli'); if (!tugas && !f.nama_dokter) miss.push('Dokter'); if (!pt.length) miss.push('Asisten / perawat'); if (!tugas && !f.jam_mulai) miss.push('Jam mulai'); if (!tugas && !f.jam_selesai) miss.push('Jam selesai');
  if (f.daftar === '') miss.push('Pasien mendaftar'); if (f.datang === '') miss.push('Pasien datang'); if (f.baru === '') miss.push('Pasien baru'); if (f.rawat_luka === '') miss.push('Rawat luka');
  if (miss.length) { toast('Belum lengkap', 'Isi: ' + miss.join(', ') + '.', 'warn'); return; }
  if (f.baru > f.datang) { toast('Periksa lagi', 'Pasien baru melebihi pasien datang.', 'warn'); return; }
  var poli = (S.poli || []).filter(function (p) { return p.id === f.id_poli; })[0], perem = f.datang - f.laki, asuT = asu.reduce(function (s, a) { return s + a.jumlah; }, 0), bpjs = f.datang - (f.tunai + asuT);
  confirmBox('Kirim laporan ' + (poli ? poli.nama : '') + (f.nama_dokter ? ' • ' + f.nama_dokter : '') + ' • ' + CH.fmtTgl(f.tanggal) + '?  Daftar ' + f.daftar + ', datang ' + f.datang + ' (baru ' + f.baru + ' / lama ' + (f.datang - f.baru) + ', L ' + f.laki + ' / P ' + perem + '), tunai ' + f.tunai + ', BPJS ' + bpjs + ', asuransi ' + asuT + ', rawat luka ' + f.rawat_luka + '.', function () {
    CH.write('stafLapor', [f], function (d) {
      toast(d.ganda ? 'Tersimpan (ditandai ganda)' : 'Laporan terkirim', d.ganda ? 'Sesi ini sudah pernah dilaporkan.' : (d.menit_terlambat !== '' ? 'Keterlambatan dokter: ' + d.menit_terlambat + ' menit (toleransi ' + d.toleransi + ').' : 'Terima kasih.'), d.ganda ? 'warn' : undefined);
      render_lapor();
    }, function (m) { toast('Gagal mengirim', m, 'err'); }, $('lpKirim'), 'Mengirim…');
  });
}

/* ---------- Rehab medik rawat inap ---------- */
function render_rehabmedik() {
  CH.ref(function () {
    var who = CH.stafId(), today = CH.today();
    $('section-rehabmedik').innerHTML = CH.pageHead('Rehab Medik Harian', 'Jumlah pasien rawat inap yang mendapat terapi, per ruangan.') +
      '<div class="card mb-3"><div class="grid cols-2"><div class="field"><label>Tanggal</label><input class="input" type="date" id="rmTgl" value="' + today + '" max="' + today + '"></div>' +
      '<div class="field"><label>Pengisi</label><select class="input" id="rmWho">' + CH.petugasOpt(who, '— pilih nama —') + '</select></div></div>' +
      '<div class="grid cols-3 mt-2" id="rmRows">' + (S.ruangan || []).map(function (r, i) { return '<div class="field"><label>' + esc(r.nama) + '</label><input class="input" type="number" min="0" inputmode="numeric" data-r="' + esc(r.nama) + '" placeholder="0"></div>'; }).join('') + '</div>' +
      '<div class="row-flex between mt-3" style="flex-wrap:wrap;gap:8px"><b>Total: <span id="rmTotal">0</span></b><div class="row-flex" style="gap:8px"><button class="btn" type="button" id="rmCopy">' + ic('copy', 15) + ' Salin teks WhatsApp</button><button class="btn primary" type="button" id="rmSave">' + ic('check', 15) + ' Simpan</button></div></div></div>';
    var tot = function () { var t = 0; [].forEach.call($('rmRows').querySelectorAll('input'), function (e) { t += Math.max(0, Math.round(Number(e.value) || 0)); }); $('rmTotal').textContent = t; return t; };
    var load = function () { call('stafRehabHari', [$('rmTgl').value], function (m) { [].forEach.call($('rmRows').querySelectorAll('input'), function (e) { var v = m && m[e.getAttribute('data-r')]; e.value = v === undefined ? '' : v; }); tot(); }); };
    $('rmRows').addEventListener('input', tot); $('rmTgl').onchange = load; load();
    var data = function () { return [].map.call($('rmRows').querySelectorAll('input'), function (e) { return { ruangan: e.getAttribute('data-r'), jumlah: Math.max(0, Math.round(Number(e.value) || 0)) }; }); };
    $('rmSave').onclick = function () {
      if (!$('rmWho').value) { toast('Pilih pengisi', 'Pilih nama Anda dulu.', 'warn'); return; }
      CH.setStafId($('rmWho').value);
      CH.write('stafRehab', [{ tanggal: $('rmTgl').value, pengisi: $('rmWho').value, ruangan: data() }], function (d) { toast('Tersimpan', 'Total ' + d.total + ' pasien.'); }, null, $('rmSave'));
    };
    $('rmCopy').onclick = function () {
      var rows = data(), txt = 'LAPORAN REHAB MEDIK RAWAT INAP\n' + CH.hariTgl($('rmTgl').value) + '\n\n' + rows.map(function (r, i) { return (i + 1) + '. ' + r.ruangan + ' : ' + r.jumlah; }).join('\n') + '\n\nTotal : ' + tot() + ' pasien';
      var ok = function () { toast('Tersalin', 'Tempel di WhatsApp.'); };
      if (navigator.clipboard && navigator.clipboard.writeText) navigator.clipboard.writeText(txt).then(ok, function () { CH.copyFallback(txt, ok); }); else CH.copyFallback(txt, ok);
    };
  });
}
CH.copyFallback = function (t, ok) { var a = document.createElement('textarea'); a.value = t; a.style.position = 'fixed'; a.style.opacity = '0'; document.body.appendChild(a); a.select(); try { document.execCommand('copy'); ok(); } catch (e) { toast('Gagal menyalin', 'Salin manual dari kotak yang muncul.', 'warn'); } a.remove(); };

/* ---------- Lapor kerusakan alkes / jaringan ---------- */
CH.fotoKecil = function (file, cb) {
  var rd = new FileReader();
  rd.onload = function () {
    var img = new Image();
    img.onload = function () {
      var m = 1280, r = Math.min(1, m / Math.max(img.width, img.height)), c = document.createElement('canvas'); c.width = Math.round(img.width * r); c.height = Math.round(img.height * r);
      c.getContext('2d').drawImage(img, 0, 0, c.width, c.height); cb(c.toDataURL('image/jpeg', 0.8));
    };
    img.onerror = function () { cb(null); }; img.src = rd.result;
  };
  rd.onerror = function () { cb(null); }; rd.readAsDataURL(file);
};
function render_rusak() {
  $('section-rusak').innerHTML = CH.pageHead('Lapor Kerusakan', 'Alat kesehatan atau jaringan/komputer yang rusak. Laporan diteruskan ke ATEM / IT.') +
    '<div class="card"><div class="grid cols-2"><div class="field"><label>Jenis</label><select class="input" id="krJenis">' + CH.opt([['alkes', 'Alat kesehatan'], ['jaringan', 'Jaringan / komputer'], ['lainnya', 'Lainnya']], 'alkes') + '</select></div>' +
    '<div class="field"><label>Nama alat</label><input class="input" id="krAlat" maxlength="100" placeholder="mis. Tensimeter digital"></div>' +
    '<div class="field"><label>Lokasi</label><input class="input" id="krLok" maxlength="100" placeholder="mis. Poli Anak lantai 2"></div>' +
    '<div class="field"><label>Foto (opsional, maks 5 MB)</label><input class="input" type="file" id="krFoto" accept="image/*"></div></div>' +
    '<div class="field mt-2"><label>Keterangan</label><textarea class="input" id="krKet" rows="3" maxlength="500"></textarea></div>' +
    '<label class="check mt-2"><input type="checkbox" id="krBlok"> Menghambat pelayanan</label>' +
    '<div class="row-flex mt-3"><button class="btn primary" type="button" id="krKirim">' + ic('send', 16) + ' Kirim laporan</button></div></div>';
  $('krKirim').onclick = function () {
    var f = { jenis: $('krJenis').value, alat: $('krAlat').value.trim(), lokasi: $('krLok').value.trim(), keterangan: $('krKet').value.trim(), menghambat: $('krBlok').checked };
    if (!f.alat || !f.lokasi) { toast('Belum lengkap', 'Nama alat dan lokasi wajib diisi.', 'warn'); return; }
    var file = $('krFoto').files && $('krFoto').files[0], send = function (foto) {
      CH.write('stafKerusakan', foto ? [f, foto] : [f], function () { toast('Terkirim', 'Laporan kerusakan diteruskan.'); render_rusak(); }, null, $('krKirim'), 'Mengirim…');
    };
    if (file) { if (file.size > 12 * 1024 * 1024) { toast('Foto terlalu besar', 'Pilih foto yang lebih kecil.', 'warn'); return; } CH.fotoKecil(file, function (d) { if (!d) { toast('Foto tidak terbaca', 'Gunakan JPG/PNG.', 'warn'); return; } send(d); }); } else send(null);
  };
}
window.__mods.chief_staf = true;


/* ---------- Lampiran pengumuman (PDF/JPG) + pop-up pengumuman untuk staf ---------- */
CH.lampiran = function (box, id, meta, auto) {
  var load = function () {
    box.innerHTML = '<div class="tiny muted">Memuat lampiran…</div>';
    call('stafPengumumanFile', [id], function (d) {
      var bin = atob(d.base64), u8 = new Uint8Array(bin.length), i; for (i = 0; i < bin.length; i++) u8[i] = bin.charCodeAt(i);
      var url = URL.createObjectURL(new Blob([u8], { type: d.mime })), nm = esc(d.nama);
      box.innerHTML = /^image\//.test(d.mime)
        ? '<a href="' + url + '" target="_blank" rel="noopener"><img alt="' + nm + '" src="' + url + '" style="max-width:100%;border-radius:8px;border:1px solid var(--line)"></a><div class="tiny mt-1"><a href="' + url + '" download="' + nm + '">Unduh gambar</a></div>'
        : '<div class="row-flex" style="gap:8px;flex-wrap:wrap"><a class="btn primary sm" href="' + url + '" target="_blank" rel="noopener">' + ic('file', 14) + ' Buka PDF</a><a class="btn sm" href="' + url + '" download="' + nm + '">Unduh</a></div><div class="tiny muted mt-1">' + nm + '</div>';
    }, function (m) { box.innerHTML = '<div class="alert err">' + esc(m) + '</div>'; });
  };
  if (auto) load();
  else { box.innerHTML = '<button class="btn sm" type="button">' + ic('file', 14) + ' Lihat lampiran' + (meta && meta.nama ? ' — ' + esc(meta.nama) : '') + '</button>'; box.firstChild.onclick = load; }
};
CH.pgPopup = function () {
  if (S.mode !== 'staf') return;
  try { if (sessionStorage.getItem('ch_pg_pop') === '1') return; } catch (e) { /* abaikan */ }
  var who = CH.stafId(), hari = todayISO(), seen = {};
  try { seen = JSON.parse(localStorage.getItem('ch_pg_seen') || '{}'); } catch (e) { seen = {}; }
  var tampil = function (rows) {
    rows = (rows || []).filter(function (p) { return who ? !p.dibaca : seen[p.id] !== hari; });
    if (!rows.length) return;
    try { sessionStorage.setItem('ch_pg_pop', '1'); } catch (e) { /* abaikan */ }
    var m = $('chPgModal');
    if (!m) { m = document.createElement('div'); m.className = 'modal top'; m.id = 'chPgModal'; document.body.appendChild(m); }
    m.innerHTML = '<div class="modal-box"><div class="modal-head"><h5>' + ic('bell', 16) + ' Pengumuman' + (rows.length > 1 ? ' (' + rows.length + ')' : '') + '</h5><button class="btn sm icon" type="button" id="chPgX" aria-label="Tutup">' + ic('x', 14) + '</button></div><div class="modal-body">' +
      rows.map(function (p) {
        return '<div class="mb-3" data-pgbox="' + esc(p.id) + '"><b>' + esc(p.judul) + '</b><div class="small mt-1" style="white-space:pre-wrap">' + esc(p.isi) + '</div>' + (p.lampiran ? '<div class="mt-2" data-pglamp="' + esc(p.id) + '"></div>' : '') +
          (who ? '<button class="btn sm primary mt-2" type="button" data-pgread="' + esc(p.id) + '">' + ic('check', 14) + ' Tandai sudah dibaca</button>' : '') + '</div>';
      }).join('') + '</div><div class="modal-foot"><button class="btn primary" type="button" id="chPgClose">Tutup</button></div></div>';
    m.classList.add('open');
    var close = function () { m.classList.remove('open'); rows.forEach(function (p) { seen[p.id] = hari; }); try { localStorage.setItem('ch_pg_seen', JSON.stringify(seen)); } catch (e) { /* abaikan */ } };
    $('chPgX').onclick = close; $('chPgClose').onclick = close;
    rows.forEach(function (p) { var b = m.querySelector('[data-pglamp="' + p.id + '"]'); if (b) CH.lampiran(b, p.id, p.lampiran, true); });
    [].forEach.call(m.querySelectorAll('[data-pgread]'), function (b) {
      b.onclick = function () { CH.write('stafPengumumanBaca', [b.getAttribute('data-pgread'), who], function () { b.outerHTML = CH.badge('Sudah dibaca', 'b-green'); }, null, b, 'Mencatat…'); };
    });
  };
  if (who) call('stafPengumuman', [who], tampil, function () { /* diam */ }); else tampil(S.pengumuman || []);
};
(function () {
  var _sb = CH.stafBoot;
  CH.stafBoot = function () { var r = _sb.apply(this, arguments); var t = setInterval(function () { if (S.pengumuman !== undefined && !$('loginScreen').offsetParent && $('mainWrap') && !$('mainWrap').classList.contains('hidden')) { clearInterval(t); setTimeout(CH.pgPopup, 400); } }, 300); setTimeout(function () { clearInterval(t); }, 20000); return r; };
})();

/* ---------- Kepala Poli: satu menu "Dokumen & Alat" ---------- */
function render_dokumen() {
  var G = [['Buat Dokumen', [['usg', 'USG Kandungan', 'Hasil pemeriksaan USG'], ['panoramic', 'Panoramic', 'Hasil foto panoramic'], ['rehab', 'Jadwal Rehab', 'Kartu jadwal kunjungan terapi']]],
    ['Surat Dokter', [['cuti', 'Ijin Cuti Dokter', 'Surat cuti dengan QR verifikasi'], ['jadwal', 'Ijin Perubahan Jadwal', 'Perubahan jadwal praktek'], ['sdr', 'Surat Istirahat (SDR)', 'Impor PDF Zicare, QR, kirim WhatsApp']]],
    ['Alat', [['foto', 'Foto ke PDF', 'Gabungkan foto menjadi satu PDF']]]];
  $('section-dokumen').innerHTML = CH.pageHead('Dokumen & Alat', 'Semua pembuatan dokumen, surat dokter, dan alat bantu ada di sini.') +
    G.map(function (g) {
      return '<h6 class="mt-3 mb-2">' + esc(g[0]) + '</h6><div class="grid cols-3" style="grid-template-columns:repeat(auto-fill,minmax(210px,1fr))">' + g[1].map(function (x) {
        return '<button type="button" class="card" style="text-align:left;cursor:pointer" data-dk="' + x[0] + '"><div class="row-flex" style="gap:10px"><span style="color:var(--primary)">' + ic(NAV[x[0]] ? NAV[x[0]][0] : 'file', 22) + '</span><div><b>' + esc(x[1]) + '</b><div class="tiny muted">' + esc(x[2]) + '</div></div></div></button>';
      }).join('') + '</div>';
    }).join('');
  [].forEach.call($('section-dokumen').querySelectorAll('[data-dk]'), function (b) { b.onclick = function () { go(b.getAttribute('data-dk')); }; });
}
