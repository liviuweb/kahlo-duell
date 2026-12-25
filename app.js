/* Kahlo-Duell: Quizduell-Spiel für KahloGames. Abwechselnd spielen, 3 oder 6 Runden zu 3 Fragen.
   Duelle liegen als Partien (game: "duell") in der KahloGames-Tabelle (Google Apps Script). */
(function () {
  'use strict';
  var KG_URL = 'https://script.google.com/macros/s/AKfycbxg-z_7PdvjCCRbXHn2b0T-bmd5GYHCjL2-jr5aM2wy3f5Nri9J7R66hWlfDBR04rICyw/exec';
  var LINK = 'https://liviuweb.github.io/kahlo-duell/';
  var DEMO = /[?&]demo\b/.test(location.search);
  var PER = 3, SECS = 20, OFFER = 3, STALE = 3 * 864e5, POLL = 45000;

  // Zeichen und Farbe je Kategorie
  var CATS = { geo: ['🌍', '#fb5c99'], his: ['🏛️', '#afde57'], tie: ['🦊', '#49a2fe'], nat: ['🌿', '#feb4b5'], all: ['🪐', '#37bc40'], kor: ['🫀', '#b6c9fe'], phy: ['⚗️', '#fe683f'], mat: ['🔢', '#3beca8'], tec: ['⚙️', '#9b8bfd'], com: ['💻', '#fdb98d'], mus: ['🎵', '#15b7a1'], fil: ['🎬', '#dabafe'], ser: ['📺', '#d68d0a'], buc: ['📚', '#0be6ec'], kun: ['🎨', '#d96be3'], spo: ['🏅', '#f5c40d'], ess: ['🍝', '#03b1cf'], spr: ['💬', '#feaddf'], myt: ['🐉', '#a8a40f'], bre: ['🎲', '#8bd5ff'], vid: ['🎮', '#ffb2be'], deu: ['🥨', '#62b811'], rei: ['🧳', '#aeccfe'], mob: ['🚗', '#fe655b'], wir: ['💶', '#62ea94'], fes: ['🎉', '#8b91fd'], ant: ['🏺', '#ffb798'], mit: ['🏰', '#09b993'], hau: ['🏙️', '#d0bfff'], mee: ['🌊', '#e28400'], urz: ['🦕', '#1fe8dd'], rel: ['🕊️', '#cc70f2'], pol: ['🗳️', '#ffbe37'], phi: ['🧠', '#00b3c4'], fre: ['📖', '#ffa9f0'], the: ['🎭', '#b59f06'], mod: ['👗', '#77d9ff'], ent: ['🧭', '#f55fad'], kue: ['🍜', '#c3d842'], fus: ['⚽', '#07a7fd'] };


  /* ---------- Kleinkram ---------- */
  var $ = function (s, el) { return (el || document).querySelector(s); };
  var $$ = function (s, el) { return [].slice.call((el || document).querySelectorAll(s)); };
  var esc = function (s) { return String(s == null ? '' : s).replace(/[&<>"']/g, function (c) { return '&#' + c.charCodeAt(0) + ';'; }); };
  var P = DEMO ? 'kdd.' : 'kd.';
  var ls = {
    get: function (k, d) { try { var v = localStorage.getItem(P + k); return v == null ? d : JSON.parse(v); } catch (e) { return d; } },
    set: function (k, v) { try { localStorage.setItem(P + k, JSON.stringify(v)); } catch (e) {} },
    del: function (k) { try { localStorage.removeItem(P + k); } catch (e) {} }
  };
  var raw = function (k) { try { return localStorage.getItem(k); } catch (e) { return null; } };
  function hash(s) { var h = 2166136261; for (var i = 0; i < s.length; i++) { h ^= s.charCodeAt(i); h = Math.imul(h, 16777619); } return h >>> 0; }
  function rng(seed) { var a = hash(String(seed)); return function () { a = a + 0x6D2B79F5 | 0; var t = Math.imul(a ^ a >>> 15, 1 | a); t = t + Math.imul(t ^ t >>> 7, 61 | t) ^ t; return ((t ^ t >>> 14) >>> 0) / 4294967296; }; }
  function shuffle(arr, seed) { var r = rng(seed), a = arr.slice(); for (var i = a.length - 1; i > 0; i--) { var j = Math.floor(r() * (i + 1)), t = a[i]; a[i] = a[j]; a[j] = t; } return a; }
  var today = function () { var d = new Date(), p = function (n) { return String(n).padStart(2, '0'); }; return d.getFullYear() + '-' + p(d.getMonth() + 1) + '-' + p(d.getDate()); };
  function ago(ms) { var m = Math.max(0, (Date.now() - ms) / 6e4); return m < 2 ? 'gerade eben' : m < 60 ? 'vor ' + Math.round(m) + ' Min.' : m < 1440 ? 'vor ' + Math.round(m / 60) + ' Std.' : m < 2880 ? 'gestern' : 'vor ' + Math.floor(m / 1440) + ' Tagen'; }
  var toastT;
  function toast(t) { var e = $('#toast'); e.textContent = t; e.classList.add('on'); clearTimeout(toastT); toastT = setTimeout(function () { e.classList.remove('on'); }, 2600); }
  /* ---------- KahloGames-Tabelle ---------- */
  function demoCall(b) {
    var db = ls.get('db', { players: [{ id: 'p1', name: 'Mira' }, { id: 'p2', name: 'Theo' }, { id: 'p3', name: 'Nuri' }], matches: [] });
    if (b.action === 'saveMatch') { db.matches = db.matches.filter(function (m) { return m.id !== b.match.id; }); db.matches.push(b.match); ls.set('db', db); }
    if (b.action === 'deleteMatch') { db.matches = db.matches.filter(function (m) { return m.id !== b.id; }); ls.set('db', db); }
    return { ok: true, players: db.players, matches: db.matches };
  }
  var pwOf = function () { return ls.get('pw') || raw('kg.pw') || (DEMO ? 'demo' : null); };
  function call(action, data) {
    var body = Object.assign({ action: action, pw: pwOf() }, data);
    if (DEMO) return new Promise(function (r) { setTimeout(function () { r(demoCall(body)); }, 60); });
    return fetch(KG_URL, { method: 'POST', body: JSON.stringify(body), headers: { 'Content-Type': 'text/plain;charset=utf-8' } })
      .then(function (r) { return r.json(); })
      .catch(function () { var e = new Error('Keine Verbindung zu KahloGames.'); e.code = 'net'; throw e; })
      .then(function (r) { if (!r.ok) { var e = new Error(r.error || 'Fehler'); e.code = r.code; throw e; } return r; });
  }

  /* ---------- Zustand ---------- */
  var S = { view: 'home', me: ls.get('me', null), players: ls.get('players', []), ms: ls.get('ms', []), F: null, Q: {}, cur: null, play: null, busy: false, err: '', at: 0 };
  var outbox = function () { return ls.get('out', {}); };
  var waiting = function () { var o = outbox(); return Object.keys(o).filter(function (k) { return o[k].duell.rev > 0; }).length; };
  var isBot = function (m) { return !!m.duell.bot; };
  var pname = function (id, m) { var p = S.players.find(function (x) { return x.id === id; }); return p ? p.name : (m && m.names && m.names[id]) || 'Unbekannt'; };
  var foe = function (m) { return m.players[0] === S.me ? m.players[1] : m.players[0]; };
  // Alle Duelle: Tabelle, überlagert von noch nicht übertragenen Zügen und Training
  function all() {
    var by = {}, out = outbox();
    S.ms.forEach(function (m) { by[m.id] = m; });
    Object.keys(out).forEach(function (k) { if (!by[k] || by[k].duell.rev < out[k].duell.rev) by[k] = out[k]; });
    var t = ls.get('bot', null); if (t) by[t.id] = t;
    return Object.keys(by).map(function (k) { return by[k]; });
  }
  var mine = function () { return all().filter(function (m) { return m.players.indexOf(S.me) >= 0; }).sort(function (a, b) { return b.duell.last - a.duell.last; }); };
  var get = function (id) { return all().find(function (m) { return m.id === id; }); };

  /* ---------- Regeln ---------- */
  // Duelle der ersten Fassung (ohne n/per) haben 5 Runden. Schon gezogene Runden behalten 4 Fragen, neue haben immer 3
  var nR = function (d) { return d.n || 5; };
  var picker = function (d, r) { return r % 2 ? d.second : d.first; };
  var played = function (rd, pid) { return !!(rd && rd.a[pid]); };
  // Wer ist womit dran? { r: Runde, pick: Kategorie wählen? }
  function turnOf(d) {
    if (d.st !== 'offen') return null;
    for (var r = 0; r < nR(d); r++) {
      var a = picker(d, r), b = a === d.first ? d.second : d.first, rd = d.rounds[r];
      if (!played(rd, a)) return { pid: a, r: r, pick: !rd };
      if (!played(rd, b)) return { pid: b, r: r, pick: false };
    }
    return null;
  }
  var rPts = function (rd, pid) { return played(rd, pid) ? rd.a[pid].reduce(function (s, x) { return s + (x[0] === 0 ? 1 : 0); }, 0) * (rd.x2[pid] ? 2 : 1) : 0; };
  // see: nur Runden zählen, die diese Person selbst schon gespielt hat
  function pts(d, pid, see) { return d.rounds.reduce(function (s, rd) { return s + (see && !played(rd, see) ? 0 : rPts(rd, pid)); }, 0); }
  var secs = function (d, pid) { return d.rounds.reduce(function (s, rd) { return s + (rd.a[pid] || []).reduce(function (t, x) { return t + x[1]; }, 0); }, 0); };
  // Drei Kategorien zur Wahl, je Duell und Runde fest: neu laden ändert nichts
  function offer(m, r) {
    var used = m.duell.rounds.map(function (x) { return x.cat; });
    return shuffle(S.F.map(function (c) { return c.id; }).filter(function (c) { return used.indexOf(c) < 0; }), m.id + '/' + r).slice(0, OFFER);
  }
  // Fragen, die beide am seltensten hatten
  function draw(m, cat) {
    var n = {};
    all().concat(ls.get('hist', []).map(function (q) { return { players: [S.me], duell: { rounds: [{ q: q }] } }; })).forEach(function (x) {
      var w = m.players.filter(function (p) { return x.players.indexOf(p) >= 0; }).length;
      if (w) x.duell.rounds.forEach(function (rd) { rd.q.forEach(function (q) { n[q] = (n[q] || 0) + w; }); });
    });
    var ids = S.F.find(function (c) { return c.id === cat; }).q.map(function (q, i) { return q.length > 5 ? '' : cat + '-' + i; }).filter(Boolean);   // 6. Feld = ausgemustert
    return shuffle(ids, Math.random()).sort(function (a, b) { return (n[a] || 0) - (n[b] || 0); }).slice(0, PER);
  }
  function finish(m) {
    var d = m.duell;
    if (turnOf(d)) return;
    d.st = 'fertig';
    m.date = today();
    result(m);
  }
  function result(m) {
    var d = m.duell, a = m.players[0], b = m.players[1];
    m.totals = {}; m.totals[a] = pts(d, a); m.totals[b] = pts(d, b);
    m.winners = d.quit ? [d.quit === a ? b : a] : m.totals[a] > m.totals[b] ? [a] : m.totals[b] > m.totals[a] ? [b] : [];
    m.seconds = Math.round(secs(d, a) + secs(d, b));
    m.tags = d.quit ? ['Aufgegeben'] : [m.totals[a] + ' : ' + m.totals[b]].concat(m.winners.length ? [] : ['Unentschieden']);
  }
  function create(opp, bot, n) {
    var now = Date.now(), names = {};
    names[S.me] = pname(S.me); names[opp] = bot ? bot.name : pname(opp);
    return { id: 'kd-' + now.toString(36) + Math.random().toString(36).slice(2, 6), game: 'duell', mode: 'duell', date: today(), created: new Date(now).toISOString(), players: [S.me, opp], names: names, winners: [], totals: {}, tags: ['läuft noch'], source: 'kahlo-duell',
      duell: { v: 2, n: n === 3 ? 3 : 6, per: PER, st: 'offen', rev: 0, first: S.me, second: opp, rounds: [], created: now, last: now, bot: bot || undefined } };
  }

  /* ---------- Speichern und Abgleichen ---------- */
  function commit(m) {
    if (!m.duell.av) m.duell.av = {}; m.duell.av[S.me] = face(S.me);   // so sehen die anderen meinen Charakter
    m.duell.rev++; m.duell.last = Date.now();
    if (isBot(m)) { ls.set('bot', m); return; }
    var o = outbox(); o[m.id] = m; ls.set('out', o);
    sync();
  }
  var again = false, retry;
  function sync() {
    if (S.busy) { again = true; return Promise.resolve(); }
    S.busy = true;
    return call('load').then(function (r) {
      S.players = r.players.map(function (p) { return { id: p.id, name: p.name, top: !!(p.looks && p.looks.premium) }; }).sort(function (a, b) { return b.top - a.top || a.name.localeCompare(b.name, 'de'); });
      S.ms = r.matches.filter(function (m) { return m.game === 'duell' && m.duell; });
      ls.set('players', S.players); ls.set('ms', S.ms); S.at = Date.now(); S.err = '';
      var out = outbox();
      return Object.keys(out).filter(function (k) { return out[k].duell.rev > 0; }).reduce(function (ch, k) {   // rev 0: noch nichts gespielt
        return ch.then(function () {
          var srv = S.ms.find(function (m) { return m.id === k; }), m = out[k];
          var gone = !srv && m.duell.rev > 1;                       // wurde inzwischen gelöscht
          var done = gone || srv && srv.duell.rev >= m.duell.rev ? Promise.resolve() : call('saveMatch', { match: m });
          return done.then(function () {
            if (gone) toast('Ein Duell wurde inzwischen gelöscht.');
            else if (!srv) S.ms.push(m); else if (srv.duell.rev < m.duell.rev) S.ms[S.ms.indexOf(srv)] = m;
            var o = outbox(); if (o[k] && o[k].duell.rev <= m.duell.rev) { delete o[k]; ls.set('out', o); }
            ls.set('ms', S.ms);
          });
        });
      }, Promise.resolve());
    }).catch(function (e) {
      if (e.code === 'auth') { ls.del('pw'); S.view = 'gate'; S.err = 'Bitte das Passwort noch einmal eingeben.'; }
      else S.err = e.message;
    }).then(function () {
      S.busy = false;
      if (S.view === 'gate' || S.view === 'home' && !(document.activeElement && document.activeElement.tagName === 'SELECT') || S.view === 'duel') render();
      badge();
      clearTimeout(retry);
      if (again) { again = false; return sync(); }
      if (waiting()) retry = setTimeout(sync, 15000);
    });
  }
  function remove(m) {
    ls.del('run.' + m.id);
    if (isBot(m)) { ls.del('bot'); return go('home'); }
    if (!m.duell.rev) { var q = outbox(); delete q[m.id]; ls.set('out', q); return go('home'); }
    S.busy = true; render();
    call('deleteMatch', { id: m.id }).then(function () {
      S.ms = S.ms.filter(function (x) { return x.id !== m.id; }); ls.set('ms', S.ms);
      var o = outbox(); delete o[m.id]; ls.set('out', o);
      S.view = 'home';
    }, function (e) { toast(e.message); }).then(function () { S.busy = false; render(); });
  }
  var myTurn = function (m) { var t = turnOf(m.duell); return !!t && t.pid === S.me; };
  function badge() { var n = mine().filter(myTurn).length; document.title = (n ? '(' + n + ') ' : '') + 'Kahlo-Duell'; if (navigator.setAppBadge) (n ? navigator.setAppBadge(n) : navigator.clearAppBadge()).catch(function () {}); }

  /* ---------- Charaktere ---------- */
  // Eigener Charakter: auf dem Gerät. Andere: aus dem neuesten Duell, das ihren Charakter enthält.
  function face(pid, m) {
    if (m && m.duell.bot && pid === 'bot') return BOTS[Math.max(0, BOTS.findIndex(function (b) { return b.name === m.duell.bot.name; }))].av;
    var own = pid === S.me && ls.get('av.' + pid, null); if (own) return cleanAvatar(own);
    var best = null; all().forEach(function (x) { if (x.duell.av && x.duell.av[pid] && (!best || x.duell.last > best.duell.last)) best = x; });
    return best ? cleanAvatar(best.duell.av[pid]) : seedAvatar(hash(String(pid)));
  }
  var pic = function (pid, cls, m) { return '<span class="avatar-slot ' + (cls || '') + '">' + renderAvatarSVG(face(pid, m)) + '</span>'; };

  /* ---------- Ansichten ---------- */
  function go(v, id) { S.view = v; if (id !== undefined) S.cur = id; render(); window.scrollTo(0, 0); }
  function render() { ({ gate: gate, who: who, home: home, neu: neu, avatar: editor, duel: duel, pick: pick, q: question, help: help })[S.view](); }
  var set = function (h) { $('#app').innerHTML = h; };
  var LOGO = '<header class="scribble-header"><h1 class="logo-badge">Kahlo-Duell</h1><p class="subtitle">1 gegen 1 mit Freunden</p></header>';
  var top = function (t, back) { return '<div class="top"><button class="icon-btn" data-go="' + (back || 'home') + '" aria-label="Zurück">←</button><h2>' + t + '</h2><span></span></div>'; };
  var cat = function (id) { return S.F.find(function (z) { return z.id === id; }); };

  function gate() {
    set(LOGO + '<form class="card" id="gf"><label class="f">KahloGames-Passwort<input type="password" id="pw" autocomplete="current-password" required></label><p class="err" id="ge" role="alert">' + esc(S.err) + '</p><button class="btn marker-green">Entsperren</button></form>');
    $('#gf').onsubmit = function (e) {
      e.preventDefault(); var pw = $('#pw').value, b = $('.btn'); b.disabled = true;
      call('login', { pw: pw }).then(function () { ls.set('pw', pw); S.err = ''; S.view = 'home'; start(); }, function (x) { $('#ge').textContent = x.code === 'net' ? x.message : 'Das Passwort stimmt nicht.'; b.disabled = false; });
    };
  }
  function who() {
    set(LOGO + '<section class="card sec"><h2>Wer bist du?</h2>' + (S.players.length ? '<ul class="list">' + S.players.map(function (p) { return '<li><button class="row" data-me="' + esc(p.id) + '">' + pic(p.id) + '<b>' + esc(p.name) + '</b><span></span></button></li>'; }).join('') + '</ul><p class="subtitle">Neue Spieler legst du in den Einstellungen von KahloGames an.</p>' : '<p>' + esc(S.err || 'Lade Spieler …') + '</p>') + '</section>');
  }
  function row(m) {
    var d = m.duell, f = foe(m), t = turnOf(d), open = d.st === 'offen', turn = t && t.pid === S.me, a = pts(d, S.me, open ? S.me : null), b = pts(d, f, open ? S.me : null), won = m.winners.indexOf(S.me) >= 0;
    var sub = open ? (turn ? (d.rounds.length <= 1 && !played(d.rounds[0], S.me) && d.first !== S.me ? 'fordert dich heraus' : 'Runde ' + (t.r + 1) + ' von ' + nR(d)) : 'ist dran, ' + ago(d.last)) : (d.quit ? (won ? 'hat aufgegeben' : 'Du hast aufgegeben') : won ? 'Gewonnen' : m.winners.length ? 'Verloren' : 'Unentschieden') + ', ' + ago(d.last);
    return '<li><button class="row ' + (turn ? 'turn' : '') + '" data-duel="' + esc(m.id) + '">' + pic(f, '', m) + '<span><b>' + esc(pname(f, m)) + '</b><small>' + sub + '</small></span><span class="pts">' + a + ' - ' + b + '</span></button></li>';
  }
  function home() {
    if (!S.me) return who();
    var ms = mine(), T = ms.filter(myTurn), W = ms.filter(function (m) { return m.duell.st === 'offen' && !myTurn(m); }), D = ms.filter(function (m) { return m.duell.st !== 'offen'; });
    var real = D.filter(function (m) { return !isBot(m); }), w = real.filter(function (m) { return m.winners.indexOf(S.me) >= 0; }).length, u = real.filter(function (m) { return !m.winners.length; }).length, n = waiting();
    var sec = function (h, l, x) { return l.length ? '<section class="card sec"><h2>' + h + ' <small>' + (x || '') + '</small></h2><ul class="list">' + l.slice(0, 12).map(row).join('') + '</ul></section>' : ''; };
    set(LOGO + (n || S.err ? '<p class="turn-banner" role="status">' + (S.err ? esc(S.err) + ' ' : '') + (n ? 'Dein letzter Zug ist gespeichert und wird übertragen.' : '') + '</p>' : '') +
      '<section class="card"><div class="hello">' + pic(S.me) + '<h2>Hallo ' + esc(pname(S.me)) + '!</h2><div class="hello-row"><button class="btn-small marker-blue" data-act="edit">✏️ Charakter</button><button class="btn-small marker-orange" data-act="wer">Spieler wechseln</button></div></div><button class="btn marker-green" data-go="neu">NEUES DUELL</button></section>' +
      sec('Du bist dran!', T) + sec('Warten auf andere', W) + sec('Beendet', D, real.length ? w + ' gewonnen, ' + u + ' unentschieden, ' + (real.length - w - u) + ' verloren' : 'Training') +
      '<p class="mid"><button class="link" data-go="help">So geht’s</button> <button class="link" data-act="reload">Aktualisieren</button></p>');
  }
  function neu() {
    var open = {}; mine().forEach(function (m) { if (m.duell.st === 'offen' && !isBot(m)) open[foe(m)] = 1; });
    var ps = S.players.filter(function (p) { return p.id !== S.me; }), o = S.opp;
    if (o && !o.bot && (open[o.id] || !ps.some(function (p) { return p.id === o.id; }))) o = S.opp = null;
    var y = window.scrollY, find = ($('#find') || {}).value || '';
    set('<section class="card">' + top('Neues Duell starten!') + '<div class="players-preview"><div class="player-card-mini">' + pic(S.me) + '<b>' + esc(pname(S.me)) + '</b><button class="btn-small marker-blue" data-act="edit">✏️ Charakter</button></div><div class="vs-scribble">VS</div><div class="player-card-mini">' +
      (o ? '<span class="avatar-slot">' + renderAvatarSVG(o.bot ? o.bot.av : face(o.id)) + '</span><b>' + esc(o.bot ? o.bot.name : pname(o.id)) + '</b>' : '<span class="avatar-slot leer">?</span><b>Wer spielt mit?</b>') + '<button class="btn-small marker-orange" data-act="zufall">🎲 Zufall</button></div></div>' +
      '<div class="form-row"><label for="nr">Rundenanzahl</label><select id="nr"><option value="3">3 Runden (schnell)</option><option value="6"' + (ls.get('n', 6) === 3 ? '' : ' selected') + '>6 Runden (klassisch)</option></select></div><button class="btn marker-green" data-act="start">SPIELEN!</button></section>' +
      '<section class="card sec"><h2>Gegner aussuchen</h2>' + (ps.length > 8 ? '<input type="search" id="find" placeholder="Name suchen" aria-label="Name suchen" style="margin-bottom:10px">' : '') + '<ul class="list" id="pl">' + ps.map(function (p) { return '<li data-n="' + esc(p.name.toLowerCase()) + '"><button class="row ' + (o && o.id === p.id ? 'sel' : '') + '" data-opp="' + esc(p.id) + '"' + (open[p.id] ? ' disabled' : '') + ' aria-pressed="' + !!(o && o.id === p.id) + '">' + pic(p.id) + '<span><b>' + esc(p.name) + '</b>' + (open[p.id] ? '<small>Ihr habt schon ein Duell offen</small>' : '') + '</span><span></span></button></li>'; }).join('') + '</ul></section>' +
      '<section class="card sec"><h2>Training <small>zählt nicht für KahloGames</small></h2><ul class="list">' + BOTS.map(function (b, i) { return '<li><button class="row ' + (o && o.bot === b ? 'sel' : '') + '" data-bot="' + i + '" aria-pressed="' + !!(o && o.bot === b) + '"><span class="avatar-slot">' + renderAvatarSVG(b.av) + '</span><span><b>' + b.name + '</b><small>' + b.t + '</small></span><span></span></button></li>'; }).join('') + '</ul></section>');
    $('#nr').onchange = function () { ls.set('n', +this.value); };
    var f = $('#find'), filter = function () { $$('#pl li').forEach(function (l) { l.hidden = l.dataset.n.indexOf(f.value.trim().toLowerCase()) < 0; }); };
    if (f) { f.value = find; f.oninput = filter; filter(); }
    window.scrollTo(0, y);
  }

  /* ---------- Charakter-Editor ---------- */
  var TABS = [['gender', 'Typ'], ['face', 'Gesicht'], ['hair', 'Frisur'], ['beard', 'Bart'], ['glasses', 'Brille'], ['hat', 'Hut'], ['colors', 'Farben']];
  function editor() {
    var a = S.edit, C = AVATAR_CONFIG;
    var pics = function (list, key) { return list.map(function (o) { var x = Object.assign({}, a); x[key] = o.id; return '<button class="opt-btn ' + (a[key] === o.id ? 'selected' : '') + '" data-k="' + key + '" data-v="' + o.id + '" aria-pressed="' + (a[key] === o.id) + '"><span class="mini">' + renderAvatarSVG(x) + '</span><span>' + o.label + '</span></button>'; }).join(''); };
    var cols = function (h, list, key) { return '<h3>' + h + '</h3>' + list.map(function (c, i) { return '<button class="opt-btn farbe ' + (a[key] === c ? 'selected' : '') + '" data-k="' + key + '" data-v="' + c + '" aria-pressed="' + (a[key] === c) + '" aria-label="' + h + ' ' + (i + 1) + '"><span class="color-swatch" style="background:' + c + '"></span></button>'; }).join(''); };
    var body = { gender: function () { return pics(C.genders, 'gender'); }, face: function () { return '<h3>Form</h3>' + pics(C.faceShapes, 'faceShape') + '<h3>Ausdruck</h3>' + pics(C.expressions, 'expression'); }, hair: function () { return pics(C.hairs, 'hair'); }, beard: function () { return pics(C.beards, 'beard'); }, glasses: function () { return pics(C.glasses, 'glasses'); }, hat: function () { return pics(C.hats, 'hat'); }, colors: function () { return cols('Haut', C.skins, 'skin') + cols('Haare', C.hairColors, 'hairColor') + cols('Shirt', C.shirtColors, 'shirtColor'); } }[S.tab]();
    set('<section class="card"><div class="top"><button class="icon-btn" data-act="editBack" aria-label="Zurück ohne Speichern">←</button><h2>Charakter: ' + esc(pname(S.me)) + '</h2><button class="icon-btn" data-act="wuerfeln" aria-label="Zufälliger Charakter">🎲</button></div><div class="editor-stage"><div class="avatar-preview-big">' + renderAvatarSVG(a) + '</div></div><div class="editor-tabs">' + TABS.map(function (t) { return '<button class="tab-btn ' + (S.tab === t[0] ? 'active' : '') + '" data-tab="' + t[0] + '" aria-pressed="' + (S.tab === t[0]) + '">' + t[1] + '</button>'; }).join('') + '</div><div class="editor-options">' + body + '</div><button class="btn marker-green" data-act="editSave">Speichern &amp; fertig!</button></section>');
  }

  /* ---------- Spielstand ---------- */
  function dots(rd, pid, hide, per) {
    var h = '';
    for (var i = 0; i < per; i++) { var x = rd && rd.a[pid] && rd.a[pid][i]; h += hide && x ? '<i class="dot zu">?</i>' : x ? '<i class="dot ' + (x[0] === 0 ? 'correct">✓' : 'wrong">×') + '</i>' : '<i class="dot"></i>'; }
    return '<span class="dots">' + h + (rd && rd.x2[pid] && !hide ? '<em class="x2">×2</em>' : '') + '</span>';
  }
  function duel() {
    var m = get(S.cur); if (!m) return go('home');
    var d = m.duell, f = foe(m), t = turnOf(d), me = !!t && t.pid === S.me, open = d.st === 'offen', see = open ? S.me : null, fn = esc(pname(f, m)), won = m.winners.indexOf(S.me) >= 0, h = '';
    for (var r = 0; r < nR(d); r++) {
      var rd = d.rounds[r], per = rd ? rd.q.length : PER, mineDone = played(rd, S.me);
      var line = dots(rd, S.me, false, per) + '<span class="round-cat">' + (rd ? CATS[rd.cat][0] + ' ' + esc(cat(rd.cat).name) : 'Runde ' + (r + 1)) + '</span>' + dots(rd, f, open && !mineDone, per);
      h += mineDone ? '<details class="round-row"><summary>' + line + '</summary><ul>' + rd.q.map(function (id, i) { var q = qOf(id), a = rd.a[S.me][i][0]; return '<li>' + esc(q[0]) + '<b>' + esc(q[1]) + '</b>' + (a === 0 ? '' : '<small>' + (a > 0 ? 'Deine Antwort: ' + esc(q[a + 1]) : 'Keine Antwort') + '</small>') + '</li>'; }).join('') + '</ul></details>' : '<div class="round-row ' + (t && t.r === r ? 'jetzt' : '') + '"><div class="round-grid">' + line + '</div></div>';
    }
    var cr = t && d.rounds[t.r], ban = !open ? (m.winners.length ? '🏆 ' + (won ? 'Du gewinnst!' : fn + ' gewinnt!') : '🤝 Unentschieden!') + (d.quit ? ' ' + (d.quit === S.me ? 'Du hast' : fn + ' hat') + ' aufgegeben.' : '') :
      me ? (ls.get('run.' + m.id) ? 'Deine Runde läuft noch!' : t.pick ? 'Runde ' + (t.r + 1) + ': Du wählst die Kategorie!' : fn + ' hat ' + esc(cat(cr.cat).name) + ' gewählt. Du bist dran!') : fn + ' ist dran. Letzter Zug: ' + ago(d.last);
    var fresh = me && d.first !== S.me && !played(d.rounds[0], S.me), stale = open && !me && Date.now() - d.last > STALE, side = function (pid) { return '<div class="sb-player ' + (!open && m.winners.indexOf(pid) >= 0 ? 'gewinnt' : '') + '">' + pic(pid, 'small', m) + '<div class="sb-name">' + esc(pname(pid, m)) + '</div></div>'; };
    var acts = !open ? '<button class="btn marker-green" data-act="rematch">REVANCHE!</button>' : me ? '<button class="btn marker-green" data-act="play">SPIELEN!</button>' + (d.rev || isBot(m) ? (fresh ? '<button class="btn marker-red slim" data-act="del">Ablehnen</button>' : '<button class="btn marker-red slim" data-act="quit">Aufgeben</button>') : '<button class="btn marker-red slim" data-act="del">Verwerfen</button>') : isBot(m) ? '' : '<button class="btn marker-blue" data-act="ping">Bescheid sagen</button>' + (stale ? '<button class="btn marker-red slim" data-act="del">Auflösen</button>' : '');
    var was = $$('details.round-row').map(function (x) { return x.open; });
    set('<section class="card">' + top('Duell') + '<div class="sb-header">' + side(S.me) + '<div class="sb-score-box" role="img" aria-label="Stand ' + pts(d, S.me, see) + ' zu ' + pts(d, f, see) + '">' + pts(d, S.me, see) + ' - ' + pts(d, f, see) + '</div>' + side(f) + '</div><div class="rounds-grid">' + h + '</div><div class="turn-banner ' + (open ? '' : 'banner-gross') + '">' + ban + '</div><div class="action-row">' + acts + '</div></section>');
    $$('details.round-row').forEach(function (x, i) { x.open = !!was[i]; });
  }

  /* ---------- Runde spielen ---------- */
  function play() {
    var m = get(S.cur), t = turnOf(m.duell), run = ls.get('run.' + m.id);
    if (!t || t.pid !== S.me) return go('duel');
    if (run && run.r === t.r) { S.play = run; if (run.i >= run.q.length) { submit(); return go('duel'); } return go('q'); }
    t.pick ? go('pick') : begin();
  }
  function pick() {
    var m = get(S.cur), t = turnOf(m.duell);
    set('<section class="card">' + top('Runde ' + (t.r + 1), 'duel') + '<div class="cat-header">' + pic(S.me, 'small') + '<div><h2>Du wählst!</h2><p class="subtitle" style="margin:0">Such dir 1 von 3 Kategorien aus:</p></div></div><div class="category-list">' + offer(m, t.r).map(function (id) { return '<button class="cat-btn" style="--cat:' + CATS[id][1] + '" data-cat="' + id + '"><i aria-hidden="true">' + CATS[id][0] + '</i>' + esc(cat(id).name) + '</button>'; }).join('') + '</div></section>');
  }
  function begin(c) {
    var m = get(S.cur), t = turnOf(m.duell), rd = m.duell.rounds[t.r];
    S.play = { r: t.r, cat: c || rd.cat, q: c ? draw(m, c) : rd.q, a: [], i: 0, t0: Date.now() };
    keep(); go('q');
  }
  var keep = function () { ls.set('run.' + S.cur, S.play); };
  var qOf = function (id) { var p = id.split('-'); return cat(p[0]).q[+p[1]] || ['Diese Frage fehlt. Bitte die Seite neu laden.', '–', '–', '–', '–']; };
  var tick;
  function question() {
    var m = get(S.cur), R = S.play, id = R.q[R.i], q = qOf(id), d = m.duell, f = foe(m), done = R.a.length > R.i, mineA = done ? R.a[R.i][0] : null;
    var theirs = d.rounds[R.r] && d.rounds[R.r].a[f], th = done && theirs && theirs[R.i] ? theirs[R.i][0] : null;
    set('<section class="card" style="--cat:' + CATS[R.cat][1] + '"><div class="quiz-top"><span class="cat-ribbon">' + CATS[R.cat][0] + ' ' + esc(cat(R.cat).name) + '</span><span class="mini-dots" role="img" aria-label="Frage ' + (R.i + 1) + ' von ' + R.q.length + '">' + R.q.map(function (_, i) { var x = R.a[i]; return '<i class="dot ' + (x ? (x[0] === 0 ? 'correct">✓' : 'wrong">×') : '">') + '</i>'; }).join('') + '</span></div><div class="question-note"><h2>' + esc(q[0]) + '</h2></div><div class="answers-grid">' +
      shuffle([0, 1, 2, 3], m.id + id).map(function (k) { return '<button class="ans-btn ' + (done ? (k === 0 ? 'correct' : k === mineA ? 'wrong' : 'blass') : '') + '" data-a="' + k + '"' + (done ? ' disabled' : '') + '>' + (done && mineA === k ? pic(S.me, 'ich') : '') + esc(q[k + 1]) + (done && k === 0 ? ' ✓' : done && k === mineA ? ' ×' : '') + (th === k ? pic(f, 'er', m) : '') + '</button>'; }).join('') +
      '</div><div class="timer-row"><span class="timer-badge" aria-hidden="true">' + SECS + '</span><div class="timer-bar-bg"><div class="timer-bar-fill"></div></div>' + (done ? '<button class="btn-small marker-blue" data-act="next">' + (R.i + 1 < R.q.length ? 'Weiter →' : 'Fertig →') + '</button>' : '') + '</div>' + (mineA === -1 ? '<p class="mid" role="status">Die Zeit ist abgelaufen!</p>' : '') + '</section>');
    clearInterval(tick);
    var bar = $('.timer-bar-fill'), num = $('.timer-badge'), box = $('.timer-row'), show = function (left) { bar.style.transform = 'scaleX(' + Math.max(0, left / SECS) + ')'; num.textContent = Math.max(0, Math.ceil(left)); box.classList.toggle('knapp', left < 5); };
    if (done) { show(SECS - R.a[R.i][1]); $('[data-act=next]').focus({ preventScroll: true }); return; }
    var step = function () { if (S.view !== 'q') return clearInterval(tick); var left = SECS - (Date.now() - R.t0) / 1000; if (left <= 0) return answer(-1); show(left); };
    tick = setInterval(step, 100); step();
  }
  function answer(k) {
    var R = S.play; if (R.a.length > R.i) return;
    clearInterval(tick);
    R.a.push([k, Math.min(SECS, Math.round((Date.now() - R.t0) / 100) / 10)]); keep(); render();
  }
  function next() {
    var R = S.play; R.i++; R.t0 = Date.now(); keep();
    if (R.i >= R.q.length) { submit(); go('duel'); } else render();
  }
  function submit() {
    var m = JSON.parse(JSON.stringify(get(S.cur))), d = m.duell, R = S.play, t = turnOf(d);
    if (!t || t.pid !== S.me || t.r !== R.r) { ls.del('run.' + S.cur); return; }
    var rd = d.rounds[R.r] || (d.rounds[R.r] = { cat: R.cat, q: R.q, a: {}, x2: {} });
    rd.a[S.me] = R.a;
    finish(m); if (isBot(m)) botMoves(m);
    commit(m); ls.del('run.' + S.cur);
    if (isBot(m) && d.st !== 'offen') { var h = ls.get('hist', []); d.rounds.forEach(function (x) { h.push(x.q); }); ls.set('hist', h.slice(-100)); }
  }

  /* ---------- Training ---------- */
  var BOTS = [
    { name: 'Lehrling', t: 'liegt oft daneben', p: .42, av: { gender: 'neutral', faceShape: 'round', expression: 'grin', skin: '#fde6d2', hair: 'spiky', hairColor: '#b45309', beard: 'none', glasses: 'none', hat: 'cap', shirtColor: '#4ade80' } },
    { name: 'Geselle', t: 'weiß einiges', p: .62, av: { gender: 'masculine', faceShape: 'square', expression: 'wink', skin: '#c68642', hair: 'short', hairColor: '#27272a', beard: 'mustache', glasses: 'round', hat: 'none', shirtColor: '#fb923c' } },
    { name: 'Meisterin', t: 'macht selten Fehler', p: .82, av: { gender: 'feminine', faceShape: 'oval', expression: 'smile', skin: '#f5cba7', hair: 'long', hairColor: '#dc2626', beard: 'none', glasses: 'none', hat: 'wizard', shirtColor: '#c084fc' } }
  ];
  function botMoves(m) {
    var d = m.duell, b = d.second, t;
    while ((t = turnOf(d)) && t.pid === b) {
      if (t.pick) { var c = offer(m, t.r)[Math.floor(Math.random() * OFFER)]; d.rounds[t.r] = { cat: c, q: draw(m, c), a: {}, x2: {} }; }
      var rd = d.rounds[t.r];
      rd.a[b] = rd.q.map(function () { return [Math.random() < d.bot.p ? 0 : 1 + Math.floor(Math.random() * 3), 3 + Math.round(Math.random() * 90) / 10]; });
      finish(m);
    }
  }

  function help() {
    set('<section class="card">' + top('So geht’s') + '<ul class="rules"><li>Ein Duell hat 3 oder 6 Runden mit je ' + PER + ' Fragen. Beide bekommen dieselben Fragen.</li><li>Ihr spielt abwechselnd und wann ihr wollt. Wer eine Runde eröffnet, wählt eine von ' + OFFER + ' Kategorien.</li><li>Pro Frage gibt es ' + SECS + ' Sekunden. Die Uhr läuft weiter, auch wenn du die App schließt.</li><li>Jede richtige Antwort bringt einen Punkt.</li><li>Was der andere geschafft hat, siehst du erst, wenn du die Runde selbst gespielt hast.</li><li>Tippe im Spielstand auf eine gespielte Runde, dann siehst du die Fragen und Lösungen.</li><li>Ist jemand 3 Tage nicht dran gewesen, kannst du das Duell ohne Wertung auflösen.</li><li>Deinen Charakter sehen die anderen, sobald du damit eine Runde gespielt hast.</li><li>Fertige Duelle stehen in KahloGames, Training nicht.</li></ul><p class="subtitle mid">' + S.F.length + ' Kategorien, ' + S.F.reduce(function (n, c) { return n + c.q.filter(function (q) { return q.length < 6; }).length; }, 0) + ' Fragen</p><a class="btn marker-blue" href="https://liviuweb.github.io/kahlogames/#/g/duell">Statistik in KahloGames</a></section>');
  }

  /* ---------- Bedienung ---------- */
  function newDuel(opp, bot, n) {
    if (bot && ls.get('bot') && ls.get('bot').duell.st === 'offen' && !confirm('Das laufende Training verwerfen?')) return;
    var m = create(opp, bot && { name: bot.name, p: bot.p }, n);
    if (bot) ls.set('bot', m); else { var o = outbox(); o[m.id] = m; ls.set('out', o); }
    S.opp = null; go('duel', m.id);
  }
  var ACT = {
    reload: function () { sync(); toast('Gleiche ab …'); },
    wer: function () { S.me = null; S.opp = null; S.view = 'home'; who(); },
    edit: function () { S.edit = face(S.me); S.tab = 'gender'; S.back = S.view; go('avatar'); },
    editBack: function () { go(S.back || 'home'); },
    editSave: function () { ls.set('av.' + S.me, S.edit); go(S.back || 'home'); toast('Charakter gespeichert!'); },
    wuerfeln: function () { S.edit = randomAvatar(); render(); },
    zufall: function () { var b = $$('#pl [data-opp]').filter(function (x) { return !x.disabled && !(S.opp && S.opp.id === x.dataset.opp); }); if (b.length) { S.opp = { id: b[Math.floor(Math.random() * b.length)].dataset.opp }; neu(); } else if (!S.opp) toast('Mit allen läuft schon ein Duell.'); },
    start: function () { var o = S.opp, n = +$('#nr').value; if (!o) return toast('Such dir erst einen Gegner aus.'); o.bot ? newDuel('bot', o.bot, n) : newDuel(o.id, null, n); },
    play: play,
    next: next,
    rematch: function () { var m = get(S.cur), n = nR(m.duell); if (isBot(m)) return newDuel('bot', BOTS.find(function (b) { return b.name === m.duell.bot.name; }) || BOTS[1], n); var o = foe(m), x = mine().find(function (z) { return z.duell.st === 'offen' && !isBot(z) && foe(z) === o; }); if (x) { toast('Ihr habt schon ein Duell offen.'); return go('duel', x.id); } newDuel(o, null, n); },
    quit: function () { var m = JSON.parse(JSON.stringify(get(S.cur))); if (!confirm('Wirklich aufgeben? Das zählt als Niederlage.')) return; m.duell.st = 'fertig'; m.duell.quit = S.me; m.date = today(); result(m); ls.del('run.' + m.id); commit(m); render(); },
    del: function () { if (confirm('Das Duell wird gelöscht und nicht gewertet. Weiter?')) remove(get(S.cur)); },
    ping: function () { var txt = 'Du bist dran in unserem Kahlo-Duell! ' + LINK; if (navigator.share) navigator.share({ text: txt }).catch(function () {}); else if (navigator.clipboard) navigator.clipboard.writeText(txt).then(function () { toast('Nachricht kopiert.'); }, function () { toast('Kopieren hat nicht geklappt.'); }); }
  };
  document.addEventListener('click', function (e) {
    var b = e.target.closest('button'); if (!b || b.disabled) return; var x = b.dataset;
    if (x.go) go(x.go);
    else if (x.act) ACT[x.act]();
    else if (x.duel) go('duel', x.duel);
    else if (x.me) { S.me = x.me; ls.set('me', x.me); go('home'); badge(); }
    else if (x.opp) { S.opp = { id: x.opp }; neu(); window.scrollTo(0, 0); }
    else if (x.bot) { S.opp = { bot: BOTS[+x.bot] }; neu(); window.scrollTo(0, 0); }
    else if (x.tab) { S.tab = x.tab; render(); $('[data-tab=' + x.tab + ']').focus({ preventScroll: true }); }
    else if (x.k) { S.edit[x.k] = x.v; render(); var s = $$('[data-k=' + x.k + ']').find(function (z) { return z.dataset.v === x.v; }); if (s) s.focus({ preventScroll: true }); }
    else if (x.cat) begin(x.cat);
    else if (x.a !== undefined) answer(+x.a);
  });
  document.addEventListener('visibilitychange', function () { if (!document.hidden && S.F && pwOf() && Date.now() - S.at > 5000) sync(); });
  window.addEventListener('online', function () { if (S.F && pwOf()) sync(); });
  setInterval(function () { if (!document.hidden && (S.view === 'home' || S.view === 'duel') && S.F && pwOf() && Date.now() - S.at > POLL - 1000) sync(); }, POLL);

  function start() { render(); sync(); }
  fetch('fragen.json', { cache: 'no-cache' }).then(function (r) { return r.json(); }).then(function (f) {
    var bin = atob(f.d), k = new TextEncoder().encode('kahlo-duell'), out = new Uint8Array(bin.length);
    for (var i = 0; i < bin.length; i++) out[i] = bin.charCodeAt(i) ^ k[i % k.length];
    S.F = JSON.parse(new TextDecoder().decode(out)).filter(function (c) { return CATS[c.id]; });
    if (!pwOf()) { S.view = 'gate'; render(); } else start();
  }).catch(function (e) { console.error(e); set('<p class="card">Die Fragen konnten nicht geladen werden. Bitte prüfe dein Internet und lade die Seite neu.</p>'); });
  if ('serviceWorker' in navigator && !DEMO && location.protocol === 'https:') navigator.serviceWorker.register('sw.js').catch(function () {});
})();
