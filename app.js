/* Kahlo-Duell: Quizduell-Spiel für KahloGames. Abwechselnd spielen, 6 Runden zu 3 Fragen.
   Duelle liegen als Partien (game: "duell") in der KahloGames-Tabelle (Google Apps Script). */
(function () {
  'use strict';
  var KG_URL = 'https://script.google.com/macros/s/AKfycbxg-z_7PdvjCCRbXHn2b0T-bmd5GYHCjL2-jr5aM2wy3f5Nri9J7R66hWlfDBR04rICyw/exec';
  var LINK = 'https://liviuweb.github.io/kahlo-duell/';
  var DEMO = /[?&]demo\b/.test(location.search);
  var ROUNDS = 6, PER = 3, SECS = 20, OFFER = 3, WHEEL = 12, STALE = 3 * 864e5, POLL = 45000;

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
  var AVC = ['#7fc4b2', '#f3abb0', '#a9c9f0', '#e8cf8a', '#c2b2f0', '#ffb38a', '#a5d99a', '#f0b0dc'];
  var av = function (id, name, cls, col) { return '<span class="av ' + (cls || '') + '"' + (col === false ? '' : ' style="--c:' + AVC[hash(String(id)) % AVC.length] + '"') + ' aria-hidden="true">' + esc((name || '?').trim().charAt(0).toUpperCase()) + '</span>'; };
  var BACK = '<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2.6" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true"><path d="M15 5l-7 7 7 7"/></svg>';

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
  // Rad: 12 Kategorien, die ersten 3 landen in der Klammer. Je Duell und Runde fest, neu laden ändert nichts.
  function wheelCats(m, r) {
    var used = m.duell.rounds.map(function (x) { return x.cat; });
    return shuffle(S.F.map(function (c) { return c.id; }).filter(function (c) { return used.indexOf(c) < 0; }), m.id + '/' + r).slice(0, WHEEL);
  }
  var offer = function (m, r) { return wheelCats(m, r).slice(0, OFFER); };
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
  function create(opp, bot) {
    var now = Date.now(), names = {};
    names[S.me] = pname(S.me); names[opp] = bot ? bot.name : pname(opp);
    return { id: 'kd-' + now.toString(36) + Math.random().toString(36).slice(2, 6), game: 'duell', mode: 'duell', date: today(), created: new Date(now).toISOString(), players: [S.me, opp], names: names, winners: [], totals: {}, tags: ['läuft noch'], source: 'kahlo-duell',
      duell: { v: 2, n: ROUNDS, per: PER, st: 'offen', rev: 0, first: S.me, second: opp, rounds: [], created: now, last: now, bot: bot || undefined } };
  }

  /* ---------- Speichern und Abgleichen ---------- */
  function commit(m) {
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

  /* ---------- Ansichten ---------- */
  function go(v, id) { S.view = v; if (id !== undefined) S.cur = id; render(); window.scrollTo(0, 0); }
  function render() {
    var V = { gate: gate, who: who, home: home, neu: neu, duel: duel, pick: pick, ready: ready, q: question, sum: summary, help: help }[S.view];
    V();
    // Fragen, Kategorie und Rundenergebnis tragen die Farbe der Kategorie
    var m = get(S.cur), t = m && turnOf(m.duell), rd = t && m.duell.rounds[t.r];
    var c = S.view === 'q' || S.view === 'sum' ? S.play && S.play.cat : S.view === 'ready' ? rd && rd.cat : null;
    document.body.classList.toggle('tint', !!c); if (c) document.body.style.setProperty('--cat', CATS[c][1]);
  }
  var set = function (h) { $('#app').innerHTML = h; };
  var top = function (t, back) { return '<header class="top"><button class="ic" data-go="' + (back || 'home') + '" aria-label="Zurück">' + BACK + '</button><h2>' + t + '</h2><span style="width:44px"></span></header>'; };

  function gate() {
    set('<h1 style="margin-top:12vh">Kahlo-Duell</h1><p class="onbg">Quizduelle für die KahloGames-Runde.</p><form class="card sec" id="gf"><label class="f">KahloGames-Passwort<input type="password" id="pw" autocomplete="current-password" required></label><p class="err" id="ge" role="alert">' + esc(S.err) + '</p><button class="btn">Entsperren</button></form>');
    $('#gf').onsubmit = function (e) {
      e.preventDefault(); var pw = $('#pw').value, b = $('.btn'); b.disabled = true;
      call('login', { pw: pw }).then(function () { ls.set('pw', pw); S.err = ''; S.view = 'home'; start(); }, function (x) { $('#ge').textContent = x.code === 'net' ? x.message : 'Das Passwort stimmt nicht.'; b.disabled = false; });
    };
  }
  function who() {
    set('<h1>Wer bist du?</h1><p class="onbg">Dieselben Namen wie in KahloGames. Neue Spieler legst du dort in den Einstellungen an.</p>' + (S.players.length ? '<ul class="list">' + S.players.map(function (p) { return '<li><button class="row" data-me="' + esc(p.id) + '">' + av(p.id, p.name) + '<b>' + esc(p.name) + '</b><span></span></button></li>'; }).join('') + '</ul>' : '<p>' + esc(S.err || 'Lade Spieler …') + '</p>'));
  }
  function row(m) {
    var d = m.duell, f = foe(m), t = turnOf(d), turn = t && t.pid === S.me, a = pts(d, S.me, d.st === 'offen' ? S.me : null), b = pts(d, f, d.st === 'offen' ? S.me : null);
    var won = m.winners.indexOf(S.me) >= 0;
    var sub = d.st === 'offen' ? (turn ? (d.rounds.length <= 1 && !played(d.rounds[0], S.me) && d.first !== S.me ? 'fordert dich heraus' : 'Runde ' + (t.r + 1) + ' von ' + nR(d)) : 'ist dran, ' + ago(d.last)) : (d.quit ? (won ? 'hat aufgegeben' : 'Du hast aufgegeben') : won ? 'Gewonnen' : m.winners.length ? 'Verloren' : 'Unentschieden') + ', ' + ago(d.last);
    return '<li><button class="row ' + (turn ? 'turn' : d.st === 'offen' ? '' : 'dim') + '" data-duel="' + esc(m.id) + '">' + av(f, pname(f, m)) + '<span><b>' + esc(pname(f, m)) + '</b><small>' + sub + '</small></span><span class="sc">' + a + ' : ' + b + '</span></button></li>';
  }
  function home() {
    if (!S.me) return who();
    var ms = mine(), T = ms.filter(myTurn), W = ms.filter(function (m) { return m.duell.st === 'offen' && !myTurn(m); }), D = ms.filter(function (m) { return m.duell.st !== 'offen'; });
    var real = D.filter(function (m) { return !isBot(m); }), w = real.filter(function (m) { return m.winners.indexOf(S.me) >= 0; }).length, u = real.filter(function (m) { return !m.winners.length; }).length;
    var n = waiting();
    var sec = function (h, l, x) { return l.length ? '<section class="sec"><h2>' + h + ' <small>' + (x || l.length) + '</small></h2><ul class="list">' + l.slice(0, 12).map(row).join('') + '</ul></section>' : ''; };
    set('<header class="top"><h1>Kahlo-Duell</h1><div><button class="ic" data-go="help" aria-label="Regeln">?</button><button class="ic" data-act="reload" aria-label="Aktualisieren">↻</button></div></header>' +
      (n || S.err ? '<p class="onbg" role="status">' + (S.err ? esc(S.err) + ' ' : '') + (n ? 'Dein letzter Zug ist gespeichert und wird übertragen.' : '') + '</p>' : '') +
      '<button class="btn" data-go="neu">Neues Duell</button>' +
      sec('Du bist dran', T) + sec('Warten auf andere', W) +
      (T.length || W.length ? '' : '<p class="card none">Gerade läuft kein Duell. Fordere jemanden heraus oder übe gegen den Computer.</p>') +
      sec('Beendet', D, real.length ? w + ' gewonnen, ' + u + ' unentschieden, ' + (real.length - w - u) + ' verloren' : 'Training') +
      '<p class="onbg" style="margin-top:auto">Du spielst als <b>' + esc(pname(S.me)) + '</b>. <button class="btn txt" style="display:inline;width:auto;padding:0;min-height:0" data-act="wer">Wechseln</button></p>');
  }
  function neu() {
    var open = {}; mine().forEach(function (m) { if (m.duell.st === 'offen') open[foe(m)] = 1; });
    var ps = S.players.filter(function (p) { return p.id !== S.me; });
    set(top('Neues Duell') + '<button class="btn" data-act="zufall">Zufälliger Gegner</button><section class="sec"><h2>Oder such dir jemanden aus</h2>' + (ps.length > 8 ? '<input type="search" id="find" placeholder="Name suchen" aria-label="Name suchen">' : '') +
      '<ul class="list" id="pl">' + ps.map(function (p) { return '<li data-n="' + esc(p.name.toLowerCase()) + '"><button class="row" data-opp="' + esc(p.id) + '"' + (open[p.id] ? ' disabled' : '') + '>' + av(p.id, p.name) + '<span><b>' + esc(p.name) + '</b>' + (open[p.id] ? '<small>Ihr habt schon ein Duell offen</small>' : '') + '</span>' + (open[p.id] ? '<span></span>' : '<span class="pill">Fordern</span>') + '</button></li>'; }).join('') + '</ul></section>' +
      '<section class="sec"><h2>Training</h2><p class="onbg">Gegen den Computer, auch ohne Internet. Zählt nicht für KahloGames.</p><ul class="list">' + BOTS.map(function (b, i) { return '<li><button class="row" data-bot="' + i + '">' + av('b' + i, b.name) + '<span><b>' + b.name + '</b><small>' + b.t + '</small></span><span class="pill">Üben</span></button></li>'; }).join('') + '</ul></section>');
    var f = $('#find'); if (f) f.oninput = function () { $$('#pl li').forEach(function (l) { l.hidden = l.dataset.n.indexOf(f.value.trim().toLowerCase()) < 0; }); };
  }

  // Tauziehen: Der Knoten wandert zu dem, der führt
  function tug(m, see) {
    var d = m.duell, f = foe(m), a = pts(d, S.me, see), b = pts(d, f, see), x = Math.max(-108, Math.min(108, (b - a) * 18));
    var man = function (X, dir, c) { return '<g transform="translate(' + X + ' 0) scale(' + dir + ' 1)" stroke="' + c + '" stroke-width="9" stroke-linecap="round" stroke-linejoin="round" fill="none"><path d="M-2 34L-15 54L-4 72M-15 54L-28 73M-2 34L20 38"/><circle cx="4" cy="16" r="9" fill="' + c + '" stroke="none"/></g>'; };
    return '<div class="tug"><div class="nm"><span>' + esc(pname(S.me)) + '<b>' + a + '</b></span><span>' + esc(pname(f, m)) + '<b>' + b + '</b></span></div><svg viewBox="0 0 360 84" role="img" aria-label="Stand ' + a + ' zu ' + b + '"><path d="M10 77H350" stroke="#0a3638" stroke-width="6" stroke-linecap="round"/><path d="M180 58V77" stroke="#c2d9d4" stroke-width="3" stroke-dasharray="4 4"/><path d="M44 38H316" stroke="#e2c48f" stroke-width="6" stroke-linecap="round"/><path d="M50 38H312" stroke="#a88849" stroke-width="6" stroke-dasharray="2 9"/>' + man(32, 1, '#ff6b4a') + man(328, -1, '#ffc83d') + '<g class="knot" transform="translate(' + x + ' 0)"><circle cx="180" cy="38" r="9" fill="#fff"/><path d="M174 44L168 62L180 56L192 62L186 44Z" fill="#fff"/></g></svg></div>';
  }
  function dots(rd, pid, hide, r, per) {
    var h = '';
    for (var i = 0; i < per; i++) { var x = rd && rd.a[pid] && rd.a[pid][i]; h += hide && x ? '<i style="background:#8ba9a2">?</i>' : x ? '<i class="' + (x[0] === 0 ? 'y' : 'n') + '">' + (x[0] === 0 ? '✓' : '×') + '</i>' : '<i></i>'; }
    var x2 = rd && rd.x2[pid] && !hide ? '<em>×2</em>' : '';
    return '<div class="dots ' + (r ? 'r' : '') + '">' + (r ? x2 + h : h + x2) + '</div>';
  }
  function duel() {
    var m = get(S.cur); if (!m) return go('home');
    var d = m.duell, f = foe(m), t = turnOf(d), me = t && t.pid === S.me, h = '', fn = esc(pname(f, m)), open = d.st === 'offen';
    for (var r = 0; r < nR(d); r++) {
      var rd = d.rounds[r], c = rd && S.F.find(function (z) { return z.id === rd.cat; });
      h += '<div class="rd">' + dots(rd, S.me, false, false, rd ? rd.q.length : PER) + '<div class="ct">' + (c ? '<i>' + CATS[c.id][0] + '</i>' + esc(c.name) : '<span class="mut">Runde ' + (r + 1) + '<br>' + (picker(d, r) === S.me ? 'Du wählst' : fn + ' wählt') + '</span>') + '</div>' + dots(rd, f, open && !played(rd, S.me), true, rd ? rd.q.length : PER) + '</div>';
    }
    var act;
    if (!open) {
      var won = m.winners.indexOf(S.me) >= 0;
      act = '<p class="big">' + (won ? 'Gewonnen!' : m.winners.length ? fn + ' gewinnt' : 'Unentschieden') + '</p>' + (d.quit ? '<p class="onbg">' + (d.quit === S.me ? 'Du hast' : fn + ' hat') + ' aufgegeben.</p>' : '');
    } else act = '';
    var btn = !open ? '<button class="btn" data-act="rematch">Revanche</button>' : me ? '<button class="btn" data-act="play">' + (ls.get('run.' + m.id) ? 'Weiterspielen' : t.pick ? 'Kategorie wählen' : 'Runde ' + (t.r + 1) + ' spielen') + '</button>' :
      '<p class="card none">' + fn + ' ist dran. Letzter Zug: ' + ago(d.last) + '</p>' + (isBot(m) ? '' : '<button class="btn sec2" data-act="ping">' + fn + ' Bescheid sagen</button>');
    var stale = open && !me && Date.now() - d.last > STALE, fresh = open && me && d.first !== S.me && !played(d.rounds[0], S.me);
    set(top('Duell') + act + tug(m, open ? S.me : null) + btn + '<section class="card">' + h + '</section>' +
      (!isBot(m) && !d.rev ? '<button class="btn txt" data-act="del">Duell verwerfen</button>' : fresh ? '<button class="btn txt" data-act="del">Herausforderung ablehnen</button>' : open && me ? '<button class="btn txt" data-act="quit">Aufgeben</button>' : stale ? '<button class="btn txt" data-act="del">Duell ohne Wertung auflösen</button>' : '') +
      (S.busy ? '<p class="onbg">Gleiche ab …</p>' : ''));
  }

  /* ---------- Runde spielen ---------- */
  function play() {
    var m = get(S.cur), t = turnOf(m.duell), run = ls.get('run.' + m.id);
    if (!t || t.pid !== S.me) return go('duel');
    if (run && run.r === t.r) { S.play = run; return go(run.i >= run.q.length ? 'sum' : 'q'); }
    go(t.pick ? 'pick' : 'ready');
  }
  // Glücksrad: Tortenstücke im Uhrzeigersinn ab oben, die Klammer oben fasst 3 Stücke
  function wheel(ids) {
    var W = 360 / WHEEL, pt = function (g, r) { var a = (g - 90) * Math.PI / 180; return (150 + r * Math.cos(a)).toFixed(1) + ' ' + (150 + r * Math.sin(a)).toFixed(1); };
    return '<svg viewBox="0 0 300 300" aria-hidden="true">' + ids.map(function (id, i) { return '<path d="M150 150L' + pt(i * W, 138) + 'A138 138 0 0 1 ' + pt((i + 1) * W, 138) + 'Z" fill="' + CATS[id][1] + '" stroke="#0a3638" stroke-width="3"/><g transform="rotate(' + (i + .5) * W + ' 150 150)"><text x="150" y="52" text-anchor="middle" font-size="31">' + CATS[id][0] + '</text></g>'; }).join('') +
      '<circle cx="150" cy="150" r="139" fill="none" stroke="#e2c48f" stroke-width="9"/><circle cx="150" cy="150" r="139" fill="none" stroke="#a88849" stroke-width="9" stroke-dasharray="3 11"/></svg>';
  }
  var catName = function (id) { return S.F.find(function (z) { return z.id === id; }).name; };
  function pick() {
    var m = get(S.cur), t = turnOf(m.duell), ids = wheelCats(m, t.r), key = m.id + '/' + t.r, done = ls.get('spun') === key;
    var end = 360 * 6 - OFFER * 180 / WHEEL, from = hash(key) % 360;
    set(top('Runde ' + (t.r + 1), 'duel') + '<div class="wheel"><div class="disc" style="transform:rotate(' + (done ? end : from) + 'deg)">' + wheel(ids) + '</div><svg class="grip" viewBox="0 0 300 300" aria-hidden="true"><path d="M75 75L48.2 48.2A144 144 0 0 1 251.8 48.2L225 75" fill="none" stroke="#fff" stroke-width="9" stroke-linecap="round" stroke-linejoin="round"/></svg><button class="hub" data-act="spin"' + (done ? ' disabled' : '') + '>' + (done ? '✓' : 'Drehen') + '</button></div><div id="wres" aria-live="polite">' + (done ? choices(m, t.r) : '<p class="onbg" style="text-align:center">Dreh das Rad. Die drei Kategorien in der Klammer stehen zur Wahl.</p>') + '</div>');
  }
  function choices(m, r) {
    return '<h2>Welche nimmst du?</h2><div class="cats">' + offer(m, r).map(function (id) { return '<button class="cat" style="--c:' + CATS[id][1] + '" data-cat="' + id + '"><i aria-hidden="true">' + CATS[id][0] + '</i>' + esc(catName(id)) + '</button>'; }).join('') + '</div>';
  }
  function spin() {
    var m = get(S.cur), t = turnOf(m.duell), d = $('.disc'), b = $('.hub'), calm = window.matchMedia && matchMedia('(prefers-reduced-motion: reduce)').matches;
    b.disabled = true; b.textContent = '…'; ls.set('spun', m.id + '/' + t.r);
    var show = function () { if (S.view !== 'pick' || !$('#wres')) return; $('#wres').innerHTML = choices(m, t.r); b.textContent = '✓'; };
    d.style.transition = calm ? 'none' : 'transform 3.4s cubic-bezier(.12,.7,.12,1)';
    d.style.transform = 'rotate(' + (360 * 6 - OFFER * 180 / WHEEL) + 'deg)';
    setTimeout(show, calm ? 50 : 3450);
  }
  function ready() {
    var m = get(S.cur), t = turnOf(m.duell), rd = m.duell.rounds[t.r], c = S.F.find(function (z) { return z.id === rd.cat; });
    set(top('Runde ' + (t.r + 1), 'duel') + '<p class="onbg">' + esc(pname(foe(m), m)) + ' hat gewählt:</p><div class="cat" style="--c:' + CATS[c.id][1] + '"><i aria-hidden="true">' + CATS[c.id][0] + '</i>' + esc(c.name) + '</div><p class="onbg">' + rd.q.length + ' Fragen, je ' + SECS + ' Sekunden.</p>' + '<button class="btn" data-act="go">Los geht’s</button>');
  }
  function begin(cat) {
    var m = get(S.cur), t = turnOf(m.duell), rd = m.duell.rounds[t.r];
    S.play = { r: t.r, cat: cat || rd.cat, q: cat ? draw(m, cat) : rd.q, a: [], i: 0, t0: Date.now() };
    keep(); go('q');
  }
  var keep = function () { ls.set('run.' + S.cur, S.play); };
  var qOf = function (id) { var p = id.split('-'); return S.F.find(function (c) { return c.id === p[0]; }).q[+p[1]] || ['Diese Frage fehlt. Bitte die Seite neu laden.', '–', '–', '–', '–']; };
  var tick;
  function question() {
    var m = get(S.cur), R = S.play, id = R.q[R.i], q = qOf(id), d = m.duell, f = foe(m);
    var order = shuffle([0, 1, 2, 3], m.id + id), done = R.a.length > R.i, c = S.F.find(function (z) { return z.id === R.cat; });
    var theirs = d.rounds[R.r] && d.rounds[R.r].a[f], th = theirs && theirs[R.i];
    set('<div class="qh"><span>' + CATS[R.cat][0] + ' ' + esc(c.name) + '</span><span>' + (R.i + 1) + ' von ' + R.q.length + '</span></div><div class="time"><i></i></div><div class="q">' + esc(q[0]) + '</div><div class="ans">' + order.map(function (k) {
      var cls = done ? (k === 0 ? 'right' : k === R.a[R.i][0] ? 'wrong' : 'pale') : '';
      return '<button class="a ' + cls + '" data-a="' + k + '"' + (done ? ' disabled' : '') + '>' + (done && R.a[R.i][0] === k ? av(S.me, pname(S.me), 'w me', false) : '') + esc(q[k + 1]) + (done && th && th[0] === k ? av(f, pname(f, m), 'w op', false) : '') + '</button>';
    }).join('') + '</div><div class="foot">' + (done ? '<button class="btn" data-act="next">' + (R.i + 1 < R.q.length ? 'Nächste Frage' : 'Zur Auswertung') + '</button>' : '') + '</div>' + (done && R.a[R.i][0] === -1 ? '<p class="onbg" role="status">Die Zeit ist abgelaufen.</p>' : ''));
    clearInterval(tick);
    if (done) { $('.time i').style.transform = 'scaleX(' + Math.max(0, 1 - R.a[R.i][1] / SECS) + ')'; $('.foot .btn').focus({ preventScroll: true }); return; }
    var bar = $('.time i'), box = $('.time');
    var step = function () {
      var left = SECS - (Date.now() - R.t0) / 1000;
      if (S.view !== 'q') return clearInterval(tick);
      if (left <= 0) return answer(-1);
      bar.style.transform = 'scaleX(' + left / SECS + ')'; box.classList.toggle('low', left < 5);
    };
    tick = setInterval(step, 100); step();
  }
  function answer(k) {
    var R = S.play; if (R.a.length > R.i) return;
    clearInterval(tick);
    R.a.push([k, Math.min(SECS, Math.round((Date.now() - R.t0) / 100) / 10)]); keep(); render();
  }
  function next() {
    var R = S.play; R.i++; R.t0 = Date.now(); keep();
    if (R.i >= R.q.length) { submit(); go('sum'); } else render();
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
  function summary() {
    var m = get(S.cur), R = S.play; if (!m || !R) return go('home');
    if (R.i >= R.q.length && ls.get('run.' + m.id)) submit();
    m = get(S.cur); var t = turnOf(m.duell), rd = m.duell.rounds[R.r], ok = R.a.filter(function (x) { return x[0] === 0; }).length;
    set(top('Runde ' + (R.r + 1), 'duel') + '<p class="big">' + ok + ' von ' + R.q.length + ' richtig</p>' + tug(m, S.me) + '<ul class="card sum">' + rd.q.map(function (id, i) { var q = qOf(id), a = R.a[i][0]; return '<li>' + esc(q[0]) + '<br><b class="y">' + esc(q[1]) + '</b>' + (a > 0 ? '<br><span class="mut">Deine Antwort: ' + esc(q[a + 1]) + '</span>' : a < 0 ? '<br><span class="mut">Keine Antwort</span>' : '') + '</li>'; }).join('') + '</ul>' +
      (t && t.pid === S.me ? '<button class="btn" data-act="play">Weiter mit Runde ' + (t.r + 1) + '</button>' : '<button class="btn" data-go="duel">' + (t ? 'Zum Duell' : 'Zum Ergebnis') + '</button>'));
  }

  /* ---------- Training ---------- */
  var BOTS = [{ name: 'Lehrling', t: 'liegt oft daneben', p: .42 }, { name: 'Geselle', t: 'weiß einiges', p: .62 }, { name: 'Meisterin', t: 'macht selten Fehler', p: .82 }];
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
    set(top('So geht’s') + '<section class="card"><ul class="rules"><li>Ein Duell hat ' + ROUNDS + ' Runden mit je ' + PER + ' Fragen. Beide bekommen dieselben Fragen.</li><li>Ihr spielt abwechselnd und wann ihr wollt. Wer eine Runde eröffnet, dreht das Rad und wählt eine der ' + OFFER + ' Kategorien in der Klammer.</li><li>Pro Frage gibt es ' + SECS + ' Sekunden. Die Uhr läuft weiter, auch wenn du die App schließt.</li><li>Am Ende gewinnt, wer mehr Punkte hat. Das Seil zeigt, wer vorn liegt.</li><li>Was der andere geschafft hat, siehst du erst, wenn du die Runde selbst gespielt hast.</li><li>Ist jemand 3 Tage nicht dran gewesen, kannst du das Duell ohne Wertung auflösen.</li><li>Fertige Duelle stehen in KahloGames, Training nicht.</li></ul></section><p class="onbg">' + S.F.length + ' Kategorien, ' + S.F.reduce(function (n, c) { return n + c.q.filter(function (q) { return q.length < 6; }).length; }, 0) + ' Fragen.</p><a class="btn sec2" href="https://liviuweb.github.io/kahlogames/#/g/duell">Statistik in KahloGames</a>');
  }

  /* ---------- Bedienung ---------- */
  function newDuel(opp, bot) {
    if (bot && ls.get('bot') && ls.get('bot').duell.st === 'offen' && !confirm('Das laufende Training verwerfen?')) return;
    var m = create(opp, bot); 
    if (bot) ls.set('bot', m); else { var o = outbox(); o[m.id] = m; ls.set('out', o); }
    S.cur = m.id; play();
  }
  var ACT = {
    reload: function () { sync(); toast('Gleiche ab …'); },
    wer: function () { S.me = null; who(); },
    play: play,
    spin: spin,
    go: function () { begin(); },
    next: next,
    zufall: function () { var b = $$('#pl [data-opp]').filter(function (x) { return !x.disabled; }); if (b.length) newDuel(b[Math.floor(Math.random() * b.length)].dataset.opp); else toast('Mit allen läuft schon ein Duell.'); },
    rematch: function () { var m = get(S.cur); if (isBot(m)) return newDuel('bot', m.duell.bot); var o = foe(m), x = mine().find(function (z) { return z.duell.st === 'offen' && foe(z) === o; }); if (x) { toast('Ihr habt schon ein Duell offen.'); return go('duel', x.id); } newDuel(o); },
    quit: function () { var m = JSON.parse(JSON.stringify(get(S.cur))); if (!confirm('Wirklich aufgeben? Das zählt als Niederlage.')) return; m.duell.st = 'fertig'; m.duell.quit = S.me; m.date = today(); result(m); ls.del('run.' + m.id); commit(m); render(); },
    del: function () { if (confirm('Das Duell wird gelöscht und nicht gewertet. Weiter?')) remove(get(S.cur)); },
    ping: function () { var txt = 'Du bist dran in unserem Kahlo-Duell! ' + LINK; if (navigator.share) navigator.share({ text: txt }).catch(function () {}); else if (navigator.clipboard) navigator.clipboard.writeText(txt).then(function () { toast('Nachricht kopiert.'); }, function () { toast('Kopieren hat nicht geklappt.'); }); }
  };
  document.addEventListener('click', function (e) {
    var b = e.target.closest('button'); if (!b || b.disabled) return; var x = b.dataset;
    if (x.go) go(x.go);
    else if (x.act) ACT[x.act]();
    else if (x.duel) { go('duel', x.duel); }
    else if (x.me) { S.me = x.me; ls.set('me', x.me); go('home'); badge(); }
    else if (x.opp) newDuel(x.opp);
    else if (x.bot) newDuel('bot', BOTS[+x.bot]);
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
  }).catch(function (e) { console.error(e); set('<p class="load">Die Fragen konnten nicht geladen werden. Bitte prüfe dein Internet und lade die Seite neu.</p>'); });
  if ('serviceWorker' in navigator && !DEMO && location.protocol === 'https:') navigator.serviceWorker.register('sw.js').catch(function () {});
})();
