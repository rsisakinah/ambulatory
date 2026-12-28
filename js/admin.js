/* AMBULATORY DEPT (v3) — MODUL 3/3: RIWAYAT, STATISTIK, DOKTER, TEMPLATE */

/* ---------- Riwayat & pencarian ---------- */
var searchTimer, searchSeq = 0;

function render_riwayat() {
  var q = S.presetQuery || '', j = S.presetFilter || '';
  S.presetQuery = ''; S.presetFilter = '';
  if (!S.rendered.riwayat) {
    $('section-riwayat').innerHTML =
      '<div class="card"><div class="row-flex between mb-3"><h5>' + ic('clock', 18) + ' Riwayat &amp; arsip dokumen</h5></div>' +
      '<div class="row-flex mb-3"><select class="input" id="rwJenis" style="width:190px"><option value="Semua">Semua jenis</option><option>USG Kandungan</option><option>Panoramic</option><option>Jadwal Rehab</option><option>Ijin Cuti Dokter</option><option>Ijin Perubahan Jadwal</option></select>' +
      '<input class="input grow" id="rwQuery" placeholder="Cari nama pasien atau No. RM…" style="min-width:200px" autocomplete="off">' +
      '<button class="btn" type="button" id="rwRefresh">' + ic('refresh', 14) + ' Muat ulang</button></div>' +
      '<div id="rwResult"></div></div>';
    $('rwJenis').addEventListener('change', function () { doSearch(); });
    $('rwQuery').addEventListener('input', function () { clearTimeout(searchTimer); searchTimer = setTimeout(doSearch, 300); });
    $('rwRefresh').addEventListener('click', function () { doSearch(); });
    S.rendered.riwayat = true;
  }
  if (q || j) { $('rwQuery').value = q; $('rwJenis').value = j || 'Semua'; }
  doSearch();
}
function doSearch() {
  var seq = ++searchSeq;
  $('rwResult').innerHTML = '<div class="empty"><span class="spin sm"></span> Memuat…</div>';
  call('searchDocuments', [$('rwQuery').value, $('rwJenis').value, 150], function (data) {
    if (seq !== searchSeq) return;
    $('rwResult').innerHTML = docsTable(data.rows, true) +
      '<div class="small muted mt-2">Menampilkan ' + data.rows.length + ' dari ' + data.total + ' dokumen' + (data.total > data.rows.length ? ' (persempit dengan pencarian)' : '') + '.</div>';
  }, function (msg) { if (seq === searchSeq) $('rwResult').innerHTML = '<div class="alert err">' + esc(msg) + '</div>'; });
}

/* ---------- Edit & Hapus Dokumen (dari Riwayat) ----------
   Semua peran yang login boleh mengedit; hanya admin yang boleh menghapus
   (tombol Hapus disembunyikan untuk petugas di docsTable — lihat JS_Core). */
S.editJenis = null; S.editId = null; S.editProgram = [];

function openEditDoc(jenis, id) {
  S.editJenis = jenis; S.editId = id;
  $('editDocTitle').textContent = 'Edit — ' + jenis;
  $('editDocBody').innerHTML = '<div class="empty"><span class="spin sm"></span> Memuat data dokumen…</div>';
  openModal('editDocModal');
  call('getDocumentForEdit', [jenis, id], function (r) { renderEditDocForm(jenis, r); },
    function (msg) { $('editDocBody').innerHTML = '<div class="alert err">' + esc(msg) + '</div>'; });
}
function renderEditDocForm(jenis, r) {
  if (LETTER_BY_JENIS[jenis]) { renderEditLetter(jenis, r); return; }
  var isRehab = jenis === 'Jadwal Rehab';
  var html = '<form id="form-editdoc" autocomplete="off" onsubmit="return false;">';
  if (!isRehab) {
    html += '<div class="grid cols-4">' +
      '<div class="field"><label>No. Rekam Medis</label><input class="input" name="NoRM" value="' + esc(r.NoRM) + '" required></div>' +
      '<div class="field"><label>Tanggal periksa</label><input class="input" type="date" name="TanggalPeriksa" value="' + dmyToISO(r.TanggalPeriksa) + '" required></div>' +
      '<div class="field span-2"><label>Nama lengkap pasien</label><input class="input" name="Nama" value="' + esc(r.Nama) + '" required></div></div>' +
      '<div class="grid cols-4 mt-2"><div class="field"><label>Umur (tahun)</label><input class="input" type="number" name="Umur" value="' + esc(r.Umur) + '" required></div>' +
      '<div class="field span-3"><label>Alamat</label><input class="input" name="Alamat" value="' + esc(r.Alamat || '') + '"></div></div>' +
      '<div class="fs">' + ic('clipboard') + ' Hasil Bacaan</div>' +
      '<textarea class="input" name="HasilBacaan" rows="7" required>' + esc(r.HasilBacaan) + '</textarea>' +
      '<div class="fs">' + ic('shield') + ' Dokter</div>' +
      '<select class="input" name="NamaDokter" required data-modul="' + esc(jenis) + '" onchange="onDoctorChange(this)">' + doctorOptions(jenis) + '</select><div class="doc-hint mt-1"></div>';
  } else {
    S.editProgram = (r.Program || []).map(function (p) { return dmyToISO(p.tgl); });
    if (!S.editProgram.length) S.editProgram = [''];
    html += '<div class="grid cols-3">' +
      '<div class="field"><label>No. Rekam Medis</label><input class="input" name="NoRM" value="' + esc(r.NoRM) + '" required></div>' +
      '<div class="field span-2"><label>Nama pasien</label><input class="input" name="NamaPasien" value="' + esc(r.NamaPasien) + '" required></div>' +
      '<div class="field"><label>Tanggal lahir</label><input class="input" type="date" name="TanggalLahir" value="' + dmyToISO(r.TanggalLahir) + '" required></div>' +
      '<div class="field"><label>Jenis kelamin</label><select class="input" name="JenisKelamin" required>' +
      '<option' + (r.JenisKelamin === 'LAKI-LAKI' ? ' selected' : '') + '>LAKI-LAKI</option>' +
      '<option' + (r.JenisKelamin === 'PEREMPUAN' ? ' selected' : '') + '>PEREMPUAN</option></select></div>' +
      '<div class="field"><label>Tanggal datang</label><input class="input" type="date" name="TanggalDatang" value="' + dmyToISO(r.TanggalDatang) + '" required></div></div>' +
      '<div class="grid cols-3 mt-2">' +
      '<div class="field"><label>Diagnosa</label><input class="input" name="Diagnosa" value="' + esc(r.Diagnosa) + '" required></div>' +
      '<div class="field"><label>Permintaan terapi</label><input class="input" name="PermintaanTerapi" value="' + esc(r.PermintaanTerapi) + '" required></div>' +
      '<div class="field"><label>Dokter perujuk</label><input class="input" name="DokterPerujuk" value="' + esc(r.DokterPerujuk || '') + '"></div></div>' +
      '<div class="fs">' + ic('table') + ' Jadwal sesi terapi</div><div id="editRehabRows"></div>' +
      '<button type="button" class="btn sm mt-1" onclick="addEditSession()">' + ic('plus', 14) + ' Tambah sesi</button>' +
      '<div class="fs">' + ic('shield') + ' Dokter</div>' +
      '<select class="input" name="NamaDokter" required data-modul="Jadwal Rehab" onchange="onDoctorChange(this)">' + doctorOptions('Jadwal Rehab') + '</select><div class="doc-hint mt-1"></div>';
  }
  html += '</form>';
  $('editDocBody').innerHTML = html;
  var f = $('form-editdoc');
  if (f.elements['NamaDokter']) f.elements['NamaDokter'].value = r.NamaDokter;
  if (isRehab) renderEditRehabRows();
  onDoctorChange(f.elements['NamaDokter']);
}
function renderEditRehabRows() {
  $('editRehabRows').innerHTML = S.editProgram.map(function (tgl, i) {
    return '<div class="sess"><span class="no">' + (i + 1) + '.</span><input class="input" type="date" value="' + esc(tgl) + '" onchange="S.editProgram[' + i + ']=this.value">' +
      (S.editProgram.length > 1 ? '<button type="button" class="btn sm icon" onclick="removeEditSession(' + i + ')">' + ic('x', 14) + '</button>' : '') + '</div>';
  }).join('');
}
function addEditSession() { if (S.editProgram.length >= 16) { toast('Maksimal 16 sesi', '', 'warn'); return; } S.editProgram.push(''); renderEditRehabRows(); }
function removeEditSession(i) { S.editProgram.splice(i, 1); renderEditRehabRows(); }

function saveEditDoc() {
  var f = $('form-editdoc');
  if (!f || !f.reportValidity()) return;
  var d = formData(f);
  d.ID = S.editId;
  var btn = $('editDocSave'); setBusy(btn, true, 'Menyimpan…');
  var fn;
  if (LETTER_BY_JENIS[S.editJenis]) {
    convertLetterDates(d); fn = LETTER[LETTER_BY_JENIS[S.editJenis]].fn;
    if (S.editJenis === 'Ijin Cuti Dokter') { var rc = rgCollect('edit'); if (rc.error) { setBusy(btn, false); toast('Tanggal cuti belum lengkap', rc.error, 'err'); return; } d.Rentang = rc.list; }
    if (S.editJenis === 'Ijin Perubahan Jadwal') { var jc = jdCollect('edit'); if (jc.error) { setBusy(btn, false); toast('Jadwal belum lengkap', jc.error, 'err'); return; } d.Jadwal = jc.list; }
  } else if (S.editJenis === 'Jadwal Rehab') {
    d.TanggalLahir = isoToDMY(d.TanggalLahir); d.TanggalDatang = isoToDMY(d.TanggalDatang);
    d.Program = S.editProgram.filter(function (t) { return t; }).map(function (t, i) { return { no: i + 1, tgl: isoToDMY(t) }; });
    if (!d.Program.length) { setBusy(btn, false); toast('Jadwal kosong', 'Isi minimal satu tanggal sesi terapi.', 'warn'); return; }
    fn = 'generateRehabPdf';
  } else {
    d.TanggalPeriksa = isoToDMY(d.TanggalPeriksa);
    fn = (S.editJenis === 'USG Kandungan') ? 'generateUsgPdf' : 'generatePanoramicPdf';
  }
  call(fn, [d], function (data) {
    setBusy(btn, false); closeModal('editDocModal');
    toast('Berhasil', 'Dokumen diperbarui.');
    showPdf(data.pdf, data.warnings);
    if (S.section === 'riwayat') doSearch(); else refreshDash();
  }, function (msg) { setBusy(btn, false); toast('Gagal menyimpan perubahan', msg, 'err'); });
}
function confirmDeleteDoc(jenis, id, nama) {
  confirmBox('Hapus dokumen "' + nama + '" dari riwayat? PDF yang tersimpan di Drive ikut terhapus dan tindakan ini tidak bisa dibatalkan.', function () {
    call('deleteDocument', [jenis, id], function () {
      toast('Dokumen dihapus');
      if (S.section === 'riwayat') doSearch(); else refreshDash();
      refreshDash();
    }, function (msg) { toast('Gagal menghapus', msg, 'err'); });
  });
}

/* ---------- Statistik ---------- */
function render_statistik() {
  if (!S.rendered.statistik) {
    var now = new Date(), ym = now.getFullYear() + '-' + pad2(now.getMonth() + 1);
    $('section-statistik').innerHTML =
      '<div class="card"><div class="row-flex between mb-3"><h5>' + ic('pie', 18) + ' Rekap &amp; statistik dokumen</h5>' +
      '<div class="row-flex"><input class="input" type="month" id="stBulan" value="' + ym + '" style="width:170px"><button class="btn" type="button" id="stAll">Semua waktu</button></div></div>' +
      '<div id="stResult"></div></div>';
    $('stBulan').addEventListener('change', loadRekap);
    $('stAll').addEventListener('click', function () { $('stBulan').value = ''; loadRekap(); });
    S.rendered.statistik = true;
  }
  loadRekap();
}
function loadRekap() {
  $('stResult').innerHTML = '<div class="empty"><span class="spin sm"></span> Memuat…</div>';
  call('getRekapStatistik', [$('stBulan').value], function (d) {
    var max = d.perDokter.length ? d.perDokter[0].jumlah : 1;
    $('stResult').innerHTML =
      '<div class="grid cols-2"><div class="row-flex" style="align-items:center;justify-content:center"><div>' + donut(d.values, 'dokumen') + '</div><div class="grow" style="min-width:200px">' + legendHtml(d.labels, d.values) + '</div></div>' +
      '<div><h6 class="mb-2">Dokumen per dokter</h6>' + (d.perDokter.length ? d.perDokter.map(function (p) {
        return '<div class="mb-2"><div class="row-flex between small"><span>' + esc(p.nama) + '</span><b>' + p.jumlah + '</b></div><div class="bar"><i style="width:' + Math.round(p.jumlah * 100 / max) + '%"></i></div></div>';
      }).join('') : '<div class="empty">Belum ada data pada periode ini.</div>') + '</div></div>';
  }, function (msg) { $('stResult').innerHTML = '<div class="alert err">' + esc(msg) + '</div>'; });
}

/* ---------- Dokter & tanda tangan ---------- */
S.ttd = null;

function render_dokter() {
  if (!S.rendered.dokter) {
    $('section-dokter').innerHTML =
      '<div class="grid cols-2-3">' +
      '<div class="card"><h5 class="mb-2" id="dkTitle">' + ic('users', 18) + ' Tambah dokter</h5>' +
      '<form id="form-dokter" autocomplete="off" onsubmit="return false;"><input type="hidden" name="ID">' +
      '<div class="grid"><div class="field"><label>Nama dokter (persis seperti di dokumen)</label><input class="input" name="NamaDokter" required placeholder="dr. Nila K, Sp.OG"></div>' +
      '<div class="field"><label>SIP</label><input class="input" name="SIP" placeholder="446/xxx/SIP-D/2025"></div>' +
      '<div class="field"><label>Spesialisasi</label><input class="input" name="Spesialisasi" placeholder="Obstetri &amp; Ginekologi"></div>' +
      '<div class="field"><label>Alamat (untuk surat ijin)</label><input class="input" name="Alamat" placeholder="mis. Jln. Jawa, Kranggan, Kota Mojokerto"></div>' +
      '<div class="field"><label>Muncul di modul (centang satu atau lebih)</label>' + MODUL.map(function (m, i) {
        return '<label class="check"><input type="checkbox" class="dk-mod" value="' + m + '"> ' + m + '</label>';
      }).join('') + '<div class="tiny muted">Dokter hanya tampil di dropdown modul yang dicentang. Tanpa centang = hanya untuk Surat Dokter (cuti / perubahan jadwal).</div></div>' +
      '<div class="field"><label>Tanda tangan (PNG transparan disarankan)</label><div class="sig-slot" id="sigSlot">' + ic('upload', 18) + ' Belum ada gambar dipilih</div>' +
      '<input class="input" type="file" id="ttdFile" accept="image/png,image/jpeg" style="padding-top:8px"><div class="tiny muted" id="ttdNote">Kosongkan bila tidak mengganti tanda tangan.</div></div></div>' +
      '<div class="row-flex mt-3"><button type="button" class="btn hidden" id="dkCancel">Batal edit</button><button type="button" class="btn primary grow" id="dkSave">' + ic('check', 16) + ' Simpan dokter</button></div></form></div>' +
      '<div class="card"><h5 class="mb-2">Daftar dokter</h5><div id="dkList"></div></div></div>';
    $('ttdFile').addEventListener('change', onTtdFile);
    $('dkSave').addEventListener('click', saveDoctorForm);
    $('dkCancel').addEventListener('click', resetDoctorForm);
    S.rendered.dokter = true;
  }
  renderDoctorList();
}
function onTtdFile() {
  var file = this.files[0];
  if (!file) { S.ttd = null; return; }
  var reader = new FileReader();
  reader.onload = function () {
    var img = new Image();
    img.onload = function () {
      var max = 600, sc = Math.min(1, max / img.width), cv = document.createElement('canvas');
      cv.width = Math.round(img.width * sc); cv.height = Math.round(img.height * sc);
      cv.getContext('2d').drawImage(img, 0, 0, cv.width, cv.height);
      S.ttd = cv.toDataURL('image/png');
      $('sigSlot').className = 'sig-slot filled';
      $('sigSlot').innerHTML = '<img src="' + S.ttd + '" alt="TTD"> <span class="small">' + esc(file.name) + '</span>';
    };
    img.onerror = function () { toast('Gambar tidak dapat dibaca', 'Gunakan file PNG atau JPG.', 'err'); };
    img.src = reader.result;
  };
  reader.readAsDataURL(file);
}
function renderDoctorList() {
  var l = S.doctors;
  $('dkList').innerHTML = !l.length ? '<div class="empty">Belum ada dokter terdaftar.</div>' :
    '<div class="tbl-wrap"><table><thead><tr><th>Dokter</th><th>Modul</th><th>TTD</th><th></th></tr></thead><tbody>' + l.map(function (d) {
      var mods = String(d.Modul || '').split(';').filter(Boolean);
      return '<tr><td><b>' + esc(d.NamaDokter) + '</b><div class="tiny muted">' + esc(d.Spesialisasi || '') + (d.SIP ? ' · SIP ' + esc(d.SIP) : '') + '</div></td>' +
        '<td>' + (mods.length ? mods.map(function (m) { return '<span class="badge ' + MODUL_BADGE[m] + '" style="margin:0 4px 4px 0">' + esc(m) + '</span>'; }).join('') : '<span class="badge b-blue">Surat dokter saja</span>') + '</td>' +
        '<td>' + (d.HasTtd ? '<span class="badge b-green">Ada</span>' : '<span class="badge b-gold">Belum</span>') + '</td>' +
        '<td style="text-align:right;white-space:nowrap"><button class="btn sm icon" type="button" title="Edit" onclick="editDoctor(\'' + esc(d.ID) + '\')">' + ic('edit', 14) + '</button> ' +
        '<button class="btn sm icon danger" type="button" title="Hapus" onclick="removeDoctor(\'' + esc(d.ID) + '\')">' + ic('trash', 14) + '</button></td></tr>';
    }).join('') + '</tbody></table></div>';
}
function resetDoctorForm() {
  var f = $('form-dokter'); f.reset(); f.elements['ID'].value = ''; S.ttd = null;
  var boxes = document.querySelectorAll('.dk-mod'); for (var i = 0; i < boxes.length; i++) boxes[i].checked = false;
  $('sigSlot').className = 'sig-slot'; $('sigSlot').innerHTML = ic('upload', 18) + ' Belum ada gambar dipilih';
  $('dkTitle').innerHTML = ic('users', 18) + ' Tambah dokter'; $('dkCancel').classList.add('hidden');
}
function editDoctor(id) {
  var d = S.doctors.filter(function (x) { return x.ID === id; })[0]; if (!d) return;
  var f = $('form-dokter'); resetDoctorForm();
  f.elements['ID'].value = d.ID; f.elements['NamaDokter'].value = d.NamaDokter; f.elements['SIP'].value = d.SIP || ''; f.elements['Spesialisasi'].value = d.Spesialisasi || ''; f.elements['Alamat'].value = d.Alamat || '';
  var mods = String(d.Modul || '').split(';'), boxes = document.querySelectorAll('.dk-mod');
  for (var i = 0; i < boxes.length; i++) boxes[i].checked = mods.indexOf(boxes[i].value) >= 0;
  $('dkTitle').innerHTML = ic('edit', 18) + ' Edit dokter'; $('dkCancel').classList.remove('hidden');
  if (d.HasTtd) $('sigSlot').innerHTML = ic('check', 18) + ' Tanda tangan sudah tersimpan (unggah baru untuk mengganti)';
  window.scrollTo(0, 0);
}
function saveDoctorForm() {
  var f = $('form-dokter'), d = formData(f);
  if (!d.NamaDokter) { toast('Nama dokter wajib diisi', '', 'warn'); return; }
  var mods = []; var boxes = document.querySelectorAll('.dk-mod');
  for (var i = 0; i < boxes.length; i++) if (boxes[i].checked) mods.push(boxes[i].value);
  d.Modul = mods.join(';');
  if (!d.ID) delete d.ID;
  var btn = $('dkSave'); setBusy(btn, true, 'Menyimpan…');
  call('saveDoctor', [d, S.ttd], function (list) {
    setBusy(btn, false); S.doctors = list || []; toast('Tersimpan', 'Data dokter diperbarui.');
    resetDoctorForm(); renderDoctorList(); refreshDoctorSelects();
  }, function (msg) { setBusy(btn, false); toast('Gagal menyimpan', msg, 'err'); });
}
function removeDoctor(id) {
  var d = S.doctors.filter(function (x) { return x.ID === id; })[0]; if (!d) return;
  confirmBox('Hapus dokter "' + d.NamaDokter + '"? Dokumen lama tidak terpengaruh.', function () {
    call('deleteDoctor', [id], function (list) { S.doctors = list || []; toast('Dokter dihapus'); renderDoctorList(); refreshDoctorSelects(); });
  });
}

/* ---------- Template dokumen ---------- */
var TPL = [
  { k: 'Usg', t: 'Hasil Bacaan USG Kandungan', ic: 'user', ph: '{{TANGGAL_PERIKSA}} {{NAMA}} {{ALAMAT}} {{UMUR}} {{NO_RM}} {{HASIL_BACAAN}} {{TTD_DOKTER}}' },
  { k: 'Panoramic', t: 'Hasil Bacaan Panoramic', ic: 'smile', ph: '{{TANGGAL_PERIKSA}} {{NAMA}} {{ALAMAT}} {{UMUR}} {{NO_RM}} {{HASIL_BACAAN}} {{TTD_DOKTER}}' },
  { k: 'Rehab', t: 'Jadwal Kunjungan Terapi', ic: 'clipboard', ph: '{{NAMA_PASIEN}} {{NO_RM}} {{TANGGAL_LAHIR}} {{JENIS_KELAMIN}} {{TANGGAL_DATANG}} {{DIAGNOSA}} {{PERMINTAAN_TERAPI}} {{DOKTER_PERUJUK}} {{TTD_DOKTER}} + baris tabel: {{NO}} {{PROGRAM}} {{TGL_SESI}}' },
  { k: 'Cuti', t: 'Surat Ijin Cuti Dokter', ic: 'briefcase', ph: '{{NAMA_DOKTER}} {{SPESIALIS}} {{SIP}} {{ALAMAT}} {{ALASAN}} {{HARI}} {{TANGGAL}} {{DOKTER_PENGGANTI}} {{TEMBUSAN}} {{TANGGAL_SURAT}} {{TTD_DOKTER}}' },
  { k: 'JadwalPraktek', t: 'Surat Ijin Perubahan Jadwal', ic: 'repeat', ph: '{{NAMA_DOKTER}} {{SPESIALIS}} {{SIP}} {{ALAMAT}} {{JENIS_JADWAL}} {{TABEL_JADWAL}} {{TEMBUSAN}} {{TANGGAL_SURAT}} {{TTD_DOKTER}}' },
  { k: 'Undangan', t: 'Undangan Rapat', ic: 'calendar', ph: '{{NOMOR}} {{ACARA}} {{HARI_TANGGAL}} {{JAM}} {{TEMPAT}} {{TANGGAL_SURAT}} {{KEPADA}} {{TANDA_TANGAN}}' },
  { k: 'AbsensiRapat', t: 'Absensi Rapat', ic: 'calendar', ph: '{{TEMA}} {{TANGGAL}} {{JAM}} {{TEMPAT}} {{NOTULENSI}} {{TABEL_ABSENSI}}' }
];
function tplStatusHtml(k) {
  var t = S.templates[k];
  return (t && t.active) ? '<span class="badge b-green">' + ic('check', 12) + ' Aktif</span> <span class="small muted">' + esc(t.name) + '</span>' : '<span class="badge b-gold">Belum diatur</span>';
}
function render_template() {
  if (!S.rendered.template) {
    $('section-template').innerHTML =
      '<div class="card mb-3"><h5 class="mb-2">' + ic('file', 18) + ' Template dokumen resmi</h5>' +
      '<p class="muted">Unggah file Word (.docx) template RS yang sudah berisi placeholder seperti <code>{{NAMA}}</code>. Sistem menyalin template ini setiap kali membuat dokumen, sehingga tampilan PDF sama dengan template. ' +
      'Mengunggah ulang menggantikan template lama tanpa perlu mengubah kode.</p>' +
      '<div class="alert warn">' + ic('alert') + '<div><b>Tips:</b> jika nama dokter di bawah tanda tangan tidak ada di gambar TTD, tambahkan <code>{{NAMA_DOKTER}}</code> di bawah <code>{{TTD_DOKTER}}</code> pada template.</div></div></div>' +
      '<div class="grid cols-3">' + TPL.map(function (x) {
        return '<div class="card"><div class="row-flex mb-2"><span class="brand-badge">' + ic(x.ic, 18) + '</span><h6>' + x.t + '</h6></div>' +
          '<div class="mb-2" id="ts-' + x.k + '"></div>' +
          '<div class="field"><label>Unggah .docx</label><input class="input" type="file" id="tf-' + x.k + '" accept=".docx" style="padding-top:8px"></div>' +
          '<button class="btn primary mt-2" style="width:100%" type="button" onclick="uploadTpl(\'' + x.k + '\', this)">' + ic('upload', 16) + ' Unggah &amp; konversi</button>' +
          '<details class="mt-3"><summary class="small" style="cursor:pointer">Atau tempel link Google Docs</summary>' +
          '<div class="small muted mt-2">Drive → klik kanan .docx → Buka dengan Google Dokumen → File → Simpan sebagai Google Dokumen → salin link.</div>' +
          '<div class="row-flex mt-2" style="flex-wrap:nowrap"><input class="input" id="tl-' + x.k + '" placeholder="https://docs.google.com/document/d/…"><button class="btn" type="button" onclick="linkTpl(\'' + x.k + '\')">Simpan</button></div></details>' +
          '<button class="btn sm mt-3" type="button" onclick="checkTpl(\'' + x.k + '\')">Periksa placeholder</button>' +
          '<div id="tc-' + x.k + '" class="mt-2"></div>' +
          '<div class="tiny muted mt-2">Placeholder: ' + esc(x.ph) + '</div></div>';
      }).join('') + '</div>';
    S.rendered.template = true;
  }
  TPL.forEach(function (x) { $('ts-' + x.k).innerHTML = tplStatusHtml(x.k); });
}
function showCheck(k, c) {
  var h = '';
  if (c.missing.length) h += '<div class="alert err mb-2">' + ic('alert') + '<div><b>Placeholder wajib belum ada:</b><br>' + c.missing.map(function (p) { return '<code>{{' + p + '}}</code>'; }).join(' ') + '</div></div>';
  else h += '<div class="alert ok mb-2">' + ic('check') + '<div>Semua placeholder wajib ditemukan (' + c.found.length + ').</div></div>';
  if (c.optionalMissing.length) h += '<div class="tiny muted">Opsional belum ada: ' + c.optionalMissing.map(function (p) { return '<code>{{' + p + '}}</code>'; }).join(' ') + '</div>';
  $('tc-' + k).innerHTML = h;
}
function tplDone(k, data, name, msg) {
  S.templates[k] = { active: true, name: name, docId: data.docId };
  $('ts-' + k).innerHTML = tplStatusHtml(k); showCheck(k, data.check); toast('Template tersimpan', msg || name);
}
function uploadTpl(k, btn) {
  var inp = $('tf-' + k), file = inp.files[0];
  if (!file) { toast('Pilih file .docx dulu', '', 'warn'); return; }
  if (!/\.docx$/i.test(file.name)) { toast('Format harus .docx', '', 'warn'); return; }
  setBusy(btn, true, 'Mengonversi…');
  var r = new FileReader();
  r.onload = function () {
    call('uploadTemplate', [k, r.result, file.name], function (d) { setBusy(btn, false); inp.value = ''; tplDone(k, d, file.name); },
      function (m) { setBusy(btn, false); toast('Gagal', m, 'err'); });
  };
  r.readAsDataURL(file);
}
function linkTpl(k) {
  var v = $('tl-' + k).value.trim();
  if (!v) { toast('Tempel link Google Docs dulu', '', 'warn'); return; }
  call('setTemplateFromDoc', [k, v], function (d, res) { tplDone(k, d, (res && res.message) || 'Google Docs', res && res.message); $('tl-' + k).value = ''; });
}
function checkTpl(k) {
  call('checkTemplate', [k], function (c) { showCheck(k, c); });
}

/* ---------- Kelola Pengguna (khusus admin) ---------- */
var ROLE_LABEL = { admin: 'Admin', petugas: 'Petugas' };
S.users = [];

function render_pengguna() {
  if (!isAdmin()) { go('portal'); return; }
  if (!S.rendered.pengguna) {
    $('section-pengguna').innerHTML =
      '<div class="grid cols-2-3">' +
      '<div class="card"><h5 class="mb-2" id="pgTitle">' + ic('shield', 18) + ' Tambah pengguna</h5>' +
      '<form id="form-pengguna" autocomplete="off" onsubmit="return false;"><input type="hidden" name="ID">' +
      '<div class="grid"><div class="field"><label>Username (untuk login)</label><input class="input" name="Username" required placeholder="mis. suster1" pattern="[a-z0-9._-]{3,30}" title="huruf kecil, angka, titik, strip, garis bawah"></div>' +
      '<div class="field"><label>Nama lengkap</label><input class="input" name="Nama" required placeholder="mis. Ani Suryani"></div>' +
      '<div class="field"><label>Peran</label><select class="input" name="Role" required><option value="petugas">Petugas — hanya buat &amp; lihat dokumen</option><option value="admin">Admin — akses penuh termasuk pengaturan</option></select></div>' +
      '<label class="check"><input type="checkbox" name="Aktif" checked> Akun aktif (nonaktifkan tanpa menghapus riwayat)</label>' +
      '<div class="field"><label id="pgPassLabel">Password awal</label><input class="input" id="pgPassword" type="text" placeholder="minimal 8 karakter" autocomplete="new-password">' +
      '<div class="tiny muted">Pengguna wajib menggantinya saat login pertama. Kosongkan bila tidak ingin mengganti password saat mengedit.</div></div></div>' +
      '<div class="row-flex mt-3"><button type="button" class="btn hidden" id="pgCancel">Batal edit</button><button type="button" class="btn primary grow" id="pgSave">' + ic('check', 16) + ' Simpan</button></div></form></div>' +
      '<div class="card"><h5 class="mb-2">Daftar pengguna</h5><div id="pgList"></div></div></div>';
    $('pgSave').addEventListener('click', saveUserForm);
    $('pgCancel').addEventListener('click', resetUserForm);
    S.rendered.pengguna = true;
  }
  loadUsers();
}
function resetUserForm() {
  var f = $('form-pengguna'); f.reset(); f.elements['ID'].value = ''; $('pgPassword').value = '';
  $('pgTitle').innerHTML = ic('shield', 18) + ' Tambah pengguna'; $('pgCancel').classList.add('hidden');
  $('pgPassLabel').textContent = 'Password awal';
}
function loadUsers() {
  $('pgList').innerHTML = '<div class="empty"><span class="spin sm"></span> Memuat…</div>';
  call('listUsers', [], function (list) {
    S.users = list || [];
    $('pgList').innerHTML = !S.users.length ? '<div class="empty">Belum ada pengguna.</div>' :
      '<div class="tbl-wrap"><table><thead><tr><th>Pengguna</th><th>Peran</th><th>Status</th><th>Login terakhir</th><th></th></tr></thead><tbody>' +
      S.users.map(function (u) {
        var self = S.user && u.Username === S.user.username;
        return '<tr><td><b>' + esc(u.Nama) + '</b><div class="tiny muted">@' + esc(u.Username) + (self ? ' · ini Anda' : '') + '</div></td>' +
          '<td><span class="badge ' + (u.Role === 'admin' ? 'b-gold' : 'b-teal') + '">' + esc(ROLE_LABEL[u.Role] || u.Role) + '</span></td>' +
          '<td>' + (u.Aktif ? '<span class="badge b-green">Aktif</span>' : '<span class="badge b-red">Nonaktif</span>') + '</td>' +
          '<td class="small muted">' + (u.LastLogin ? esc(fmtTime(u.LastLogin)) : '— belum pernah —') + '</td>' +
          '<td style="text-align:right;white-space:nowrap"><button class="btn sm icon" type="button" title="Edit" onclick="editUser(\'' + esc(u.ID) + '\')">' + ic('edit', 14) + '</button> ' +
          (self ? '' : '<button class="btn sm icon danger" type="button" title="Hapus" onclick="removeUser(\'' + esc(u.ID) + '\')">' + ic('trash', 14) + '</button>') + '</td></tr>';
      }).join('') + '</tbody></table></div>';
  }, function (msg) { $('pgList').innerHTML = '<div class="alert err">' + esc(msg) + '</div>'; });
}
function editUser(id) {
  var u = S.users.filter(function (x) { return x.ID === id; })[0]; if (!u) return;
  var f = $('form-pengguna'); resetUserForm();
  f.elements['ID'].value = u.ID; f.elements['Username'].value = u.Username; f.elements['Nama'].value = u.Nama;
  f.elements['Role'].value = u.Role; f.elements['Aktif'].checked = u.Aktif;
  $('pgTitle').innerHTML = ic('edit', 18) + ' Edit pengguna'; $('pgCancel').classList.remove('hidden');
  $('pgPassLabel').textContent = 'Atur ulang password (opsional)';
  window.scrollTo(0, 0);
}
function saveUserForm() {
  var f = $('form-pengguna'), d = formData(f);
  d.Aktif = f.elements['Aktif'].checked;
  var pwd = $('pgPassword').value;
  if (pwd) d.Password = pwd;
  if (!d.ID) delete d.ID;
  if (!d.ID && !pwd) { toast('Password awal wajib diisi', 'untuk pengguna baru', 'warn'); return; }
  var btn = $('pgSave'); setBusy(btn, true, 'Menyimpan…');
  call('saveUser', [d], function (list) {
    setBusy(btn, false); S.users = list || []; toast('Tersimpan', 'Data pengguna diperbarui.');
    resetUserForm(); loadUsers();
  }, function (msg) { setBusy(btn, false); toast('Gagal menyimpan', msg, 'err'); });
}
function removeUser(id) {
  var u = S.users.filter(function (x) { return x.ID === id; })[0]; if (!u) return;
  confirmBox('Hapus akun "' + u.Nama + '" (@' + u.Username + ')? Riwayat dokumen yang pernah dibuat tidak terhapus.', function () {
    call('deleteUser', [id], function (list) { S.users = list || []; toast('Pengguna dihapus'); loadUsers(); },
      function (msg) { toast('Gagal menghapus', msg, 'err'); });
  });
}

/* ---------- Rapat & Absensi (khusus admin) ---------- */
var RECIPIENT_OPTIONS_ = [
  'Medical Service Manager', 'Medical Section Manager', 'Medical Supporting Section Manager',
  'Medical Record Dept. Chief', 'Pharmacy Dept. Chief', 'Emergency Room Chief', 'Nursing Section Manager',
  'Cashier Dept. Koordinator', 'Radiology Dept. Chief', 'Laboratory Dept. Chief'
];
var BULAN_ROMAWI_CLIENT_ = ['I','II','III','IV','V','VI','VII','VIII','IX','X','XI','XII'];
S.meetings = []; S.rapatSig = null; S.rapatPad = null; S.openMeetingId = null;

function render_rapat() {
  if (!S.user || S.mode === 'staf') { go('portal'); return; }
  if (!S.rendered.rapat) {
    var now = new Date();
    $('section-rapat').innerHTML =
      '<div id="rapatTplWarn"></div>' +
      '<div class="card mb-3"><b>Link absensi pendek (Blogger)</b><div class="tiny muted">Isi alamat blog tempat aplikasi ini dipasang. Link absensi menjadi <code>alamat-blog/?a=kode</code>. Kosongkan untuk memakai alamat Apps Script.</div>' +
      '<div class="row-flex mt-2" style="flex-wrap:nowrap"><input class="input" id="baseUrlInput" inputmode="url" placeholder="https://nama-blog.blogspot.com"><button class="btn primary" type="button" id="baseUrlSave" style="flex-shrink:0">Simpan</button></div></div>' +
      '<div class="grid cols-2-3">' +
      '<div class="card"><h5 class="mb-2">' + ic('calendar', 18) + ' Buat Undangan Rapat</h5>' +
      '<form id="form-rapat" autocomplete="off" onsubmit="return false;">' +
      '<div class="grid cols-2"><div class="field"><label>Tanggal</label><input class="input" type="date" name="tanggal" required></div>' +
      '<div class="field"><label>Jam</label><input class="input" type="time" name="jam" required></div></div>' +
      '<div class="field mt-2"><label>Tempat</label><input class="input" name="tempat" placeholder="Contoh: Zoom Meeting / Ruang Rapat Lt.2" required></div>' +
      '<div class="field mt-2"><label>Tema / acara</label><input class="input" name="tema" placeholder="Contoh: Rapat Evaluasi Unit Rekam Medis" required></div>' +
      '<div class="field mt-2"><label>Nomor surat <span class="muted" style="font-weight:400">(angkanya saja, sisanya otomatis)</span></label>' +
      '<input class="input" name="nomor" placeholder="Contoh: 04"><div class="tiny muted mt-1">Akan jadi: <b id="nomorPreview">04/RSIS-NU/Und/AD/' + BULAN_ROMAWI_CLIENT_[now.getMonth()] + '/' + now.getFullYear() + '</b></div></div>' +
      '<div class="field mt-2"><label>Kepada Yth <span class="muted" style="font-weight:400">(pilih satu atau lebih)</span></label>' +
      '<div class="card flat" style="background:var(--mint);padding:10px 12px;display:grid;grid-template-columns:1fr 1fr;gap:2px 10px;">' +
      RECIPIENT_OPTIONS_.map(function (n) { return '<label class="check"><input type="checkbox" class="kepadaChk" value="' + esc(n) + '"> ' + esc(n) + '</label>'; }).join('') + '</div></div>' +
      '<div class="field mt-2"><label>Tambahan (manual) <span class="muted" style="font-weight:400">(satu nama/jabatan per baris, opsional)</span></label>' +
      '<textarea class="input" id="fKepadaManual" rows="2" placeholder="Contoh: Internal Auditor"></textarea></div>' +
      '<div class="field mt-2"><label>Tanda tangan <span class="muted" style="font-weight:400">(opsional — otomatis masuk ke PDF undangan)</span></label>' +
      '<div id="rapatSigWrap" style="border:1px solid var(--line-strong);border-radius:8px;background:#fff;"><canvas id="rapatSigCanvas" style="width:100%;height:120px;display:block;touch-action:none;"></canvas></div>' +
      '<div class="row-flex mt-1" style="justify-content:flex-end"><button type="button" class="btn sm" id="rapatSigClear">Hapus &amp; ulangi</button></div></div>' +
      '<button type="button" class="btn primary mt-3" style="width:100%" id="rapatCreateBtn">' + ic('send', 16) + ' Buat Undangan</button>' +
      '<div id="rapatCreateMsg" class="alert mt-2 hidden"></div>' +
      '</form></div>' +
      '<div class="card"><div class="row-flex between mb-2"><h5 class="mb-0">Daftar Rapat</h5><button class="btn sm" type="button" id="rapatRefresh">' + ic('refresh', 14) + ' Muat ulang</button></div>' +
      '<div id="meetingList"></div></div></div>';

    $('form-rapat').elements['nomor'].addEventListener('input', updateNomorPreview_);
    $('rapatCreateBtn').addEventListener('click', buatRapat);
    $('rapatRefresh').addEventListener('click', loadMeetings);
    $('baseUrlSave').addEventListener('click', saveBaseUrl);
    $('rapatSigClear').addEventListener('click', function () { if (S.rapatPad) S.rapatPad.clear(); });
    setTimeout(function () { S.rapatPad = makeSignPad($('rapatSigCanvas')); }, 30);
    S.rendered.rapat = true;
  }
  var missing = ['Undangan', 'AbsensiRapat'].filter(function (k) { return !(S.templates[k] && S.templates[k].active); });
  $('rapatTplWarn').innerHTML = missing.length
    ? '<div class="alert warn mb-3">' + ic('alert') + '<div class="grow">Template belum diatur untuk: <b>' + missing.map(function (k) { return k === 'Undangan' ? 'Undangan Rapat' : 'Absensi Rapat'; }).join(', ') + '</b>.</div><button class="btn sm" type="button" data-go="template">Atur template</button></div>'
    : '';
  $('baseUrlInput').value = (S.config && S.config.publicBaseUrl) || '';
  loadMeetings();
}
function updateNomorPreview_() {
  var angka = $('form-rapat').elements['nomor'].value.trim();
  var now = new Date();
  $('nomorPreview').textContent = (angka || '__') + '/RSIS-NU/Und/AD/' + BULAN_ROMAWI_CLIENT_[now.getMonth()] + '/' + now.getFullYear();
}
function getKepadaValue_() {
  var checked = [].slice.call(document.querySelectorAll('.kepadaChk:checked')).map(function (el) { return el.value; });
  var manual = $('fKepadaManual').value.split('\n').map(function (s) { return s.trim(); }).filter(Boolean);
  return checked.concat(manual).join('\n');
}
function buatRapat() {
  var f = $('form-rapat');
  if (!f.reportValidity()) return;
  var d = formData(f);
  d.kepada = getKepadaValue_();
  d.signatureBase64 = (S.rapatPad && !S.rapatPad.isEmpty()) ? S.rapatPad.toTrimmedDataURL() : '';
  var btn = $('rapatCreateBtn'); setBusy(btn, true, 'Membuat undangan…');
  call('createMeeting', [d], function (res) {
    setBusy(btn, false);
    var m = $('rapatCreateMsg'); m.className = 'alert ok mt-2'; m.innerHTML = 'Undangan dibuat! Link: <br><b style="word-break:break-all">' + esc(res.link) + '</b>';
    f.reset(); document.querySelectorAll('.kepadaChk').forEach(function (el) { el.checked = false; });
    if (S.rapatPad) S.rapatPad.clear();
    updateNomorPreview_(); loadMeetings();
  }, function (msg) { setBusy(btn, false); var m = $('rapatCreateMsg'); m.className = 'alert err mt-2'; m.textContent = msg; });
}
function loadMeetings() {
  var wrap = $('meetingList');
  wrap.innerHTML = '<div class="empty"><span class="spin sm"></span> Memuat…</div>';
  call('getMeetings', [], function (list) {
    S.meetings = list || [];
    wrap.innerHTML = !S.meetings.length ? '<div class="empty">Belum ada rapat dibuat.</div>' : S.meetings.map(renderMeetingItem_).join('');
  }, function (msg) { wrap.innerHTML = '<div class="alert err">' + esc(msg) + '</div>'; });
}
function renderMeetingItem_(m) {
  return '<div class="card flat mb-2" style="border:1px solid var(--line)">' +
    '<div class="row-flex between"><b>' + esc(m.tema) + '</b>' + (m.expired ? '<span class="badge b-gold">Kedaluwarsa</span>' : '<span class="badge b-green">Aktif</span>') + '</div>' +
    '<div class="tiny muted mb-2">' + esc(m.tanggal) + ' · ' + esc(m.jam) + ' WIB · ' + esc(m.tempat) + '</div>' +
    '<div class="row-flex" style="background:var(--mint);border:1px dashed var(--line);border-radius:8px;padding:6px 10px;">' +
    '<span class="grow tiny" style="word-break:break-all">' + esc(m.link) + '</span>' +
    '<button class="btn sm" type="button" onclick="copyMeetingLink(this,\'' + esc(m.link) + '\')">' + ic('copy', 13) + ' Salin</button></div>' +
    '<div class="row-flex mt-2">' +
    '<button class="btn sm" type="button" onclick="toggleMeetingDetail(\'' + m.id + '\')">' + ic('eye', 13) + ' Absensi &amp; Notulensi</button>' +
    '<button class="btn sm" type="button" onclick="doExportPdf(\'exportInvitationPdf\',\'' + m.id + '\',this)">' + ic('file', 13) + ' PDF Undangan</button>' +
    '<button class="btn sm" type="button" onclick="doExportPdf(\'exportAttendancePdf\',\'' + m.id + '\',this)">' + ic('file', 13) + ' PDF Absensi</button>' +
    '<button class="btn sm icon danger" type="button" title="Hapus" onclick="hapusRapat(\'' + m.id + '\',\'' + esc(m.tema).replace(/'/g, "\\'") + '\')">' + ic('trash', 13) + '</button>' +
    '</div><div class="detail-panel hidden mt-2" id="panel-' + m.id + '"></div></div>';
}
function copyMeetingLink(btn, link) {
  var done = function () { var old = btn.innerHTML; btn.innerHTML = ic('check', 13) + ' Tersalin'; setTimeout(function () { btn.innerHTML = old; }, 1500); };
  if (navigator.clipboard && navigator.clipboard.writeText) navigator.clipboard.writeText(link).then(done, function () { toast('Gagal menyalin', 'Salin manual: ' + link, 'warn'); });
  else toast('Salin manual', link, 'warn');
}
function toggleMeetingDetail(id) {
  var panel = $('panel-' + id);
  if (!panel.classList.contains('hidden')) { panel.classList.add('hidden'); return; }
  document.querySelectorAll('.detail-panel').forEach(function (p) { p.classList.add('hidden'); });
  panel.classList.remove('hidden');
  panel.innerHTML = '<div class="empty"><span class="spin sm"></span> Memuat…</div>';
  call('getAttendanceList', [id], function (list) { renderAttendanceDetail_(id, list); }, function (msg) { panel.innerHTML = '<div class="alert err">' + esc(msg) + '</div>'; });
}
function renderAttendanceDetail_(id, list) {
  var panel = $('panel-' + id);
  var hadir = list.filter(function (a) { return a.status === 'Hadir'; }).length;
  var html = '<div class="tiny muted mb-2">' + list.length + ' pengisi — ' + hadir + ' hadir, ' + (list.length - hadir) + ' tidak hadir</div>';
  html += !list.length ? '<div class="empty">Belum ada yang mengisi absensi.</div>' :
    '<div class="tbl-wrap mb-2"><table><thead><tr><th>Nama</th><th>Jabatan</th><th>Status</th><th>Waktu</th></tr></thead><tbody>' +
    list.map(function (a) {
      return '<tr><td>' + esc(a.nama) + '</td><td>' + esc(a.jabatan) + '</td><td><span class="badge ' + (a.status === 'Hadir' ? 'b-green' : 'b-red') + '">' + esc(a.status) + '</span></td><td class="tiny muted">' + esc(fmtTime(a.timestamp)) + '</td></tr>';
    }).join('') + '</tbody></table></div>';
  html += '<div class="field"><label>Notulensi rapat</label><textarea class="input" id="not-' + id + '" rows="4" placeholder="Tulis hasil / catatan rapat di sini…"></textarea></div>' +
    '<button class="btn sm mt-2" type="button" onclick="simpanNotulensi(\'' + id + '\')">' + ic('check', 13) + ' Simpan Notulensi</button>' +
    '<span class="tiny mt-2" id="notMsg-' + id + '" style="margin-left:8px"></span>';
  panel.innerHTML = html;
  call('getMeetingById', [id], function (m) { if (m && m.notulensi) $('not-' + id).value = m.notulensi; });
}
function simpanNotulensi(id) {
  call('saveNotulensi', [id, $('not-' + id).value], function () {
    var el = $('notMsg-' + id); el.textContent = 'Tersimpan.'; el.style.color = 'var(--primary)';
    setTimeout(function () { if (el) el.textContent = ''; }, 2500);
  }, function (msg) { toast('Gagal menyimpan notulensi', msg, 'err'); });
}
function doExportPdf(fn, id, btn) {
  setBusy(btn, true, 'Memproses…');
  call(fn, [id], function (data) {
    setBusy(btn, false);
    if (data.reused) toast('PDF sudah ada', 'Menampilkan undangan yang sebelumnya dibuat.', 'warn');
    showPdf(data, []);
  }, function (msg) { setBusy(btn, false); toast('Gagal membuat PDF', msg, 'err'); });
}
function hapusRapat(id, tema) {
  confirmBox('Hapus rapat "' + tema + '" beserta seluruh data absensinya? Tindakan ini tidak bisa dibatalkan.', function () {
    call('deleteMeeting', [id], function () { toast('Rapat dihapus'); loadMeetings(); }, function (msg) { toast('Gagal menghapus', msg, 'err'); });
  });
}

/* ---------- Edit surat dokter (dari Riwayat) ---------- */
function renderEditLetter(jenis, r) {
  var key = LETTER_BY_JENIS[jenis];
  $('editDocBody').innerHTML = '<form id="form-editdoc" autocomplete="off" onsubmit="return false;">' + letterFieldsHtml(key, 'edit') + '</form>';
  var f = $('form-editdoc');
  Object.keys(r).forEach(function (k) {
    var el = f.elements[k]; if (!el) return;
    var v = (r[k] === undefined || r[k] === null) ? '' : String(r[k]);
    el.value = (el.type === 'date') ? dmyToISO(v) : v;
  });
  onDoctorChange(f.elements['NamaDokter']);
  if (key === 'jadwal') jdInit('edit', r.Jadwal);
  if (key === 'cuti') rgInit('edit', r.Rentang);
}

/* ---------- Alamat blog untuk link absensi pendek ---------- */
function saveBaseUrl() {
  var btn = $('baseUrlSave'), v = $('baseUrlInput').value.trim();
  setBusy(btn, true, 'Menyimpan…');
  call('setPublicBaseUrl', [v], function (d, res) {
    setBusy(btn, false);
    S.config = S.config || {};
    S.config.publicBaseUrl = (d && d.url) || '';
    $('baseUrlInput').value = S.config.publicBaseUrl;
    toast('Tersimpan', res && res.message ? res.message : '');
    loadMeetings();
  }, function (msg) { setBusy(btn, false); toast('Gagal menyimpan', msg, 'err'); });
}

/* ---------- Pengumuman TV (admin): slide poster/teks yang bergantian di layar pendaftaran ---------- */
S.peng = { list: [], img: '', editId: '' };
var PG_STATUS = { Tayang: 'b-green', Terjadwal: 'b-blue', Kedaluwarsa: 'b-gold', Nonaktif: '' };

function render_pengumuman() {
  if (!S.user || S.mode === 'staf') { go('portal'); return; }
  if (!S.rendered.pengumuman) {
    $('section-pengumuman').innerHTML =
      '<div id="layar-box-p"></div>' +
      '<div class="card mb-3"><div class="row-flex between mb-2"><div class="row-flex"><span class="brand-badge" style="background:var(--teal)">' + ic('monitor', 20) + '</span>' +
      '<div><h5 id="pgFormTitle">Tambah pengumuman</h5><div class="small muted">Tampil bergantian di TV setelah slide Dokter Cuti. Pilih poster (gambar) atau teks.</div></div></div></div>' +
      '<form id="form-peng" autocomplete="off" onsubmit="return false;">' +
      '<div class="grid cols-2">' + fInput('Judul <span class="muted" style="font-weight:400">(hanya untuk admin)</span>', 'Judul', { ph: 'mis. Pendaftaran BPJS via M-JKN' }) +
      '<div class="field"><label>Jenis</label><div class="row-flex" style="gap:16px;padding-top:6px">' +
      '<label class="check"><input type="radio" name="pgJenis" value="poster" checked> Poster (gambar)</label>' +
      '<label class="check"><input type="radio" name="pgJenis" value="teks"> Teks</label></div></div></div>' +
      '<div id="pgPoster" class="mt-2"><div class="field"><label>Gambar poster <span class="muted" style="font-weight:400">(JPG/PNG, dikecilkan otomatis, tampil layar penuh)</span></label>' +
      '<input type="file" id="pgFile" accept="image/*" class="input"></div><div id="pgPrev" class="small muted mt-1"></div></div>' +
      '<div id="pgTeks" class="mt-2 hidden">' +
      '<div class="field"><label>Teks utama <span class="muted" style="font-weight:400">(beri tanda *kata* agar berwarna hijau, mis. MELALUI *M-JKN*)</span></label><textarea class="input" name="Teks1" rows="2" placeholder="PENDAFTARAN PASIEN BPJS&#10;MELALUI *M-JKN*"></textarea></div>' +
      '<div class="grid cols-2 mt-2">' + fInput('Catatan <span class="muted" style="font-weight:400">(kotak krem, opsional)</span>', 'Teks2', { req: false, ph: 'mis. Kecuali rujukan internal' }) +
      fInput('Keterangan bawah <span class="muted" style="font-weight:400">(opsional)</span>', 'Teks3', { req: false, ph: 'mis. Informasi hubungi petugas pendaftaran' }) + '</div></div>' +
      '<div class="grid cols-4 mt-2">' + fInput('Tampil mulai <span class="muted" style="font-weight:400">(opsional)</span>', 'Mulai', { type: 'date', req: false }) +
      fInput('Sampai <span class="muted" style="font-weight:400">(opsional)</span>', 'Sampai', { type: 'date', req: false }) +
      fInput('Lama tampil (detik)', 'Durasi', { type: 'number', extra: ' min="5" max="120" value="15"' }) +
      '<div class="field"><label>Status</label><label class="check" style="padding-top:8px"><input type="checkbox" id="pgAktif" checked> Aktif</label></div></div>' +
      '<div class="row-flex mt-3"><button type="button" class="btn" id="pgReset">Batal / kosongkan</button>' +
      '<button type="button" class="btn primary grow" id="pgSave">' + ic('check', 16) + ' Simpan pengumuman</button></div></form></div>' +
      '<div class="card"><div class="row-flex between mb-2"><b>Urutan tayang</b><button class="btn sm" type="button" id="pgRefresh">' + ic('refresh', 13) + ' Muat ulang</button></div><div id="pgList"></div></div>';
    S.rendered.pengumuman = true;
    layarCard('section-pengumuman', 'p');
    var jn = document.querySelectorAll('#form-peng input[name=pgJenis]');
    for (var i = 0; i < jn.length; i++) jn[i].addEventListener('change', pgJenisUi);
    $('pgFile').addEventListener('change', pgPick);
    $('pgSave').addEventListener('click', pgSave);
    $('pgReset').addEventListener('click', pgClear);
    $('pgRefresh').addEventListener('click', pgLoad);
  }
  pgLoad();
}
function pgJenis() { var r = document.querySelector('#form-peng input[name=pgJenis]:checked'); return r ? r.value : 'poster'; }
function pgJenisUi() { var p = pgJenis() === 'poster'; $('pgPoster').classList.toggle('hidden', !p); $('pgTeks').classList.toggle('hidden', p); }
function pgResize(file, cb) {
  var url = URL.createObjectURL(file), img = new Image();
  img.onload = function () {
    var k = Math.min(1, 1920 / Math.max(img.naturalWidth, img.naturalHeight)), w = Math.max(1, Math.round(img.naturalWidth * k)), h = Math.max(1, Math.round(img.naturalHeight * k));
    var c = document.createElement('canvas'); c.width = w; c.height = h;
    var g = c.getContext('2d'); g.fillStyle = '#fff'; g.fillRect(0, 0, w, h); g.drawImage(img, 0, 0, w, h);
    var uri = c.toDataURL('image/jpeg', 0.88); URL.revokeObjectURL(url); cb(null, uri, w, h);
  };
  img.onerror = function () { URL.revokeObjectURL(url); cb(new Error('Gambar tidak dapat dibaca (format tidak didukung browser).')); };
  img.src = url;
}
function pgPick() {
  var f = this.files && this.files[0]; if (!f) return;
  $('pgPrev').textContent = 'Memproses gambar…';
  pgResize(f, function (err, uri, w, h) {
    if (err) { S.peng.img = ''; $('pgPrev').textContent = ''; toast('Gagal', err.message, 'err'); return; }
    S.peng.img = uri;
    $('pgPrev').innerHTML = '<img src="' + uri + '" alt="" style="max-height:140px;border-radius:8px;border:1px solid var(--line);display:block;margin-bottom:4px">' + w + '×' + h + ' px, ' + Math.round(uri.length * 0.75 / 1024) + ' KB';
  });
}
function pgClear() {
  var f = $('form-peng'); f.reset(); S.peng.img = ''; S.peng.editId = '';
  $('pgPrev').textContent = ''; $('pgAktif').checked = true; f.elements['Durasi'].value = '15';
  $('pgFormTitle').textContent = 'Tambah pengumuman'; pgJenisUi();
}
function pgSave() {
  var f = $('form-peng'), btn = $('pgSave'), jenis = pgJenis();
  var d = { ID: S.peng.editId, Jenis: jenis, Judul: f.elements['Judul'].value.trim(), Teks1: f.elements['Teks1'].value, Teks2: f.elements['Teks2'].value, Teks3: f.elements['Teks3'].value,
    Mulai: isoToDMY(f.elements['Mulai'].value), Sampai: isoToDMY(f.elements['Sampai'].value), Durasi: f.elements['Durasi'].value, Aktif: $('pgAktif').checked };
  if (!d.Judul) { toast('Judul kosong', 'Isi judul pengumuman.', 'warn'); return; }
  if (jenis === 'teks' && !d.Teks1.trim()) { toast('Teks kosong', 'Isi teks utama pengumuman.', 'warn'); return; }
  if (jenis === 'poster' && !S.peng.img && !S.peng.editId) { toast('Poster belum dipilih', 'Pilih gambar poster.', 'warn'); return; }
  setBusy(btn, true, 'Menyimpan…');
  call('savePengumuman', [d, jenis === 'poster' ? S.peng.img : ''], function (_, res) {
    setBusy(btn, false); toast('Tersimpan', res && res.message ? res.message : ''); pgClear(); pgLoad();
  }, function (m) { setBusy(btn, false); toast('Gagal menyimpan', m, 'err'); });
}
function pgLoad() {
  call('getPengumuman', [], function (list) { S.peng.list = list || []; pgRenderList(); }, function (m) { $('pgList').innerHTML = '<div class="alert warn">' + esc(m) + '</div>'; });
}
function pgRenderList() {
  var l = S.peng.list;
  var h = '<div class="row-flex" style="gap:10px;padding:8px 0;border-top:1px solid var(--line);flex-wrap:nowrap"><span class="small muted" style="width:22px;text-align:right">1</span>' +
    '<div class="grow"><b>Dokter Cuti</b><div class="tiny muted">Otomatis dari surat cuti (slide ini tidak tampil bila tidak ada data cuti)</div></div><span class="badge b-blue">Otomatis</span></div>';
  h += l.map(function (x, i) {
    var sub = (x.jenis === 'poster' ? 'Poster' : 'Teks') + ' • ' + x.durasi + ' detik' + (x.mulai || x.sampai ? ' • ' + (x.mulai || 'sekarang') + ' s.d. ' + (x.sampai || 'tanpa batas') : '');
    return '<div class="row-flex" style="gap:10px;padding:8px 0;border-top:1px solid var(--line);flex-wrap:nowrap"><span class="small muted" style="width:22px;text-align:right">' + (i + 2) + '</span>' +
      '<div class="grow" style="min-width:0"><b>' + esc(x.judul) + '</b><div class="tiny muted">' + esc(sub) + (x.jenis === 'teks' && x.teks1 ? ' • ' + esc(x.teks1.replace(/\n/g, ' ').substring(0, 60)) : '') + '</div></div>' +
      '<span class="badge ' + (PG_STATUS[x.status] || '') + '">' + x.status + '</span>' +
      '<button class="btn sm icon" type="button" title="Naik"' + (i === 0 ? ' disabled' : '') + ' onclick="pgMove(\'' + x.id + '\',-1)">↑</button>' +
      '<button class="btn sm icon" type="button" title="Turun"' + (i === l.length - 1 ? ' disabled' : '') + ' onclick="pgMove(\'' + x.id + '\',1)">↓</button>' +
      '<button class="btn sm icon" type="button" title="' + (x.aktif ? 'Nonaktifkan' : 'Aktifkan') + '" onclick="pgToggle(\'' + x.id + '\')">' + ic(x.aktif ? 'eye' : 'x', 14) + '</button>' +
      '<button class="btn sm icon" type="button" title="Ubah" onclick="pgEdit(' + i + ')">' + ic('edit', 14) + '</button>' +
      '<button class="btn sm icon danger" type="button" title="Hapus" onclick="pgDel(\'' + x.id + '\')">' + ic('trash', 14) + '</button></div>';
  }).join('');
  if (!l.length) h += '<div class="small muted" style="padding:10px 0;border-top:1px solid var(--line)">Belum ada pengumuman. Tambahkan lewat formulir di atas.</div>';
  $('pgList').innerHTML = h;
}
function pgMove(id, dir) { call('movePengumuman', [id, dir], function () { pgLoad(); }, function (m) { toast('Gagal', m, 'err'); }); }
function pgToggle(id) { call('togglePengumuman', [id], function (_, r) { toast('Berhasil', r && r.message ? r.message : ''); pgLoad(); }, function (m) { toast('Gagal', m, 'err'); }); }
function pgDel(id) { confirmBox('Hapus pengumuman ini dari layar TV?', function () { call('deletePengumuman', [id], function () { toast('Dihapus', ''); if (S.peng.editId === id) pgClear(); pgLoad(); }, function (m) { toast('Gagal', m, 'err'); }); }); }
function pgEdit(i) {
  var x = S.peng.list[i], f = $('form-peng'); if (!x) return;
  pgClear(); S.peng.editId = x.id;
  document.querySelector('#form-peng input[name=pgJenis][value=' + x.jenis + ']').checked = true; pgJenisUi();
  f.elements['Judul'].value = x.judul; f.elements['Teks1'].value = x.teks1; f.elements['Teks2'].value = x.teks2; f.elements['Teks3'].value = x.teks3;
  f.elements['Mulai'].value = dmyToISO(x.mulai); f.elements['Sampai'].value = dmyToISO(x.sampai); f.elements['Durasi'].value = x.durasi; $('pgAktif').checked = !!x.aktif;
  $('pgPrev').textContent = x.jenis === 'poster' ? 'Gambar tersimpan. Pilih gambar baru hanya bila ingin menggantinya.' : '';
  $('pgFormTitle').textContent = 'Ubah pengumuman'; f.scrollIntoView({ behavior: 'smooth', block: 'start' });
}

window.__mods.admin = true;
