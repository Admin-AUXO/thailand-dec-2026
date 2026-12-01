(function () {
  var K = window.TDK, S = window.TDS, TD = window.TD;
  if (!K || !S) return;
  var $ = K.$, $$ = K.$$, esc = K.esc;
  var node = document.getElementById('plan-data');
  var P;
  try { P = node ? JSON.parse(node.textContent) : null; } catch (e) { P = null; }
  if (!P || !P.days) return;
  var PICS = P.pics || {};
  var calm = window.matchMedia && matchMedia('(prefers-reduced-motion: reduce)').matches;
  var LAB = { travel: 'Move', food: 'Eat', drink: 'Drinks', chill: 'Chill', act: 'Do', sleep: 'Sleep', buf: 'Buffer', free: 'Free' };
  var PATH = { travel: 'M3 11l19-9-9 19-2-8-8-2z', food: 'M3 2v7a2 2 0 0 0 2 2h4a2 2 0 0 0 2-2V2M7 2v20M21 15V2a5 5 0 0 0-5 5v6a2 2 0 0 0 2 2h3zm0 0v7', drink: 'M8 22h8M7 10h10M12 15v7M12 15a5 5 0 0 0 5-5c0-2-.5-4-2-8H9c-1.5 4-2 6-2 8a5 5 0 0 0 5 5z', chill: 'M12 10V2M4.9 10.9l1.4 1.4M2 18h2M20 18h2M19.1 10.9l-1.4 1.4M22 22H2M16 18a4 4 0 0 0-8 0', act: 'M20 10c0 6-8 12-8 12s-8-6-8-12a8 8 0 0 1 16 0zM12 7a3 3 0 1 0 0 6 3 3 0 0 0 0-6', sleep: 'M12 3a6 6 0 0 0 9 9 9 9 0 1 1-9-9z', buf: 'M12 6v6l4 2M12 2a10 10 0 1 0 0 20 10 10 0 0 0 0-20', free: 'M17 8h1a4 4 0 1 1 0 8h-1M3 8h14v9a4 4 0 0 1-4 4H7a4 4 0 0 1-4-4zM6 2v2M10 2v2M14 2v2' };
  var ICO = {};
  Object.keys(PATH).forEach(function (k) { ICO[k] = '<svg class="pl-ic" viewBox="0 0 24 24" aria-hidden="true"><path d="' + PATH[k] + '"/></svg>'; });
  function hm(m) { m = ((m % 1440) + 1440) % 1440; return ('0' + Math.floor(m / 60)).slice(-2) + ':' + ('0' + (m % 60)).slice(-2); }
  function dur(n) { return n < 60 ? n + ' min' : Math.floor(n / 60) + ' h' + (n % 60 ? ' ' + (n % 60) : ''); }
  function key(date) { return date.slice(5).replace('-', ''); }
  function late(date) {
    var v = String(S.get('nt-lt-' + key(date)) || ''), m = /^(\d+)@(\d+)$/.exec(v);
    return m ? { by: +m[1], from: +m[2] } : { by: 0, from: 0 };
  }
  function pickOf(b) { var v = S.get('nt-op-' + b.id); return v ? String(v) : ''; }
  function shifted(day) {
    var L = late(day.date), carry = L.by, warn = '';
    var out = day.b.map(function (b) { return Object.assign({}, b); });
    if (!carry) return { list: out, warn: '', by: 0 };
    out.forEach(function (b, i) {
      if (b.e <= L.from || carry <= 0) return;
      if (b.fix) {
        var prev = out[i - 1];
        if (prev && prev.e > b.s) warn = 'Running ' + carry + ' min late clashes with ' + b.t + ' at ' + hm(b.s) + '. Skip or shorten something before it.';
        carry = 0;
        return;
      }
      if (b.k === 'buf' || b.k === 'free') {
        var len = b.e - b.s, eat = Math.min(carry, len);
        b.s += carry;
        if (b.s > b.e) b.e = b.s;
        carry -= eat;
        b.used = eat;
        return;
      }
      b.s += carry; b.e += carry; b.late = 1;
    });
    out = out.filter(function (b) { return !((b.k === 'buf' || b.k === 'free') && b.e - b.s < 5); });
    return { list: out, warn: warn, by: L.by };
  }
  function nowFor(date) { var n = K.bkk(); return n.date === date ? n.mins : null; }

  var sheet = document.createElement('div');
  sheet.className = 'ov pl-ov';
  sheet.hidden = true;
  sheet.setAttribute('role', 'dialog');
  sheet.setAttribute('aria-modal', 'true');
  ($('.s-' + TD.site) || document.body).appendChild(sheet);
  sheet.addEventListener('click', function (e) {
    if (e.target === sheet || e.target.closest('[data-x]')) { sheet.hidden = true; return; }
    var o = e.target.closest('[data-op]');
    if (o) {
      var id = sheet.dataset.id, v = o.dataset.op;
      S.set('nt-op-' + id, pickOf({ id: id }) === v ? '' : v, 'pick');
      K.toast(pickOf({ id: id }) ? 'Picked: ' + v : 'Back to the plan');
      sheet.hidden = true;
      paint();
    }
  });
  function dirs(u) {
    var m = /query=([^&]+)/.exec(u || '');
    return m ? 'https://www.google.com/maps/dir/?api=1&travelmode=driving&destination=' + m[1] : u;
  }
  function open(day, b) {
    var pk = pickOf(b), btn = [];
    if (b.u) btn.push('<a class="btn fill" href="' + esc(b.u) + '" target="_blank" rel="noopener">Maps</a>', '<a class="btn" href="' + esc(dirs(b.u)) + '" target="_blank" rel="noopener">Route</a>');
    btn.push('<a class="btn" href="grab://open?screenType=BOOKING" target="_blank" rel="noopener">Grab</a>');
    var opts = (b.o || []).map(function (o) {
      return '<div class="pl-o' + (pk === o.n ? ' on' : '') + '"><button type="button" data-op="' + esc(o.n) + '"><b>' + esc(o.n) + '</b><small>' + esc(o.d) + '</small></button>' + (o.u ? '<a href="' + esc(o.u) + '" target="_blank" rel="noopener" aria-label="Map of ' + esc(o.n) + '">' + K.svg('pin') + '</a>' : '') + '</div>';
    }).join('');
    sheet.dataset.id = b.id;
    sheet.innerHTML = '<div class="sheet pl-sh"><div class="pl-hd k-' + b.k + '"><span>' + ICO[b.k] + LAB[b.k] + ' · ' + hm(b.s) + '–' + hm(b.e) + ' · ' + dur(b.e - b.s) + '</span><button class="btn sm ghost" data-x aria-label="Close">✕</button></div>' +
      (b.p && PICS[b.p] ? '<img class="pl-hero" src="' + PICS[b.p] + '" alt="' + esc(b.t) + '">' : '') + '<div class="pl-bd"><h3>' + esc(b.t) + '</h3>' + (b.n ? '<p>' + esc(b.n) + '</p>' : '') + (b.sp ? '<p class="pl-x"><small>Spot it</small>' + esc(b.sp) + '</p>' : '') + (b.tp ? '<p class="pl-x"><small>Tip</small>' + esc(b.tp) + '</p>' : '') + (b.fix ? '<p class="pl-fix">Fixed time: running late will not move this.</p>' : '') +
      (opts ? '<h4>Or choose another</h4>' + opts : '') + '<div class="row pl-btns">' + btn.join('') + '</div></div></div>';
    sheet.hidden = false;
    var f = sheet.querySelector('button,a');
    if (f) f.focus();
  }
  document.addEventListener('keydown', function (e) { if (e.key === 'Escape' && !sheet.hidden) sheet.hidden = true; });

  var SC = 1.15, MIN = 48;
  function gantt(day, host) {
    var sh = shifted(day), list = sh.list, now = nowFor(day.date);
    var start = Math.max(6 * 60, Math.floor((list.length ? list[0].s : 360) / 60) * 60), y = 0, html = '', marks = '', pos = [];
    list.forEach(function (b) {
      var top = Math.max((b.s - start) * SC, y), h = Math.max(MIN, (b.e - b.s) * SC);
      pos.push([b, top, h]);
      y = top + h + 4;
    });
    var lastY = -99;
    for (var t = start; t <= (list.length ? list[list.length - 1].e : start); t += 60) {
      var ty = null;
      pos.forEach(function (p) { if (p[0].s <= t) ty = t < p[0].e ? p[1] + (t - p[0].s) / Math.max(1, p[0].e - p[0].s) * p[2] : p[1] + p[2]; });
      if (ty == null) ty = 0;
      if (ty - lastY < 16) continue;
      lastY = ty;
      marks += '<i style="top:' + ty.toFixed(0) + 'px">' + hm(t) + '</i>';
    }
    pos.forEach(function (p) {
      var b = p[0], pk = pickOf(b), past = now != null && b.e <= now, cur = now != null && b.s <= now && now < b.e;
      html += '<button type="button" class="pl-b k-' + b.k + (past ? ' past' : '') + (cur ? ' cur' : '') + (b.late ? ' late' : '') + (p[2] < 50 ? ' tiny' : '') + '" data-b="' + b.id + '" style="top:' + p[1].toFixed(0) + 'px;height:' + p[2].toFixed(0) + 'px">' +
        '<span class="pl-t">' + hm(b.s) + '</span><span class="pl-w"><b>' + ICO[b.k] + esc(pk || b.t) + '</b>' + (pk ? '<small>Instead of ' + esc(b.t) + '</small>' : b.o ? '<small>' + (b.o.length + 1) + ' options · tap to choose</small>' : b.used ? '<small>' + b.used + ' min used for running late</small>' : b.tp && p[2] >= 64 ? '<small class="pl-tp">' + esc(b.tp) + '</small>' : '') + '</span>' + (b.fix ? '<em>fixed</em>' : '') + (b.p && PICS[b.p] && p[2] >= 56 && !pk ? '<img class="pl-im" src="' + PICS[b.p] + '" alt="" loading="lazy" decoding="async">' : '') + '</button>';
    });
    var nl = '';
    if (now != null) {
      var ny = 0;
      pos.forEach(function (p) { if (p[0].s <= now) ny = p[0].e <= now ? p[1] + p[2] + 2 : p[1] + (now - p[0].s) / Math.max(1, p[0].e - p[0].s) * p[2]; });
      nl = '<div class="pl-now" style="top:' + ny.toFixed(0) + 'px"><span>Now ' + hm(now) + '</span></div>';
    }
    var lt = '<div class="pl-late"><span>' + (sh.by ? 'Running ' + sh.by + ' min late' : 'Running late?') + '</span>' + [15, 30, 60].map(function (n) { return '<button type="button" class="btn sm" data-late="' + n + '">+' + n + '</button>'; }).join('') + (sh.by ? '<button type="button" class="btn sm ghost" data-late="0">Reset</button>' : '') + '</div>';
    var mix = {}, tot = 0;
    list.forEach(function (b) { var k = b.k === 'free' ? 'buf' : b.k; if (k === 'sleep') return; mix[k] = (mix[k] || 0) + (b.e - b.s); tot += b.e - b.s; });
    var order = ['travel', 'food', 'drink', 'chill', 'act', 'buf'].filter(function (k) { return mix[k]; });
    var sum = list.length ? '<div class="pl-sum"><div class="pl-st"><span><b>' + hm(list[0].s) + '</b>Start</span><span><b>' + hm(list[list.length - 1].e) + '</b>End</span><span><b>' + Math.round(tot / 60 * 10) / 10 + ' h</b>Planned</span><span><b>' + Math.round((mix.buf || 0) / Math.max(1, tot) * 100) + '%</b>Slack</span></div>' +
      '<div class="pl-bar">' + order.map(function (k) { return '<i class="k-' + k + '" style="flex:' + mix[k] + '" title="' + LAB[k] + '"></i>'; }).join('') + '</div>' +
      '<div class="pl-key">' + order.map(function (k) { return '<span class="k-' + k + '"><i></i>' + LAB[k] + ' ' + dur(mix[k]) + '</span>'; }).join('') + '</div></div>' : '';
    var tight = [];
    for (var ti = 1; ti < list.length; ti++) { var A = list[ti - 1], B = list[ti]; if (A.k !== 'buf' && A.k !== 'free' && B.k !== 'buf' && B.k !== 'free' && B.s - A.e < 15 && (A.k === 'travel' || B.k === 'travel' || B.fix)) tight.push(A.t.split(/[:(]/)[0].split(' / ')[0].trim() + ' \u2192 ' + B.t.split(/[:(]/)[0].split(' / ')[0].trim()); }
    var tl = tight.length ? '<p class="pl-tight"><b>' + tight.length + ' tight link' + (tight.length > 1 ? 's' : '') + '</b> ' + esc(tight.slice(0, 2).join(' \u00b7 ')) + '</p>' : '<p class="pl-tight ok"><b>No tight links</b> every move has a buffer</p>';
    host.innerHTML = (sum ? sum.replace(/<\/div>$/, tl + '</div>') : tl) + lt + (sh.warn ? '<p class="pl-warn">' + esc(sh.warn) + '</p>' : '') + '<div class="pl-g" style="height:' + (y + 8).toFixed(0) + 'px"><div class="pl-rail">' + marks + '</div>' + html + nl + '</div>';
  }
  function dayOf(date) { return P.days.filter(function (d) { return d.date === date; })[0]; }
  document.addEventListener('click', function (e) {
    var b = e.target.closest('.pl-b'), l = e.target.closest('[data-late]');
    if (b) {
      var sec = b.closest('[data-date]'), day = dayOf(sec.dataset.date);
      var blk = shifted(day).list.filter(function (x) { return x.id === b.dataset.b; })[0];
      if (blk) open(day, blk);
    } else if (l) {
      var s2 = l.closest('[data-date]'), d2 = s2.dataset.date, cur = late(d2), n = +l.dataset.late;
      var nowm = nowFor(d2);
      S.set('nt-lt-' + key(d2), n ? (cur.by + n) + '@' + (cur.by ? cur.from : nowm != null ? nowm : 0) : '', n ? 'late' : 'reset');
      K.toast(n ? 'Plan pushed back ' + (cur.by + n) + ' min, buffers used first' : 'Back on the original times');
      paint();
    }
  });

  function stats(day) {
    var mix = {}, tot = 0, n = 0;
    day.b.forEach(function (b) { var k = b.k === 'free' ? 'buf' : b.k; if (k === 'sleep') return; mix[k] = (mix[k] || 0) + (b.e - b.s); tot += b.e - b.s; if (k !== 'buf') n++; });
    return { mix: mix, tot: tot, n: n, opts: day.b.filter(function (b) { return b.o; }).length };
  }
  var ORD = ['travel', 'food', 'drink', 'chill', 'act', 'buf'];
  (function strip() {
    var nav = $('.daynav');
    if (!nav) return;
    var td = K.bkk().date, max = 1;
    var st = P.days.map(function (d) { var x = stats(d); if (x.tot > max) max = x.tot; return x; });
    var lightest = P.days[st.reduce(function (m, x, i) { return x.tot < st[m].tot ? i : m; }, 0)];
    var el = document.createElement('div');
    el.className = 'pl-trip';
    el.innerHTML = '<div class="pl-cols">' + P.days.map(function (d, i) {
      var x = st[i];
      return '<button type="button" data-jump="' + i + '" class="' + (d.date === td ? 'on' : d.date < td ? 'past' : '') + '" aria-label="' + esc(d.label) + '"><span class="pl-col" style="height:' + Math.round(x.tot / max * 100) + '%">' + ORD.filter(function (k) { return x.mix[k]; }).map(function (k) { return '<i class="k-' + k + '" style="flex:' + x.mix[k] + '"></i>'; }).join('') + '</span><small>' + esc(d.label.split(' ')[1]) + '</small></button>';
    }).join('') + '</div><p>' + P.days.length + ' days \u00b7 lightest ' + esc(lightest.label) + '</p>';
    nav.parentNode.insertBefore(el, nav);
    el.addEventListener('click', function (e) { var b = e.target.closest('[data-jump]'); if (b) { var a = $$('a', nav)[+b.dataset.jump]; if (a) a.click(); } });
  })();
  var STOPS = TD.site === 'her' ? [['Heathrow', '4', 0, ''], ['BKK', '5', 9540, 'flight ~11 h 30', 1], ['Chinatown', '5', 30, '45 min car'], ['Kanchanaburi', '6', 130, '2 h 30 bus'], ['Erawan', '7\u20138', 57, '1 h 15 ride'], ['Lat Krabang', '9\u201310', 220, '3 h 30 bus + car'], ['BKK', '11', 12, '15 min'], ['Heathrow', '11', 9540, 'flight ~13 h', 1]]
    : [['Chennai', '4', 0, ''], ['BKK', '4', 2230, 'TG360 3 h 25', 1], ['Ratchada', '4', 30, '40 min car'], ['Chinatown', '5', 9, '25 min'], ['Kanchanaburi', '6', 130, '2 h 30 bus'], ['Erawan', '7\u20138', 57, '1 h 15 ride'], ['Lat Krabang', '9\u201310', 220, '3 h 30'], ['Ramkhamhaeng', '11\u201316', 25, 'ARL'], ['BKK', '16', 20, 'ARL 30 min'], ['Chennai', '16', 2230, 'TG359 3 h 35', 1]];
  function stopIdx(date) { var d = +date.slice(8), r = -1; STOPS.forEach(function (x, i) { if (d >= +x[1].split(/\D/)[0] && !(i >= STOPS.length - 2 && d < (TD.site === 'her' ? 12 : 17) && i === STOPS.length - 1)) r = i; }); return r; }
  function extras() {
    var host = $('#trip-x');
    if (!host) return;
    var n = K.bkk(), si = n.date < P.days[0].date ? -1 : stopIdx(n.date);
    var km = STOPS.reduce(function (a, x) { return a + (x[4] ? 0 : x[2]); }, 0), fl = STOPS.reduce(function (a, x) { return a + (x[4] ? x[2] : 0); }, 0), done = 0;
    STOPS.forEach(function (x, i) { if (i <= si && !x[4]) done += x[2]; });
    var route = '<ol class="pl-rt">' + STOPS.map(function (x, i) {
      return (i ? '<li class="pl-lg' + (x[4] ? ' fly' : '') + (i <= si ? ' on' : '') + '"><span>' + (x[4] ? 'Flight' : 'Ground') + ' · ' + x[2].toLocaleString('en-GB') + ' km · ' + esc(x[3]) + '</span></li>' : '') + '<li class="pl-sp' + (i < si ? ' past' : i === si ? ' here' : '') + '"><b>' + esc(x[0]) + '</b><small>' + x[1] + ' Dec</small></li>';
    }).join('') + '</ol><p class="pl-rtf">' + (si < 0 ? km + ' km on the ground' : done + ' of ' + km + ' km on the ground done') + (fl ? ' · ' + fl.toLocaleString('en-GB') + ' km flown' : '') + '</p>';
    var all = P.days.map(stats), tot = 0, buf = 0, nn = 0, op = 0, meals = 0;
    all.forEach(function (x, i) { tot += x.tot; buf += x.mix.buf || 0; nn += x.n; op += x.opts; meals += P.days[i].b.filter(function (b) { return b.k === 'food'; }).length; });
    var di = P.days.findIndex(function (d) { return d.date === n.date; });
    var phase = di >= 0 ? 'Day ' + (di + 1) + ' of ' + P.days.length : n.date < P.days[0].date ? Math.ceil((Date.parse(P.days[0].date) - Date.parse(n.date)) / 864e5) + ' days to go' : 'Trip complete';
    var fig = [[nn, 'planned stops'], [Math.round(tot / 60 / P.days.length * 10) / 10 + ' h', 'active per day'], [Math.round(buf / Math.max(1, tot) * 100) + '%', 'slack built in'], [km + ' km', 'on the ground'], [meals, 'meals planned'], [op, 'blocks with options']];
    var q = P.quotes && P.quotes.length ? P.quotes[(+n.date.slice(8) + +n.date.slice(5, 7)) % P.quotes.length] : null;
    host.innerHTML = (q ? '<figure class="pl-qt"><blockquote>' + esc(q[0]) + '</blockquote><figcaption>' + esc(q[1]) + '</figcaption></figure>' : '') + '<section class="pl-num"><header><small>Trip in numbers</small><b>' + phase + '</b></header><div class="pl-fig">' + fig.map(function (f) { return '<div><b>' + f[0] + '</b><small>' + f[1] + '</small></div>'; }).join('') + '</div>' + '<h4 class="pl-rth">Route</h4>' + route + '<p class="pl-dry">A trip with room to breathe.</p></section>';
  }
  var mode = K.ls('td26.plmode') || 'gantt';
  function paint() {
    $$('section.day[data-date]').forEach(function (sec) {
      var day = dayOf(sec.dataset.date);
      if (!day) return;
      var body = $('.body', sec), g = $('.pl-host', sec);
      if (!g) {
        var bar = document.createElement('div');
        bar.className = 'pl-mode';
        bar.innerHTML = '<button type="button" data-mode="gantt">Timeline</button><button type="button" data-mode="list">List</button>';
        g = document.createElement('div');
        g.className = 'pl-host';
        body.parentNode.insertBefore(bar, body);
        body.parentNode.insertBefore(g, body);
      }
      gantt(day, g);
      g.hidden = mode !== 'gantt';
      body.hidden = mode === 'gantt';
      $$('[data-mode]', sec).forEach(function (x) { x.setAttribute('aria-pressed', x.dataset.mode === mode ? 'true' : 'false'); });
    });
    today();
    extras();
  }
  document.addEventListener('click', function (e) {
    var m = e.target.closest('[data-mode]');
    if (!m) return;
    mode = m.dataset.mode;
    K.ls('td26.plmode', mode);
    paint();
  });

  function today() {
    var cv = $$('[data-cov]'), td = K.bkk().date, hit = cv.filter(function (f) { return f.dataset.cov === td; })[0] || (td < P.days[0].date ? cv[0] : null);
    cv.forEach(function (f) { f.hidden = f !== hit; });
    var host = $('#nnt');
    if (!host) return;
    var n = K.bkk(), day = dayOf(n.date);
    if (!day) {
      var first = P.days[0];
      var dd = Math.ceil((Date.parse(first.date) - Date.parse(n.date)) / 864e5);
      host.innerHTML = n.date < first.date ? '<div class="pl-pass"><div><small>' + (TD.site === 'her' ? 'Heathrow to Bangkok' : 'TG360 · MAA 16:35 to BKK 21:30') + '</small><b>' + dd + (dd === 1 ? ' day' : ' days') + '</b></div><div class="pl-stat">' + esc(first.label) + '</div><p>First: ' + esc(first.b[0].t) + ', ' + first.label + ' at ' + hm(first.b[0].s) + '. The checklist below is what is left.</p></div>' : '';
      return;
    }
    var list = shifted(day).list.filter(function (b) { return b.k !== 'buf' && b.k !== 'free'; });
    var cur = list.filter(function (b) { return b.s <= n.mins && n.mins < b.e; })[0];
    var up = list.filter(function (b) { return b.s > n.mins; }).slice(0, cur ? 2 : 3);
    var cards = (cur ? [['Now', cur]] : []).concat(up.map(function (b, i) { return [i === 0 ? 'Next' : 'Then', b]; }));
    var shf = late(day.date).by;
    var fx = list.filter(function (b) { return b.fix && b.s > n.mins; })[0];
    var prog = Math.max(0, Math.min(100, Math.round((n.mins - list[0].s) / Math.max(1, list[list.length - 1].e - list[0].s) * 100)));
    var pass = '<div class="pl-pass"><div><small>' + esc(day.label) + '</small><b>' + hm(n.mins) + '</b></div><div class="pl-stat ' + (shf ? 'late' : 'ok') + '">' + (shf ? '+' + shf + ' min' : 'On plan') + '</div>' + (fx ? '<p>Next fixed: <b>' + esc(fx.t.split(/[:(]/)[0].slice(0, 40)) + '</b> ' + hm(fx.s) + '</p>' : '') + '<span class="pl-prog"><i style="width:' + prog + '%"></i></span></div>';
    if (!cards.length) { host.innerHTML = '<div class="pl-nn"><div class="pl-c k-sleep"><small>Done for today</small><b>Rest well</b><span>Tomorrow starts on the Days tab.</span></div></div>'; return; }
    host.innerHTML = pass + '<div class="pl-nn' + (TD.site === 'trip' ? ' pl-row' : '') + '">' + cards.map(function (c) {
      var b = c[1], gap = b.s - n.mins, hint = '';
      if (c[0] !== 'Now') hint = gap < 60 ? 'in ' + gap + ' min' : 'at ' + hm(b.s);
      if (c[0] !== 'Now' && b.k === 'travel') hint = 'Leave by ' + hm(b.s - (b.fix ? 15 : 5));
      if (c[0] === 'Now') hint = 'until ' + hm(b.e);
      return '<button type="button" class="pl-c k-' + b.k + '" data-nn="' + b.id + '"><small>' + c[0] + ' · ' + hint + '</small><b>' + ICO[b.k] + esc(pickOf(b) || b.t) + '</b>' + (b.o ? '<span>' + (b.o.length + 1) + ' options</span>' : c[0] !== 'Then' && b.tp ? '<span>' + esc(b.tp) + '</span>' : '') + (c[0] === 'Now' && b.p && PICS[b.p] ? '<img class="pl-im" src="' + PICS[b.p] + '" alt="">' : '') + '</button>';
    }).join('') + '</div>';
  }
  document.addEventListener('click', function (e) {
    var c = e.target.closest('[data-nn]');
    if (!c) return;
    var day = dayOf(K.bkk().date), b = day && shifted(day).list.filter(function (x) { return x.id === c.dataset.nn; })[0];
    if (b) open(day, b);
  });
  document.addEventListener('td-change', function (e) { if (/^nt-(op|lt)-/.test(e.detail && e.detail.id || '')) paint(); });
  paint();
  setInterval(paint, 60000);
  window.TDplanFun = function () {
    var day = dayOf(K.bkk().date) || P.days[0], n = K.bkk();
    var b = shifted(day).list.filter(function (x) { return /^(food|drink|chill|act)$/.test(x.k) && (n.date < day.date || x.s > n.mins); })[0];
    return b ? { day: day, b: b, label: hm(b.s), pick: pickOf(b) } : null;
  };
  window.TDplanOpen = function (want) {
    var day = dayOf(K.bkk().date) || P.days[0], n = K.bkk();
    var b = shifted(day).list.filter(function (x) { return want.indexOf(x.k) >= 0 && x.o && (n.date < day.date || x.e > n.mins); })[0];
    if (b) open(day, b); else K.toast('Nothing like that left today. Pick anything on the Eat tab.');
  };
  window.TDconfetti = function () {
    if (calm) return;
    var c = document.createElement('div');
    c.className = 'pl-conf';
    for (var i = 0; i < 40; i++) c.innerHTML += '<i style="left:' + (Math.random() * 100).toFixed(1) + '%;animation-delay:' + (Math.random() * .4).toFixed(2) + 's;background:hsl(' + Math.floor(Math.random() * 360) + ' 85% 60%)"></i>';
    document.body.appendChild(c);
    setTimeout(function () { c.remove(); }, 2600);
  };
  (function fun() {
    var host = $('#fun');
    if (!host || TD.site !== 'her') return;
    function draw() {
      var n = K.bkk(), h = Math.floor(n.mins / 60), i = +n.date.slice(8);
      var hi = h < 5 ? 'Still up' : h < 12 ? 'Good morning' : h < 17 ? 'Good afternoon' : 'Good evening';
      var w = P.words && P.words.length ? P.words[i % P.words.length] : null;
      var f = window.TDplanFun && window.TDplanFun(), cd = '';
      if (f) {
        var mins = f.day.date === n.date ? f.b.s - n.mins : null;
        cd = '<div class="fn-cd"><small>Next up</small><b>' + esc(f.pick || f.b.t) + '</b><span>' + (mins != null ? (mins < 60 ? 'in ' + mins + ' min' : 'in ' + Math.floor(mins / 60) + ' h ' + (mins % 60) + ' min') : f.day.label + ' at ' + f.label) + '</span></div>';
      }
      host.innerHTML = '<div class="fn"><div class="fn-hi"><b>' + hi + '</b><span>' + (n.date < '2026-12-05' ? 'See you on Saturday' : 'Take it slow') + '</span></div>' + cd +
        (w ? '<button type="button" class="fn-w" data-show="' + esc(w.thai) + '" data-e="' + esc(w.en) + '"><small>Thai word of the day</small><b>' + esc(w.en) + '</b><span>' + esc(w.pron) + ' \u00b7 ' + esc(w.thai) + '</span></button>' : '') +
        '<div class="fn-m"><small>Find nearby</small><div><button type="button" data-mood="food">Food</button><button type="button" data-mood="drink">Drink</button><button type="button" data-mood="chill">Rest</button></div><nav class="fn-nb"><a href="https://www.google.com/maps/search/7-Eleven/" target="_blank" rel="noopener">7-Eleven</a><a href="https://www.google.com/maps/search/ATM/" target="_blank" rel="noopener">ATM</a><a href="https://www.google.com/maps/search/pharmacy/" target="_blank" rel="noopener">Pharmacy</a><a href="https://www.google.com/maps/search/public+toilet/" target="_blank" rel="noopener">Toilet</a><a href="https://www.google.com/maps/search/coffee/" target="_blank" rel="noopener">Coffee</a></nav></div></div>';
    }
    host.addEventListener('click', function (e) {
      var m = e.target.closest('[data-mood]');
      if (m && window.TDplanOpen) window.TDplanOpen(m.dataset.mood.split(','));
    });
    draw();
    setInterval(draw, 60000);
  })();
})();
