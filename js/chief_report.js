/* AMBULATORY DEPT — Chief MODUL D: Kepala Poli / PJ — rekap, kunjungan, Poli Exclusive, mutu, komplain, kerusakan, IKI, arsip */

/* ---------- Rekap laporan harian ---------- */
CH.rk = null;
function render_rekap() {
  CH.ref(function () {
    var t = todayISO();
    $('section-rekap').innerHTML = CH.pageHead('Rekap Laporan Harian', 'Kepala Poli. PDF dan Excel memakai format Laporan Harian untuk rentang tanggal terpilih (maks. 62 hari). Bila Poli, Dokter, atau Petugas disaring, Poli Exclusive, Vaksin, dan Rehab tidak ikut.') +
      '<div class="card mb-3"><div class="grid cols-4" style="grid-template-columns:repeat(auto-fit,minmax(150px,1fr))"><div class="field"><label>Dari</label><input class="input" type="date" id="rkDari" value="' + t.substring(0, 8) + '01"></div><div class="field"><label>Sampai</label><input class="input" type="date" id="rkSampai" value="' + t + '"></div>' +
      '<div class="field"><label>Poli</label><select class="input" id="rkPoli">' + CH.opt((S.poli || []).map(function (p) { return [p.id, p.nama]; }), '', 'Semua') + '</select></div>' +
      '<div class="field"><label>Petugas</label><select class="input" id="rkPt">' + CH.petugasOpt('', 'Semua') + '</select></div>' +
      '<div class="field"><label>Dokter</label><select class="input" id="rkDok">' + CH.opt((function () { var n = {}; Object.keys(S.dokterPoli || {}).forEach(function (k) { S.dokterPoli[k].forEach(function (d) { n[d.nama] = 1; }); }); return Object.keys(n).sort().map(function (x) { return [x, x]; }); })(), '', 'Semua') + '</select></div></div>' +
      '<div class="row-flex mt-2" style="gap:8px"><button class="btn primary" id="rkGo">Tampilkan</button><button class="btn" id="rkPdf" disabled>' + ic('download', 14) + ' PDF</button><button class="btn" id="rkXls" disabled>' + ic('download', 14) + ' Excel</button></div></div><div id="rkBody"></div>';
    $('rkGo').onclick = rkLoad; rkLoad();
  });
}
function rkFilter() { return { dari: $('rkDari').value, sampai: $('rkSampai').value, id_poli: $('rkPoli').value, id_petugas: $('rkPt').value, nama_dokter: $('rkDok').value }; }
function rkLoad() {
  $('rkBody').innerHTML = CH.skel();
  call('chRekap', [rkFilter()], function (d) {
    CH.rk = d; var T = d.total;
    $('rkPdf').disabled = false; $('rkXls').disabled = false; $('rkPdf').onclick = rkPdf; $('rkXls').onclick = rkXls;
    var pp = function (x, y) { return y ? Math.round(x / y * 1000) / 10 + '%' : '–'; };
    $('rkBody').innerHTML = '<div class="grid mb-3" style="grid-template-columns:repeat(auto-fit,minmax(120px,1fr));gap:8px">' + [['Laporan', T.laporan], ['Pasien datang', T.datang], ['Laki-laki', T.laki], ['Perempuan', T.perempuan], ['Tunai', T.tunai], ['BPJS', T.bpjs], ['Asuransi lain', T.asuransi], ['Rawat luka', T.rawat_luka]].map(function (x) { return CH.kpi(x[0], x[1]); }).join('') + '</div>' +
      '<div class="card mb-3"><h6 class="mb-2">Tren pasien datang per hari</h6>' + CH.bars(d.tren.map(function (x) { return { l: x.tanggal.substring(8), v: x.datang }; }), { label: 'Tren pasien datang' }) + '</div>' +
      '<div class="grid cols-2 mb-3"><div class="card"><h6 class="mb-2">Per dokter</h6>' + CH.table([{ h: 'Dokter', k: 'nama' }, { h: 'Datang', k: 'datang', r: 1 }, { h: '% tepat', r: 1, f: function (r) { return r.persenTepat === null ? '–' : r.persenTepat + '%'; } }, { h: 'Rata terlambat', r: 1, f: function (r) { return r.rataMenit === null ? '–' : r.rataMenit + ' mnt'; } }], d.perDokter) + '</div>' +
      '<div class="card"><h6 class="mb-2">Per poli</h6>' + CH.table([{ h: 'Poli', k: 'nama' }, { h: 'Laporan', k: 'laporan', r: 1 }, { h: 'Datang', k: 'datang', r: 1 }], d.perPoli) + '</div></div>' +
      '<div class="card"><h6 class="mb-2">Rincian laporan</h6>' + CH.table([{ h: 'Tanggal', f: function (r) { return esc(CH.fmtTgl(r.tanggal)); } }, { h: 'Poli', k: 'poli' }, { h: 'Dokter', k: 'dokter' }, { h: 'Petugas', k: 'petugas' }, { h: 'Daftar', k: 'daftar', r: 1 }, { h: 'Datang', k: 'datang', r: 1 }, { h: 'L/P', f: function (r) { return r.laki + '/' + r.perempuan; } }, { h: 'Tunai/BPJS/Asu', f: function (r) { return r.tunai + '/' + r.bpjs + '/' + r.asuransi; } }, { h: 'Terlambat', f: function (r) { return r.menit_terlambat === '' ? '–' : r.menit_terlambat + ' mnt'; } }, { h: 'Status', f: function (r) { return r.status === 'Ganda' ? CH.badge('Ganda', 'b-red') : ''; } }, { h: '', f: function (r, i) { return '<button class="btn sm" data-kor="' + i + '">Koreksi</button>'; } }], d.baris, { empty: 'Tidak ada laporan pada filter ini.' }) + '</div>';
    [].forEach.call($('rkBody').querySelectorAll('[data-kor]'), function (b) { b.onclick = function () { rkKoreksi(d.baris[Number(b.getAttribute('data-kor'))]); }; });
  });
}
function rkKoreksi(r) {
  CH.form('Koreksi laporan ' + CH.fmtTgl(r.tanggal), [['daftar', 'Daftar'], ['datang', 'Datang'], ['baru', 'Baru'], ['lama', 'Lama'], ['laki', 'Laki-laki'], ['tunai', 'Tunai'], ['rawat_luka', 'Rawat luka'], ['prb', 'PRB'], ['iter', 'Iter']].map(function (x) { return { k: x[0], label: x[1], type: 'number', min: 0 }; })
    .concat([{ k: 'status', label: 'Status', type: 'select', opts: [['Masuk', 'Masuk (dihitung)'], ['Ganda', 'Ganda (tidak dihitung)']] }, { k: 'catatan_koreksi', label: 'Alasan koreksi (wajib)', req: true, w: 2 }]), r,
    function (o, done, btn) { var p = {}; Object.keys(o).forEach(function (k) { if (o[k] !== '') p[k] = o[k]; }); CH.write('chKoreksiLaporan', [r.id, p], function () { done(); rkLoad(); }, function (m) { done(m); }, btn); });
}
var RK_COLS = [{ h: 'Tanggal', p: function (r) { return r.tanggal; } }, { h: 'Poli', k: 'poli' }, { h: 'Dokter', k: 'dokter' }, { h: 'Petugas', k: 'petugas' }, { h: 'Daftar', k: 'daftar', r: 1 }, { h: 'Datang', k: 'datang', r: 1 }, { h: 'Baru', k: 'baru', r: 1 }, { h: 'Lama', k: 'lama', r: 1 }, { h: 'L', k: 'laki', r: 1 }, { h: 'P', k: 'perempuan', r: 1 }, { h: 'Tunai', k: 'tunai', r: 1 }, { h: 'BPJS', k: 'bpjs', r: 1 }, { h: 'Asuransi', k: 'asuransi', r: 1 }, { h: 'R.Luka', k: 'rawat_luka', r: 1 }];
/* Unduhan rekap memakai tata letak yang sama dengan Laporan Harian (gambar), untuk rentang tanggal terpilih. */
var RK_K = ['daftar', 'datang', 'baru', 'lama', 'laki', 'perempuan', 'tunai', 'bpjs', 'asuransi', 'rawat_luka', 'prb', 'iter'];
var RK_HEAD = ['LAYANAN / POLI', 'DOKTER', 'JAM PRAKTIK', 'JAM DATANG', 'KETERANGAN', 'DAFTAR', 'DATANG', 'BARU', 'LAMA', 'L', 'P', 'TUNAI', 'BPJS', 'ASURANSI', 'R. LUKA', 'PRB', 'ITER'];
function rkKet(r) { return r.status === 'Terlambat' ? (r.catatan || ('Terlambat +' + r.menit + ' mnt')) : (r.status || '–'); }
function rkAngka(r) { return RK_K.map(function (k) { return r[k] === undefined || r[k] === null ? '–' : r[k]; }); }
/** Susun baris tampilan dari hasil chRekapHarian: tiap hari = sesi poli, Poli Exclusive, Vaksin, total hari. */
function rkSusun(d) {
  var out = [];
  d.hari.forEach(function (h) {
    out.push({ t: 'hari', tgl: h.tanggal, teks: h.hari.toUpperCase() + ', ' + CH.fmtTgl(h.tanggal).toUpperCase() });
    h.baris.forEach(function (r) {
      out.push({ t: 'row', st: r.status, tgl: h.tanggal, c: [r.nama, r.dokter || '–', r.praktik ? r.praktik.replace(':', '.') : '–', r.datang_jam ? r.datang_jam.replace(':', '.') : '–', rkKet(r)].concat(rkAngka(r)) });
    });
    if (!d.disaring) [['Poli Exclusive', h.px, d.px], ['Vaksin Internasional', h.vaksin, d.vaksin]].forEach(function (z) {
      out.push({ t: 'row', st: '', tgl: h.tanggal, c: [z[0], '–', '–', '–', z[2].ada ? '' : 'tidak terbaca'].concat(rkAngka(z[1] && z[1].rinci ? z[1].rinci : { datang: z[1] ? z[1].jumlah : 0 })) });
    });
    out.push({ t: 'sub', tgl: h.tanggal, c: ['TOTAL ' + CH.fmtTgl(h.tanggal), '', '', '', ''].concat(rkAngka(h.total)), rehab: h.rehab });
  });
  return out;
}
function rkUnduh(fmt) {
  var f = rkFilter(), btn = $(fmt === 'pdf' ? 'rkPdf' : 'rkXls');
  btn.disabled = true;
  call('chRekapHarian', [f], function (d) {
    btn.disabled = false;
    if (!d.hari.length) { toast('Tidak ada data', 'Tidak ada laporan pada rentang ini.', 'warn'); return; }
    var rows = rkSusun(d);
    if (fmt === 'pdf') rkPdfHarian(d, rows); else rkXlsHarian(d, rows);
  }, function () { btn.disabled = false; });
}
function rkPdfHarian(d, rows) {
  var e = esc, w = [];
  if (!d.disaring && !d.px.ada) w.push('Poli Exclusive tidak terbaca (' + d.px.pesan + ') — dianggap 0.');
  if (!d.disaring && !d.vaksin.ada) w.push('Vaksin tidak terbaca (' + d.vaksin.pesan + ') — dianggap 0.');
  var th = RK_HEAD.map(function (h, i) { return '<th' + (i > 4 ? ' class="c"' : '') + '>' + e(h) + '</th>'; }).join('');
  var body = rows.map(function (r) {
    if (r.t === 'hari') return '<tr class="hr"><td colspan="17">' + e(r.teks) + '</td></tr>';
    var cls = r.t === 'sub' ? 'sb' : '', st = '';
    if (r.t === 'row') st = r.st === 'Terlambat' ? 'tl' : (r.st === 'Tepat waktu' ? 'tp' : '');
    return '<tr class="' + cls + '">' + r.c.map(function (x, i) { return '<td class="' + (i > 4 ? 'c' : (i < 2 ? 'l' : 'c')) + (i === 3 || i === 4 ? ' ' + st : '') + '">' + e(x) + '</td>'; }).join('') + '</tr>';
  }).join('');
  var T = d.total, tot = '<tr class="gt"><td colspan="5">TOTAL PERIODE ' + e(CH.fmtTgl(d.dari)) + ' s.d. ' + e(CH.fmtTgl(d.sampai)) + '</td>' + rkAngka(T).map(function (x) { return '<td class="c">' + e(x) + '</td>'; }).join('') + '</tr>';
  var css = '@page{size:A4 landscape;margin:8mm}body{font-size:8.5px;margin:0}table.rk{font-size:8.5px;width:100%}table.rk th{background:#dbe5f1;font-size:7.5px;padding:3px 2px;text-align:center}table.rk td{padding:2px 3px;border:1px solid #999}td.l{text-align:left}td.c{text-align:center}tr.hr td{background:#0b1b2e;color:#fff;font-weight:700;font-size:10px;padding:4px 6px}tr.sb td{background:#ffe699;font-weight:700}tr.gt td{background:#f4b183;font-weight:700;font-size:10px}td.tp{background:#c6efce;color:#006100;font-weight:700}td.tl{background:#ffc7ce;color:#9c0006;text-align:left}*{-webkit-print-color-adjust:exact;print-color-adjust:exact}';
  var ring = '<p style="font-size:10px">Rehab Medik rawat inap: <b>' + d.rehab + '</b> pasien' + (d.disaring ? '' : '') + ' • TOTAL PASIEN (rawat jalan + exclusive + vaksin + rehab): <b>' + d.totalSemua + '</b>' + (d.disaring ? ' • Disaring: Poli Exclusive, Vaksin, dan rehab tidak ikut.' : '') + '</p>' + (w.length ? '<p style="color:#9c0006;font-size:9px">' + w.map(e).join('<br>') + '</p>' : '') +
    '<p style="font-size:8px;color:#555">Hijau = tepat waktu • Merah = terlambat, keterangan diisi catatan laporan (toleransi ' + d.toleransi + ' menit, hanya poli spesialis) • Poli Exclusive &amp; Vaksin: rekap jumlah pasien saja, tanpa nama</p>';
  CH.printPdf('Rekap Laporan Harian Poliklinik Rawat Jalan', CH.fmtTgl(d.dari) + ' s.d. ' + CH.fmtTgl(d.sampai), '<table class="rk"><thead><tr>' + th + '</tr></thead><tbody>' + body + tot + '</tbody></table>' + ring, ['Dibuat oleh', 'Kepala Poli', 'Mengetahui'], { css: css });
}
function rkXlsHarian(d, rows) {
  var isi = [], hr = [];
  rows.forEach(function (r) {
    if (r.t === 'row') isi.push([r.tgl].concat(r.c));
  });
  d.hari.forEach(function (h) { hr.push([h.tanggal, h.hari, h.total.datang, h.total.laki, h.total.perempuan, h.total.tunai, h.total.bpjs, h.total.asuransi, h.rehab, h.total.datang + h.rehab]); });
  var T = d.total; isi.push(['TOTAL', '', '', '', '', ''].concat(RK_K.map(function (k) { return T[k]; })));
  CH.xlsx('rekap_laporan_' + d.dari + '_' + d.sampai + '.xlsx', [
    { name: 'Laporan Harian', head: ['TANGGAL'].concat(RK_HEAD), rows: isi },
    { name: 'Total per hari', head: ['Tanggal', 'Hari', 'Datang', 'L', 'P', 'Tunai', 'BPJS', 'Asuransi', 'Rehab medik', 'Total pasien'], rows: hr.concat([['TOTAL', '', T.datang, T.laki, T.perempuan, T.tunai, T.bpjs, T.asuransi, d.rehab, d.totalSemua]]) }]);
}
function rkPdf() { rkUnduh('pdf'); }
function rkXls() { rkUnduh('xls'); }

/* ---------- Kunjungan bulanan ---------- */
CH.kjTahun = null;
function render_kunjungan() {
  CH.kjTahun = CH.kjTahun || todayISO().substring(0, 4);
  $('section-kunjungan').innerHTML = CH.pageHead('Kunjungan Bulanan', 'Data bulan lalu diisi manual; bulan berjalan dari laporan harian.', '<input class="input" type="number" id="kjTh" value="' + CH.kjTahun + '" style="width:100px"><button class="btn sm" id="kjTg">Target Poli Exclusive</button>') + '<div id="kjBody">' + CH.skel() + '</div>';
  $('kjTh').onchange = function () { CH.kjTahun = this.value; render_kunjungan(); };
  CH.read('chKunjungan', [CH.kjTahun], function (d) {
    var el = $('kjBody'); if (!el) return; var B = ['Jan', 'Feb', 'Mar', 'Apr', 'Mei', 'Jun', 'Jul', 'Agu', 'Sep', 'Okt', 'Nov', 'Des'];
    var ex = d.exclusive;
    el.innerHTML = '<div class="grid mb-3" style="grid-template-columns:repeat(auto-fit,minmax(170px,1fr));gap:8px">' + CH.kpi('Rata-rata per bulan', d.rataPerBulan) + CH.kpi('Poli Exclusive ' + d.tahun, ex.total, ex.target ? 'target ' + ex.target : 'target belum diatur') + CH.kpi('Capaian target', ex.persen === null ? '–' : ex.persen + '%') + '</div>' +
      '<div class="card mb-3"><h6 class="mb-2">Total kunjungan: ' + d.tahun + ' (biru) — dibanding tahun lalu di tabel</h6>' + CH.bars(d.ini.map(function (x, i) { return { l: B[i], v: x.total || 0 }; })) + '</div>' +
      '<div class="card">' + CH.table([{ h: 'Bulan', f: function (r, i) { return B[i] + ' ' + esc(r.bulan.substring(0, 4)); } }, { h: 'Umum', r: 1, f: function (r) { return r.umum === null ? '–' : r.umum; } }, { h: 'BPJS', r: 1, f: function (r) { return r.bpjs === null ? '–' : r.bpjs; } }, { h: 'Asuransi lain', r: 1, f: function (r) { return r.lain === null ? '–' : r.lain; } }, { h: 'Total', r: 1, f: function (r) { return r.total === null ? '–' : '<b>' + r.total + '</b>'; } }, { h: 'Poli Exclusive', r: 1, f: function (r) { return r.poli_exclusive === null ? '–' : r.poli_exclusive; } },
      { h: 'Tahun lalu', r: 1, f: function (r, i) { var l = d.lalu[i]; if (l.total === null || r.total === null) return l.total === null ? '–' : l.total; var df = r.total - l.total; return l.total + ' <span class="tiny" style="color:var(--' + (df >= 0 ? 'primary' : 'danger') + ')">(' + (df >= 0 ? '+' : '') + df + ')</span>'; } }, { h: 'Sumber', f: function (r) { return r.sumber === 'awal' ? CH.badge('manual', 'b-gold') : (r.sumber ? CH.badge('laporan', 'b-blue') : ''); } },
      { h: '', f: function (r, i) { return '<button class="btn sm icon" data-kb="' + i + '">' + ic('edit', 14) + '</button>'; } }], d.ini) + '</div>';
    [].forEach.call(el.querySelectorAll('[data-kb]'), function (b) { b.onclick = function () { var r = d.ini[Number(b.getAttribute('data-kb'))]; CH.form('Data kunjungan ' + r.bulan, [{ k: 'umum', label: 'Umum / tunai', type: 'number', min: 0 }, { k: 'bpjs', label: 'BPJS', type: 'number', min: 0 }, { k: 'lain', label: 'Asuransi lain', type: 'number', min: 0 }, { k: 'poli_exclusive', label: 'Poli Exclusive', type: 'number', min: 0 }, { k: 'catatan', label: 'Catatan', w: 2 }], r, function (o, done, bt) { o.bulan = r.bulan; CH.write('chSimpanKunjungan', [o], function () { done(); render_kunjungan(); }, function (m) { done(m); }, bt); }); }; });
    $('kjTg').onclick = function () { CH.form('Target Poli Exclusive ' + d.tahun, [{ k: 'nilai', label: 'Target kunjungan setahun', type: 'number', min: 1, req: true }], { nilai: ex.target || '' }, function (o, done, bt) { call('chList', ['Target'], function (ts) { var cur = ts.filter(function (t) { return t.nama.toLowerCase().indexOf('exclusive') >= 0 && t.periode === d.tahun; })[0]; CH.write('chSave', ['Target', { id: cur ? cur.id : '', nama: 'Poli Exclusive', periode: d.tahun, nilai: o.nilai }], function () { done(); render_kunjungan(); }, function (m) { done(m); }, bt); }); }); };
  }, { ttl: 10000 });
}

/* ---------- Poli Exclusive & Vaksin Internasional (dibaca dari Spreadsheet; hanya Kepala Poli) ---------- */
CH.px = CH.px || { mod: 'exclusive', tab: 'data', rows: null, samar: false, dari: '', sampai: '' };
var PX_ALAMAT = 'Jl. R.A Basuni No.12, Jampirogo, Kec. Sooko, Kabupaten Mojokerto, Jawa Timur 61361 · 0853-4955-5542';
function pxNama() { return CH.px.mod === 'vaksin' ? 'Poli Vaksin Internasional RSI Sakinah' : 'Poli Exclusive Sakinah'; }
function pxHitung(rows) {
  var o = { total: rows.length, baru: 0, lama: 0, batal: 0, wa: 0, terdaftar: 0 };
  rows.forEach(function (r) { if (r.status === 'Batal') o.batal++; else o.terdaftar++; if (r.sasa_lama === 'Sasa') o.baru++; else if (r.sasa_lama === 'Lama') o.lama++; if (r.wa) o.wa++; });
  return o;
}
function pxGroup(rows, key) { var m = {}; rows.forEach(function (r) { var k = r[key] || '(kosong)'; m[k] = (m[k] || 0) + 1; }); return Object.keys(m).map(function (k) { return { l: k, v: m[k] }; }).sort(function (a, b) { return b.v - a.v; }); }
function pxHbars(items) {
  if (!items.length) return CH.empty('Belum ada data.');
  var mx = Math.max.apply(null, items.map(function (x) { return x.v; }).concat([1]));
  return items.map(function (x) { return '<div style="display:grid;grid-template-columns:minmax(90px,38%) 1fr 36px;gap:8px;align-items:center;margin:5px 0;font-size:13px"><div style="overflow:hidden;text-overflow:ellipsis;white-space:nowrap" title="' + esc(x.l) + '">' + esc(x.l) + '</div><div style="background:var(--line,#e5e7eb);border-radius:4px;height:10px"><div style="width:' + Math.max(3, Math.round(x.v / mx * 100)) + '%;height:10px;border-radius:4px;background:var(--primary)"></div></div><div style="text-align:right;font-weight:600">' + x.v + '</div></div>'; }).join('');
}
function pxFiltered() {
  var c = CH.px, rows = c.rows || [], g = function (id) { var e = $(id); return e ? e.value : ''; }, q = g('pxCari').trim().toLowerCase();
  return rows.filter(function (r) {
    if (c.mod === 'vaksin') return !q || (r.nama + ' ' + r.no).toLowerCase().indexOf(q) >= 0;
    return (!g('pxDok') || r.dokter === g('pxDok')) && (!g('pxPen') || r.penjamin === g('pxPen')) && (!g('pxSl') || r.sasa_lama === g('pxSl')) && (!g('pxSt') || r.status === g('pxSt')) && (!q || (r.nama + ' ' + r.rm).toLowerCase().indexOf(q) >= 0);
  });
}
function pxCols() {
  var vk = CH.px.mod === 'vaksin';
  return vk ? [{ h: 'No', k: 'no' }, { h: 'Tanggal', f: function (r) { return esc(CH.fmtTgl(r.tanggal)); } }, { h: 'Jam', k: 'jam' }, { h: 'Nama', k: 'nama' }, { h: 'Paket', k: 'paket' }, { h: 'Vaksin (batch)', k: 'vaksin' }]
    : [{ h: 'No', k: 'no' }, { h: 'Tanggal', f: function (r) { return esc(CH.fmtTgl(r.tanggal)); } }, { h: 'Jam', k: 'jam' }, { h: 'Nama Pasien', k: 'nama' }, { h: 'No RM', k: 'rm' }, { h: 'Sasa/Lama', f: function (r) { return r.sasa_lama === 'Sasa' ? CH.badge('Sasa', 'b-gold') : esc(r.sasa_lama); } }, { h: 'Jenis Pasien', k: 'penjamin' }, { h: 'Dokter', k: 'dokter' },
      { h: 'Status', f: function (r) { return r.status === 'Batal' ? CH.badge('Batal', 'b-red') : (r.wa ? CH.badge('WA Booking', 'b-blue') : CH.badge('Terdaftar', 'b-green')); } }];
}
function pxTglPanjang(iso) { var B = ['Januari', 'Februari', 'Maret', 'April', 'Mei', 'Juni', 'Juli', 'Agustus', 'September', 'Oktober', 'November', 'Desember']; var p = String(iso).split('-'); return Number(p[2]) + ' ' + B[Number(p[1]) - 1] + ' ' + p[0]; }
function pxRentang() { var a = CH.px.dari, z = CH.px.sampai; return a === z ? pxTglPanjang(a) : pxTglPanjang(a) + ' s.d. ' + pxTglPanjang(z); }
function render_px() {
  var c = CH.px, t = todayISO(); if (!c.dari) { c.dari = t; c.sampai = t; }
  var vk = c.mod === 'vaksin', box = $('section-px');
  box.innerHTML = '<div class="seg mb-3" id="pxMod"><button type="button" data-m="exclusive" class="' + (!vk ? 'on' : '') + '">Poli Exclusive</button><button type="button" data-m="vaksin" class="' + (vk ? 'on' : '') + '">Vaksin Internasional</button></div>' +
    '<div class="tabs mb-3" id="pxTab"><button type="button" data-t="lap" class="' + (c.tab === 'lap' ? 'on' : '') + '">Laporan &amp; Grafik</button><button type="button" data-t="data" class="' + (c.tab === 'data' ? 'on' : '') + '">Data Pendaftaran</button></div>' +
    '<div id="pxHead"></div><div class="card mb-3" id="pxFil"></div><div id="pxBody">' + CH.skel() + '</div>';
  [].forEach.call($('pxMod').querySelectorAll('button'), function (b) { b.onclick = function () { c.mod = b.getAttribute('data-m'); c.rows = null; render_px(); }; });
  [].forEach.call($('pxTab').querySelectorAll('button'), function (b) { b.onclick = function () { c.tab = b.getAttribute('data-t'); render_px(); }; });
  var data = c.tab === 'data';
  $('pxHead').innerHTML = '<div class="row-flex between mb-2" style="flex-wrap:wrap;gap:8px"><div><h5 style="font-family:Georgia,\'Times New Roman\',serif;font-size:22px">' + (data ? 'Data Pendaftaran' + (vk ? ' Vaksin' : '') : 'Laporan &amp; Grafik' + (vk ? ' Vaksin' : '')) + '</h5><div class="small muted" id="pxSub">Hanya tampil. ' + esc(pxRentang()) + '</div></div>' +
    '<div class="row-flex" style="gap:8px"><button class="btn" id="pxXls">' + ic('download', 14) + ' Excel</button><button class="btn" id="pxPdf">' + ic('file', 14) + ' PDF</button></div></div>';
  var f = '<div class="grid cols-2"><div class="field"><label>Dari tanggal</label><input class="input" type="date" id="pxDari" value="' + c.dari + '"></div><div class="field"><label>Sampai tanggal</label><input class="input" type="date" id="pxSampai" value="' + c.sampai + '"></div>';
  if (data) f += vk ? '<div class="field" style="grid-column:span 2"><label>Cari</label><input class="input" id="pxCari" placeholder="Nama atau nomor pendaftaran"></div>'
    : '<div class="field"><label>Dokter</label><select class="input" id="pxDok"></select></div><div class="field"><label>Penjamin</label><select class="input" id="pxPen"></select></div><div class="field"><label>Sasa / Lama</label><select class="input" id="pxSl">' + CH.opt([['Sasa', 'Sasa'], ['Lama', 'Lama']], '', 'Semua') + '</select></div><div class="field"><label>Status</label><select class="input" id="pxSt">' + CH.opt([['Terdaftar', 'Terdaftar'], ['Batal', 'Batal']], '', 'Semua') + '</select></div><div class="field"><label>Cari</label><input class="input" id="pxCari" placeholder="Nama / RM"></div>';
  f += '</div><div class="row-flex mt-2" style="gap:8px"><button type="button" class="btn sm" id="pxHari">Hari ini</button><button type="button" class="btn sm" id="pxBulan">Bulan ini</button></div>' + (vk ? '' : '<label class="check mt-2"><input type="checkbox" id="pxSamar"' + (c.samar ? ' checked' : '') + '> Samarkan nama &amp; No. RM (untuk tampilan di depan orang lain)</label>');
  $('pxFil').innerHTML = f;
  var muat = function () {
    c.dari = $('pxDari').value; c.sampai = $('pxSampai').value; c.samar = $('pxSamar') ? $('pxSamar').checked : false;
    $('pxSub').textContent = 'Hanya tampil. ' + pxRentang(); $('pxBody').innerHTML = CH.skel();
    call('chPxData', [c.mod, c.dari, c.sampai, c.samar], function (d) { c.rows = d.rows; c.waktu = d.waktu; pxIsi(); }, function (m) { $('pxBody').innerHTML = '<div class="alert err">' + esc(m) + '</div>'; });
  };
  $('pxHari').onclick = function () { $('pxDari').value = t; $('pxSampai').value = t; muat(); };
  $('pxBulan').onclick = function () { $('pxDari').value = t.substring(0, 8) + '01'; $('pxSampai').value = t; muat(); };
  ['pxDari', 'pxSampai', 'pxSamar'].forEach(function (id) { if ($(id)) $(id).onchange = muat; });
  ['pxDok', 'pxPen', 'pxSl', 'pxSt'].forEach(function (id) { if ($(id)) $(id).onchange = pxIsi; });
  if ($('pxCari')) $('pxCari').oninput = pxIsi;
  $('pxXls').onclick = function () { pxEkspor('xlsx'); }; $('pxPdf').onclick = function () { pxEkspor('pdf'); };
  muat();
}
function pxIsi() {
  var c = CH.px, rows = c.rows || [], el = $('pxBody'); if (!el) return;
  if (c.tab === 'data' && c.mod !== 'vaksin') {   // isi pilihan dokter & penjamin dari data, pertahankan pilihan
    [['pxDok', 'dokter', 'Semua dokter'], ['pxPen', 'penjamin', 'Semua']].forEach(function (x) { var s = $(x[0]), cur = s.value, m = {}; rows.forEach(function (r) { if (r[x[1]]) m[r[x[1]]] = 1; }); s.innerHTML = CH.opt(Object.keys(m).sort().map(function (k) { return [k, k]; }), cur, x[2]); });
  }
  var vis = c.tab === 'data' ? pxFiltered() : rows, h = pxHitung(vis);
  if (c.tab === 'lap') {
    var perHari = {}; vis.forEach(function (r) { perHari[r.tanggal] = (perHari[r.tanggal] || 0) + 1; });
    var hari = Object.keys(perHari).sort().map(function (k) { return { l: k.substring(8) + '/' + k.substring(5, 7), v: perHari[k] }; });
    var kpi = c.mod === 'vaksin' ? CH.kpi('Total pasien', h.total, '') : CH.kpi('Total', h.total, '') + CH.kpi('Pasien baru (Sasa)', h.baru, '') + CH.kpi('Pasien lama', h.lama, '') + CH.kpi('Dibatalkan', h.batal, '', h.batal ? 'warn' : '');
    el.innerHTML = '<div class="grid cols-4 mb-3" style="grid-template-columns:repeat(auto-fit,minmax(130px,1fr))">' + kpi + '</div>' +
      '<div class="card mb-3"><h6 class="mb-2">Pasien per hari</h6>' + CH.bars(hari) + '</div>' +
      (c.mod === 'vaksin' ? '<div class="card mb-3"><h6 class="mb-2">Per paket</h6>' + pxHbars(pxGroup(vis, 'paket')) + '</div><div class="card"><h6 class="mb-2">Per vaksin</h6>' + pxHbars(pxGroup(vis, 'vaksin')) + '</div>'
        : '<div class="card mb-3"><h6 class="mb-2">Per dokter</h6>' + pxHbars(pxGroup(vis, 'dokter')) + '</div><div class="card mb-3"><h6 class="mb-2">Per penjamin (jenis pasien)</h6>' + pxHbars(pxGroup(vis, 'penjamin')) + '</div><div class="card"><h6 class="mb-2">Sasa / Lama</h6>' + pxHbars([{ l: 'Sasa (baru)', v: h.baru }, { l: 'Lama', v: h.lama }]) + '</div>');
    return;
  }
  var chips = c.mod === 'vaksin' ? '' : '<div class="row-flex mb-2" style="gap:8px;flex-wrap:wrap">' + CH.badge('Terdaftar ' + h.terdaftar, 'b-green') + CH.badge('WA Booking ' + h.wa, 'b-blue') + CH.badge('Batal ' + h.batal, 'b-red') + '</div>';
  el.innerHTML = chips + '<div class="small muted mb-2">' + vis.length + ' data' + (c.samar ? ' • nama &amp; RM disamarkan' : '') + '</div>' + CH.table(pxCols(), vis.slice(0, 1000), { empty: 'Belum ada data pada rentang ini.' }) + (vis.length > 1000 ? '<div class="tiny muted mt-1">Menampilkan 1000 baris pertama; Excel/PDF memuat semuanya.</div>' : '');
}
function pxEkspor(fmt) {
  var c = CH.px, vk = c.mod === 'vaksin', rows = c.tab === 'data' ? pxFiltered() : (c.rows || []);
  if (!rows.length) { toast('Tidak ada data', 'Rentang/filter ini kosong.', 'warn'); return; }
  var h = pxHitung(rows), judul = c.tab === 'lap' ? 'Laporan & Grafik' + (vk ? ' Vaksin Internasional' : ' Pendaftaran') : 'Data Pendaftaran' + (vk ? ' Vaksin Internasional' : ''), sub = pxRentang() + ' · ' + rows.length + (vk ? ' pasien' : ' data');
  var head = vk ? ['No', 'Tanggal', 'Jam', 'Nama', 'Paket', 'Vaksin (batch)'] : ['No', 'Tanggal', 'Jam', 'Nama Pasien', 'No RM', 'Sasa/Lama', 'Jenis Pasien', 'Dokter', 'Status'];
  var cell = function (r, n) { var no = n || r.no; return vk ? [no, CH.fmtTgl(r.tanggal), r.jam, r.nama, r.paket, r.vaksin] : [no, CH.fmtTgl(r.tanggal), r.jam, r.nama, r.rm, r.sasa_lama, r.penjamin, r.dokter, r.status === 'Batal' ? 'Batal' : (r.wa ? 'WA Booking' : 'Terdaftar')]; };
  call('chCatatUnduh', [(vk ? 'vaksin' : 'poli exclusive') + ' ' + fmt, rows.length], function () { });
  var nm = (vk ? 'Data_Vaksin_' : 'Pendaftaran_') + c.dari + (c.dari === c.sampai ? '' : '_sd_' + c.sampai);
  if (fmt === 'xlsx') {
    var sheets = [{ name: 'Data Pendaftaran', head: head, rows: rows.map(cell) }];
    if (c.tab === 'lap') sheets = [{ name: 'Ringkasan', head: ['Keterangan', 'Jumlah'], rows: vk ? [['Total pasien', h.total]].concat(pxGroup(rows, 'paket').map(function (x) { return ['Paket: ' + x.l, x.v]; })) : [['Total', h.total], ['Pasien baru (Sasa)', h.baru], ['Pasien lama', h.lama], ['Dibatalkan', h.batal], ['WA Booking', h.wa]].concat(pxGroup(rows, 'dokter').map(function (x) { return ['Dokter: ' + x.l, x.v]; }), pxGroup(rows, 'penjamin').map(function (x) { return ['Penjamin: ' + x.l, x.v]; })) }].concat(sheets);
    CH.xlsx(nm + '.xlsx', sheets); return;
  }
  var w = window.open('', '_blank'); if (!w) { toast('Pop-up diblokir', 'Izinkan pop-up untuk membuat PDF.', 'warn'); return; }
  var oleh = (S.user && (S.user.nama || S.user.name || S.user.username)) || 'Administrator', tgl = pxTglPanjang(todayISO());
  var kpi = vk ? '' : '<div class="kp">' + [['Total', h.total], ['Pasien baru (Sasa)', h.baru], ['Pasien lama', h.lama], ['Dibatalkan', h.batal]].map(function (x) { return '<div><small>' + x[0].toUpperCase() + '</small><b>' + x[1] + '</b></div>'; }).join('') + '</div>';
  var body = '<table><thead><tr>' + head.map(function (x) { return '<th>' + esc(x) + '</th>'; }).join('') + '</tr></thead><tbody>' + rows.map(function (r, i) { return '<tr>' + cell(r, i + 1).map(function (x) { return '<td>' + esc(x) + '</td>'; }).join('') + '</tr>'; }).join('') + '</tbody></table>';
  if (c.tab === 'lap') body = '<div class="two"><div><h4>' + (vk ? 'Per paket' : 'Per dokter') + '</h4>' + pxGroup(rows, vk ? 'paket' : 'dokter').map(function (x) { return '<p><span>' + esc(x.l) + '</span><b>' + x.v + '</b></p>'; }).join('') + '</div><div><h4>' + (vk ? 'Per vaksin' : 'Per penjamin') + '</h4>' + pxGroup(rows, vk ? 'vaksin' : 'penjamin').map(function (x) { return '<p><span>' + esc(x.l) + '</span><b>' + x.v + '</b></p>'; }).join('') + '</div></div>';
  w.document.write('<!doctype html><html><head><meta charset="utf-8"><title>' + esc(nm) + '</title><style>@page{size:A4 landscape;margin:0 0 14mm;@bottom-left{content:"' + esc(pxNama()) + ' · dicetak ' + tgl + ' oleh ' + esc(oleh) + '";font:8px Arial;color:#8794a8;margin-left:12mm}@bottom-right{content:"Halaman " counter(page) " / " counter(pages);font:8px Arial;color:#8794a8;margin-right:12mm}}' +
    '*{-webkit-print-color-adjust:exact;print-color-adjust:exact}body{margin:0;font:11px Arial,sans-serif;color:#0b1b2e}.hd{background:#0b1b2e;color:#fff;padding:22px 12mm 16px;border-bottom:3px solid #c9a24a;display:flex;justify-content:space-between}.hd h1{margin:0 0 6px;font-size:20px}.hd small{font-size:9px}.hd em{color:#e0b85a;font-size:9px;font-style:normal;font-weight:700;letter-spacing:.5px}.ct{padding:18px 12mm}h2{margin:0 0 4px;font-size:17px}.sb{color:#5d6b82;margin-bottom:14px}.kp{display:flex;gap:12px;margin-bottom:14px}.kp div{flex:1;border:1px solid #e3e8ef;border-left:3px solid #c9a24a;padding:8px 10px}.kp small{display:block;font-size:8px;color:#5d6b82;letter-spacing:.4px}.kp b{font-size:20px}table{border-collapse:collapse;width:100%}th{background:#0b1b2e;color:#fff;text-align:left;padding:7px 8px;font-size:9px}td{padding:6px 8px;border-bottom:1px solid #e3e8ef;font-size:9.5px}tbody tr:nth-child(even) td{background:#f7f9fc}tr{page-break-inside:avoid}.two{display:flex;gap:24px}.two>div{flex:1}.two p{display:flex;justify-content:space-between;border-bottom:1px solid #e3e8ef;margin:0;padding:5px 0}h4{margin:0 0 6px}.nop{padding:0 12mm 12px}@media print{.nop{display:none}}</style></head><body>' +
    '<div class="hd"><div><h1>' + esc(pxNama()) + '</h1><small>' + esc(PX_ALAMAT) + '</small></div><em>LAPORAN</em></div><div class="ct"><h2>' + esc(judul) + ' — ' + esc(pxRentang()) + '</h2><div class="sb">' + esc(sub) + '</div>' + kpi + body + '</div><div class="nop"><button onclick="window.print()">Cetak / Simpan PDF</button></div></body></html>');
  w.document.close(); setTimeout(function () { try { w.focus(); w.print(); } catch (e) { /* abaikan */ } }, 500);
}

/* ---------- Indikator mutu ---------- */
CH.mp = null;
function render_mutu() {
  CH.mp = CH.mp || todayISO().substring(0, 7);
  var box = $('section-mutu');
  box.innerHTML = CH.pageHead('Indikator Mutu', 'Hasil = numerator ÷ denominator × 100. Isi capaian tiap bulan.', '<input class="input" type="month" id="mtP" value="' + CH.mp + '" style="width:160px">' + (isAdmin() ? '<button class="btn primary sm" id="mtNew">' + ic('plus', 14) + ' Indikator</button>' : '')) + '<div id="mtBody">' + CH.skel() + '</div>';
  $('mtP').onchange = function () { CH.mp = this.value; render_mutu(); };
  if (isAdmin()) $('mtNew').onclick = function () { mtEdit(null); };
  CH.read('chList', ['Indikator'], function (ind) {
    CH.read('chList', ['Capaian'], function (cps) {
      var el = $('mtBody'); if (!el) return;
      var cap = function (id, p) { return cps.filter(function (c) { return c.id_indikator === id && c.periode === p; })[0]; };
      el.innerHTML = CH.table([{ h: 'Indikator', f: function (r) { return esc(r.nama) + (r.aktif === '0' ? ' ' + CH.badge('nonaktif', 'b-red') : ''); } }, { h: 'Target', f: function (r) { return r.target === '' ? '<span class="muted">belum diatur</span>' : esc((r.arah_target || '>=') + ' ' + r.target + '%'); } },
        { h: 'Capaian ' + CH.mp, f: function (r) { var c = cap(r.id, CH.mp); if (!c) return '<span class="muted">belum diisi</span>'; var ok = r.target === '' ? true : (r.arah_target === '<=' ? Number(c.hasil) <= Number(r.target) : Number(c.hasil) >= Number(r.target)); return CH.badge(c.hasil + '%', ok ? 'b-green' : 'b-gold') + ' <span class="tiny muted">' + c.numerator + '/' + c.denominator + '</span>'; } },
        { h: 'Tren', f: function (r) { return CH.bars(cps.filter(function (c) { return c.id_indikator === r.id; }).sort(function (a, b) { return a.periode.localeCompare(b.periode); }).slice(-6).map(function (c) { return { l: c.periode.substring(5), v: Number(c.hasil) }; })).replace('max-height:200px', 'max-height:50px;width:140px'); } },
        { h: '', f: function (r, i) { return '<button class="btn sm" data-ci="' + i + '">Isi capaian</button>' + (isAdmin() ? ' <button class="btn sm icon" data-ie="' + i + '">' + ic('edit', 14) + '</button>' : ''); } }], ind, { empty: 'Belum ada indikator.' });
      [].forEach.call(el.querySelectorAll('[data-ci]'), function (b) { b.onclick = function () { mtCap(ind[Number(b.getAttribute('data-ci'))], cap(ind[Number(b.getAttribute('data-ci'))].id, CH.mp)); }; });
      [].forEach.call(el.querySelectorAll('[data-ie]'), function (b) { b.onclick = function () { mtEdit(ind[Number(b.getAttribute('data-ie'))]); }; });
    }, { ttl: 8000 });
  }, { ttl: 8000 });
}
function mtCap(ind, cur) {
  var auto = ind.otomatis === '1', hint = auto ? 'Tombol "Isi otomatis" menghitung dari laporan harian (dokter tepat waktu).' : '';
  var m = CH.form('Capaian: ' + ind.nama + ' — ' + CH.mp, [{ k: 'numerator', label: 'Numerator', type: 'number', min: 0, req: true, hint: hint }, { k: 'denominator', label: 'Denominator (harus > 0)', type: 'number', min: 1, req: true }], cur || {}, function (o, done, btn) {
    CH.write('chSimpanCapaian', [{ periode: CH.mp, id_indikator: ind.id, numerator: o.numerator, denominator: o.denominator }], function (d) { toast('Tersimpan', 'Hasil ' + d.hasil + '%'); done(); render_mutu(); }, function (mm) { done(mm); }, btn);
  }, { extra: auto ? '<button class="btn" type="button" id="mtAuto" style="margin-right:auto">Isi otomatis</button>' : '' });
  if (auto) $('mtAuto').onclick = function () { call('chIsiOtomatis', [ind.id, CH.mp], function (d) { $('chf_numerator').value = d.numerator; $('chf_denominator').value = d.denominator; if (!d.denominator) toast('Belum ada laporan', 'Belum ada laporan terukur di bulan ini.', 'warn'); }); };
}
function mtEdit(r) {
  CH.form(r ? 'Ubah indikator' : 'Indikator baru', [{ k: 'nama', label: 'Nama indikator', req: true, w: 2 }, { k: 'numerator', label: 'Definisi numerator', w: 2 }, { k: 'denominator', label: 'Definisi denominator', w: 2 }, { k: 'target', label: 'Target (%)', type: 'number' }, { k: 'arah_target', label: 'Arah target', type: 'select', opts: [['>=', 'Minimal (≥)'], ['<=', 'Maksimal (≤)']], def: '>=' }, { k: 'aktif', label: 'Status', type: 'select', opts: [['1', 'Aktif'], ['0', 'Nonaktif']], def: '1' }], r || {}, function (o, done, btn) { if (r) o.id = r.id; CH.write('chSave', ['Indikator', o], function () { done(); render_mutu(); }, function (m) { done(m); }, btn); });
}

/* ---------- Komplain ---------- */
CH.KAT = ['waktu tunggu', 'jadwal dokter', 'komunikasi', 'sikap petugas', 'pendampingan lansia', 'pendaftaran', 'keselamatan pasien', 'sarana', 'lainnya'];
function render_komplain() {
  $('section-komplain').innerHTML = CH.pageHead('Komplain Pasien', 'Hanya Kepala Poli. Jangan menulis nama atau nomor telepon pasien.') + '<div id="kmBody"></div>';
  CH.ref(function () {
    CH.crudTable('Komplain', [{ h: 'Tanggal', f: function (r) { return esc(CH.fmtTgl(r.tanggal)); } }, { h: 'Kategori', f: function (r) { return esc(r.kategori) + (r.kategori === 'keselamatan pasien' ? ' ' + CH.badge('Komite Mutu', 'b-red') : ''); } }, { h: 'Ringkasan', k: 'ringkasan' }, { h: 'PIC', k: 'pic' }, { h: 'Tenggat', f: function (r) { return esc(CH.fmtTgl(r.tenggat)); } }, { h: 'Status', f: function (r) { return CH.badge(r.status, r.status === 'selesai' ? 'b-green' : (r.status === 'baru' ? 'b-red' : 'b-gold')); } }],
      function () { return [{ k: 'tanggal', label: 'Tanggal', type: 'date', def: todayISO(), req: true }, { k: 'id_poli', label: 'Poli', type: 'select', opts: (S.poli || []).map(function (p) { return [p.id, p.nama]; }), empty: '—' }, { k: 'sumber', label: 'Sumber (mis. kotak saran, WA)' }, { k: 'kategori', label: 'Kategori', type: 'select', opts: CH.KAT.map(function (k) { return [k, k]; }), req: true, hint: 'Keselamatan pasien: teruskan ke Komite Mutu.' }, { k: 'ringkasan', label: 'Ringkasan (tanpa nama/telepon pasien)', type: 'textarea', req: true, w: 2 }, { k: 'akar', label: 'Akar masalah', type: 'textarea', w: 2 }, { k: 'dampak', label: 'Dampak', w: 2 }, { k: 'pic', label: 'Penanggung jawab tindak lanjut' }, { k: 'tenggat', label: 'Tenggat', type: 'date' }, { k: 'tindakan', label: 'Tindakan', type: 'textarea', w: 2 }, { k: 'status', label: 'Status', type: 'select', opts: [['baru', 'Baru'], ['diproses', 'Diproses'], ['selesai', 'Selesai']], def: 'baru' }]; },
      { title: 'komplain', body: 'kmBody', reload: render_komplain, canDelete: true, sort: function (a, b) { return b.tanggal.localeCompare(a.tanggal); } });
  });
}

/* ---------- Rekap kerusakan alat ---------- */
function render_rusakrekap() {
  $('section-rusakrekap').innerHTML = CH.pageHead('Rekap Kerusakan Alat & Jaringan', 'Perbarui status: dilaporkan → diteruskan ke ATEM/IT → dikerjakan → selesai.') + '<div id="rkrStat"></div><div id="rkrBody"></div>';
  call('chKerusakanRekap', [], function (d) {
    $('rkrStat').innerHTML = '<div class="grid mb-3" style="grid-template-columns:repeat(auto-fit,minmax(170px,1fr));gap:8px">' + CH.kpi('Rata-rata selesai', d.rata_hari_selesai === null ? '–' : d.rata_hari_selesai + ' hari', d.selesai + ' laporan selesai') + '</div>' + (d.sering.length ? '<div class="card mb-3"><h6 class="mb-2">Paling sering rusak</h6>' + CH.table([{ h: 'Alat', k: 'alat' }, { h: 'Jumlah laporan', k: 'jumlah', r: 1 }], d.sering) + '</div>' : '');
  });
  CH.crudTable('Kerusakan', [{ h: 'Tanggal', f: function (r) { return esc(CH.fmtTgl(r.tanggal)); } }, { h: 'Jenis', k: 'jenis' }, { h: 'Alat', f: function (r) { return esc(r.alat) + (r.menghambat === '1' ? ' ' + CH.badge('menghambat', 'b-red') : ''); } }, { h: 'Lokasi', k: 'lokasi' }, { h: 'Keterangan', k: 'keterangan' }, { h: 'Foto', f: function (r) { return r.id_foto ? '<button class="btn sm" data-foto="' + r.id + '">Lihat</button>' : ''; } }, { h: 'Status', f: function (r) { return CH.badge(r.status, r.status === 'selesai' ? 'b-green' : 'b-gold'); } }],
    function () { return [{ k: 'status', label: 'Status', type: 'select', opts: [['dilaporkan', 'Dilaporkan'], ['diteruskan ke ATEM/IT', 'Diteruskan ke ATEM/IT'], ['dikerjakan', 'Dikerjakan'], ['selesai', 'Selesai']], req: true }, { k: 'keterangan', label: 'Keterangan', type: 'textarea', w: 2 }]; },
    { title: 'kerusakan', body: 'rkrBody', reload: render_rusakrekap, noAdd: true, sort: function (a, b) { return b.tanggal.localeCompare(a.tanggal); } });
  $('rkrBody').addEventListener('click', function (e) { var b = e.target.closest ? e.target.closest('[data-foto]') : null; if (!b) return; call('chFotoKerusakan', [b.getAttribute('data-foto')], function (d) { showPdf; var w = document.createElement('div'); CH.form('Foto kerusakan', [], {}, function () { }, { cols: 1 }); $('chFormModal').querySelector('.modal-body').innerHTML = '<img alt="Foto kerusakan" style="max-width:100%;border-radius:8px" src="data:' + d.mime + ';base64,' + d.base64 + '">'; $('chFormOk').style.display = 'none'; }); });
}

/* ---------- Penilaian IKI (70% sasaran + 15% disiplin + 15% kemampuan) ---------- */
CH.ikiTri = null; CH.ikiTab = 'nilai';
CH.KEMAMPUAN = ['Motivasi Kerja', 'Kerjasama', 'Inisiatif', 'Kreatifitas', 'Pengembangan Diri', 'Komunikasi', 'Integritas', 'Loyalitas', 'Leadership', 'Fokus pelanggan / User'];
function ikiTriNow() { var d = new Date(); return d.getFullYear() + '-Q' + (Math.floor(d.getMonth() / 3) + 1); }
function render_iki() {
  CH.ikiTri = CH.ikiTri || ikiTriNow();
  var y = Number(CH.ikiTri.substring(0, 4)), tris = []; for (var yy = y + 1; yy >= y - 2; yy--) for (var q = 4; q >= 1; q--) tris.push([yy + '-Q' + q, 'Triwulan ' + q + ' ' + yy]);
  $('section-iki').innerHTML = CH.pageHead('Penilaian IKI', 'Nilai akhir = 70% sasaran kerja + 15% disiplin + 15% kemampuan.', '<select class="input" id="ikTri" style="width:190px">' + CH.opt(tris, CH.ikiTri) + '</select>' + (CH.ikiTab === 'uraian' ? '<button class="btn sm" id="ikLembar">Samakan dengan lembar IKI</button>' : '')) +
    '<div class="row-flex mb-3" style="gap:6px"><button class="btn sm' + (CH.ikiTab === 'nilai' ? ' primary' : '') + '" data-it="nilai">Penilaian</button><button class="btn sm' + (CH.ikiTab === 'lengkap' ? ' primary' : '') + '" data-it="lengkap">Laporan lengkap</button><button class="btn sm' + (CH.ikiTab === 'uraian' ? ' primary' : '') + '" data-it="uraian">Uraian sasaran</button></div><div id="ikBody">' + CH.skel() + '</div>';
  $('ikTri').onchange = function () { CH.ikiTri = this.value; render_iki(); };
  if ($('ikLembar')) $('ikLembar').onclick = function () { confirmBox('Samakan 16 uraian sasaran dan bobotnya dengan lembar IKI? Teks uraian yang ada diganti urut (nilai yang sudah tersimpan tetap aman), uraian lebih dari 16 dinonaktifkan.', function () { CH.write('chIkiTerapkanLembar', [], function (x, r) { toast('Selesai', r.message || ''); render_iki(); }, null, $('ikLembar')); }); };
  [].forEach.call($('section-iki').querySelectorAll('[data-it]'), function (b) { b.onclick = function () { CH.ikiTab = b.getAttribute('data-it'); render_iki(); }; });
  CH.ref(function () { if (CH.ikiTab === 'uraian') ikUraian(); else if (CH.ikiTab === 'lengkap') ikLengkap(); else ikRekap(); });
}
function ikUraian() {
  CH.crudTable('IKI_Uraian', [{ h: 'Uraian', k: 'uraian' }, { h: 'Bobot', k: 'bobot', r: 1 }, { h: 'Sumber nilai', f: function (r) { return esc({ laporan: 'Kelengkapan laporan (otomatis)', rapat: 'Kehadiran rapat (otomatis)', manual: 'Manual' }[r.sumber] || r.sumber); } }, { h: 'Aktif', f: function (r) { return r.aktif === '0' ? CH.badge('Nonaktif', 'b-red') : CH.badge('Aktif', 'b-green'); } }],
    function () { return [{ k: 'uraian', label: 'Uraian sasaran kerja', req: true, w: 2 }, { k: 'bobot', label: 'Bobot', type: 'number', step: 'any', req: true }, { k: 'sumber', label: 'Sumber nilai', type: 'select', opts: [['manual', 'Manual'], ['laporan', 'Kelengkapan laporan harian'], ['rapat', 'Kehadiran rapat']], def: 'manual' }, { k: 'aktif', label: 'Status', type: 'select', opts: [['1', 'Aktif'], ['0', 'Nonaktif']], def: '1' }]; },
    { title: 'uraian IKI', body: 'ikBody', reload: render_iki, canDelete: true, hint: 'Isi 16 uraian asli dari lembar IKI. Bobot dinormalisasi otomatis saat dihitung.' });
}
function ikLengkap() {
  call('chIkiLengkap', [CH.ikiTri], function (d) {
    var f = function (v) { return v === null || v === undefined || v === '' ? '–' : v; }, st = d.staf;
    var baris = [];
    d.uraian.forEach(function (u) { baris.push({ k: 'Sasaran kerja (70%)', n: u.uraian + ' (bobot ' + u.bobot + ')', v: function (x) { return f(x.u[u.id]); } }); });
    baris.push({ k: 'Hasil', n: 'Nilai sasaran kerja', b: 1, v: function (x) { return f(x.sasaran); } }, { k: 'Hasil', n: 'Disiplin (15%)', b: 1, v: function (x) { return f(x.disiplin); } });
    CH.KEMAMPUAN.forEach(function (k, i) { baris.push({ k: 'Kemampuan (15%)', n: (i + 1) + '. ' + k, v: function (x) { return f(x.kemampuan[i]); } }); });
    baris.push({ k: 'Hasil', n: 'Nilai kemampuan', b: 1, v: function (x) { return f(x.kemampuanNilai); } }, { k: 'Hasil', n: 'NILAI AKHIR', b: 1, v: function (x) { return f(x.akhir); } }, { k: 'Hasil', n: 'Status', v: function (x) { return x.status === 'final' ? 'Final' : (x.status === 'draf' ? 'Draf' : 'Belum dinilai'); } });
    var tbl = function (print) {
      var th = print ? 'border:1px solid #444;padding:3px 5px;font-size:10px' : '';
      return '<table class="table"' + (print ? ' style="border-collapse:collapse;width:100%"' : '') + '><thead><tr><th' + (print ? ' style="' + th + '"' : '') + '>Uraian</th>' + st.map(function (x) { return '<th' + (print ? ' style="' + th + ';text-align:center"' : ' style="text-align:center;min-width:90px"') + '>' + esc(x.nama) + '</th>'; }).join('') + '</tr></thead><tbody>' +
        baris.map(function (r) { return '<tr' + (r.b ? ' style="background:rgba(201,162,74,.15)"' : '') + '><td' + (print ? ' style="' + th + '"' : '') + '>' + (r.b ? '<b>' + esc(r.n) + '</b>' : esc(r.n)) + '</td>' + st.map(function (x) { return '<td' + (print ? ' style="' + th + ';text-align:center"' : ' style="text-align:center"') + '>' + (r.b ? '<b>' + esc(r.v(x)) + '</b>' : esc(r.v(x))) + '</td>'; }).join('') + '</tr>'; }).join('') + '</tbody></table>';
    };
    var cat = st.filter(function (x) { return x.kelebihan || x.kekurangan || x.tanggapan; });
    var catat = function () { return cat.map(function (x) { return '<p style="font-size:11px"><b>' + esc(x.nama) + '</b><br>Kelebihan: ' + esc(x.kelebihan || '-') + '<br>Kekurangan: ' + esc(x.kekurangan || '-') + '<br>Tanggapan: ' + esc(x.tanggapan || '-') + '</p>'; }).join(''); };
    $('ikBody').innerHTML = '<div class="card"><div class="row-flex between mb-2"><h6>Laporan lengkap ' + esc(d.triwulan) + ' • ' + st.length + ' petugas</h6><div class="row-flex" style="gap:6px"><button class="btn sm" id="ikLPdf">' + ic('download', 14) + ' PDF</button><button class="btn sm" id="ikLXls">' + ic('download', 14) + ' Excel</button></div></div><div style="overflow:auto">' + (st.length ? tbl(false) : CH.empty('Belum ada petugas.')) + '</div>' +
      (cat.length ? '<h6 class="mt-3 mb-2">Catatan penilai</h6>' + catat() : '') + '</div>';
    $('ikLPdf').onclick = function () { CH.printPdf('Laporan Lengkap Penilaian IKI', d.triwulan + ' • Penilai: ' + (d.penilai || '-'), tbl(true) + catat(), ['Dibuat oleh', 'Kepala Poli', 'Pejabat penilai']); };
    $('ikLXls').onclick = function () { CH.xlsx('IKI_lengkap_' + d.triwulan + '.xlsx', [{ name: 'IKI', head: ['Uraian'].concat(st.map(function (x) { return x.nama; })), rows: baris.map(function (r) { return [r.n].concat(st.map(function (x) { return r.v(x); })); }) }]); };
  });
}
function ikRekap() {
  call('chIkiRekap', [CH.ikiTri], function (rk) {
    var by = {}; rk.forEach(function (x) { by[x.id_petugas] = x; });
    var pts = (S.petugas || []);
    $('ikBody').innerHTML = '<div class="card mb-3"><div class="row-flex between mb-2"><h6>Peringkat ' + esc(CH.ikiTri) + '</h6><div class="row-flex" style="gap:6px"><button class="btn sm" id="ikPdf">' + ic('download', 14) + ' PDF</button><button class="btn sm" id="ikXls">' + ic('download', 14) + ' Excel</button></div></div>' +
      CH.table([{ h: '#', f: function (r) { return r.peringkat; } }, { h: 'Nama', k: 'nama' }, { h: 'Nilai akhir', r: 1, f: function (r) { return '<b>' + r.nilai_akhir + '</b>'; } }, { h: 'Status', f: function (r) { return r.status === 'final' ? CH.badge('Final', 'b-green') : CH.badge('Draf', 'b-gold'); } }], rk, { empty: 'Belum ada penilaian pada triwulan ini.' }) + '</div>' +
      '<div class="card"><h6 class="mb-2">Nilai petugas</h6>' + CH.table([{ h: 'Nama', f: function (p) { return esc(p.nama); } }, { h: 'Status', f: function (p) { var x = by[p.id]; return x ? (x.status === 'final' ? CH.badge('Final ' + x.nilai_akhir, 'b-green') : CH.badge('Draf ' + x.nilai_akhir, 'b-gold')) : '<span class="muted">belum dinilai</span>'; } }, { h: '', f: function (p) { return '<button class="btn sm" data-ik="' + p.id + '">' + (by[p.id] ? 'Buka' : 'Mulai nilai') + '</button>'; } }], pts) + '</div>';
    [].forEach.call($('ikBody').querySelectorAll('[data-ik]'), function (b) { b.onclick = function () { ikBuka(b.getAttribute('data-ik')); }; });
    $('ikPdf').onclick = function () { CH.printPdf('Rekap Penilaian IKI', CH.ikiTri, CH.printTable([{ h: 'Peringkat', k: 'peringkat' }, { h: 'Nama', k: 'nama' }, { h: 'Nilai akhir', k: 'nilai_akhir', r: 1 }, { h: 'Status', k: 'status' }], rk), ['Dibuat oleh', 'Kepala Poli', 'Pejabat penilai']); };
    $('ikXls').onclick = function () { CH.xlsx('rekap_IKI_' + CH.ikiTri + '.xlsx', [{ name: 'IKI', head: ['Peringkat', 'Nama', 'Nilai akhir', 'Status'], rows: rk.map(function (x) { return [x.peringkat, x.nama, x.nilai_akhir, x.status]; }) }]); };
  });
}

/* Lembar IKI resmi (A4, 2 halaman). nilai dihitung di sini dari angka yang sedang dilihat, rumus sama dengan server. */
function ikFmt(v, dec) { var x = Math.round(Number(v) * 100) / 100; var t = dec ? x.toFixed(dec) : String(x); return t.replace('.', ','); }
function ikCetakLembar(d, n, dis) {
  var e = esc, u = d.uraian, pj = d.pejabat || { penilai: {}, atasan: {} }, pt = d.petugas, A = d.auto || {};
  var bobotT = u.reduce(function (s, x) { return s + (Number(x.bobot) || 0); }, 0) || 1, tw = 0, tn = 0, tot = 0, sumN = 0;
  var rowsU = u.map(function (x, i) {
    var b = (Number(x.bobot) || 0) / bobotT * 100, v = n.u && n.u[x.id] !== undefined && n.u[x.id] !== '' ? Number(n.u[x.id]) : null;
    if (v !== null && !isNaN(v)) { tw += b; tn += b * v; tot += b * v / 100; sumN += v; }
    return '<tr><td class="c">' + (i + 1) + '</td><td>' + e(x.uraian) + '</td><td class="c">' + ikFmt(b) + '%</td><td class="c">' + (v === null ? '' : ikFmt(v)) + '</td><td class="c">' + (v === null ? '' : ikFmt(b * v / 100)) + '</td></tr>';
  }).join('');
  var ski = tw ? tn / tw : 0, km = (n.kemampuan || []).map(Number).filter(function (x) { return !isNaN(x) && x > 0; }), kt = km.length ? km.reduce(function (s, x) { return s + x; }, 0) / km.length * 10 : 0;
  dis = Number(dis) || 0; var X = Math.max(0, 100 - dis), akhir = ski * .7 + dis * .15 + kt * .15;
  var pr = A.pelanggaranRinci || [0, 0, 0, 0, 0], lain = A.pelanggaranLain || 0;
  var dRows = ['Masuk terlambat', 'Pulang lebih awal', 'Tidak masuk tanpa alasan', 'Kelengkapan seragam dan sepatu hitam', 'Make up dan bau badan'].map(function (t, i) { return '<tr><td class="c">' + (i + 1) + '</td><td>' + e(t) + '</td><td class="c">' + (X === 0 ? 0 : pr[i]) + '</td><td></td></tr>'; }).join('');
  var kRows = CH.KEMAMPUAN.map(function (t, i) { var v = (n.kemampuan || [])[i]; return '<tr><td class="c">' + (i + 1) + '</td><td>' + e(t) + '</td><td class="c">' + (v ? ikFmt(v) : '') + '</td><td></td></tr>'; }).join('');
  var tri = String(d.triwulan || ''), q = (tri.match(/Q(\d)/) || [])[1] || '', romawi = { 1: 'I', 2: 'II', 3: 'III', 4: 'IV' }[q] || q, tahun = tri.substring(0, 4);
  var logo = typeof SDR_LOGO_B64 !== 'undefined' ? '<img src="data:image/png;base64,' + SDR_LOGO_B64 + '" style="height:54px">' : '';
  var kv = function (k, v) { return '<tr><td style="width:62px">' + k + '</td><td>: ' + e(v || '') + '</td></tr>'; };
  var ttd = function (judul, nama, nip) { return '<div><div>' + judul + '</div><div style="height:62px"></div><div><b>( ' + e(nama || '........................') + ' )</b></div><div>' + e(nip || '') + '</div></div>'; };
  var css = '@page{size:A4 portrait;margin:11mm 12mm}*{-webkit-print-color-adjust:exact;print-color-adjust:exact}body{font:10.5px Arial,sans-serif;color:#000;margin:0}.kop{display:flex;align-items:center;gap:12px;border-bottom:3px solid #009966;padding-bottom:6px;margin-bottom:8px}.kop b{font-size:15px;display:block}.kop span{font-size:9.5px}h2{text-align:center;font-size:14px;margin:6px 0 8px}table{border-collapse:collapse;width:100%}.g td,.g th{border:1px solid #000;padding:3px 5px}.g th{background:#d9d9d9;text-align:center}.c{text-align:center}.sec{background:#bdd7ee;font-weight:700;display:flex;justify-content:space-between;padding:3px 6px;border:1px solid #000;margin-top:8px}.pb{page-break-before:always}.kot{border:1px solid #000;min-height:46px;padding:4px;margin-bottom:6px;white-space:pre-wrap}.tt{display:flex;justify-content:space-around;text-align:center;margin-top:10px}.tt>div{width:32%}.hit td{border:1px solid #000;padding:4px 6px}';
  var hal1 = '<div class="kop">' + logo + '<div><b>RUMAH SAKIT ISLAM SAKINAH MOJOKERTO</b><span>' + e(PX_ALAMAT) + '</span></div></div><h2>INDIKATOR KINERJA INDIVIDU ( IKI )</h2>' +
    '<table><tr><td style="width:62px">PERIODE</td><td>: Triwulan ' + romawi + ' ' + e(tahun) + '</td></tr><tr><td>UNIT</td><td>: AMBULATORY DEPARTMENT</td></tr></table>' +
    '<table style="margin-top:8px"><tr><td style="width:50%;vertical-align:top"><b>KARYAWAN YANG DINILAI</b><table>' + kv('NAMA', pt.nama_lengkap) + kv('NIP', pt.nip) + kv('JABATAN', pt.jabatan) + '</table></td>' +
    '<td style="vertical-align:top"><b>PEJABAT PENILAI</b><table>' + kv('NAMA', pj.penilai.nama) + kv('NIP', pj.penilai.nip) + kv('JABATAN', pj.penilai.jabatan) + '</table><b>ATASAN PEJABAT PENILAI</b><table>' + kv('NAMA', pj.atasan.nama) + kv('NIP', pj.atasan.nip) + kv('JABATAN', pj.atasan.jabatan) + '</table></td></tr></table>' +
    '<div class="sec"><span>I. SASARAN KERJA INDIVIDU (SKI)</span><span>BOBOT 70 %</span></div>' +
    '<table class="g"><thead><tr><th style="width:26px">NO</th><th>Uraian Tugas</th><th style="width:48px">Bobot %</th><th style="width:44px">Nilai</th><th style="width:62px">Keterangan</th></tr></thead><tbody>' + rowsU +
    '<tr><td></td><td class="c"><b>NILAI SKI</b></td><td class="c"><b>' + ikFmt(tw) + '%</b></td><td class="c"><b>' + ikFmt(sumN) + '</b></td><td class="c"><b>' + ikFmt(ski, 2) + '</b></td></tr></tbody></table>';
  var hal2 = '<div class="pb"></div><div class="sec" style="margin-top:0"><span>II. DISIPLIN dan PENAMPILAN</span><span>BOBOT 15 %</span></div>' +
    '<table class="g"><thead><tr><th style="width:26px">NO</th><th>Uraian</th><th style="width:70px">Nilai</th><th style="width:90px">Keterangan</th></tr></thead><tbody>' + dRows +
    '<tr><td></td><td class="c"><b>TOTAL NILAI</b></td><td class="c"><b>' + X + ' (X)</b></td><td></td></tr><tr><td></td><td class="c"><b>NILAI DISIPLIN &nbsp; 100 - (X)</b></td><td class="c"><b>' + ikFmt(dis) + '</b></td><td></td></tr></tbody></table>' +
    '<div style="font-size:9.5px;margin:3px 0">Keterangan : Nilai disiplin untuk satu periode penilaian 100 (seratus) poin. Setiap kali pelanggaran akan mengurangi 1 (satu) poin.</div>' +
    '<div class="sec"><span>III. KEMAMPUAN TERTENTU</span><span>BOBOT 15 %</span></div>' +
    '<table class="g"><thead><tr><th style="width:26px">NO</th><th>URAIAN</th><th style="width:70px">Nilai (1-10)</th><th style="width:90px">Keterangan</th></tr></thead><tbody>' + kRows +
    '<tr><td></td><td class="c"><b>RATA - RATA NILAI KEMAMPUAN TERTENTU (N.KT)</b></td><td class="c"><b>' + ikFmt(kt) + '</b></td><td></td></tr></tbody></table>' +
    '<div class="sec"><span>IV. PENDAPAT PENILAI</span></div><div style="padding:2px 0"><b>KELEBIHAN</b></div><div class="kot">' + e(n.kelebihan || '') + '</div><div><b>KEKURANGAN</b></div><div class="kot">' + e(n.kekurangan || '') + '</div>' +
    '<div class="sec"><span>V. PENDAPAT KARYAWAN YANG DINILAI</span></div><div style="padding:2px 0"><b>TANGGAPAN / PRESTASI YANG DIANGGAP MENONJOL / PEMBINAAN YANG DIBUTUHKAN</b></div><div class="kot">' + e(n.tanggapan || '') + '</div>' +
    '<table class="hit"><tr><td><b>NILAI AKHIR :</b> (70% x Nilai SKI)+(15% x Nilai Disiplin)+(15% x Nilai KT)</td></tr><tr><td class="c">( 70 % X ' + ikFmt(ski) + ' ) + ( 15 % X ' + ikFmt(dis) + ' ) + ( 15 % X ' + ikFmt(kt) + ' ) &nbsp;&nbsp; = &nbsp;&nbsp; <b style="font-size:13px">' + ikFmt(akhir, 2) + '</b></td></tr></table>' +
    '<div class="tt">' + ttd('Atasan Langsung', pj.penilai.nama, pj.penilai.nip) + ttd('Yang Dinilai', pt.nama_lengkap, pt.nip) + '</div><div class="tt" style="margin-top:4px">' + ttd('Atasan Pejabat Penilai', pj.atasan.nama, pj.atasan.nip) + '</div>';
  var w = window.open('', '_blank'); if (!w) { toast('Pop-up diblokir', 'Izinkan pop-up untuk mencetak.', 'warn'); return; }
  w.document.write('<!doctype html><html><head><meta charset="utf-8"><title>IKI ' + e(pt.nama_lengkap) + '</title><style>' + css + '</style></head><body>' + hal1 + hal2 + '</body></html>');
  w.document.close(); setTimeout(function () { try { w.focus(); w.print(); } catch (x) { /* abaikan */ } }, 500);
}
function ikBuka(id) {
  call('chIkiBuka', [id, CH.ikiTri], function (d) {
    var n = d.data.nilai, sm = d.data.sumber, final = d.data.status === 'final', u = d.uraian;
    var m = $('chFormModal'); if (!m) { m = document.createElement('div'); m.className = 'modal top'; m.id = 'chFormModal'; document.body.appendChild(m); }
    var a = d.auto;
    m.innerHTML = '<div class="modal-box wide"><div class="modal-head"><h5>IKI — ' + esc(d.petugas.nama_lengkap) + ' • ' + esc(d.triwulan) + (final ? ' ' + CH.badge('FINAL', 'b-green') : '') + '</h5><button class="btn sm icon" type="button" id="ikX">' + ic('x', 14) + '</button></div><div class="modal-body">' +
      '<div class="alert mb-2"><div class="small">Penilai: <b>' + esc(d.penilai || '(belum diatur di Pengaturan)') + '</b> • Sesi ' + a.sesi + ', laporan lengkap ' + a.laporanLengkap + ' (' + (a.pctLaporan === null ? '–' : a.pctLaporan + '%') + ') • rapat hadir ' + a.rapatHadir + '/' + a.rapat + ' • pelanggaran ' + a.pelanggaran + '</div></div>' +
      '<h6 class="mb-1">Sasaran kerja (70%) — nilai 0–100</h6>' + u.map(function (x) { var s = sm[x.id] || {}, need = s.ditinjau === false; return '<div class="row-flex mb-1" style="gap:8px;flex-wrap:nowrap"><div class="grow small">' + esc(x.uraian) + ' <span class="tiny muted">(bobot ' + esc(x.bobot) + ', ' + esc(s.src || 'kosong') + ')</span></div><input class="input" type="number" min="0" max="100" style="width:90px" data-u="' + x.id + '" value="' + esc(n.u && n.u[x.id] !== undefined ? n.u[x.id] : '') + '"' + (final ? ' disabled' : '') + '>' + (need ? '<label class="check" title="Angka diambil dari triwulan lalu; centang bila sudah ditinjau"><input type="checkbox" data-rv="' + x.id + '"' + (final ? ' disabled' : '') + '> ditinjau</label>' : '') + '</div>'; }).join('') +
      '<h6 class="mt-3 mb-1">Disiplin (15%) <span class="tiny muted">100 − 1 per pelanggaran</span></h6><input class="input" type="number" min="0" max="100" id="ikDis" style="width:110px" value="' + esc(d.data.disiplin) + '"' + (final ? ' disabled' : '') + '>' +
      '<h6 class="mt-3 mb-1">Kemampuan (15%) — 10 aspek, nilai 1–10' + (sm.kemampuan && sm.kemampuan.ditinjau === false ? ' <label class="check"><input type="checkbox" id="ikKmRv"> ditinjau (dari ' + esc(sm.kemampuan.src) + ')</label>' : '') + '</h6><div class="grid cols-2">' + CH.KEMAMPUAN.map(function (k, i) { return '<div class="field"><label>' + (i + 1) + '. ' + esc(k) + '</label><input class="input" type="number" min="1" max="10" data-k="' + i + '" value="' + esc((n.kemampuan || [])[i] || '') + '"' + (final ? ' disabled' : '') + '></div>'; }).join('') + '</div>' +
      '<div class="grid cols-1 mt-3">' + [['kelebihan', 'Kelebihan'], ['kekurangan', 'Kekurangan'], ['tanggapan', 'Tanggapan yang dinilai']].map(function (x) { return '<div class="field mb-2"><label>' + x[1] + '</label><textarea class="input" rows="2" data-t="' + x[0] + '"' + (final ? ' disabled' : '') + '>' + esc(n[x[0]] || '') + '</textarea></div>'; }).join('') + '</div>' +
      '<div class="card flat mt-2" id="ikHit"></div><div id="chFormErr" class="alert err hidden mt-2"></div></div>' +
      '<div class="modal-foot"><button class="btn" type="button" id="ikNo">Tutup</button>' + (final ? '<button class="btn" type="button" id="ikOpen">Buka kembali</button><button class="btn" type="button" id="ikPrint">' + ic('download', 14) + ' PDF</button>' : '<button class="btn" type="button" id="ikPrint">' + ic('download', 14) + ' PDF lembar</button><button class="btn" type="button" id="ikDraf">Simpan draf</button><button class="btn primary" type="button" id="ikFinal">Finalkan</button>') + '</div></div>';
    m.classList.add('open');
    var close = function () { m.classList.remove('open'); }; $('ikX').onclick = close; $('ikNo').onclick = close;
    var read = function () {
      var o = { u: {}, kemampuan: [], kelebihan: '', kekurangan: '', tanggapan: '' }, src = JSON.parse(JSON.stringify(sm));
      [].forEach.call(m.querySelectorAll('[data-u]'), function (e) { o.u[e.getAttribute('data-u')] = e.value; });
      [].forEach.call(m.querySelectorAll('[data-k]'), function (e) { o.kemampuan[Number(e.getAttribute('data-k'))] = e.value; });
      [].forEach.call(m.querySelectorAll('[data-t]'), function (e) { o[e.getAttribute('data-t')] = e.value; });
      [].forEach.call(m.querySelectorAll('[data-rv]'), function (e) { if (e.checked && src[e.getAttribute('data-rv')]) src[e.getAttribute('data-rv')].ditinjau = true; });
      if ($('ikKmRv') && $('ikKmRv').checked && src.kemampuan) src.kemampuan.ditinjau = true;
      return { nilai: o, sumber: src };
    };
    var hit = function () {
      var r = read(), tw = 0, tn = 0; u.forEach(function (x) { var v = r.nilai.u[x.id]; if (v !== '' && v !== undefined && !isNaN(Number(v))) { tw += Number(x.bobot); tn += Number(x.bobot) * Number(v); } });
      var sas = tw ? tn / tw : 0, km = r.nilai.kemampuan.map(Number).filter(function (x) { return !isNaN(x) && x > 0; }), kem = km.length ? km.reduce(function (s, x) { return s + x; }, 0) / km.length * 10 : 0, dis = Number($('ikDis').value) || 0;
      $('ikHit').innerHTML = '<div class="row-flex" style="gap:18px;flex-wrap:wrap"><span>Sasaran: <b>' + sas.toFixed(2) + '</b></span><span>Disiplin: <b>' + dis + '</b></span><span>Kemampuan: <b>' + kem.toFixed(2) + '</b></span><span>Nilai akhir: <b style="font-size:18px">' + (sas * .7 + dis * .15 + kem * .15).toFixed(2) + '</b></span></div>';
    };
    m.addEventListener('input', hit); hit();
    var simpan = function (fin, btn) { var r = read(); CH.write('chIkiSimpan', [{ id_petugas: id, triwulan: CH.ikiTri, nilai: r.nilai, sumber: r.sumber, disiplin: $('ikDis').value, final: fin }], function (x, rr) { toast(fin ? 'Difinalkan' : 'Draf tersimpan', rr.message || ''); close(); render_iki(); }, function (mm) { $('chFormErr').textContent = mm; $('chFormErr').classList.remove('hidden'); }, btn); };
    $('ikPrint').onclick = function () { ikCetakLembar(d, read().nilai, $('ikDis').value); };
    if (final) {
      $('ikOpen').onclick = function () { CH.write('chIkiBukaKembali', [id, CH.ikiTri], function () { close(); ikBuka(id); }); };
    } else { $('ikDraf').onclick = function () { simpan(false, $('ikDraf')); }; $('ikFinal').onclick = function () { simpan(true, $('ikFinal')); }; }
  });
}

/* ---------- Arsip surat & data pasien (Kepala Poli) ---------- */
CH.arTab = 'cuti';
function render_arsip() {
  $('section-arsip').innerHTML = CH.pageHead('Arsip', 'Hanya Kepala Poli. Unduhan data pasien dicatat di log.') + '<div class="row-flex mb-3" style="gap:6px">' + [['cuti', 'Surat cuti dokter'], ['pasien', 'Data pasien (USG/Panoramic)'], ['sdr', 'Surat istirahat']].map(function (t) { return '<button class="btn sm' + (CH.arTab === t[0] ? ' primary' : '') + '" data-at="' + t[0] + '">' + t[1] + '</button>'; }).join('') + '</div><div id="arBody">' + CH.skel() + '</div>';
  [].forEach.call($('section-arsip').querySelectorAll('[data-at]'), function (b) { b.onclick = function () { CH.arTab = b.getAttribute('data-at'); render_arsip(); }; });
  if (CH.arTab === 'sdr') { $('arBody').innerHTML = '<div class="card">Arsip surat istirahat (SDR) ada di menu <a href="#" data-go="sdr">Surat Istirahat</a> bagian “Surat terbit” — bisa dilihat, dikirim ulang, atau ditarik.</div>'; return; }
  if (CH.arTab === 'cuti') {
    CH.read('chArsipCuti', [], function (rows) {
      var el = $('arBody'); if (!el) return;
      el.innerHTML = CH.table([{ h: 'Dokter', k: 'dokter' }, { h: 'Tanggal cuti', k: 'tanggal' }, { h: 'Alasan', k: 'alasan' }, { h: 'Kode', k: 'kode' }, { h: 'Status', f: function (r) { return r.status === 'DITARIK' ? CH.badge('Dibatalkan', 'b-red') + '<div class="tiny muted">' + esc(r.alasanBatal) + '</div>' : CH.badge('Sah', 'b-green'); } },
        { h: '', f: function (r, i) { return (r.fileId ? '<button class="btn sm" data-cv="' + i + '">PDF</button> ' : '') + (r.status === 'DITARIK' ? '<button class="btn sm" data-ct="' + i + '">Aktifkan lagi</button>' : '<button class="btn sm danger" data-cb="' + i + '">Batalkan</button>'); } }], rows, { empty: 'Belum ada surat cuti.' });
      var g = function (a) { return rows[Number(a)]; };
      [].forEach.call(el.querySelectorAll('[data-cv]'), function (b) { b.onclick = function () { viewPdf(g(b.getAttribute('data-cv')).fileId); }; });
      [].forEach.call(el.querySelectorAll('[data-cb]'), function (b) { b.onclick = function () { var r = g(b.getAttribute('data-cb')); CH.form('Batalkan cuti ' + r.dokter, [{ k: 'alasan', label: 'Alasan pembatalan', req: true, w: 2, hint: 'Cuti hilang dari layar TV; verifikasi menampilkan "dibatalkan".' }], {}, function (o, done, bt) { CH.write('chBatalkanCuti', [r.id, o.alasan, false], function () { done(); render_arsip(); }, function (m) { done(m); }, bt); }, { okLabel: 'Batalkan surat' }); }; });
      [].forEach.call(el.querySelectorAll('[data-ct]'), function (b) { b.onclick = function () { CH.write('chBatalkanCuti', [g(b.getAttribute('data-ct')).id, '', true], function () { render_arsip(); }); }; });
    }, { ttl: 5000 });
    return;
  }
  CH.read('chList', ['RegisterPasien'], function (rows) {
    var el = $('arBody'); if (!el) return;
    var dm = {}; (S.doctors || []).forEach(function (d) { dm[d.ID] = d.NamaDokter; });
    el.innerHTML = '<div class="row-flex between mb-2"><input class="input" id="arQ" placeholder="Cari nama / No. RM…" style="max-width:280px"><button class="btn sm" id="arCsv">' + ic('download', 14) + ' Unduh CSV</button></div><div id="arT"></div>';
    var cols = [{ h: 'Tanggal', f: function (r) { return esc(CH.fmtTgl(r.tanggal)); } }, { h: 'Dokumen', k: 'jenis_dokumen' }, { h: 'Nama pasien', k: 'nama_pasien' }, { h: 'No. RM', k: 'no_rm' }, { h: 'Dokter', f: function (r) { return esc(dm[r.id_dokter] || ''); } }, { h: 'Pembuat', k: 'id_pembuat' }];
    var cur = rows.slice().reverse(), draw = function () { var q = $('arQ').value.toLowerCase(); cur = rows.slice().reverse().filter(function (r) { return !q || (r.nama_pasien + ' ' + r.no_rm).toLowerCase().indexOf(q) >= 0; }); $('arT').innerHTML = CH.table(cols, cur.slice(0, 300), { empty: 'Belum ada data.' }) + (cur.length > 300 ? '<div class="tiny muted mt-1">300 baris pertama dari ' + cur.length + '.</div>' : ''); };
    $('arQ').oninput = draw; draw();
    $('arCsv').onclick = function () { confirmBox('Data berisi nama dan No. RM pasien (rahasia). Unduhan dicatat di log. Lanjutkan?', function () { call('chCatatUnduh', ['data pasien', cur.length], function () { CH.download('data_pasien.csv', 'text/csv;charset=utf-8', CH.csv(['Tanggal', 'Dokumen', 'Nama pasien', 'No. RM', 'Dokter', 'Pembuat'], cur.map(function (r) { return [r.tanggal, r.jenis_dokumen, r.nama_pasien, r.no_rm, dm[r.id_dokter] || '', r.id_pembuat]; }))); }); }); };
  }, { ttl: 5000 });
}
window.__mods.chief_report = true;
