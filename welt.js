/* Kahlo-Duell: Inselwelt. Jede Kategorie ist eine schwebende 3D-Insel mit eigener Figur.
   Die Seite setzt Platzhalter <div class="spot" data-p="geo">, hier wird die passende Insel genau dorthin gezeichnet.
   Karussell: <div class="sky"><div class="ring" data-p="geo,his,…"></div>…</div>. Solange .sky nicht die Klasse "da" hat,
   kreisen alle Inseln groß im Bild. Danach fliegen die mit eigenem Platzhalter dorthin, der Rest kreist klein weiter. */
(function () {
  'use strict';
  var T = window.THREE, PI = Math.PI, R, cv = document.createElement('canvas');
  cv.id = 'welt'; cv.setAttribute('aria-hidden', 'true');
  try { R = new T.WebGLRenderer({ canvas: cv, antialias: true, alpha: true, powerPreference: 'low-power' }); } catch (e) { window.KDWelt = null; return; }
  document.body.prepend(cv); document.body.classList.add('dreid');
  R.outputEncoding = T.sRGBEncoding; R.toneMapping = T.ACESFilmicToneMapping; R.toneMappingExposure = 1.02;
  R.shadowMap.enabled = true; R.shadowMap.type = T.PCFSoftShadowMap;
  var S = new T.Scene(), FOV = 26, cam = new T.PerspectiveCamera(FOV, 1, 1, 200);
  var lin = function (h) { return new T.Color(h).convertSRGBToLinear(); };

  /* ---------- Licht ---------- */
  (function () {
    var s = new T.Scene(), pm = new T.PMREMGenerator(R); s.background = lin('#7fb4d6');
    [[0, 9, 3, 14, 6, '#ffffff', 2.2], [-9, 3, 5, 5, 9, '#fff0d8', 1], [9, 2, 4, 4, 9, '#d5ecff', .9]].forEach(function (a) { var m = new T.Mesh(new T.PlaneGeometry(a[3], a[4]), new T.MeshBasicMaterial({ color: lin(a[5]).multiplyScalar(a[6]), side: 2 })); m.position.set(a[0], a[1], a[2]); m.lookAt(0, 0, 0); s.add(m); });
    S.environment = pm.fromScene(s, .04).texture;
  })();
  var sun = new T.DirectionalLight(lin('#ffe6c4'), 2.1); sun.castShadow = true; sun.shadow.mapSize.set(2048, 2048); sun.shadow.normalBias = .02; sun.shadow.radius = 4; S.add(sun, sun.target);
  var rim = new T.DirectionalLight(lin('#bfe2ff'), .45); rim.position.set(6, -3, 4); S.add(rim);

  /* ---------- Bausteine ---------- */
  var mats = {};
  function mat(c, o) {
    o = o || {}; var k = c + JSON.stringify(o); if (mats[k]) return mats[k];
    var m = new T.MeshStandardMaterial({ color: lin(c), roughness: o.r === undefined ? .55 : o.r, metalness: o.m || 0, flatShading: !!o.f, transparent: !!o.a, opacity: o.a || 1, side: o.d ? 2 : 0 });
    if (o.e) { m.emissive = lin(c); m.emissiveIntensity = o.e; }
    return mats[k] = m;
  }
  var GEO = {
    b: function (w, h, d) { return new T.BoxGeometry(w, h, d); }, c: function (a, b, h, n) { return new T.CylinderGeometry(a, b, h, n || 28); },
    s: function (r) { return new T.SphereGeometry(r, 28, 20); }, k: function (r, h, n) { return new T.ConeGeometry(r, h, n || 28); },
    t: function (r, q, a) { return new T.TorusGeometry(r, q, 14, 48, a || PI * 2); }, i: function (r, d) { return new T.IcosahedronGeometry(r, d || 0); },
    h: function (r) { return new T.SphereGeometry(r, 32, 14, 0, PI * 2, 0, PI / 2); }, l: function (p) { return new T.LatheGeometry(p.map(function (a) { return new T.Vector2(a[0], a[1]); }), 40); },
    x: function (p, d, b) { var s = new T.Shape(); p.forEach(function (a, i) { a.length > 2 ? s.bezierCurveTo.apply(s, a) : i ? s.lineTo(a[0], a[1]) : s.moveTo(a[0], a[1]); }); return new T.ExtrudeGeometry(s, { depth: d, bevelEnabled: !!b, bevelSize: b || 0, bevelThickness: b || 0, bevelSegments: 4, curveSegments: 20 }); },
    p: function (p, r) { return new T.TubeGeometry(new T.CatmullRomCurve3(p.map(function (a) { return new T.Vector3(a[0], a[1], a[2]); })), 32, r, 12); }
  };
  // a(Form, Maße, Farbe, Ort, Drehung, Streckung, Material)
  function kit(g) {
    var a = function (f, dim, c, p, r, s, o) {
      var m = new T.Mesh(GEO[f].apply(null, dim), typeof c === 'string' ? mat(c, o) : c);
      if (p) m.position.set(p[0], p[1], p[2]); if (r) m.rotation.set(r[0] || 0, r[1] || 0, r[2] || 0); if (s) m.scale.set(s[0], s[1], s[2]);
      m.castShadow = !(o && o.a); m.receiveShadow = true; g.add(m); return m;
    };
    a.sub = function (x, y, z, s, ry) { var h = new T.Group(); h.position.set(x, y, z); if (s) h.scale.setScalar(s); if (ry) h.rotation.y = ry; g.add(h); return kit(h); };
    a.g = g; return a;
  }
  function pic(w, h, f) { var c = document.createElement('canvas'); c.width = w; c.height = h; f(c.getContext('2d'), w, h); var t = new T.CanvasTexture(c); t.encoding = T.sRGBEncoding; return new T.MeshStandardMaterial({ map: t, roughness: .5 }); }
  var each = function (n, f) { for (var i = 0; i < n; i++) f(i, i / n * PI * 2); };
  var GOLD = { m: .45, r: .28 }, W = '#f7f3ea', D = '#2a2742', AU = '#f0b94a', BR = '#8a5a3a';
  var tree = function (a, x, z, s, c) { var t = a.sub(x, 0, z, s); t('c', [.06, .08, .3], BR, [0, .15, 0]); each(3, function (i) { t('k', [.32 - i * .07, .38, 9], c || '#2f9e6a', [0, .42 + i * .2, 0], 0, 0, { f: 1 }); }); };
  var book = function (a, c, p, r, w, h, d) { var b = a.sub(p[0], p[1], p[2]); b.g.rotation.set(r[0], r[1], r[2]); b('b', [w, .03, d], c, [0, h, 0]); b('b', [w, .03, d], c, [0, 0, 0]); b('b', [.03, h, d], c, [-w / 2, h / 2, 0]); b('b', [w - .06, h - .02, d - .06], '#fff8e6', [0, h / 2, 0]); };

  /* ---------- 40 Figuren ---------- */
  var F = {
    geo: function (a) { a('c', [.3, .38, .1], BR, [0, .05, 0]); a('c', [.05, .05, .3], AU, [0, .22, 0], 0, 0, GOLD); a('s', [.44], '#2f8fe0', [0, .82, 0], 0, 0, { r: .3 }); [[.2, 1, .32, .2], [-.25, .8, .3, .19], [.1, .6, .36, .16], [-.1, 1.15, .18, .15], [.38, .75, .1, .14]].forEach(function (p) { a('i', [p[3], 1], '#57c26a', [p[0], p[1], p[2]], 0, 0, { f: 1 }); }); a('t', [.53, .035], AU, [0, .82, 0], [0, .3, .4], 0, GOLD); },
    his: function (a) { [.05, 1.25].forEach(function (y) { a('c', [.44, .44, .1], BR, [0, y, 0]); }); a('k', [.33, .55], '#cfeaff', [0, .375, 0], 0, 0, { a: .45, r: .05 }); a('k', [.33, .55], '#cfeaff', [0, .925, 0], [PI, 0, 0], 0, { a: .45, r: .05 }); a('k', [.27, .3], '#f2c56b', [0, .26, 0]); a('k', [.2, .32], '#f2c56b', [0, .82, 0], [PI, 0, 0]); a('c', [.015, .015, .4], '#f2c56b', [0, .5, 0]); each(3, function (i, w) { a('c', [.035, .035, 1.15], AU, [Math.cos(w + .5) * .38, .65, Math.sin(w + .5) * .38], 0, 0, GOLD); }); },
    tie: function (a) { var o = '#f07a2c'; a('k', [.36, .85], o, [0, .42, 0]); a('s', [.2], W, [0, .38, .19], 0, [.9, 1.3, .6]); a('s', [.3], o, [0, .92, .06], 0, [1.1, .95, 1]); a('k', [.15, .3], W, [0, .85, .38], [PI / 2, 0, 0]); a('s', [.045], D, [0, .87, .54]); [-1, 1].forEach(function (s) { a('k', [.12, .28, 4], o, [s * .19, 1.24, .02], [0, .8, -s * .2]); a('s', [.04], D, [s * .12, .98, .32]); a('s', [.1], D, [s * .17, .06, .28], 0, [1, .7, 1.4]); }); a('s', [.18], o, [.42, .3, -.12], [0, 0, -.6], [.8, 2, .8]); a('s', [.12], W, [.62, .6, -.12]); },
    nat: function (a) { a('c', [.09, .15, .7], BR, [0, .35, 0]); [[0, 1.1, 0, .4], [-.3, .88, .1, .27], [.32, .9, .05, .29], [.05, .86, .28, .25], [0, .95, -.25, .28]].forEach(function (p, i) { a('i', [p[3], 1], i % 2 ? '#3fae5d' : '#5cc36c', [p[0], p[1], p[2]], 0, 0, { f: 1 }); }); [[.45, .3, 1], [-.42, .34, .7]].forEach(function (p) { var m = a.sub(p[0], 0, p[1], p[2]); m('c', [.06, .07, .2], W, [0, .1, 0]); m('h', [.17], '#e8453c', [0, .18, 0]); m('s', [.035], W, [.06, .33, .06]); m('s', [.03], W, [-.07, .3, .08]); }); },
    all: function (a) { a('l', [[[0, .28], [.22, .28], [.28, .55], [.27, .85], [.18, 1.15], [0, 1.45]]], W, [0, 0, 0], 0, 0, { r: .3 }); a('l', [[[.185, 1.14], [.1, 1.3], [0, 1.47]]], '#ef4f45', [0, 0, 0], 0, [1.04, 1.01, 1.04]); a('t', [.11, .03], AU, [0, .85, .255], 0, 0, GOLD); a('s', [.1], '#62c6ff', [0, .85, .22], 0, [1, 1, .5], { r: .1 }); each(3, function (i, w) { a('x', [[[0, 0], [.28, -.28], [.28, .02], [0, .32]], .05, .01], '#ef4f45', [Math.cos(w + .5) * .22, .36, Math.sin(w + .5) * .22], [0, -w - .5, 0]); }); a('c', [.14, .19, .1], D, [0, .24, 0]); a('k', [.15, .3], '#ffb52e', [0, .08, 0], [PI, 0, 0], 0, { e: 1.4 }); each(6, function (i, w) { a('s', [.13], '#f2edf7', [Math.cos(w) * .34, .04, Math.sin(w) * .34], 0, [1, .7, 1]); }); },
    kor: function (a) { a('x', [[[0, -.45], [-.15, -.2, -.62, .02, -.6, .32], [-.57, .62, -.15, .66, 0, .36], [.15, .66, .57, .62, .6, .32], [.62, .02, .15, -.2, 0, -.45]], .22, .1], '#f0465a', [0, .7, -.11], 0, 0, { r: .25 }); a('p', [[[-.6, .72, .24], [-.25, .72, .24], [-.15, .95, .24], [0, .45, .24], [.12, .82, .24], [.2, .72, .24], [.6, .72, .24]], .028], W); a('c', [.3, .36, .1], W, [0, .05, 0]); a('c', [.05, .05, .2], AU, [0, .16, 0], 0, 0, GOLD); },
    phy: function (a) { a('l', [[[0, .02], [.46, .02], [.48, .1], [.14, .8], [.14, 1.12], [.19, 1.16]]], '#dff4ff', [0, 0, 0], 0, 0, { a: .4, r: .05, d: 1 }); a('l', [[[0, .05], [.43, .05], [.44, .1], [.26, .52], [0, .52]]], '#b14bf0', [0, 0, 0], 0, 0, { r: .2, e: .25 }); [[.08, .62, .05, .06], [-.06, .78, 0, .05], [.03, 1.25, 0, .09], [.14, 1.42, .02, .06]].forEach(function (p) { a('s', [p[3]], '#d59bff', [p[0], p[1], p[2]], 0, 0, { r: .15, e: .3 }); }); var t = a.sub(.55, 0, .2, .8); t('c', [.09, .09, .55], '#dff4ff', [0, .3, 0], 0, 0, { a: .4, r: .05 }); t('c', [.075, .075, .3], '#38d6a0', [0, .19, 0], 0, 0, { e: .25 }); },
    mat: function (a) { [['1', '#f0524a', -.32, .27, .12, .2], ['2', '#2f8fe0', .32, .27, .08, -.25], ['3', '#35b26a', 0, .79, .1, .1]].forEach(function (q) { a('b', [.52, .52, .52], pic(128, 128, function (g) { g.fillStyle = q[1]; g.fillRect(0, 0, 128, 128); g.strokeStyle = '#fff'; g.lineWidth = 8; g.strokeRect(10, 10, 108, 108); g.fillStyle = '#fff'; g.font = '800 88px Outfit,Arial,sans-serif'; g.textAlign = 'center'; g.textBaseline = 'middle'; g.fillText(q[0], 64, 70); }), [q[2], q[3], q[4]], [0, q[5], 0]); }); a('c', [.045, .045, .3], AU, [.02, 1.28, .1], [0, 0, 0], 0, GOLD); a('c', [.045, .045, .3], AU, [.02, 1.28, .1], [0, 0, PI / 2], 0, GOLD); },
    tec: function (a) { var gear = function (x, y, z, r, n, c) { var g = a.sub(x, y, z); g.g.rotation.x = PI / 2; g('c', [r, r, .16], c, 0, 0, 0, { m: .7, r: .3 }); each(n, function (i, w) { g('b', [r * .34, .16, r * .3], c, [Math.cos(w) * r * 1.08, 0, Math.sin(w) * r * 1.08], [0, -w, 0], 0, { m: .7, r: .3 }); }); g('c', [r * .42, r * .42, .2], D); g('c', [r * .2, r * .2, .24], AU, 0, 0, 0, GOLD); }; gear(-.18, .52, 0, .4, 10, '#b9c4d6'); gear(.37, .98, .02, .25, 8, '#f08a3c'); gear(.42, .3, .1, .2, 7, '#53b7c9'); },
    com: function (a) { a('b', [1.1, .07, .72], '#c9d0de', [0, .06, .1], 0, 0, { m: .6, r: .3 }); a('b', [.92, .02, .36], D, [0, .1, 0]); a('b', [.3, .012, .18], '#9aa3b5', [0, .1, .32]); var s = a.sub(0, .1, -.26); s.g.rotation.x = -.22; s('b', [1.1, .76, .05], '#c9d0de', [0, .38, 0], 0, 0, { m: .6, r: .3 }); s('b', [1, .66, .02], '#161a3a', [0, .39, .03]); [['#ff7ab0', -.28, .3], ['#6fe0ff', -.12, .46], ['#ffd45a', -.2, .34], ['#7ff0a8', .02, .5], ['#c79bff', -.24, .26]].forEach(function (l, i) { s('b', [l[2], .05, .01], l[0], [l[1], .62 - i * .11, .045], 0, 0, { e: 1 }); }); },
    mus: function (a) { var c = '#ffcf4a', o = { m: .5, r: .25 }; [-.32, .32].forEach(function (x) { a('s', [.2], c, [x, .22 + (x > 0 ? .06 : 0), 0], [0, 0, .4], [1.15, .82, .8], o); a('c', [.04, .04, .95], c, [x + .17, .7 + (x > 0 ? .06 : 0), 0], 0, 0, o); }); a('b', [.72, .17, .1], c, [.17, 1.17, 0], [0, 0, .09], 0, o); a('b', [.66, .09, .09], c, [.17, .93, 0], [0, 0, .09], 0, o); },
    fil: function (a) { a('b', [1.05, .68, .1], D, [0, .38, 0]); a('b', [.95, .02, .02], W, [0, .5, .055]); a('b', [.95, .02, .02], W, [0, .3, .055]); a('b', [.02, .2, .02], W, [.1, .2, .055]); var bar = function (y, r) { var s = a.sub(-.52, y, 0); s.g.rotation.z = r; s('b', [1.05, .15, .11], W, [.52, .08, 0]); each(4, function (i) { s('b', [.13, .155, .115], D, [.14 + i * .26, .08, 0], [0, 0, 0]); }); }; bar(.72, 0); bar(.88, .32); a('c', [.26, .26, .08], '#c4ccda', [.5, .3, .28], [PI / 2, 0, 0], 0, { m: .8, r: .3 }); each(5, function (i, w) { a('c', [.06, .06, .1], D, [.5 + Math.cos(w) * .15, .3 + Math.sin(w) * .15, .28], [PI / 2, 0, 0]); }); },
    ser: function (a) { a('b', [1, .74, .5], '#d9683f', [0, .57, 0]); a('b', [.68, .56, .04], D, [-.11, .57, .25]); a('b', [.58, .46, .03], '#7fe3ff', [-.11, .57, .275], 0, 0, { e: .9 }); [.72, .52].forEach(function (y) { a('c', [.06, .06, .06], AU, [.37, y, .27], [PI / 2, 0, 0], 0, GOLD); }); [-.35, .35].forEach(function (x) { a('c', [.035, .025, .22], BR, [x, .1, .12], [0, 0, x * .5]); a('c', [.015, .015, .48], '#c9d0de', [x * .5, 1.13, 0], [0, 0, -x * 1.6], 0, { m: .8, r: .3 }); a('s', [.04], '#ff5a4a', [x * .5 + x * .37, 1.34, 0]); }); },
    buc: function (a) { book(a, '#c8453c', [0, .02, 0], [0, .15, 0], .95, .2, .68); book(a, '#2f74c0', [.02, .26, 0], [0, -.2, 0], .85, .18, .62); book(a, '#e3a33b', [-.02, .48, 0], [0, .3, 0], .78, .16, .56); book(a, '#4a9c62', [.05, .72, .02], [0, -.1, .0], .66, .14, .5); a('b', [.07, .3, .01], '#ffde6a', [.3, .78, .28]); a('c', [.09, .08, .2], W, [-.05, .98, 0]); a('t', [.06, .018], W, [.06, .98, 0]); },
    kun: function (a) { [-.3, .3].forEach(function (x) { a('c', [.03, .03, 1.35], BR, [x, .64, .02], [-.12, 0, -x * .45]); }); a('c', [.03, .03, 1.3], BR, [0, .6, -.25], [.32, 0, 0]); a('b', [.85, .06, .12], BR, [0, .38, .12]); a('b', [.8, .64, .05], pic(256, 200, function (g) { g.fillStyle = '#fdf3dc'; g.fillRect(0, 0, 256, 200); [['#ff8a5c', 190, 60, 34], ['#4bb3d6', 60, 150, 70], ['#3f9e6a', 170, 180, 66], ['#f2c14e', 80, 60, 22]].forEach(function (c) { g.fillStyle = c[0]; g.beginPath(); g.arc(c[1], c[2], c[3], 0, 7); g.fill(); }); }), [0, .74, .12], [-.12, 0, 0]); var p = a.sub(.5, .06, .38, .9); p('c', [.22, .22, .04], '#c98f5c', 0, 0, [1.2, 1, 1]); ['#f0465a', '#ffd45a', '#4bb3d6', '#57c26a'].forEach(function (c, i) { p('s', [.05], c, [-.14 + i * .095, .04, i % 2 ? .06 : -.06], 0, [1, .6, 1]); }); },
    spo: function (a) { a('c', [.3, .34, .16], D, [0, .08, 0]); a('l', [[[.2, .16], [.07, .24], [.06, .46], [.2, .56], [.36, .8], [.4, 1.15], [.37, 1.15], [.32, .82], [0, .62]]], AU, 0, 0, 0, { m: .45, r: .25, d: 1 }); [-1, 1].forEach(function (s) { a('t', [.17, .035], AU, [s * .45, .92, 0], 0, 0, GOLD); }); a('x', [[[0, .15], [.04, .05], [.15, .05], [.06, -.02], [.09, -.13], [0, -.06], [-.09, -.13], [-.06, -.02], [-.15, .05], [-.04, .05]], .03, .01], '#ef4f45', [0, .9, .36]); },
    ess: function (a) { a('c', [.46, .4, .16], '#e0974a', [0, .12, 0]); a('c', [.49, .49, .12], '#6b3a22', [0, .27, 0]); a('b', [.8, .035, .8], '#ffc93c', [0, .35, 0], [0, .5, 0]); a('c', [.47, .47, .07], '#e8453c', [0, .41, 0]); each(12, function (i, w) { a('s', [.13], '#6cc04a', [Math.cos(w) * .42, .47, Math.sin(w) * .42], 0, [1, .35, 1]); }); a('h', [.48], '#e8a252', [0, .5, 0], 0, [1, .82, 1], { r: .35 }); each(9, function (i, w) { a('s', [.03], '#fff1cf', [Math.cos(w * 2.3) * (.12 + i * .025), .88 - i * .017, Math.sin(w * 2.3) * (.12 + i * .025)], 0, [1, .6, 1.4]); }); },
    spr: function (a) { a('s', [.46], W, [-.12, .85, 0], 0, [1.2, .82, .55], { r: .3 }); a('k', [.13, .32], W, [-.42, .43, 0], [PI, 0, -.4]); [-.4, -.12, .16].forEach(function (x) { a('s', [.075], '#5b62d6', [x, .85, .24]); }); a('s', [.27], '#ff8a5c', [.44, .42, .25], 0, [1.2, .85, .6], { r: .3 }); a('k', [.08, .2], '#ff8a5c', [.58, .15, .25], [PI, 0, .4]); [.34, .54].forEach(function (x) { a('b', [.09, .04, .03], W, [x, .43, .42]); }); },
    myt: function (a) { var c = '#38b58a', o = { r: .4 }; a('t', [.22, .1, PI], c, [.48, 0, 0], 0, 0, o); a('t', [.27, .12, PI], c, [.05, 0, 0], 0, 0, o); a('k', [.08, .3], c, [.72, .12, 0], [0, 0, -.7]); a('p', [[[-.32, -.05, 0], [-.42, .4, 0], [-.3, .75, 0], [-.42, 1.02, 0]], .13], c, 0, 0, 0, o); a('s', [.2], c, [-.5, 1.08, 0], 0, [1.35, .9, .95], o); a('s', [.12], c, [-.72, 1.02, 0], 0, [1.2, .7, 1], o); [-1, 1].forEach(function (s) { a('k', [.05, .24], '#ffd98a', [-.36, 1.3, s * .1], [s * .3, 0, -.5]); a('s', [.045], '#ffe14a', [-.56, 1.16, s * .14], 0, 0, { e: .6 }); a('s', [.022], D, [-.59, 1.165, s * .175]); }); [[.05, .4], [.48, .33], [-.26, .55], [-.2, .8]].forEach(function (p) { a('k', [.07, .17, 4], '#ff9a4a', [p[0], p[1], 0]); }); },
    bre: function (a) { var die = function (x, y, z, s, c, rx, ry) { var d = a.sub(x, y, z, s); d.g.rotation.set(rx, ry, 0); d('b', [.5, .5, .5], c, 0, 0, 0, { r: .25 }); var q = .13, dot = function (p) { d('s', [.05], c === W ? D : W, p, 0, 0); }; [[-q, -q], [q, q], [0, 0]].forEach(function (p) { dot([p[0], p[1], .24]); }); [[-q, -q], [q, q], [-q, q], [q, -q]].forEach(function (p) { dot([p[0], .24, p[1]]); }); [[-q, q], [q, -q]].forEach(function (p) { dot([.24, p[0], p[1]]); dot([-.24, p[0], p[1]]); }); }; die(-.3, .27, .1, 1, W, 0, .4); die(.32, .23, .28, .85, '#e8453c', 0, -.3); a('l', [[[0, 0], [.24, 0], [.24, .08], [.1, .3], [.08, .55], [.16, .62], [0, .64]]], '#3f7fe0', [.12, 0, -.28], 0, [1.15, 1.25, 1.15], { r: .3 }); a('s', [.19], '#3f7fe0', [.12, .95, -.28], 0, 0, { r: .3 }); },
    vid: function (a) { var g = a.sub(0, .62, 0); g.g.rotation.x = -.25; var c = '#6b5bd6', o = { r: .35 }; g('s', [.34], c, [-.38, 0, 0], 0, [1, 1, .55], o); g('s', [.34], c, [.38, 0, 0], 0, [1, 1, .55], o); g('b', [.76, .5, .3], c, [0, .06, 0], 0, 0, o); [-1, 1].forEach(function (s) { g('s', [.17], c, [s * .52, -.3, 0], [0, 0, s * .35], [.8, 1.6, .9], o); }); g('b', [.24, .08, .06], D, [-.4, .06, .2]); g('b', [.08, .24, .06], D, [-.4, .06, .2]); [['#ff5a4a', .4, .17], ['#ffd45a', .51, .06], ['#57d68d', .4, -.05], ['#5fc6ff', .29, .06]].forEach(function (b) { g('s', [.055], b[0], [b[1], b[2], .2], 0, 0, { e: .3 }); }); [-.14, .14].forEach(function (x) { g('c', [.085, .085, .1], D, [x, -.12, .19], [PI / 2, 0, 0]); }); a('c', [.26, .34, .12], D, [0, .06, 0]); a('c', [.06, .08, .3], D, [0, .22, 0]); },
    deu: function (a) { var s = '#ead9b0'; a('b', [1.3, .1, .5], s, [0, .05, 0]); each(6, function (i) { a('c', [.055, .065, .66], s, [-.55 + i * .22, .43, .12]); a('c', [.055, .065, .66], s, [-.55 + i * .22, .43, -.12]); }); a('b', [1.3, .14, .46], s, [0, .83, 0]); a('b', [1.1, .14, .38], s, [0, .97, 0]); a('b', [.4, .1, .24], '#4f9c86', [0, 1.09, 0]); each(4, function (i) { a('s', [.055], '#4f9c86', [-.17 + i * .11, 1.2, .1], 0, [.7, 1.2, 1.3]); }); a('c', [.03, .05, .2], '#4f9c86', [0, 1.24, -.05]); a('s', [.045], '#4f9c86', [0, 1.37, -.05]); },
    rei: function (a) { a('b', [.85, .62, .32], '#2f9ec4', [-.06, .4, 0], 0, 0, { r: .3 }); [-.3, .18].forEach(function (x) { a('b', [.07, .64, .34], BR, [x, .4, 0]); a('c', [.06, .06, .08], D, [x, .06, 0], [PI / 2, 0, 0]); }); a('t', [.13, .03, PI], BR, [-.06, .71, 0]); a('c', [.11, .11, .02], '#ffd45a', [-.06, .42, .165], [PI / 2, 0, 0]); a('b', [.16, .1, .02], '#ff7a6b', [.28, .22, .165], [0, 0, .3]); a('p', [[[.55, 0, -.1], [.6, .5, -.1], [.52, 1.05, -.1]], .045], BR); each(6, function (i, w) { a('s', [.28], '#35b26a', [.52 + Math.cos(w) * .22, 1.08, -.1 + Math.sin(w) * .22], [0, -w, -.4], [1, .12, .35]); }); },
    mob: function (a) { var c = '#ef4f45'; a('b', [1.15, .24, .56], c, [0, .3, 0], 0, 0, { r: .25 }); a('x', [[[-.38, 0], [-.24, .28], [.2, .28], [.38, 0]], .46, .02], c, [-.03, .42, -.23], 0, 0, { r: .25 }); a('x', [[[-.31, 0], [-.21, .22], [-.04, .22], [-.04, 0]], .53, 0], '#a9e4ff', [-.03, .43, -.265], 0, 0, { r: .1 }); a('x', [[[.02, 0], [.02, .22], [.17, .22], [.3, 0]], .53, 0], '#a9e4ff', [-.03, .43, -.265], 0, 0, { r: .1 }); [-.36, .36].forEach(function (x) { [-.27, .27].forEach(function (z) { a('c', [.17, .17, .12], D, [x, .17, z], [PI / 2, 0, 0]); a('c', [.08, .08, .14], '#d5dbe6', [x, .17, z], [PI / 2, 0, 0], 0, { m: .8, r: .3 }); }); }); [-.17, .17].forEach(function (z) { a('s', [.06], '#fff2b0', [.57, .34, z], 0, 0, { e: 1 }); }); a('b', [.1, .06, .6], '#d5dbe6', [.57, .2, 0]); },
    wir: function (a) { [[-.38, 4], [.02, 7], [.42, 10]].forEach(function (q) { each(q[1], function (i) { a('c', [.19, .19, .075], i % 2 ? '#e0a63a' : AU, [q[0] + Math.sin(i * 2) * .012, .04 + i * .083, .05], 0, 0, GOLD); }); }); a('p', [[[-.6, .5, -.2], [-.25, .72, -.2], [.05, .75, -.2], [.48, 1.18, -.2]], .04], '#57d68d', 0, 0, 0, { e: .3 }); a('k', [.12, .24], '#57d68d', [.56, 1.27, -.2], [0, 0, -.8], 0, { e: .3 }); },
    fes: function (a) { a('b', [.66, .5, .6], '#8a5be0', [-.1, .26, .05]); a('b', [.72, .12, .66], '#9d70f0', [-.1, .55, .05]); a('b', [.12, .64, .68], '#ffd45a', [-.1, .31, .05]); a('b', [.74, .64, .12], '#ffd45a', [-.1, .31, .05]); [-1, 1].forEach(function (s) { a('t', [.11, .035], '#ffd45a', [-.1 + s * .11, .7, .05], [0, .4 * s, s * .5]); }); [['#ff6b7a', .38, 1.15, 0], ['#5fc6ff', .62, .92, .1], ['#7be08a', .22, .98, -.22]].forEach(function (b) { a('s', [.19], b[0], [b[1], b[2], b[3]], 0, [1, 1.18, 1], { r: .2 }); a('c', [.008, .008, .7], W, [(b[1] + .4) / 2, b[2] - .52, b[3]], [0, 0, (.4 - b[1]) * .9]); }); },
    ant: function (a) { var s = '#f3ead8'; [[1.3, 0], [1.18, 1], [1.06, 2]].forEach(function (q) { a('b', [q[0], .08, q[0] * .7], s, [0, .04 + q[1] * .08, 0]); }); each(5, function (i) { [-.28, .28].forEach(function (z) { a('c', [.055, .065, .55], s, [-.42 + i * .21, .51, z]); }); }); a('b', [.75, .5, .3], '#e2d3b5', [0, .5, 0]); a('b', [1.06, .09, .74], s, [0, .83, 0]); a('x', [[[-.56, 0], [0, .3], [.56, 0]], .74, 0], '#e58a5c', [0, .87, -.37]); a('s', [.06], AU, [0, 1.2, .34], 0, 0, GOLD); },
    mit: function (a) { var s = '#d8cbb4', r = '#6b4bd1'; a('b', [.85, .5, .62], s, [0, .25, 0]); [[-.45, .3, .8], [.45, .3, .8], [-.45, -.3, .95], [.45, -.3, .95], [0, -.1, 1.15]].forEach(function (p) { a('c', [.15, .17, p[2]], s, [p[0], p[2] / 2, p[1]]); a('c', [.19, .17, .08], s, [p[0], p[2], p[1]]); a('k', [.21, .34], r, [p[0], p[2] + .2, p[1]]); a('s', [.03], AU, [p[0], p[2] + .38, p[1]], 0, 0, GOLD); }); a('b', [.22, .3, .06], '#5a3a26', [0, .15, .31]); each(5, function (i) { a('b', [.09, .09, .09], s, [-.32 + i * .16, .54, .28]); }); [-.24, .24].forEach(function (x) { a('b', [.07, .12, .03], '#ffcf6a', [x, .33, .315], 0, 0, { e: 1 }); }); },
    hau: function (a) { [[-.42, .7, .1, .3, '#5fa8d6'], [-.1, 1.1, -.12, .3, '#7d8fe8'], [.24, .85, .12, .28, '#ef8f6b'], [.5, .55, -.05, .26, '#f2c14e'], [-.15, .45, .3, .26, '#57bfa0']].forEach(function (b) { a('b', [b[3], b[1], b[3]], b[4], [b[0], b[1] / 2, b[2]]); for (var y = 0; y < b[1] / .15 - 1; y++) for (var x = 0; x < 3; x++) a('b', [.05, .07, .012], (x + y) % 4 ? '#fff1b8' : '#3a4470', [b[0] - .08 + x * .08, .1 + y * .15, b[2] + b[3] / 2], 0, 0, (x + y) % 4 ? { e: .6 } : {}); }); a('c', [.012, .012, .4], W, [-.1, 1.3, -.12]); a('b', [.22, .13, .015], '#ef4f45', [.02, 1.43, -.12]); },
    mee: function (a) { a('t', [.52, .13], '#36b5dc', [0, .02, 0], [PI / 2, 0, 0], 0, { r: .15 }); each(5, function (i) { var w = .29 - i * .03; a('c', [w - .03, w, .22], i % 2 ? '#e8453c' : W, [0, .13 + i * .22, 0]); }); a('c', [.24, .24, .05], '#e8453c', [0, 1.13, 0]); a('c', [.11, .11, .18], '#fff0a0', [0, 1.24, 0], 0, 0, { e: 1.4 }); a('k', [.19, .18], '#e8453c', [0, 1.42, 0]); each(7, function (i, w) { a('i', [.1 + i % 3 * .03], '#8d97a5', [Math.cos(w) * .34, .05, Math.sin(w) * .34], [i, i, 0], 0, { f: 1 }); }); a('x', [[[-.2, .08], [.2, .08], [.13, -.04], [-.13, -.04]], .1, .01], BR, [.42, .14, .4]); a('x', [[[0, 0], [0, .32], [.2, .04]], .02, 0], W, [.42, .24, .45]); },
    urz: function (a) { a('c', [.2, .66, .95, 11], '#7a5146', [-.12, .47, -.1], 0, 0, { f: 1 }); a('c', [.17, .17, .06], '#ff7a1a', [-.12, .93, -.1], 0, 0, { e: 1.6 }); [[.06, .72, .17], [-.24, .6, .28], [.02, .4, .38]].forEach(function (p) { a('s', [.08], '#ff7a1a', p, 0, [.8, 2, .5], { e: 1.6 }); }); each(4, function (i) { a('s', [.1 + i * .035], '#efe7f2', [-.12 + Math.sin(i * 2) * .05, 1.1 + i * .13, -.1]); }); var c = '#4fc06a', d = a.sub(.42, 0, .42, .72); d('s', [.24], c, [0, .34, 0], 0, [1.3, 1, .9]); d('p', [[[.2, .4, 0], [.42, .62, 0], [.45, .95, 0], [.6, 1.05, 0]], .085], c); d('s', [.13], c, [.62, 1.05, 0], 0, [1.3, .85, .9]); d('k', [.14, .6], c, [-.5, .3, 0], [0, 0, PI / 2 + .2]); [[-.15, .13], [.17, .13], [-.15, -.13], [.17, -.13]].forEach(function (p) { d('c', [.06, .07, .3], c, [p[0], .15, p[1]]); }); d('s', [.028], D, [.7, 1.09, .1]); },
    rel: function (a) { a('c', [.55, .6, .1], AU, [0, .05, 0], 0, 0, GOLD); [[-.32, .5, .1, '#f3ead8'], [.02, .85, -.1, W], [.34, .62, .12, '#f3ead8']].forEach(function (p) { a('c', [.13, .13, p[1]], p[3], [p[0], .1 + p[1] / 2, p[2]]); a('c', [.01, .01, .08], D, [p[0], .14 + p[1], p[2]]); a('s', [.065], '#ffb53a', [p[0], .24 + p[1], p[2]], 0, [1, 1.9, 1], { e: 1.7 }); a('s', [.04], W, [p[0] + .11, .02 + p[1], p[2] + .06], 0, [1, 2, 1]); }); },
    pol: function (a) { a('b', [.85, .66, .6], '#3f7fe0', [0, .35, 0], 0, 0, { r: .35 }); a('b', [.92, .08, .67], '#2b5fb5', [0, .7, 0]); a('b', [.5, .02, .07], D, [0, .745, 0]); a('b', [.42, .55, .02], W, [0, .95, 0], [0, 0, .06]); a('p', [[[-.1, 1.02, .02], [-.03, .94, .02], [.12, 1.12, .02]], .02], '#35a36a'); a('b', [.4, .3, .02], W, [0, .36, .305]); a('p', [[[-.09, .36, .325], [-.02, .29, .325], [.11, .44, .325]], .022], '#3f7fe0'); },
    phi: function (a) { a('l', [[[.17, .42], [.2, .55], [.38, .78], [.4, 1], [.3, 1.22], [.14, 1.33], [0, 1.36]]], '#ffe58a', 0, 0, 0, { r: .1, a: .75, e: .45, d: 1 }); a('p', [[[-.1, .5, 0], [-.14, .85, 0], [-.05, .98, 0], [0, .84, 0], [.05, .98, 0], [.14, .85, 0], [.1, .5, 0]], .02], '#ff9a2e', 0, 0, 0, { e: 2 }); each(3, function (i) { a('t', [.16, .035], '#b9c4d6', [0, .39 - i * .075, 0], [PI / 2, 0, 0], 0, { m: .8, r: .3 }); }); a('c', [.15, .15, .24], '#b9c4d6', [0, .32, 0], 0, 0, { m: .8, r: .3 }); a('c', [.3, .38, .2], '#7a5bd0', [0, .1, 0]); each(8, function (i, w) { a('b', [.14, .035, .035], '#ffd45a', [Math.cos(w) * .58, .95 + Math.sin(w) * .58, 0], [0, 0, w], 0, { e: 1 }); }); },
    fre: function (a) { var b = a.sub(0, .06, .15); [-1, 1].forEach(function (s) { b('b', [.52, .05, .66], '#7a3fc0', [s * .27, .02, 0], [0, 0, s * .1]); b('b', [.48, .08, .6], '#fff8e6', [s * .26, .08, 0], [0, 0, s * .1]); each(4, function (i) { b('b', [.34, .012, .035], '#8f86a8', [s * .26, .135, -.18 + i * .12], [0, 0, s * .1]); }); }); a('t', [.28, .05], AU, [.1, .88, -.12], [0, -.2, 0], 0, GOLD); a('c', [.27, .27, .02], '#bfeaff', [.1, .88, -.12], [PI / 2, 0, .2], 0, { a: .45, r: .05 }); a('c', [.05, .06, .42], BR, [-.18, .46, -.1], [0, 0, -.6]); },
    the: function (a) { a('b', [1.25, .14, .7], BR, [0, .07, 0]); a('b', [1.15, .95, .05], '#3a1d4a', [0, .6, -.28]); [-1, 1].forEach(function (s) { each(4, function (i) { a('c', [.055, .075, .92], i % 2 ? '#c2303a' : '#e8453c', [s * (.56 - i * .09), .6, .12 - i * .03]); }); a('t', [.1, .025], AU, [s * .43, .42, .12], [PI / 2, 0, 0], 0, GOLD); }); each(7, function (i) { a('s', [.12], '#e8453c', [-.51 + i * .17, 1.08, .12], 0, [1, .85, .7]); }); a('b', [1.3, .1, .28], AU, [0, 1.2, .05], 0, 0, GOLD); a('k', [.3, .72], '#fff3b0', [0, .5, 0], 0, 0, { a: .3, e: .5 }); a('s', [.12], '#ffd98a', [0, .4, .05]); a('c', [.06, .13, .26], '#5fc6ff', [0, .27, .05]); },
    mod: function (a) { var c = '#ef5fa0'; a('c', [.26, .32, .06], D, [0, .03, 0]); a('c', [.025, .025, .4], '#c9d0de', [0, .2, 0], 0, 0, { m: .8, r: .3 }); a('l', [[[0, .3], [.5, .26], [.46, .36], [.13, .78], [.2, 1.02], [.17, 1.12], [0, 1.14]]], c, 0, 0, 0, { r: .4, d: 1 }); each(12, function (i, w) { a('s', [.08], '#ff9cc6', [Math.cos(w) * .46, .28, Math.sin(w) * .46], 0, [1, .6, 1]); }); a('t', [.135, .035], '#ffd45a', [0, .79, 0], [PI / 2, 0, 0], 0, GOLD); a('c', [.07, .1, .12], '#f0d9bd', [0, 1.18, 0]); a('s', [.05], AU, [0, 1.27, 0], 0, 0, GOLD); a('s', [.07], '#ffd45a', [.1, 1.02, .16]); },
    ent: function (a) { a('s', [.5], '#36b5dc', [0, -.02, 0], 0, [1.3, .22, .9], { r: .15 }); a('x', [[[-.55, .28], [.62, .36], [.4, 0], [-.42, 0]], .28, .03], BR, [0, .1, -.14]); a('b', [.26, .16, .3], '#a56f48', [-.42, .46, 0]); [[-.15, 1.05], [.24, .9]].forEach(function (m) { a('c', [.025, .03, m[1]], '#5a3a26', [m[0], .35 + m[1] / 2, 0]); a('s', [.3], W, [m[0] + .05, .35 + m[1] * .62, 0], 0, [.35, m[1] * .95, 1.1]); a('b', [.18, .1, .015], '#ef4f45', [m[0] + .1, .33 + m[1], 0]); }); a('c', [.018, .022, .4], '#5a3a26', [.72, .56, 0], [0, 0, -1.1]); },
    kue: function (a) { a('l', [[[0, .06], [.22, .06], [.24, .12], [.46, .34], [.54, .6], [.5, .6], [.4, .36], [0, .3]]], '#e8453c', 0, 0, 0, { r: .3, d: 1 }); a('t', [.52, .025], W, [0, .6, 0], [PI / 2, 0, 0]); a('c', [.49, .45, .06], '#f0b25c', [0, .53, 0]); each(5, function (i, w) { a('t', [.13, .035], '#ffe2a0', [Math.cos(w) * .22, .57, Math.sin(w) * .22], [PI / 2 + .2, 0, 0]); }); a('s', [.13], W, [.2, .6, .18], 0, [1, .5, 1.2]); a('s', [.065], '#ff9a2e', [.2, .66, .18], 0, [1, .5, 1]); each(4, function (i) { a('c', [.05, .05, .03], '#57c26a', [-.24 + i * .07, .6, .22 - i * .1]); }); [0, .1].forEach(function (z) { a('c', [.018, .025, 1.05], '#5a3a26', [-.2, .95, -.15 + z], [.25, 0, .55]); }); [-.05, .2].forEach(function (x, i) { a('p', [[[x, .75, 0], [x + .08, .92, 0], [x - .05, 1.08, 0], [x + .05, 1.28, 0]], .03], '#ffffff', 0, 0, 0, { a: .5 }); }); },
    fus: function (a) { [-.6, .6].forEach(function (x) { a('c', [.035, .035, .85], W, [x, .43, -.25]); a('c', [.02, .02, .9], W, [x, .4, -.45], [-.5, 0, 0]); }); a('c', [.035, .035, 1.23], W, [0, .85, -.25], [0, 0, PI / 2]); each(9, function (i) { a('c', [.007, .007, .9], '#e6e9f5', [-.48 + i * .12, .42, -.42], [-.4, 0, 0]); }); each(5, function (i) { a('c', [.007, .007, 1.2], '#e6e9f5', [0, .12 + i * .16, -.58 + i * .07], [0, 0, PI / 2]); }); var b = a.sub(.08, .3, .3); b('s', [.3], W, 0, 0, 0, { r: .3 }); var v = new T.IcosahedronGeometry(1).attributes.position, seen = {}; for (var i = 0; i < v.count; i++) { var p = new T.Vector3(v.getX(i), v.getY(i), v.getZ(i)), k = p.toArray().map(function (n) { return Math.round(n * 9); }).join(); if (seen[k]) continue; seen[k] = 1; var m = b('c', [.095, .095, .02, 5], D, [p.x * .293, p.y * .293, p.z * .293]); m.quaternion.setFromUnitVectors(new T.Vector3(0, 1, 0), p.normalize()); } }
  };

  /* ---------- Inseln ---------- */
  var ps = {};
  function rng(k) { var a = 7; for (var i = 0; i < k.length; i++) a = (a * 31 + k.charCodeAt(i)) % 2147483647; return function (l, h) { a = a * 16807 % 2147483647; return l + (h - l) * a / 2147483647; }; }
  function shade(c, l) { var x = new T.Color(c), h = {}; x.getHSL(h); x.setHSL(h.h, Math.min(1, h.s), Math.max(.2, Math.min(.9, h.l + l))); return '#' + x.getHexString(); }
  // Punkte leicht verschieben, gleiche Ecken gleich: ergibt Felsen
  function rough(g, k, r) { var p = g.attributes.position, m = {}; for (var i = 0; i < p.count; i++) { var q = [p.getX(i), p.getY(i), p.getZ(i)], key = q.map(function (v) { return Math.round(v * 1e3) + 0; }).join(), d = m[key] || (m[key] = [r(-k, k), r(-k, k), r(-k, k)]); p.setXYZ(i, q[0] + d[0], q[1] + d[1], q[2] + d[2]); } g.computeVertexNormals(); return g; }
  // Alle Teile mit gleichem Material zu einem verschmelzen: viel weniger Arbeit fürs Handy
  function melt(g) {
    var by = {}; g.updateMatrixWorld(true); var inv = new T.Matrix4().copy(g.matrixWorld).invert();
    g.traverse(function (m) { if (!m.isMesh) return; var k = m.material.uuid + m.castShadow; (by[k] = by[k] || []).push(m); });
    while (g.children.length) g.remove(g.children[0]);
    Object.keys(by).forEach(function (k) {
      var P = [], N = [], U = [], one = by[k][0];
      by[k].forEach(function (m) { var q = m.geometry.index ? m.geometry.toNonIndexed() : m.geometry.clone(); q.applyMatrix4(new T.Matrix4().multiplyMatrices(inv, m.matrixWorld)); P.push(q.attributes.position.array); N.push(q.attributes.normal.array); U.push(q.attributes.uv ? q.attributes.uv.array : new Float32Array(q.attributes.position.count * 2)); q.dispose(); m.geometry.dispose(); });
      var join = function (l) { var n = l.reduce(function (a, b) { return a + b.length; }, 0), o = new Float32Array(n), at = 0; l.forEach(function (a) { o.set(a, at); at += a.length; }); return o; };
      var G = new T.BufferGeometry(); G.setAttribute('position', new T.BufferAttribute(join(P), 3)); G.setAttribute('normal', new T.BufferAttribute(join(N), 3)); G.setAttribute('uv', new T.BufferAttribute(join(U), 2));
      var o = new T.Mesh(G, one.material); o.castShadow = one.castShadow; o.receiveShadow = true; g.add(o);
    });
  }
  function island(id) {
    if (ps[id]) return ps[id];
    var col = window.KDFarbe(id), r = rng(id), o = new T.Group(), body = new T.Group(), a = kit(body), i;
    o.add(body);
    a('c', [1.1, 1.04, .16, 44], col, [0, -.08, 0], 0, 0, { r: .75 });                 // Wiese in der Farbe der Kategorie
    a('c', [1.05, .98, .14, 44], shade(col, -.16), [0, -.2, 0], 0, 0, { r: .85 });
    var rock = new T.Mesh(rough(new T.ConeGeometry(1.0, 1.25, 11, 4), .09, r), mat('#96745c', { f: 1, r: .9 })); rock.rotation.set(PI, r(0, 6), 0); rock.position.y = -.86; rock.castShadow = rock.receiveShadow = true; body.add(rock);
    for (i = 0; i < 4; i++) { var w = r(0, 6.3), q = r(.45, .75); a('i', [r(.13, .22)], '#7f614d', [Math.cos(w) * q, -.5 - r(0, .3), Math.sin(w) * q], [r(0, 3), r(0, 3), 0], 0, { f: 1, r: .9 }); }
    var f = new T.Group(); f.scale.setScalar(.82); body.add(f); (F[id] || F.geo)(kit(f));
    var n = 3 + Math.floor(r(0, 3));                                                     // Bäume, Büsche und Steine am hinteren Rand
    for (i = 0; i < n; i++) { w = PI * (1.12 + .76 * i / (n - 1)); var x = Math.cos(w) * .9, z = Math.sin(w) * .8, art = r(0, 1); if (art < .55) tree(a, x, z, r(.4, .6), r(0, 1) > .5 ? '#2f9e6a' : '#57b35a'); else if (art < .8) { a('i', [r(.12, .18), 1], '#4bab5e', [x, .08, z], 0, 0, { f: 1 }); a('s', [.03], '#ffe07a', [x + .05, .2, z + .1]); } else a('i', [r(.1, .15)], '#a7adb8', [x, .05, z], [1, 2, 0], 0, { f: 1 }); }
    [-1, 1].forEach(function (s) { var c = ['#ff8fa8', '#ffe07a', '#ffffff'][Math.floor(r(0, 3))]; for (var k = 0; k < 3; k++) { var fx = s * r(.72, .92), fz = r(.3, .52); a('c', [.008, .008, .1], '#3f8f4f', [fx, .05, fz]); a('s', [.032], c, [fx, .11, fz]); } });
    if (r(0, 1) > .5) { var sx = r(0, 1) > .5 ? 1 : -1; a('p', [[[sx * .5, .02, .7], [sx * .58, .02, .98], [sx * .6, -.25, 1.08], [sx * .6, -1, 1.09]], .085], '#bfeeff', 0, 0, 0, { r: .12, a: .85 }); a('s', [.13], '#ffffff', [sx * .6, -1.05, 1.09], 0, [1.2, .6, 1], { a: .7 }); }   // Wasserfall
    melt(body);
    var bits = [];
    for (i = 0; i < 2; i++) { var b = new T.Group(), ka = kit(b); if (i) ka('i', [r(.08, .13)], '#96745c', 0, 0, 0, { f: 1, r: .9 }); else [[0, 0, .17], [.18, -.02, .13], [-.18, -.03, .12]].forEach(function (c) { ka('s', [c[2]], '#ffffff', [c[0], c[1], 0], 0, 0, { r: 1 }); }); melt(b); o.add(b); bits.push([b, r(1.15, 1.35), r(-1, -.45), r(.25, .5), r(0, 6)]); }
    o.visible = false; S.add(o);
    return ps[id] = { o: o, b: body, m: bits, x: 0, y: 0, z: 0, s: 0, ph: r(0, 6), hop: 0, no: 0 };
  }

  /* ---------- Wolken im Hintergrund ---------- */
  var clouds = (function () {
    var r = rng('wolken'), l = [];
    for (var i = 0; i < 9; i++) { var g = new T.Group(), a = kit(g); for (var j = 0; j < 5; j++) a('s', [r(.35, .7)], '#ffffff', [j * .5 - 1, r(-.1, .2), r(-.2, .2)], 0, 0, { r: 1 }); melt(g); g.children.forEach(function (m) { m.castShadow = m.receiveShadow = false; }); g.position.set(0, 0, r(-16, -9)); g.scale.setScalar(r(.45, .85)); S.add(g); l.push([g, r(0, 1), (i + .5) / 9 + r(-.04, .04), r(.004, .01)]); }
    return l;
  })();

  /* ---------- Bild ---------- */
  var calm = window.matchMedia && matchMedia('(prefers-reduced-motion: reduce)').matches, w = 0, h = 0, raf = 0, last = 0, spots = [], ring = null;
  function size() {
    var a = cv.clientWidth || innerWidth, b = cv.clientHeight || innerHeight; if (a === w && b === h) return; w = a; h = b;
    R.setPixelRatio(Math.min(window.devicePixelRatio || 1, 2)); R.setSize(w, h, false);
    cam.aspect = w / h; cam.position.z = h / 100 / 2 / Math.tan(FOV * PI / 360); cam.updateProjectionMatrix();
    var x = Math.min(w, 700) / 200 + 1.5, y = h / 200 + 1.5, c = sun.shadow.camera; c.left = -x; c.right = x; c.top = y; c.bottom = -y; c.near = .5; c.far = 40; c.updateProjectionMatrix(); sun.position.set(-7, 8, 10);
  }
  var DAUER = 3.4, lauf = null;                       // Karussell: { el, t } solange es dreht
  // 1 Einheit = 100 Pixel in der Bildebene
  function draw(t) {
    raf = 0; size();
    var dt = Math.min(.05, (t - last) / 1000 || .016), sec = t / 1000, busy = false, on = {}, sy = window.scrollY; last = t;
    var place = function (id, x, y, z, sc, soft) {     // x, y in Pixeln auf dem Bildschirm, sc in Pixeln Höhe
      var p = island(id); on[id] = 1; busy = true;
      x = (x - w / 2) / 100; y = (h / 2 - y - sy) / 100; sc = sc / 295;
      if (p.s < .004) { p.x = x; p.y = y; p.z = z; }
      var k = calm ? 1 : 1 - Math.pow(soft, dt); p.x += (x - p.x) * k; p.y += (y - p.y) * k; p.z += (z - p.z) * k; p.s += (sc - p.s) * k;
    };
    var sky = ring && ring.closest('.sky'), da = !sky || sky.classList.contains('da');
    spots.forEach(function (el) {
      if (!da && sky.contains(el)) return;
      var b = el.getBoundingClientRect(); if (b.width) place(el.dataset.p, b.left + b.width / 2, b.top + b.height / 2, 0, Math.min(b.height, b.width / 2.6 * 2.95), .0025);
    });
    if (ring) {
      var R0 = (da ? ring : sky).getBoundingClientRect(), ids = ring.dataset.p.split(','), turn;
      if (da) turn = sec * .35;
      else { if (!lauf || lauf.el !== ring) lauf = { el: ring, z: 0, t: t }; else lauf.z += dt; var u = t - lauf.t > 9000 ? 1 : Math.min(1, lauf.z / DAUER);   // zählt gezeigte Zeit, Aufbau der Inseln geht nicht ab
        turn = 11 * (1 - Math.pow(1 - u, 2.4)); }
      var hh = Math.min(R0.height, window.innerHeight), rx = R0.width * (da ? .4 : .34), ry = hh * (da ? .2 : .25), big = da ? hh * .62 : Math.min(R0.width * .5, hh * .34);
      ids.forEach(function (id, i) { if (on[id]) return; var a = turn + i / ids.length * PI * 2, c = Math.cos(a); place(id, R0.left + R0.width / 2 + Math.sin(a) * rx, R0.top + hh / 2 + c * ry, da ? -2.5 + c * .8 : c * 1.6, big * (.72 + .28 * c), da ? .002 : .000002); });
      if (!da && u >= 1) { lauf = null; if (KDWelt.gelandet) setTimeout(KDWelt.gelandet, 0); }
    }
    Object.keys(ps).forEach(function (id) {
      var p = ps[id], o = p.o; if (!on[id]) p.s *= calm ? 0 : Math.pow(.0008, dt); o.visible = p.s > .012; if (!o.visible) { p.s = 0; return; } busy = true;
      p.hop = Math.max(0, p.hop - dt); p.no = Math.max(0, p.no - dt);
      var q = calm ? 0 : sec, sc = p.s, jump = Math.sin(p.hop / .9 * PI) * .35;
      o.position.set(p.x + Math.sin(p.no * 45) * p.no * .16, p.y + sy / 100 + (.04 + Math.sin(q * 1.1 + p.ph) * .06 + jump) * sc, p.z); o.scale.setScalar(sc);
      o.rotation.x = .24; p.b.rotation.y = -.2 + Math.sin(q * .45 + p.ph) * .26 + (p.hop ? (1 - p.hop / .9) * PI * 2 : 0);
      p.m.forEach(function (m) { var a = q * m[3] + m[4]; m[0].position.set(Math.cos(a) * m[1], m[2], Math.sin(a) * m[1]); });
    });
    clouds.forEach(function (c) { var f = (cam.position.z - c[0].position.z) / cam.position.z, W = w / 100 * f + 5; c[0].position.x = ((c[1] + (calm ? 0 : sec * c[3])) % 1 - .5) * W; c[0].position.y = (.5 - c[2]) * h / 100 * f; });
    R.render(S, cam);
    if (busy && !calm && !document.hidden) raf = requestAnimationFrame(draw);
  }
  var kick = function () { if (!raf) { last = performance.now(); raf = requestAnimationFrame(draw); } };
  window.KDWelt = {
    neu: function () { spots = [].slice.call(document.querySelectorAll('.spot')); ring = document.querySelector('.ring'); kick(); },
    jubel: function (id, ok) { var p = ps[id]; if (p && !calm) { if (ok) p.hop = .9; else p.no = .6; } kick(); },
    ruhig: calm,
    figuren: Object.keys(F)
  };
  addEventListener('resize', kick); addEventListener('scroll', kick, { passive: true }); document.addEventListener('visibilitychange', kick);
})();
