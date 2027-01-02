/* AMBULATORY DEPT — Chief MODUL C: Penanggung jawab & Kepala Poli — dashboard, jadwal, kehadiran, data master, pengumuman, pengaturan */

var _showLogin0 = showLogin;
showLogin = function (m) { CH.landed = false; CH.bust(); S.petugas = null; S.poli = null; return _showLogin0(m); };

/* ---------- Dashboard ---------- */
function render_dash() {
  var box = $('section-dash');
  if (!box.innerHTML) box.innerHTML = CH.pageHead('Dashboard', '') + '<div id="dashBody">' + CH.skel() + '</div>';
  CH.read('chDashboard', [], function (d) {
    var el = $('dashBody'); if (!el) return;
    var k = d.ketepatan, h = '<div class="grid cols-4 mb-3" style="grid-template-columns:repeat(auto-fit,minmax(150px,1fr))">' +
      CH.kpi('Sesi tanpa petugas', d.sesiTanpaPetugas, 'hari ini', d.sesiTanpaPetugas ? 'danger' : '') +
      CH.kpi('Laporan belum masuk', (d.laporanBelum || []).length, 'hari ini', (d.laporanBelum || []).length ? 'gold' : '') +
      CH.kpi('Dokter tepat waktu', k.persen === null ? '–' : k.persen + '%', 'rata-rata terlambat ' + k.rataTerlambat + ' mnt (toleransi ' + k.toleransi + ')') +
      CH.kpi('Alat rusak', d.alatRusak, d.alatMenghambat + ' menghambat layanan', d.alatMenghambat ? 'danger' : '') +
      (d.komplainTerbuka !== undefined ? CH.kpi('Komplain terbuka', d.komplainTerbuka, 'belum selesai', d.komplainTerbuka ? 'gold' : '') : '') + '</div>';
    var poli = Object.keys(d.dinas).sort();
    h += '<div class="grid cols-2 mb-3"><div class="card"><h6 class="mb-2">Petugas dinas hari ini (' + esc(CH.hariTgl(d.tanggal)) + ')</h6>' +
      (poli.length ? poli.map(function (p) { return '<div class="mb-2"><b>' + esc(p) + '</b>' + d.dinas[p].map(function (s) { return '<div class="small">' + esc(s.jam) + ' • ' + esc(s.dokter || '—') + ' → ' + (s.petugas.length ? esc(s.petugas.join(', ')) : '<span style="color:var(--danger)">belum ada petugas</span>') + '</div>'; }).join('') + '</div>'; }).join('') : CH.empty('Belum ada jadwal hari ini.')) + '</div>' +
      '<div class="card"><h6 class="mb-2">Laporan belum masuk</h6>' + CH.table([{ h: 'Poli', k: 'poli' }, { h: 'Dokter', k: 'dokter' }, { h: 'Jam', k: 'jam' }], d.laporanBelum, { empty: 'Semua sesi hari ini sudah dilaporkan.' }) + '</div></div>';
    h += '<div class="grid cols-2"><div class="card"><h6 class="mb-2">Capaian indikator mutu</h6>' + CH.table([{ h: 'Indikator', k: 'nama' }, { h: 'Target', f: function (r) { return r.target === '' ? '<span class="muted">belum diatur</span>' : esc(r.arah + ' ' + r.target); } }, { h: 'Periode', k: 'periode' }, { h: 'Hasil', f: function (r) { return r.hasil === '' ? '–' : CH.badge(r.hasil + '%', capOk(r) ? 'b-green' : 'b-gold'); } }], d.capaian, { empty: 'Belum ada indikator.' }) + '</div>' +
      '<div class="card"><h6 class="mb-2">SIP petugas habis ≤ 90 hari</h6>' + CH.table([{ h: 'Nama', k: 'nama' }, { h: 'Berlaku s.d.', f: function (r) { return esc(CH.fmtTgl(r.sampai)); } }, { h: 'Status', f: function (r) { return r.lewat ? CH.badge('Sudah lewat', 'b-red') : CH.badge('Segera habis', 'b-gold'); } }], d.sip, { empty: 'Tidak ada SIP yang akan habis.' }) + '</div></div>';
    el.innerHTML = h + (isAdmin() ? '<div id="dashLap" class="mt-3"></div>' : '');
    if (isAdmin()) dashLaporan();
  }, { ttl: 15000 });
}
/* ---------- Dashboard: ringkasan semua laporan (Kepala Poli) ---------- */
CH.dlBulan = '';
function dashLaporan() {
  var box = $('dashLap'); if (!box) return;
  var bln = CH.dlBulan || todayISO().substring(0, 7);
  if (!box.innerHTML) box.innerHTML = '<div class="row-flex between mb-2" style="flex-wrap:wrap;gap:8px"><h6>Ringkasan laporan</h6><div class="row-flex" style="gap:8px"><label class="small muted" for="dlBln">Bulan</label><input class="input" type="month" id="dlBln" value="' + bln + '" style="width:auto"></div></div><div id="dlBody">' + CH.skel() + '</div>';
  $('dlBln').onchange = function () { CH.dlBulan = this.value || bln; $('dlBody').innerHTML = CH.skel(); dashLaporan(); };
  CH.read('chDashLaporan', [bln], function (d) {
    var el = $('dlBody'); if (!el) return;
    var T = d.harian.total, K = d.kunjungan, R = d.rehab, pp = function (v) { return v === null || v === undefined ? '–' : v; };
    var kp = function (a, b) { var x = pp(a); return b === null || b === undefined || a === null ? x : x + ' (bln lalu ' + b + ')'; };
    var h = '<div class="card mb-3"><div class="row-flex between mb-2" style="flex-wrap:wrap;gap:8px"><b>Laporan Harian Poli</b><button class="btn sm" type="button" data-dgo="rekap">Rekap lengkap</button></div>' +
      '<div class="grid" style="grid-template-columns:repeat(auto-fit,minmax(120px,1fr));gap:8px">' + [['Laporan masuk', T.laporan], ['Pasien daftar', T.daftar], ['Pasien datang', T.datang], ['Baru', T.baru], ['Lama', T.lama], ['Laki-laki', T.laki], ['Perempuan', T.perempuan], ['Tunai', T.tunai], ['BPJS', T.bpjs], ['Asuransi lain', T.asuransi], ['Rawat luka', T.rawat_luka], ['PRB', T.prb], ['Iter', T.iter]].map(function (x) { return CH.kpi(x[0], x[1]); }).join('') + '</div>' +
      (d.harian.tren.length ? '<h6 class="mt-3 mb-2">Pasien datang per hari</h6>' + CH.bars(d.harian.tren.map(function (x) { return { l: x.tanggal.substring(8), v: x.datang }; }), { label: 'Tren pasien datang' }) : '') +
      '<div class="grid cols-2 mt-3"><div><h6 class="mb-2">Per poli</h6>' + CH.table([{ h: 'Poli', k: 'nama' }, { h: 'Laporan', k: 'laporan', r: 1 }, { h: 'Datang', k: 'datang', r: 1 }], d.harian.perPoli, { empty: 'Belum ada laporan bulan ini.' }) + '</div>' +
      '<div><h6 class="mb-2">Per dokter</h6>' + CH.table([{ h: 'Dokter', k: 'nama' }, { h: 'Datang', k: 'datang', r: 1 }, { h: '% tepat', r: 1, f: function (r) { return r.persenTepat === null ? '–' : r.persenTepat + '%'; } }], d.harian.perDokter, { empty: 'Belum ada laporan bulan ini.' }) + '</div></div></div>';
    h += '<div class="grid cols-2 mb-3"><div class="card"><b>Rehab Medik Harian</b><div class="grid mt-2" style="grid-template-columns:repeat(2,1fr);gap:8px">' + CH.kpi('Total kunjungan', R.total) + CH.kpi('Hari terisi', R.hariIsi) + '</div>' +
      '<div class="mt-2">' + CH.table([{ h: 'Ruangan', k: 'ruangan' }, { h: 'Jumlah', k: 'jumlah', r: 1 }], R.perRuangan, { empty: 'Belum ada laporan rehab bulan ini.' }) + '</div></div>' +
      '<div class="card"><div class="row-flex between"><b>Kunjungan bulanan</b><button class="btn sm" type="button" data-dgo="kunjungan">Detail</button></div>' +
      (K.ini && K.ini.total !== null ? '<div class="grid mt-2" style="grid-template-columns:repeat(2,1fr);gap:8px">' + CH.kpi('Total', K.ini.total, K.lalu && K.lalu.total !== null ? 'bulan lalu ' + K.lalu.total : '') + CH.kpi('Tunai / umum', K.ini.umum) + CH.kpi('BPJS', K.ini.bpjs) + CH.kpi('Asuransi lain', K.ini.lain) + '</div>' : '<div class="small muted mt-2">Belum ada data kunjungan bulan ini.</div>') +
      '<div class="small mt-2">Poli Exclusive bulan ini: <b>' + pp(K.ini && K.ini.poli_exclusive) + '</b>' + (K.exclusive && K.exclusive.target ? ' • capaian tahun ini ' + K.exclusive.total + ' / target ' + K.exclusive.target + (K.exclusive.persen !== null ? ' (' + K.exclusive.persen + '%)' : '') : '') + '</div>' +
      '<div class="row-flex mt-2" style="gap:8px;flex-wrap:wrap"><button class="btn sm" type="button" id="dlPx">' + ic('lock', 14) + ' Data dari aplikasi Poli Exclusive</button><button class="btn sm" type="button" data-dgo="px">Buka detail</button></div><div id="dlPxOut" class="small mt-2"></div></div></div>';
    h += '<div class="grid cols-3" style="grid-template-columns:repeat(auto-fit,minmax(150px,1fr))">' + CH.kpi('Komplain bulan ini', d.lain.komplainBulanIni, d.lain.komplainTerbuka + ' masih terbuka') + CH.kpi('Alat rusak (belum selesai)', d.lain.alatRusak) + '</div>';
    el.innerHTML = h;
    [].forEach.call(el.querySelectorAll('[data-dgo]'), function (b) { b.onclick = function () { go(b.getAttribute('data-dgo')); }; });
    $('dlPx').onclick = function () {
      var b = this, o = $('dlPxOut'), a = d.dari, z = d.sampai; o.innerHTML = '<span class="muted">Mengambil…</span>'; b.disabled = true;
      call('chPxFetch', [a, z, false], function (r) { b.disabled = false; o.innerHTML = 'Pendaftaran di aplikasi Poli Exclusive (' + esc(CH.fmtTgl(a)) + ' – ' + esc(CH.fmtTgl(z)) + '): <b>' + (r.jumlah !== undefined ? r.jumlah : r.rows.length) + '</b> baris. <span class="tiny muted">Diambil ' + esc(String(r.waktu).replace('T', ' ')) + '</span>'; }, function (m) { b.disabled = false; o.innerHTML = '<div class="alert err">' + esc(m) + '</div>'; });
    };
  }, { ttl: 15000 });
}
function capOk(r) { if (r.target === '' || r.hasil === '') return true; return r.arah === '<=' ? Number(r.hasil) <= Number(r.target) : Number(r.hasil) >= Number(r.target); }

/* ---------- Jadwal mingguan ---------- */
CH.wk = null;
function render_jwd() {
  CH.ref(function () {
    CH.wk = CH.wk || CH.monday(todayISO());
    var box = $('section-jwd');
    box.innerHTML = CH.pageHead('Jadwal Mingguan', 'Senin–Sabtu. Tempatkan petugas pada tiap sesi praktik dokter.',
      '<button class="btn sm" id="wkPrev">&larr;</button><b id="wkLabel"></b><button class="btn sm" id="wkNext">&rarr;</button><button class="btn sm" id="wkNow">Minggu ini</button>' +
      '<button class="btn sm" id="wkCopy">' + ic('copy', 14) + ' Salin minggu lalu</button><button class="btn sm" id="wkFill">' + ic('refresh', 14) + ' Isi dari jadwal dokter</button><button class="btn sm primary" id="wkAdd">' + ic('plus', 14) + ' Susun jadwal per hari</button>') + '<div id="wkWarn"></div><div id="wkGrid">' + CH.skel() + '</div>';
    $('wkPrev').onclick = function () { CH.wk = CH.addDays(CH.wk, -7); render_jwd(); }; $('wkNext').onclick = function () { CH.wk = CH.addDays(CH.wk, 7); render_jwd(); };
    $('wkNow').onclick = function () { CH.wk = CH.monday(todayISO()); render_jwd(); };
    $('wkCopy').onclick = function () { confirmBox('Salin semua sesi minggu ' + CH.fmtTgl(CH.addDays(CH.wk, -7)) + ' ke minggu ini? Sesi yang sudah ada dilewati.', function () { CH.write('chSalinMinggu', [CH.addDays(CH.wk, -7), CH.wk], function (d, r) { toast('Selesai', r.message || '', 'ok'); render_jwd(); }, null, $('wkCopy')); }); };
    $('wkFill').onclick = function () { CH.write('chBuatDariDokter', [CH.wk], function (d, r) { toast('Selesai', r.message || ''); render_jwd(); }, null, $('wkFill')); };
    $('wkAdd').onclick = function () { var t = todayISO(); jwdHari(t >= CH.wk && t <= CH.addDays(CH.wk, 5) ? t : CH.wk); };
    jwdLoad();
  });
}
function jwdLoad() {
  CH.read('chJadwalMinggu', [CH.wk], function (w) {
    var g = $('wkGrid'); if (!g) return; S.jwd = w;
    $('wkLabel').textContent = CH.fmtTgl(w.senin) + ' – ' + CH.fmtTgl(CH.addDays(w.senin, 5));
    var pm = {}; (S.poli || []).forEach(function (p) { pm[p.id] = p; }); var pt = {}; (S.petugas || []).forEach(function (p) { pt[p.id] = p; });
    var hd = {}; w.kehadiran.forEach(function (k) { (hd[k.id_jadwal] = hd[k.id_jadwal] || []).push(k); });
    var h = '<div class="grid" style="grid-template-columns:repeat(auto-fit,minmax(230px,1fr));gap:10px">';
    for (var i = 0; i < 6; i++) {
      var t = CH.addDays(w.senin, i), ss = w.jadwal.filter(function (j) { return j.tanggal === t; }).sort(function (a, b) { return (a.jam_mulai || '').localeCompare(b.jam_mulai || ''); });
      var lib = (w.dokterHari[t] || []).filter(function (d) { return d.libur; });
      h += '<div class="card flat"><div class="row-flex between mb-2"><b>' + esc(CH.hariTgl(t).split(',')[0]) + '</b><span class="tiny muted">' + esc(CH.fmtTgl(t)) + '</span></div>' +
        (ss.length ? ss.map(function (j) {
          var names = j.id_petugas.split(',').filter(String).map(function (id) { return pt[id] ? (pt[id].panggilan || pt[id].nama) : '?'; });
          var dobel = w.peringatan.some(function (x) { return x.jadwal.indexOf(j.id) >= 0; });
          return '<div class="card mb-2" style="padding:8px;cursor:pointer;' + (dobel ? 'border-color:var(--danger)' : '') + '" data-jw="' + esc(j.id) + '"><div class="small"><b>' + esc(pm[j.id_poli] ? pm[j.id_poli].nama : '?') + '</b> • ' + esc(j.jam_mulai || '') + (j.jam_selesai ? '–' + esc(j.jam_selesai) : '') + '</div>' +
            '<div class="small"' + (j.cuti ? ' style="text-decoration:line-through;color:var(--danger)"' : '') + '>' + esc(j.nama_dokter || '—') + '</div>' + (j.cuti ? '<div class="tiny" style="color:var(--danger);font-weight:600">CUTI s.d. ' + esc(CH.fmtTgl(j.cuti.sampai)) + (j.cuti.pengganti ? ' • pengganti: ' + esc(j.cuti.pengganti) : '') + '</div>' : '') + '<div class="tiny ' + (names.length ? '' : 'muted') + '" style="' + (names.length ? '' : 'color:var(--danger)') + '">' + (names.length ? esc(names.join(', ')) : 'belum ada petugas') + '</div>' + (dobel ? '<div class="tiny" style="color:var(--danger)">Petugas rangkap pada jam sama</div>' : '') + '</div>';
        }).join('') : '<div class="tiny muted">Tidak ada sesi.</div>') + (lib.length ? '<div class="tiny mt-1">' + lib.map(function (d) { return CH.badge('Libur: ' + d.nama_dokter, 'b-gold'); }).join(' ') + '</div>' : '') +
        '<button class="btn sm mt-1" type="button" data-addday="' + t + '">' + ic('plus', 12) + '</button></div>';
    }
    g.innerHTML = h + '</div>';
    $('wkWarn').innerHTML = w.peringatan.length ? '<div class="alert warn mb-2">' + ic('alert') + '<div>Peringatan: ' + w.peringatan.map(function (x) { return esc((pt[x.id_petugas] ? pt[x.id_petugas].nama : '?') + ' dijadwalkan rangkap pada ' + CH.fmtTgl(x.tanggal)); }).join('; ') + '.</div></div>' : '';
    [].forEach.call(g.querySelectorAll('[data-jw]'), function (el) { el.onclick = function () { jwdEdit(w.jadwal.filter(function (j) { return j.id === el.getAttribute('data-jw'); })[0]); }; });
    [].forEach.call(g.querySelectorAll('[data-addday]'), function (el) { el.onclick = function () { jwdHari(el.getAttribute('data-addday')); }; });
  }, { ttl: 8000 });
}
function jwdEdit(j, tgl) {
  var days = []; for (var i = 0; i < 6; i++) { var t = CH.addDays(CH.wk, i); days.push([t, CH.hariTgl(t)]); }
  var docs = j ? CH.dokterDiPoli(j.id_poli) : [];
  var v = j || { tanggal: tgl || days[0][0] };
  var del = j ? '<button class="btn danger" type="button" id="jwDel" style="margin-right:auto">Hapus sesi</button>' : '';
  CH.form(j ? 'Ubah sesi' : 'Sesi baru', [
    { k: 'tanggal', label: 'Hari', type: 'select', opts: days, req: true },
    { k: 'id_poli', label: 'Poli / layanan', type: 'select', opts: (S.poli || []).map(function (p) { return [p.id, p.nama]; }), empty: '— pilih —', req: true },
    { k: 'nama_dokter', label: 'Dokter', type: 'select', opts: docs, empty: '— tanpa dokter (tugas) —' },
    { k: 'jam_mulai', label: 'Jam mulai', type: 'time' }, { k: 'jam_selesai', label: 'Jam selesai', type: 'time' },
    { k: 'id_petugas', label: 'Petugas (boleh lebih dari satu)', type: 'multi', opts: (S.petugas || []).map(function (p) { return [p.id, p.nama]; }), w: 2 },
    { k: 'catatan', label: 'Catatan', w: 2 }
  ], v, function (o, done, btn) {
    var dk = ((S.dokterPoli || {})[o.id_poli] || []).filter(function (d) { return d.nama === o.nama_dokter; })[0];
    var obj = { id: j ? j.id : '', tanggal: o.tanggal, id_poli: o.id_poli, nama_dokter: o.nama_dokter, id_dokter: dk ? dk.id : '', jam_mulai: o.jam_mulai, jam_selesai: o.jam_selesai, id_petugas: o.id_petugas, jam_datang_rencana: j ? j.jam_datang_rencana : '', catatan: o.catatan };
    CH.write('chSave', ['Jadwal', obj], function () { done(); render_jwd(); }, function (m) { done(m); }, btn);
  }, { extra: del });
  $('chf_id_poli').onchange = function () { var cur = $('chf_nama_dokter').value; $('chf_nama_dokter').innerHTML = CH.opt(CH.dokterDiPoli(this.value), cur, this.value ? '— tanpa dokter (tugas) —' : '— pilih poli dulu —'); };
  if (!j) $('chf_nama_dokter').innerHTML = CH.opt([], '', '— pilih poli dulu —');
  if (j) $('jwDel').onclick = function () { confirmBox('Hapus sesi ini?', function () { CH.write('chRemove', ['Jadwal', j.id], function () { $('chFormModal').classList.remove('open'); render_jwd(); }); }); };
}

/* ---------- Susun jadwal satu hari sekaligus (v2.9.0) ---------- */
function jwdHari(tgl) {
  var w = S.jwd || { jadwal: [], dokterHari: {} }, days = []; for (var i = 0; i < 6; i++) { var t = CH.addDays(CH.wk, i); days.push([t, CH.hariTgl(t)]); }
  var m = $('chFormModal'); if (!m) { m = document.createElement('div'); m.className = 'modal top'; m.id = 'chFormModal'; document.body.appendChild(m); }
  var st = { tgl: tgl, hapus: [], n: 0, pk: {} };
  m.innerHTML = '<div class="modal-box wide"><div class="modal-head"><h5>Susun jadwal satu hari</h5><button class="btn sm icon" type="button" id="hrX">' + ic('x', 14) + '</button></div><div class="modal-body">' +
    '<div class="row-flex mb-2" style="gap:8px;flex-wrap:wrap;align-items:flex-end"><div class="field" style="margin:0"><label>Hari</label><select class="input" id="hrTgl">' + CH.opt(days, tgl, null) + '</select></div><button class="btn sm" type="button" id="hrIsi">' + ic('refresh', 14) + ' Isi dari jadwal dokter</button><button class="btn sm" type="button" id="hrTambah">' + ic('plus', 14) + ' Tambah baris</button></div>' +
    '<div class="tiny muted mb-2">Lengkapi semua sesi dan petugas untuk hari ini, lalu tekan Simpan sekali. Tidak ada yang tersimpan sebelum Simpan ditekan.</div><div id="hrRows"></div><div id="chFormErr" class="alert err hidden mt-2"></div></div>' +
    '<div class="modal-foot"><button class="btn" type="button" id="hrNo">Batal</button><button class="btn primary" type="button" id="hrSimpan">Simpan hari ini</button></div></div>';
  m.classList.add('open');
  var rowsEl = $('hrRows');
  function tambah(r) {
    r = r || {}; var k = ++st.n, poliOpts = (S.poli || []).filter(function (p) { return p.status !== 'nonaktif'; }).map(function (p) { return [p.id, p.nama]; });
    var d = document.createElement('div'); d.className = 'card mb-2'; d.setAttribute('data-hr', k); d.setAttribute('data-id', r.id || ''); d.style.padding = '10px';
    d.innerHTML = '<div class="grid cols-2" style="gap:8px"><div class="field" style="margin:0"><label>Poli / layanan</label><select class="input" data-f="poli">' + CH.opt(poliOpts, r.id_poli || '', '— pilih —') + '</select></div>' +
      '<div class="field" style="margin:0"><label>Dokter</label><select class="input" data-f="dok">' + CH.opt(r.id_poli ? CH.dokterDiPoli(r.id_poli) : [], r.nama_dokter || '', r.id_poli ? '— tanpa dokter (tugas) —' : '— pilih poli dulu —') + '</select></div>' +
      '<div class="field" style="margin:0"><label>Jam mulai</label><input class="input" type="time" data-f="jm" value="' + esc(r.jam_mulai || '') + '"></div><div class="field" style="margin:0"><label>Jam selesai</label><input class="input" type="time" data-f="js" value="' + esc(r.jam_selesai || '') + '"></div></div>' +
      '<div class="field mt-2" style="margin-bottom:0"><label>Petugas (boleh lebih dari satu)</label><div id="hrPt' + k + '"></div></div>' +
      '<div class="row-flex mt-2" style="justify-content:flex-end"><button class="btn sm danger" type="button" data-del>' + ic('x', 12) + ' Hapus baris</button></div>';
    rowsEl.appendChild(d);
    st.pk[k] = CH.picker('hrPt' + k, (S.petugas || []).map(function (p) { return [p.id, p.panggilan || p.nama]; }), String(r.id_petugas || '').split(',').filter(String), 0);
    var ps = d.querySelector('[data-f="poli"]'), ds = d.querySelector('[data-f="dok"]');
    ps.onchange = function () { ds.innerHTML = CH.opt(ps.value ? CH.dokterDiPoli(ps.value) : [], '', ps.value ? '— tanpa dokter (tugas) —' : '— pilih poli dulu —'); };
    d.querySelector('[data-del]').onclick = function () { var id = d.getAttribute('data-id'); if (id) st.hapus.push(id); delete st.pk[k]; d.remove(); };
  }
  function muat(t) {
    rowsEl.innerHTML = ''; st.hapus = []; st.pk = {}; st.tgl = t;
    var ada = (w.jadwal || []).filter(function (j) { return j.tanggal === t; }).sort(function (a, b) { return (a.jam_mulai || '').localeCompare(b.jam_mulai || ''); });
    if (!ada.length) isi(t, true); else ada.forEach(tambah);
  }
  function isi(t, diam) {
    var ada = {}; [].forEach.call(rowsEl.querySelectorAll('[data-hr]'), function (d) { ada[[d.querySelector('[data-f="poli"]').value, d.querySelector('[data-f="dok"]').value, d.querySelector('[data-f="jm"]').value].join('|')] = 1; });
    var n = 0; ((w.dokterHari || {})[t] || []).forEach(function (x) {
      if (x.libur) return; var nm = x.pengganti || x.nama_dokter, k = [x.id_poli, nm, x.jam_mulai].join('|'); if (ada[k]) return;
      tambah({ id_poli: x.id_poli, nama_dokter: nm, jam_mulai: x.jam_mulai, jam_selesai: x.jam_selesai }); n++;
    });
    if (!diam) toast(n ? n + ' baris ditambahkan' : 'Tidak ada tambahan', n ? 'Lengkapi petugasnya.' : 'Semua jadwal dokter hari ini sudah ada di daftar.', n ? 'ok' : 'info');
  }
  $('hrTgl').onchange = function () { if (rowsEl.children.length && !confirm('Ganti hari? Isian yang belum disimpan akan hilang.')) { this.value = st.tgl; return; } muat(this.value); };
  $('hrIsi').onclick = function () { isi(st.tgl); }; $('hrTambah').onclick = function () { tambah(); };
  var tutup = function () { m.classList.remove('open'); }; $('hrX').onclick = tutup; $('hrNo').onclick = tutup;
  $('hrSimpan').onclick = function () {
    var rows = [].map.call(rowsEl.querySelectorAll('[data-hr]'), function (d) {
      var k = d.getAttribute('data-hr'), poli = d.querySelector('[data-f="poli"]').value, nm = d.querySelector('[data-f="dok"]').value, dk = ((S.dokterPoli || {})[poli] || []).filter(function (x) { return x.nama === nm; })[0];
      return { id: d.getAttribute('data-id'), id_poli: poli, nama_dokter: nm, id_dokter: dk ? dk.id : '', jam_mulai: d.querySelector('[data-f="jm"]').value, jam_selesai: d.querySelector('[data-f="js"]').value, id_petugas: (st.pk[k] ? st.pk[k].get() : []).join(',') };
    });
    CH.write('chSimpanHari', [st.tgl, rows, st.hapus], function (r, rr) { toast('Tersimpan', rr.message || ''); tutup(); render_jwd(); }, function (msg) { var e = $('chFormErr'); e.textContent = msg; e.classList.remove('hidden'); }, $('hrSimpan'), 'Menyimpan…');
  };
  muat(tgl);
}

/* ---------- Laporan Harian lengkap + kirim JPG ke grup (v2.9.0) ---------- */
CH.lh = CH.lh || { tgl: '', data: null };
function render_lapharian() {
  var c = CH.lh; if (!c.tgl) c.tgl = todayISO();
  $('section-lapharian').innerHTML = CH.pageHead('Laporan Harian', 'Semua poli, Poli Exclusive, Vaksin, dan rehab medik pada satu tanggal.') +
    '<div class="card mb-3"><div class="row-flex" style="gap:8px;flex-wrap:wrap;align-items:flex-end"><button class="btn" id="lhPrev">‹</button><div class="field" style="margin:0"><label>Tanggal</label><input class="input" type="date" id="lhTgl" value="' + c.tgl + '"></div><button class="btn" id="lhNext">›</button><button class="btn" id="lhNow">Hari ini</button><span style="flex:1"></span>' +
    '<button class="btn primary" id="lhShare">' + ic('send', 14) + ' Kirim JPG ke grup</button><button class="btn" id="lhDl">' + ic('download', 14) + ' Unduh JPG</button></div></div><div id="lhWarn"></div><div class="card" id="lhOut" style="overflow:auto;padding:8px">' + CH.skel() + '</div>';
  var muat = function () { c.tgl = $('lhTgl').value || todayISO(); $('lhOut').innerHTML = CH.skel(); CH.read('chLapHarian', [c.tgl], function (d) { c.data = d; lhGambar(); }, { ttl: 5000 }); };
  $('lhTgl').onchange = muat; $('lhPrev').onclick = function () { $('lhTgl').value = CH.addDays($('lhTgl').value, -1); muat(); }; $('lhNext').onclick = function () { $('lhTgl').value = CH.addDays($('lhTgl').value, 1); muat(); }; $('lhNow').onclick = function () { $('lhTgl').value = todayISO(); muat(); };
  $('lhShare').onclick = function () { lhKirim(true); }; $('lhDl').onclick = function () { lhKirim(false); };
  muat();
}
function lhGambar() {
  var d = CH.lh.data, el = $('lhOut'); if (!el || !d) return;
  var w = [];
  if (!d.px.ada) w.push('Poli Exclusive tidak terbaca (' + d.px.pesan + ') — dianggap 0.'); if (!d.vaksin.ada) w.push('Vaksin tidak terbaca (' + d.vaksin.pesan + ') — dianggap 0.');
  if (d.belumLapor.length) w.push('Belum ada laporan: ' + d.belumLapor.map(function (x) { return x.poli + ' – ' + x.dokter; }).join('; ') + '.');
  $('lhWarn').innerHTML = w.length ? '<div class="alert warn mb-3">' + ic('alert') + '<div>' + w.map(esc).join('<br>') + '</div></div>' : '';
  if (!d.baris.length && !d.px.jumlah && !d.vaksin.jumlah && !d.rehab.total) { el.innerHTML = CH.empty('Belum ada laporan pada ' + CH.fmtTgl(d.tanggal) + '.'); return; }
  el.innerHTML = '<img alt="Laporan harian" style="max-width:100%;height:auto;display:block;margin:auto" src="' + lhCanvas(d).toDataURL('image/jpeg', .92) + '">';
}
function lhCanvas(d) {
  var scale = 2, cols = [140, 140, 70, 70, 170, 44, 44, 44, 44, 44, 44, 48, 48, 58, 48, 44, 44], W = 0; cols.forEach(function (x) { W += x; });
  var RH = 26, nRow = d.baris.length + 2, extra = 70 + (d.rehab.perRuangan.length ? 26 : 0);
  var H = 44 + RH * 2 + nRow * RH + RH + extra, cv = document.createElement('canvas'); cv.width = W * scale; cv.height = H * scale;
  var g = cv.getContext('2d'); g.scale(scale, scale); g.textBaseline = 'middle'; g.fillStyle = '#fff'; g.fillRect(0, 0, W, H);
  var X = [0]; cols.forEach(function (x, i) { X.push(X[i] + x); });
  var cell = function (i, y, txt, o) {
    o = o || {}; var x = X[i], w = (o.span ? X[i + o.span] - X[i] : cols[i]);
    if (o.bg) { g.fillStyle = o.bg; g.fillRect(x, y, w, RH); }
    g.strokeStyle = '#7f7f7f'; g.lineWidth = .6; g.strokeRect(x + .3, y + .3, w - .6, RH - .6);
    if (txt === '' || txt == null) return;
    g.font = (o.bold ? 'bold ' : '') + (o.size || 11) + 'px Arial,sans-serif'; g.fillStyle = o.color || '#111'; g.textAlign = o.left ? 'left' : 'center';
    var s = String(txt); while (g.measureText(s).width > w - 6 && s.length > 3) s = s.slice(0, -2) + '…';
    g.fillText(s, o.left ? x + 5 : x + w / 2, y + RH / 2 + .5);
  };
  g.fillStyle = '#0b1b2e'; g.fillRect(0, 0, W, 40); g.fillStyle = '#fff'; g.font = 'bold 16px Arial'; g.textAlign = 'left';
  g.fillText('LAPORAN HARIAN POLIKLINIK RAWAT JALAN — ' + d.hari.toUpperCase() + ', ' + CH.fmtTgl(d.tanggal).toUpperCase(), 14, 20);
  g.fillStyle = '#c9a24a'; g.fillRect(0, 40, W, 3);
  var y = 44, HB = '#dbe5f1';
  ['LAYANAN / POLI', 'DOKTER', 'JAM PRAKTIK', 'JAM DATANG'].forEach(function (t, i) { cell(i, y, t, { bold: true, size: 9, bg: HB }); }); cell(4, y, 'KETERANGAN', { bold: true, size: 9, bg: HB });
  ['DAFTAR', 'DATANG', 'BARU', 'LAMA', 'L', 'P', 'TUNAI', 'BPJS', 'ASURANSI', 'R. LUKA', 'PRB', 'ITER'].forEach(function (t, i) { cell(5 + i, y, t, { bold: true, size: 8.5, bg: HB }); });
  y += RH;
  var num = function (yy, r, bg, bold) { ['daftar', 'datang', 'baru', 'lama', 'laki', 'perempuan', 'tunai', 'bpjs', 'asuransi', 'rawat_luka', 'prb', 'iter'].forEach(function (k, i) { cell(5 + i, yy, r[k] === undefined || r[k] === null ? '–' : r[k], { bg: bg, bold: bold }); }); };
  d.baris.forEach(function (r) {
    var t = r.status === 'Terlambat', ok = r.status === 'Tepat waktu', bg = t ? '#ffc7ce' : (ok ? '#c6efce' : '#f2f2f2'), co = t ? '#9c0006' : (ok ? '#006100' : '#555');
    cell(0, y, r.nama, { left: true, bold: true, size: 10 }); cell(1, y, r.dokter || '–', { left: true, size: 10 }); cell(2, y, r.praktik ? r.praktik.replace(':', '.') : '–', { bg: '#fff' });
    cell(3, y, r.datang_jam ? r.datang_jam.replace(':', '.') : '–', { bg: bg, color: co, bold: true });
    cell(4, y, t ? (r.catatan || ('Terlambat +' + r.menit + ' mnt')) : (r.status || '–'), { bg: bg, color: co, bold: !t, left: t, size: 9.5 }); num(y, r, '#fff'); y += RH;
  });
  var spasi = function (nm, jml, ada, rinci) { cell(0, y, nm, { left: true, bold: true, size: 10 }); cell(1, y, '–', { left: true }); cell(2, y, '–'); cell(3, y, '–'); cell(4, y, ada ? '' : 'tidak terbaca', { size: 9, color: '#9c0006' }); num(y, rinci || { datang: jml }, '#fff'); y += RH; };
  spasi('Poli Exclusive', d.px.jumlah, d.px.ada, d.px.rinci); spasi('Vaksin Internasional', d.vaksin.jumlah, d.vaksin.ada, d.vaksin.rinci);
  var T = d.total; cell(0, y, 'TOTAL', { bold: true, bg: '#ffe699', span: 5, size: 12 }); num(y, T, '#ffe699', true); y += RH + 8;
  g.textAlign = 'left'; g.fillStyle = '#111'; g.font = 'bold 12px Arial';
  g.fillText('Rehab Medik rawat inap: ' + d.rehab.total + ' pasien' + (d.rehab.diisi ? '' : ' (belum diisi)'), 6, y + 8);
  if (d.rehab.perRuangan.length) { g.font = '11px Arial'; g.fillStyle = '#333'; g.fillText(d.rehab.perRuangan.map(function (r) { return r.ruangan + ' ' + r.jumlah; }).join('  •  '), 6, y + 28); y += 26; }
  g.font = 'bold 13px Arial'; g.fillStyle = '#0b1b2e'; g.fillText('TOTAL PASIEN (rawat jalan + exclusive + vaksin + rehab): ' + d.totalSemua, 6, y + 32);
  g.fillStyle = '#666'; g.font = '10px Arial'; g.fillText('Hijau = tepat waktu • Merah = terlambat, keterangan diisi catatan laporan (toleransi ' + d.toleransi + ' menit, hanya poli spesialis) • Poli Exclusive & Vaksin: rekap jumlah pasien saja, tanpa nama', 6, H - 10);
  return cv;
}
function lhKirim(bagikan) {
  var c = CH.lh; if (!c.data) return;
  var cv = lhCanvas(c.data), nm = 'Laporan_Harian_' + c.tgl + '.jpg';
  cv.toBlob(function (bl) {
    var file = new File([bl], nm, { type: 'image/jpeg' });
    if (bagikan && navigator.canShare && navigator.canShare({ files: [file] })) { navigator.share({ files: [file], title: 'Laporan Harian ' + CH.fmtTgl(c.tgl) }).catch(function () { }); return; }
    var a = document.createElement('a'); a.href = URL.createObjectURL(bl); a.download = nm; document.body.appendChild(a); a.click(); setTimeout(function () { URL.revokeObjectURL(a.href); a.remove(); }, 800);
    if (bagikan) toast('Gambar diunduh', 'Perangkat ini tidak bisa membagikan langsung; kirim gambar yang baru diunduh ke grup.', 'info');
  }, 'image/jpeg', .92);
}

/* ---------- Ketepatan jam praktik dokter (kehadiran petugas memakai absensi rumah sakit, tidak dicatat di sini) ---------- */
function render_hadir() {
  CH.ref(function () {
    var box = $('section-hadir');
    box.innerHTML = CH.pageHead('Ketepatan Dokter', 'Ketepatan jam praktik dokter spesialis dihitung dari laporan harian (layanan non-spesialis tidak dihitung; toleransi ' + (S.toleransi || 60) + ' menit).') +
      '<div class="card"><div class="row-flex between mb-2"><h6>Ketepatan jam praktik dokter</h6><div class="row-flex" style="gap:8px"><input class="input" type="date" id="ktDari"><input class="input" type="date" id="ktSampai"><button class="btn sm" id="ktGo">Tampilkan</button></div></div><div id="ktBody"></div></div>';
    var t = todayISO(); $('ktDari').value = t.substring(0, 8) + '01'; $('ktSampai').value = t; $('ktGo').onclick = ktLoad; ktLoad();
  });
}
function ktLoad() {
  call('chRekap', [{ dari: $('ktDari').value, sampai: $('ktSampai').value }], function (d) {
    $('ktBody').innerHTML = CH.table([{ h: 'Dokter', k: 'nama' }, { h: 'Laporan', k: 'laporan', r: 1 }, { h: 'Terukur', k: 'ukur', r: 1 }, { h: '% tepat waktu', r: 1, f: function (r) { return r.persenTepat === null ? '–' : r.persenTepat + '%'; } }, { h: 'Rata-rata terlambat (mnt)', r: 1, f: function (r) { return r.rataMenit === null ? '–' : r.rataMenit; } }], d.perDokter, { empty: 'Belum ada laporan pada rentang ini.' });
  });
}

/* ---------- Kelola pengumuman + daftar baca ---------- */
function render_pgm() {
  var box = $('section-pgm');
  box.innerHTML = CH.pageHead('Kelola Pengumuman', 'Pengumuman dibaca staf lewat tautan; daftar baca menunjukkan siapa yang belum membaca.', '<button class="btn primary sm" id="pgNew">' + ic('plus', 14) + ' Pengumuman baru</button>') + '<div id="pgList">' + CH.skel() + '</div>';
  $('pgNew').onclick = function () { pgEdit(null); };
  CH.read('chList', ['Pengumuman'], function (rows) {
    var el = $('pgList'); if (!el) return; var today = todayISO();
    el.innerHTML = CH.table([{ h: 'Judul', k: 'judul' }, { h: 'Berlaku', f: function (r) { return esc(CH.fmtTgl(r.berlaku_mulai) + (r.berlaku_sampai ? ' – ' + CH.fmtTgl(r.berlaku_sampai) : '')); } },
      { h: 'Status', f: function (r) { var on = (!r.berlaku_mulai || r.berlaku_mulai <= today) && (!r.berlaku_sampai || r.berlaku_sampai >= today); return (on ? CH.badge('Aktif', 'b-green') : CH.badge('Tidak aktif', 'b-gold')) + (r.tampil_tv === '1' ? ' ' + CH.badge('TV', 'b-blue') : '') + (r.nama_lampiran ? ' ' + CH.badge('Lampiran', 'b-gold') : ''); } },
      { h: '', f: function (r) { return '<button class="btn sm" data-bc="' + r.id + '">Daftar baca</button> <button class="btn sm icon" data-pe="' + r.id + '">' + ic('edit', 14) + '</button> <button class="btn sm icon danger" data-pd="' + r.id + '">' + ic('trash', 14) + '</button>'; } }], rows.slice().reverse(), { empty: 'Belum ada pengumuman.' });
    var by = function (id) { return rows.filter(function (r) { return r.id === id; })[0]; };
    [].forEach.call(el.querySelectorAll('[data-pe]'), function (b) { b.onclick = function () { pgEdit(by(b.getAttribute('data-pe'))); }; });
    [].forEach.call(el.querySelectorAll('[data-pd]'), function (b) { b.onclick = function () { confirmBox('Hapus pengumuman ini?', function () { CH.write('chRemove', ['Pengumuman', b.getAttribute('data-pd')], function () { render_pgm(); }); }); }; });
    [].forEach.call(el.querySelectorAll('[data-bc]'), function (b) { b.onclick = function () { call('chDaftarBaca', [b.getAttribute('data-bc')], function (d) {
      CH.form('Daftar baca', [], {}, function () { }, { cols: 1 }); $('chFormModal').querySelector('.modal-body').innerHTML = '<b>Sudah membaca (' + d.sudah.length + ')</b>' + CH.table([{ h: 'Nama', k: 'nama' }, { h: 'Waktu', f: function (r) { return esc(String(r.waktu).replace('T', ' ')); } }], d.sudah, { empty: 'Belum ada.' }) + '<b class="mt-2" style="display:block">Belum membaca (' + d.belum.length + ')</b>' + CH.table([{ h: 'Nama', k: 'nama' }], d.belum, { empty: 'Semua sudah membaca.' }); $('chFormOk').style.display = 'none';
    }); }; });
  }, { ttl: 5000 });
}
function pgEdit(r) {
  CH.form(r ? 'Ubah pengumuman' : 'Pengumuman baru', [
    { k: 'judul', label: 'Judul', req: true, w: 2 }, { k: 'isi', label: 'Isi', type: 'textarea', rows: 5, req: true, w: 2 },
    { k: 'berlaku_mulai', label: 'Berlaku mulai', type: 'date', def: todayISO() }, { k: 'berlaku_sampai', label: 'Berlaku sampai', type: 'date' },
    { k: 'tampil_tv', label: 'Layar TV', type: 'checkbox', hint: 'Tampilkan juga sebagai slide di layar TV pendaftaran', w: 2 },
    { k: 'lampiran', label: 'Lampiran (PDF / JPG / PNG)', type: 'file', accept: '.pdf,.jpg,.jpeg,.png,application/pdf,image/jpeg,image/png', hint: (r && r.nama_lampiran ? 'Saat ini: ' + r.nama_lampiran + '. Pilih berkas baru untuk menggantinya. ' : '') + 'Maks 5 MB. Staf melihatnya langsung di pengumuman.', w: 2 }
  ].concat(r && r.nama_lampiran ? [{ k: 'hapus_lampiran', label: 'Lampiran', type: 'checkbox', hint: 'Hapus lampiran yang ada', w: 2 }] : []), r || {}, function (o, done, btn) {
    var file = o.lampiran, hapus = o.hapus_lampiran === '1'; delete o.lampiran; delete o.hapus_lampiran;
    if (file && file.size > 5 * 1024 * 1024) { done('Lampiran terlalu besar (maks 5 MB).'); return; }
    if (file && !/\.(pdf|jpe?g|png)$/i.test(file.name)) { done('Lampiran harus PDF, JPG, atau PNG.'); return; }
    if (r) o.id = r.id;
    var lampir = function (id, after) {
      if (!file && !hapus) { after(); return; }
      if (hapus && !file) { CH.write('chPgLampiranHapus', [id], function () { after(); }, function (m) { done('Tersimpan, tetapi lampiran gagal dihapus: ' + m); }, btn); return; }
      var kirim = function (uri) { if (!uri) { done('Berkas lampiran tidak terbaca.'); return; } CH.write('chPgLampir', [id, uri, file.name], function () { after(); }, function (m) { done('Pengumuman tersimpan, tetapi lampiran gagal: ' + m); render_pgm(); }, btn, 'Mengunggah…'); };
      if (/^image\//.test(file.type)) CH.fotoKecil(file, kirim);
      else { var rd = new FileReader(); rd.onload = function () { kirim(rd.result); }; rd.onerror = function () { kirim(null); }; rd.readAsDataURL(file); }
    };
    CH.write('chSave', ['Pengumuman', o], function (saved) { lampir(saved.id, function () { done(); render_pgm(); }); }, function (m) { done(m); }, btn);
  });
}

/* ---------- Data master (Petugas, Poli, Ruangan, Jadwal dokter, Libur/pengganti, Impor) ---------- */
CH.mtab = 'petugas';
function render_master() {
  var tabs = [['petugas', 'Petugas'], ['poli', 'Poli & layanan'], ['ruangan', 'Ruangan rehab'], ['jd', 'Jam praktik dokter'], ['libur', 'Libur / pengganti'], ['impor', 'Impor Excel/CSV']];
  $('section-master').innerHTML = CH.pageHead('Data Master', 'Petugas, poli, ruangan, jam praktik dokter. Impor massal dari Excel tersedia.') +
    '<div class="row-flex mb-3" style="gap:6px;flex-wrap:wrap">' + tabs.map(function (t) { return '<button class="btn sm' + (CH.mtab === t[0] ? ' primary' : '') + '" data-mt="' + t[0] + '">' + t[1] + '</button>'; }).join('') + '</div><div id="mBody"></div>';
  [].forEach.call($('section-master').querySelectorAll('[data-mt]'), function (b) { b.onclick = function () { CH.mtab = b.getAttribute('data-mt'); render_master(); }; });
  var jalan = function () { ({ petugas: mPetugas, poli: mPoli, ruangan: mRuangan, jd: mJd, libur: mLibur, impor: mImpor })[CH.mtab](); };
  var tbl = { petugas: 'Petugas', poli: 'Poli', ruangan: 'Ruangan', jd: 'JadwalDokter', libur: 'LiburPengganti' }[CH.mtab];
  if (tbl && (!S.petugas || !S.poli || CH.refStale)) {   // rujukan + daftar tabel dalam SATU panggilan
    call('chBatch', [[['chStafInit', []], ['chList', [tbl]]]], function (res) {
      if (res[0] && res[0].success !== false) CH.applyRef(res[0].data);
      if (res[1] && res[1].success !== false) CH.prime('chList', [tbl], res[1].data);
      jalan();
    }, function () { CH.ref(jalan); });
  } else CH.ref(jalan);
}
CH.crudTable = function (table, cols, fields, o) {
  o = o || {};
  var body = $(o.body || 'mBody'), reload = o.reload || render_master;
  body.innerHTML = '<div class="row-flex between mb-2"><span class="small muted">' + (o.hint || '') + '</span>' + (o.noAdd ? '' : '<button class="btn primary sm" id="crAdd">' + ic('plus', 14) + ' Tambah</button>') + '</div><div id="crList">' + CH.skel() + '</div>';
  var rows = [];
  var open = function (r) {
    CH.form((r ? 'Ubah ' : 'Tambah ') + o.title, fields(r), r || (o.def || {}), function (v, done, btn) { if (r) v.id = r.id; var master = /^(Petugas|Poli|Ruangan|JadwalDokter|LiburPengganti)$/.test(table);
      CH.write(master ? 'chSaveMaster' : 'chSave', [table, v], function (d) {
        if (master && d && d.ref) { CH.applyRef(d.ref); if (d.daftar) CH.prime('chList', [table], d.daftar); } else { S.petugas = null; S.poli = null; }
        done(); reload();
      }, function (m) { done(m); }, btn); }, { extra: (r && o.canDelete ? '<button class="btn danger" type="button" id="crDel" style="margin-right:auto">Hapus</button>' : '') });
    if (r && o.canDelete) $('crDel').onclick = function () { confirmBox('Hapus data ini?', function () { CH.write('chRemove', [table, r.id], function () { $('chFormModal').classList.remove('open'); reload(); }); }); };
  };
  if ($('crAdd')) $('crAdd').onclick = function () { open(null); };
  CH.read('chList', [table], function (list) {
    rows = o.sort ? list.slice().sort(o.sort) : list;
    var el = $('crList'); if (!el) return;
    el.innerHTML = CH.table(cols.concat([{ h: '', f: function (r, i) { return '<button class="btn sm icon" data-ed="' + i + '">' + ic('edit', 14) + '</button>'; } }]), rows, { empty: 'Belum ada data.' });
    [].forEach.call(el.querySelectorAll('[data-ed]'), function (b) { b.onclick = function () { open(rows[Number(b.getAttribute('data-ed'))]); }; });
  }, { ttl: 5000 });
};
function mPetugas() {
  CH.crudTable('Petugas', [{ h: 'Nama', f: function (r) { return esc(r.nama_lengkap) + (r.nama_panggilan ? ' <span class="muted">(' + esc(r.nama_panggilan) + ')</span>' : ''); } }, { h: 'Jabatan', k: 'jabatan' }, { h: 'SIP', f: function (r) { return r.masa_berlaku_sip ? esc(CH.fmtTgl(r.masa_berlaku_sip)) : '<span class="muted">–</span>'; } }, { h: 'PIN', f: function (r) { return r.adaPin ? CH.badge('Ada', 'b-green') : CH.badge('Belum', 'b-gold'); } }, { h: 'Status', f: function (r) { return r.status === 'nonaktif' ? CH.badge('Nonaktif', 'b-red') : CH.badge('Aktif', 'b-green'); } }],
    function (r) { return [{ k: 'nama_lengkap', label: 'Nama lengkap', req: true }, { k: 'nama_panggilan', label: 'Nama panggilan' }, { k: 'jabatan', label: 'Jabatan' }, { k: 'poli_utama', label: 'Poli utama' }, { k: 'nomor_sip', label: 'Nomor SIP' }, { k: 'masa_berlaku_sip', label: 'SIP berlaku s.d.', type: 'date' }, { k: 'nip', label: 'NIP (untuk lembar IKI)' }, { k: 'no_wa', label: 'No. WhatsApp' },
      { k: 'pin', label: r && r.adaPin ? 'PIN baru (kosongkan bila tidak diganti)' : 'PIN (4–8 angka)', pw: true, type: 'password', hint: 'Dipakai petugas saat menerbitkan surat istirahat / cuti dokter. Bukan kata sandi login.' }, { k: 'status', label: 'Status', type: 'select', opts: [['aktif', 'Aktif'], ['nonaktif', 'Nonaktif']], def: 'aktif' }]; },
    { title: 'petugas', hint: 'Petugas nonaktif tidak muncul di pilihan nama, datanya tetap tersimpan.', sort: function (a, b) { return a.nama_lengkap.localeCompare(b.nama_lengkap); } });
}
function mPoli() {
  CH.crudTable('Poli', [{ h: 'Nama', k: 'nama' }, { h: 'Lantai', k: 'politer' }, { h: 'Jenis', f: function (r) { return esc({ poli: 'Poli', tugas: 'Tugas non-poli', exclusive: 'Poli Exclusive' }[r.jenis] || r.jenis); } }, { h: 'Status', k: 'status' }],
    function () { return [{ k: 'nama', label: 'Nama poli / layanan', req: true }, { k: 'politer', label: 'Lantai / kode', type: 'select', opts: [['G', 'G (Ground)'], ['2', '2'], ['3', '3'], ['4', '4'], ['E', 'Exclusive']], empty: '—' }, { k: 'jenis', label: 'Jenis', type: 'select', opts: [['poli', 'Poli reguler'], ['tugas', 'Tugas non-poli'], ['exclusive', 'Poli Exclusive']], def: 'poli' }, { k: 'status', label: 'Status', type: 'select', opts: [['aktif', 'Aktif'], ['nonaktif', 'Nonaktif']], def: 'aktif' }]; },
    { title: 'poli', sort: function (a, b) { return a.nama.localeCompare(b.nama); } });
  CH.read('chPoliKembar', [], function (d) {
    var g = (d && d.grup) || []; if (!g.length || !$('mBody')) return;
    var box = document.createElement('div'); box.className = 'alert warn mb-3'; box.id = 'poliKembar';
    box.innerHTML = '<b>' + g.length + ' poli terdaftar ganda</b> (nama sama, biasanya karena beda lantai). Lantai cukup diatur di Jam Praktik, jadi poli ini sebaiknya digabung.<ul style="margin:6px 0 8px 18px">' + g.map(function (x) {
      return '<li>' + esc(x.nama) + ': ' + x.items.map(function (i) { return 'Lt ' + esc(i.politer || '–') + ' (' + i.total + ' data' + (i.id === x.utama ? ', dipertahankan' : ', digabung') + ')'; }).join(' · ') + '</li>'; }).join('') + '</ul><button class="btn primary sm" id="poliGabung">Gabungkan poli kembar</button>';
    $('mBody').insertBefore(box, $('mBody').firstChild);
    $('poliGabung').onclick = function () {
      var btn = this;
      confirmBox('Gabungkan ' + g.length + ' poli kembar? Jadwal, laporan, dan komplain dipindah ke poli yang dipertahankan; lantai lama disimpan di Jam Praktik. Tidak bisa dibatalkan.', function () {
        CH.write('chPoliGabung', [], function (r) { toast('Selesai', r.grup + ' poli digabung, ' + r.dipindah + ' data dipindah.', 'success'); S.poli = null; render_master(); }, function (m) { toast('Gagal', m || 'Gagal menggabungkan.', 'error'); }, btn);
      });
    };
  }, { fresh: true });
}
function mRuangan() {
  CH.crudTable('Ruangan', [{ h: 'Urutan', k: 'urutan' }, { h: 'Nama ruangan', k: 'nama' }, { h: 'Status', k: 'status' }],
    function () { return [{ k: 'nama', label: 'Nama ruangan', req: true }, { k: 'urutan', label: 'Urutan', type: 'number' }, { k: 'status', label: 'Status', type: 'select', opts: [['aktif', 'Aktif'], ['nonaktif', 'Nonaktif']], def: 'aktif' }]; },
    { title: 'ruangan', sort: function (a, b) { return Number(a.urutan) - Number(b.urutan); } });
}
function mJd() {
  var dn = {}; (S.doctors || []).forEach(function (d) { dn[d.NamaDokter] = 1; }); Object.keys(S.dokterPoli || {}).forEach(function (k) { S.dokterPoli[k].forEach(function (d) { dn[d.nama] = 1; }); });
  var docs = Object.keys(dn).sort().map(function (n) { return [n, n]; }), pm = {}; (S.poli || []).forEach(function (p) { pm[p.id] = p.nama; });
  CH.crudTable('JadwalDokter', [{ h: 'Dokter / layanan', f: function (r) { return esc(r.nama_dokter) + (r.layanan === 'ya' ? ' ' + CH.badge('layanan', 'b-blue') : ''); } }, { h: 'Lantai', k: 'lantai' }, { h: 'Poli', f: function (r) { return esc(pm[r.id_poli] || ''); } }, { h: 'Petugas', k: 'petugas' }, { h: 'Hari', k: 'hari' }, { h: 'Jam', f: function (r) { return esc(r.jam_mulai + (r.jam_selesai ? '–' + r.jam_selesai : '')); } }, { h: 'Berlaku mulai', f: function (r) { return esc(CH.fmtTgl(r.berlaku_mulai)); } }],
    function () { return [{ k: 'nama_dokter', label: 'Dokter', type: 'select', opts: docs, empty: '— pilih (kosongkan bila layanan) —' }, { k: 'nama_layanan', label: 'Layanan tanpa dokter (mis. MCU PAGI, TENSI SORE, ECG)', type: 'text', hint: 'Isi ini bila barisnya bukan dokter.' }, { k: 'id_poli', label: 'Poli', type: 'select', opts: (S.poli || []).map(function (p) { return [p.id, p.nama]; }), empty: '— pilih —' }, { k: 'lantai', label: 'Lantai (G, 2, 3, 4)', type: 'text' }, { k: 'ruang', label: 'Politer / ruang', type: 'text', hint: 'mis. POLITER 2' }, { k: 'petugas', label: 'Petugas', type: 'text', hint: 'mis. p.andy, fatma winarni' }, { k: 'hari', label: 'Hari', type: 'select', opts: ['Senin', 'Selasa', 'Rabu', 'Kamis', "Jum'at", 'Sabtu'].map(function (h) { return [h, h]; }), req: true }, { k: 'jam_mulai', label: 'Jam mulai', type: 'time', req: true }, { k: 'jam_selesai', label: 'Jam selesai', type: 'time' }, { k: 'berlaku_mulai', label: 'Berlaku mulai', type: 'date', def: todayISO(), req: true, hint: 'Saat jam berubah, tambah baris baru dengan tanggal berlaku baru — riwayat lama tetap tersimpan.' }]; },
    { title: 'jam praktik', canDelete: true, hint: 'Versi dengan tanggal berlaku terbaru yang dipakai.', sort: function (a, b) { return a.nama_dokter.localeCompare(b.nama_dokter) || a.hari.localeCompare(b.hari); } });
  CH.read('chJadwalKembar', [], function (d) {
    if (!d || !d.jumlah || !$('mBody')) return;
    var box = document.createElement('div'); box.className = 'alert warn mb-3'; box.id = 'jdKembar';
    box.innerHTML = '<b>' + d.jumlah + ' baris jam praktik ganda</b> (dokter, poli, hari, dan jam sama; biasanya karena impor dua kali). Yang dipertahankan: tanggal berlaku terbaru dan isian paling lengkap; lantai, ruang, dan petugas yang kosong diisi dari baris ganda.<div class="tiny muted" style="margin:4px 0 8px">Contoh: ' + d.grup.slice(0, 3).map(function (x) { return esc(x.nama) + ' (' + esc(x.hari) + ' ' + esc(x.jam || '') + ')'; }).join(', ') + (d.grup.length > 3 ? ', …' : '') + '</div><button class="btn primary sm" id="jdBersih">Hapus baris ganda</button>';
    $('mBody').insertBefore(box, $('mBody').firstChild);
    $('jdBersih').onclick = function () {
      var btn = this;
      confirmBox('Hapus ' + d.jumlah + ' baris jam praktik ganda? Tidak bisa dibatalkan.', function () {
        CH.write('chJadwalBersihkan', [], function (r) { toast('Selesai', r.dihapus + ' baris ganda dihapus.', 'success'); render_master(); }, function (m) { toast('Gagal', m || 'Gagal membersihkan.', 'error'); }, btn);
      });
    };
  }, { fresh: true });
}
function mLibur() {
  CH.read('chList', ['JadwalDokter'], function (jd) {
    var lab = {}; jd.forEach(function (j) { lab[j.id] = j.nama_dokter + ' • ' + j.hari + ' ' + j.jam_mulai; });
    CH.crudTable('LiburPengganti', [{ h: 'Tanggal', f: function (r) { return esc(CH.fmtTgl(r.tanggal)); } }, { h: 'Jadwal dokter', f: function (r) { return esc(lab[r.id_jadwal_dokter] || '?'); } }, { h: 'Jenis', k: 'jenis' }, { h: 'Pengganti', k: 'id_dokter_pengganti' }, { h: 'Catatan', k: 'catatan' }],
      function () { return [{ k: 'tanggal', label: 'Tanggal', type: 'date', req: true }, { k: 'id_jadwal_dokter', label: 'Jadwal dokter', type: 'select', opts: jd.map(function (j) { return [j.id, lab[j.id]]; }), empty: '— pilih —', req: true }, { k: 'jenis', label: 'Jenis', type: 'select', opts: [['Libur', 'Libur'], ['Pengganti', 'Dokter pengganti']], req: true }, { k: 'id_dokter_pengganti', label: 'Nama dokter pengganti', type: 'select', opts: (S.doctors || []).map(function (d) { return [d.NamaDokter, d.NamaDokter]; }), empty: '—' }, { k: 'catatan', label: 'Catatan', w: 2 }]; },
      { title: 'libur/pengganti', canDelete: true, sort: function (a, b) { return b.tanggal.localeCompare(a.tanggal); }, hint: 'Libur dan dokter pengganti tampil di jadwal minggu itu.' });
  }, {});
}
/* jam praktik: isi id_dokter dari nama saat disimpan */
var _write0 = CH.write;
CH.write = function (name, args, ok, fail, btn, label) {
  if (name === 'chSave' && args[0] === 'JadwalDokter') {
    var o = args[1];
    if (o.nama_layanan) { o.nama_dokter = String(o.nama_layanan).trim(); o.layanan = 'ya'; o.id_dokter = ''; } else { o.layanan = ''; var d = (S.doctors || []).filter(function (x) { return x.NamaDokter === o.nama_dokter; })[0]; o.id_dokter = d ? d.ID : ''; }
    delete o.nama_layanan;
  }
  return _write0(name, args, ok, fail, btn, label);
};

/* Impor */
CH.parseTable = function (text) {
  text = String(text || '').replace(/^\ufeff/, '').trim(); if (!text) return [];
  var first = text.split(/\r?\n/)[0], delim = first.indexOf('\t') >= 0 ? '\t' : (first.split(';').length > first.split(',').length ? ';' : ',');
  var rows = [], row = [], cur = '', q = false, i, c;
  for (i = 0; i < text.length; i++) {
    c = text[i];
    if (q) { if (c === '"') { if (text[i + 1] === '"') { cur += '"'; i++; } else q = false; } else cur += c; }
    else if (c === '"') q = true; else if (c === delim) { row.push(cur); cur = ''; }
    else if (c === '\n' || c === '\r') { if (c === '\r' && text[i + 1] === '\n') i++; row.push(cur); cur = ''; if (row.some(function (x) { return String(x).trim(); })) rows.push(row); row = []; }
    else cur += c;
  }
  row.push(cur); if (row.some(function (x) { return String(x).trim(); })) rows.push(row);
  return CH.rowsToObjects(rows);
};
CH.rowsToObjects = function (rows) {
  if (rows.length < 2) return [];
  var head = rows[0].map(function (h) { return String(h).trim().toLowerCase().replace(/[\s\-\.]+/g, '_'); });
  return rows.slice(1).map(function (r) { var o = {}; head.forEach(function (h, i) { if (h) o[h] = r[i] === undefined || r[i] === null ? '' : String(r[i]).trim(); }); return o; });
};
CH.IMPOR = {
  petugas: { label: 'Petugas', head: 'nama_lengkap', ex: 'Siti Aminah' },
  jam_dokter: { label: 'Jadwal dokter & layanan', head: 'nama_dokter,poli,hari,jam_mulai,jam_selesai,lantai,ruang,petugas,jenis', ex: 'dr. Andi Sp.A,Poli Anak,Senin,08:00,12:00,3,POLITER 3,dea,dokter' },
  poli: { label: 'Poli & layanan', head: 'nama,politer,jenis', ex: 'Poli Anak,2,poli' }
};
function mImpor() {
  var jn = CH.imporJenis || 'petugas';
  $('mBody').innerHTML = '<div class="card"><div class="grid cols-2"><div class="field"><label>Jenis data</label><select class="input" id="imJenis">' + CH.opt(Object.keys(CH.IMPOR).map(function (k) { return [k, CH.IMPOR[k].label]; }), jn) + '</select></div>' +
    '<div class="field"><label>Berkas Excel (.xlsx) atau CSV</label><input class="input" type="file" id="imFile" accept=".xlsx,.xls,.csv,.txt"></div></div>' +
    '<div class="small muted mt-2" id="imHint"></div><div class="field mt-2"><label>…atau tempel dari Excel (baris pertama = judul kolom)</label><textarea class="input" id="imText" rows="5"></textarea></div>' +
    '<div class="row-flex mt-2" style="gap:8px"><button class="btn" id="imTpl">Unduh templat CSV</button><button class="btn primary" id="imPrev">Pratinjau</button></div><div id="imOut" class="mt-3"></div></div>';
  var hint = function () { var m = CH.IMPOR[$('imJenis').value]; CH.imporJenis = $('imJenis').value; $('imHint').innerHTML = 'Kolom: <code>' + esc(m.head) + '</code>'; }; hint(); $('imJenis').onchange = hint;
  $('imTpl').onclick = function () { var m = CH.IMPOR[$('imJenis').value]; CH.download('templat_' + $('imJenis').value + '.csv', 'text/csv;charset=utf-8', '\ufeff' + m.head + '\r\n' + m.ex + '\r\n'); };
  var rows = null;
  var prev = function () {
    if (!rows || !rows.length) { toast('Tidak ada baris', 'Pilih berkas atau tempel data dengan judul kolom.', 'warn'); return; }
    call('chImpor', [$('imJenis').value, rows, false], function (d) {
      $('imOut').innerHTML = '<div class="alert ' + (d.bermasalah ? 'warn' : 'ok') + ' mb-2">' + d.siap + ' baris siap, ' + d.bermasalah + ' bermasalah (dilewati).</div>' +
        CH.table([{ h: '#', k: 'no' }, { h: 'Data', f: function (r) { return esc(Object.keys(r.data).filter(function (k) { return r.data[k] !== ''; }).map(function (k) { return k + ': ' + r.data[k]; }).join(' • ').substring(0, 140)); } }, { h: 'Status', f: function (r) { return r.ok ? (r.tanda.length ? CH.badge(r.tanda.join('; '), 'b-gold') : CH.badge('OK', 'b-green')) : CH.badge(r.tanda.join('; '), 'b-red'); } }], d.baris) +
        (d.siap ? '<button class="btn primary mt-2" id="imSave">Simpan ' + d.siap + ' baris</button>' : '');
      if (d.siap) $('imSave').onclick = function () { CH.write('chImpor', [$('imJenis').value, rows, true], function (r, rr) { toast('Selesai', rr.message || ''); render_master(); }, null, $('imSave')); };
    });
  };
  $('imPrev').onclick = function () { if ($('imText').value.trim()) rows = CH.parseTable($('imText').value); prev(); };
  $('imFile').onchange = function () {
    var f = this.files[0]; if (!f) return;
    if (/\.xlsx?$/i.test(f.name)) { CH.xlsxLib().then(function () { var rd = new FileReader(); rd.onload = function () { var wb = XLSX.read(rd.result, { type: 'array' }), ws = wb.Sheets[wb.SheetNames[0]]; rows = CH.rowsToObjects(XLSX.utils.sheet_to_json(ws, { header: 1, raw: false, defval: '' })); prev(); }; rd.readAsArrayBuffer(f); }, function (e) { toast('Pustaka Excel gagal dimuat', e.message + ' Simpan berkas sebagai CSV lalu coba lagi.', 'err'); }); }
    else { var rd = new FileReader(); rd.onload = function () { rows = CH.parseTable(rd.result); prev(); }; rd.readAsText(f); }
  };
}

/* ---------- Pengaturan ---------- */
function render_pengaturan() {
  var box = $('section-pengaturan');
  box.innerHTML = CH.pageHead('Pengaturan', '') + '<div id="stBody">' + CH.skel() + '</div>';
  call('chBatch', [[['chGetPengaturan', []], ['chList', ['Log']]]], function (res) {
    var p = res[0] && res[0].data, logRows = res[1] && res[1].success !== false ? res[1].data : [];
    if (!p) { toast('Gagal memuat', (res[0] && res[0].message) || '', 'err'); return; }
    var link = location.origin + location.pathname.replace(/[^\/]*$/, '') + 'index.html?s=' + p.kodeStaf;
    $('stBody').innerHTML = '<div class="card mb-3"><h6 class="mb-2">Tautan staf (tanpa login)</h6><p class="small muted mb-2">Bagikan tautan ini ke grup WhatsApp staf. Siapa pun yang memegang tautan dapat membuat dokumen dan mengisi laporan, tetapi tidak dapat melihat data pasien atau arsip. Ganti kode bila tautan bocor.</p>' +
      '<div class="row-flex" style="flex-wrap:nowrap"><input class="input" id="stLink" readonly value="' + esc(link) + '"><button class="btn sm" id="stCopy">' + ic('copy', 13) + ' Salin</button><button class="btn sm danger" id="stNew">Ganti kode</button></div></div>' +
      '<div class="card mb-3"><h6 class="mb-2">PIN staf ' + (p.pinStafAda ? CH.badge('Sudah dibuat', 'b-green') : CH.badge('Belum dibuat', 'b-gold')) + '</h6><p class="small muted mb-2">Satu PIN untuk semua staf saat menerbitkan Surat Istirahat, Ijin Cuti Dokter, dan Ijin Perubahan Jadwal. Staf tidak perlu memilih nama. Bukan kata sandi login.</p>' +
      '<div class="row-flex" style="flex-wrap:nowrap"><input class="input" id="stPin" type="password" inputmode="numeric" maxlength="8" autocomplete="new-password" placeholder="PIN baru (4–8 angka)"><button class="btn sm primary" id="stPinSave">Simpan PIN</button></div></div>' +
      '<div class="card mb-3"><h6 class="mb-2">Aturan</h6><div class="grid cols-2"><div class="field"><label>Toleransi keterlambatan dokter (menit)</label><input class="input" type="number" id="stTol" min="0" max="240" value="' + esc(p.toleransiTerlambat) + '"></div>' +
      '<div class="field"><label>Lama penyimpanan data pasien (hari, opsional)</label><input class="input" id="stSim" inputmode="numeric" value="' + esc(p.masaSimpanHari) + '"><div class="tiny muted mt-1">Belum ada penghapusan otomatis; angka ini dicatat sebagai ketentuan. Putuskan bersama manajemen/TI.</div></div></div>' +
      '<h6 class="mt-3 mb-1">Pejabat penilai &amp; atasan (untuk lembar IKI)</h6><div class="tiny muted mb-2">Bisa diganti kapan saja. Dicetak di lembar IKI triwulan berikutnya.</div><div class="grid cols-3" style="grid-template-columns:repeat(auto-fit,minmax(170px,1fr))">' +
      [['stPen', 'Pejabat penilai — nama', 'pejabatPenilai'], ['stPenNip', 'Pejabat penilai — NIP', 'penilaiNip'], ['stPenJab', 'Pejabat penilai — jabatan', 'penilaiJabatan'], ['stAtNama', 'Atasan pejabat penilai — nama', 'atasanNama'], ['stAtNip', 'Atasan pejabat penilai — NIP', 'atasanNip'], ['stAtJab', 'Atasan pejabat penilai — jabatan', 'atasanJabatan']].map(function (x) { return '<div class="field"><label>' + x[1] + '</label><input class="input" id="' + x[0] + '" value="' + esc(p[x[2]] || '') + '"></div>'; }).join('') + '</div>' +
      '<div class="row-flex mt-2"><button class="btn primary" id="stSave">Simpan</button></div></div>' +
      '<div class="card mb-3"><h6 class="mb-2">Sambungan</h6><div class="small">Poli Exclusive: ' + CH.badge('Dibaca langsung dari Spreadsheet Poli Exclusive', 'b-green') + '</div><div class="small mt-1">WhatsApp (Fonnte): ' + (p.tokenFonnteAda ? CH.badge('Token ada di server', 'b-green') : CH.badge('Token belum diisi', 'b-gold')) + '</div></div>' +
      '<div class="card"><h6 class="mb-2">Log aktivitas terbaru</h6><div id="stLog">' + CH.skel() + '</div></div>';
    $('stPinSave').onclick = function () { var v = $('stPin').value.trim(); if (!/^\d{4,8}$/.test(v)) { toast('PIN tidak valid', 'PIN terdiri dari 4–8 angka.', 'err'); return; } CH.write('chSetPinStaf', [v], function () { toast('Tersimpan', 'PIN staf diperbarui. Bagikan ke staf.'); render_pengaturan(); }, null, $('stPinSave')); };
    $('stCopy').onclick = function () { $('stLink').select(); try { document.execCommand('copy'); toast('Tersalin', 'Tautan staf disalin.'); } catch (e) { /* abaikan */ } };
    $('stNew').onclick = function () { confirmBox('Ganti kode? Tautan lama langsung tidak berlaku dan semua staf perlu tautan baru.', function () { CH.write('chGantiKodeStaf', [], function () { toast('Kode diganti', 'Bagikan tautan yang baru.'); render_pengaturan(); }); }); };
    $('stSave').onclick = function () { CH.write('chSavePengaturan', [{ toleransiTerlambat: $('stTol').value, pejabatPenilai: $('stPen').value, penilaiNip: $('stPenNip').value, penilaiJabatan: $('stPenJab').value, atasanNama: $('stAtNama').value, atasanNip: $('stAtNip').value, atasanJabatan: $('stAtJab').value, masaSimpanHari: $('stSim').value }], function () { toast('Tersimpan', 'Pengaturan diperbarui.'); }, null, $('stSave')); };
    $('stLog').innerHTML = CH.table([{ h: 'Waktu', f: function (r) { return esc(r.waktu.replace('T', ' ')); } }, { h: 'Pengguna', k: 'id_user' }, { h: 'Aksi', k: 'aksi' }, { h: 'Objek', k: 'objek' }], logRows.slice(0, 60), { empty: 'Belum ada log.' });
  });
}
window.__mods.chief_admin = true;

/* ---------- Jadwal Dokter per Lantai (gambar siap bagikan ke grup) ---------- */
CH.jdl = CH.jdl || { tgl: '', lantai: '', data: null };
var JDL_WARNA = { G: '#ffffff', '1': '#dbe5f1', '2': '#e6b8b7', '3': '#ffff00', '4': '#92d050' };
function jdlHari(iso) { var h = ['MINGGU', 'SENIN', 'SELASA', 'RABU', 'KAMIS', "JUM'AT", 'SABTU']; return h[new Date(iso + 'T12:00:00').getDay()]; }
function jdlCanvas(data, filter) {
  var W = 860, RH = 26, scale = 2, cols = [60, 120, 250, 100, 70, 260];   // lantai, poli, dokter, ruang, jam, asisten
  var blok = (data.lantai || []).filter(function (b) { return !filter || b.lantai === filter; });
  var tot = 0; blok.forEach(function (b) { tot += b.rows.length + 1; });
  var H = 44 + RH + tot * RH + 34, cv = document.createElement('canvas'); cv.width = W * scale; cv.height = H * scale;
  var g = cv.getContext('2d'); g.scale(scale, scale); g.textBaseline = 'middle';
  g.fillStyle = '#fff'; g.fillRect(0, 0, W, H);
  var X = [0]; cols.forEach(function (w, i) { X.push(X[i] + w); });
  var cell = function (i, y, txt, o) {
    o = o || {}; var x = X[i], w = (o.span ? X[i + o.span] - X[i] : cols[i]);
    if (o.bg) { g.fillStyle = o.bg; g.fillRect(x, y, w, RH); }
    g.strokeStyle = '#7f7f7f'; g.lineWidth = .6; g.strokeRect(x + .3, y + .3, w - .6, RH - .6);
    if (txt === '' || txt == null) return;
    g.font = (o.bold ? 'bold ' : '') + (o.size || 12) + 'px Arial,sans-serif'; g.fillStyle = o.color || '#111'; g.textAlign = o.left ? 'left' : 'center';
    var s = String(txt); while (g.measureText(s).width > w - 8 && s.length > 3) s = s.slice(0, -2) + '…';
    var tx = o.left ? x + 6 : x + w / 2; g.fillText(s, tx, y + RH / 2 + .5);
    if (o.strike) { var tw = g.measureText(s).width; g.strokeStyle = o.color || '#c00000'; g.lineWidth = 1.2; g.beginPath(); g.moveTo(o.left ? tx : tx - tw / 2, y + RH / 2); g.lineTo(o.left ? tx + tw : tx + tw / 2, y + RH / 2); g.stroke(); }
  };
  var y = 0;
  g.fillStyle = '#0b1b2e'; g.fillRect(0, 0, W, 40); g.fillStyle = '#fff'; g.font = 'bold 16px Arial'; g.textAlign = 'left'; g.fillText('JADWAL DOKTER — ' + jdlHari(data.tanggal) + ', ' + CH.fmtTgl(data.tanggal).toUpperCase(), 14, 20);
  g.fillStyle = '#c9a24a'; g.fillRect(0, 40, W, 3); y = 44;
  ['LANTAI', 'POLI', 'DOKTER', 'RUANG'].forEach(function (t, i) { cell(i, y, t, { bold: true, size: 11 }); }); cell(4, y, 'JAM', { bold: true, bg: '#ffff00' }); cell(5, y, 'ASISTEN', { bold: true, bg: '#ffff00' }); y += RH;
  blok.forEach(function (b) {
    var y0 = y, warna = JDL_WARNA[b.lantai] || '#d9d9d9';
    b.rows.forEach(function (r) {
      var mati = !!(r.cuti || r.libur), bgD = r.layanan ? '#ffffff' : warna, jam = r.jam ? String(r.jam).replace(':', '.') : '';
      var tint = !r.jam ? '#ffffff' : (r.jam < '12:00' ? '#fde9d9' : '#ebf1de');
      cell(1, y, r.poli, { size: 10, bg: '#fff', color: mati ? '#7f7f7f' : '#111' });
      cell(2, y, r.nama.toUpperCase(), { bg: bgD, bold: !r.layanan, strike: mati, color: mati ? '#c00000' : '#111' });
      cell(3, y, r.ruang, { size: 10, bg: '#fff' });
      cell(4, y, jam, { bg: tint, strike: mati, color: mati ? '#c00000' : '#111' });
      var info = r.cuti ? 'CUTI s.d. ' + CH.fmtTgl(r.cuti.sampai) + (r.cuti.pengganti ? ' • pengganti: ' + r.cuti.pengganti : '') : (r.libur ? 'LIBUR' : (r.pengganti ? 'Pengganti: ' + r.pengganti + (r.petugas ? ' • ' + r.petugas : '') : r.petugas));
      cell(5, y, info, { bg: mati ? '#ffc7ce' : tint, bold: mati, color: mati ? '#c00000' : '#111', size: mati ? 11 : 12 });
      y += RH;
    });
    cell(0, y0, '', { bg: '#fff' }); g.fillStyle = '#fff'; g.fillRect(0, y0, cols[0], y - y0); g.strokeStyle = '#111'; g.lineWidth = 1.5; g.strokeRect(.75, y0 + .75, cols[0] - 1.5, y - y0 - 1.5);
    g.fillStyle = '#111'; g.font = 'bold 22px Arial'; g.textAlign = 'center'; g.fillText(b.lantai === '-' ? '?' : b.lantai, cols[0] / 2, y0 + (y - y0) / 2);
    g.fillStyle = '#000'; g.fillRect(0, y, W, RH * .55); y += RH * .55 + 2;
  });
  g.fillStyle = '#666'; g.font = '10px Arial'; g.textAlign = 'left'; g.fillText('Merah dicoret = dokter cuti/libur pada tanggal ini • diperbarui ' + new Date().toLocaleString('id-ID'), 8, H - 12);
  return cv;
}
function render_jdl() {
  var c = CH.jdl, box = $('section-jdl'); if (!c.tgl) c.tgl = todayISO();
  box.innerHTML = '<div class="card mb-3"><div class="row-flex" style="gap:8px;flex-wrap:wrap;align-items:flex-end"><button class="btn" id="jdPrev">‹</button><div class="field" style="margin:0"><label>Tanggal</label><input class="input" type="date" id="jdTgl" value="' + c.tgl + '"></div><button class="btn" id="jdNext">›</button><button class="btn" id="jdNow">Hari ini</button>' +
    '<div class="field" style="margin:0"><label>Lantai</label><select class="input" id="jdLt"></select></div><span style="flex:1"></span><button class="btn primary" id="jdShare">' + ic('send', 14) + ' Bagikan ke grup</button><button class="btn" id="jdDl">' + ic('download', 14) + ' Unduh gambar</button></div><div class="tiny muted mt-2">Gambar ini yang dikirim ke grup. Ubah jadwal, petugas, dan layanan di <a href="#" id="jdMaster">Data Master → Jam Praktik</a>; cuti terbaca otomatis dari menu Ijin Cuti.</div></div><div class="card" id="jdOut" style="overflow:auto;padding:8px">' + CH.skel() + '</div>';
  var muat = function () { c.tgl = $('jdTgl').value || todayISO(); $('jdOut').innerHTML = CH.skel(); CH.read('chJadwalLantai', [c.tgl], function (d) { c.data = d; jdlGambar(); }, { ttl: 5000 }); };
  $('jdTgl').onchange = muat; $('jdPrev').onclick = function () { $('jdTgl').value = CH.addDays($('jdTgl').value, -1); muat(); }; $('jdNext').onclick = function () { $('jdTgl').value = CH.addDays($('jdTgl').value, 1); muat(); };
  $('jdNow').onclick = function () { $('jdTgl').value = todayISO(); muat(); }; $('jdLt').onchange = function () { c.lantai = this.value; jdlGambar(); };
  $('jdMaster').onclick = function (e) { e.preventDefault(); go('master'); };
  $('jdShare').onclick = function () { jdlKirim(true); }; $('jdDl').onclick = function () { jdlKirim(false); };
  muat();
}
function jdlGambar() {
  var c = CH.jdl, d = c.data, el = $('jdOut'); if (!el || !d) return;
  var opts = [['', 'Semua lantai']].concat((d.lantai || []).map(function (b) { return [b.lantai, 'Lantai ' + b.lantai]; })); $('jdLt').innerHTML = CH.opt(opts, c.lantai, null);
  if (!d.lantai.length) { el.innerHTML = CH.empty('Belum ada jadwal dokter untuk hari ' + d.hari + '. Impor atau tambahkan di Data Master → Jam Praktik.'); return; }
  var cv = jdlCanvas(d, c.lantai); el.innerHTML = '<img alt="Jadwal dokter" style="max-width:100%;height:auto;display:block;margin:auto" src="' + cv.toDataURL('image/png') + '">' + (d.jumlahCuti ? '<div class="alert warn mt-2">' + d.jumlahCuti + ' dokter cuti pada tanggal ini (dicoret merah).</div>' : '');
}
function jdlKirim(bagikan) {
  var c = CH.jdl; if (!c.data || !c.data.lantai.length) { toast('Belum ada jadwal', 'Tidak ada yang bisa dikirim.', 'warn'); return; }
  var cv = jdlCanvas(c.data, c.lantai), nm = 'Jadwal_Dokter_' + c.tgl + (c.lantai ? '_Lt' + c.lantai : '') + '.png';
  cv.toBlob(function (bl) {
    var file = new File([bl], nm, { type: 'image/png' });
    if (bagikan && navigator.canShare && navigator.canShare({ files: [file] })) { navigator.share({ files: [file], title: 'Jadwal Dokter ' + CH.fmtTgl(c.tgl) }).catch(function () { }); return; }
    var a = document.createElement('a'); a.href = URL.createObjectURL(bl); a.download = nm; document.body.appendChild(a); a.click(); setTimeout(function () { URL.revokeObjectURL(a.href); a.remove(); }, 800);
    if (bagikan) toast('Gambar diunduh', 'Perangkat ini tidak bisa membagikan langsung; kirim gambar yang baru diunduh ke grup.', 'info');
  }, 'image/png');
}
