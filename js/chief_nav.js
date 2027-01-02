/* AMBULATORY DEPT — Chief MODUL E: navigasi floating pill (HP) untuk Staf, PJ, dan Kepala Poli */
(function () {
  CH.VER = '2.10.0';
  ICONS.home = '<path d="M3 11l9-8 9 8"/><path d="M5 10v10h14V10"/>';
  ICONS.dots = '<rect x="4" y="4" width="6" height="6" rx="1.5"/><rect x="14" y="4" width="6" height="6" rx="1.5"/><rect x="4" y="14" width="6" height="6" rx="1.5"/><rect x="14" y="14" width="6" height="6" rx="1.5"/>';

  /* tab pil per peran (maks. 4 + Menu) */
  CH.PILL = {
    s: [['portal', 'home', 'Beranda'], ['lapor', 'clipboard', 'Laporan'], ['rehabmedik', 'repeat', 'Rehab'], ['rusak', 'alert', 'Rusak']],
    p: [['dash', 'home', 'Dashboard'], ['jwd', 'calendar', 'Jadwal'], ['lapor', 'clipboard', 'Laporan'], ['portal', 'file', 'Dokumen']],
    k: [['dash', 'home', 'Dashboard'], ['jwd', 'calendar', 'Jadwal'], ['rekap', 'table', 'Rekap'], ['dokumen', 'file', 'Dokumen']]
  };
  var bar = document.createElement('div'); bar.id = 'pillNav'; bar.className = 'pill-nav'; bar.style.display = 'none';
  var scrim = document.createElement('div'); scrim.id = 'pillScrim'; scrim.className = 'pill-scrim';
  var sheet = document.createElement('div'); sheet.id = 'pillSheet'; sheet.className = 'pill-sheet';
  document.body.appendChild(scrim); document.body.appendChild(sheet); document.body.appendChild(bar);

  function open(on) { sheet.classList.toggle('open', on); scrim.classList.toggle('open', on); CH.pillMark(); }
  scrim.onclick = function () { open(false); };

  CH.pillBuild = function () {
    var m = CH.mode(), tabs = CH.PILL[m] || CH.PILL.k;
    bar.innerHTML = tabs.map(function (t) {
      return '<button type="button" class="pill-it" data-pg="' + t[0] + '" aria-label="' + t[2] + '">' + ic(t[1], 20) + '<span>' + t[2] + '</span></button>';
    }).join('') + '<button type="button" class="pill-it" data-pg="__menu" aria-label="Menu">' + ic('dots', 20) + '<span>Menu</span></button>';
    [].forEach.call(bar.querySelectorAll('.pill-it'), function (b) {
      b.onclick = function () { var id = b.getAttribute('data-pg'); if (id === '__menu') { CH.pillSheet(); open(!sheet.classList.contains('open')); } else { open(false); go(id); } };
    });
  };
  CH.pillSheet = function () {
    var m = CH.mode(), h = '';
    CH.GROUPS.forEach(function (g) {
      var items = g[1].filter(function (id) { return NAV[id] && (CH.ACCESS[id] || 'k').indexOf(m) >= 0 && id !== 'portal' && !(m === 'k' && CH.K_HIDE.indexOf(id) >= 0); });
      if (!items.length) return;
      h += (g[0] ? '<div class="pill-t">' + esc(g[0]) + '</div>' : '') + '<div class="pill-tiles">' + items.map(function (id) {
        return '<button type="button" class="pill-tile" data-pg="' + id + '"><i>' + ic(NAV[id][0], 20) + '</i><span>' + esc(NAV[id][1]) + '</span></button>';
      }).join('') + '</div>';
    });
    h += '<div class="pill-t">Akun</div><div class="pill-tiles">' +
      (S.mode === 'staf' ? '<button type="button" class="pill-tile" data-act="masuk"><i>' + ic('lock', 20) + '</i><span>Masuk Kepala / PJ</span></button>'
        : '<button type="button" class="pill-tile" data-act="pw"><i>' + ic('lock', 20) + '</i><span>Ganti password</span></button><button type="button" class="pill-tile" data-act="keluar"><i>' + ic('logout', 20) + '</i><span>Keluar</span></button>') +
      '</div><div class="pill-ver tiny muted" id="pillVer">Tampilan v' + CH.VER + '</div>';
    sheet.innerHTML = h;
    [].forEach.call(sheet.querySelectorAll('[data-pg]'), function (b) { b.onclick = function () { open(false); go(b.getAttribute('data-pg')); }; });
    [].forEach.call(sheet.querySelectorAll('[data-act]'), function (b) {
      b.onclick = function () {
        var a = b.getAttribute('data-act'); open(false);
        if (a === 'masuk') location.href = location.pathname; else if (a === 'pw') openChangePassword(false); else if (a === 'keluar') $('logoutBtn').click();
      };
    });
    CH.pillVer();
  };
  /* penanda versi: bantu memastikan frontend & server sama-sama sudah diperbarui */
  CH.pillVer = function () {
    call('chVersi', [], function (d) {
      var el = $('pillVer'); if (!el) return;
      var ok = d && d.versi === CH.VER;
      el.innerHTML = 'Tampilan v' + CH.VER + ' • Server v' + esc(d && d.versi || '?') + (ok ? '' : ' <b style="color:var(--danger)">— tidak sama, perbarui Chief.gs / frontend</b>');
    }, function () { var el = $('pillVer'); if (el) el.innerHTML = 'Tampilan v' + CH.VER + ' • Server <b style="color:var(--danger)">belum diperbarui (Chief.gs lama)</b>'; });
  };
  CH.pillMark = function () {
    var cur = S.section, menuOpen = sheet.classList.contains('open'), hit = false;
    [].forEach.call(bar.querySelectorAll('.pill-it'), function (b) {
      var id = b.getAttribute('data-pg'), on = !menuOpen && id === cur;
      if (on) hit = true; b.classList.toggle('on', on);
    });
    var mb = bar.querySelector('[data-pg="__menu"]'); if (mb) mb.classList.toggle('on', menuOpen || !hit);
  };
  CH.pillShow = function () {
    var vis = (S.mode === 'staf') || !!(S.user && S.token);
    if (!vis) { bar.style.display = 'none'; return; }
    bar.style.display = ''; document.body.classList.add('has-pill'); CH.pillBuild(); CH.pillMark();
  };
  var _go2 = go;
  go = function (id) { var r = _go2(id); open(false); CH.pillMark(); return r; };
  var _ar = applyRoleUI;
  applyRoleUI = function () { _ar(); CH.pillShow(); };
  if (S.mode === 'staf' || (S.user && S.token)) CH.pillShow();
  /* mode staf tidak memanggil applyRoleUI: pasang juga lewat stafBoot */
  var _sb = CH.stafBoot;
  if (typeof _sb === 'function') CH.stafBoot = function () { var r = _sb.apply(this, arguments); setTimeout(CH.pillShow, 0); return r; };
  window.__mods = window.__mods || {}; window.__mods.chief_nav = true;
})();
