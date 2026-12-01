(function () {
  var S = window.TDS, K = window.TDK, TD = window.TD;
  if (!S || !K) return;
  var $ = K.$, $$ = K.$$, esc = K.esc, F = TD.food;
  function parse(v, d) { try { var o = JSON.parse(v); return o && typeof o === 'object' ? o : d; } catch (e) { return d; } }
  function mins(t) { return +t.slice(0, 2) * 60 + +t.slice(3); }
  function pad(n) { return ('0' + n).slice(-2); }
  function safe(o) { return o ? { p: Array.isArray(o.p) ? o.p : [], a: Array.isArray(o.a) ? o.a : [] } : null; }
  K.prefs = function () { return safe(parse(S.get('jr-food'), {})); };
  function herRows() { var c = K.J('td26.her.cache', null), o = {}; if (c && c.rows) c.rows.forEach(function (r) { o[r.id] = r.note; }); return o; }
  K.hers = function () { return TD.site === 'trip' ? safe(parse(herRows()['jr-food'], null)) : K.prefs(); };

  var MEALS = [['b', 'Breakfast', 360, 645], ['l', 'Lunch', 690, 870], ['s', 'Snack', 870, 1035], ['d', 'Dinner', 1050, 1290], ['n', 'Late bite', 1290, 1440]];
  K.meal = function (m) {
    for (var i = 0; i < MEALS.length; i++) if (m < MEALS[i][3]) return { k: MEALS[i][0], n: MEALS[i][1], at: MEALS[i][2], now: m >= MEALS[i][2] };
    return null;
  };
  var MEAT = /pork|chicken|beef|fish\b|shrimp|shell/, HIDDEN = /fishsauce|shrimppaste|oyster/;
  K.clash = function (d, p) {
    var out = [], h = ' ' + d.has + ' ', has = function (x) { return h.indexOf(' ' + x + ' ') >= 0; }, on = function (x) { return p.p.indexOf(x) >= 0; };
    if ((on('veg') || on('vegan')) && MEAT.test(d.has)) out.push('meat or fish');
    else if ((on('veg') || on('vegan')) && HIDDEN.test(d.has)) out.push('fish or oyster sauce');
    if (on('vegan') && (has('egg') || has('milk'))) out.push('egg or milk');
    if ((on('nopork') || on('halal')) && has('pork')) out.push('pork');
    if (on('halal') && has('chicken')) out.push('chicken, ask if halal');
    if (on('nobeef') && has('beef')) out.push('beef');
    if (on('nosea') && /shrimp|shell|fish\b|oyster/.test(d.has)) out.push('seafood');
    if (on('nofish') && has('fishsauce')) out.push('fish sauce');
    if (on('nopaste') && has('shrimppaste')) out.push('shrimp paste');
    if ((on('noegg') || p.a.indexOf('egg') >= 0) && has('egg')) out.push('egg');
    if ((on('nonut') || p.a.indexOf('nut') >= 0) && has('nut')) out.push('peanuts');
    if ((on('nomilk') || p.a.indexOf('milk') >= 0) && has('milk')) out.push('milk');
    if (p.a.indexOf('shrimp') >= 0 && (has('shrimp') || has('shrimppaste'))) out.push('shrimp');
    if (p.a.indexOf('shell') >= 0 && (has('shell') || has('oyster'))) out.push('shellfish');
    if (p.a.indexOf('fish') >= 0 && (has('fish') || has('fishsauce'))) out.push('fish');
    if (on('mild') && d.s >= 2) out.push('very spicy, ask for mild');
    return out.filter(function (x, i, a) { return a.indexOf(x) === i; });
  };
  K.pickFood = function (k, p, feel) {
    var want = { hungry: /quick|protein|filling/, hot: /light|cold/, tired: /quick|warm/, unwell: /light/, happy: /./ }[feel] || /./;
    return F.dishes.filter(function (d) { return d.m.indexOf(k) >= 0 && !K.clash(d, p).length && !(feel === 'unwell' && (d.s > 0 || /raw|sweet/.test(d.k))); }).sort(function (a, b) { return (want.test(b.k) ? 1 : 0) - (want.test(a.k) ? 1 : 0); });
  };
  K.orderCard = function (p, who) {
    var i = who === 'her' ? 'ดิฉัน' : 'ผม', end = who === 'her' ? 'ค่ะ' : 'ครับ', th = [], en = [];
    if (p.a.length) {
      var A = F.allergy.filter(function (x) { return p.a.indexOf(x[0]) >= 0; });
      th.push(i + 'แพ้' + A.map(function (x) { return x[2]; }).join(' แพ้') + ' กินแล้วอันตราย กรุณาช่วยตรวจสอบ' + end);
      en.push('I am allergic to ' + A.map(function (x) { return x[1].toLowerCase(); }).join(', ') + '. It is dangerous for me. Please check.');
    }
    var D = F.diet.concat(F.taste.map(function (t) { return [t[0], t[1], t[2], t[1].toLowerCase()]; })).filter(function (x) { return p.p.indexOf(x[0]) >= 0; });
    if (D.length) {
      th.push(D.map(function (x) { return x[2]; }).join(' ') + end);
      var say = D.map(function (x) { return x[3]; }).join(', ') + ', please.';
      en.push(say.charAt(0).toUpperCase() + say.slice(1));
    }
    return th.length ? { th: th.join('\n'), en: en.join(' ') } : null;
  };
  function nextMealRow(d, m) {
    var rx = /breakfast|lunch|dinner|street food|food walk|night market|\beat\b/i;
    var L = d.rows.map(function (r) { var t = /(\d{1,2}):(\d{2})/.exec(r.time); return { r: r, m: t ? +t[1] * 60 + +t[2] : null }; }).filter(function (x) { return x.m != null && rx.test(x.r.what.replace(/<[^>]+>/g, '')); });
    return L.filter(function (x) { return x.m >= m - 45; }).sort(function (a, b) { return a.m - b.m; })[0] || null;
  }
  function span(n) { return n < 60 ? n + ' min' : Math.floor(n / 60) + ' h' + (n % 60 ? ' ' + n % 60 : ''); }
  K.mealCard = function (d, now) {
    if (!F) return '';
    var M = K.meal(now.mins), row = nextMealRow(d, now.mins), p = TD.site === 'trip' && now.date >= '2026-12-05' && now.date < '2026-12-11' ? K.hers() || K.prefs() : K.prefs();
    if (!M) return '';
    var feel = TD.site === 'her' ? feelNow() : herFeel(), list = K.pickFood(M.k, p, feel && feel.k).slice(0, 3), bk = now.date, w = K.water(bk);
    var h = '<section class="meal"><div class="mh"><span class="soft"><svg viewBox="0 0 24 24">' + K.icons.food + '</svg></span><div><h2>' + (M.now ? M.n + ' time' : M.n + ' in ' + span(M.at - now.mins)) + '</h2>';
    var gap = row ? row.m - now.mins : 0, same = row && (gap < 100 || K.meal(row.m) && K.meal(row.m).k === M.k);
    h += '<p>' + (same ? row.r.what + (gap > 5 ? ', in ' + span(gap) : gap < -5 ? '' : ', now') : row ? 'Next planned: ' + row.r.what + ' at ' + esc(row.r.time.replace('~', '')) : 'Nothing planned. Choose what you like.') + '</p>';
    h += '</div></div><div class="ml">' + list.map(function (x) { return '<button data-show="' + esc(x.th) + '" data-e="' + esc(x.n) + '"><b>' + esc(x.n) + '</b><span>' + esc(x.w || x.d) + '</span></button>'; }).join('') + '</div>';
    if (row && gap > 150 && !/^[ldb]$/.test(M.k)) h += '<p class="tipf">Long gap: have a small snack and water around ' + pad(Math.floor((now.mins + 60) / 60) % 24) + ':' + pad((now.mins + 60) % 60) + '.</p>';
    h += '<div class="mf"><button class="wa" data-water="' + bk + '" aria-label="Add a glass of water"><svg viewBox="0 0 24 24">' + K.icons.water + '</svg><b>' + w + '</b> water</button><a href="' + TD.root + (TD.site === 'her' ? 'eat/' : 'food/') + '">Food guide</a></div></section>';
    return h;
  };
  K.water = function (d) { return +(K.J('td26.water', {})[d] || 0); };
  K.ribbon = function (d, m) {
    var a = 300, z = 1440, x = function (t) { return Math.max(0, Math.min(100, (t - a) / (z - a) * 100)); };
    var dots = d.rows.map(function (r) { var t = /(\d{1,2}):(\d{2})/.exec(r.time); return t ? +t[1] * 60 + +t[2] : null; }).filter(function (t) { return t != null && t >= a; });
    return '<div class="rib" role="img" aria-label="Your day from 05:00 to midnight, now ' + pad(Math.floor(m / 60)) + ':' + pad(m % 60) + '"><div class="rb"><i class="sun" style="left:' + x(395) + '%;width:' + (x(1072) - x(395)) + '%"></i>' + dots.map(function (t) { return '<i class="dt' + (t < m ? ' p' : '') + '" style="left:' + x(t) + '%"></i>'; }).join('') + (m >= a ? '<b style="left:' + x(m) + '%"></b>' : '') + '</div><div class="rt"><span>06</span><span>12</span><span>18</span><span>24</span></div></div>';
  };
  function feelNow() { var o = parse(S.get('jr-feel'), null); return o && Date.now() - o.t < 10800000 ? o : null; }
  function herFeel() { var o = parse(herRows()['jr-feel'], null); return o && Date.now() - o.t < 10800000 ? o : null; }
  function ago(t) { var n = Math.max(0, Math.round((Date.now() - t) / 60000)); return n < 2 ? 'just now' : n < 60 ? n + ' min ago' : Math.floor(n / 60) + ' h ago'; }
  var FEEL = [['happy', 'Happy'], ['hungry', 'Hungry'], ['hot', 'Hot'], ['tired', 'Tired'], ['unwell', 'Unwell'], ['space', 'Quiet time']];
  var SELF = { hungry: 'I have been told. The food ideas below fit your diet.', hot: 'Shade and small sips. Cold drinks are safest sealed.', tired: 'It is fine to skip things. I know.', unwell: 'Small sips of ORS, plain rice soup, rest. Fever, blood or bad pain: 1669.', space: 'I will give you an hour.', happy: 'Good. Add one line to your Journal later.' };
  K.checkin = function (now) {
    if (TD.site !== 'her') return '';
    var f = feelNow(), w = S.get('jr-wish') || '', q = F.ask[Math.max(0, Math.min(6, +now.date.slice(8) - 5))];
    var h = '<section class="ci"><h2>How are you?</h2><div class="fs">' + FEEL.map(function (x) { return '<button data-feel="' + x[0] + '" aria-pressed="' + (f && f.k === x[0] ? 'true' : 'false') + '">' + x[1] + '</button>'; }).join('') + '</div>' + (f ? '<p class="note">' + SELF[f.k] + '</p>' : '<p class="note">One tap. I see it the next time my app syncs.</p>') + '<form class="sp" id="wishf"><input class="in" id="wish" maxlength="120" value="' + esc(w) + '" placeholder="I would love…" aria-label="A wish for today"><button class="btn">' + (w ? 'Update' : 'Wish') + '</button></form></section>';
    if (now.date >= '2026-12-05' && now.date < '2026-12-11' && now.mins >= 1080) h += '<section class="ask"><span>Tonight\'s question</span><p>' + esc(q) + '</p></section>';
    return h;
  };
  K.careNow = function () { return ''; };
  /*TRIP*/
  K.careNow = function (now) {
    var C = TD.care;
    if (TD.site !== 'trip' || !C) return '';
    var inTrip = now.date >= '2026-12-05' && now.date <= '2026-12-11', R = herRows(), f = herFeel(), wish = R['jr-wish'], h = '', key = function (t) { return 'dn-care-' + t.toLowerCase().replace(/[^a-z0-9]+/g, '-').slice(0, 44); };
    var todo = now.date <= '2026-12-10' ? C.ready.filter(function (r) { return r.by >= now.date && !S.get(key(r.t)); }) : [];
    if (!inTrip) {
      if (!todo.length) return '';
      return '<section class="cn"><h2>Get ready for her</h2>' + todo.map(function (r) { return '<div class="tdi"><button class="nk" data-fin="' + key(r.t) + '" aria-label="Mark done"><span class="bx"></span></button><div><b>' + esc(r.t) + '</b><span>by ' + (+r.by.slice(8)) + ' Dec</span></div>' + (r.l ? '<a class="btn sm" href="' + TD.root + r.l + '">Open</a>' : '') + '</div>'; }).join('') + '</section>';
    }
    if (now.date === '2026-12-11' && now.mins > 420) return '';
    var acts = C.acts.filter(function (a) { return a.d === now.date && !S.get(key(a.t)); }), cur = acts.filter(function (a) { return mins(a.from) <= now.mins && now.mins < mins(a.to); }), next = acts.filter(function (a) { return mins(a.from) > now.mins; })[0];
    h = '<section class="cn"><h2>For her, now</h2>';
    if (f && C.feel[f.k]) h += '<div class="hf f-' + f.k + '"><b>She feels ' + (f.k === 'space' ? 'like quiet time' : f.k) + '</b><i>' + ago(f.t) + '</i><p>' + esc(C.feel[f.k][0]) + '. ' + esc(C.feel[f.k][1]) + '</p></div>';
    if (wish) h += '<div class="wi"><span>She would love</span><p>' + esc(wish) + '</p></div>';
    cur.forEach(function (a) { h += '<div class="tdi"><button class="nk" data-fin="' + key(a.t) + '" aria-label="Mark done"><span class="bx"></span></button><div><b>' + esc(a.t) + '</b><span>' + esc(a.n) + '</span></div></div>'; });
    if (next) h += '<div class="fn"><b class="n">' + next.from + '</b><div>' + esc(next.t) + '</div></div>';
    if (!cur.length && !next && !f && !wish) h += '<p class="note">Nothing planned. Be present.</p>';
    var p = K.hers(), o = p && K.orderCard(p, 'him'), hb = C.habits[(+now.date.slice(8) + Math.floor(now.mins / 240)) % C.habits.length];
    h += '<p class="tipf">' + esc(hb) + '</p>';
    if (now.mins >= 1080) h += '<div class="wi"><span>Ask her tonight</span><p>' + esc(F.ask[Math.max(0, Math.min(6, +now.date.slice(8) - 5))]) + '</p></div>';
    h += '<div class="acts">' + (o ? '<button class="btn sm fill" data-show="' + esc(cardFor(p).th) + '" data-e="' + esc(cardFor(p).en) + '">Her order card</button>' : '') + '<a class="btn sm" href="' + TD.root + 'letters/">Write a letter</a></div></section>';
    return h;
  };
  /*END*/
  function cardFor(p) {
    var c = K.orderCard(p, 'him');
    /*TRIP*/
    c.th = c.th.replace(/ผมแพ้/g, 'แฟนของผมแพ้');
    c.en = c.en.replace(/^I am allergic/, 'My girlfriend is allergic').replace('for me', 'for her');
    /*END*/
    return c;
  }
  document.addEventListener('click', function (ev) {
    var t = ev.target.closest && ev.target.closest('[data-feel],[data-water]');
    if (!t) return;
    if (t.dataset.feel) {
      var f = feelNow();
      S.set('jr-feel', f && f.k === t.dataset.feel ? '' : JSON.stringify({ k: t.dataset.feel, t: Date.now() }));
    } else {
      var w = K.J('td26.water', {});
      w[t.dataset.water] = (+w[t.dataset.water] || 0) + 1;
      K.ls('td26.water', JSON.stringify(w));
      $('b', t).textContent = w[t.dataset.water];
      t.classList.remove('dr');
      void t.offsetWidth;
      t.classList.add('dr');
    }
  });
  document.addEventListener('submit', function (ev) {
    if (ev.target.id !== 'wishf') return;
    ev.preventDefault();
    S.set('jr-wish', $('#wish').value.trim().slice(0, 120));
    K.toast(S.get('jr-wish') ? 'Wish sent' : 'Wish cleared');
  });

  function guide() {
    var root = $('#food');
    if (!root || !F) return;
    var slot = (K.meal(K.bkk().mins) || { k: 'b' }).k, mine = true;
    function P() { return mine ? K.prefs() : K.hers() || { p: [], a: [], l: '' }; }
    function set(list, id) {
      var p = K.prefs(), a = p[list], i = a.indexOf(id);
      if (i >= 0) a.splice(i, 1); else a.push(id);
      S.set('jr-food', JSON.stringify(p));
    }
    function draw() {
      var p = P(), n = K.prefs();
      $$('[data-pref]', root).forEach(function (b) { b.setAttribute('aria-pressed', n[b.dataset.list].indexOf(b.dataset.pref) >= 0 ? 'true' : 'false'); });
      $$('[data-slot]', root).forEach(function (b) { b.setAttribute('aria-pressed', b.dataset.slot === slot ? 'true' : 'false'); });
      $$('[data-who]', root).forEach(function (b) { b.setAttribute('aria-pressed', (b.dataset.who === 'me') === mine ? 'true' : 'false'); });
      var o = K.orderCard(p, TD.site === 'her' ? 'her' : 'him'), who = !mine && o ? cardFor(p) : o;
      $('#f-card').innerHTML = who ? '<button class="oc" data-show="' + esc(who.th) + '" data-e="' + esc(who.en) + '"><span class="th">' + esc(who.th) + '</span><i>' + esc(who.en) + '</i><b>Tap to show the kitchen</b></button>' : '<p class="note">' + (mine ? 'Set what you eat and avoid to make a Thai order card.' : 'She has not set her diet yet, or it has not synced.') + '</p>';
      var all = F.dishes.filter(function (d) { return d.m.indexOf(slot) >= 0; }), ok = all.filter(function (d) { return !K.clash(d, p).length; }), no = all.filter(function (d) { return K.clash(d, p).length; });
      var row = function (d, c) { return '<button class="fd' + (c ? ' no' : '') + '" data-show="' + esc(d.th) + '" data-e="' + esc(d.n) + '"><b>' + esc(d.n) + '</b><span>' + esc(c ? 'Usually has ' + c.join(', ') : d.d) + '</span><em>' + (d.w && !c ? esc(d.w) : '') + (d.s ? ' <i>' + (d.s === 1 ? 'mild heat' : d.s === 2 ? 'spicy' : 'very spicy') + '</i>' : '') + '</em></button>'; };
      $('#f-list').innerHTML = (ok.length ? ok.map(function (d) { return row(d, null); }).join('') : '<p class="note">Nothing fits here. Try another meal.</p>') + (no.length ? '<details class="fold"><summary>Ask first <small>· ' + no.length + '</small></summary><div class="in">' + no.map(function (d) { return row(d, K.clash(d, p)); }).join('') + '</div></details>' : '');
      $('#f-warn').hidden = !p.a.length;
    }
    root.addEventListener('click', function (ev) {
      var b = ev.target.closest('button');
      if (!b) return;
      if (b.dataset.pref) set(b.dataset.list, b.dataset.pref);
      else if (b.dataset.slot) { slot = b.dataset.slot; draw(); }
      else if (b.dataset.who) { mine = b.dataset.who === 'me'; draw(); }
    });
    document.addEventListener('td-change', draw);
    document.addEventListener('td-her', draw);
    draw();
  }
  guide();
})();
