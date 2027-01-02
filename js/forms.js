/* AMBULATORY DEPT (v3) — MODUL 2/3: FORMULIR DOKUMEN */
var READING = {
  usg: { modul: 'USG Kandungan', fn: 'generateUsgPdf', tmpl: 'Usg', icon: 'user', color: 'var(--primary)', poli: 'Poli Obgyn',
    title: 'Hasil Bacaan USG Kandungan', sub: 'Isi hasil bacaan; PDF dibuat sesuai template resmi.',
    label: 'Hasil Bacaan USG Kandungan', ph: 'Contoh:\nLETKEP DJJ +\nBPD 37/38 MGG EFW 3200\nPLAC ANT KET KURANG (AFI 4)' },
  panoramic: { modul: 'Panoramic', fn: 'generatePanoramicPdf', tmpl: 'Panoramic', icon: 'smile', color: 'var(--teal)', poli: 'Poli Gigi & Mulut',
    title: 'Hasil Bacaan Panoramic', sub: 'Isi hasil bacaan; PDF dibuat sesuai template resmi.',
    label: 'Hasil Bacaan Panoramic', ph: 'Contoh:\nImpaksi M3 kanan bawah.\nResorpsi tulang alveolar ringan.' }
};

function fInput(label, name, o) {
  o = o || {};
  return '<div class="field ' + (o.cls || '') + '"><label>' + label + '</label><input class="input" name="' + name + '" type="' + (o.type || 'text') + '"' +
    (o.req === false ? '' : ' required') + (o.ph ? ' placeholder="' + esc(o.ph) + '"' : '') + (o.extra || '') + '></div>';
}
function setField(form, name, val) { if (form.elements[name]) form.elements[name].value = val; }

/* ---------- Dokter per modul ---------- */
function doctorsFor(modul) {
  if (LETTER_BY_JENIS[modul]) return S.doctors; // surat dokter: semua dokter boleh mengajukan
  return S.doctors.filter(function (d) { return String(d.Modul || '').split(';').indexOf(modul) >= 0; });
}
function doctorOptions(modul, q) {
  var l = doctorsFor(modul);
  if (q) { q = q.toLowerCase(); l = l.filter(function (d) { return (d.NamaDokter + ' ' + (d.Spesialisasi || '')).toLowerCase().indexOf(q) >= 0; }); if (!l.length) return '<option value="">— tidak ada dokter yang cocok —</option>'; }
  if (!l.length) return '<option value="">— belum ada dokter untuk modul ini —</option>';
  return (l.length > 1 ? '<option value="">Pilih dokter…</option>' : '') + l.map(function (d) {
    return '<option value="' + esc(d.NamaDokter) + '">' + esc(d.NamaDokter) + (d.Spesialisasi ? ' — ' + esc(d.Spesialisasi) : '') + '</option>';
  }).join('');
}
function onDoctorChange(sel) {
  var hint = sel.parentNode.querySelector('.doc-hint');
  if (!hint) return;
  var d = S.doctors.filter(function (x) { return x.NamaDokter === sel.value; })[0];
  if (!d) { hint.innerHTML = ''; return; }
  hint.innerHTML = d.HasTtd
    ? '<span class="badge b-green">' + ic('check', 12) + ' Tanda tangan terdaftar — akan ditempel otomatis</span>'
    : '<span class="badge b-gold">' + ic('alert', 12) + ' Belum ada tanda tangan — PDF dibuat tanpa TTD</span>';
}
function refreshDoctorSelects() {
  var sels = document.querySelectorAll('select[data-modul]');
  for (var i = 0; i < sels.length; i++) {
    var keep = sels[i].value;
    sels[i].innerHTML = doctorOptions(sels[i].getAttribute('data-modul'));
    if (keep) sels[i].value = keep;
    onDoctorChange(sels[i]);
  }
}
function doctorField(modul, label) {
  return '<div class="field"><label>' + label + '</label><select class="input" name="NamaDokter" required data-modul="' + modul + '" onchange="onDoctorChange(this)">' +
    doctorOptions(modul) + '</select><div class="doc-hint mt-1"></div></div>';
}
function templateWarn(tmplKey, holderId) {
  var t = S.templates[tmplKey];
  $(holderId).innerHTML = (t && t.active) ? '' :
    '<div class="alert warn mb-3">' + ic('alert') + '<div class="grow">Template dokumen ini belum diatur.</div><button class="btn sm" type="button" data-go="template">Atur template</button></div>';
}

/* ---------- Autofill pasien ---------- */
function autofill(key) {
  var f = $('form-' + key), no = f.elements['NoRM'].value.trim();
  if (!no) { toast('Isi No. RM dulu', '', 'warn'); return; }
  call('lookupPatient', [no], function (p) {
    if (!p) { toast('Tidak ditemukan', 'Belum ada dokumen sebelumnya untuk No. RM ini.', 'warn'); return; }
    if (key === 'rehab') {
      setField(f, 'NamaPasien', p.Nama || '');
      if (p.TanggalLahir) setField(f, 'TanggalLahir', dmyToISO(p.TanggalLahir));
      if (p.JenisKelamin) setField(f, 'JenisKelamin', p.JenisKelamin);
    } else {
      setField(f, 'Nama', p.Nama || '');
      if (p.Alamat) setField(f, 'Alamat', p.Alamat);
    }
    toast('Data pasien terisi', 'Periksa kembali sebelum membuat dokumen.');
  });
}
function noRmField(key, name) {
  return '<div class="field"><label>No. Rekam Medis</label><div class="row-flex" style="flex-wrap:nowrap"><input class="input" name="NoRM" required inputmode="numeric">' +
    '<button type="button" class="btn sm" style="flex-shrink:0" onclick="autofill(\'' + key + '\')">Isi otomatis</button></div></div>';
}

/* ---------- USG & Panoramic ---------- */
function renderReading(key) {
  var c = READING[key];
  $('section-' + key).innerHTML =
    '<div class="card"><div class="row-flex between mb-3"><div class="row-flex"><span class="brand-badge" style="background:' + c.color + '">' + ic(c.icon, 20) + '</span>' +
    '<div><h5>' + c.title + '</h5><div class="small muted">' + c.sub + '</div></div></div><span class="badge ' + MODUL_BADGE[c.modul] + '">' + c.poli + '</span></div>' +
    '<div id="tw-' + key + '"></div>' +
    '<form id="form-' + key + '" autocomplete="off" onsubmit="return false;">' +
    '<div class="fs">' + ic('id') + ' Identitas pasien</div>' +
    '<div class="grid cols-4">' + noRmField(key) + fInput('Tanggal periksa', 'TanggalPeriksa', { type: 'date' }) + fInput('Nama lengkap pasien', 'Nama', { cls: 'span-2' }) + '</div>' +
    '<div class="grid cols-4 mt-2">' + fInput('Umur (tahun)', 'Umur', { type: 'number', extra: ' min="0" max="120"' }) +
    '<div class="field span-3"><label>Alamat</label><input class="input" name="Alamat" placeholder="Boleh dikosongkan"></div></div>' +
    '<div class="fs">' + ic('clipboard') + ' ' + c.label + '</div>' +
    '<textarea class="input" name="HasilBacaan" rows="7" required placeholder="' + esc(c.ph) + '"></textarea>' +
    '<div class="fs">' + ic('shield') + ' Dokter pemeriksa</div>' +
    '<div class="grid cols-2">' + doctorField(c.modul, 'Dokter (' + c.poli + ')') + '</div>' +
    '<div class="row-flex mt-3"><button type="button" class="btn" onclick="resetReading(\'' + key + '\')">Reset</button>' +
    '<button type="button" class="btn primary grow" onclick="submitReading(\'' + key + '\')">' + ic('file', 16) + ' Buat &amp; simpan PDF</button></div></form></div>';
  setField($('form-' + key), 'TanggalPeriksa', todayISO());
  onDoctorChange($('form-' + key).elements['NamaDokter']);
}
function resetReading(key) {
  var f = $('form-' + key); f.reset();
  setField(f, 'TanggalPeriksa', todayISO());
  onDoctorChange(f.elements['NamaDokter']);
}
function submitReading(key) {
  var c = READING[key], f = $('form-' + key);
  if (!f.reportValidity()) return;
  if (!(S.templates[c.tmpl] && S.templates[c.tmpl].active)) { toast('Template belum diatur', 'Buka menu Template Dokumen terlebih dahulu.', 'err'); return; }
  var d = formData(f); d.TanggalPeriksa = isoToDMY(d.TanggalPeriksa);
  var btn = f.querySelector('button.primary');
  setBusy(btn, true, 'Membuat PDF…');
  call(c.fn, [d], function (data) {
    setBusy(btn, false);
    toast('Berhasil', 'Dokumen dibuat dan tersimpan di arsip.');
    showPdf(data.pdf, data.warnings);
    resetReading(key); refreshDash();
  }, function (msg) { setBusy(btn, false); toast('Gagal membuat dokumen', msg, 'err'); });
}
function render_usg() { if (!S.rendered.usg) { renderReading('usg'); S.rendered.usg = true; } templateWarn('Usg', 'tw-usg'); refreshDoctorSelects(); }
function render_panoramic() { if (!S.rendered.panoramic) { renderReading('panoramic'); S.rendered.panoramic = true; } templateWarn('Panoramic', 'tw-panoramic'); refreshDoctorSelects(); }

/* ---------- Jadwal Rehab ---------- */
S.program = [''];

function genDates(startISO, n, pola) {
  var out = [], d = new Date(startISO + 'T00:00:00'), guard = 0;
  if (isNaN(d.getTime())) return out;
  while (out.length < n && guard < 500) {
    var dow = d.getDay(), ok = true;
    if (pola === 'senin-kamis') ok = (dow === 1 || dow === 4);
    else if (pola === 'selasa-jumat') ok = (dow === 2 || dow === 5);
    else if (pola === 'rabu-sabtu') ok = (dow === 3 || dow === 6);
    else if (pola === 'harian') ok = true;
    if (ok) out.push(toISO(d));
    d.setDate(d.getDate() + 1); guard++;
  }
  return out;
}
function renderRehabRows() {
  $('rehabRows').innerHTML = S.program.map(function (tgl, i) {
    return '<div class="sess"><span class="no">' + (i + 1) + '.</span><input class="input" type="date" value="' + esc(tgl) + '" onchange="S.program[' + i + ']=this.value">' +
      (S.program.length > 1 ? '<button type="button" class="btn sm icon" onclick="removeSession(' + i + ')" aria-label="Hapus sesi">' + ic('x', 14) + '</button>' : '') + '</div>';
  }).join('');
}
function addSession() { if (S.program.length >= 16) { toast('Maksimal 16 sesi', '', 'warn'); return; } S.program.push(''); renderRehabRows(); }
function removeSession(i) { S.program.splice(i, 1); renderRehabRows(); }
function autoSessions() {
  var start = $('genStart').value, n = parseInt($('genCount').value, 10) || 8, pola = $('genPola').value;
  if (!start) { toast('Isi tanggal mulai', '', 'warn'); return; }
  S.program = genDates(start, Math.min(n, 16), pola);
  renderRehabRows();
}
function renderRehab() {
  S.program = [''];
  $('section-rehab').innerHTML =
    '<div class="card"><div class="row-flex between mb-3"><div class="row-flex"><span class="brand-badge" style="background:var(--gold)">' + ic('clipboard', 20) + '</span>' +
    '<div><h5>Jadwal Kunjungan Terapi</h5><div class="small muted">Kartu kontrol terapi sesuai template resmi.</div></div></div><span class="badge b-gold">Rehab Medik</span></div>' +
    '<div id="tw-rehab"></div>' +
    '<form id="form-rehab" autocomplete="off" onsubmit="return false;">' +
    '<div class="fs">' + ic('id') + ' Identitas pasien</div>' +
    '<div class="grid cols-3">' + noRmField('rehab') + fInput('Nama pasien', 'NamaPasien', { cls: 'span-2' }) +
    fInput('Tanggal lahir', 'TanggalLahir', { type: 'date' }) +
    '<div class="field"><label>Jenis kelamin</label><select class="input" name="JenisKelamin" required><option value="">Pilih…</option><option>LAKI-LAKI</option><option>PEREMPUAN</option></select></div>' +
    fInput('Tanggal datang', 'TanggalDatang', { type: 'date' }) + '</div>' +
    '<div class="fs">' + ic('clipboard') + ' Diagnosa &amp; terapi</div>' +
    '<div class="grid cols-3">' + fInput('Diagnosa', 'Diagnosa', { ph: 'mis. CTS DEXTRA' }) + fInput('Permintaan terapi', 'PermintaanTerapi', { ph: 'mis. USD, TENS, EXERCISE' }) +
    fInput('Dokter perujuk', 'DokterPerujuk', { req: false, ph: 'mis. DR. TEDDY, SP.N' }) + '</div>' +
    '<div class="fs">' + ic('table') + ' Jadwal sesi terapi</div>' +
    '<div class="card flat mb-3" style="background:var(--mint)"><div class="small muted mb-2">Buat tanggal otomatis (bisa diubah manual setelahnya):</div>' +
    '<div class="row-flex"><input class="input" style="width:160px" type="date" id="genStart"><input class="input" style="width:90px" type="number" id="genCount" value="8" min="1" max="16" title="Jumlah sesi">' +
    '<select class="input" style="width:210px" id="genPola"><option value="senin-kamis">Senin &amp; Kamis</option><option value="selasa-jumat">Selasa &amp; Jumat</option><option value="rabu-sabtu">Rabu &amp; Sabtu</option><option value="harian">Setiap Hari</option></select>' +
    '<button type="button" class="btn" onclick="autoSessions()">Buat jadwal</button></div></div>' +
    '<div id="rehabRows"></div><button type="button" class="btn sm mt-1" onclick="addSession()">' + ic('plus', 14) + ' Tambah sesi</button>' +
    '<div class="fs">' + ic('shield') + ' Dokter penanggung jawab</div>' +
    '<div class="grid cols-2">' + doctorField('Jadwal Rehab', 'Dokter (Rehab Medik)') + '</div>' +
    '<div class="row-flex mt-3"><button type="button" class="btn" onclick="resetRehab()">Reset</button>' +
    '<button type="button" class="btn primary grow" onclick="submitRehab()">' + ic('file', 16) + ' Buat kartu jadwal (PDF)</button></div></form></div>';
  resetRehab(true);
}
function resetRehab(first) {
  var f = $('form-rehab'); if (!first) f.reset();
  S.program = [''];
  setField(f, 'TanggalDatang', todayISO());
  $('genStart').value = todayISO();
  renderRehabRows();
  onDoctorChange(f.elements['NamaDokter']);
}
function submitRehab() {
  var f = $('form-rehab');
  if (!f.reportValidity()) return;
  if (!(S.templates.Rehab && S.templates.Rehab.active)) { toast('Template belum diatur', 'Buka menu Template Dokumen terlebih dahulu.', 'err'); return; }
  var d = formData(f);
  d.TanggalLahir = isoToDMY(d.TanggalLahir); d.TanggalDatang = isoToDMY(d.TanggalDatang);
  d.Program = S.program.filter(function (t) { return t; }).map(function (t, i) { return { no: i + 1, tgl: isoToDMY(t) }; });
  if (!d.Program.length) { toast('Jadwal kosong', 'Isi minimal satu tanggal sesi terapi.', 'warn'); return; }
  var btn = f.querySelector('button.primary');
  setBusy(btn, true, 'Membuat kartu…');
  call('generateRehabPdf', [d], function (data) {
    setBusy(btn, false);
    toast('Berhasil', 'Kartu jadwal dibuat dan tersimpan di arsip.');
    showPdf(data.pdf, data.warnings);
    resetRehab(); refreshDash();
  }, function (msg) { setBusy(btn, false); toast('Gagal membuat kartu', msg, 'err'); });
}
function render_rehab() { if (!S.rendered.rehab) { renderRehab(); S.rendered.rehab = true; } templateWarn('Rehab', 'tw-rehab'); refreshDoctorSelects(); }

/* ---------- Surat Dokter: Ijin Cuti & Ijin Perubahan Jadwal Praktek ----------
   Alurnya sama dengan USG/Panoramic: isi form → pilih dokter → PDF dari template → arsip di Riwayat. */
var LETTER = {
  cuti: { modul: 'Ijin Cuti Dokter', fn: 'generateCutiPdf', tmpl: 'Cuti', icon: 'briefcase', color: 'var(--blue)', badge: 'b-blue',
    title: 'Surat Ijin Cuti Dokter', sub: 'Pengajuan cuti dokter kepada Direktur, sesuai template resmi RSI Sakinah.' },
  jadwal: { modul: 'Ijin Perubahan Jadwal', fn: 'generateJadwalPdf', tmpl: 'JadwalPraktek', icon: 'repeat', color: 'var(--purple)', badge: 'b-purple',
    title: 'Surat Ijin Perubahan Jadwal Praktek', sub: 'Pengajuan perubahan hari & jam praktek poli oleh dokter.' }
};
var LETTER_BY_JENIS = { 'Ijin Cuti Dokter': 'cuti', 'Ijin Perubahan Jadwal': 'jadwal' };

function letterDoctorField(modul) {
  return '<div class="field"><label>Dokter yang mengajukan</label>' +
    '<input class="input mb-1" type="search" placeholder="Cari nama / spesialis dokter…" autocomplete="off" oninput="filterLetterDoctors(this)">' +
    '<select class="input" name="NamaDokter" required data-modul="' + modul +
    '" onchange="onLetterDoctorChange(this)">' + doctorOptions(modul) + '</select><div class="doc-hint mt-1"></div></div>';
}
/** Kotak cari: saring daftar dokter; bila hanya satu yang cocok, langsung dipilih. */
function filterLetterDoctors(inp) {
  var sel = inp.parentNode.querySelector('select'), keep = sel.value;
  sel.innerHTML = doctorOptions(sel.getAttribute('data-modul'), inp.value.trim());
  if (keep) sel.value = keep;
  if (sel.value !== keep || (sel.options.length === 1 && sel.value)) onLetterDoctorChange(sel); else onDoctorChange(sel);
}
/** Pilih dokter → Spesialis, SIP, dan Alamat terisi dari data dokter (tetap bisa diubah). */
function onLetterDoctorChange(sel) {
  onDoctorChange(sel);
  var f = sel.form, d = S.doctors.filter(function (x) { return x.NamaDokter === sel.value; })[0];
  if (!f || !d) return;
  setField(f, 'Spesialis', d.Spesialisasi || '');
  setField(f, 'SIP', d.SIP || '');
  setField(f, 'Alamat', d.Alamat || '');
}
function letterFieldsHtml(key, ctx) {
  var c = LETTER[key];
  var h = '<div class="fs">' + ic('shield') + ' Identitas dokter</div>' +
    '<div class="grid cols-2">' + letterDoctorField(c.modul) + fInput('Spesialis', 'Spesialis', { req: false, ph: 'mis. Spesialis Konservasi Gigi' }) + '</div>' +
    '<div class="grid cols-2 mt-2">' + fInput('SIP No', 'SIP', { req: false, ph: 'mis. 445/5899/DS/416-102C/2023' }) +
    fInput('Alamat', 'Alamat', { req: false, ph: 'Boleh dikosongkan (diisi otomatis dari data dokter)' }) + '</div>';
  if (key === 'cuti') {
    h += '<div class="fs">' + ic('calendar') + ' Detail cuti</div>' +
      '<div class="field"><label>Alasan <span class="muted" style="font-weight:400">(melengkapi kalimat &quot;Sehubungan dengan adanya …&quot;)</span></label>' +
      '<input class="input" name="Alasan" required placeholder="mis. acara keluarga"></div>' +
      '<div class="mt-2" id="rg-box-' + ctx + '"></div>' +
      '<div class="grid cols-2 mt-2">' + fInput('Dokter pengganti', 'DokterPengganti', { req: false, ph: 'Kosongkan bila tidak ada' }) + '</div>';
  } else {
    h += '<div class="fs">' + ic('clock') + ' Jadwal yang diubah</div><div id="jd-box-' + ctx + '"></div>';
  }
  h += '<div class="fs">' + ic('file') + ' Surat</div>' +
    '<div class="grid cols-3"><div class="field span-2"><label>Tembusan <span class="muted" style="font-weight:400">(opsional, satu per baris)</span></label>' +
    '<textarea class="input" name="Tembusan" rows="2"></textarea></div>' + fInput('Tanggal surat', 'TanggalSurat', { type: 'date' }) + '</div>';
  return h;
}
function convertLetterDates(d) {
  ['TanggalMulai', 'TanggalSelesai', 'TanggalSurat'].forEach(function (k) { if (d[k]) d[k] = isoToDMY(d[k]); });
  return d;
}
function renderLetter(key) {
  var c = LETTER[key];
  $('section-' + key).innerHTML =
    '<div class="card"><div class="row-flex between mb-3"><div class="row-flex"><span class="brand-badge" style="background:' + c.color + '">' + ic(c.icon, 20) + '</span>' +
    '<div><h5>' + c.title + '</h5><div class="small muted">' + c.sub + '</div></div></div><span class="badge ' + c.badge + '">Surat dokter</span></div>' +
    '<div id="tw-' + key + '"></div>' +
    '<form id="form-' + key + '" autocomplete="off" onsubmit="return false;">' + letterFieldsHtml(key, 'new') +
    '<div class="row-flex mt-3"><button type="button" class="btn" onclick="resetLetter(\'' + key + '\')">Reset</button>' +
    '<button type="button" class="btn primary grow" onclick="submitLetter(\'' + key + '\')">' + ic('file', 16) + ' Buat &amp; simpan PDF</button></div></form></div>';
  resetLetter(key, true);
}
function resetLetter(key, first) {
  var f = $('form-' + key); if (!first) f.reset();
  setField(f, 'TanggalSurat', todayISO());
  if (key === 'jadwal') { S.jd['new'] = jdNew(); jdRender('new'); }
  if (key === 'cuti') rgInit('new', null);
  var sel = f.elements['NamaDokter'];
  if (!first) sel.innerHTML = doctorOptions(sel.getAttribute('data-modul'));
  onDoctorChange(sel);
  if (sel.value) onLetterDoctorChange(sel);
}
function submitLetter(key) {
  var c = LETTER[key], f = $('form-' + key);
  if (!f.reportValidity()) return;
  if (!(S.templates[c.tmpl] && S.templates[c.tmpl].active)) { toast('Template belum diatur', 'Buka menu Template Dokumen terlebih dahulu.', 'err'); return; }
  var d = convertLetterDates(formData(f));
  if (key === 'cuti') { var rc = rgCollect('new'); if (rc.error) { toast('Tanggal cuti belum lengkap', rc.error, 'err'); return; } d.Rentang = rc.list; }
  if (key === 'jadwal') { var jc = jdCollect('new'); if (jc.error) { toast('Jadwal belum lengkap', jc.error, 'err'); return; } d.Jadwal = jc.list; }
  var btn = f.querySelector('button.primary');
  setBusy(btn, true, 'Membuat PDF…');
  call(c.fn, [d], function (data) {
    setBusy(btn, false);
    toast('Berhasil', 'Surat dibuat dan tersimpan di arsip.');
    showPdf(data.pdf, data.warnings);
    resetLetter(key); refreshDash();
  }, function (msg) { setBusy(btn, false); toast('Gagal membuat surat', msg, 'err'); });
}
/* ---------- Surat perubahan jadwal: tabel per jenis jadwal (semula → menjadi) ----------
   Jenis: Jam Kerja, Jam Praktek, Jam Operasi, dan satu "Lainnya" bernama bebas. Tiap jenis punya baris per hari. */
var JD_TYPES = [{ key: 'kerja', nama: 'Jam Kerja' }, { key: 'praktek', nama: 'Jam Praktek' }, { key: 'operasi', nama: 'Jam Operasi' }, { key: 'lain', nama: '' }];
var JD_HARI = ['Senin', 'Selasa', 'Rabu', 'Kamis', "Jum'at", 'Sabtu', 'Minggu'];
S.jd = {};

function jdNew() {
  return JD_TYPES.map(function (t) { return { key: t.key, nama: t.nama, on: false, rows: [{ hari: 'Senin', semula: '', hariBaru: '', baru: '' }] }; });
}
/** p = 'new' (form baru) atau 'edit' (modal edit). list = data tersimpan [{nama, rows:[{hari, semula, baru}]}] atau kosong. */
function jdInit(p, list) {
  var secs = jdNew();
  (list || []).forEach(function (s) {
    var nm = String(s.nama || '');
    var m = secs.filter(function (x) { return x.key !== 'lain' && x.nama.toLowerCase() === nm.toLowerCase(); })[0] || secs[3];
    m.on = true;
    if (m.key === 'lain') m.nama = nm;
    if (s.rows && s.rows.length) m.rows = s.rows.map(function (r) { return { hari: r.hari || '', semula: r.semula || '', hariBaru: r.hariBaru || '', baru: r.baru || '' }; });
  });
  S.jd[p] = secs; jdRender(p);
}
function jdRender(p) {
  var box = $('jd-box-' + p); if (!box) return;
  var secs = S.jd[p] || [], q = '\'' + p + '\'';
  var h = '<datalist id="jd-hari">' + JD_HARI.map(function (x) { return '<option value="' + esc(x) + '">'; }).join('') + '</datalist>' +
    '<div class="small muted mb-1">Centang jadwal yang diubah (boleh lebih dari satu):</div><div class="row-flex mb-2" style="gap:16px">' +
    secs.map(function (s, i) {
      return '<label class="check"><input type="checkbox"' + (s.on ? ' checked' : '') + ' onchange="jdToggle(' + q + ',' + i + ',this.checked)"> ' + (s.key === 'lain' ? 'Lainnya' : esc(s.nama)) + '</label>';
    }).join('') + '</div>';
  var any = false;
  secs.forEach(function (s, i) {
    if (!s.on) return; any = true;
    h += '<div class="card flat mb-2" style="background:var(--mint)"><div class="mb-2">' +
      (s.key === 'lain'
        ? '<input class="input" style="max-width:280px" placeholder="Nama jadwal, mis. Jam Visite" value="' + esc(s.nama) + '" oninput="S.jd[' + q + '][' + i + '].nama=this.value">'
        : '<b>' + esc(s.nama) + '</b>') + '</div>' +
      '<div class="jd-grid jd-head"><span class="tiny muted">Hari semula</span><span class="tiny muted">Jam semula</span><span class="tiny muted">Hari menjadi</span><span class="tiny muted">Jam menjadi</span><span></span></div>' +
      s.rows.map(function (r, j) {
        var f = function (k, ph, hari) { return '<input class="input" ' + (hari ? 'list="jd-hari" ' : '') + 'placeholder="' + ph + '" value="' + esc(r[k]) + '" oninput="jdSet(' + q + ',' + i + ',' + j + ',\'' + k + '\',this.value)">'; };
        return '<div class="jd-grid">' + f('hari', r.hariBaru && !r.hari ? '— (hari tambahan)' : 'Hari', true) + f('semula', 'mis. 08.00 – 14.00') +
          f('hariBaru', r.hari ? 'sama (' + r.hari + ')' : 'Hari', true) + f('baru', 'mis. 09.00 – 15.00') +
          '<span class="row-flex" style="gap:4px;flex-wrap:nowrap"><button type="button" class="btn sm" title="Hari ini ditiadakan" onclick="jdTiada(' + q + ',' + i + ',' + j + ')">Tiada</button>' +
          (s.rows.length > 1 ? '<button type="button" class="btn sm icon" title="Hapus baris" onclick="jdDel(' + q + ',' + i + ',' + j + ')">' + ic('x', 14) + '</button>' : '') + '</span></div>';
      }).join('') +
      '<div class="row-flex mt-1"><button type="button" class="btn sm" onclick="jdAdd(' + q + ',' + i + ')">' + ic('plus', 14) + ' Tambah hari</button>' +
      '<button type="button" class="btn sm" title="Hari baru yang sebelumnya tidak ada jadwal" onclick="jdAddNew(' + q + ',' + i + ')">' + ic('plus', 14) + ' Hari tambahan</button></div>' +
      '<div class="tiny muted mt-1">Hari berpindah? Isi "Hari menjadi" (kosong = hari sama). Tekan "Tiada" bila hari itu ditiadakan.</div></div>';
  });
  if (!any) h += '<div class="alert warn">' + ic('alert') + '<div>Belum ada jadwal dipilih. Centang minimal satu di atas.</div></div>';
  box.innerHTML = h;
}
function jdToggle(p, i, on) { S.jd[p][i].on = !!on; jdRender(p); }
function jdSet(p, i, j, k, v) {
  S.jd[p][i].rows[j][k] = v;
  if (k === 'hari' || k === 'hariBaru') { var inp = document.activeElement, row = inp && inp.closest ? inp.closest('.jd-grid') : null; if (row && k === 'hari') { var hb = row.querySelectorAll('input')[2]; if (hb) hb.placeholder = v ? 'sama (' + v + ')' : 'Hari'; } }
}
function jdTiada(p, i, j) { S.jd[p][i].rows[j].baru = 'Ditiadakan'; jdRender(p); }
function jdAddNew(p, i) {
  var rows = S.jd[p][i].rows;
  if (rows.length >= 14) { toast('Maksimal 14 baris', '', 'warn'); return; }
  rows.push({ hari: '', semula: '', hariBaru: '', baru: '' }); jdRender(p);
}
function jdAdd(p, i) {
  var rows = S.jd[p][i].rows;
  if (rows.length >= 14) { toast('Maksimal 14 baris', '', 'warn'); return; }
  var last = rows[rows.length - 1] || {}, k = JD_HARI.indexOf(last.hari);
  rows.push({ hari: (k >= 0 && k < JD_HARI.length - 1) ? JD_HARI[k + 1] : '', semula: last.semula || '', hariBaru: '', baru: last.baru === 'Ditiadakan' ? '' : (last.baru || '') });
  jdRender(p);
}
function jdDel(p, i, j) { S.jd[p][i].rows.splice(j, 1); jdRender(p); }
/** Kumpulkan isian → { list } atau { error }. */
function jdCollect(p) {
  var list = [], secs = S.jd[p] || [];
  for (var i = 0; i < secs.length; i++) {
    var s = secs[i]; if (!s.on) continue;
    var nama = String(s.nama || '').trim();
    if (!nama) return { error: 'Isi nama untuk jadwal "Lainnya".' };
    var rows = s.rows.map(function (r) { return { hari: String(r.hari || '').trim(), semula: String(r.semula || '').trim(), hariBaru: String(r.hariBaru || '').trim(), baru: String(r.baru || '').trim() }; })
      .filter(function (r) { return (r.hari || r.hariBaru) && (r.semula || r.baru); });
    if (!rows.length) return { error: 'Jadwal "' + nama + '" belum berisi hari dan jam.' };
    list.push({ nama: nama, rows: rows });
  }
  if (!list.length) return { error: 'Centang minimal satu jadwal yang diubah (jam kerja, jam praktek, dll).' };
  return { list: list };
}

/* ---------- Foto ke PDF (diproses di browser, tidak disimpan ke server) ---------- */
S.foto = { items: [], seq: 0 };
var FOTO_MAX = 30, FOTO_SISI = 2000, FOTO_LONG_PT = 842;

/** Pasang antarmuka ke wadah: p = 's' (menu sidebar) atau 'm' (jendela di halaman login). */
function fotoMount(box, p) {
  box.innerHTML =
    '<div class="field"><label>Nama file PDF</label><input class="input" id="fotoNama-' + p + '" placeholder="mis. Surat undangan rapat" maxlength="80"></div>' +
    '<div class="mt-2"><input type="file" id="fotoInput-' + p + '" accept="image/*" multiple style="display:none">' +
    '<button type="button" class="btn" id="fotoPick-' + p + '">' + ic('upload', 16) + ' Pilih / ambil foto</button> ' +
    '<span class="small muted" id="fotoCount-' + p + '"></span></div>' +
    '<div id="fotoList-' + p + '" class="mt-2"></div>' +
    '<div class="row-flex mt-3"><button type="button" class="btn" id="fotoClear-' + p + '">Kosongkan</button>' +
    '<button type="button" class="btn primary grow" id="fotoGo-' + p + '">' + ic('file', 16) + ' Buat PDF</button></div>';
  $('fotoPick-' + p).addEventListener('click', function () { $('fotoInput-' + p).click(); });
  $('fotoInput-' + p).addEventListener('change', function () { fotoAdd(this.files); this.value = ''; });
  $('fotoClear-' + p).addEventListener('click', fotoClear);
  $('fotoGo-' + p).addEventListener('click', function () { fotoBuild(p); });
  fotoRender();
}
function render_foto() {
  if (!S.rendered.foto) {
    $('section-foto').innerHTML =
      '<div class="card"><div class="row-flex between mb-3"><div class="row-flex"><span class="brand-badge" style="background:var(--teal)">' + ic('image', 20) + '</span>' +
      '<div><h5>Foto ke PDF</h5><div class="small muted">Gabungkan satu atau banyak foto menjadi satu PDF. Ukuran tiap halaman mengikuti foto. Tidak disimpan di arsip, langsung diunduh.</div></div></div></div>' +
      '<div id="fotoBox-s"></div></div>';
    fotoMount($('fotoBox-s'), 's');
    S.rendered.foto = true;
  }
  fotoRender();
}
/** Dari halaman login (tanpa masuk): jendela berisi alat yang sama. */
function openFotoPublic() {
  if (!$('fotoBox-m').firstChild) fotoMount($('fotoBox-m'), 'm');
  openModal('fotoModal');
}
function fotoAdd(files) {
  var arr = Array.prototype.slice.call(files || []).filter(function (f) { return /^image\//.test(f.type) || /\.(jpe?g|png|webp|heic|gif|bmp)$/i.test(f.name); });
  if (!arr.length) { toast('Bukan foto', 'Pilih berkas gambar (JPG, PNG, dll).', 'warn'); return; }
  if (S.foto.items.length + arr.length > FOTO_MAX) { toast('Terlalu banyak', 'Maksimal ' + FOTO_MAX + ' foto per PDF.', 'warn'); arr = arr.slice(0, Math.max(0, FOTO_MAX - S.foto.items.length)); }
  arr.forEach(function (f) { S.foto.items.push({ id: ++S.foto.seq, file: f, url: URL.createObjectURL(f) }); });
  fotoRender();
}
function fotoRender() {
  var it = S.foto.items;
  var html = it.length ? it.map(function (x, i) {
    return '<div class="row-flex" style="gap:10px;padding:6px 0;border-bottom:1px solid var(--line);flex-wrap:nowrap">' +
      '<span class="small muted" style="width:22px;text-align:right">' + (i + 1) + '</span>' +
      '<img src="' + (x.thumb || x.url) + '" alt="" style="width:56px;height:56px;object-fit:cover;border-radius:6px;flex-shrink:0">' +
      '<span class="small grow" style="min-width:0;overflow:hidden;text-overflow:ellipsis;white-space:nowrap">' + esc(x.file.name) +
      ((x.rot || x.pts || (x.filter && x.filter !== 'asli')) ? '<div class="tiny muted">' + [x.rot ? 'diputar' : '', x.pts ? 'dipotong' : '', x.filter === 'dokumen' ? 'filter Dokumen' : (x.filter === 'bw' ? 'filter Hitam-putih' : '')].filter(Boolean).join(' • ') + '</div>' : '') + '</span>' +
      '<button type="button" class="btn sm" title="Putar, potong, filter" onclick="fotoEdit(' + i + ')">' + ic('edit', 13) + ' Atur</button>' +
      '<button type="button" class="btn sm icon" title="Naik"' + (i === 0 ? ' disabled' : '') + ' onclick="fotoMove(' + i + ',-1)">↑</button>' +
      '<button type="button" class="btn sm icon" title="Turun"' + (i === it.length - 1 ? ' disabled' : '') + ' onclick="fotoMove(' + i + ',1)">↓</button>' +
      '<button type="button" class="btn sm icon" title="Hapus" onclick="fotoDel(' + i + ')">' + ic('x', 14) + '</button></div>';
  }).join('') : '<div class="alert warn">' + ic('alert') + '<div>Belum ada foto. Klik "Pilih / ambil foto".</div></div>';
  ['s', 'm'].forEach(function (p) {
    if (!$('fotoList-' + p)) return;
    $('fotoList-' + p).innerHTML = html;
    $('fotoCount-' + p).textContent = it.length ? it.length + ' foto' : '';
  });
}
function fotoMove(i, d) {
  var a = S.foto.items, j = i + d; if (j < 0 || j >= a.length) return;
  var t = a[i]; a[i] = a[j]; a[j] = t; fotoRender();
}
function fotoDel(i) { var x = S.foto.items.splice(i, 1)[0]; if (x) URL.revokeObjectURL(x.url); fotoRender(); }
function fotoClear() { S.foto.items.forEach(function (x) { URL.revokeObjectURL(x.url); }); S.foto.items = []; fotoRender(); }

/* ---------- Mode scan: putar, potong (4 sudut), filter dokumen ---------- */
function fotoCanvas(w, h) { var c = document.createElement('canvas'); c.width = Math.max(1, Math.round(w)); c.height = Math.max(1, Math.round(h)); return c; }
/** Foto → kanvas sumber (diputar rot × 90°, latar putih, sisi terpanjang ≤ maxSide). */
function fotoSrcCanvas(img, rot, maxSide) {
  var iw = img.naturalWidth, ih = img.naturalHeight, k = Math.min(1, maxSide / Math.max(iw, ih)), w = Math.round(iw * k), h = Math.round(ih * k);
  var odd = rot % 2 === 1, c = fotoCanvas(odd ? h : w, odd ? w : h), g = c.getContext('2d');
  g.fillStyle = '#fff'; g.fillRect(0, 0, c.width, c.height);
  g.translate(c.width / 2, c.height / 2); g.rotate(rot * Math.PI / 2); g.drawImage(img, -w / 2, -h / 2, w, h);
  return c;
}
/** Pemetaan persegi satuan → segiempat (TL,TR,BR,BL), mengembalikan fungsi (u,v) → [X,Y]. */
function fotoHomographyParams(p) {
  var x0 = p[0][0], y0 = p[0][1], x1 = p[1][0], y1 = p[1][1], x2 = p[2][0], y2 = p[2][1], x3 = p[3][0], y3 = p[3][1];
  var sx = x0 - x1 + x2 - x3, sy = y0 - y1 + y2 - y3, a, b, c, d, e, f, g, h;
  if (Math.abs(sx) < 1e-9 && Math.abs(sy) < 1e-9) { a = x1 - x0; b = x3 - x0; c = x0; d = y1 - y0; e = y3 - y0; f = y0; g = 0; h = 0; }
  else {
    var dx1 = x1 - x2, dx2 = x3 - x2, dy1 = y1 - y2, dy2 = y3 - y2, det = dx1 * dy2 - dx2 * dy1;
    g = (sx * dy2 - dx2 * sy) / det; h = (dx1 * sy - sx * dy1) / det;
    a = x1 - x0 + g * x1; b = x3 - x0 + h * x3; c = x0; d = y1 - y0 + g * y1; e = y3 - y0 + h * y3; f = y0;
  }
  return [a, b, c, d, e, f, g, h];
}
function fotoHomography(p) {
  var q = fotoHomographyParams(p), a = q[0], b = q[1], c = q[2], d = q[3], e = q[4], f = q[5], g = q[6], h = q[7];
  return function (u, v) { var w = g * u + h * v + 1; return [(a * u + b * v + c) / w, (d * u + e * v + f) / w]; };
}
/** Perkiraan rasio lebar:tinggi kertas asli dari bentuk perspektif (titik pusat gambar = pusat optik). null bila tak dapat dihitung. */
function fotoAspect(P, sw, sh) {
  var q = fotoHomographyParams(P.map(function (z) { return [z[0] - sw / 2, z[1] - sh / 2]; })), a = q[0], b = q[1], d = q[3], e = q[4], g = q[6], h = q[7];
  if (Math.abs(g * h) < 1e-12) return null;
  var f2 = -(a * b + d * e) / (g * h);
  if (!(f2 > 0)) return null;
  var f = Math.sqrt(f2), m = Math.max(sw, sh);
  if (f < 0.25 * m || f > 8 * m) return null;
  var r = Math.sqrt((a * a + d * d) / f2 + g * g) / Math.sqrt((b * b + e * e) / f2 + h * h);
  return (r > 0.2 && r < 5) ? r : null;
}
/** Potong & luruskan: pts = 4 titik ternormalisasi (0–1) urutan TL,TR,BR,BL pada kanvas src. */
function fotoWarp(src, pts, maxOut) {
  var sw = src.width, sh = src.height, P = pts.map(function (q) { return [q[0] * sw, q[1] * sh]; });
  var dist = function (a, b) { return Math.sqrt((a[0] - b[0]) * (a[0] - b[0]) + (a[1] - b[1]) * (a[1] - b[1])); };
  var W = (dist(P[0], P[1]) + dist(P[3], P[2])) / 2, H = (dist(P[0], P[3]) + dist(P[1], P[2])) / 2;
  var asp = fotoAspect(P, sw, sh);
  if (asp) { var ar = Math.sqrt(W * H); W = ar * Math.sqrt(asp); H = ar / Math.sqrt(asp); }   // lebar:tinggi sesuai kertas asli
  var k = Math.min(1, maxOut / Math.max(W, H, 1)), ow = Math.max(16, Math.round(W * k)), oh = Math.max(16, Math.round(H * k));
  var out = fotoCanvas(ow, oh), sd = src.getContext('2d').getImageData(0, 0, sw, sh).data, og = out.getContext('2d'), od = og.createImageData(ow, oh), o = od.data, map = fotoHomography(P);
  for (var y = 0; y < oh; y++) {
    for (var x = 0; x < ow; x++) {
      var m = map((x + 0.5) / ow, (y + 0.5) / oh), X = m[0] - 0.5, Y = m[1] - 0.5, i = (y * ow + x) * 4;
      var x0 = Math.floor(X), y0 = Math.floor(Y);
      if (x0 < -1 || y0 < -1 || x0 >= sw || y0 >= sh) { o[i] = o[i + 1] = o[i + 2] = o[i + 3] = 255; continue; }
      var fx = X - x0, fy = Y - y0, x1 = Math.min(sw - 1, Math.max(0, x0 + 1)), y1 = Math.min(sh - 1, Math.max(0, y0 + 1)); x0 = Math.max(0, x0); y0 = Math.max(0, y0);
      var i00 = (y0 * sw + x0) * 4, i10 = (y0 * sw + x1) * 4, i01 = (y1 * sw + x0) * 4, i11 = (y1 * sw + x1) * 4;
      for (var ch = 0; ch < 3; ch++) o[i + ch] = (sd[i00 + ch] * (1 - fx) + sd[i10 + ch] * fx) * (1 - fy) + (sd[i01 + ch] * (1 - fx) + sd[i11 + ch] * fx) * fy;
      o[i + 3] = 255;
    }
  }
  og.putImageData(od, 0, 0); return out;
}
/** Filter dokumen: meratakan bayangan/latar lalu menegaskan tulisan. mode = 'dokumen' | 'bw'. */
function fotoFilter(c, mode) {
  var w = c.width, h = c.height, g = c.getContext('2d'), im = g.getImageData(0, 0, w, h), d = im.data;
  var B = Math.max(12, Math.round(Math.max(w, h) / 56)), gw = Math.ceil(w / B), gh = Math.ceil(h / B), n = gw * gh;
  var bg = [new Float32Array(n), new Float32Array(n), new Float32Array(n)], by, bx, y, x, ch, i;
  for (by = 0; by < gh; by++) for (bx = 0; bx < gw; bx++) {
    var mx = [0, 0, 0], ye = Math.min(h, (by + 1) * B), xe = Math.min(w, (bx + 1) * B);
    for (y = by * B; y < ye; y += 2) for (x = bx * B; x < xe; x += 2) { i = (y * w + x) * 4; for (ch = 0; ch < 3; ch++) if (d[i + ch] > mx[ch]) mx[ch] = d[i + ch]; }
    for (ch = 0; ch < 3; ch++) bg[ch][by * gw + bx] = mx[ch];
  }
  var tot = 0; for (i = 0; i < n; i++) tot += (bg[0][i] + bg[1][i] + bg[2][i]) / 3;
  var floor = 0.6 * tot / n;
  for (ch = 0; ch < 3; ch++) {   // haluskan petak (3×3) agar tidak ada garis batas
    var sm = new Float32Array(n);
    for (by = 0; by < gh; by++) for (bx = 0; bx < gw; bx++) {
      var s = 0, cnt = 0;
      for (var dy = -1; dy <= 1; dy++) for (var dx = -1; dx <= 1; dx++) { var yy = by + dy, xx = bx + dx; if (yy >= 0 && yy < gh && xx >= 0 && xx < gw) { s += bg[ch][yy * gw + xx]; cnt++; } }
      sm[by * gw + bx] = Math.max(floor, s / cnt);
    }
    bg[ch] = sm;
  }
  for (y = 0; y < h; y++) {
    var fy = (y + 0.5) / B - 0.5, y0 = Math.max(0, Math.min(gh - 1, Math.floor(fy))), y1 = Math.min(gh - 1, y0 + 1), wy = Math.min(1, Math.max(0, fy - y0));
    for (x = 0; x < w; x++) {
      var fx = (x + 0.5) / B - 0.5, x0 = Math.max(0, Math.min(gw - 1, Math.floor(fx))), x1 = Math.min(gw - 1, x0 + 1), wx = Math.min(1, Math.max(0, fx - x0));
      i = (y * w + x) * 4;
      var v = [0, 0, 0];
      for (ch = 0; ch < 3; ch++) {
        var b2 = (bg[ch][y0 * gw + x0] * (1 - wx) + bg[ch][y0 * gw + x1] * wx) * (1 - wy) + (bg[ch][y1 * gw + x0] * (1 - wx) + bg[ch][y1 * gw + x1] * wx) * wy;
        v[ch] = Math.min(255, d[i + ch] * 255 / b2);
      }
      if (mode === 'bw') {
        var l = 0.299 * v[0] + 0.587 * v[1] + 0.114 * v[2], t = Math.min(1, Math.max(0, (l - 105) / 85)) * 255;
        d[i] = d[i + 1] = d[i + 2] = t;
      } else {
        for (ch = 0; ch < 3; ch++) d[i + ch] = Math.min(255, Math.max(0, (v[ch] - 40) * 255 / 185));
      }
    }
  }
  g.putImageData(im, 0, 0); return c;
}
function fotoProcess(src, pts, filter, maxOut) {
  var out;
  if (pts) out = fotoWarp(src, pts, maxOut);
  else {
    var k = Math.min(1, maxOut / Math.max(src.width, src.height)); out = fotoCanvas(src.width * k, src.height * k);
    out.getContext('2d').drawImage(src, 0, 0, out.width, out.height);
  }
  if (filter === 'dokumen' || filter === 'bw') fotoFilter(out, filter);
  return out;
}
function fotoLoadImg(item) {
  return new Promise(function (resolve, reject) {
    if (item._img) { resolve(item._img); return; }
    var img = new Image();
    img.onload = function () { if (!img.naturalWidth) { reject(new Error('Foto "' + item.file.name + '" tidak dapat dibaca.')); return; } item._img = img; resolve(img); };
    img.onerror = function () { reject(new Error('Foto "' + item.file.name + '" tidak dapat dibaca (format tidak didukung browser).')); };
    img.src = item.url;
  });
}
/** Foto (dengan putar/potong/filter bila diatur) → JPEG { w, h, bytes }. */
function fotoToJpeg(item) {
  return fotoLoadImg(item).then(function (img) {
    var src = fotoSrcCanvas(img, item.rot || 0, 2800), c = fotoProcess(src, item.pts || null, item.filter || 'asli', FOTO_SISI);
    var b64 = c.toDataURL('image/jpeg', 0.88).split(',')[1], bin = atob(b64), bytes = new Uint8Array(bin.length);
    for (var i = 0; i < bin.length; i++) bytes[i] = bin.charCodeAt(i);
    return { w: c.width, h: c.height, bytes: bytes };
  });
}

/* ---------- Penyunting (jendela "Atur foto") ---------- */
var FE = { item: null, src: null, rot: 0, filter: 'asli', pts: null, drag: -1, view: false, cw: 0, ch: 0 };
var FE_DEF = function () { return [[0.03, 0.03], [0.97, 0.03], [0.97, 0.97], [0.03, 0.97]]; };
function fotoEdit(i) {
  var it = S.foto.items[i]; if (!it) return;
  FE.item = it; FE.rot = it.rot || 0; FE.filter = it.filter || 'asli'; FE.pts = it.pts ? it.pts.map(function (q) { return q.slice(); }) : FE_DEF(); FE.view = false;
  $('feHint').textContent = 'Memuat foto…'; openModal('fotoEditModal');
  fotoLoadImg(it).then(function (img) { FE.img = img; feRebuild(false); }).catch(function (e) { closeModal('fotoEditModal'); toast('Gagal', e.message, 'err'); });
}
function feRebuild(resetPts) {
  FE.src = fotoSrcCanvas(FE.img, FE.rot, 1600);
  if (resetPts) FE.pts = FE_DEF();
  var aw = Math.min(window.innerWidth - 56, 900), ah = Math.max(240, window.innerHeight * 0.5), k = Math.min(aw / FE.src.width, ah / FE.src.height);
  FE.cw = Math.round(FE.src.width * k); FE.ch = Math.round(FE.src.height * k);
  var cv = $('feCanvas'); cv.width = FE.cw; cv.height = FE.ch;
  document.querySelector('#fotoEditModal input[name=feFilter][value=' + FE.filter + ']').checked = true;
  feDraw();
}
function feDraw() {
  var cv = $('feCanvas'), g = cv.getContext('2d'), cw = FE.cw, ch = FE.ch;
  g.clearRect(0, 0, cw, ch);
  if (FE.view) {
    var r = fotoProcess(FE.src, feIsDefault() ? null : FE.pts, FE.filter, 900);
    var k = Math.min(cw / r.width, ch / r.height), w = r.width * k, h = r.height * k;
    cv.width = cw; g = cv.getContext('2d'); g.fillStyle = '#111827'; g.fillRect(0, 0, cw, ch); g.drawImage(r, (cw - w) / 2, (ch - h) / 2, w, h);
    $('feHint').textContent = 'Pratinjau hasil. Klik "Sunting sudut" untuk kembali.'; $('feView').textContent = 'Sunting sudut'; return;
  }
  var base = FE.filter === 'asli' ? FE.src : fotoProcess(FE.src, null, FE.filter, 900);
  g.drawImage(base, 0, 0, cw, ch);
  var P = FE.pts.map(function (q) { return [q[0] * cw, q[1] * ch]; });
  g.beginPath(); g.moveTo(P[0][0], P[0][1]); for (var i = 1; i < 4; i++) g.lineTo(P[i][0], P[i][1]); g.closePath();
  g.fillStyle = 'rgba(22,151,75,.14)'; g.fill(); g.lineWidth = 3; g.strokeStyle = '#16974B'; g.stroke();
  P.forEach(function (p) { g.beginPath(); g.arc(p[0], p[1], 13, 0, 7); g.fillStyle = '#fff'; g.fill(); g.lineWidth = 3; g.strokeStyle = '#16974B'; g.stroke(); });
  $('feHint').textContent = 'Tarik empat titik hijau ke sudut kertas, pilih filter, lalu Simpan. "Lihat hasil" untuk pratinjau.'; $('feView').textContent = 'Lihat hasil';
}
function feIsDefault() { var d = FE_DEF(); return FE.pts.every(function (q, i) { return Math.abs(q[0] - d[i][0]) < 0.002 && Math.abs(q[1] - d[i][1]) < 0.002; }); }
function fePos(e) { var cv = $('feCanvas'), r = cv.getBoundingClientRect(); return [(e.clientX - r.left) * cv.width / r.width, (e.clientY - r.top) * cv.height / r.height]; }
function feBind() {
  var cv = $('feCanvas');
  cv.addEventListener('pointerdown', function (e) {
    if (FE.view || !FE.pts) return;
    var p = fePos(e), best = -1, bd = 40 * 40;
    FE.pts.forEach(function (q, i) { var dx = q[0] * FE.cw - p[0], dy = q[1] * FE.ch - p[1], dd = dx * dx + dy * dy; if (dd < bd) { bd = dd; best = i; } });
    if (best >= 0) { FE.drag = best; try { cv.setPointerCapture(e.pointerId); } catch (x) { /* abaikan */ } e.preventDefault(); }
  });
  cv.addEventListener('pointermove', function (e) {
    if (FE.drag < 0) return; var p = fePos(e);
    FE.pts[FE.drag] = [Math.min(1, Math.max(0, p[0] / FE.cw)), Math.min(1, Math.max(0, p[1] / FE.ch))]; feDraw(); e.preventDefault();
  });
  var up = function () { FE.drag = -1; };
  cv.addEventListener('pointerup', up); cv.addEventListener('pointercancel', up);
  $('feRotL').addEventListener('click', function () { FE.rot = (FE.rot + 3) % 4; FE.view = false; feRebuild(true); });
  $('feRotR').addEventListener('click', function () { FE.rot = (FE.rot + 1) % 4; FE.view = false; feRebuild(true); });
  $('feReset').addEventListener('click', function () { FE.pts = FE_DEF(); FE.view = false; feDraw(); });
  $('feView').addEventListener('click', function () { FE.view = !FE.view; feDraw(); });
  var fl = document.querySelectorAll('#fotoEditModal input[name=feFilter]');
  for (var i = 0; i < fl.length; i++) fl[i].addEventListener('change', function () { FE.filter = this.value; feDraw(); });
  $('feCancel').addEventListener('click', function () { closeModal('fotoEditModal'); });
  $('feSave').addEventListener('click', function () {
    var it = FE.item; if (!it || !FE.src) return;
    it.rot = FE.rot; it.filter = FE.filter; it.pts = feIsDefault() ? null : FE.pts.map(function (q) { return q.slice(); });
    var t = fotoProcess(FE.src, it.pts, it.filter, 160); it.thumb = t.toDataURL('image/jpeg', 0.7);
    closeModal('fotoEditModal'); fotoRender();
  });
}
if (document.getElementById('feCanvas')) feBind(); else document.addEventListener('DOMContentLoaded', function () { if (document.getElementById('feCanvas')) feBind(); });

/** PDF minimal: satu halaman per foto, ukuran halaman mengikuti rasio foto. */
function fotoPdfBytes(pages) {
  var enc = new TextEncoder(), parts = [], len = 0, offs = [];
  function put(x) { var u = (typeof x === 'string') ? enc.encode(x) : x; parts.push(u); len += u.length; }
  function obj(n, s) { offs[n] = len; put(n + ' 0 obj\n' + s + '\nendobj\n'); }
  put('%PDF-1.4\n%\xE2\xE3\xCF\xD3\n');
  var kids = pages.map(function (p, i) { return (3 + i * 3) + ' 0 R'; }).join(' ');
  obj(1, '<< /Type /Catalog /Pages 2 0 R >>');
  obj(2, '<< /Type /Pages /Kids [' + kids + '] /Count ' + pages.length + ' >>');
  pages.forEach(function (p, i) {
    var n = 3 + i * 3, s = FOTO_LONG_PT / Math.max(p.w, p.h), W = +(p.w * s).toFixed(2), H = +(p.h * s).toFixed(2);
    var cs = 'q ' + W + ' 0 0 ' + H + ' 0 0 cm /Im0 Do Q';
    obj(n, '<< /Type /Page /Parent 2 0 R /MediaBox [0 0 ' + W + ' ' + H + '] /Resources << /XObject << /Im0 ' + (n + 2) + ' 0 R >> >> /Contents ' + (n + 1) + ' 0 R >>');
    obj(n + 1, '<< /Length ' + cs.length + ' >>\nstream\n' + cs + '\nendstream');
    offs[n + 2] = len;
    put((n + 2) + ' 0 obj\n<< /Type /XObject /Subtype /Image /Width ' + p.w + ' /Height ' + p.h + ' /ColorSpace /DeviceRGB /BitsPerComponent 8 /Filter /DCTDecode /Length ' + p.bytes.length + ' >>\nstream\n');
    put(p.bytes); put('\nendstream\nendobj\n');
  });
  var total = 3 + pages.length * 3, xref = len, x = 'xref\n0 ' + total + '\n0000000000 65535 f \n';
  for (var i = 1; i < total; i++) x += ('0000000000' + offs[i]).slice(-10) + ' 00000 n \n';
  put(x + 'trailer\n<< /Size ' + total + ' /Root 1 0 R >>\nstartxref\n' + xref + '\n%%EOF');
  var out = new Uint8Array(len), pos = 0;
  parts.forEach(function (u) { out.set(u, pos); pos += u.length; });
  return out;
}
function fotoBuild(p) {
  var it = S.foto.items;
  if (!it.length) { toast('Belum ada foto', 'Pilih minimal satu foto.', 'warn'); return; }
  var btn = $('fotoGo-' + p); setBusy(btn, true, 'Membuat PDF…');
  var pages = [], seq = Promise.resolve();
  it.forEach(function (x) { seq = seq.then(function () { return fotoToJpeg(x).then(function (p) { pages.push(p); }); }); });
  seq.then(function () {
    var bytes = fotoPdfBytes(pages), bin = '', CH = 0x8000;
    for (var i = 0; i < bytes.length; i += CH) bin += String.fromCharCode.apply(null, bytes.subarray(i, i + CH));
    var nama = ($('fotoNama-' + p).value || '').trim().replace(/[\\\/:*?"<>|]+/g, ' ').replace(/\s+/g, ' ').trim() || ('Foto_' + todayISO());
    setBusy(btn, false);
    showPdf({ name: nama + '.pdf', base64: btoa(bin) });
  }).catch(function (e) { setBusy(btn, false); toast('Gagal membuat PDF', e.message || String(e), 'err'); });
}

/* ---------- Layar TV Dokter Cuti (khusus admin: tautan berkunci untuk TV pendaftaran) ---------- */
function layarCard(secId, p) {
  var sfx = p ? '-' + p : '', sec = $(secId || 'section-cuti'); if (!sec || !S.user || S.user.role !== 'admin') return;
  var box = $('layar-box' + sfx);
  if (!box) { box = document.createElement('div'); box.id = 'layar-box' + sfx; sec.insertBefore(box, sec.firstChild); }
  box.innerHTML = '<div class="card mb-3"><div class="row-flex between"><div class="row-flex"><span class="brand-badge" style="background:var(--teal)">' + ic('monitor', 20) + '</span>' +
    '<div><b>Layar TV pendaftaran</b><div class="small muted">Buka tautan ini di TV bagian pendaftaran. Menampilkan dokter cuti dan pengumuman bergantian, tanpa login.</div></div></div></div>' +
    '<div class="row-flex mt-2" style="flex-wrap:nowrap"><input class="input" id="layarLink' + sfx + '" readonly placeholder="Memuat tautan…">' +
    '<button class="btn sm" type="button" id="layarCopy' + sfx + '" style="flex-shrink:0">' + ic('copy', 13) + ' Salin</button>' +
    '<a class="btn sm" id="layarOpen' + sfx + '" target="_blank" rel="noopener" style="flex-shrink:0">Buka</a></div>' +
    '<div class="row-flex mt-2"><label class="small" for="layarFloor' + sfx + '" style="flex-shrink:0">Kode lantai (opsional)</label><input class="input" id="layarFloor' + sfx + '" placeholder="mis. 3" style="max-width:110px"><span class="tiny muted">Isi bila TV ini hanya menampilkan antrean lantai tertentu; tiap lantai memakai tautan sendiri.</span></div>' +
    '<div class="row-flex mt-2"><button class="btn sm" type="button" id="layarReset' + sfx + '">Ganti kunci</button>' +
    '<span class="tiny muted">Tautan bersifat rahasia — hanya bagikan ke staf. Bila bocor, klik "Ganti kunci" lalu pasang tautan baru di TV.</span></div></div>';
  var baseLink = '';
  var setLink = function (l) {
    if (l != null) baseLink = l || '';
    var f = String($('layarFloor' + sfx).value || '').trim().replace(/[^A-Za-z0-9_-]/g, ''), full = baseLink ? baseLink + (f ? '~' + encodeURIComponent(f) : '') : '';
    $('layarLink' + sfx).value = full; $('layarOpen' + sfx).href = full || '#';
  };
  $('layarFloor' + sfx).addEventListener('input', function () { setLink(); });
  call('getLayarLink', [], function (d) { setLink(d && d.link); }, function (m) { $('layarLink' + sfx).placeholder = m; });
  $('layarCopy' + sfx).addEventListener('click', function () { copyMeetingLink(this, $('layarLink' + sfx).value); });
  $('layarReset' + sfx).addEventListener('click', function () {
    confirmBox('Ganti kunci layar? Tautan lama di TV akan berhenti bekerja dan harus diganti dengan tautan baru.', function () {
      call('resetLayarKey', [], function (d, res) { setLink(d && d.link); toast('Kunci diganti', res && res.message ? res.message : ''); }, function (m) { toast('Gagal', m, 'err'); });
    });
  });
}
/* ---------- Surat cuti: beberapa rentang tanggal dalam satu surat ---------- */
S.rg = {};
function rgInit(p, list) {
  S.rg[p] = (list && list.length ? list : [{ mulai: '', selesai: '' }]).map(function (r) { return { mulai: dmyToISO(r.mulai), selesai: dmyToISO(r.selesai) }; });
  rgRender(p);
}
function rgRender(p) {
  var box = $('rg-box-' + p); if (!box) return;
  var rows = S.rg[p] || [], q = '\'' + p + '\'';
  box.innerHTML = '<div class="small muted mb-1">Tanggal cuti <span class="muted">(selesai dikosongkan = cuti 1 hari). Cuti tidak berurutan? Klik "Tambah tanggal".</span></div>' +
    rows.map(function (r, i) {
      return '<div style="display:grid;grid-template-columns:1fr 1fr 34px;gap:8px;margin-bottom:6px;align-items:end">' +
        '<div class="field" style="margin:0">' + (i === 0 ? '<label>Mulai</label>' : '') + '<input class="input" type="date" value="' + esc(r.mulai) + '" onchange="rgSet(' + q + ',' + i + ',\'mulai\',this.value)"></div>' +
        '<div class="field" style="margin:0">' + (i === 0 ? '<label>Selesai</label>' : '') + '<input class="input" type="date" value="' + esc(r.selesai) + '" onchange="rgSet(' + q + ',' + i + ',\'selesai\',this.value)"></div>' +
        (rows.length > 1 ? '<button type="button" class="btn sm icon" title="Hapus baris" onclick="rgDel(' + q + ',' + i + ')">' + ic('x', 14) + '</button>' : '<span></span>') + '</div>';
    }).join('') +
    '<button type="button" class="btn sm mt-1" onclick="rgAdd(' + q + ')">' + ic('plus', 14) + ' Tambah tanggal</button>';
}
function rgSet(p, i, k, v) { S.rg[p][i][k] = v; }
function rgAdd(p) { if (S.rg[p].length >= 10) { toast('Maksimal 10 rentang', '', 'warn'); return; } S.rg[p].push({ mulai: '', selesai: '' }); rgRender(p); }
function rgDel(p, i) { S.rg[p].splice(i, 1); rgRender(p); }
/** → { list:[{mulai, selesai}] (dd/MM/yyyy) } atau { error } */
function rgCollect(p) {
  var out = [], rows = S.rg[p] || [];
  for (var i = 0; i < rows.length; i++) {
    var m = rows[i].mulai, s = rows[i].selesai;
    if (!m && !s) continue;
    if (!m) return { error: 'Isi tanggal mulai pada baris ' + (i + 1) + '.' };
    if (s && s < m) return { error: 'Baris ' + (i + 1) + ': tanggal selesai tidak boleh sebelum tanggal mulai.' };
    out.push({ mulai: isoToDMY(m), selesai: s && s !== m ? isoToDMY(s) : '' });
  }
  if (!out.length) return { error: 'Isi minimal satu tanggal cuti.' };
  return { list: out };
}

function render_cuti() { if (!S.rendered.cuti) { renderLetter('cuti'); S.rendered.cuti = true; layarCard(); } templateWarn('Cuti', 'tw-cuti'); refreshDoctorSelects(); }
function render_jadwal() { if (!S.rendered.jadwal) { renderLetter('jadwal'); S.rendered.jadwal = true; } templateWarn('JadwalPraktek', 'tw-jadwal'); refreshDoctorSelects(); }

/* ---------- Surat Istirahat (SDR): impor PDF Zicare → data terisi otomatis → QR → arsip → WhatsApp ----------
   Semua pembacaan & penempelan QR terjadi di peramban (pustaka dimuat saat menu dibuka). Server hanya menyimpan & mengirim. */
S.sdr = { libs: null, bytes: null, name: '', form: null, kode: '', url: '', size: 68, pos: null, qrPt: 0, page: null, vw: 0, vh: 0, list: [], busy: false, stamped: null };
var SDR_URL = {
  qr: ['https://cdnjs.cloudflare.com/ajax/libs/qrcode-generator/1.4.4/qrcode.min.js', 'https://cdn.jsdelivr.net/npm/qrcode-generator@1.4.4/qrcode.js'],
  pdfjs: ['https://cdnjs.cloudflare.com/ajax/libs/pdf.js/3.11.174/pdf.min.js', 'https://cdn.jsdelivr.net/npm/pdfjs-dist@3.11.174/build/pdf.min.js'],
  worker: ['https://cdnjs.cloudflare.com/ajax/libs/pdf.js/3.11.174/pdf.worker.min.js', 'https://cdn.jsdelivr.net/npm/pdfjs-dist@3.11.174/build/pdf.worker.min.js'],
  pdflib: ['https://cdnjs.cloudflare.com/ajax/libs/pdf-lib/1.17.1/pdf-lib.min.js', 'https://cdn.jsdelivr.net/npm/pdf-lib@1.17.1/dist/pdf-lib.min.js']
};
if (window.SDR_URL_OVERRIDE) SDR_URL = window.SDR_URL_OVERRIDE;   // hanya untuk pengujian
var SDR_BLN = { JAN: 'Januari', FEB: 'Februari', MAR: 'Maret', APR: 'April', MEI: 'Mei', JUN: 'Juni', JUL: 'Juli', AGU: 'Agustus', AGT: 'Agustus', SEP: 'September', OKT: 'Oktober', NOV: 'November', DES: 'Desember',
  APRIL: 'April', PEB: 'Februari', PEBRUARI: 'Februari', AGUST: 'Agustus', SEPT: 'September', NOP: 'November', NOPEMBER: 'November', DESEMBER: 'Desember', JANUARI: 'Januari', FEBRUARI: 'Februari', MARET: 'Maret', JUNI: 'Juni', JULI: 'Juli', AGUSTUS: 'Agustus', SEPTEMBER: 'September', OKTOBER: 'Oktober', NOVEMBER: 'November', DESEMBER: 'Desember' };

function sdrLoadScript(urls) {
  return new Promise(function (ok, no) {
    var i = 0;
    (function next() {
      if (i >= urls.length) { no(new Error('Pustaka tidak dapat dimuat. Periksa koneksi internet perangkat ini.')); return; }
      var s = document.createElement('script'), u = urls[i++];
      s.src = u; s.onload = function () { ok(u); }; s.onerror = function () { s.remove(); next(); };
      document.head.appendChild(s);
    })();
  });
}
function sdrLibs() {
  if (S.sdr.libs) return S.sdr.libs;
  var want = function (flag, key) { return window[flag] ? Promise.resolve(null) : sdrLoadScript(SDR_URL[key]); };
  S.sdr.libs = Promise.all([want('qrcode', 'qr'), want('pdfjsLib', 'pdfjs'), want('PDFLib', 'pdflib')]).then(function (r) {
    var used = r[1] || SDR_URL.pdfjs[0];
    pdfjsLib.GlobalWorkerOptions.workerSrc = used.indexOf('jsdelivr') >= 0 ? SDR_URL.worker[1] : SDR_URL.worker[0];
  }).catch(function (e) { S.sdr.libs = null; throw e; });
  return S.sdr.libs;
}

/* ----- membaca teks PDF → baris ----- */
function sdrPageLines(page) {
  return page.getTextContent().then(function (tc) {
    var v = page.view || [0, 0, 0, 0];
    S.sdr.rects = tc.items.filter(function (i) { return i.str && i.str.trim() !== ''; }).map(function (i) {
      var h = Math.abs(i.transform[3]) || i.height || 8, x = i.transform[4] - v[0], yb = v[3] - i.transform[5];   // yb = garis dasar, diukur dari atas halaman
      return { x: x, y: yb - h * 0.95, w: i.width || 0, h: h * 1.2 };
    });
    var it = tc.items.filter(function (i) { return i.str && i.str.trim() !== ''; }).map(function (i) { return { s: i.str, x: i.transform[4], y: i.transform[5], w: i.width || 0 }; });
    it.sort(function (a, b) { return Math.abs(b.y - a.y) > 2.5 ? b.y - a.y : a.x - b.x; });
    var lines = [], cur = null;
    it.forEach(function (t) {
      if (!cur || Math.abs(cur.y - t.y) > 2.5) { cur = { y: t.y, parts: [] }; lines.push(cur); }
      cur.parts.push(t);
    });
    return lines.map(function (l) {
      l.parts.sort(function (a, b) { return a.x - b.x; });
      var out = '', prev = null;
      l.parts.forEach(function (t) {
        if (prev) { var gap = t.x - (prev.x + prev.w); if (gap > 1.2 && !/\s$/.test(out) && !/^\s/.test(t.s)) out += ' '; }
        out += t.s; prev = t;
      });
      return out.replace(/\s+/g, ' ').trim();
    }).filter(Boolean);
  });
}
function sdrTgl(s) {
  s = String(s || '');
  var m = /(\d{1,2})\s+([A-Za-z]+)\.?\s+(\d{4})/.exec(s);
  if (m) { var b = SDR_BLN[m[2].toUpperCase()] || m[2]; return parseInt(m[1], 10) + ' ' + b + ' ' + m[3]; }
  m = /(\d{1,2})[-\/.](\d{1,2})[-\/.](\d{4})/.exec(s);
  if (m) { var nm = ['Januari', 'Februari', 'Maret', 'April', 'Mei', 'Juni', 'Juli', 'Agustus', 'September', 'Oktober', 'November', 'Desember'][parseInt(m[2], 10) - 1]; if (nm) return parseInt(m[1], 10) + ' ' + nm + ' ' + m[3]; }
  return s.trim();
}
/** Ambil data surat dari teks PDF Zicare "SURAT KETERANGAN SAKIT". Tahan variasi tata letak (label & nilai terpisah baris, singkatan bulan, 1 hari, diagnosa banyak baris). */
function sdrParse(lines) {
  var T = lines.join('\n'), TT = T.replace(/[ \t]+/g, ' ');
  var g = function (re) { var m = re.exec(TT); return m ? m[1].replace(/\s+/g, ' ').trim() : ''; };
  var o = {};
  o.NoSurat = g(/SURAT\s+KETERANGAN\s+SAKIT\s*\(\s*([\w.\-\/]+)\s*\)/i);
  o.NoRM = g(/NO\.?\s*RM\s*:?\s*(\d+)/i) || g(/\bRM\s*:?\s*(\d{5,})/i);
  o.TglLahir = g(/TANGGAL\s+LAHIR\s*:?\s*(\d{1,2}[-\/.]\d{1,2}[-\/.]\d{4})/i);
  if (!o.TglLahir) { var tl = g(/TEMPAT\s*\/\s*TGL\.?\s*LAHIR\s*:?\s*[^\n]*?(\d{1,2}[-\/.]\d{1,2}[-\/.]\d{4})/i); o.TglLahir = tl; }
  o.TglLahir = o.TglLahir.replace(/[\/.]/g, '-').replace(/^(\d)-/, '0$1-').replace(/-(\d)-/, '-0$1-');
  o.JK = g(/JENIS\s+KELAMIN\s*:?\s*(LAKI\s*-?\s*LAKI|PEREMPUAN)/i).replace(/\s+/g, '').toUpperCase().replace('LAKI-LAKI', 'LAKI-LAKI').replace(/^LAKILAKI$/, 'LAKI-LAKI');
  o.Umur = g(/^UMUR\s*:\s*(\d+)\s*TAHUN/im) || g(/UMUR\s*:\s*(\d+)\s*(?:TH|TAHUN)/i) || g(/UMUR\s*:\s*(\d+)/i);
  o.Nama = g(/^NAMA\s*:\s*(.+)$/im);
  o.Alamat = g(/^ALAMAT\s*:\s*:?\s*(.+)$/im);
  o.Dokter = g(/DIBAWAH\s+INI\s+([\s\S]+?)\s+MENERANGKAN/i) || g(/DOKTER\s+PENANGGUNG\s*JAWAB\s*,?\s*\n\s*([^\n]+)/i);
  var D = '(\\d{1,2}\\s+[A-Za-z]+\\.?\\s+\\d{4}|\\d{1,2}[-\\/.]\\d{1,2}[-\\/.]\\d{4})';
  var m = new RegExp('ISTIRAHAT\\s+DI\\s*RUMAH\\s+SELAMA\\s+(\\d+)\\s+HARI\\s*,?\\s*TANGGAL\\s+' + D + '(?:\\s*(?:S\\s*\\/\\s*D|SD|S\\.D\\.?|SAMPAI(?:\\s+DENGAN)?|-)\\s*' + D + ')?', 'i').exec(TT);
  if (m) { o.LamaHari = m[1]; o.TglMulai = sdrTgl(m[2]); o.TglSelesai = sdrTgl(m[3] || m[2]); } else { o.LamaHari = ''; o.TglMulai = ''; o.TglSelesai = ''; }
  o.Diagnosa = g(/KETERANGAN\s+SAKIT\s*:\s*\n([\s\S]*?)\n\s*DEMIKIAN/i) || g(/KETERANGAN\s+SAKIT\s*:\s*([^\n]+(?:\n(?!\s*DEMIKIAN)[^\n]+)*)/i);
  o.TglSurat = sdrTgl(g(/MOJOKERTO\s*,\s*(\d{1,2}\s+[A-Za-z]+\.?\s+\d{4}|\d{1,2}[-\/.]\d{1,2}[-\/.]\d{4})/i));
  // tambahan untuk menyusun ulang tata letak baku (tidak ditampilkan di formulir)
  o.UmurLengkap = g(/UMUR\s*:\s*([0-9]+\s*TH(?:\s*[0-9]+\s*BL)?(?:\s*[0-9]+\s*HR)?)/i).replace(/\s+/g, ' ') || g(/UMUR\s*:\s*([0-9]+\s*TH[^\n]*?)\s+TANGGAL/i);
  o.TempatLahir = g(/TEMPAT\s*\/\s*TGL\.?\s*LAHIR\s*:\s*([^\n]*?)\s+\d{1,2}[-\/.]\d{1,2}[-\/.]\d{4}/i);
  o.OlahragaHari = g(/DILARANG\s+OLAHRAGA\s+SELAMA\s+(\d+)\s+HARI/i);
  return o;
}

/* ----- Normalisasi PDF: ukuran & tata letak baku (A5 landscape, sama dengan contoh resmi dari Zicare) ----- */
var SDR_K = 0.705, SDR_W = 594.96, SDR_H = 420;
function sdrSafe(t) { return String(t == null ? '' : t).replace(/[\u2018\u2019\u02bc]/g, "'").replace(/[\u201c\u201d]/g, '"').replace(/[\u2013\u2014]/g, '-').replace(/[^\x20-\x7e\xa0-\xff]/g, '?'); }
/** Ambil gambar tanda tangan dokter dari PDF asli (gambar terbesar di luar pita hijau kanan). Mengembalikan data PNG atau null. */
function sdrExtractSig(page) {
  var OPS = window.pdfjsLib.OPS, W = page.view[2] - page.view[0];
  return page.getOperatorList().then(function (ol) {
    var st = [], m = [1, 0, 0, 1, 0, 0], found = [];
    var mul = function (a, b) { return [a[0] * b[0] + a[1] * b[2], a[0] * b[1] + a[1] * b[3], a[2] * b[0] + a[3] * b[2], a[2] * b[1] + a[3] * b[3], a[4] * b[0] + a[5] * b[2] + b[4], a[4] * b[1] + a[5] * b[3] + b[5]]; };
    for (var i = 0; i < ol.fnArray.length; i++) {
      var fn = ol.fnArray[i], ar = ol.argsArray[i];
      if (fn === OPS.save) st.push(m.slice());
      else if (fn === OPS.restore) m = st.pop() || [1, 0, 0, 1, 0, 0];
      else if (fn === OPS.transform) m = mul(ar, m);
      else if (fn === OPS.paintImageXObject) {
        var cx = m[4] + (m[0] + m[2]) / 2 - page.view[0], area = Math.abs(m[0] * m[3] - m[1] * m[2]);
        if (cx < W * 0.84 && area > 200) found.push({ name: ar[0], area: area });
      }
    }
    found.sort(function (a, b) { return b.area - a.area; });
    if (!found.length) return null;
    return new Promise(function (ok) {
      var done = false, t = setTimeout(function () { if (!done) { done = true; ok(null); } }, 4000);
      page.objs.get(found[0].name, function (img) {
        if (done) return; done = true; clearTimeout(t);
        try {
          if (!img) return ok(null);
          var c = document.createElement('canvas'), g;
          if (img.bitmap) { c.width = img.bitmap.width; c.height = img.bitmap.height; g = c.getContext('2d'); g.drawImage(img.bitmap, 0, 0); }
          else {
            var w = img.width, h = img.height, px = w * h, src = img.data, rgba = new Uint8ClampedArray(px * 4), j;
            if (img.kind === 3) rgba.set(src.subarray(0, px * 4));
            else if (img.kind === 2) for (j = 0; j < px; j++) { rgba[j * 4] = src[j * 3]; rgba[j * 4 + 1] = src[j * 3 + 1]; rgba[j * 4 + 2] = src[j * 3 + 2]; rgba[j * 4 + 3] = 255; }
            else if (img.kind === 1) for (j = 0; j < px; j++) { var bit = (src[(j >> 3)] >> (7 - (j & 7))) & 1; rgba[j * 4] = rgba[j * 4 + 1] = rgba[j * 4 + 2] = bit ? 255 : 0; rgba[j * 4 + 3] = 255; }
            else return ok(null);
            c.width = w; c.height = h; g = c.getContext('2d'); g.putImageData(new ImageData(rgba, w, h), 0, 0);
          }
          ok({ url: c.toDataURL('image/png'), w: c.width, h: c.height });
        } catch (e) { ok(null); }
      });
    });
  }).catch(function () { return null; });
}
/** Susun halaman baku (A5 landscape) dari data surat. extra = {UmurLengkap, TempatLahir, OlahragaHari}; sig = hasil sdrExtractSig. */
function sdrBuildPdf(f, extra, sig) {
  var PL = window.PDFLib, k = SDR_K, H = SDR_H;
  extra = extra || {};
  return PL.PDFDocument.create().then(function (doc) {
    return Promise.all([doc.embedFont(PL.StandardFonts.Helvetica), doc.embedFont(PL.StandardFonts.HelveticaBold), doc.embedPng(Uint8Array.from(atob(SDR_LOGO_B64), function (c) { return c.charCodeAt(0); })),
      sig ? doc.embedPng(Uint8Array.from(atob(sig.url.split(',')[1]), function (c) { return c.charCodeAt(0); })) : null]).then(function (r) {
      var R = r[0], B = r[1], logo = r[2], sigImg = r[3], page = doc.addPage([SDR_W, SDR_H]);
      var col = function (v) { return PL.rgb(v, v, v); }, ink = col(.2), gray = col(.8);
      var Y = function (y) { return H - y * k; };
      var rect = function (x, y, w, h, c) { page.drawRectangle({ x: x * k, y: Y(y + h), width: w * k, height: h * k, color: c, borderWidth: 0 }); };
      var wd = function (t, sz, fnt) { return fnt.widthOfTextAtSize(t, sz * k) / k; };
      var tx = function (t, x, y, sz, fnt, c, rot) {
        t = sdrSafe(t); if (!t) return 0;
        var o = { x: x * k, y: Y(y), size: sz * k, font: fnt, color: c || ink }; if (rot) o.rotate = PL.degrees(rot);
        page.drawText(t, o); return wd(t, sz, fnt);
      };
      var fit = function (t, maxW, sz, fnt, min) { while (sz > (min || 9) && wd(sdrSafe(t), sz, fnt) > maxW) sz -= .5; return sz; };
      var up = function (v) { return sdrSafe(String(v || '').toUpperCase()); };
      // garis pemisah
      [91, 250, 323, 378].forEach(function (y) { rect(0, y, 745, 1, gray); });
      // judul & nama
      var w1 = tx('SURAT KETERANGAN SAKIT (', 20, 30, 18, B), no = up(f.NoSurat);
      tx(no, 20 + w1, 30, 18, B); tx(no, 20 + w1 + .5, 30, 18, B);
      var w2 = wd(no, 18, B); tx(')', 20 + w1 + w2 + .5, 30, 18, B);
      var nm = up(f.Nama); tx(nm, 20, 61, fit(nm, 715, 28, B, 14), B, ink);
      // baris identitas
      var sp = function (lbl, lx, val, vx) { tx(lbl, lx, 86, 12, R); tx(up(val), vx, 86, 12, B); };
      sp('NO. RM:', 20, f.NoRM, 70); sp('JENIS KELAMIN:', 151.875, f.JK, 248.58); sp('UMUR:', 371.34, extra.UmurLengkap || (f.Umur ? f.Umur + ' TAHUN' : ''), 414.02); sp('TANGGAL LAHIR:', 538.81, f.TglLahir, 640.17);
      // kalimat dokter
      var t1 = 'YANG BERTANDA TANGAN DIBAWAH INI ', t2 = up(f.Dokter), t3 = ' MENERANGKAN BAHWA :', fs = 16;
      while (fs > 10 && 20 + (wd(t1, fs, R) + wd(t2, fs, B)) * 1.03 + wd(t3, fs, R) * 1.03 > 735) fs -= .5;
      var xx = 20; xx += tx(t1, xx, 113, fs, R) * 1.03; xx += tx(t2, xx, 113, fs, B) * 1.03; tx(t3, xx, 113, fs, R);
      // tabel data
      var row = function (lbl, val, y) { tx(lbl, 22, y, 16, R); tx(':', 180.09, y, 16, R); var v = up(val); tx(v, 188.55, y, fit(v, 545, 16, B, 10), B); };
      row('NAMA', f.Nama, 139); row('TEMPAT/TGL. LAHIR', ((extra.TempatLahir ? extra.TempatLahir + ' ' : '') + (f.TglLahir || '')).trim(), 163);
      row('UMUR', f.Umur ? f.Umur + ' TAHUN' : '', 187); row('JENIS KELAMIN', f.JK, 211); row('ALAMAT :', f.Alamat, 235);
      // kondisi
      tx('BERDASARKAN KONDISI KESEHATANNYA, YANG BERSANGKUTAN DIANJURKAN :', 20, 272, 16, R);
      var box = function (y0) {
        var o = y0 - 11.5, d = 'M 24.5 ' + o + ' L 31.5 ' + o + ' Q 35.5 ' + o + ' 35.5 ' + (o + 4) + ' L 35.5 ' + (o + 11) + ' Q 35.5 ' + (o + 15) + ' 31.5 ' + (o + 15) + ' L 24.5 ' + (o + 15) + ' Q 20.5 ' + (o + 15) + ' 20.5 ' + (o + 11) + ' L 20.5 ' + (o + 4) + ' Q 20.5 ' + o + ' 24.5 ' + o + ' Z';
        page.drawSvgPath(d, { x: 0, y: H, scale: k, borderColor: PL.rgb(0, 0, 0), borderWidth: 1.2, color: undefined });
        var T = function (px, py) { return (0.70711 * (px - py) + 29.06).toFixed(2) + ' ' + (0.70711 * (px + py) + y0 - 293 + 282.2).toFixed(2); };
        [[0, 7, 6, 2], [4, 0, 2, 9]].forEach(function (q) { var x = q[0], y = q[1], w = q[2], h = q[3]; page.drawSvgPath('M ' + T(x, y) + ' L ' + T(x + w, y) + ' L ' + T(x + w, y + h) + ' L ' + T(x, y + h) + ' Z', { x: 0, y: H, scale: k, color: PL.rgb(0, 0, 0), borderWidth: 0 }); });
      };
      var yy = 293;
      if (f.LamaHari || f.TglMulai) {
        box(yy); tx('ISTIRAHAT DIRUMAH SELAMA ' + f.LamaHari + ' HARI, TANGGAL ' + up(sdrTglPendek(f.TglMulai)) + ' S/D ' + up(sdrTglPendek(f.TglSelesai)), 40, yy, 14, B); yy += 20;
      }
      if (extra.OlahragaHari !== '' && extra.OlahragaHari != null) { box(yy); tx('DILARANG OLAHRAGA SELAMA ' + extra.OlahragaHari + ' HARI, KECUALI KEGIATAN RINGAN.', 40, yy, 14, B); }
      // keterangan sakit
      tx('KETERANGAN SAKIT :', 20, 345, 16, R);
      var dg = up(f.Diagnosa), dsz = fit(dg, 705, 16, B, 10);
      if (wd(dg, dsz, B) <= 705) tx(dg, 20, 367, dsz, B);
      else {
        var ws = dg.split(/\s+/), l1 = '', l2 = '', i;
        for (i = 0; i < ws.length; i++) { var c1 = (l1 ? l1 + ' ' : '') + ws[i]; if (wd(c1, 10, B) <= 705 && !l2) l1 = c1; else l2 = (l2 ? l2 + ' ' : '') + ws[i]; }
        while (l2.length > 3 && wd(l2, 10, B) > 705) l2 = l2.slice(0, -2) + '…';
        tx(l1, 20, 357, 10, B); tx(l2, 20, 369, 10, B);
      }
      // penutup
      rect(10, 382, 730, 4, gray);
      tx('DEMIKIAN SURAT KETERANGAN INI DIBUAT UNTUK DAPAT DIGUNAKAN SEBAGAIMANA MESTINYA, MENGINGAT SUMPAH', 30, 401, 11, R);
      tx('JABATAN SAYA.', 30, 413, 11, R);
      tx('MOJOKERTO, ' + up(String(f.TglSurat || '').replace(/^(\d)\s/, '0$1 ')), 533.3, 456, 12, R); tx('DOKTER PENANGGUNGJAWAB,', 534.55, 472, 12, R);
      if (sigImg) {
        var bw = 150, bh = 75, sc = Math.min(bw / sig.w, bh / sig.h), dw = sig.w * sc, dh = sig.h * sc;
        page.drawImage(sigImg, { x: (626.5 - dw / 2) * k, y: Y(555), width: dw * k, height: dh * k });
      }
      rect(533, 571, 187, 1, gray);
      var dn = up(f.Dokter), dsz2 = fit(dn, 185, 12, B, 8); tx(dn, 626.5 - wd(dn, dsz2, B) / 2, 568, dsz2, B);
      // pita hijau kanan
      rect(745, 0, 100, 596, PL.rgb(0, .6, .4)); rect(745, 0, 100, 100, col(.949));
      page.drawImage(logo, { x: 755 * k, y: Y(90), width: 80 * k, height: 80 * k });
      var wh = PL.rgb(1, 1, 1);
      tx('RS ISLAM SAKINAH', 799, 120, 20, B, wh, -90);
      tx('JL. RA BASUNI NO.12, KEC. SOOKO, KAB. MOJOKERTO', 778, 120, 12, B, wh, -90);
      tx('PHONE. 62321922 MOJOKERTO', 764, 120, 12, B, wh, -90);
      doc.setTitle('Surat Keterangan Sakit'); doc.setProducer('Ambulatory Dept');
      return doc.save({ useObjectStreams: false });
    });
  });
}
/** "13 Agustus 2026" → "13 AGT 2026" seperti cetakan Zicare. */
function sdrTglPendek(s) {
  var m = /^(\d{1,2})\s+([A-Za-z]+)\s+(\d{4})$/.exec(String(s || '').trim()); if (!m) return String(s || '');
  var P = { januari: 'JAN', februari: 'FEB', maret: 'MAR', april: 'APR', mei: 'MEI', juni: 'JUN', juli: 'JUL', agustus: 'AGT', september: 'SEP', oktober: 'OKT', november: 'NOV', desember: 'DES' };
  return m[1] + ' ' + (P[m[2].toLowerCase()] || m[2].toUpperCase()) + ' ' + m[3];
}
var SDR_FIELDS = [
  ['Nama', 'Nama pasien', 1], ['NoRM', 'No. RM', 1], ['TglLahir', 'Tanggal lahir'], ['JK', 'Jenis kelamin'], ['Umur', 'Umur (tahun)'],
  ['Alamat', 'Alamat', 0, 2], ['Dokter', 'Dokter penanggung jawab', 1], ['LamaHari', 'Lama istirahat (hari)'], ['TglMulai', 'Mulai', 1], ['TglSelesai', 'Sampai', 1],
  ['Diagnosa', 'Keterangan sakit (tidak ditampilkan di halaman verifikasi)', 0, 2], ['TglSurat', 'Tanggal surat'], ['NoSurat', 'Nomor surat (Zicare)']
];

/* ----- QR & stempel ----- */
function sdrMatrix(url) {
  var q = qrcode(0, 'M'); q.addData(url); q.make();
  var n = q.getModuleCount(), rows = [];
  for (var r = 0; r < n; r++) { var row = []; for (var c = 0; c < n; c++) row.push(q.isDark(r, c)); rows.push(row); }
  return rows;
}
/** Tata letak kotak stempel dalam satuan pt, titik acuan kiri-atas kotak. */
function sdrLayout(size) {
  var pad = 3.5, label = 0;
  return { pad: pad, qr: size, W: size + pad * 2, H: size + pad * 2 + label, label: label };
}
var SDR_KANAN = 70;   // sisa lebar di tepi kanan (pita hijau kop Zicare) yang tidak dipakai untuk QR
function sdrHit(x, y, W, H, mar) {
  var rs = S.sdr.rects || [];
  for (var i = 0; i < rs.length; i++) {
    var r = rs[i];
    if (x < r.x + r.w + mar && x + W > r.x - mar && y < r.y + r.h + mar && y + H > r.y - mar) return true;
  }
  return false;
}
/** Cari posisi kosong (tanpa tulisan) dimulai dari kiri-bawah. null bila tidak ada. */
function sdrFindFree(size) {
  var s = S.sdr, L = sdrLayout(size), maxX = s.pw - SDR_KANAN - L.W, step = 5;
  for (var y = s.ph - L.H - 8; y >= 8; y -= step) for (var x = 12; x <= maxX; x += step) if (!sdrHit(x, y, L.W, L.H, 4)) return { x: x, y: y };
  return null;
}
function sdrCodeFmt(k) { return k ? k.substring(0, 5) + '-' + k.substring(5) : ''; }
function sdrDrawPreview(canvas, scale) {
  var L = sdrLayout(S.sdr.size), mat = S.sdr.mat, dpr = window.devicePixelRatio || 1;
  var w = L.W * scale, h = L.H * scale;
  canvas.width = Math.round(w * dpr); canvas.height = Math.round(h * dpr); canvas.style.width = w + 'px'; canvas.style.height = h + 'px';
  var g = canvas.getContext('2d'); g.scale(dpr * scale, dpr * scale);
  g.fillStyle = '#fff'; g.fillRect(0, 0, L.W, L.H);
  g.strokeStyle = '#BBB'; g.lineWidth = .6; g.strokeRect(.3, .3, L.W - .6, L.H - .6);
  var m = L.qr / mat.length; g.fillStyle = '#000';
  for (var r = 0; r < mat.length; r++) for (var c = 0; c < mat.length; c++) if (mat[r][c]) g.fillRect(L.pad + c * m - .05, L.pad + r * m - .05, m + .1, m + .1);
}
function sdrPlaceOverlay() {
  var s = S.sdr, box = $('sdrStamp'); if (!box || !s.mat) return;
  var L = sdrLayout(s.size), scale = s.vw / s.pw;
  sdrDrawPreview(box, scale);
  var maxX = s.pw - L.W, maxY = s.ph - L.H;
  s.pos.x = Math.max(0, Math.min(maxX, s.pos.x)); s.pos.y = Math.max(0, Math.min(maxY, s.pos.y));
  box.style.left = (s.pos.x * scale) + 'px'; box.style.top = (s.pos.y * scale) + 'px';
  s.overlap = sdrHit(s.pos.x, s.pos.y, L.W, L.H, 1);
  box.style.boxShadow = s.overlap ? '0 0 0 2px rgba(220,38,38,.9)' : '0 0 0 2px rgba(29,78,216,.55)';
  var w = $('sdrOverlap'); if (w) w.classList.toggle('hidden', !s.overlap);
}
function sdrBindDrag() {
  var box = $('sdrStamp'), drag = null;
  if (!isAdmin()) { box.style.cursor = 'default'; return; }
  box.addEventListener('pointerdown', function (e) {
    var s = S.sdr, scale = s.vw / s.pw;
    drag = { sx: e.clientX, sy: e.clientY, x: s.pos.x, y: s.pos.y, scale: scale };
    box.setPointerCapture(e.pointerId); e.preventDefault();
  });
  box.addEventListener('pointermove', function (e) {
    if (!drag) return;
    S.sdr.pos.x = drag.x + (e.clientX - drag.sx) / drag.scale; S.sdr.pos.y = drag.y + (e.clientY - drag.sy) / drag.scale;
    sdrPlaceOverlay();
  });
  var end = function () { drag = null; };
  box.addEventListener('pointerup', end); box.addEventListener('pointercancel', end);
}
function sdrStampPdf() {
  var s = S.sdr, PL = window.PDFLib, L = sdrLayout(s.size), mat = s.mat;
  var src = Promise.resolve(s.bytes);
  if (s.norm && document.querySelector('[data-sdr]')) src = sdrBuildPdf(sdrCollect(), s.extra, s.sig).catch(function () { return s.bytes; });   // data yang diperbaiki petugas ikut masuk
  return src.then(function (bytes) { return PL.PDFDocument.load(bytes.slice(0)); }).then(function (doc) {
    return Promise.resolve().then(function () {
      return Promise.resolve().then(function () {
        var page = doc.getPage(0), cb = page.getCropBox ? page.getCropBox() : page.getMediaBox();
        var ox = cb.x, oyTop = cb.y + cb.height;                       // titik kiri-atas halaman
        var x0 = ox + s.pos.x, yTop = oyTop - s.pos.y;                 // kiri-atas kotak
        page.drawRectangle({ x: x0, y: yTop - L.H, width: L.W, height: L.H, color: PL.rgb(1, 1, 1), borderColor: PL.rgb(.72, .72, .72), borderWidth: .6 });
        var m = L.qr / mat.length;
        for (var r = 0; r < mat.length; r++) {
          var c = 0;
          while (c < mat.length) {                                      // gabungkan modul gelap berurutan dalam satu baris
            if (!mat[r][c]) { c++; continue; }
            var c1 = c; while (c1 < mat.length && mat[r][c1]) c1++;
            page.drawRectangle({ x: x0 + L.pad + c * m - .06, y: yTop - L.pad - (r + 1) * m - .06, width: (c1 - c) * m + .12, height: m + .12, color: PL.rgb(0, 0, 0), borderWidth: 0 });
            c = c1;
          }
        }
        doc.setKeywords(['verifikasi:' + s.kode]);
        return doc.save({ useObjectStreams: false });
      });
    });
  });
}
function sdrB64(u8) { var s = '', n = 0x8000; for (var i = 0; i < u8.length; i += n) s += String.fromCharCode.apply(null, u8.subarray(i, i + n)); return btoa(s); }

/* ----- antarmuka ----- */
function render_sdr() {
  if (!S.rendered.sdr) {
    var cfg = isAdmin() ? '<details class="card mb-3" id="sdrCfgBox"><summary style="cursor:pointer;font-weight:600">Pengaturan WhatsApp & QR (admin)</summary><div id="sdrCfg" class="mt-3"></div></details>' : '';
    $('section-sdr').innerHTML =
      '<div class="card mb-3" id="sdrStep1"><div class="row-flex mb-3"><span class="brand-badge" style="background:var(--teal)">' + ic('shield', 20) + '</span>' +
      '<div><h5>Surat Istirahat (SDR)</h5><div class="small muted">Impor PDF Surat Keterangan Sakit dari Zicare: data terisi otomatis, QR verifikasi ditempel, lalu dikirim ke WhatsApp pasien.</div></div></div>' +
      '<div class="grid cols-2"><div class="field"><label>Nomor WhatsApp pasien</label><input class="input" id="sdrWa" inputmode="tel" placeholder="08123456789" maxlength="16"><div class="tiny muted mt-1">Kosongkan bila hanya ingin memberi QR tanpa mengirim.</div></div>' +
      '<div class="field"><label>PDF dari Zicare</label><input type="file" id="sdrFile" accept="application/pdf,.pdf" class="input"><div class="tiny muted mt-1" id="sdrLibInfo">Memuat alat baca PDF…</div></div></div>' +
      '<div id="sdrMsg"></div></div>' +
      '<div class="card mb-3 hidden" id="sdrStep2"></div>' +
      '<div class="card mb-3 hidden" id="sdrDone"></div>' +
      '<div class="card mb-3"><div class="row-flex between mb-2"><h6>Surat terbit</h6><button class="btn sm" type="button" id="sdrRefresh">' + ic('refresh', 14) + ' Segarkan</button></div><div id="sdrList"><div class="small muted">Memuat…</div></div></div>' + cfg;
    $('sdrFile').addEventListener('change', function () { var f = this.files && this.files[0]; if (f) sdrPick(f); });
    $('sdrRefresh').addEventListener('click', sdrLoadList);
    S.rendered.sdr = true;
    if (isAdmin()) sdrLoadCfg();
  }
  sdrLibs().then(function () { var el = $('sdrLibInfo'); if (el) el.textContent = 'Siap. Pilih berkas PDF surat.'; },
    function (e) { var el = $('sdrLibInfo'); if (el) el.innerHTML = '<span style="color:var(--danger)">' + esc(e.message) + '</span>'; });
  sdrLoadList();
}
function sdrMsg(type, html) { var el = $('sdrMsg'); if (el) el.innerHTML = html ? '<div class="alert ' + type + ' mt-2">' + ic(type === 'ok' ? 'check' : 'alert') + '<div>' + html + '</div></div>' : ''; }

function sdrPick(file) {
  var s = S.sdr;
  sdrMsg('', '');
  if (!/pdf$/i.test(file.type) && !/\.pdf$/i.test(file.name)) { sdrMsg('err', 'Berkas harus PDF.'); return; }
  if (file.size > 6 * 1024 * 1024) { sdrMsg('err', 'Berkas terlalu besar (maks 6 MB).'); return; }
  var wa = String($('sdrWa').value || '').trim();
  if (wa && !/^08\d{8,12}$/.test(sdrHp08(wa))) { sdrMsg('err', 'Nomor WhatsApp tidak valid. Contoh: 08123456789'); $('sdrFile').value = ''; return; }
  sdrMsg('warn', 'Membaca PDF…');
  var rd = new FileReader();
  rd.onerror = function () { sdrMsg('err', 'Berkas tidak dapat dibaca.'); };
  rd.onload = function () {
    s.bytes = new Uint8Array(rd.result); s.name = file.name;
    sdrLibs().then(function () { return pdfjsLib.getDocument({ data: s.bytes.slice(0) }).promise; }).then(function (pdf) {
      return pdf.getPage(1).then(function (page) {
        return sdrPageLines(page).then(function (lines) { s.page = page; s.lines = lines; s.parsed = sdrParse(lines); });
      });
    }).then(function () {
      var p = s.parsed;
      if (!p.Nama && !p.NoRM) throw new Error('Teks surat tidak terbaca. Pastikan ini PDF "Surat Keterangan Sakit" langsung dari Zicare (bukan hasil foto/scan).');
      s.form = p; s.form.NoWA = sdrHp08(wa);
      s.extra = { UmurLengkap: p.UmurLengkap, TempatLahir: p.TempatLahir, OlahragaHari: p.OlahragaHari }; s.norm = false;
      return sdrExtractSig(s.page).then(function (sig) {
        s.sig = sig;
        return sdrBuildPdf(p, s.extra, sig).then(function (nb) {
          return window.pdfjsLib.getDocument({ data: nb.slice(0) }).promise.then(function (pdf2) {
            return pdf2.getPage(1).then(function (pg2) { return sdrPageLines(pg2).then(function () { s.origBytes = s.bytes; s.bytes = nb; s.page = pg2; s.norm = true; }); });
          });
        });
      }).catch(function () { s.norm = false; /* gagal menyusun ulang: pakai PDF asli */ if (s.origBytes) s.bytes = s.origBytes; return sdrPageLines(s.page); }).then(function () {
      return new Promise(function (ok, no) {
        call('sdrNewCode', [p.NoSurat || ''], function (d) { ok(d); }, function (m) { no(new Error(m)); });
      });
      });
    }).then(function (d) {
      s.kode = d.kode; s.url = d.url; s.mat = sdrMatrix(d.url);
      if (d.duplikat) {
        sdrMsg('warn', 'Surat nomor ' + esc(s.form.NoSurat) + ' atas nama <b>' + esc(d.duplikat.nama) + '</b> sudah pernah diterbitkan (' + esc(fmtTime(d.duplikat.waktu)) + '). Lanjutkan hanya bila memang ingin menerbitkan ulang.');
      } else sdrMsg('', '');
      return sdrShowStep2();
    }).catch(function (e) { sdrMsg('err', esc(e.message || String(e))); });
  };
  rd.readAsArrayBuffer(file);
}
function sdrHp08(v) {
  var s = String(v || '').trim().replace(/[^0-9+]/g, '').replace(/^\+/, '');
  if (!s) return '';
  if (s.indexOf('62') === 0) s = '0' + s.substring(2); else if (s.charAt(0) === '8') s = '0' + s;
  return s;
}
/** Ukuran & posisi QR baku dari server (sama untuk semua petugas; hanya admin yang boleh mengubah). */
function sdrQrLoad(cb) {
  if (S.sdr.qrCfg) return cb(S.sdr.qrCfg);
  call('getSdrQr', [], function (q) { S.sdr.qrCfg = q || { size: 68, fx: 0.02, fy: 0.8 }; cb(S.sdr.qrCfg); },
    function () { S.sdr.qrCfg = { size: 68, fx: 0.02, fy: 0.8 }; cb(S.sdr.qrCfg); });
}
function sdrShowStep2() {
  return new Promise(function (ok) { sdrQrLoad(function () { ok(sdrShowStep2b()); }); });
}
function sdrShowStep2b() {
  var s = S.sdr, f = s.form, q = s.qrCfg, adm = isAdmin();
  var vp1 = s.page.getViewport({ scale: 1 });
  s.pw = vp1.width; s.ph = vp1.height;
  s.size = q.size;
  var L = sdrLayout(s.size);
  s.pos = { x: q.fx * s.pw, y: q.fy * s.ph };
  var miss = [], inputs = SDR_FIELDS.map(function (d) {
    var k = d[0], req = d[2], span = d[3] === 2, v = f[k] || '';
    if (req && !v) miss.push(d[1]);
    var big = (k === 'Diagnosa' || k === 'Alamat');
    return '<div class="field' + (span ? ' span-2' : '') + '"><label>' + esc(d[1]) + (req ? ' <span style="color:var(--danger)">*</span>' : '') + '</label>' +
      (big ? '<textarea class="input" rows="2" data-sdr="' + k + '">' + esc(v) + '</textarea>' : '<input class="input" data-sdr="' + k + '" value="' + esc(v) + '"' + (req && !v ? ' style="border-color:var(--danger)"' : '') + '>') + '</div>';
  }).join('');
  $('sdrStep2').innerHTML =
    '<div class="row-flex between mb-2"><h6>Periksa data</h6><span class="badge b-green">' + ic('check', 12) + ' Dibaca otomatis dari PDF</span></div>' +
    (miss.length ? '<div class="alert warn mb-2">' + ic('alert') + '<div>Belum terbaca: <b>' + esc(miss.join(', ')) + '</b>. Lengkapi manual di bawah.</div></div>' : '') +
    '<div class="field mb-2"><label>Nomor WhatsApp pasien</label><input class="input" id="sdrWa2" inputmode="tel" value="' + esc(f.NoWA || '') + '" placeholder="08123456789 (kosongkan untuk tidak mengirim)" style="max-width:340px"></div>' +
    '<div class="grid cols-2">' + inputs + '</div>' +
    '<h6 class="mt-3 mb-1">Posisi QR pada surat</h6><div class="small muted mb-2">' + (adm ? 'Anda admin: geser kotak QR dan pilih ukuran, lalu tekan <b>Jadikan baku</b> agar berlaku untuk semua petugas.' : 'Ukuran dan posisi QR sudah ditetapkan admin dan sama untuk semua surat.') + '</div>' +
    (adm ? '<div class="row-flex mb-2"><label class="small" for="sdrSize">Ukuran QR</label><select class="input" id="sdrSize" style="max-width:130px"><option value="56">Kecil</option><option value="68">Sedang</option><option value="80">Besar</option><option value="96">Sangat besar</option></select><button class="btn sm" type="button" id="sdrQrSave">Jadikan baku</button><button class="btn sm" type="button" id="sdrQrReset">Kembalikan bawaan</button></div>' : '') +
    '<div id="sdrOverlap" class="alert warn mb-2 hidden">' + ic('alert') + '<div>Kotak QR menutupi tulisan pada surat ini.' + (adm ? ' Geser ke bagian yang kosong.' : ' Hubungi admin untuk mengatur ulang posisi baku.') + '</div></div>' +
    '<div id="sdrPrevWrap" style="position:relative;display:inline-block;max-width:100%;border:1px solid var(--line);border-radius:8px;overflow:hidden;touch-action:none"><canvas id="sdrPrev" style="display:block;max-width:100%"></canvas><canvas id="sdrStamp" style="position:absolute;cursor:grab;touch-action:none;box-shadow:0 0 0 2px rgba(29,78,216,.55)"></canvas></div>' +
    '<div class="row-flex mt-3"><button class="btn primary" type="button" id="sdrGo">' + ic('send', 16) + ' <span id="sdrGoTxt">Terbitkan & kirim WhatsApp</span></button><button class="btn" type="button" id="sdrCancel">Batal</button></div>';
  $('sdrStep2').classList.remove('hidden'); $('sdrDone').classList.add('hidden');
  if (adm) {
    var sel = $('sdrSize'); if (!sel.querySelector('option[value="' + s.size + '"]')) { var o = document.createElement('option'); o.value = String(s.size); o.textContent = s.size + ' pt'; sel.appendChild(o); }
    sel.value = String(s.size);
    sel.addEventListener('change', function () { s.size = parseInt(this.value, 10); sdrPlaceOverlay(); });
    $('sdrQrSave').addEventListener('click', function () {
      var b = this, L2 = sdrLayout(s.size);
      if (s.overlap) { toast('Belum bisa', 'Kotak QR masih menutupi tulisan.', 'err'); return; }
      setBusy(b, true, 'Menyimpan…');
      call('saveSdrQr', [{ size: s.size, fx: s.pos.x / s.pw, fy: s.pos.y / s.ph }], function (r) { setBusy(b, false); S.sdr.qrCfg = r; toast('Tersimpan', 'Ukuran & posisi QR berlaku untuk semua petugas.'); },
        function (m) { setBusy(b, false); toast('Gagal menyimpan', m, 'err'); });
    });
    $('sdrQrReset').addEventListener('click', function () {
      var b = this; setBusy(b, true, 'Memulihkan…');
      call('saveSdrQr', [{ reset: true }], function (r) { setBusy(b, false); S.sdr.qrCfg = r; s.size = r.size; s.pos = { x: r.fx * s.pw, y: r.fy * s.ph }; $('sdrSize').value = String(r.size); sdrPlaceOverlay(); toast('Dikembalikan', 'Memakai ukuran & posisi bawaan.'); },
        function (m) { setBusy(b, false); toast('Gagal', m, 'err'); });
    });
  }
  $('sdrCancel').addEventListener('click', sdrReset);
  $('sdrGo').addEventListener('click', sdrPublish);
  var upd = function () { var w = String($('sdrWa2').value || '').trim(); $('sdrGoTxt').textContent = w ? 'Terbitkan & kirim WhatsApp' : 'Terbitkan (tanpa kirim WhatsApp)'; };
  $('sdrWa2').addEventListener('input', upd); upd();
  // render halaman pertama ke kanvas
  var wrapW = Math.min(760, Math.max(280, $('sdrStep2').clientWidth - 30)), scale = wrapW / s.pw;
  var vp = s.page.getViewport({ scale: scale * (window.devicePixelRatio || 1) });
  var cv = $('sdrPrev'); cv.width = vp.width; cv.height = vp.height; cv.style.width = (s.pw * scale) + 'px';
  s.vw = s.pw * scale; s.vh = s.ph * scale;
  return s.page.render({ canvasContext: cv.getContext('2d'), viewport: vp }).promise.then(function () {
    sdrBindDrag(); sdrPlaceOverlay();
    $('sdrStep2').scrollIntoView({ behavior: 'smooth', block: 'start' });
  });
}
function sdrReset() {
  var s = S.sdr; s.bytes = null; s.form = null; s.kode = ''; s.mat = null; s.stamped = null;
  $('sdrFile').value = ''; $('sdrStep2').classList.add('hidden'); $('sdrStep2').innerHTML = ''; sdrMsg('', '');
}
function sdrCollect() {
  var f = {}; Array.prototype.forEach.call(document.querySelectorAll('[data-sdr]'), function (el) { f[el.getAttribute('data-sdr')] = String(el.value || '').trim(); });
  f.NoWA = sdrHp08($('sdrWa2').value);
  return f;
}
function sdrPublish() {
  var s = S.sdr; if (s.busy) return;
  var f = sdrCollect();
  var need = [['Nama', 'Nama pasien'], ['NoRM', 'No. RM'], ['Dokter', 'Dokter'], ['TglMulai', 'Tanggal mulai'], ['TglSelesai', 'Tanggal selesai']];
  for (var i = 0; i < need.length; i++) if (!f[need[i][0]]) { toast('Data belum lengkap', need[i][1] + ' wajib diisi.', 'warn'); return; }
  if (f.NoWA && !/^08\d{8,12}$/.test(f.NoWA)) { toast('Nomor WhatsApp tidak valid', 'Contoh: 08123456789', 'warn'); return; }
  f.Kode = s.kode;
  if (s.overlap) { confirmBox('Kotak QR menutupi tulisan pada surat. Tetap terbitkan?', function () { s.overlap = false; sdrPublish(); }); return; }
  var btn = $('sdrGo'); setBusy(btn, true, 'Menempel QR…'); s.busy = true;
  var step = function (txt) { btn.innerHTML = '<span class="spin sm"></span> ' + txt; };
  var fail = function (m) { s.busy = false; setBusy(btn, false); toast('Gagal', m, 'err'); };
  sdrStampPdf().then(function (u8) {
    s.stamped = u8; step('Menyimpan…');
    call('saveSdr', [f, sdrB64(u8)], function (d) {
      if (!f.NoWA) { s.busy = false; setBusy(btn, false); sdrFinish(f, d, null); return; }
      step('Mengirim WhatsApp…');
      call('sendSdrWa', [d.id], function (w) { s.busy = false; setBusy(btn, false); sdrFinish(f, d, { ok: true, status: w.status, catatan: w.catatan }); },
        function (m) { s.busy = false; setBusy(btn, false); sdrFinish(f, d, { ok: false, catatan: m }); });
    }, fail);
  }).catch(function (e) { fail(e.message || String(e)); });
}
function sdrFinish(f, d, wa) {
  var s = S.sdr, blob = new Blob([s.stamped], { type: 'application/pdf' }), url = URL.createObjectURL(blob);
  var nm = 'Surat Sakit - ' + f.Nama + '.pdf';
  var waHtml = !wa ? '<span class="badge b-blue">Tanpa kirim WhatsApp</span>'
    : wa.ok ? '<span class="badge b-green">' + ic('check', 12) + ' WhatsApp: ' + esc(wa.status) + '</span>' + (wa.catatan && /tautan/.test(wa.status) ? '<div class="small muted mt-1">' + esc(wa.catatan) + '</div>' : '')
      : '<span class="badge b-red">WhatsApp gagal</span><div class="small mt-1" style="color:var(--danger)">' + esc(wa.catatan) + '</div><div class="small muted">Surat sudah tersimpan. Coba lagi lewat tombol Kirim ulang di daftar di bawah.</div>';
  $('sdrDone').innerHTML = '<div class="alert ok mb-2">' + ic('check') + '<div><b>Surat atas nama ' + esc(f.Nama) + ' berhasil diterbitkan.</b><br>Kode verifikasi ' + esc(sdrCodeFmt(d.kode)) + '</div></div>' + waHtml +
    '<div class="row-flex mt-3"><a class="btn" href="' + url + '" download="' + esc(nm) + '">' + ic('download', 16) + ' Unduh PDF</a><a class="btn" href="' + esc(d.url) + '" target="_blank" rel="noopener">' + ic('eye', 16) + ' Buka halaman verifikasi</a>' +
    '<button class="btn primary" type="button" id="sdrNext">' + ic('plus', 16) + ' Impor surat berikutnya</button></div>';
  $('sdrDone').classList.remove('hidden'); $('sdrStep2').classList.add('hidden');
  $('sdrNext').addEventListener('click', function () { $('sdrDone').classList.add('hidden'); sdrReset(); $('sdrWa').value = ''; $('sdrWa').focus(); window.scrollTo(0, 0); });
  toast('Berhasil', 'Surat tersimpan' + (wa && wa.ok ? ' dan dikirim.' : '.'), wa && !wa.ok ? 'warn' : undefined);
  sdrLoadList();
}

function sdrLoadList() {
  call('getSdrList', [], function (rows) { S.sdr.list = rows || []; sdrRenderList(); }, function (m) { var el = $('sdrList'); if (el) el.innerHTML = '<div class="alert err">' + esc(m) + '</div>'; });
}
function sdrRenderList() {
  var rows = S.sdr.list, el = $('sdrList'); if (!el) return;
  if (!rows.length) { el.innerHTML = '<div class="small muted">Belum ada surat yang diterbitkan dari menu ini.</div>'; return; }
  var wab = function (r) {
    var st = String(r.StatusWA || '');
    var cls = st.indexOf('Terkirim') === 0 ? 'b-green' : st === 'Gagal' ? 'b-red' : st === 'Antri' ? 'b-gold' : 'b-blue';
    return '<span class="badge ' + cls + '" title="' + esc(r.CatatanWA || '') + '">' + esc(st || '-') + '</span>';
  };
  el.innerHTML = '<div class="tbl-wrap"><table><thead><tr><th>Waktu</th><th>Pasien</th><th>Istirahat</th><th>Dokter</th><th>WhatsApp</th><th>Status</th><th></th></tr></thead><tbody>' +
    rows.map(function (r) {
      var tarik = String(r.Status) === 'DITARIK';
      return '<tr><td class="small">' + esc(fmtTime(r.Timestamp)) + '<div class="tiny muted">' + esc(r.DibuatOleh) + '</div></td>' +
        '<td><b>' + esc(r.Nama) + '</b><div class="tiny muted">RM ' + esc(r.NoRM) + '</div></td>' +
        '<td class="small">' + esc(r.LamaHari) + ' hari<div class="tiny muted">' + esc(r.TglMulai) + ' – ' + esc(r.TglSelesai) + '</div></td>' +
        '<td class="small">' + esc(r.Dokter) + '</td><td>' + wab(r) + (r.NoWA ? '<div class="tiny muted">' + esc(r.NoWA) + '</div>' : '') + '</td>' +
        '<td><span class="badge ' + (tarik ? 'b-red' : 'b-green') + '">' + (tarik ? 'DITARIK' : 'SAH') + '</span></td>' +
        '<td style="white-space:nowrap"><button class="btn sm icon" title="Lihat PDF" onclick="sdrView(\'' + esc(r.ID) + '\')">' + ic('eye', 14) + '</button> ' +
        (r.NoWA && !tarik ? '<button class="btn sm" onclick="sdrResend(\'' + esc(r.ID) + '\',this)">Kirim ulang</button> ' : '') +
        (isAdmin() ? (tarik ? '<button class="btn sm" onclick="sdrTarik(\'' + esc(r.ID) + '\',true)">Aktifkan</button>' : '<button class="btn sm danger" onclick="sdrTarik(\'' + esc(r.ID) + '\',false)">Tarik</button>') : '') + '</td></tr>';
    }).join('') + '</tbody></table></div>';
}
function sdrView(id) { toast('Memuat PDF…', ''); call('getSdrPdf', [id], function (d) { showPdf(d); }); }
function sdrResend(id, btn) {
  confirmBox('Kirim ulang surat ini ke WhatsApp pasien?', function () {
    setBusy(btn, true, 'Mengirim…');
    call('sendSdrWa', [id], function (w) { setBusy(btn, false); toast('WhatsApp', w.status, 'ok'); sdrLoadList(); },
      function (m) { setBusy(btn, false); toast('WhatsApp gagal', m, 'err'); sdrLoadList(); });
  });
}
function sdrTarik(id, kembali) {
  if (kembali) { call('tarikSdr', [id, '', true], function () { toast('Berhasil', 'Surat diaktifkan kembali.'); sdrLoadList(); }); return; }
  var a = window.prompt('Alasan menarik surat ini (akan tampil di halaman verifikasi):');
  if (a === null) return;
  call('tarikSdr', [id, a, false], function () { toast('Berhasil', 'Surat ditarik.'); sdrLoadList(); });
}

/* ----- pengaturan (admin) ----- */
function sdrLoadCfg() {
  call('getSdrConfig', [], function (c) {
    S.sdr.cfg = c;
    $('sdrCfg').innerHTML =
      '<div class="grid cols-2"><div class="field"><label>Token Fonnte</label><input class="input" id="sdrTok" type="password" autocomplete="off" placeholder="' + esc(c.tokenMask || 'Tempel token dari fonnte.com → Device') + '"><div class="tiny muted mt-1">Disimpan aman di server, tidak dikirim kembali ke halaman ini.</div></div>' +
      '<div class="field"><label>Pengiriman WhatsApp</label><label class="check" style="padding-top:8px"><input type="checkbox" id="sdrAktif"' + (c.aktif ? ' checked' : '') + '> Aktif</label></div></div>' +
      '<div class="field mt-2"><label>Isi pesan <span class="muted" style="font-weight:400">— variabel: {nama} {hari} {mulai} {selesai} {dokter} {unduh} {link} {nosurat}</span></label><textarea class="input" id="sdrTpl" rows="5">' + esc(c.template) + '</textarea></div>' +
      '<div class="field mt-2"><label>Alamat dasar QR <span class="muted" style="font-weight:400">(kosong = alamat aplikasi)</span></label><input class="input" id="sdrBase" value="' + esc(c.verifBase) + '" placeholder="mis. https://ambulatory-rsism.blogspot.com"><div class="tiny muted mt-1">Sedang dipakai: ' + esc(c.verifBaseAktif) + '. Alamat blog baru berfungsi setelah tema Blogger meneruskan <code>?v=</code> (lihat panduan).</div></div>' +
      '<div class="row-flex mt-3"><button class="btn primary" type="button" id="sdrCfgSave">Simpan</button><button class="btn" type="button" id="sdrCfgDev">Cek perangkat Fonnte</button><input class="input" id="sdrTestNo" placeholder="08… (nomor uji)" style="max-width:170px"><button class="btn" type="button" id="sdrCfgTest">Kirim pesan uji</button></div><div id="sdrCfgInfo" class="small mt-2"></div>';
    $('sdrCfgSave').addEventListener('click', function () {
      var b = this; setBusy(b, true, 'Menyimpan…');
      call('saveSdrConfig', [{ token: $('sdrTok').value, aktif: $('sdrAktif').checked, template: $('sdrTpl').value, verifBase: $('sdrBase').value }], function (d) { setBusy(b, false); toast('Tersimpan', 'Pengaturan diperbarui.'); sdrLoadCfg(); },
        function (m) { setBusy(b, false); toast('Gagal menyimpan', m, 'err'); });
    });
    $('sdrCfgDev').addEventListener('click', function () {
      var b = this; setBusy(b, true, 'Memeriksa…');
      call('testSdrWa', [''], function (d) { setBusy(b, false); $('sdrCfgInfo').innerHTML = '<span style="color:var(--primary)">' + esc(d.info) + '</span>'; }, function (m) { setBusy(b, false); $('sdrCfgInfo').innerHTML = '<span style="color:var(--danger)">' + esc(m) + '</span>'; });
    });
    $('sdrCfgTest').addEventListener('click', function () {
      var b = this; setBusy(b, true, 'Mengirim…');
      call('testSdrWa', [$('sdrTestNo').value], function (d) { setBusy(b, false); $('sdrCfgInfo').innerHTML = '<span style="color:var(--primary)">' + esc(d.info) + '</span>'; }, function (m) { setBusy(b, false); $('sdrCfgInfo').innerHTML = '<span style="color:var(--danger)">' + esc(m) + '</span>'; });
    });
  });
}


window.__mods.forms = true;
