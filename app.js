/* KONFIG gambar — logo & batas ukuran foto unggahan karyawan */
var KONFIG = {
  logo: 'img/ikon.png',
  fotoKaryawanBawaan: '',
  fotoMaksPx: 400
};

(function () {
  'use strict';

  var KUNCI = 'absensiKaryawan.v1';
  var KUNCI_PERANGKAT = 'absensiKaryawan.perangkat';
  var MODE_KEY = 'absensi-karyawan-mode';
  var VERSI = 1;
  window.TEMA = window.TEMA || { nama: 'PT MASDAN', mode: 'terang' };
  var NAMA_TEMA = window.TEMA.nama || 'PT MASDAN';
  var DEMO = /[?&]demo\b/.test(location.search);

  // ---------- Utilitas ----------
  var $ = function (s, r) { return (r || document).querySelector(s); };
  var $$ = function (s, r) { return Array.prototype.slice.call((r || document).querySelectorAll(s)); };
  function onEl(q, prop, fn) { var e = $(q); if (e) e[prop] = fn; }
  function rp(n) { n = Math.round(n || 0); return (n < 0 ? '−' : '') + 'Rp' + Math.abs(n).toLocaleString('id-ID'); }
  function esc(s) { return String(s == null ? '' : s).replace(/[&<>"']/g, function (c) { return { '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;', "'": '&#39;' }[c]; }); }
  function uid() { return Date.now().toString(36) + Math.random().toString(36).slice(2, 7); }
  function dua(n) { return (n < 10 ? '0' : '') + n; }
  function kunciTgl(d) { return d.getFullYear() + '-' + dua(d.getMonth() + 1) + '-' + dua(d.getDate()); }
  function dariKunci(k) { var p = k.split('-'); return new Date(+p[0], +p[1] - 1, +p[2]); }
  function tambahHari(d, n) { var x = new Date(d); x.setDate(x.getDate() + n); return x; }
  function jamDari(iso) { if (!iso) return '--:--'; var d = new Date(iso); return dua(d.getHours()) + ':' + dua(d.getMinutes()); }
  function keMenit(hhmm) { var p = String(hhmm || '00:00').split(':'); return (+p[0]) * 60 + (+p[1] || 0); }
  function durasi(m) { m = Math.max(0, Math.round(m)); return Math.floor(m / 60) + 'j ' + (m % 60) + 'm'; }
  function angka(v) { return Math.max(0, parseInt(String(v || '').replace(/\D/g, ''), 10) || 0); }

  var HARI = ['Min', 'Sen', 'Sel', 'Rab', 'Kam', 'Jum', 'Sab'];
  var HARI_P = ['Minggu', 'Senin', 'Selasa', 'Rabu', 'Kamis', 'Jumat', 'Sabtu'];
  var BULAN_P = ['Januari', 'Februari', 'Maret', 'April', 'Mei', 'Juni', 'Juli', 'Agustus', 'September', 'Oktober', 'November', 'Desember'];
  var WARNA_AVATAR = ['#059669', '#0d9488', '#0284c7', '#65a30d', '#475569', '#0f766e', '#0369a1', '#15803d', '#0e7490', '#334155'];
  var AVATAR_SOFT = [
    ['#ecfdf5', '#047857'], ['#f0fdfa', '#0f766e'], ['#f0f9ff', '#0369a1'],
    ['#f7fee7', '#3f6212'], ['#f1f5f9', '#334155'], ['#ecfeff', '#0e7490']
  ];
  function avatarPair(k) {
    var s = String((k && (k.id || k.nama)) || '');
    var h = 0;
    for (var i = 0; i < s.length; i++) h = (h * 31 + s.charCodeAt(i)) % 997;
    return AVATAR_SOFT[h % AVATAR_SOFT.length];
  }
  var kurangGerak = typeof matchMedia === 'function' ? matchMedia('(prefers-reduced-motion: reduce)').matches : false;
  function tglPanjang(d) { return HARI_P[d.getDay()] + ', ' + d.getDate() + ' ' + BULAN_P[d.getMonth()] + ' ' + d.getFullYear(); }
  function tglPendek(k) { var d = dariKunci(k); return d.getDate() + ' ' + BULAN_P[d.getMonth()].slice(0, 3); }
  function tglPendekTahun(k) { var d = dariKunci(k); return d.getDate() + ' ' + BULAN_P[d.getMonth()].slice(0, 3) + ' ' + d.getFullYear(); }
  function inisial(n) { return String(n || '?').trim().split(/\s+/).slice(0, 2).map(function (s) { return s[0]; }).join('').toUpperCase(); }

  // ---------- Tema Terang & Gelap ----------
  var FONT_OK = ['Plus Jakarta Sans', 'Inter', 'Poppins', 'DM Sans', 'Space Grotesk', 'Nunito'];
  function setMode(m) {
    if (m === 'auto') m = matchMedia('(prefers-color-scheme: dark)').matches ? 'gelap' : 'terang';
    document.documentElement.setAttribute('data-mode', m);
    document.documentElement.classList.toggle('dark', m === 'gelap');
    try { localStorage.setItem(MODE_KEY, m); } catch (e) {}
    perbaruiLabelTema();
  }
  function perbaruiLabelTema() {
    var gelap = document.documentElement.classList.contains('dark');
    $$('[data-tema-label]').forEach(function (el) { el.textContent = gelap ? 'Mode Terang' : 'Mode Gelap'; });
    ['#btnTemaApp use', '#btnTemaMobile use'].forEach(function (sel) {
      var u = $(sel); if (u) u.setAttribute('href', gelap ? '#i-matahari' : '#i-bulan');
    });
  }
  function toggleTema() {
    setMode(document.documentElement.classList.contains('dark') ? 'terang' : 'gelap');
  }
  function terapkanTema(t) {
    var st = document.documentElement.style;
    if (t.utama) st.setProperty('--tema-utama', t.utama);
    if (t.aksen) st.setProperty('--tema-aksen', t.aksen);
    if (t.font) {
      var f = String(t.font).split(',')[0].replace(/["']/g, '').trim();
      st.setProperty('--tema-font', '"' + f + '", system-ui, sans-serif');
      var l = $('#fontTema');
      if (l && FONT_OK.indexOf(f) >= 0) l.href = 'https://fonts.googleapis.com/css2?family=' + f.replace(/ /g, '+') + ':wght@400;500;600;700;800&display=swap';
    }
    if (t.mode) setMode(t.mode);
    if (t.nama) { NAMA_TEMA = t.nama; $$('[data-tema-nama]').forEach(function (e) { e.textContent = t.nama; }); }
  }
  window.addEventListener('message', function (e) { if (e.data && e.data.tipe === 'tema') terapkanTema(e.data); });

  // ---------- Data ----------
  function dataKosong() {
    return {
      versi: VERSI, contoh: false,
      kantor: { lat: null, lng: null, radius: 100, pakai: false, wajib: false },
      selfie: { pakai: false, wajib: false },
      pinAdmin: '',
      uang: { makan: 25000, lembur: 20000, potTelat: 10000, potAlpa: 75000, minLembur: 30 },
      shift: [
        { id: 'pagi', nama: 'Pagi', masuk: '08:00', pulang: '16:00', toleransi: 10, ikon: 'pagi' },
        { id: 'siang', nama: 'Siang', masuk: '13:00', pulang: '21:00', toleransi: 10, ikon: 'siang' },
        { id: 'malam', nama: 'Malam', masuk: '21:00', pulang: '05:00', toleransi: 15, ikon: 'malam' }
      ],
      karyawan: [], absen: [], izin: []
    };
  }
  function semai(s) { return function () { s = (s * 16807) % 2147483647; return (s - 1) / 2147483646; }; }
  function jadwalMasuk(tgl, sh) { var d = dariKunci(tgl); d.setMinutes(keMenit(sh.masuk)); return d; }
  function jadwalPulang(tgl, sh) { var d = dariKunci(tgl), m = keMenit(sh.pulang); if (m <= keMenit(sh.masuk)) m += 1440; d.setMinutes(m); return d; }
  function hitungLembur(rec, minL) {
    if (!rec.pulang) return 0;
    var lebih = Math.round((new Date(rec.pulang) - jadwalPulang(rec.tgl, rec.jadwal)) / 60e3);
    return lebih >= (minL || 0) ? lebih : 0;
  }
  function dataContoh() {
    var d = dataKosong(), acak = semai(20261107), kini = new Date();
    d.contoh = true; d.pinAdmin = '1234';
    d.kantor = { lat: -6.9175, lng: 107.6191, radius: 150, pakai: true, wajib: false };
    var orang = [
      ['Rina Wulandari', 'Kasir', 'pagi', '1111'], ['Dimas Pratama', 'Barista', 'pagi', '2222'], ['Siti Nurhaliza', 'Admin Gudang', 'pagi', '3333'],
      ['Agus Setiawan', 'Kurir', 'pagi', '4444'], ['Putri Maharani', 'Kasir', 'siang', '5555'], ['Fajar Nugroho', 'Barista', 'siang', '6666'],
      ['Wahyu Hidayat', 'Satpam', 'malam', '7777'], ['Laras Ayuningtyas', 'Keuangan', 'pagi', '8888'], ['Bayu Saputra', 'Staf Toko', 'siang', '9999']
    ];
    var mulai = new Date(kini.getFullYear(), kini.getMonth() - 1, 1);
    d.karyawan = orang.map(function (o, i) {
      return { id: 'k' + (i + 1), nama: o[0], jabatan: o[1], shift: o[2], pin: o[3], hariKerja: o[2] === 'malam' ? [0, 1, 2, 3, 4, 5] : [1, 2, 3, 4, 5, 6], aktif: true, warna: WARNA_AVATAR[i % WARNA_AVATAR.length], mulai: kunciTgl(mulai) };
    });
    var hariIni = kunciTgl(kini), menitKini = kini.getHours() * 60 + kini.getMinutes();
    d.karyawan.forEach(function (k, ki) {
      var sh = d.shift.filter(function (s) { return s.id === k.shift; })[0];
      for (var t = new Date(mulai); kunciTgl(t) <= hariIni; t = tambahHari(t, 1)) {
        var kt = kunciTgl(t);
        if (k.hariKerja.indexOf(t.getDay()) < 0) continue;
        var r = acak(), hari0 = kt === hariIni;
        if (hari0 && keMenit(sh.masuk) - 25 > menitKini) continue;
        if (hari0 && ki === 3) continue;
        if (!hari0 && r < 0.035) continue;
        if (!hari0 && r < 0.09) {
          var jenis = r < 0.055 ? 'sakit' : r < 0.075 ? 'izin' : 'cuti';
          d.izin.push({ id: uid(), kid: k.id, jenis: jenis, dari: kt, sampai: kt, alasan: jenis === 'sakit' ? 'Demam, ada surat dokter' : jenis === 'izin' ? 'Urusan keluarga' : 'Cuti tahunan', status: 'disetujui', t: tambahHari(t, -2).toISOString() });
          continue;
        }
        var telat = acak() < 0.16;
        var geser = telat ? sh.toleransi + 2 + Math.floor(acak() * 30) : -Math.floor(acak() * 22);
        var masuk = new Date(t); masuk.setHours(0, keMenit(sh.masuk) + geser, Math.floor(acak() * 59), 0);
        if (hari0 && masuk > kini) masuk = new Date(kini.getTime() - 60e3 * (5 + ki));
        var rec = { id: uid() + ki, kid: k.id, tgl: kt, masuk: masuk.toISOString(), pulang: null, telat: 0, lembur: 0, jadwal: { masuk: sh.masuk, pulang: sh.pulang }, lokasi: { lat: d.kantor.lat + (acak() - .5) * .0012, lng: d.kantor.lng + (acak() - .5) * .0012, jarak: Math.round(10 + acak() * 70) }, foto: false, sumber: acak() < .6 ? 'kiosk' : 'hp' };
        var tl = Math.round((masuk - jadwalMasuk(kt, sh)) / 60e3); rec.telat = tl > sh.toleransi ? tl : 0;
        var pul = jadwalPulang(kt, sh), ext = acak() < 0.2 ? 35 + Math.floor(acak() * 110) : Math.floor(acak() * 14) - 4;
        var p = new Date(pul.getTime() + ext * 60e3);
        if (p < kini) { rec.pulang = p.toISOString(); rec.lembur = hitungLembur(rec, d.uang.minLembur); }
        d.absen.push(rec);
      }
    });
    var bsk = function (n) { return kunciTgl(tambahHari(kini, n)); };
    d.izin.push({ id: uid(), kid: 'k5', jenis: 'cuti', dari: bsk(3), sampai: bsk(5), alasan: 'Pulang kampung, nikahan kakak', status: 'menunggu', t: tambahHari(kini, -1).toISOString() });
    d.izin.push({ id: uid(), kid: 'k2', jenis: 'izin', dari: bsk(1), sampai: bsk(1), alasan: 'Antar ibu kontrol ke rumah sakit', status: 'menunggu', t: new Date(kini.getTime() - 3 * 3600e3).toISOString() });
    d.izin.push({ id: uid(), kid: 'k7', jenis: 'sakit', dari: bsk(0), sampai: bsk(1), alasan: 'Tipes, istirahat 2 hari', status: 'menunggu', t: new Date(kini.getTime() - 5 * 3600e3).toISOString() });
    d.izin.push({ id: uid(), kid: 'k9', jenis: 'cuti', dari: bsk(-6), sampai: bsk(-5), alasan: 'Liburan keluarga', status: 'ditolak', t: tambahHari(kini, -10).toISOString() });
    return d;
  }

  var D;
  function muat() {
    var s = null;
    try { s = JSON.parse(localStorage.getItem(KUNCI)); } catch (e) { s = null; }
    if (!s || typeof s !== 'object' || !Array.isArray(s.karyawan)) { D = dataContoh(); simpan(); return; }
    var k = dataKosong();
    Object.keys(k).forEach(function (x) { if (s[x] === undefined) s[x] = k[x]; });
    ['kantor', 'selfie', 'uang'].forEach(function (x) { Object.keys(k[x]).forEach(function (y) { if (s[x][y] === undefined) s[x][y] = k[x][y]; }); });
    D = s;
  }
  function simpan() {
    try { localStorage.setItem(KUNCI, JSON.stringify(D)); }
    catch (e) { toast('Penyimpanan penuh — backup lalu hapus data lama'); }
  }
  function perangkat() { try { return localStorage.getItem(KUNCI_PERANGKAT); } catch (e) { return null; } }
  function setPerangkat(id) { try { localStorage.setItem(KUNCI_PERANGKAT, id); } catch (e) {} }

  // ---------- Foto selfie (IndexedDB ±10 KB) ----------
  var idb = null;
  function bukaIdb() {
    if (idb) return idb;
    idb = new Promise(function (ok, gagal) {
      if (!window.indexedDB) return gagal(new Error('IndexedDB tidak ada'));
      var r = indexedDB.open('absensiKaryawanFoto', 1);
      r.onupgradeneeded = function () { r.result.createObjectStore('foto'); };
      r.onsuccess = function () { ok(r.result); };
      r.onerror = function () { gagal(r.error); };
    });
    return idb;
  }
  function fotoSimpan(id, data) { return bukaIdb().then(function (db) { return new Promise(function (ok, g) { var tx = db.transaction('foto', 'readwrite'); tx.objectStore('foto').put(data, id); tx.oncomplete = ok; tx.onerror = function () { g(tx.error); }; }); }); }
  function fotoAmbil(id) { return bukaIdb().then(function (db) { return new Promise(function (ok) { var q = db.transaction('foto').objectStore('foto').get(id); q.onsuccess = function () { ok(q.result || null); }; q.onerror = function () { ok(null); }; }); }).catch(function () { return null; }); }
  function fotoSemua() { return bukaIdb().then(function (db) { return new Promise(function (ok) { var hasil = {}, q = db.transaction('foto').objectStore('foto').openCursor(); q.onsuccess = function () { var c = q.result; if (c) { hasil[c.key] = c.value; c.continue(); } else ok(hasil); }; q.onerror = function () { ok(hasil); }; }); }).catch(function () { return {}; }); }
  function fotoBersihkan() { return bukaIdb().then(function (db) { return new Promise(function (ok) { var tx = db.transaction('foto', 'readwrite'); tx.objectStore('foto').clear(); tx.oncomplete = ok; tx.onerror = ok; }); }).catch(function () {}); }

  // ---------- Hitungan ----------
  function karyawan(id) { return D.karyawan.filter(function (k) { return k.id === id; })[0]; }
  function aktif() { return D.karyawan.filter(function (k) { return k.aktif !== false; }); }
  function shiftDari(k) { return D.shift.filter(function (s) { return s.id === (k && k.shift); })[0] || D.shift[0]; }
  function absenTgl(kid, tgl) { return D.absen.filter(function (a) { return a.kid === kid && a.tgl === tgl; })[0]; }
  function absenTerbuka(kid) {
    var kini = Date.now();
    return D.absen.filter(function (a) { return a.kid === kid && !a.pulang && kini - new Date(a.masuk) < 20 * 3600e3; })[0];
  }
  function izinPada(kid, tgl, semua) {
    return D.izin.filter(function (z) { return z.kid === kid && (semua || z.status === 'disetujui') && z.dari <= tgl && z.sampai >= tgl; })[0];
  }
  function statusHari(k, tgl) {
    var a = absenTgl(k.id, tgl);
    if (a) return a.telat > 0 ? 'telat' : 'hadir';
    var z = izinPada(k.id, tgl);
    if (z) return z.jenis;
    var hariIni = kunciTgl(new Date());
    if (k.mulai && tgl < k.mulai) return '';
    if (tgl > hariIni) return 'nanti';
    if ((k.hariKerja || [1, 2, 3, 4, 5, 6]).indexOf(dariKunci(tgl).getDay()) < 0) return 'libur';
    if (tgl === hariIni) return 'belum';
    return 'alpa';
  }
  var LABEL = { hadir: 'Hadir', telat: 'Telat', izin: 'Izin', sakit: 'Sakit', cuti: 'Cuti', alpa: 'Alpa', libur: 'Libur', belum: 'Belum absen', nanti: '' };
  function rekapBulan(k, th, bl) {
    var r = { hadir: 0, telat: 0, izin: 0, sakit: 0, cuti: 0, alpa: 0, libur: 0, lembur: 0, telatMnt: 0, kerja: 0 };
    var akhir = new Date(th, bl + 1, 0).getDate();
    for (var i = 1; i <= akhir; i++) {
      var tgl = th + '-' + dua(bl + 1) + '-' + dua(i), s = statusHari(k, tgl);
      if (s === 'hadir' || s === 'telat') { r.hadir++; var a = absenTgl(k.id, tgl); r.lembur += a.lembur || 0; if (s === 'telat') { r.telat++; r.telatMnt += a.telat; } }
      else if (r[s] !== undefined) r[s]++;
      if (s && s !== 'libur' && s !== 'nanti') r.kerja++;
    }
    var u = D.uang;
    r.tunjangan = r.hadir * u.makan + Math.round(r.lembur / 60 * u.lembur);
    r.potongan = r.telat * u.potTelat + r.alpa * u.potAlpa;
    r.bersih = r.tunjangan - r.potongan;
    return r;
  }
  function jarakMeter(a, b) {
    var R = 6371000, rad = Math.PI / 180, dLat = (b.lat - a.lat) * rad, dLng = (b.lng - a.lng) * rad;
    var h = Math.sin(dLat / 2) * Math.sin(dLat / 2) + Math.cos(a.lat * rad) * Math.cos(b.lat * rad) * Math.sin(dLng / 2) * Math.sin(dLng / 2);
    return Math.round(2 * R * Math.asin(Math.sqrt(h)));
  }

  // ---------- Komponen kecil & Custom Non-Native Dropdowns/Pickers ----------
  function avatar(k, cls) {
    var f = k.foto || KONFIG.fotoKaryawanBawaan;
    var p = avatarPair(k);
    return '<span class="avatar ' + (cls || '') + '" style="background:' + p[0] + ';color:' + p[1] + '" aria-hidden="true">' + esc(inisial(k.nama)) + (f ? '<img src="' + esc(f) + '" alt="" onerror="this.style.display=\'none\'">' : '') + '</span>';
  }
  function kecilkanFoto(file) {
    return new Promise(function (ok, gagal) {
      var r = new FileReader();
      r.onload = function () {
        var im = new Image();
        im.onload = function () {
          var sk = Math.min(1, KONFIG.fotoMaksPx / Math.max(im.width, im.height)), c = document.createElement('canvas');
          c.width = Math.round(im.width * sk); c.height = Math.round(im.height * sk);
          c.getContext('2d').drawImage(im, 0, 0, c.width, c.height);
          ok(c.toDataURL('image/jpeg', 0.8));
        };
        im.onerror = gagal; im.src = r.result;
      };
      r.onerror = gagal; r.readAsDataURL(file);
    });
  }
  function chip(s) { return s ? '<span class="status st-' + s + '">' + esc(LABEL[s] || s) + '</span>' : ''; }
  var tToast;
  function toast(t) {
    var el = $('#toast'); if (!el) return;
    el.textContent = t; el.classList.add('tampil');
    clearTimeout(tToast);
    tToast = setTimeout(function () { el.classList.remove('tampil'); }, 2600);
  }
  var WARNA_ST = { hadir: '#10b981', telat: '#f59e0b', izin: '#3b82f6', sakit: '#8b5cf6', cuti: '#06b6d4', alpa: '#ef4444', belum: '#94a3b8', libur: '#cbd5e1' };
  function donat(svg, bagian, total, angkaTeks, ket) {
    if (!svg) return;
    var C = 2 * Math.PI * 48, off = 0, html = '<circle class="dasar" cx="60" cy="60" r="48"/>';
    bagian.forEach(function (b) {
      if (!b.n || !total) return;
      var pj = b.n / total * C, celah = bagian.filter(function (x) { return x.n; }).length > 1 ? 2.5 : 0;
      html += '<circle class="seg-d" cx="60" cy="60" r="48" stroke="' + b.warna + '" stroke-dasharray="' + (kurangGerak ? Math.max(0, pj - celah) : 0) + ' ' + C + '" data-pj="' + Math.max(0, pj - celah) + '" stroke-dashoffset="' + (-off) + '" transform="rotate(-90 60 60)"/>';
      off += pj;
    });
    html += '<text class="angka" x="60" y="64">' + esc(angkaTeks) + '</text><text class="ket" x="60" y="80">' + esc(ket) + '</text>';
    svg.innerHTML = html;
    if (!kurangGerak && typeof requestAnimationFrame === 'function') {
      requestAnimationFrame(function () {
        requestAnimationFrame(function () {
          $$('.seg-d', svg).forEach(function (c) { c.setAttribute('stroke-dasharray', c.getAttribute('data-pj') + ' ' + C); });
        });
      });
    }
  }
  function legenda(ul, bagian, total) {
    if (!ul) return;
    ul.innerHTML = bagian.map(function (b) {
      var pct = total ? Math.round(b.n / total * 100) : 0;
      return '<li><i class="titik" style="background:' + b.warna + '"></i><span>' + esc(b.label) + '</span><b class="text-slate-900 tabular-nums dark:text-white">' + b.n + '</b><span class="batang"><i style="width:' + pct + '%;background:' + b.warna + '"></i></span></li>';
    }).join('');
  }

  function tutupDropdown(kecuali) {
    $$('.dd.buka').forEach(function (d) {
      if (d === kecuali) return;
      d.classList.remove('buka');
      var m = $('.dd-menu', d), b = $('.dd-btn', d);
      if (m) m.hidden = true;
      if (b) b.setAttribute('aria-expanded', 'false');
    });
  }
  function setDropdown(id, val, root) {
    var inp = $('#' + id, root); if (!inp) return;
    var dd = inp.closest('.dd'); if (!dd) return;
    inp.value = val;
    var aktifBtn = null;
    $$('.dd-opt', dd).forEach(function (o) {
      var eq = o.dataset.val === String(val);
      o.classList.toggle('aktif', eq);
      if (eq) aktifBtn = o;
    });
    var lbl = $('.dd-label', dd);
    if (lbl && aktifBtn) lbl.textContent = aktifBtn.getAttribute('data-label') || aktifBtn.textContent;
    if (id === 'pilihOrang') {
      var dot = $('#pilihOrangDot');
      var k = karyawan(val);
      if (dot && k) {
        var pair = avatarPair(k);
        dot.textContent = inisial(k.nama);
        dot.style.background = pair[0];
        dot.style.color = pair[1];
      }
    }
  }
  function buildDropdown(id, opsi, val, up) {
    var cur = opsi.filter(function (o) { return String(o.val) === String(val); })[0] || opsi[0] || { val: '', label: 'Pilih' };
    return '<div class="dd relative" data-dd="' + id + '">' +
      '<input type="hidden" id="' + id + '" value="' + esc(cur.val) + '">' +
      '<button type="button" class="dd-btn flex h-11 w-full items-center justify-between gap-2 rounded-xl border border-slate-200 bg-slate-50 px-3 text-sm font-semibold text-slate-800 transition hover:border-emerald-500 dark:border-slate-700 dark:bg-slate-950 dark:text-slate-100" aria-haspopup="listbox" aria-expanded="false">' +
      '<span class="dd-label truncate">' + esc(cur.label) + '</span><svg class="dd-chev h-4 w-4 shrink-0 text-slate-400 transition-transform"><use href="#i-chev"/></svg></button>' +
      '<div class="dd-menu absolute left-0 ' + (up ? 'bottom-full mb-1.5' : 'top-full mt-1.5') + ' z-50 max-h-52 w-full overflow-y-auto rounded-2xl border border-slate-200 bg-white p-1.5 shadow-2xl dark:border-slate-700 dark:bg-slate-900" hidden role="listbox">' +
      opsi.map(function (o) {
        var on = String(o.val) === String(cur.val);
        return '<button type="button" class="dd-opt' + (on ? ' aktif' : '') + '" data-val="' + esc(o.val) + '" data-label="' + esc(o.label) + '">' +
          '<span class="flex min-w-0 flex-1 items-center justify-between gap-2"><span class="truncate">' + esc(o.label) + '</span>' +
          (o.hint ? '<small class="shrink-0 text-[11px] font-medium text-slate-400">' + esc(o.hint) + '</small>' : '') +
          '</span></button>';
      }).join('') +
      '</div></div>';
  }
  function buildDateDropdown(id, ymdVal, alignRight) {
    var v = ymdVal || kunciTgl(new Date());
    return '<div class="dd dd-date relative" data-dp="' + id + '">' +
      '<input type="hidden" id="' + id + '" value="' + esc(v) + '">' +
      '<button type="button" class="dd-btn flex h-11 w-full items-center justify-between gap-2 rounded-xl border border-slate-200 bg-slate-50 px-3 text-sm font-semibold text-slate-800 transition hover:border-emerald-500 dark:border-slate-700 dark:bg-slate-950 dark:text-slate-100" aria-haspopup="dialog" aria-expanded="false">' +
      '<span class="dd-label truncate tabular-nums">' + esc(tglPendekTahun(v)) + '</span><svg class="h-4 w-4 shrink-0 text-emerald-600 dark:text-emerald-400"><use href="#i-kal"/></svg></button>' +
      '<div class="dd-menu dp-pop absolute ' + (alignRight ? 'right-0' : 'left-0') + ' top-full z-50 mt-1.5 w-[min(276px,calc(100vw-48px))] rounded-2xl border border-slate-200 bg-white p-3 shadow-2xl dark:border-slate-700 dark:bg-slate-900" hidden role="dialog" aria-label="Pilih tanggal"></div>' +
      '</div>';
  }
  function initDatePickers(root, onPick) {
    $$('[data-dp]', root).forEach(function (dd) {
      var id = dd.dataset.dp, inp = $('#' + id, dd), lbl = $('.dd-label', dd), pop = $('.dp-pop', dd);
      if (!inp || !pop) return;
      var curD = dariKunci(inp.value || kunciTgl(new Date()));
      var viewTh = curD.getFullYear(), viewBl = curD.getMonth();
      function gambar() {
        var awal = new Date(viewTh, viewBl, 1), startOffset = (awal.getDay() + 6) % 7;
        var daysInMonth = new Date(viewTh, viewBl + 1, 0).getDate(), hariIni = kunciTgl(new Date()), terpilih = inp.value;
        var html = '<div class="mb-2 flex items-center justify-between gap-1">' +
          '<button type="button" class="grid h-8 w-8 place-items-center rounded-xl text-slate-500 transition hover:bg-slate-100 dark:text-slate-300 dark:hover:bg-slate-800" data-dp-nav="-1" aria-label="Bulan sebelumnya"><svg class="h-4 w-4"><use href="#i-kiri"/></svg></button>' +
          '<b class="text-xs font-extrabold text-slate-900 dark:text-white">' + BULAN_P[viewBl] + ' ' + viewTh + '</b>' +
          '<button type="button" class="grid h-8 w-8 place-items-center rounded-xl text-slate-500 transition hover:bg-slate-100 dark:text-slate-300 dark:hover:bg-slate-800" data-dp-nav="1" aria-label="Bulan berikutnya"><svg class="h-4 w-4"><use href="#i-kanan"/></svg></button></div>' +
          '<div class="mb-1 grid grid-cols-7 text-center text-[10px] font-bold uppercase text-slate-400"><span>Sn</span><span>Sl</span><span>Rb</span><span>Km</span><span>Jm</span><span>Sb</span><span>Mg</span></div>' +
          '<div class="grid grid-cols-7 gap-0.5">';
        for (var i = 0; i < startOffset; i++) {
          var prevD = new Date(viewTh, viewBl, -(startOffset - 1 - i));
          var pk = kunciTgl(prevD);
          html += '<button type="button" class="dp-day luar' + (pk === terpilih ? ' aktif' : '') + '" data-dp-tgl="' + pk + '">' + prevD.getDate() + '</button>';
        }
        for (var d = 1; d <= daysInMonth; d++) {
          var k = viewTh + '-' + dua(viewBl + 1) + '-' + dua(d);
          html += '<button type="button" class="dp-day' + (k === terpilih ? ' aktif' : '') + (k === hariIni ? ' kini' : '') + '" data-dp-tgl="' + k + '">' + d + '</button>';
        }
        html += '</div>';
        pop.innerHTML = html;
        $$('[data-dp-nav]', pop).forEach(function (b) {
          b.onclick = function (e) {
            e.stopPropagation();
            var dt = new Date(viewTh, viewBl + (+b.dataset.dpNav), 1);
            viewTh = dt.getFullYear(); viewBl = dt.getMonth();
            gambar();
          };
        });
        $$('[data-dp-tgl]', pop).forEach(function (b) {
          b.onclick = function (e) {
            e.stopPropagation();
            var val = b.dataset.dpTgl;
            inp.value = val;
            if (lbl) lbl.textContent = tglPendekTahun(val);
            var dt = dariKunci(val); viewTh = dt.getFullYear(); viewBl = dt.getMonth();
            var btn = $('.dd-btn', dd); if (btn) btn.removeAttribute('aria-invalid');
            tutupDropdown();
            gambar();
            if (onPick) onPick(id, val);
          };
        });
      }
      gambar();
      dd._refreshDate = function (newVal) {
        inp.value = newVal;
        if (lbl) lbl.textContent = tglPendekTahun(newVal);
        var dt = dariKunci(newVal); viewTh = dt.getFullYear(); viewBl = dt.getMonth();
        gambar();
      };
    });
  }
  function buildTimeDropdown(id, hhmmVal, alignRight) {
    var v = /^\d{2}:\d{2}$/.test(hhmmVal || '') ? hhmmVal : '08:00';
    return '<div class="dd dd-time relative" data-tp="' + id + '">' +
      '<input type="hidden" id="' + id + '" value="' + esc(v) + '">' +
      '<button type="button" class="dd-btn flex h-11 w-full items-center justify-between gap-2 rounded-xl border border-slate-200 bg-slate-50 px-3 text-sm font-semibold tabular-nums text-slate-800 transition hover:border-emerald-500 dark:border-slate-700 dark:bg-slate-950 dark:text-slate-100" aria-haspopup="dialog" aria-expanded="false">' +
      '<span class="dd-label">' + esc(v) + '</span><svg class="h-4 w-4 shrink-0 text-emerald-600 dark:text-emerald-400"><use href="#i-jam"/></svg></button>' +
      '<div class="dd-menu tp-pop absolute ' + (alignRight ? 'right-0' : 'left-0') + ' top-full z-50 mt-1.5 w-[min(232px,calc(100vw-48px))] rounded-2xl border border-slate-200 bg-white p-3 shadow-2xl dark:border-slate-700 dark:bg-slate-900" hidden role="dialog" aria-label="Pilih waktu"></div>' +
      '</div>';
  }
  function initTimePickers(root) {
    $$('[data-tp]', root).forEach(function (dd) {
      var id = dd.dataset.tp, inp = $('#' + id, dd), lbl = $('.dd-label', dd), pop = $('.tp-pop', dd);
      if (!inp || !pop) return;
      function gambar() {
        var cur = (inp.value || '08:00').split(':'), jam = cur[0] || '08', mnt = cur[1] || '00';
        var jams = []; for (var h = 0; h < 24; h++) jams.push(dua(h));
        var mnts = ['00', '05', '10', '15', '20', '25', '30', '35', '40', '45', '50', '55'];
        if (mnts.indexOf(mnt) < 0) mnts.push(mnt);
        mnts.sort();
        var presets = ['07:00', '08:00', '09:00', '13:00', '17:00', '21:00'];
        pop.innerHTML =
          '<div class="mb-2 flex flex-wrap gap-1">' +
          presets.map(function (p) { return '<button type="button" data-tp-preset="' + p + '" class="rounded-lg border px-2 py-1 text-[11px] font-bold tabular-nums transition ' + (inp.value === p ? 'border-emerald-600 bg-emerald-600 text-white' : 'border-slate-200 bg-slate-50 text-slate-600 hover:border-emerald-500 dark:border-slate-700 dark:bg-slate-800 dark:text-slate-300') + '">' + p + '</button>'; }).join('') +
          '</div>' +
          '<div class="grid grid-cols-2 gap-2 border-t border-slate-100 pt-2 dark:border-slate-800">' +
          '<div><p class="mb-1 text-center text-[10px] font-bold uppercase text-slate-400">Jam</p><div class="max-h-36 space-y-0.5 overflow-y-auto">' +
          jams.map(function (j) { return '<button type="button" class="tp-cell' + (j === jam ? ' aktif' : '') + '" data-tp-jam="' + j + '">' + j + '</button>'; }).join('') +
          '</div></div>' +
          '<div><p class="mb-1 text-center text-[10px] font-bold uppercase text-slate-400">Menit</p><div class="max-h-36 space-y-0.5 overflow-y-auto">' +
          mnts.map(function (m) { return '<button type="button" class="tp-cell' + (m === mnt ? ' aktif' : '') + '" data-tp-mnt="' + m + '">' + m + '</button>'; }).join('') +
          '</div></div></div>' +
          '<button type="button" data-tp-ok="1" class="mt-2.5 w-full rounded-xl bg-emerald-600 py-1.5 text-xs font-bold text-white transition hover:bg-emerald-500">Terapkan (' + esc(inp.value) + ')</button>';

        $$('[data-tp-preset]', pop).forEach(function (b) {
          b.onclick = function (e) {
            e.stopPropagation();
            inp.value = b.dataset.tpPreset;
            if (lbl) lbl.textContent = inp.value;
            gambar();
            tutupDropdown();
          };
        });
        $$('[data-tp-jam]', pop).forEach(function (b) {
          b.onclick = function (e) {
            e.stopPropagation();
            var m = (inp.value || '08:00').split(':')[1] || '00';
            inp.value = b.dataset.tpJam + ':' + m;
            if (lbl) lbl.textContent = inp.value;
            gambar();
          };
        });
        $$('[data-tp-mnt]', pop).forEach(function (b) {
          b.onclick = function (e) {
            e.stopPropagation();
            var j = (inp.value || '08:00').split(':')[0] || '08';
            inp.value = j + ':' + b.dataset.tpMnt;
            if (lbl) lbl.textContent = inp.value;
            gambar();
          };
        });
        var okBtn = $('[data-tp-ok]', pop);
        if (okBtn) okBtn.onclick = function (e) { e.stopPropagation(); tutupDropdown(); };
      }
      gambar();
    });
  }
  function renderMonthPopover(popEl, dateObj, onSelect) {
    if (!popEl) return;
    var viewTh = dateObj.getFullYear();
    function gambar() {
      var html = '<div class="mb-2.5 flex items-center justify-between">' +
        '<button type="button" data-mb-yr="-1" class="grid h-8 w-8 place-items-center rounded-xl text-slate-500 hover:bg-slate-100 dark:text-slate-300 dark:hover:bg-slate-800" aria-label="Tahun sebelumnya"><svg class="h-4 w-4"><use href="#i-kiri"/></svg></button>' +
        '<b class="text-sm font-extrabold text-slate-900 tabular-nums dark:text-white">' + viewTh + '</b>' +
        '<button type="button" data-mb-yr="1" class="grid h-8 w-8 place-items-center rounded-xl text-slate-500 hover:bg-slate-100 dark:text-slate-300 dark:hover:bg-slate-800" aria-label="Tahun berikutnya"><svg class="h-4 w-4"><use href="#i-kanan"/></svg></button></div>' +
        '<div class="grid grid-cols-3 gap-1.5">';
      for (var m = 0; m < 12; m++) {
        var on = viewTh === dateObj.getFullYear() && m === dateObj.getMonth();
        html += '<button type="button" data-mb-bl="' + m + '" class="rounded-xl py-2 text-xs font-bold transition ' + (on ? 'bg-emerald-600 text-white' : 'bg-slate-50 text-slate-700 hover:bg-emerald-50 hover:text-emerald-700 dark:bg-slate-800 dark:text-slate-200 dark:hover:bg-emerald-950/60 dark:hover:text-emerald-300') + '">' + BULAN_P[m].slice(0, 3) + '</button>';
      }
      html += '</div>';
      popEl.innerHTML = html;
      $$('[data-mb-yr]', popEl).forEach(function (b) {
        b.onclick = function (e) { e.stopPropagation(); viewTh += (+b.dataset.mbYr); gambar(); };
      });
      $$('[data-mb-bl]', popEl).forEach(function (b) {
        b.onclick = function (e) {
          e.stopPropagation();
          tutupDropdown();
          onSelect(viewTh, +b.dataset.mbBl);
        };
      });
    }
    gambar();
  }

  // ---------- Dialog (Promise — bebas race condition saat chained dialog) ----------
  var dlg = $('#dlg'), dlgSelesai = null, saatTutup = null, dlgTutupTimer = null;
  function kelasBtn(k) {
    if (k === 'utama') return 'flex-1 rounded-xl bg-emerald-600 px-4 py-2.5 text-xs font-bold text-white shadow-sm transition hover:bg-emerald-500';
    if (k === 'hijau') return 'flex-1 rounded-xl bg-emerald-600 px-4 py-2.5 text-xs font-bold text-white shadow-sm transition hover:bg-emerald-500';
    if (k === 'bahaya') return 'flex-1 rounded-xl border border-red-200 bg-red-50 px-4 py-2.5 text-xs font-bold text-red-700 transition hover:bg-red-100 dark:border-red-900/60 dark:bg-red-950/50 dark:text-red-400';
    return 'flex-1 rounded-xl border border-slate-200 bg-white px-4 py-2.5 text-xs font-bold text-slate-700 transition hover:bg-slate-50 dark:border-slate-700 dark:bg-slate-800 dark:text-slate-200';
  }
  function dialog(judul, html, aksi, saatBuka) {
    return new Promise(function (ok) {
      clearTimeout(dlgTutupTimer);
      if (dlg.open) tutupDialog(null, true);
      tutupDropdown();
      $('#dlgJudul').textContent = judul;
      $('#dlgBadan').innerHTML = html;
      $('#dlgAksi').innerHTML = (aksi || []).map(function (a, i) {
        return '<button type="' + (a.submit ? 'submit' : 'button') + '" class="' + kelasBtn(a.kelas) + '" data-i="' + i + '">' + a.label + '</button>';
      }).join('');
      dlgSelesai = ok;
      $$('#dlgAksi button').forEach(function (b) {
        b.onclick = function (e) {
          e.preventDefault();
          var a = aksi[+b.getAttribute('data-i')];
          if (a.cek && a.cek() === false) return;
          tutupDialog(a.nilai === undefined ? true : (typeof a.nilai === 'function' ? a.nilai() : a.nilai));
        };
      });
      dlg.classList.remove('tutup');
      dlg.showModal();
      var badan = $('#dlgBadan');
      initTimePickers(badan);
      if (saatBuka) saatBuka(badan);
      var f = $('#dlgBadan input:not([type=hidden]):not([type=checkbox]), #dlgBadan textarea');
      if (f) setTimeout(function () { try { f.focus(); } catch (e) {} }, 40);
    });
  }
  function tutupDialog(nilai, langsung) {
    clearTimeout(dlgTutupTimer);
    var ok = dlgSelesai; dlgSelesai = null;
    if (saatTutup) { saatTutup(); saatTutup = null; }
    tutupDropdown();
    if (dlg.open) dlg.close();
    if (ok) ok(nilai);
    void langsung;
  }
  onEl('#dlgTutup', 'onclick', function () { tutupDialog(null); });
  if (dlg) {
    dlg.addEventListener('cancel', function (e) { e.preventDefault(); tutupDialog(null); });
    dlg.addEventListener('click', function (e) { if (e.target === dlg) tutupDialog(null); });
  }
  onEl('#dlgForm', 'onsubmit', function (e) { e.preventDefault(); var b = $('#dlgAksi button[type="submit"]'); if (b) b.click(); });

  // ---------- PIN ----------
  function pinPad(judul, k, pinBenar, petunjuk) {
    var isi = '';
    var html = '<div class="flex flex-col items-center gap-1.5 text-center">' +
      (k ? avatar(k, '!h-14 !w-14 !text-lg') + '<b class="text-sm font-bold text-slate-900 dark:text-white">' + esc(k.nama) + '</b><small class="text-xs text-slate-500 dark:text-slate-400">' + esc(k.jabatan || '') + '</small>'
        : '<span class="grid h-12 w-12 place-items-center rounded-2xl bg-emerald-50 text-emerald-600 dark:bg-emerald-950/60 dark:text-emerald-300"><svg><use href="#i-gembok"/></svg></span><b class="mt-1 text-sm font-bold">Masukkan PIN Admin</b>') +
      '</div>' +
      '<div class="pin-titik my-2 flex justify-center gap-3.5" id="pinTitik" aria-hidden="true">' + new Array(pinBenar.length + 1).join('<i></i>') + '</div>' +
      '<p class="sr" id="pinSr" aria-live="polite">0 dari ' + pinBenar.length + ' angka</p>' +
      '<p class="min-h-[18px] text-center text-xs font-bold text-red-600 dark:text-red-400" id="pinPesan">' + (petunjuk ? '<span class="font-medium text-slate-500 dark:text-slate-400">' + esc(petunjuk) + '</span>' : '') + '</p>' +
      '<div class="grid grid-cols-3 gap-2" id="pinPad">' + [1, 2, 3, 4, 5, 6, 7, 8, 9].map(function (n) { return '<button type="button" data-n="' + n + '" class="grid min-h-[52px] place-items-center rounded-2xl border border-slate-200 bg-slate-50 text-lg font-extrabold text-slate-800 transition hover:border-emerald-400 hover:bg-emerald-50 active:scale-95 dark:border-slate-700 dark:bg-slate-800 dark:text-slate-100 dark:hover:border-emerald-700 dark:hover:bg-emerald-950/50">' + n + '</button>'; }).join('') +
      '<span></span><button type="button" data-n="0" class="grid min-h-[52px] place-items-center rounded-2xl border border-slate-200 bg-slate-50 text-lg font-extrabold text-slate-800 transition hover:border-emerald-400 hover:bg-emerald-50 active:scale-95 dark:border-slate-700 dark:bg-slate-800 dark:text-slate-100 dark:hover:border-emerald-700 dark:hover:bg-emerald-950/50">0</button>' +
      '<button type="button" data-n="del" aria-label="Hapus angka" class="grid min-h-[52px] place-items-center rounded-2xl border border-slate-200 bg-slate-50 text-slate-600 transition hover:bg-slate-100 active:scale-95 dark:border-slate-700 dark:bg-slate-800 dark:text-slate-300"><svg><use href="#i-hapus-angka"/></svg></button></div>';
    return dialog(judul, html, [], function (badan) {
      function gambar() {
        $$('#pinTitik i', badan).forEach(function (t, i) { t.classList.toggle('isi', i < isi.length); });
        var sr = $('#pinSr', badan); if (sr) sr.textContent = isi.length + ' dari ' + pinBenar.length + ' angka';
      }
      function tekan(n) {
        if (n === 'del') { isi = isi.slice(0, -1); gambar(); return; }
        if (isi.length >= pinBenar.length) return;
        isi += n; gambar();
        if (isi.length === pinBenar.length) {
          if (isi === pinBenar) setTimeout(function () { tutupDialog(true); }, 120);
          else {
            var t = $('#pinTitik', badan); t.classList.add('salah');
            var p = $('#pinPesan', badan); if (p) p.textContent = 'PIN salah, coba lagi';
            setTimeout(function () { t.classList.remove('salah'); isi = ''; gambar(); }, 400);
          }
        }
      }
      $$('#pinPad button[data-n]', badan).forEach(function (b) { b.onclick = function () { tekan(b.getAttribute('data-n')); }; });
      var kb = function (e) { if (!dlg.open) return; if (/^\d$/.test(e.key)) { tekan(e.key); e.preventDefault(); } else if (e.key === 'Backspace') { tekan('del'); e.preventDefault(); } };
      document.addEventListener('keydown', kb);
      saatTutup = function () { document.removeEventListener('keydown', kb); };
    });
  }
  var sesiAdmin = DEMO;
  function perluAdmin() {
    if (!D.pinAdmin || sesiAdmin) return Promise.resolve(true);
    return pinPad('Khusus Admin', null, D.pinAdmin, D.contoh ? 'PIN demo: 1234' : '').then(function (ok) { if (ok) sesiAdmin = true; return !!ok; });
  }

  // ---------- Lokasi & selfie ----------
  function ambilLokasi() {
    return new Promise(function (ok) {
      if (!navigator.geolocation) return ok({ galat: 'Browser ini tidak mendukung lokasi' });
      navigator.geolocation.getCurrentPosition(
        function (p) { ok({ lat: p.coords.latitude, lng: p.coords.longitude, akurasi: Math.round(p.coords.accuracy) }); },
        function (e) { ok({ galat: e.code === 1 ? 'Izin lokasi ditolak' : 'Lokasi tidak ditemukan' }); },
        { enableHighAccuracy: true, timeout: 9000, maximumAge: 0 }
      );
    });
  }
  function ambilSelfie(wajib) {
    var stream = null;
    var html = '<div class="selfie" id="selfieBox"><p class="p-4 text-xs">Menyalakan kamera…</p></div><p class="text-xs text-slate-500 dark:text-slate-400">Foto disimpan ringkas (±10 KB) di perangkat ini.</p>';
    var aksi = [{
      label: 'Ambil Foto', kelas: 'utama',
      nilai: function () {
        var v = $('#selfieBox video'); if (!v || !v.videoWidth) return null;
        var c = document.createElement('canvas'), w = 180, h = Math.round(180 * 4 / 3); c.width = w; c.height = h;
        var x = c.getContext('2d'), sk = Math.max(w / v.videoWidth, h / v.videoHeight);
        x.translate(w, 0); x.scale(-1, 1);
        x.drawImage(v, (w - v.videoWidth * sk) / 2, (h - v.videoHeight * sk) / 2, v.videoWidth * sk, v.videoHeight * sk);
        return c.toDataURL('image/jpeg', 0.62);
      },
      cek: function () { var v = $('#selfieBox video'); if (!v || !v.videoWidth) { toast('Kamera belum siap'); return false; } }
    }];
    if (!wajib) aksi.unshift({ label: 'Lewati', nilai: 'lewati' });
    return dialog('Selfie Absen', html, aksi, function () {
      if (!navigator.mediaDevices || !navigator.mediaDevices.getUserMedia) {
        $('#selfieBox').innerHTML = '<p class="p-4 text-xs">Kamera tidak tersedia. ' + (wajib ? 'Hubungi admin.' : 'Silakan lewati.') + '</p>';
        return;
      }
      navigator.mediaDevices.getUserMedia({ video: { facingMode: 'user', width: { ideal: 480 } }, audio: false }).then(function (s) {
        stream = s;
        if (!dlg.open) { s.getTracks().forEach(function (t) { t.stop(); }); return; }
        $('#selfieBox').innerHTML = '<video autoplay playsinline muted></video><span class="bingkai"></span>';
        $('#selfieBox video').srcObject = s;
      }).catch(function () {
        $('#selfieBox').innerHTML = '<p class="p-4 text-xs">Kamera tidak bisa dibuka. ' + (wajib ? 'Izinkan kamera lalu coba lagi.' : 'Silakan lewati.') + '</p>';
      });
      saatTutup = function () { if (stream) stream.getTracks().forEach(function (t) { t.stop(); }); };
    });
  }

  // ---------- Alur absen ----------
  function prosesAbsen(kid, sumber) {
    var k = karyawan(kid); if (!k) { toast('Pilih karyawan dulu'); return Promise.resolve(); }
    var hariIni = kunciTgl(new Date()), terbuka = absenTerbuka(kid), sudah = absenTgl(kid, hariIni);
    if (!terbuka && sudah && sudah.pulang) { toast(k.nama.split(' ')[0] + ' sudah absen pulang hari ini'); return Promise.resolve(); }
    var pulang = !!terbuka, lokasi = null;
    var langkah = k.pin ? pinPad(pulang ? 'Check-out' : 'Check-in', k, String(k.pin), D.contoh ? 'PIN contoh: ' + k.pin : '') : Promise.resolve(true);
    return langkah.then(function (ok) {
      if (!ok) return null;
      if (!D.kantor.pakai) return true;
      toast('Mengambil lokasi…');
      return ambilLokasi().then(function (g) {
        if (g.galat) {
          if (D.kantor.wajib) {
            dialog('Lokasi Diperlukan', '<p class="text-xs leading-relaxed text-slate-600 dark:text-slate-300">' + esc(g.galat) + '. Absen ditolak karena kantor mewajibkan lokasi.</p>', [{ label: 'Mengerti', kelas: 'utama' }]);
            return null;
          }
          return true;
        }
        lokasi = { lat: +g.lat.toFixed(6), lng: +g.lng.toFixed(6), jarak: null };
        if (D.kantor.lat != null && D.kantor.lng != null) {
          lokasi.jarak = jarakMeter(lokasi, { lat: D.kantor.lat, lng: D.kantor.lng });
          if (D.kantor.wajib && lokasi.jarak > D.kantor.radius) {
            dialog('Di Luar Area Kantor', '<p class="text-xs leading-relaxed text-slate-600 dark:text-slate-300">Jarak Anda <b>' + lokasi.jarak.toLocaleString('id-ID') + ' m</b> dari kantor (batas ' + D.kantor.radius + ' m).</p>', [{ label: 'Mengerti', kelas: 'utama' }]);
            return null;
          }
        }
        return true;
      });
    }).then(function (ok) {
      if (!ok) return null;
      if (!D.selfie.pakai) return '';
      return ambilSelfie(D.selfie.wajib).then(function (f) { if (f === null) return null; return f === 'lewati' ? '' : f; });
    }).then(function (foto) {
      if (foto === null || foto === undefined) return;
      var kini = new Date(), rec;
      if (pulang) {
        rec = terbuka; rec.pulang = kini.toISOString(); rec.lembur = hitungLembur(rec, D.uang.minLembur);
        if (lokasi) rec.lokasiPulang = lokasi;
      } else {
        var sh = shiftDari(k), tgl = hariIni;
        var mM = keMenit(sh.masuk), mP = keMenit(sh.pulang), mK = kini.getHours() * 60 + kini.getMinutes();
        if (mP < mM && mK < mP) tgl = kunciTgl(tambahHari(kini, -1));
        if (absenTgl(kid, tgl)) { toast('Sudah check-in untuk ' + tglPendek(tgl)); return; }
        var tel = Math.round((kini - jadwalMasuk(tgl, sh)) / 60e3);
        rec = { id: uid(), kid: kid, tgl: tgl, masuk: kini.toISOString(), pulang: null, telat: tel > sh.toleransi ? tel : 0, lembur: 0, jadwal: { masuk: sh.masuk, pulang: sh.pulang }, lokasi: lokasi, foto: false, sumber: sumber };
        D.absen.push(rec);
      }
      var simpanFoto = foto ? fotoSimpan(rec.id + (pulang ? '-p' : ''), foto).then(function () { if (!pulang) rec.foto = true; else rec.fotoPulang = true; }).catch(function () { toast('Foto gagal disimpan'); }) : Promise.resolve();
      return simpanFoto.then(function () {
        simpan(); renderSemua();
        var telat = !pulang && rec.telat > 0;
        var sub = pulang ? 'Durasi kerja ' + durasi((new Date(rec.pulang) - new Date(rec.masuk)) / 60e3) + (rec.lembur ? ' · lembur ' + durasi(rec.lembur) : '') : telat ? 'Telat ' + rec.telat + ' menit dari jadwal ' + rec.jadwal.masuk : 'Tepat waktu. Selamat bekerja!';
        var html = '<div class="hasil flex flex-col items-center gap-2 py-2 text-center"><span class="centang' + (telat ? ' telat' : '') + '"><svg><use href="#i-cek"/></svg></span><p class="mt-1 text-4xl font-extrabold tracking-tight tabular-nums">' + jamDari(pulang ? rec.pulang : rec.masuk) + '</p><b class="text-base font-bold">' + (pulang ? 'Sampai jumpa besok, ' : 'Selamat bekerja, ') + esc(k.nama.split(' ')[0]) + '</b><p class="text-xs text-slate-500 dark:text-slate-400">' + esc(sub) + '</p>' +
          (lokasi && lokasi.jarak != null ? '<span class="status st-hadir mt-1">' + lokasi.jarak + ' m dari kantor</span>' : '') + '</div>';
        var p = dialog(pulang ? 'Check-out Tercatat' : 'Check-in Tercatat', html, [{ label: 'Selesai', kelas: 'utama' }]);
        if (sumber === 'kiosk') { var t = setTimeout(function () { if (dlg.open) tutupDialog(true); }, 3800); p.then(function () { clearTimeout(t); }); }
        return p;
      });
    });
  }

  // ---------- Navigasi ----------
  var HAL_ADMIN = ['rekap', 'karyawan', 'atur'];
  var halAktif = 'absen';
  function buka(h, lewatiKunci) {
    if (HAL_ADMIN.indexOf(h) >= 0 && !lewatiKunci && D.pinAdmin && !sesiAdmin) {
      perluAdmin().then(function (ok) { if (ok) buka(h, true); });
      return;
    }
    halAktif = h;
    tutupDropdown();
    $$('.hal').forEach(function (s) { s.hidden = s.id !== 'hal-' + h; });
    $$('.nav[data-hal]').forEach(function (b) {
      var on = b.getAttribute('data-hal') === h;
      b.classList.toggle('aktif', on);
      if (on) b.setAttribute('aria-current', 'page'); else b.removeAttribute('aria-current');
    });
    if (history.replaceState) try { history.replaceState(null, '', location.pathname + location.search + '#' + h); } catch (e) {}
    render(h);
    try { var m = $('#isi'); if (m) m.scrollTop = 0; if (window.scrollTo) window.scrollTo(0, 0); } catch (e) {}
  }
  function render(h) {
    ({ absen: renderAbsen, kalender: renderKalender, rekap: renderRekap, izin: renderIzin, karyawan: renderKaryawan, atur: renderAtur })[h]();
    renderLencana();
  }
  function renderSemua() { render(halAktif); var ks = $('#kiosk'); if (ks && !ks.hidden) renderKiosk(); }
  function renderLencana() {
    var n = D.izin.filter(function (z) { return z.status === 'menunggu'; }).length;
    ['#lencanaIzin', '#lencanaIzin2'].forEach(function (s) {
      var el = $(s); if (!el) return;
      el.hidden = !n; el.textContent = n;
      el.setAttribute('aria-label', n + ' pengajuan menunggu');
    });
  }

  // ---------- ABSEN ----------
  function sapaan() { var j = new Date().getHours(); return j < 11 ? 'Selamat pagi' : j < 15 ? 'Selamat siang' : j < 18 ? 'Selamat sore' : 'Selamat malam'; }
  function kidAbsen() { var p = perangkat(); if (p && karyawan(p) && karyawan(p).aktif !== false) return p; var a = aktif()[0]; return a ? a.id : null; }
  function renderAbsen() {
    var kid = kidAbsen(), k = karyawan(kid), daftar = aktif();
    var ddOrang = $('.dd[data-dd="pilihOrang"]');
    if (ddOrang) {
      var menu = $('.dd-menu', ddOrang);
      if (menu) menu.innerHTML = daftar.length
        ? daftar.map(function (x) {
            var p = avatarPair(x);
            return '<button type="button" class="dd-opt' + (x.id === kid ? ' aktif' : '') + '" data-val="' + x.id + '" data-label="' + esc(x.nama) + '">' +
              '<span class="flex min-w-0 flex-1 items-center gap-2.5">' +
              '<span class="grid h-6 w-6 shrink-0 place-items-center rounded-full border border-black/5 text-[10px] font-bold" style="background:' + p[0] + ';color:' + p[1] + '">' + esc(inisial(x.nama)) + '</span>' +
              '<span class="min-w-0 flex-1"><b class="block truncate text-xs font-bold">' + esc(x.nama) + '</b><small class="block truncate text-[10.5px] font-medium text-slate-400">' + esc(x.jabatan || 'Staf') + '</small></span>' +
              '</span></button>';
          }).join('')
        : '<div class="px-3 py-2 text-xs text-slate-400">Belum ada karyawan</div>';
      setDropdown('pilihOrang', kid || '');
    }
    $('#sapa').textContent = sapaan() + (k ? ', ' + k.nama.split(' ')[0] : '');
    var sh = shiftDari(k);
    $('#shiftChip').innerHTML = '<svg class="h-3.5 w-3.5 text-emerald-600 dark:text-emerald-400"><use href="#i-' + (sh.ikon === 'malam' ? 'bulan' : 'matahari') + '"/></svg><span>Shift ' + esc(sh.nama) + ' · ' + esc(sh.masuk) + '–' + esc(sh.pulang) + ' · toleransi ' + sh.toleransi + ' mnt</span>';
    var syarat = [];
    if (D.kantor.pakai) syarat.push('<span class="inline-flex items-center gap-1 rounded-full px-2.5 py-1 text-[11px] font-bold ' + (D.kantor.wajib ? 'bg-amber-50 text-amber-700 dark:bg-amber-950/60 dark:text-amber-300' : 'bg-emerald-50 text-emerald-700 dark:bg-emerald-950/60 dark:text-emerald-300') + '"><svg class="h-3.5 w-3.5"><use href="#i-pin"/></svg>' + (D.kantor.wajib ? 'Wajib dalam ' + D.kantor.radius + ' m' : 'Lokasi dicatat') + '</span>');
    if (D.selfie.pakai) syarat.push('<span class="inline-flex items-center gap-1 rounded-full px-2.5 py-1 text-[11px] font-bold ' + (D.selfie.wajib ? 'bg-amber-50 text-amber-700 dark:bg-amber-950/60 dark:text-amber-300' : 'bg-emerald-50 text-emerald-700 dark:bg-emerald-950/60 dark:text-emerald-300') + '"><svg class="h-3.5 w-3.5"><use href="#i-kamera"/></svg>' + (D.selfie.wajib ? 'Selfie wajib' : 'Selfie opsional') + '</span>');
    if (k && k.pin) syarat.push('<span class="inline-flex items-center gap-1 rounded-full bg-slate-100 px-2.5 py-1 text-[11px] font-bold text-slate-600 dark:bg-slate-800 dark:text-slate-300"><svg class="h-3.5 w-3.5"><use href="#i-gembok"/></svg>PIN pribadi</span>');
    $('#syarat').innerHTML = syarat.join('');
    renderTombol();
    renderTim();
  }
  function renderTombol() {
    var kid = kidAbsen(), k = karyawan(kid), b = $('#tombolAbsen');
    if (!b) return;
    var terbuka = kid && absenTerbuka(kid), hariIni = kunciTgl(new Date()), rec = terbuka || (kid && absenTgl(kid, hariIni));
    b.classList.remove('pulang', 'selesai');
    if (!k) { $('#labelAbsen').textContent = 'Check-in'; $('#subAbsen').textContent = 'Tambah karyawan dulu'; }
    else if (terbuka) { b.classList.add('pulang'); $('#labelAbsen').textContent = 'Check-out'; $('#subAbsen').textContent = 'Masuk ' + jamDari(terbuka.masuk); }
    else if (rec && rec.pulang) { b.classList.add('selesai'); $('#labelAbsen').textContent = 'Selesai'; $('#subAbsen').textContent = 'Sampai jumpa besok'; }
    else { $('#labelAbsen').textContent = 'Check-in'; $('#subAbsen').textContent = 'Tap untuk masuk'; }
    b.setAttribute('aria-label', $('#labelAbsen').textContent + (k ? ' sebagai ' + k.nama : '') + '. ' + $('#subAbsen').textContent);
    $('#vMasuk').textContent = rec ? jamDari(rec.masuk) : '--:--';
    $('#vMasuk').className = 'mt-0.5 text-base font-extrabold tabular-nums sm:text-lg ' + (rec && rec.telat ? 'text-amber-600 dark:text-amber-400' : 'text-slate-900 dark:text-white');
    $('#vMasuk').title = rec && rec.telat ? 'Telat ' + rec.telat + ' menit' : '';
    $('#vPulang').textContent = rec && rec.pulang ? jamDari(rec.pulang) : '--:--';
    var mnt = rec ? ((rec.pulang ? new Date(rec.pulang) : new Date()) - new Date(rec.masuk)) / 60e3 : 0;
    $('#vDurasi').textContent = durasi(mnt);
    var target = rec ? (jadwalPulang(rec.tgl, rec.jadwal) - jadwalMasuk(rec.tgl, rec.jadwal)) / 60e3 : 1;
    var ci = $('#cincinIsi'); if (ci) ci.style.strokeDashoffset = 641 * (1 - Math.min(1, rec ? mnt / target : 0));
  }
  function hitungHari() {
    var hariIni = kunciTgl(new Date()), c = { hadir: 0, telat: 0, izin: 0, belum: 0, libur: 0 };
    var baris = aktif().map(function (k) {
      var s = statusHari(k, hariIni);
      var g = s === 'sakit' || s === 'cuti' ? 'izin' : s === 'alpa' ? 'belum' : s;
      if (c[g] !== undefined) c[g]++;
      return { k: k, s: s, a: absenTgl(k.id, hariIni) || absenTerbuka(k.id) };
    });
    return { c: c, baris: baris };
  }
  function renderTim() {
    var h = hitungHari(), c = h.c, total = c.hadir + c.telat + c.izin + c.belum;
    var bag = [
      { label: 'Tepat waktu', n: c.hadir, warna: WARNA_ST.hadir },
      { label: 'Telat', n: c.telat, warna: WARNA_ST.telat },
      { label: 'Izin/sakit/cuti', n: c.izin, warna: WARNA_ST.izin },
      { label: 'Belum absen', n: c.belum, warna: WARNA_ST.belum }
    ];
    donat($('#donatHari'), bag, total, (c.hadir + c.telat) + '/' + total, 'hadir');
    $('#donatHari').setAttribute('aria-label', (c.hadir + c.telat) + ' dari ' + total + ' karyawan hadir hari ini');
    legenda($('#legendaHari'), bag, total);
    var urut = { telat: 1, hadir: 2, belum: 0, izin: 3, sakit: 3, cuti: 3, libur: 4 };
    h.baris.sort(function (a, b) { return (urut[a.s] || 0) - (urut[b.s] || 0); });
    $('#daftarTim').innerHTML = h.baris.map(function (r) {
      var sh = shiftDari(r.k), ket = r.a ? 'Masuk ' + jamDari(r.a.masuk) + (r.a.pulang ? ' · pulang ' + jamDari(r.a.pulang) : '') : 'Shift ' + sh.nama + ' ' + sh.masuk;
      var ch = chip(r.s);
      if (r.s === 'belum' && keMenit(sh.masuk) > new Date().getHours() * 60 + new Date().getMinutes() && keMenit(sh.pulang) > keMenit(sh.masuk)) ch = '<span class="status st-libur">Mulai ' + esc(sh.masuk) + '</span>';
      else if (r.s === 'belum' && keMenit(sh.masuk) + sh.toleransi < new Date().getHours() * 60 + new Date().getMinutes()) ch = '<span class="status st-alpa">Belum absen</span>';
      return '<li class="flex items-center gap-2.5 rounded-xl border border-slate-100 px-3 py-2 dark:border-slate-800/80">' + avatar(r.k, '!h-8 !w-8 !text-[11px]') + '<span class="min-w-0 flex-1"><b class="block truncate text-xs font-bold text-slate-900 dark:text-white">' + esc(r.k.nama) + '</b><small class="block truncate text-[11px] text-slate-500 tabular-nums dark:text-slate-400">' + esc(ket) + '</small></span><span class="shrink-0">' + ch + '</span></li>';
    }).join('') || '<li class="col-span-full py-4 text-center text-xs text-slate-500">Belum ada karyawan.</li>';
  }

  // ---------- Jam hidup ----------
  var menitTerakhir = -1;
  function detik() {
    var d = new Date(), j = dua(d.getHours()) + ':' + dua(d.getMinutes());
    var jh = $('#jamHidup'); if (jh) jh.innerHTML = j + '<small class="ml-1 text-xl font-bold text-slate-400">:' + dua(d.getSeconds()) + '</small>';
    var th = $('#tglHari'); if (th) th.textContent = tglPanjang(d);
    var pk = $('#pilJamKini'); if (pk) pk.textContent = j;
    var ks = $('#kiosk');
    if (ks && !ks.hidden) {
      var kj = $('#kioskJam'), kt = $('#kioskTgl');
      if (kj) kj.textContent = j;
      if (kt) kt.textContent = tglPanjang(d);
    }
    if (d.getMinutes() !== menitTerakhir) { menitTerakhir = d.getMinutes(); if (halAktif === 'absen') { renderTombol(); renderTim(); } }
  }

  // ---------- KALENDER ----------
  var kalK = null, kalBulan = new Date(); kalBulan.setDate(1);
  var tglDipilih = null;
  function renderKalender() {
    var daftar = aktif();
    if (!kalK || !karyawan(kalK)) kalK = kidAbsen();
    $('#chipOrang').innerHTML = daftar.map(function (k) {
      var on = k.id === kalK;
      return '<button type="button" class="shrink-0 inline-flex items-center gap-2 rounded-full border py-1 pl-1.5 pr-3.5 text-xs font-bold transition ' + (on ? 'border-emerald-600 bg-emerald-600 text-white shadow-sm' : 'border-slate-200 bg-white text-slate-700 hover:border-emerald-400 dark:border-slate-800 dark:bg-slate-900 dark:text-slate-300') + '" role="tab" aria-selected="' + on + '" data-k="' + k.id + '">' + avatar(k, '!h-7 !w-7 !text-[11px]') + '<span>' + esc(k.nama.split(' ')[0]) + '</span></button>';
    }).join('');
    $$('#chipOrang [data-k]').forEach(function (b) { b.onclick = function () { kalK = b.getAttribute('data-k'); tglDipilih = null; renderKalender(); }; });
    var k = karyawan(kalK), th = kalBulan.getFullYear(), bl = kalBulan.getMonth();
    $('#kalBulan').textContent = BULAN_P[bl] + ' ' + th;
    renderMonthPopover($('#kalBulanPop'), kalBulan, function (y, m) {
      kalBulan = new Date(y, m, 1); tglDipilih = null; renderKalender();
    });
    if (!k) { $('#kalGrid').innerHTML = '<p class="col-span-full py-6 text-center text-xs text-slate-500">Belum ada karyawan.</p>'; return; }
    var r = rekapBulan(k, th, bl);
    $('#kalStat').innerHTML = [['Hadir', r.hadir, 1], ['Telat', r.telat], ['Izin', r.izin + r.sakit + r.cuti], ['Alpa', r.alpa], ['Lembur', Math.floor(r.lembur / 60) + 'j']].map(function (s) {
      return '<div class="rounded-xl px-2 py-1.5 text-center sm:px-3 ' + (s[2] ? 'col-span-2 sm:col-span-1 border border-emerald-200/70 bg-emerald-50 text-emerald-900 dark:border-emerald-900/60 dark:bg-emerald-950/50 dark:text-emerald-200' : 'bg-slate-50 dark:bg-slate-800/70') + '"><b class="block text-base font-extrabold leading-tight tabular-nums sm:text-xl">' + s[1] + '</b><small class="text-[11px] font-semibold opacity-80">' + s[0] + '</small></div>';
    }).join('');
    var awal = new Date(th, bl, 1).getDay(), awalSen = (awal + 6) % 7, akhir = new Date(th, bl + 1, 0).getDate(), hariIni = kunciTgl(new Date());
    var html = ['Sen', 'Sel', 'Rab', 'Kam', 'Jum', 'Sab', 'Min'].map(function (h) { return '<span class="hd" role="columnheader">' + h + '</span>'; }).join('');
    for (var i = 0; i < awalSen; i++) html += '<span class="hari kosong" aria-hidden="true"></span>';
    for (var t = 1; t <= akhir; t++) {
      var tgl = th + '-' + dua(bl + 1) + '-' + dua(t), s = statusHari(k, tgl), a = absenTgl(k.id, tgl);
      var lbl = t + ' ' + BULAN_P[bl] + ': ' + (LABEL[s] || 'tidak ada data') + (a ? ', masuk ' + jamDari(a.masuk) : '');
      html += '<button type="button" class="hari ' + (s || 'nanti') + (tgl === hariIni ? ' kini' : '') + (tgl === tglDipilih ? ' dipilih' : '') + '" data-t="' + tgl + '" aria-label="' + esc(lbl) + '">' + t + (a ? '<small>' + jamDari(a.masuk) + '</small>' : '') + '</button>';
    }
    $('#kalGrid').innerHTML = html;
    $$('#kalGrid .hari[data-t]').forEach(function (b) {
      b.onclick = function () {
        tglDipilih = b.getAttribute('data-t');
        $$('#kalGrid .dipilih').forEach(function (x) { x.classList.remove('dipilih'); });
        b.classList.add('dipilih');
        detailHari(k, tglDipilih);
      };
    });
    $('#legendaKal').innerHTML = ['hadir', 'telat', 'izin', 'sakit', 'cuti', 'alpa', 'libur'].map(function (s) {
      return '<li class="inline-flex items-center gap-1.5"><i class="inline-block h-2.5 w-2.5 rounded-sm" style="background:' + WARNA_ST[s] + '"></i>' + LABEL[s] + '</li>';
    }).join('');
    var bag = [
      { label: 'Tepat waktu', n: r.hadir - r.telat, warna: WARNA_ST.hadir },
      { label: 'Telat', n: r.telat, warna: WARNA_ST.telat },
      { label: 'Izin/sakit/cuti', n: r.izin + r.sakit + r.cuti, warna: WARNA_ST.izin },
      { label: 'Alpa', n: r.alpa, warna: WARNA_ST.alpa }
    ];
    var tot = r.hadir + r.izin + r.sakit + r.cuti + r.alpa;
    donat($('#donatKal'), bag, tot, r.hadir + '/' + tot, 'hari hadir');
    $('#donatKal').setAttribute('aria-label', r.hadir + ' dari ' + tot + ' hari kerja hadir');
    legenda($('#legendaKal2'), bag, tot);
    if (tglDipilih) detailHari(k, tglDipilih);
    else $('#detailHari').innerHTML = '<p class="text-xs text-slate-500 dark:text-slate-400">Pilih tanggal untuk lihat jam masuk, pulang, dan lokasi.</p>';
  }
  function detailHari(k, tgl) {
    var a = absenTgl(k.id, tgl), s = statusHari(k, tgl), z = izinPada(k.id, tgl), d = dariKunci(tgl);
    var html = '<h3 class="mb-2.5 flex flex-wrap items-center gap-2 text-sm font-bold text-slate-900 dark:text-white">' + tglPanjang(d) + ' ' + chip(s) + '</h3>';
    if (a) {
      html += '<dl class="grid grid-cols-[auto_1fr] gap-x-4 gap-y-1.5 text-xs"><dt class="text-slate-500 dark:text-slate-400">Masuk</dt><dd class="font-bold text-slate-900 tabular-nums dark:text-white">' + jamDari(a.masuk) + (a.telat ? ' <span class="status st-telat ml-1">+' + a.telat + ' mnt</span>' : '') + '</dd>' +
        '<dt class="text-slate-500 dark:text-slate-400">Pulang</dt><dd class="font-bold text-slate-900 tabular-nums dark:text-white">' + jamDari(a.pulang) + '</dd>' +
        '<dt class="text-slate-500 dark:text-slate-400">Jadwal</dt><dd class="font-bold tabular-nums">' + esc(a.jadwal.masuk) + '–' + esc(a.jadwal.pulang) + '</dd>' +
        '<dt class="text-slate-500 dark:text-slate-400">Lembur</dt><dd class="font-bold tabular-nums">' + (a.lembur ? durasi(a.lembur) : '—') + '</dd>' +
        '<dt class="text-slate-500 dark:text-slate-400">Lokasi</dt><dd class="font-bold">' + (a.lokasi ? (a.lokasi.jarak != null ? a.lokasi.jarak + ' m dari kantor' : a.lokasi.lat + ', ' + a.lokasi.lng) : '—') + '</dd>' +
        '<dt class="text-slate-500 dark:text-slate-400">Lewat</dt><dd class="font-bold">' + (a.sumber === 'kiosk' ? 'Kiosk' : 'HP pribadi') + '</dd></dl><div id="fotoDetail"></div>';
    } else if (z) html += '<p class="text-xs text-slate-700 dark:text-slate-300"><b>' + LABEL[z.jenis] + ':</b> ' + esc(z.alasan) + '</p>';
    else html += '<p class="text-xs text-slate-500 dark:text-slate-400">' + (s === 'libur' ? 'Hari libur karyawan ini.' : s === 'alpa' ? 'Tidak ada absen dan tidak ada izin.' : 'Belum ada data.') + '</p>';
    $('#detailHari').innerHTML = html;
    if (a && a.foto) fotoAmbil(a.id).then(function (f) { if (f && $('#fotoDetail')) $('#fotoDetail').innerHTML = '<img class="foto-kecil" alt="Selfie masuk ' + esc(k.nama) + '" src="' + f + '">'; });
  }

  // ---------- REKAP ----------
  var rekBulan = new Date(); rekBulan.setDate(1);
  function dataRekap() {
    var th = rekBulan.getFullYear(), bl = rekBulan.getMonth();
    return D.karyawan.map(function (k) { return { k: k, r: rekapBulan(k, th, bl) }; }).filter(function (x) { return x.k.aktif !== false || x.r.hadir; });
  }
  function renderRekap() {
    $('#rekBulan').textContent = BULAN_P[rekBulan.getMonth()] + ' ' + rekBulan.getFullYear();
    renderMonthPopover($('#rekBulanPop'), rekBulan, function (y, m) {
      rekBulan = new Date(y, m, 1); renderRekap();
    });
    var data = dataRekap(), t = { hadir: 0, kerja: 0, telat: 0, izin: 0, lembur: 0, tunjangan: 0, potongan: 0, bersih: 0, alpa: 0 };
    data.forEach(function (x) {
      t.hadir += x.r.hadir; t.kerja += x.r.kerja; t.telat += x.r.telat;
      t.izin += x.r.izin + x.r.sakit + x.r.cuti; t.alpa += x.r.alpa;
      t.lembur += x.r.lembur; t.tunjangan += x.r.tunjangan; t.potongan += x.r.potongan; t.bersih += x.r.bersih;
    });
    var pct = t.kerja ? Math.round(t.hadir / t.kerja * 100) : 0;
    $('#ringkasRekap').innerHTML =
      '<div class="rounded-2xl border border-emerald-200/80 bg-emerald-50/50 p-4 dark:border-emerald-900/50 dark:bg-emerald-950/25">' +
        '<div class="flex items-center justify-between gap-2"><small class="text-xs font-semibold text-emerald-800 dark:text-emerald-300">Tingkat kehadiran</small><span class="text-[11px] font-bold text-emerald-700 tabular-nums dark:text-emerald-400">' + t.hadir + '/' + t.kerja + '</span></div>' +
        '<b class="mt-1 block text-2xl font-extrabold text-emerald-700 tabular-nums dark:text-emerald-300">' + pct + '%</b>' +
        '<div class="mt-2.5 h-1.5 w-full overflow-hidden rounded-full bg-emerald-200/70 dark:bg-emerald-950"><span class="block h-full rounded-full bg-emerald-600 transition-all" style="width:' + pct + '%"></span></div>' +
      '</div>' +
      '<div class="rounded-2xl border border-slate-200/80 bg-white p-4 shadow-sm dark:border-slate-800 dark:bg-slate-900"><small class="text-xs font-semibold text-slate-500 dark:text-slate-400">Total telat</small><b class="mt-1 block text-2xl font-extrabold tabular-nums ' + (t.telat ? 'text-amber-600 dark:text-amber-400' : 'text-slate-900 dark:text-white') + '">' + t.telat + '<span class="ml-0.5 text-sm font-bold opacity-70">&times;</span></b><small class="mt-1 block text-[11px] text-slate-400">' + (t.alpa ? t.alpa + ' alpa bulan ini' : 'Tanpa alpa') + '</small></div>' +
      '<div class="rounded-2xl border border-slate-200/80 bg-white p-4 shadow-sm dark:border-slate-800 dark:bg-slate-900"><small class="text-xs font-semibold text-slate-500 dark:text-slate-400">Total lembur</small><b class="mt-1 block text-2xl font-extrabold text-slate-900 tabular-nums dark:text-white">' + durasi(t.lembur) + '</b><small class="mt-1 block text-[11px] text-slate-400">Akumulasi tim</small></div>' +
      '<div class="rounded-2xl border border-slate-200/80 bg-white p-4 shadow-sm dark:border-slate-800 dark:bg-slate-900"><small class="text-xs font-semibold text-slate-500 dark:text-slate-400">Perkiraan bersih</small><b class="mt-1 block text-2xl font-extrabold text-emerald-700 tabular-nums dark:text-emerald-400">' + rp(t.bersih) + '</b><small class="mt-1 block text-[11px] text-slate-400">' + data.length + ' karyawan aktif</small></div>';
    $('#tabelRekap tbody').innerHTML = data.map(function (x) {
      var r = x.r, iz = r.izin + r.sakit + r.cuti;
      return '<tr data-rek-kal="' + esc(x.k.id) + '" class="cursor-pointer transition-colors">' +
        '<td class="sticky left-0 z-10 min-w-[164px] max-w-[196px] border-r border-slate-100 bg-white px-4 py-2.5 dark:border-slate-800 dark:bg-slate-900 sm:max-w-none"><div class="flex items-center gap-2.5">' + avatar(x.k, '!h-8 !w-8 !text-[11px]') + '<span class="min-w-0"><b class="block truncate font-semibold text-slate-900 dark:text-white">' + esc(x.k.nama) + '</b><small class="block truncate text-[11px] text-slate-500 dark:text-slate-400">' + esc(x.k.jabatan || '') + '</small></span></div></td>' +
        '<td class="px-3.5 py-2.5 text-right font-semibold tabular-nums">' + r.hadir + '<span class="font-normal text-slate-400">/' + r.kerja + '</span></td>' +
        '<td class="px-3.5 py-2.5 text-right tabular-nums">' + (r.telat ? '<span class="inline-block rounded-md bg-amber-50 px-2 py-0.5 text-xs font-bold text-amber-700 dark:bg-amber-950/50 dark:text-amber-300">' + r.telat + '</span>' : '<span class="text-slate-400">0</span>') + '</td>' +
        '<td class="px-3.5 py-2.5 text-right tabular-nums">' + (iz ? iz : '<span class="text-slate-400">0</span>') + '</td>' +
        '<td class="px-3.5 py-2.5 text-right tabular-nums">' + (r.alpa ? '<span class="inline-block rounded-md bg-red-50 px-2 py-0.5 text-xs font-bold text-red-700 dark:bg-red-950/50 dark:text-red-300">' + r.alpa + '</span>' : '<span class="text-slate-400">0</span>') + '</td>' +
        '<td class="px-3.5 py-2.5 text-right tabular-nums ' + (r.lembur ? 'text-slate-700 dark:text-slate-200' : 'text-slate-400') + '">' + (r.lembur ? durasi(r.lembur) : '—') + '</td>' +
        '<td class="px-3.5 py-2.5 text-right font-semibold text-emerald-700 tabular-nums dark:text-emerald-400">' + rp(r.tunjangan) + '</td>' +
        '<td class="px-3.5 py-2.5 text-right font-medium tabular-nums ' + (r.potongan ? 'text-red-600 dark:text-red-400' : 'text-slate-400') + '">' + (r.potongan ? '−' + rp(r.potongan) : rp(0)) + '</td>' +
        '<td class="px-4 py-2.5 text-right font-extrabold text-slate-900 tabular-nums dark:text-white">' + rp(r.bersih) + '</td></tr>';
    }).join('') || '<tr><td colspan="9" class="px-4 py-10 text-center text-xs text-slate-500">Belum ada karyawan.</td></tr>';
    $$('#tabelRekap tbody tr[data-rek-kal]').forEach(function (tr) {
      tr.onclick = function () { kalK = tr.getAttribute('data-rek-kal'); tglDipilih = null; buka('kalender'); };
    });
    var foot = $('#tabelRekapTotal');
    if (foot) {
      foot.innerHTML = data.length
        ? '<tr>' +
          '<td class="sticky left-0 z-10 border-r border-slate-100 bg-slate-50 px-4 py-3 text-xs font-bold text-slate-700 dark:border-slate-800 dark:bg-slate-800 dark:text-slate-200">Total (' + data.length + ' orang)</td>' +
          '<td class="px-3.5 py-3 text-right text-xs tabular-nums">' + t.hadir + '<span class="font-normal text-slate-400">/' + t.kerja + '</span></td>' +
          '<td class="px-3.5 py-3 text-right text-xs tabular-nums">' + t.telat + '</td>' +
          '<td class="px-3.5 py-3 text-right text-xs tabular-nums">' + t.izin + '</td>' +
          '<td class="px-3.5 py-3 text-right text-xs tabular-nums">' + t.alpa + '</td>' +
          '<td class="px-3.5 py-3 text-right text-xs tabular-nums">' + durasi(t.lembur) + '</td>' +
          '<td class="px-3.5 py-3 text-right text-xs text-emerald-700 tabular-nums dark:text-emerald-400">' + rp(t.tunjangan) + '</td>' +
          '<td class="px-3.5 py-3 text-right text-xs text-red-600 tabular-nums dark:text-red-400">' + (t.potongan ? '−' + rp(t.potongan) : rp(0)) + '</td>' +
          '<td class="px-4 py-3 text-right text-xs font-extrabold text-slate-900 tabular-nums dark:text-white">' + rp(t.bersih) + '</td></tr>'
        : '';
    }
  }
  function unduh(nama, isi, tipe) {
    var b = new Blob([isi], { type: tipe }), a = document.createElement('a');
    a.href = URL.createObjectURL(b); a.download = nama; document.body.appendChild(a); a.click(); a.remove();
    setTimeout(function () { URL.revokeObjectURL(a.href); }, 2000);
  }
  function toUtf8(str) {
    str = String(str == null ? '' : str);
    if (typeof TextEncoder !== 'undefined') return new TextEncoder().encode(str);
    var out = [], i, c;
    for (i = 0; i < str.length; i++) {
      c = str.charCodeAt(i);
      if (c < 0x80) out.push(c);
      else if (c < 0x800) out.push(0xc0 | (c >> 6), 0x80 | (c & 0x3f));
      else if (c < 0xd800 || c >= 0xe000) out.push(0xe0 | (c >> 12), 0x80 | ((c >> 6) & 0x3f), 0x80 | (c & 0x3f));
      else {
        i++;
        c = 0x10000 + (((c & 0x3ff) << 10) | (str.charCodeAt(i) & 0x3ff));
        out.push(0xf0 | (c >> 18), 0x80 | ((c >> 12) & 0x3f), 0x80 | ((c >> 6) & 0x3f), 0x80 | (c & 0x3f));
      }
    }
    return new Uint8Array(out);
  }
  var CRC_TBL = (function () {
    var t = [], n, k, c;
    for (n = 0; n < 256; n++) {
      c = n;
      for (k = 0; k < 8; k++) c = (c & 1) ? (0xedb88320 ^ (c >>> 1)) : (c >>> 1);
      t[n] = c >>> 0;
    }
    return t;
  })();
  function crc32Bytes(u8) {
    var c = -1, i;
    for (i = 0; i < u8.length; i++) c = (c >>> 8) ^ CRC_TBL[(c ^ u8[i]) & 0xff];
    return (c ^ -1) >>> 0;
  }
  function u16(v) { return [v & 0xff, (v >>> 8) & 0xff]; }
  function u32(v) { return [v & 0xff, (v >>> 8) & 0xff, (v >>> 16) & 0xff, (v >>> 24) & 0xff]; }
  function zipArchive(files) {
    var d = new Date();
    var mtime = ((d.getHours() & 31) << 11) | ((d.getMinutes() & 63) << 5) | ((d.getSeconds() >> 1) & 31);
    var mdate = (((Math.max(1980, d.getFullYear()) - 1980) & 127) << 9) | (((d.getMonth() + 1) & 15) << 5) | (d.getDate() & 31);
    var chunks = [], cds = [], offset = 0;
    files.forEach(function (f) {
      var nb = toUtf8(f.name), db = f.bytes, crc = crc32Bytes(db), len = db.length;
      var lh = new Uint8Array([].concat(u32(0x04034b50), u16(20), u16(0x0800), u16(0), u16(mtime), u16(mdate), u32(crc), u32(len), u32(len), u16(nb.length), u16(0)));
      chunks.push(lh, nb, db);
      var ch = new Uint8Array([].concat(u32(0x02014b50), u16(20), u16(20), u16(0x0800), u16(0), u16(mtime), u16(mdate), u32(crc), u32(len), u32(len), u16(nb.length), u16(0), u16(0), u16(0), u16(0), u32(0), u32(offset)));
      cds.push(ch, nb);
      offset += lh.length + nb.length + len;
    });
    var cdSize = 0; cds.forEach(function (c) { cdSize += c.length; });
    var eocd = new Uint8Array([].concat(u32(0x06054b50), u16(0), u16(0), u16(files.length), u16(files.length), u32(cdSize), u32(offset), u16(0)));
    var total = offset + cdSize + eocd.length, out = new Uint8Array(total), pos = 0;
    chunks.concat(cds, [eocd]).forEach(function (b) { out.set(b, pos); pos += b.length; });
    return out;
  }
  function xmlTeks(s) {
    return String(s == null ? '' : s)
      .replace(/[\x00-\x08\x0B\x0C\x0E-\x1F]/g, '')
      .replace(/&/g, '&amp;').replace(/</g, '&lt;').replace(/>/g, '&gt;').replace(/"/g, '&quot;').replace(/'/g, '&apos;');
  }
  function excelCol(idx) {
    var s = '', n = idx + 1;
    while (n > 0) { var r = (n - 1) % 26; s = String.fromCharCode(65 + r) + s; n = Math.floor((n - 1) / 26); }
    return s;
  }
  function buatXlsx(sheets) {
    var usedNames = {}, safeSheets = sheets.map(function (sh, i) {
      var nm = String(sh.name || ('Sheet' + (i + 1))).replace(/[\[\]:*?/\\]/g, ' ').trim().slice(0, 31) || ('Tab ' + (i + 1));
      if (usedNames[nm]) nm = nm.slice(0, 27) + ' ' + (i + 1);
      usedNames[nm] = 1;
      return { name: nm, rows: sh.rows || [] };
    });
    var files = [];
    var ov = safeSheets.map(function (_, i) {
      return '<Override PartName="/xl/worksheets/sheet' + (i + 1) + '.xml" ContentType="application/vnd.openxmlformats-officedocument.spreadsheetml.worksheet+xml"/>';
    }).join('');
    files.push({
      name: '[Content_Types].xml',
      bytes: toUtf8('<?xml version="1.0" encoding="UTF-8" standalone="yes"?>' +
        '<Types xmlns="http://schemas.openxmlformats.org/package/2006/content-types">' +
        '<Default Extension="rels" ContentType="application/vnd.openxmlformats-package.relationships+xml"/>' +
        '<Default Extension="xml" ContentType="application/xml"/>' +
        '<Override PartName="/xl/workbook.xml" ContentType="application/vnd.openxmlformats-officedocument.spreadsheetml.sheet.main+xml"/>' +
        '<Override PartName="/xl/styles.xml" ContentType="application/vnd.openxmlformats-officedocument.spreadsheetml.styles+xml"/>' +
        ov + '</Types>')
    });
    files.push({
      name: '_rels/.rels',
      bytes: toUtf8('<?xml version="1.0" encoding="UTF-8" standalone="yes"?>' +
        '<Relationships xmlns="http://schemas.openxmlformats.org/package/2006/relationships">' +
        '<Relationship Id="rId1" Type="http://schemas.openxmlformats.org/officeDocument/2006/relationships/officeDocument" Target="xl/workbook.xml"/></Relationships>')
    });
    files.push({
      name: 'xl/_rels/workbook.xml.rels',
      bytes: toUtf8('<?xml version="1.0" encoding="UTF-8" standalone="yes"?>' +
        '<Relationships xmlns="http://schemas.openxmlformats.org/package/2006/relationships">' +
        safeSheets.map(function (_, i) { return '<Relationship Id="rId' + (i + 1) + '" Type="http://schemas.openxmlformats.org/officeDocument/2006/relationships/worksheet" Target="worksheets/sheet' + (i + 1) + '.xml"/>'; }).join('') +
        '<Relationship Id="rId' + (safeSheets.length + 1) + '" Type="http://schemas.openxmlformats.org/officeDocument/2006/relationships/styles" Target="styles.xml"/></Relationships>')
    });
    files.push({
      name: 'xl/workbook.xml',
      bytes: toUtf8('<?xml version="1.0" encoding="UTF-8" standalone="yes"?>' +
        '<workbook xmlns="http://schemas.openxmlformats.org/spreadsheetml/2006/main" xmlns:r="http://schemas.openxmlformats.org/officeDocument/2006/relationships">' +
        '<sheets>' + safeSheets.map(function (sh, i) { return '<sheet name="' + xmlTeks(sh.name) + '" sheetId="' + (i + 1) + '" r:id="rId' + (i + 1) + '"/>'; }).join('') + '</sheets></workbook>')
    });
    files.push({
      name: 'xl/styles.xml',
      bytes: toUtf8('<?xml version="1.0" encoding="UTF-8" standalone="yes"?>' +
        '<styleSheet xmlns="http://schemas.openxmlformats.org/spreadsheetml/2006/main">' +
        '<fonts count="3">' +
        '<font><sz val="11"/><color rgb="FF0F172A"/><name val="Calibri"/></font>' +
        '<font><b/><sz val="11"/><color rgb="FFFFFFFF"/><name val="Calibri"/></font>' +
        '<font><b/><sz val="11"/><color rgb="FF047857"/><name val="Calibri"/></font></fonts>' +
        '<fills count="4">' +
        '<fill><patternFill patternType="none"/></fill>' +
        '<fill><patternFill patternType="gray125"/></fill>' +
        '<fill><patternFill patternType="solid"><fgColor rgb="FF059669"/></patternFill></fill>' +
        '<fill><patternFill patternType="solid"><fgColor rgb="FFECFDF5"/></patternFill></fill></fills>' +
        '<borders count="2"><border/><border><bottom style="thin"><color rgb="FFE2E8F0"/></bottom></border></borders>' +
        '<cellStyleXfs count="1"><xf numFmtId="0" fontId="0" fillId="0" borderId="0"/></cellStyleXfs>' +
        '<cellXfs count="3">' +
        '<xf numFmtId="0" fontId="0" fillId="0" borderId="1" xfId="0"/>' +
        '<xf numFmtId="0" fontId="1" fillId="2" borderId="0" xfId="0" applyFont="1" applyFill="1"/>' +
        '<xf numFmtId="0" fontId="2" fillId="3" borderId="1" xfId="0" applyFont="1" applyFill="1" applyBorder="1"/></cellXfs></styleSheet>')
    });
    safeSheets.forEach(function (sh, sIdx) {
      var widths = [];
      sh.rows.forEach(function (r) {
        var cells = Array.isArray(r) ? r : r.cells;
        cells.forEach(function (val, cIdx) {
          var len = String(val == null ? '' : val).length;
          if (!widths[cIdx] || len > widths[cIdx]) widths[cIdx] = len;
        });
      });
      var colsXml = widths.length
        ? '<cols>' + widths.map(function (w, i) { return '<col min="' + (i + 1) + '" max="' + (i + 1) + '" width="' + Math.min(44, Math.max(10, w + 3)) + '" customWidth="1"/>'; }).join('') + '</cols>'
        : '';
      var rowsXml = sh.rows.map(function (r, rIdx) {
        var cells = Array.isArray(r) ? r : r.cells;
        var st = rIdx === 0 ? 1 : (r && r.total ? 2 : 0);
        return '<row r="' + (rIdx + 1) + '">' + cells.map(function (val, cIdx) {
          var ref = excelCol(cIdx) + (rIdx + 1);
          if (typeof val === 'number' && isFinite(val)) return '<c r="' + ref + '" s="' + st + '"><v>' + val + '</v></c>';
          return '<c r="' + ref + '" t="inlineStr" s="' + st + '"><is><t xml:space="preserve">' + xmlTeks(val == null ? '' : val) + '</t></is></c>';
        }).join('') + '</row>';
      }).join('');
      files.push({
        name: 'xl/worksheets/sheet' + (sIdx + 1) + '.xml',
        bytes: toUtf8('<?xml version="1.0" encoding="UTF-8" standalone="yes"?>' +
          '<worksheet xmlns="http://schemas.openxmlformats.org/spreadsheetml/2006/main">' +
          '<sheetViews><sheetView workbookViewId="0">' + (sh.rows.length > 1 ? '<pane ySplit="1" topLeftCell="A2" activePane="bottomLeft" state="frozen"/>' : '') + '</sheetView></sheetViews>' +
          colsXml + '<sheetData>' + rowsXml + '</sheetData></worksheet>')
      });
    });
    return zipArchive(files);
  }
  function eksporSemuaData() {
    var blNama = BULAN_P[rekBulan.getMonth()] + ' ' + rekBulan.getFullYear();
    var rekRows = [['Periode', 'Nama Karyawan', 'Jabatan', 'Shift', 'Hari Kerja', 'Hadir', 'Telat', 'Telat (menit)', 'Izin', 'Sakit', 'Cuti', 'Alpa', 'Lembur (menit)', 'Tunjangan (Rp)', 'Potongan (Rp)', 'Perkiraan Bersih (Rp)']];
    var t = { kerja: 0, hadir: 0, telat: 0, telatMnt: 0, izin: 0, sakit: 0, cuti: 0, alpa: 0, lembur: 0, tunj: 0, pot: 0, ber: 0 };
    dataRekap().forEach(function (x) {
      var r = x.r, sh = shiftDari(x.k);
      rekRows.push([blNama, x.k.nama, x.k.jabatan || '', sh ? sh.nama : '', r.kerja, r.hadir, r.telat, r.telatMnt, r.izin, r.sakit, r.cuti, r.alpa, r.lembur, r.tunjangan, r.potongan, r.bersih]);
      t.kerja += r.kerja; t.hadir += r.hadir; t.telat += r.telat; t.telatMnt += r.telatMnt;
      t.izin += r.izin; t.sakit += r.sakit; t.cuti += r.cuti; t.alpa += r.alpa;
      t.lembur += r.lembur; t.tunj += r.tunjangan; t.pot += r.potongan; t.ber += r.bersih;
    });
    if (dataRekap().length) rekRows.push({ total: true, cells: ['TOTAL TIM', dataRekap().length + ' orang', '', '', t.kerja, t.hadir, t.telat, t.telatMnt, t.izin, t.sakit, t.cuti, t.alpa, t.lembur, t.tunj, t.pot, t.ber] });

    var absRows = [['No', 'Tanggal', 'Hari', 'Nama Karyawan', 'Jabatan', 'Jadwal Masuk', 'Jadwal Pulang', 'Jam Masuk', 'Jam Pulang', 'Durasi Kerja (mnt)', 'Telat (mnt)', 'Lembur (mnt)', 'Status', 'Lintang', 'Bujur', 'Jarak Kantor (m)', 'Sumber']];
    D.absen.slice().sort(function (a, b) { return b.tgl.localeCompare(a.tgl) || b.masuk.localeCompare(a.masuk); }).forEach(function (a, idx) {
      var k = karyawan(a.kid) || { nama: 'Karyawan dihapus', jabatan: '' };
      var durM = a.pulang ? Math.max(0, Math.round((new Date(a.pulang) - new Date(a.masuk)) / 60e3)) : '';
      absRows.push([idx + 1, a.tgl, HARI_P[dariKunci(a.tgl).getDay()], k.nama, k.jabatan || '', a.jadwal.masuk, a.jadwal.pulang, jamDari(a.masuk), a.pulang ? jamDari(a.pulang) : '', durM, a.telat || 0, a.lembur || 0, a.telat ? 'Telat' : 'Hadir', a.lokasi && a.lokasi.lat != null ? a.lokasi.lat : '', a.lokasi && a.lokasi.lng != null ? a.lokasi.lng : '', a.lokasi && a.lokasi.jarak != null ? a.lokasi.jarak : '', a.sumber === 'kiosk' ? 'Kiosk' : 'HP']);
    });

    var statusLbl = { menunggu: 'Menunggu', disetujui: 'Disetujui', ditolak: 'Ditolak' };
    var izRows = [['No', 'ID', 'Nama Karyawan', 'Jabatan', 'Shift', 'Jenis', 'Tanggal Mulai', 'Tanggal Selesai', 'Durasi (hari)', 'Alasan', 'Status', 'Diajukan Pada', 'Diproses Pada']];
    D.izin.slice().sort(function (a, b) { return b.dari.localeCompare(a.dari) || String(b.t || '').localeCompare(String(a.t || '')); }).forEach(function (z, idx) {
      var k = karyawan(z.kid) || { nama: 'Karyawan dihapus', jabatan: '' };
      var sh = karyawan(z.kid) ? shiftDari(k) : null;
      izRows.push([idx + 1, z.id, k.nama, k.jabatan || '', sh ? sh.nama : '', LABEL[z.jenis] || z.jenis, z.dari, z.sampai, hitungHariRentang(z.dari, z.sampai), z.alasan || '', statusLbl[z.status] || z.status, tglJamIso(z.t), z.diproses ? tglJamIso(z.diproses) : '']);
    });

    var karyRows = [['No', 'ID', 'Nama Lengkap', 'Jabatan', 'Shift', 'Jam Shift', 'PIN Pribadi', 'Hari Kerja', 'Status', 'Tanggal Mulai']];
    D.karyawan.forEach(function (k, idx) {
      var sh = shiftDari(k);
      karyRows.push([idx + 1, k.id, k.nama, k.jabatan || '', sh ? sh.nama : '', sh ? sh.masuk + '-' + sh.pulang : '', k.pin || 'Tanpa PIN', ringkasHariKerja(k.hariKerja), k.aktif !== false ? 'Aktif' : 'Nonaktif', k.mulai || '']);
    });

    var shiftRows = [['No', 'ID', 'Nama Shift', 'Jam Masuk', 'Jam Pulang', 'Toleransi Telat (mnt)', 'Jumlah Karyawan Aktif', 'Kategori']];
    D.shift.forEach(function (s, idx) {
      var n = D.karyawan.filter(function (k) { return k.shift === s.id && k.aktif !== false; }).length;
      shiftRows.push([idx + 1, s.id, s.nama, s.masuk, s.pulang, s.toleransi, n, s.ikon === 'malam' ? 'Malam' : 'Pagi/Siang']);
    });

    var setRows = [
      ['Parameter', 'Nilai'],
      ['Nama Perusahaan', NAMA_TEMA],
      ['Waktu Ekspor', tglJamIso(new Date().toISOString())],
      ['Mode Tampilan', document.documentElement.classList.contains('dark') ? 'Gelap' : 'Terang'],
      ['Catat Lokasi Absen', D.kantor.pakai ? 'Ya' : 'Tidak'],
      ['Wajib Dalam Radius Kantor', D.kantor.wajib ? 'Ya' : 'Tidak'],
      ['Koordinat Lintang Kantor', D.kantor.lat != null ? D.kantor.lat : ''],
      ['Koordinat Bujur Kantor', D.kantor.lng != null ? D.kantor.lng : ''],
      ['Radius Toleransi (meter)', D.kantor.radius],
      ['Minta Selfie Saat Absen', D.selfie.pakai ? 'Ya' : 'Tidak'],
      ['Selfie Wajib', D.selfie.wajib ? 'Ya' : 'Tidak'],
      ['PIN Admin Aktif', D.pinAdmin ? 'Ya' : 'Tidak'],
      ['Uang Makan / Hari (Rp)', D.uang.makan],
      ['Tarif Lembur / Jam (Rp)', D.uang.lembur],
      ['Potongan Telat (Rp)', D.uang.potTelat],
      ['Potongan Alpa (Rp)', D.uang.potAlpa],
      ['Batas Minimum Lembur (menit)', D.uang.minLembur]
    ];

    var xlsx = buatXlsx([
      { name: 'Rekap Bulanan', rows: rekRows },
      { name: 'Absensi', rows: absRows },
      { name: 'Izin & Cuti', rows: izRows },
      { name: 'Karyawan', rows: karyRows },
      { name: 'Jadwal Shift', rows: shiftRows },
      { name: 'Pengaturan', rows: setRows }
    ]);
    unduh('laporan-absensi-lengkap-' + kunciTgl(new Date()) + '.xlsx', xlsx, 'application/vnd.openxmlformats-officedocument.spreadsheetml.sheet');
    toast('Excel lengkap (.xlsx, 6 tab) diunduh');
  }

  // ---------- IZIN ----------
  var saringIzin = 'menunggu';
  var saringJenisIzin = 'semua';
  var cariIzin = '';
  var ALASAN_CEPAT = {
    izin: ['Urusan keluarga', 'Keperluan administrasi', 'Ada acara mendadak'],
    sakit: ['Demam / kurang sehat', 'Istirahat saran dokter', 'Kontrol ke klinik / RS'],
    cuti: ['Cuti tahunan', 'Pulang kampung', 'Acara keluarga']
  };
  function hitungHariRentang(dari, sampai) {
    if (!dari || !sampai || sampai < dari) return 0;
    return Math.round((dariKunci(sampai) - dariKunci(dari)) / 864e5) + 1;
  }
  function formatRentangTgl(dari, sampai) {
    if (dari === sampai) return tglPendekTahun(dari);
    var d1 = dariKunci(dari), d2 = dariKunci(sampai);
    if (d1.getFullYear() === d2.getFullYear()) return tglPendek(dari) + ' – ' + tglPendekTahun(sampai);
    return tglPendekTahun(dari) + ' – ' + tglPendekTahun(sampai);
  }
  function bangunIsiFormIzin(prefix, kidAwal, daftar, isInline) {
    var hariIni = kunciTgl(new Date());
    var opsiOrang = daftar.map(function (k) { return { val: k.id, label: k.nama, hint: k.jabatan || '' }; });
    var html = '<div class="grid gap-1 text-xs font-semibold text-slate-600 dark:text-slate-400"><span>Karyawan</span>' + buildDropdown(prefix + 'K', opsiOrang, kidAwal || daftar[0].id) + '</div>' +
      '<div class="grid gap-1 text-xs font-semibold text-slate-600 dark:text-slate-400"><span id="' + prefix + 'JenisL">Jenis pengajuan</span>' +
      '<div class="grid grid-cols-3 gap-1 rounded-xl border border-slate-200 bg-slate-50 p-1 dark:border-slate-700 dark:bg-slate-800" role="radiogroup" aria-labelledby="' + prefix + 'JenisL">' +
      ['izin', 'sakit', 'cuti'].map(function (j, i) { return '<button type="button" class="seg rounded-lg py-2 text-xs font-bold transition" role="radio" data-j="' + j + '" aria-checked="' + (i === 0) + '" aria-selected="' + (i === 0) + '">' + LABEL[j] + '</button>'; }).join('') +
      '</div></div>' +
      '<div class="grid gap-1.5">' +
      '<div class="flex items-center justify-between gap-2 text-xs font-semibold text-slate-600 dark:text-slate-400"><span>Tanggal &amp; durasi</span>' +
      '<span id="' + prefix + 'Durasi" class="rounded-full bg-emerald-50 px-2.5 py-0.5 text-[11px] font-extrabold text-emerald-700 tabular-nums dark:bg-emerald-950/70 dark:text-emerald-300">1 hari</span></div>' +
      '<div class="flex flex-wrap gap-1.5" data-preset-tgl="' + prefix + '">' +
      [['Hari ini', 0, 1], ['Besok', 1, 1], ['2 Hari', 1, 2], ['3 Hari', 1, 3]].map(function (p) {
        return '<button type="button" data-pz="' + p[1] + ':' + p[2] + '" class="rounded-lg border border-slate-200 bg-slate-50 px-2.5 py-1 text-[11px] font-bold text-slate-600 transition hover:border-emerald-500 hover:text-emerald-700 dark:border-slate-700 dark:bg-slate-800 dark:text-slate-300 dark:hover:border-emerald-500 dark:hover:text-emerald-300">' + p[0] + '</button>';
      }).join('') +
      '</div>' +
      '<div class="grid grid-cols-1 gap-2.5 sm:grid-cols-2">' +
      '<div class="grid gap-1 text-[11px] font-semibold text-slate-500 dark:text-slate-400"><span>Dari</span>' + buildDateDropdown(prefix + 'Dari', hariIni, false) + '</div>' +
      '<div class="grid gap-1 text-[11px] font-semibold text-slate-500 dark:text-slate-400"><span>Sampai</span>' + buildDateDropdown(prefix + 'Sampai', hariIni, true) + '</div>' +
      '</div></div>' +
      '<div class="grid gap-1.5 text-xs font-semibold text-slate-600 dark:text-slate-400">' +
      '<label for="' + prefix + 'Alasan">Alasan</label>' +
      '<textarea id="' + prefix + 'Alasan" placeholder="Tulis singkat atau pilih contoh di bawah…" maxlength="200" rows="' + (isInline ? 2 : 3) + '" class="rounded-xl border border-slate-200 bg-slate-50 px-3 py-2 text-sm font-medium text-slate-900 placeholder:text-slate-400 focus:border-emerald-500 focus:outline-none dark:border-slate-700 dark:bg-slate-950 dark:text-slate-100"></textarea>' +
      '<div class="flex flex-wrap gap-1.5" id="' + prefix + 'AlasanChip"></div></div>';
    if (isInline) {
      html = '<form id="' + prefix + 'Form" class="flex flex-col gap-3.5">' + html +
        '<button type="submit" class="inline-flex h-11 w-full items-center justify-center gap-1.5 rounded-2xl bg-emerald-600 px-4 text-xs font-bold text-white shadow-sm transition hover:bg-emerald-500">' +
        '<svg class="h-4 w-4"><use href="#i-cek"/></svg><span>Kirim Pengajuan</span></button></form>';
    }
    return html;
  }
  function bindFormIzin(root, prefix) {
    var jenis = 'izin';
    var selDari = '#' + prefix + 'Dari', selSampai = '#' + prefix + 'Sampai', selAlasan = '#' + prefix + 'Alasan', selDur = '#' + prefix + 'Durasi';
    function updateDurasi() {
      var dEl = $(selDari, root), sEl = $(selSampai, root), badge = $(selDur, root);
      if (!dEl || !sEl || !badge) return;
      var h = hitungHariRentang(dEl.value, sEl.value);
      badge.textContent = h ? h + ' hari' : 'Tanggal tidak valid';
      badge.className = 'rounded-full px-2.5 py-0.5 text-[11px] font-extrabold tabular-nums ' + (h ? 'bg-emerald-50 text-emerald-700 dark:bg-emerald-950/70 dark:text-emerald-300' : 'bg-red-50 text-red-700 dark:bg-red-950/60 dark:text-red-300');
    }
    function renderAlasanChip() {
      var box = $('#' + prefix + 'AlasanChip', root); if (!box) return;
      box.innerHTML = (ALASAN_CEPAT[jenis] || []).map(function (txt) {
        return '<button type="button" data-ac="' + esc(txt) + '" class="rounded-lg border border-slate-200 bg-white px-2.5 py-1 text-[11px] font-semibold text-slate-600 transition hover:border-emerald-500 hover:text-emerald-700 dark:border-slate-700 dark:bg-slate-800/80 dark:text-slate-300 dark:hover:border-emerald-500">+ ' + esc(txt) + '</button>';
      }).join('');
      $$('[data-ac]', box).forEach(function (b) {
        b.onclick = function () {
          var ta = $(selAlasan, root); if (!ta) return;
          ta.value = b.getAttribute('data-ac');
          ta.removeAttribute('aria-invalid');
        };
      });
    }
    initDatePickers(root, function (id, val) {
      if (id === prefix + 'Dari' && $(selSampai, root) && $(selSampai, root).value < val) {
        var dpSampai = $('[data-dp="' + prefix + 'Sampai"]', root);
        if (dpSampai && dpSampai._refreshDate) dpSampai._refreshDate(val);
      }
      updateDurasi();
    });
    $$('.seg[data-j]', root).forEach(function (b) {
      b.onclick = function () {
        jenis = b.getAttribute('data-j');
        $$('.seg[data-j]', root).forEach(function (x) { x.setAttribute('aria-checked', x === b); x.setAttribute('aria-selected', x === b); });
        renderAlasanChip();
      };
    });
    $$('[data-pz]', root).forEach(function (b) {
      b.onclick = function () {
        var parts = b.getAttribute('data-pz').split(':'), off = +parts[0], len = +parts[1];
        var d1 = tambahHari(new Date(), off), d2 = tambahHari(d1, len - 1);
        var dp1 = $('[data-dp="' + prefix + 'Dari"]', root), dp2 = $('[data-dp="' + prefix + 'Sampai"]', root);
        if (dp1 && dp1._refreshDate) dp1._refreshDate(kunciTgl(d1));
        if (dp2 && dp2._refreshDate) dp2._refreshDate(kunciTgl(d2));
        updateDurasi();
      };
    });
    renderAlasanChip();
    updateDurasi();
    return {
      cek: function () {
        var dEl = $(selDari, root), sEl = $(selSampai, root), alEl = $(selAlasan, root);
        var btnSampai = $('[data-dp="' + prefix + 'Sampai"] .dd-btn', root);
        if (btnSampai) btnSampai.removeAttribute('aria-invalid');
        if (alEl) alEl.removeAttribute('aria-invalid');
        if (!dEl.value || !sEl.value || sEl.value < dEl.value) {
          if (btnSampai) btnSampai.setAttribute('aria-invalid', 'true');
          toast('Tanggal sampai tidak valid'); return false;
        }
        if (!alEl || alEl.value.trim().length < 3) {
          if (alEl) { alEl.setAttribute('aria-invalid', 'true'); alEl.focus(); }
          toast('Tulis alasan singkat dulu'); return false;
        }
        return true;
      },
      nilai: function () {
        return { kid: $('#' + prefix + 'K', root).value, jenis: jenis, dari: $(selDari, root).value, sampai: $(selSampai, root).value, alasan: $(selAlasan, root).value.trim() };
      },
      reset: function () {
        var h = kunciTgl(new Date());
        var dp1 = $('[data-dp="' + prefix + 'Dari"]', root), dp2 = $('[data-dp="' + prefix + 'Sampai"]', root);
        if (dp1 && dp1._refreshDate) dp1._refreshDate(h);
        if (dp2 && dp2._refreshDate) dp2._refreshDate(h);
        var alEl = $(selAlasan, root); if (alEl) { alEl.value = ''; alEl.removeAttribute('aria-invalid'); }
        updateDurasi();
      }
    };
  }
  var izinFormSignature = '';
  function syncFormIzinPanel(forceReset) {
    var box = $('#izinFormBox'); if (!box) return;
    var daftar = aktif();
    if (!daftar.length) {
      izinFormSignature = '';
      box.innerHTML = '<p class="rounded-2xl border border-dashed border-slate-200 p-4 text-center text-xs text-slate-500 dark:border-slate-700">Tambah karyawan aktif dulu untuk membuat pengajuan.</p>';
      return;
    }
    var sig = daftar.map(function (k) { return k.id + ':' + k.nama; }).join('|');
    if (sig !== izinFormSignature || forceReset || !$('#izHalForm', box)) {
      izinFormSignature = sig;
      box.innerHTML = bangunIsiFormIzin('izHal', kidAbsen(), daftar, true);
      var ctrl = bindFormIzin(box, 'izHal');
      onEl('#izHalForm', 'onsubmit', function (e) {
        e.preventDefault();
        if (!ctrl.cek()) return;
        var v = ctrl.nilai();
        if (!v || !v.kid) return;
        D.izin.push({ id: uid(), kid: v.kid, jenis: v.jenis, dari: v.dari, sampai: v.sampai, alasan: v.alasan, status: 'menunggu', t: new Date().toISOString() });
        simpan();
        if (saringIzin !== 'menunggu' && saringIzin !== 'semua') {
          saringIzin = 'menunggu';
          $$('.seg[data-saring]').forEach(function (x) { x.setAttribute('aria-selected', x.getAttribute('data-saring') === 'menunggu'); });
        }
        ctrl.reset();
        tutupPanelIzinMobile();
        renderSemua();
        toast('Pengajuan terkirim, menunggu persetujuan admin');
      });
    }
  }
  function tutupPanelIzinMobile() {
    var p = $('#izinPanelForm'), b = $('#izinBaru');
    if (p) p.classList.add('hidden');
    if (b) b.setAttribute('aria-expanded', 'false');
  }
  function renderIzin() {
    syncFormIzinPanel(false);
    var cnt = { menunggu: 0, disetujui: 0, ditolak: 0, semua: D.izin.length };
    D.izin.forEach(function (z) { if (cnt[z.status] !== undefined) cnt[z.status]++; });
    [['menunggu', '#cntIzinMenunggu'], ['disetujui', '#cntIzinDisetujui'], ['ditolak', '#cntIzinDitolak'], ['semua', '#cntIzinSemua']].forEach(function (p) {
      var el = $(p[1]); if (!el) return;
      el.textContent = cnt[p[0]];
      var on = saringIzin === p[0];
      if (p[0] === 'menunggu') el.className = 'rounded-full px-1.5 py-0.5 text-[10px] font-extrabold leading-none tabular-nums ' + (on ? 'bg-amber-300 text-slate-950' : 'bg-amber-400/90 text-slate-950');
      else el.className = 'rounded-full px-1.5 py-0.5 text-[10px] font-extrabold leading-none tabular-nums ' + (on ? 'bg-white/25 text-white' : 'bg-slate-200/80 text-slate-600 dark:bg-slate-800 dark:text-slate-300');
    });
    $$('.seg[data-saring]').forEach(function (x) { x.setAttribute('aria-selected', x.getAttribute('data-saring') === saringIzin); });

    var fWrap = $('#izinFilterJenisWrap');
    if (fWrap && !$('#izinJenisFilter', fWrap)) {
      var opsiJenis = [{ val: 'semua', label: 'Semua Jenis' }, { val: 'izin', label: 'Izin' }, { val: 'sakit', label: 'Sakit' }, { val: 'cuti', label: 'Cuti' }];
      fWrap.innerHTML = buildDropdown('izinJenisFilter', opsiJenis, saringJenisIzin);
    }

    var q = cariIzin.trim().toLowerCase();
    var daftar = D.izin.filter(function (z) {
      if (saringIzin !== 'semua' && z.status !== saringIzin) return false;
      if (saringJenisIzin !== 'semua' && z.jenis !== saringJenisIzin) return false;
      if (q) {
        var k = karyawan(z.kid) || {};
        var teks = ((k.nama || '') + ' ' + (k.jabatan || '') + ' ' + (z.alasan || '')).toLowerCase();
        if (teks.indexOf(q) < 0) return false;
      }
      return true;
    }).sort(function (a, b) {
      if (saringIzin === 'menunggu') return a.dari.localeCompare(b.dari);
      if (a.status === 'menunggu' && b.status !== 'menunggu') return -1;
      if (a.status !== 'menunggu' && b.status === 'menunggu') return 1;
      return b.dari.localeCompare(a.dari);
    }).slice(0, 60);

    var adaFilterAktif = q || saringJenisIzin !== 'semua';
    $('#daftarIzin').innerHTML = daftar.map(function (z) {
      var k = karyawan(z.kid) || { nama: 'Karyawan dihapus', warna: '#888' }, hari = hitungHariRentang(z.dari, z.sampai);
      return '<li><button type="button" data-izin-detail="' + esc(z.id) + '" class="group flex w-full items-center justify-between gap-3 rounded-2xl border border-slate-200/90 bg-white px-4 py-3 text-left shadow-sm transition hover:border-emerald-400 hover:bg-emerald-50/30 dark:border-slate-800 dark:bg-slate-900 dark:hover:border-emerald-700 dark:hover:bg-emerald-950/20">' +
        '<div class="flex min-w-0 flex-1 items-center gap-3">' + avatar(k, '!h-9 !w-9 !text-xs') +
        '<div class="min-w-0 flex-1"><b class="block truncate text-[13.5px] font-bold text-slate-900 dark:text-white">' + esc(k.nama) + '</b>' +
        '<small class="block truncate text-xs text-slate-500 tabular-nums dark:text-slate-400">' + esc(formatRentangTgl(z.dari, z.sampai)) + ' · ' + hari + ' hari</small></div></div>' +
        '<div class="flex shrink-0 items-center gap-1.5">' + chip(z.jenis) + (saringIzin === 'semua' ? chip(z.status) : '') +
        '<svg class="h-4 w-4 text-slate-400 transition group-hover:translate-x-0.5 group-hover:text-emerald-600 dark:group-hover:text-emerald-400"><use href="#i-kanan"/></svg></div>' +
        '</button></li>';
    }).join('') || '<li class="flex flex-col items-center justify-center rounded-3xl border border-dashed border-slate-300 py-14 text-center text-slate-500 dark:border-slate-700 dark:text-slate-400"><svg class="mb-2 h-10 w-10 text-emerald-500 opacity-70"><use href="#i-izin"/></svg><b class="text-sm text-slate-800 dark:text-slate-200">' + (adaFilterAktif ? 'Tidak ada hasil yang cocok' : saringIzin === 'menunggu' ? 'Tidak ada pengajuan menunggu' : 'Belum ada data') + '</b><span class="mt-0.5 text-xs">' + (adaFilterAktif ? 'Coba ubah kata kunci pencarian atau jenis izin.' : saringIzin === 'menunggu' ? 'Semua pengajuan sudah diproses.' : 'Gunakan form pengajuan untuk menambah data baru.') + '</span></li>';
    $$('[data-izin-detail]').forEach(function (b) {
      b.onclick = function () {
        var z = D.izin.filter(function (x) { return x.id === b.getAttribute('data-izin-detail'); })[0];
        if (z) detailIzin(z);
      };
    });
  }
  function tglJamIso(iso) {
    if (!iso) return '—';
    var d = new Date(iso);
    if (isNaN(d.getTime())) return String(iso);
    return kunciTgl(d) + ' ' + dua(d.getHours()) + ':' + dua(d.getMinutes());
  }
  function detailIzin(z) {
    var k = karyawan(z.kid) || { nama: 'Karyawan dihapus', warna: '#888', jabatan: '' };
    var sh = karyawan(z.kid) ? shiftDari(k) : null;
    var hari = hitungHariRentang(z.dari, z.sampai);
    var statusLbl = { menunggu: 'Menunggu', disetujui: 'Disetujui', ditolak: 'Ditolak' };
    var html = '<div class="flex flex-wrap items-center justify-between gap-3 rounded-2xl border border-slate-100 bg-slate-50/90 p-3.5 dark:border-slate-800 dark:bg-slate-800/60">' +
      '<div class="flex min-w-0 items-center gap-3">' + avatar(k, '!h-11 !w-11 !text-sm') +
      '<div class="min-w-0"><b class="block truncate text-sm font-extrabold text-slate-900 dark:text-white">' + esc(k.nama) + '</b>' +
      '<small class="block truncate text-xs text-slate-500 dark:text-slate-400">' + esc(k.jabatan || '—') + (sh ? ' · Shift ' + esc(sh.nama) : '') + '</small></div></div>' +
      '<div class="flex flex-wrap items-center gap-1.5">' + chip(z.jenis) + chip(z.status) + '</div></div>' +
      '<dl class="grid grid-cols-[110px_1fr] gap-x-3 gap-y-2 rounded-2xl border border-slate-100 p-3.5 text-xs dark:border-slate-800">' +
      '<dt class="font-semibold text-slate-500 dark:text-slate-400">Tanggal Mulai</dt><dd class="font-bold text-slate-900 dark:text-white">' + esc(tglPanjang(dariKunci(z.dari))) + '</dd>' +
      '<dt class="font-semibold text-slate-500 dark:text-slate-400">Tanggal Selesai</dt><dd class="font-bold text-slate-900 dark:text-white">' + esc(tglPanjang(dariKunci(z.sampai))) + '</dd>' +
      '<dt class="font-semibold text-slate-500 dark:text-slate-400">Durasi</dt><dd class="font-extrabold text-emerald-700 tabular-nums dark:text-emerald-400">' + hari + ' hari</dd>' +
      '<dt class="font-semibold text-slate-500 dark:text-slate-400">Diajukan Pada</dt><dd class="font-semibold tabular-nums text-slate-700 dark:text-slate-200">' + esc(tglJamIso(z.t)) + '</dd>' +
      (z.diproses ? '<dt class="font-semibold text-slate-500 dark:text-slate-400">Status</dt><dd class="font-semibold tabular-nums text-slate-700 dark:text-slate-200">' + esc((statusLbl[z.status] || z.status) + ' · ' + tglJamIso(z.diproses)) + '</dd>' : '') +
      '</dl>' +
      '<div class="space-y-1"><span class="text-xs font-semibold text-slate-500 dark:text-slate-400">Alasan</span>' +
      '<p class="rounded-2xl border border-slate-100 bg-slate-50 p-3.5 text-xs leading-relaxed text-slate-700 dark:border-slate-800 dark:bg-slate-950 dark:text-slate-200">' + esc(z.alasan || '—') + '</p></div>';
    var aksi = z.status === 'menunggu'
      ? [{ label: 'Tolak', kelas: 'bahaya', nilai: 'tolak' }, { label: 'Setujui', kelas: 'utama', nilai: 'setuju' }]
      : [{ label: 'Tutup', kelas: 'utama', nilai: null }];
    dialog('Detail Pengajuan', html, aksi).then(function (act) {
      if (act !== 'setuju' && act !== 'tolak') return;
      var setuju = act === 'setuju';
      perluAdmin().then(function (ok) {
        if (!ok) return;
        z.status = setuju ? 'disetujui' : 'ditolak';
        z.diproses = new Date().toISOString();
        simpan();
        renderSemua();
        toast(setuju ? 'Pengajuan disetujui' : 'Pengajuan ditolak');
      });
    });
  }
  function formIzin(kid) {
    var daftar = aktif();
    if (!daftar.length) return toast('Tambah karyawan dulu');
    var ctrl = null;
    dialog('Ajukan Izin / Sakit / Cuti', bangunIsiFormIzin('izDlg', kid, daftar, false), [
      { label: 'Batal', nilai: null },
      { label: 'Kirim Pengajuan', kelas: 'utama', submit: true, cek: function () { return ctrl ? ctrl.cek() : true; }, nilai: function () { return ctrl ? ctrl.nilai() : null; } }
    ], function (badan) {
      ctrl = bindFormIzin(badan, 'izDlg');
    }).then(function (v) {
      if (!v || !v.kid) return;
      D.izin.push({ id: uid(), kid: v.kid, jenis: v.jenis, dari: v.dari, sampai: v.sampai, alasan: v.alasan, status: 'menunggu', t: new Date().toISOString() });
      simpan(); renderSemua(); toast('Pengajuan terkirim, menunggu persetujuan admin');
    });
  }

  // ---------- KARYAWAN & SHIFT ----------
  var cariKary = '';
  function ringkasHariKerja(arr) {
    var list = (arr || []).slice().sort(function (a, b) { return ((a + 6) % 7) - ((b + 6) % 7); });
    if (!list.length) return 'Libur';
    if (list.length === 7) return 'Setiap hari';
    var key = list.join(',');
    if (key === '1,2,3,4,5,6') return 'Sen–Sab';
    if (key === '1,2,3,4,5') return 'Sen–Jum';
    if (key === '0,1,2,3,4,5' || key === '1,2,3,4,5,0') return 'Min–Jum';
    if (list.length <= 3) return list.map(function (h) { return HARI[h]; }).join(' · ');
    return list.length + ' hr/mg';
  }
  function renderShift() {
    var el = $('#gridShift'); if (!el) return;
    el.innerHTML = D.shift.map(function (s) {
      var n = D.karyawan.filter(function (k) { return k.shift === s.id && k.aktif !== false; }).length;
      return '<button type="button" class="flex w-full items-center gap-3 rounded-xl border border-slate-200/80 bg-slate-50/60 p-3 text-left transition hover:border-emerald-400 hover:bg-emerald-50/40 dark:border-slate-800 dark:bg-slate-950/60 dark:hover:border-emerald-700" data-shift="' + s.id + '">' +
        '<span class="grid h-10 w-10 shrink-0 place-items-center rounded-xl bg-emerald-50 text-emerald-600 dark:bg-emerald-950/60 dark:text-emerald-300"><svg><use href="#i-' + (s.ikon === 'malam' ? 'bulan' : 'matahari') + '"/></svg></span>' +
        '<span class="min-w-0 flex-1"><b class="block truncate text-xs font-extrabold text-slate-900 dark:text-white">Shift ' + esc(s.nama) + '</b><small class="block truncate text-[11px] text-slate-500 tabular-nums dark:text-slate-400">' + esc(s.masuk) + '–' + esc(s.pulang) + ' · tol ' + s.toleransi + ' mnt · ' + n + ' orang</small></span></button>';
    }).join('');
    $$('[data-shift]', el).forEach(function (b) { b.onclick = function () { formShift(D.shift.filter(function (s) { return s.id === b.getAttribute('data-shift'); })[0]); }; });
  }
  function renderKaryawan() {
    var ringkas = $('#karyRingkas');
    var nAktif = D.karyawan.filter(function (k) { return k.aktif !== false; }).length;
    if (ringkas) ringkas.textContent = D.karyawan.length ? nAktif + ' aktif' + (D.karyawan.length > nAktif ? ' · ' + (D.karyawan.length - nAktif) + ' nonaktif' : '') : '0';

    var q = cariKary.trim().toLowerCase();
    var daftar = D.karyawan.filter(function (k) {
      if (!q) return true;
      var sh = shiftDari(k);
      return ((k.nama || '') + ' ' + (k.jabatan || '') + ' ' + (sh.nama || '')).toLowerCase().indexOf(q) >= 0;
    });

    $('#gridKary').innerHTML = daftar.map(function (k) {
      var sh = shiftDari(k), kerja = ringkasHariKerja(k.hariKerja);
      return '<article class="flex flex-col justify-between gap-2.5 rounded-2xl border border-slate-200/80 bg-white p-3.5 shadow-sm transition hover:border-emerald-200 dark:border-slate-800 dark:bg-slate-900 dark:hover:border-emerald-900' + (k.aktif === false ? ' opacity-60' : '') + '">' +
        '<div class="flex items-center gap-2.5">' + avatar(k, '!h-9 !w-9 !text-xs') +
        '<div class="min-w-0 flex-1"><b class="block truncate text-[13.5px] font-bold text-slate-900 dark:text-white">' + esc(k.nama) + '</b><small class="block truncate text-[11.5px] text-slate-500 dark:text-slate-400">' + esc(k.jabatan || '—') + '</small></div>' +
        (k.aktif === false ? '<span class="status st-libur">Nonaktif</span>' : (k.pin ? '<span title="PIN ' + String(k.pin).length + ' digit" class="inline-flex h-6 items-center gap-1 rounded-lg bg-slate-100 px-1.5 text-[10px] font-bold text-slate-500 dark:bg-slate-800 dark:text-slate-400"><svg class="h-3 w-3"><use href="#i-gembok"/></svg>PIN</span>' : '')) +
        '</div>' +
        '<div class="flex items-center justify-between gap-2 text-[11px] font-semibold text-slate-500 dark:text-slate-400">' +
        '<span class="inline-flex min-w-0 items-center gap-1 truncate rounded-lg bg-emerald-50/70 px-2 py-0.5 font-bold text-emerald-700 dark:bg-emerald-950/40 dark:text-emerald-300"><svg class="h-3 w-3 shrink-0"><use href="#i-' + (sh.ikon === 'malam' ? 'bulan' : 'matahari') + '"/></svg><span class="truncate">' + esc(sh.nama) + ' ' + esc(sh.masuk) + '</span></span>' +
        '<span class="shrink-0 tabular-nums">' + esc(kerja) + '</span></div>' +
        '<div class="grid grid-cols-2 gap-1.5 border-t border-slate-100 pt-2.5 dark:border-slate-800/80">' +
        '<button type="button" class="inline-flex h-8 items-center justify-center gap-1 rounded-xl border border-slate-200/80 bg-slate-50/80 text-[11.5px] font-bold text-slate-700 transition hover:border-emerald-500 hover:text-emerald-700 dark:border-slate-700 dark:bg-slate-800 dark:text-slate-200 dark:hover:border-emerald-400" data-ubah="' + k.id + '"><svg class="h-3.5 w-3.5"><use href="#i-pensil"/></svg>Ubah</button>' +
        '<button type="button" class="inline-flex h-8 items-center justify-center gap-1 rounded-xl border border-slate-200/80 bg-slate-50/80 text-[11.5px] font-bold text-slate-700 transition hover:border-emerald-500 hover:text-emerald-700 dark:border-slate-700 dark:bg-slate-800 dark:text-slate-200 dark:hover:border-emerald-400" data-kal="' + k.id + '"><svg class="h-3.5 w-3.5"><use href="#i-kal"/></svg>Kalender</button>' +
        '</div></article>';
    }).join('') || '<div class="col-span-full flex flex-col items-center justify-center rounded-2xl border border-dashed border-slate-300 py-12 text-center text-slate-500 dark:border-slate-700"><svg class="mb-2 h-9 w-9 opacity-60"><use href="#i-orang"/></svg><b class="text-sm text-slate-800 dark:text-slate-200">' + (q ? 'Karyawan tidak ditemukan' : 'Belum ada karyawan') + '</b><span class="text-xs">' + (q ? 'Ubah kata kunci pencarian.' : 'Tambah karyawan pertama untuk mulai absen.') + '</span></div>';
    $$('[data-ubah]').forEach(function (b) { b.onclick = function () { formKaryawan(karyawan(b.getAttribute('data-ubah'))); }; });
    $$('[data-kal]').forEach(function (b) { b.onclick = function () { kalK = b.getAttribute('data-kal'); tglDipilih = null; buka('kalender'); }; });
  }
  function formKaryawan(k) {
    var baru = !k;
    k = k || { nama: '', jabatan: '', shift: D.shift[0] && D.shift[0].id, pin: '', hariKerja: [1, 2, 3, 4, 5, 6], aktif: true };
    var opsiShift = D.shift.map(function (s) { return { val: s.id, label: s.nama + ' (' + s.masuk + ')' }; });
    var fotoBaru = k.foto || '';
    var html = '<label class="grid gap-1 text-xs font-semibold text-slate-600 dark:text-slate-400">Nama lengkap<input id="fkNama" value="' + esc(k.nama) + '" maxlength="60" autocomplete="off" required class="rounded-xl border border-slate-200 bg-slate-50 px-3 py-2 text-sm text-slate-900 focus:border-emerald-500 focus:outline-none dark:border-slate-700 dark:bg-slate-950 dark:text-slate-100"></label>' +
      '<div class="grid grid-cols-1 gap-3 sm:grid-cols-2"><label class="grid gap-1 text-xs font-semibold text-slate-600 dark:text-slate-400">Jabatan<input id="fkJab" value="' + esc(k.jabatan) + '" maxlength="40" class="rounded-xl border border-slate-200 bg-slate-50 px-3 py-2 text-sm text-slate-900 focus:border-emerald-500 focus:outline-none dark:border-slate-700 dark:bg-slate-950 dark:text-slate-100"></label>' +
      '<div class="grid gap-1 text-xs font-semibold text-slate-600 dark:text-slate-400"><span>Shift</span>' + buildDropdown('fkShift', opsiShift, k.shift) + '</div></div>' +
      '<label class="grid gap-1 text-xs font-semibold text-slate-600 dark:text-slate-400">PIN pribadi (4–6 angka, kosongkan = tanpa PIN)<input id="fkPin" value="' + esc(k.pin) + '" inputmode="numeric" maxlength="6" autocomplete="off" class="rounded-xl border border-slate-200 bg-slate-50 px-3 py-2 text-sm text-slate-900 focus:border-emerald-500 focus:outline-none dark:border-slate-700 dark:bg-slate-950 dark:text-slate-100"></label>' +
      '<div class="grid gap-1.5 text-xs font-semibold text-slate-600 dark:text-slate-400"><span id="fkHariL">Hari kerja</span><div class="hari-kerja" role="group" aria-labelledby="fkHariL">' + [1, 2, 3, 4, 5, 6, 0].map(function (h) { return '<label><input type="checkbox" value="' + h + '"' + (k.hariKerja.indexOf(h) >= 0 ? ' checked' : '') + '><span>' + HARI[h] + '</span></label>'; }).join('') + '</div></div>' +
      '<div class="flex flex-wrap items-center gap-3"><span id="fkPrev">' + avatar(k) + '</span><label class="grid min-w-0 flex-1 gap-1 text-xs font-semibold text-slate-600 dark:text-slate-400">Foto opsional<input type="file" id="fkFoto" accept="image/*" class="text-xs"></label><button type="button" class="rounded-xl border border-slate-200 px-3 py-1.5 text-xs font-bold transition hover:border-emerald-500 dark:border-slate-700" id="fkFotoHapus">Hapus foto</button></div>' +
      '<label class="saklar flex items-center justify-between gap-3 py-1 text-xs font-semibold text-slate-700 dark:text-slate-300"><span>Aktif (muncul di absen &amp; kiosk)</span><input type="checkbox" id="fkAktif"' + (k.aktif !== false ? ' checked' : '') + '></label>';
    var aksi = [{ label: 'Batal', nilai: null }, {
      label: baru ? 'Tambah' : 'Simpan', kelas: 'utama', submit: true,
      cek: function () {
        var nm = $('#fkNama'), pin = $('#fkPin').value.trim();
        nm.removeAttribute('aria-invalid'); $('#fkPin').removeAttribute('aria-invalid');
        if (nm.value.trim().length < 2) { nm.setAttribute('aria-invalid', 'true'); nm.focus(); toast('Isi nama karyawan'); return false; }
        if (pin && !/^\d{4,6}$/.test(pin)) { $('#fkPin').setAttribute('aria-invalid', 'true'); $('#fkPin').focus(); toast('PIN harus 4–6 angka'); return false; }
      },
      nilai: function () {
        return {
          ok: true,
          nama: $('#fkNama').value.trim(),
          jabatan: $('#fkJab').value.trim(),
          shift: $('#fkShift').value,
          pin: $('#fkPin').value.trim(),
          hariKerja: $$('.hari-kerja input:checked').map(function (c) { return +c.value; }),
          aktif: $('#fkAktif').checked
        };
      }
    }];
    if (!baru) aksi.unshift({ label: '<svg class="h-4 w-4"><use href="#i-hapus"/></svg>', kelas: 'bahaya', nilai: 'hapus' });
    dialog(baru ? 'Tambah Karyawan' : 'Ubah Karyawan', html, aksi, function (badan) {
      var h = $('#dlgAksi button[data-i="0"]');
      if (!baru && h) { h.setAttribute('aria-label', 'Hapus karyawan'); h.style.flex = '0 0 44px'; }
      $('#fkFoto', badan).onchange = function () {
        var f = this.files[0]; if (!f) return;
        kecilkanFoto(f).then(function (d) { fotoBaru = d; $('#fkPrev').innerHTML = avatar({ nama: $('#fkNama').value || k.nama, warna: k.warna, foto: d }); }).catch(function () { toast('Gambar tidak bisa dibaca'); });
      };
      $('#fkFotoHapus', badan).onclick = function () { fotoBaru = ''; $('#fkFoto').value = ''; $('#fkPrev').innerHTML = avatar({ nama: k.nama, warna: k.warna }); };
    }).then(function (v) {
      if (v === 'hapus') return hapusKaryawan(k);
      if (!v || !v.ok) return;
      k.nama = v.nama; k.jabatan = v.jabatan; k.shift = v.shift; k.pin = v.pin;
      k.hariKerja = v.hariKerja; k.aktif = v.aktif;
      if (fotoBaru) k.foto = fotoBaru; else delete k.foto;
      if (baru) { k.id = 'k' + uid(); k.warna = WARNA_AVATAR[D.karyawan.length % WARNA_AVATAR.length]; k.mulai = kunciTgl(new Date()); D.karyawan.push(k); }
      simpan(); renderSemua(); toast(baru ? k.nama + ' ditambahkan' : 'Data karyawan disimpan');
    });
  }
  function hapusKaryawan(k) {
    var n = D.absen.filter(function (a) { return a.kid === k.id; }).length;
    dialog('Hapus ' + k.nama + '?', '<p class="text-xs leading-relaxed text-slate-600 dark:text-slate-300">' + n + ' catatan absen dan pengajuan izinnya ikut terhapus. Ketik <b>HAPUS</b> untuk lanjut.</p><label class="grid gap-1 text-xs font-semibold text-slate-600 dark:text-slate-400">Konfirmasi<input id="konf" autocomplete="off" class="rounded-xl border border-slate-200 bg-slate-50 px-3 py-2 text-sm text-slate-900 focus:border-emerald-500 focus:outline-none dark:border-slate-700 dark:bg-slate-950 dark:text-slate-100"></label>', [
      { label: 'Batal', nilai: null },
      { label: 'Hapus Permanen', kelas: 'bahaya', nilai: function () { return $('#konf').value.trim().toUpperCase() === 'HAPUS'; } }
    ]).then(function (ok) {
      if (!ok) { if (ok === false) toast('Ketik HAPUS untuk konfirmasi'); return; }
      D.karyawan = D.karyawan.filter(function (x) { return x.id !== k.id; });
      D.absen = D.absen.filter(function (a) { return a.kid !== k.id; });
      D.izin = D.izin.filter(function (z) { return z.kid !== k.id; });
      simpan(); renderSemua(); toast(k.nama + ' dihapus');
    });
  }
  function formShift(s) {
    var baru = !s; s = s || { nama: '', masuk: '08:00', pulang: '17:00', toleransi: 10, ikon: 'pagi' };
    var opsiIkon = [{ val: 'pagi', label: 'Matahari (Pagi/Siang)' }, { val: 'malam', label: 'Bulan (Malam)' }];
    var html = '<label class="grid gap-1 text-xs font-semibold text-slate-600 dark:text-slate-400">Nama shift<input id="fsNama" value="' + esc(s.nama) + '" maxlength="20" placeholder="mis. Pagi" class="rounded-xl border border-slate-200 bg-slate-50 px-3 py-2 text-sm text-slate-900 focus:border-emerald-500 focus:outline-none dark:border-slate-700 dark:bg-slate-950 dark:text-slate-100"></label>' +
      '<div class="grid grid-cols-2 gap-3"><div class="grid gap-1 text-xs font-semibold text-slate-600 dark:text-slate-400"><span>Jam masuk</span>' + buildTimeDropdown('fsMasuk', s.masuk, false) + '</div><div class="grid gap-1 text-xs font-semibold text-slate-600 dark:text-slate-400"><span>Jam pulang</span>' + buildTimeDropdown('fsPulang', s.pulang, true) + '</div></div>' +
      '<div class="grid grid-cols-1 gap-3 sm:grid-cols-2"><label class="grid gap-1 text-xs font-semibold text-slate-600 dark:text-slate-400">Toleransi telat (mnt)<input type="number" id="fsTol" min="0" max="120" value="' + s.toleransi + '" class="rounded-xl border border-slate-200 bg-slate-50 px-3 py-2 text-sm text-slate-900 focus:border-emerald-500 focus:outline-none dark:border-slate-700 dark:bg-slate-950 dark:text-slate-100"></label><div class="grid gap-1 text-xs font-semibold text-slate-600 dark:text-slate-400"><span>Ikon shift</span>' + buildDropdown('fsIkon', opsiIkon, s.ikon === 'malam' ? 'malam' : 'pagi', true) + '</div></div>' +
      '<p class="text-xs text-slate-500 dark:text-slate-400">Jam pulang lebih kecil dari jam masuk dihitung shift lewat tengah malam (mis. 21:00–05:00).</p>';
    var aksi = [{ label: 'Batal', nilai: null }, {
      label: baru ? 'Tambah' : 'Simpan', kelas: 'utama', submit: true,
      cek: function () { if (!$('#fsNama').value.trim()) { $('#fsNama').setAttribute('aria-invalid', 'true'); toast('Isi nama shift'); return false; } },
      nilai: function () { return { nama: $('#fsNama').value.trim(), masuk: $('#fsMasuk').value || '08:00', pulang: $('#fsPulang').value || '17:00', toleransi: Math.min(120, angka($('#fsTol').value)), ikon: $('#fsIkon').value }; }
    }];
    if (!baru && D.shift.length > 1) aksi.unshift({ label: '<svg class="h-4 w-4"><use href="#i-hapus"/></svg>', kelas: 'bahaya', nilai: 'hapus' });
    dialog(baru ? 'Shift Baru' : 'Ubah Shift ' + s.nama, html, aksi, function () {
      var h = $('#dlgAksi button[data-i="0"]');
      if (!baru && D.shift.length > 1 && h) { h.setAttribute('aria-label', 'Hapus shift'); h.style.flex = '0 0 44px'; }
    }).then(function (v) {
      if (!v) return;
      if (v === 'hapus') {
        var pakai = D.karyawan.filter(function (k) { return k.shift === s.id; }).length;
        if (pakai) { toast('Masih dipakai ' + pakai + ' karyawan'); return; }
        D.shift = D.shift.filter(function (x) { return x.id !== s.id; }); simpan(); renderSemua(); toast('Shift dihapus'); return;
      }
      Object.keys(v).forEach(function (x) { s[x] = v[x]; });
      if (baru) { s.id = 's' + uid(); D.shift.push(s); }
      simpan(); renderSemua(); toast('Shift disimpan');
    });
  }

  // ---------- ATUR ----------
  var aturAktif = 'shift';
  function bukaAturTab(tab) {
    aturAktif = tab || 'shift';
    $$('.seg[data-atur]').forEach(function (b) { b.setAttribute('aria-selected', b.getAttribute('data-atur') === aturAktif); });
    $$('.atur-pane').forEach(function (p) { p.hidden = p.id !== 'atur-' + aturAktif; });
  }
  function renderSimulasiTarif() {
    var box = $('#simulasiTarif'); if (!box) return;
    var m = angka($('#inMakan') ? $('#inMakan').value : D.uang.makan);
    var l = angka($('#inLembur') ? $('#inLembur').value : D.uang.lembur);
    var pt = angka($('#inPotTelat') ? $('#inPotTelat').value : D.uang.potTelat);
    var pa = angka($('#inPotAlpa') ? $('#inPotAlpa').value : D.uang.potAlpa);
    var ml = Math.min(240, angka($('#inMinLembur') ? $('#inMinLembur').value : D.uang.minLembur));
    var exMasuk22 = 22 * m + 2 * l;
    var exBersih = exMasuk22 - pt;
    box.innerHTML =
      '<div class="flex items-center justify-between rounded-xl bg-white/80 px-3 py-2.5 dark:bg-slate-900/70"><span class="text-slate-600 dark:text-slate-300">Hadir 22 hari</span><b class="font-extrabold text-emerald-700 tabular-nums dark:text-emerald-400">+' + rp(22 * m) + '</b></div>' +
      '<div class="flex items-center justify-between rounded-xl bg-white/80 px-3 py-2.5 dark:bg-slate-900/70"><span class="text-slate-600 dark:text-slate-300">Lembur 2 jam (lewat ' + ml + ' mnt)</span><b class="font-extrabold text-emerald-700 tabular-nums dark:text-emerald-400">+' + rp(2 * l) + '</b></div>' +
      '<div class="flex items-center justify-between rounded-xl bg-white/80 px-3 py-2.5 dark:bg-slate-900/70"><span class="text-slate-600 dark:text-slate-300">Potongan (1 telat / 1 alpa)</span><b class="font-bold text-red-600 tabular-nums dark:text-red-400">−' + rp(pt) + ' / −' + rp(pa) + '</b></div>' +
      '<div class="flex items-center justify-between border-t border-emerald-200/70 pt-3 dark:border-emerald-900/60"><span class="font-bold text-slate-800 dark:text-slate-200">Contoh bersih (22 hr + 2j + 1 telat)</span><b class="text-base font-extrabold text-emerald-700 tabular-nums dark:text-emerald-300">' + rp(exBersih) + '</b></div>';
  }
  function renderAtur() {
    bukaAturTab(aturAktif);
    renderShift();
    $('#pakaiLokasi').checked = D.kantor.pakai; $('#wajibRadius').checked = D.kantor.wajib;
    $('#inLat').value = D.kantor.lat == null ? '' : D.kantor.lat;
    $('#inLng').value = D.kantor.lng == null ? '' : D.kantor.lng;
    $('#inRadius').value = D.kantor.radius;
    $('#pakaiSelfie').checked = D.selfie.pakai; $('#wajibSelfie').checked = D.selfie.wajib;
    $('#inPinAdmin').value = D.pinAdmin;
    $('#inMakan').value = D.uang.makan.toLocaleString('id-ID');
    $('#inLembur').value = D.uang.lembur.toLocaleString('id-ID');
    $('#inPotTelat').value = D.uang.potTelat.toLocaleString('id-ID');
    $('#inPotAlpa').value = D.uang.potAlpa.toLocaleString('id-ID');
    $('#inMinLembur').value = D.uang.minLembur;
    var rd = $('#ringkasDataAtur');
    if (rd) rd.textContent = D.karyawan.length + ' karyawan · ' + D.absen.length + ' absen · ' + D.izin.length + ' izin';
    renderSimulasiTarif();
  }

  // ---------- KIOSK ----------
  function renderKiosk() {
    var hariIni = kunciTgl(new Date());
    $('#kioskGrid').innerHTML = aktif().map(function (k) {
      var bukaRec = absenTerbuka(k.id), rec = absenTgl(k.id, hariIni), ket = bukaRec ? 'Masuk ' + jamDari(bukaRec.masuk) : rec && rec.pulang ? 'Selesai' : 'Belum absen';
      return '<button type="button" class="flex flex-col items-center gap-2 rounded-2xl border border-white/20 bg-white/10 px-3 py-4 text-center backdrop-blur transition hover:bg-white/20 active:scale-95" data-kk="' + k.id + '" aria-label="' + esc(k.nama + ', ' + ket) + '">' +
        avatar(k, '!h-14 !w-14 !text-lg ring-2 ring-white/30') +
        '<b class="text-sm font-bold text-white">' + esc(k.nama) + '</b>' +
        '<small class="rounded-full px-2.5 py-0.5 text-[11px] font-bold ' + (bukaRec ? 'bg-emerald-200 text-emerald-950' : 'bg-white/20 text-white') + '">' + ket + '</small></button>';
    }).join('');
    $$('[data-kk]').forEach(function (b) { b.onclick = function () { prosesAbsen(b.getAttribute('data-kk'), 'kiosk'); }; });
  }
  function bukaKiosk() {
    $('#kiosk').hidden = false; document.body.style.overflow = 'hidden'; renderKiosk(); detik();
    if (document.documentElement.requestFullscreen && !DEMO) document.documentElement.requestFullscreen().catch(function () {});
  }
  function tutupKiosk() {
    perluAdmin().then(function (ok) {
      if (!ok) return;
      $('#kiosk').hidden = true; document.body.style.overflow = '';
      if (document.fullscreenElement && document.exitFullscreen) document.exitFullscreen().catch(function () {});
      buka(halAktif);
    });
  }

  // ---------- Pop-up Prototipe ----------
  function initProtoPopup() {
    var ov = $('#protoOverlay');
    if (!ov) return;
    var sekali = ov.getAttribute('data-sekali') !== '0';
    var kunci = 'proto-popup-ditutup:' + (location.pathname || '/');
    var nama = ov.getAttribute('data-nama') || document.title || 'Aplikasi Web';
    var url = 'https://wa.me/6285143875550?text=' + encodeURIComponent('Halo Kak, saya sudah mencoba prototipe "' + nama + '" dan tertarik untuk informasi / pengembangan lebih lanjut.');
    var wa = $('#protoWaBox', ov);
    if (wa) wa.href = url;
    onEl('#protoTutupBtn', 'onclick', function () {
      ov.hidden = true;
      if (sekali) try { sessionStorage.setItem(kunci, '1'); } catch (e) {}
    });
    var sudah = false;
    if (sekali) try { sudah = sessionStorage.getItem(kunci) === '1'; } catch (e) {}
    if (!sudah) ov.hidden = false;
  }

  // ---------- Event Binding ----------
  function ikatEvent() {
    document.addEventListener('click', function (e) {
      var ddBtn = e.target.closest ? e.target.closest('.dd-btn') : null;
      if (ddBtn) {
        e.stopPropagation();
        var dd = ddBtn.closest('.dd'), bukaSaat = dd.classList.contains('buka');
        tutupDropdown(dd);
        dd.classList.toggle('buka', !bukaSaat);
        var m = $('.dd-menu', dd);
        if (m) {
          m.hidden = bukaSaat;
          if (!bukaSaat && m.scrollIntoView) try { m.scrollIntoView({ block: 'nearest' }); } catch (err) {}
        }
        ddBtn.setAttribute('aria-expanded', String(!bukaSaat));
        return;
      }
      var opt = e.target.closest ? e.target.closest('.dd-opt[data-val]') : null;
      if (opt) {
        var dd = opt.closest('.dd'), key = dd.dataset.dd;
        setDropdown(key, opt.dataset.val, dd.parentNode);
        tutupDropdown();
        if (key === 'pilihOrang') { setPerangkat(opt.dataset.val); renderAbsen(); }
        if (key === 'izinJenisFilter') { saringJenisIzin = opt.dataset.val; renderIzin(); }
        return;
      }
      if (!e.target.closest || !e.target.closest('.dd')) tutupDropdown();
    });
    document.addEventListener('keydown', function (e) {
      if (e.key === 'Escape') tutupDropdown();
    });

    onEl('#btnTemaApp', 'onclick', toggleTema);
    onEl('#btnTemaMobile', 'onclick', toggleTema);
    function konfirmasiResetKosong() {
      dialog('Kosongkan Semua Data?', '<p class="text-xs leading-relaxed text-slate-600 dark:text-slate-300">Seluruh data contoh/karyawan, catatan absen, pengajuan izin, dan foto selfie akan dikosongkan. Anda bisa mengisi ulang data contoh kapan saja di Pengaturan.</p>', [
        { label: 'Batal', nilai: null },
        { label: 'Ya, Kosongkan', kelas: 'bahaya', nilai: true }
      ]).then(function (ok) {
        if (!ok) return;
        var b = dataKosong(); b.shift = D.shift; b.uang = D.uang; b.kantor = D.kantor; b.selfie = D.selfie; b.pinAdmin = D.contoh ? '' : D.pinAdmin;
        if (D.contoh) sesiAdmin = true;
        D = b; setPerangkat(''); simpan(); fotoBersihkan(); renderSemua(); toast('Semua data dikosongkan');
      });
    }
    onEl('#btnResetApp', 'onclick', konfirmasiResetKosong);
    onEl('#btnResetMobile', 'onclick', konfirmasiResetKosong);
    $$('.nav[data-hal]').forEach(function (b) { b.onclick = function () { buka(b.getAttribute('data-hal')); }; });
    document.addEventListener('click', function (e) { var b = e.target.closest && e.target.closest('[data-buka]'); if (b) buka(b.getAttribute('data-buka')); });

    onEl('#tombolAbsen', 'onclick', function () { prosesAbsen(kidAbsen(), 'hp'); });
    onEl('#ajukanIzin', 'onclick', function () { formIzin(kidAbsen()); });
    onEl('#kalSebelum', 'onclick', function () { kalBulan.setMonth(kalBulan.getMonth() - 1); tglDipilih = null; renderKalender(); });
    onEl('#kalSesudah', 'onclick', function () { kalBulan.setMonth(kalBulan.getMonth() + 1); tglDipilih = null; renderKalender(); });
    onEl('#rekSebelum', 'onclick', function () { rekBulan.setMonth(rekBulan.getMonth() - 1); renderRekap(); });
    onEl('#rekSesudah', 'onclick', function () { rekBulan.setMonth(rekBulan.getMonth() + 1); renderRekap(); });

    $$('.seg[data-atur]').forEach(function (b) {
      b.onclick = function () { bukaAturTab(b.getAttribute('data-atur')); };
    });
    $$('[data-rad-p]').forEach(function (b) {
      b.onclick = function () { if ($('#inRadius')) $('#inRadius').value = b.getAttribute('data-rad-p'); };
    });
    $$('[data-lem-p]').forEach(function (b) {
      b.onclick = function () { if ($('#inMinLembur')) { $('#inMinLembur').value = b.getAttribute('data-lem-p'); renderSimulasiTarif(); } };
    });
    if ($('#inMinLembur')) $('#inMinLembur').addEventListener('input', renderSimulasiTarif);

    $$('.seg[data-saring]').forEach(function (b) {
      b.onclick = function () {
        saringIzin = b.getAttribute('data-saring');
        $$('.seg[data-saring]').forEach(function (x) { x.setAttribute('aria-selected', x === b); });
        renderIzin();
      };
    });
    onEl('#izinCari', 'oninput', function () {
      cariIzin = this.value || '';
      renderIzin();
    });
    onEl('#izinBaru', 'onclick', function () {
      var p = $('#izinPanelForm'); if (!p) return formIzin(kidAbsen());
      var bukaSaat = p.classList.contains('hidden');
      p.classList.toggle('hidden', !bukaSaat);
      this.setAttribute('aria-expanded', String(bukaSaat));
      if (bukaSaat && p.scrollIntoView) try { p.scrollIntoView({ behavior: 'smooth', block: 'start' }); } catch (err) {}
    });
    onEl('#izinFormTutup', 'onclick', tutupPanelIzinMobile);
    onEl('#karyCari', 'oninput', function () {
      cariKary = this.value || '';
      renderKaryawan();
    });
    onEl('#karyBaru', 'onclick', function () { formKaryawan(null); });
    onEl('#shiftBaru', 'onclick', function () { formShift(null); });
    onEl('#bukaKiosk', 'onclick', bukaKiosk);
    onEl('#bukaKiosk2', 'onclick', bukaKiosk);
    onEl('#tutupKiosk', 'onclick', tutupKiosk);

    $$('#formUang input[inputmode="numeric"]').forEach(function (i) {
      i.addEventListener('input', function () { var n = angka(i.value); i.value = n ? n.toLocaleString('id-ID') : ''; renderSimulasiTarif(); });
    });
    onEl('#formLokasi', 'onsubmit', function (e) {
      e.preventDefault();
      var lat = $('#inLat').value.trim(), lng = $('#inLng').value.trim(), la = parseFloat(lat), ln = parseFloat(lng);
      $('#inLat').removeAttribute('aria-invalid'); $('#inLng').removeAttribute('aria-invalid');
      if (lat && (isNaN(la) || la < -90 || la > 90)) { $('#inLat').setAttribute('aria-invalid', 'true'); toast('Lintang harus -90 s/d 90'); return; }
      if (lng && (isNaN(ln) || ln < -180 || ln > 180)) { $('#inLng').setAttribute('aria-invalid', 'true'); toast('Bujur harus -180 s/d 180'); return; }
      if ($('#wajibRadius').checked && (!lat || !lng)) { toast('Isi koordinat kantor dulu'); return; }
      D.kantor = { lat: lat ? la : null, lng: lng ? ln : null, radius: Math.max(20, Math.min(5000, angka($('#inRadius').value) || 100)), pakai: $('#pakaiLokasi').checked || $('#wajibRadius').checked, wajib: $('#wajibRadius').checked };
      simpan(); renderAtur(); toast('Lokasi kantor disimpan');
    });
    onEl('#lokasiSini', 'onclick', function () {
      var b = this; b.disabled = true; $('#lokasiInfo').textContent = 'Mengambil lokasi…';
      ambilLokasi().then(function (g) {
        b.disabled = false;
        if (g.galat) { $('#lokasiInfo').textContent = g.galat + '. Lokasi butuh izin browser & HTTPS.'; return; }
        $('#inLat').value = g.lat.toFixed(6); $('#inLng').value = g.lng.toFixed(6);
        $('#lokasiInfo').textContent = 'Lokasi didapat (±' + g.akurasi + ' m). Klik Simpan Lokasi.';
      });
    });
    onEl('#formSelfie', 'onsubmit', function (e) {
      e.preventDefault();
      var pin = $('#inPinAdmin').value.trim();
      if (pin && !/^\d{4,6}$/.test(pin)) { $('#inPinAdmin').setAttribute('aria-invalid', 'true'); toast('PIN admin harus 4–6 angka'); return; }
      $('#inPinAdmin').removeAttribute('aria-invalid');
      D.selfie = { pakai: $('#pakaiSelfie').checked || $('#wajibSelfie').checked, wajib: $('#wajibSelfie').checked };
      D.pinAdmin = pin; if (pin) sesiAdmin = true; D.contoh = D.contoh && pin === '1234';
      simpan(); renderAtur(); toast('Keamanan disimpan');
    });
    onEl('#formUang', 'onsubmit', function (e) {
      e.preventDefault();
      D.uang = { makan: angka($('#inMakan').value), lembur: angka($('#inLembur').value), potTelat: angka($('#inPotTelat').value), potAlpa: angka($('#inPotAlpa').value), minLembur: Math.min(240, angka($('#inMinLembur').value)) };
      D.absen.forEach(function (a) { a.lembur = hitungLembur(a, D.uang.minLembur); });
      simpan(); renderAtur(); toast('Tarif tunjangan & potongan disimpan');
    });
    onEl('#eksporSemua', 'onclick', eksporSemuaData);
    onEl('#backup', 'onclick', function () {
      fotoSemua().then(function (foto) {
        unduh('backup-absensi-' + kunciTgl(new Date()) + '.json', JSON.stringify({ aplikasi: 'absensi-karyawan', dibuat: new Date().toISOString(), data: D, foto: foto }), 'application/json');
        toast('Backup JSON diunduh');
      });
    });
    onEl('#pulihkan', 'onchange', function () {
      var f = this.files[0]; this.value = ''; if (!f) return;
      var r = new FileReader();
      r.onload = function () {
        var j; try { j = JSON.parse(r.result); } catch (e) { toast('Berkas bukan JSON yang valid'); return; }
        var d = j && j.data ? j.data : j;
        if (!d || !Array.isArray(d.karyawan) || !Array.isArray(d.absen)) { toast('Ini bukan backup Absensi Karyawan'); return; }
        dialog('Pulihkan Backup?', '<p class="text-xs text-slate-600 dark:text-slate-300">Data sekarang (' + D.karyawan.length + ' karyawan, ' + D.absen.length + ' absen) akan diganti dengan isi backup (' + d.karyawan.length + ' karyawan, ' + d.absen.length + ' absen).</p>', [{ label: 'Batal', nilai: null }, { label: 'Pulihkan', kelas: 'utama' }]).then(function (ok) {
          if (!ok) return;
          localStorage.setItem(KUNCI, JSON.stringify(d)); muat();
          var fotos = j.foto || {};
          fotoBersihkan().then(function () { return Promise.all(Object.keys(fotos).map(function (id) { return fotoSimpan(id, fotos[id]).catch(function () {}); })); }).then(function () { renderSemua(); toast('Backup dipulihkan'); });
        });
      };
      r.readAsText(f);
    });
    onEl('#isiContoh', 'onclick', function () {
      dialog('Isi Data Contoh?', '<p class="text-xs text-slate-600 dark:text-slate-300">Semua data saat ini diganti dengan 9 karyawan contoh dan riwayat absen ±5 minggu.</p>', [{ label: 'Batal', nilai: null }, { label: 'Isi Contoh', kelas: 'utama' }]).then(function (ok) {
        if (!ok) return;
        D = dataContoh(); simpan(); fotoBersihkan(); renderSemua(); toast('Data contoh dimuat');
      });
    });
    onEl('#hapusSemua', 'onclick', function () {
      dialog('Hapus Semua Data?', '<p class="text-xs leading-relaxed text-slate-600 dark:text-slate-300">Seluruh karyawan, absen, izin, dan selfie dihapus dari perangkat ini. Ketik <b>HAPUS</b> untuk lanjut.</p><label class="grid gap-1 text-xs font-semibold text-slate-600 dark:text-slate-400">Konfirmasi<input id="konf" autocomplete="off" class="rounded-xl border border-slate-200 bg-slate-50 px-3 py-2 text-sm text-slate-900 focus:border-emerald-500 focus:outline-none dark:border-slate-700 dark:bg-slate-950 dark:text-slate-100"></label>', [
        { label: 'Batal', nilai: null },
        { label: 'Hapus Semua', kelas: 'bahaya', nilai: function () { return $('#konf').value.trim().toUpperCase() === 'HAPUS'; } }
      ]).then(function (ok) {
        if (!ok) { if (ok === false) toast('Ketik HAPUS untuk konfirmasi'); return; }
        var b = dataKosong(); b.shift = D.shift; b.uang = D.uang; b.kantor = D.kantor; b.selfie = D.selfie; b.pinAdmin = D.pinAdmin;
        D = b; simpan(); fotoBersihkan(); renderSemua(); toast('Semua data dikosongkan');
      });
    });
  }

  // ---------- Mulai ----------
  try {
    muat();
    ikatEvent();
    perbaruiLabelTema();
    initProtoPopup();
    $$('[data-tema-nama]').forEach(function (e) { e.textContent = NAMA_TEMA; });
    detik();
    setInterval(detik, 1000);
    var awalHal = (location.hash || '').slice(1);
    if (awalHal === 'kiosk') { buka('absen'); bukaKiosk(); }
    else buka(['absen', 'kalender', 'rekap', 'izin', 'karyawan', 'atur'].indexOf(awalHal) >= 0 ? awalHal : 'absen');
  } catch (err) {
    console.error('Gagal memulai aplikasi:', err);
  }

  if ('serviceWorker' in navigator && location.protocol !== 'file:') {
    navigator.serviceWorker.getRegistrations().then(function (rs) {
      rs.forEach(function (r) { r.unregister(); });
    }).catch(function () {});
    if (window.caches && caches.keys) {
      caches.keys().then(function (ks) {
        ks.forEach(function (k) { if (/absensi/i.test(k)) caches.delete(k); });
      }).catch(function () {});
    }
  }

  window.__absensi = { rekapBulan: rekapBulan, data: function () { return D; }, buka: buka, toggleTema: toggleTema };
})();
