(function () {
  var S = window.TDS, K = window.TDK, TD = window.TD;
  if (!S || !K) return;
  var $ = K.$, $$ = K.$$, esc = K.esc;
  var host = $('#spend') || $('#notes');
  if (!host) return;
  var HOME = TD.home;
  var CATS = [['food', 'Food'], ['move', 'Transport'], ['shop', 'Shopping'], ['do', 'Activities'], ['stay', 'Stay'], ['other', 'Other']];
  var catName = function (k) { var c = CATS.filter(function (x) { return x[0] === k; })[0]; return c ? c[1] : 'Other'; };
  function ic(k) { return '<span class="soft"><svg viewBox="0 0 24 24">' + (K.icons[k] || K.icons.other) + '</svg></span>'; }
  function baht(n) { return '฿' + Math.round(n).toLocaleString('en-GB'); }
  function home(n) { return HOME.sym + (n / HOME.per).toLocaleString('en-GB', { maximumFractionDigits: n / HOME.per < 20 ? 2 : 0 }); }
  function dayName(d) { return new Intl.DateTimeFormat('en-GB', { timeZone: 'UTC', weekday: 'short', day: 'numeric', month: 'short' }).format(new Date(d + 'T12:00:00Z')); }
  function parse(v) { try { var o = JSON.parse(v); return o && typeof o === 'object' ? o : null; } catch (e) { return null; } }
  function all(rx) {
    return Object.keys(S.st).filter(function (id) { return rx.test(id) && S.st[id].v; }).map(function (id) { var o = parse(S.st[id].v); if (o) o.id = id; return o; }).filter(Boolean);
  }
  function save(id, o) { var c = Object.assign({}, o); delete c.id; S.set(id, JSON.stringify(c)); }
  var undoT;
  function removed(id, old, what) {
    var b = $('#undo');
    S.set(id, '');
    b.innerHTML = what + ' deleted <button class="btn sm">Undo</button>';
    b.hidden = false;
    $('button', b).onclick = function () { S.set(id, old); b.hidden = true; };
    clearTimeout(undoT);
    undoT = setTimeout(function () { b.hidden = true; }, 8000);
  }

  function spend() {
    var editing = null, cat = 'food', cur = '฿', shared = false, theirs = [];
    var amt = $('#x-amt'), note = $('#x-note'), date = $('#x-date'), saveB = $('#x-save'), err = $('#x-err');
    var rates = { '฿': 1 };
    rates[HOME.sym] = HOME.per;
    function today() { return K.bkk().date; }
    function ui() {
      $$('[data-cat]').forEach(function (b) { b.setAttribute('aria-pressed', b.dataset.cat === cat ? 'true' : 'false'); });
      $$('[data-cur]').forEach(function (b) { b.setAttribute('aria-pressed', b.dataset.cur === cur ? 'true' : 'false'); });
      $('#x-shared').setAttribute('aria-pressed', shared ? 'true' : 'false');
      var v = value();
      $('#x-conv').textContent = v ? (cur === '฿' ? 'about ' + home(v) : 'about ' + baht(v * rates[cur])) : '';
      saveB.textContent = editing ? 'Save change' : 'Add expense';
      $('#x-cancel').hidden = !editing;
    }
    function value() {
      var s = amt.value.replace(/[,\s]/g, '');
      return /^\d+(\.\d{1,2})?$/.test(s) ? +s : 0;
    }
    function reset() { editing = null; amt.value = ''; note.value = ''; shared = false; cur = '฿'; date.value = today(); err.textContent = ''; ui(); }
    $('#x-form').addEventListener('submit', function (ev) {
      ev.preventDefault();
      var v = value();
      if (!v || v > 9999999) { err.textContent = 'Enter an amount, like 120 or 89.50.'; amt.focus(); return; }
      if (!/^\d{4}-\d\d-\d\d$/.test(date.value)) date.value = today();
      var id = editing, want = shared ? 'exs-' : 'ex-';
      var o = { a: v, c: cur, b: Math.round(v * rates[cur] * 100) / 100, k: cat, x: note.value.trim().slice(0, 200), d: date.value, t: Date.now() };
      if (id) { var old = parse(S.get(id)); if (old) { o.t = old.t; if (old.c === cur && old.a) o.b = Math.round(old.b / old.a * v * 100) / 100; } }
      if (id && id.indexOf(want) !== 0) { S.set(id, ''); id = null; }
      save(id || want + K.uid(), o);
      K.toast((editing ? 'Saved ' : 'Added ') + baht(o.b));
      reset();
      draw();
    });
    amt.addEventListener('input', function () { err.textContent = ''; ui(); });
    $$('[data-cat]').forEach(function (b) { b.onclick = function () { cat = b.dataset.cat; ui(); }; });
    $$('[data-cur]').forEach(function (b) { b.onclick = function () { cur = b.dataset.cur; ui(); amt.focus(); }; });
    $('#x-shared').onclick = function () { shared = !shared; ui(); };
    $('#x-cancel').onclick = reset;
    $('#x-budget').addEventListener('change', function () { S.set('nt-budget', this.value.replace(/\D/g, '').slice(0, 7)); });
    function draw() {
      var L = all(/^exs?-/), T = today(), sum = function (a) { return a.reduce(function (n, e) { return n + (e.b || 0); }, 0); };
      var mine = function (e) { return e.id.indexOf('exs-') === 0 ? e.b / 2 : e.b; };
      var paidS = sum(L.filter(function (e) { return e.id.indexOf('exs-') === 0; })), theirS = sum(theirs);
      var share = L.reduce(function (n, e) { return n + mine(e); }, 0) + theirS / 2;
      var td = sum(L.filter(function (e) { return e.d === T; })), bud = +S.get('nt-budget') || 0;
      if (document.activeElement !== $('#x-budget')) $('#x-budget').value = bud || '';
      var h = '<div class="sums"><div><span>Today</span><b>' + baht(td) + '</b><small>' + (bud ? (td <= bud ? baht(bud - td) + ' left' : baht(td - bud) + ' over') : home(td)) + '</small></div><div><span>Paid so far</span><b>' + baht(sum(L)) + '</b><small>' + home(sum(L)) + '</small></div><div><span>Your share</span><b>' + baht(share) + '</b><small>' + home(share) + '</small></div></div>';
      var bal = (paidS - theirS) / 2, other = TD.site === 'her' ? 'He' : 'She';
      if (paidS || theirS) h += '<p class="bal">' + (Math.abs(bal) < 1 ? 'Shared costs are <b>even</b>.' : bal > 0 ? other + ' owes you <b>' + baht(bal) + '</b>' : 'You owe ' + (TD.site === 'her' ? 'him' : 'her') + ' <b>' + baht(-bal) + '</b>') + (S.syncOn ? '' : ' <i>Only this phone, sync is off.</i>') + '</p>';
      var max = 0, tot = CATS.map(function (c) { var n = sum(L.filter(function (e) { return e.k === c[0]; })); if (n > max) max = n; return [c[0], n]; }).filter(function (c) { return c[1]; }).sort(function (a, b) { return b[1] - a[1]; });
      if (tot.length) h += '<div class="bars">' + tot.map(function (c) { return '<div><span>' + catName(c[0]) + '</span><i><u style="width:' + Math.max(3, c[1] / max * 100) + '%"></u></i><b>' + baht(c[1]) + '</b></div>'; }).join('') + '</div>';
      var rows = L.concat(theirs.map(function (e) { return Object.assign({ other: 1 }, e); })).sort(function (a, b) { return a.d === b.d ? b.t - a.t : a.d < b.d ? 1 : -1; }), last = '';
      if (!rows.length) h += '<div class="empty">No expenses yet. Type an amount above and tap Add.</div>';
      rows.forEach(function (e) {
        if (e.d !== last) {
          last = e.d;
          h += (h.indexOf('card flat xd') > 0 ? '</div>' : '') + '<div class="xh"><h2>' + esc(dayName(e.d)) + '</h2><b>' + baht(sum(rows.filter(function (r) { return r.d === e.d && !r.other; }))) + '</b></div><div class="card flat xd">';
        }
        var sh = e.other || e.id.indexOf('exs-') === 0;
        h += '<div class="xr">' + ic(e.k) + '<div><div class="what">' + esc(e.x || catName(e.k)) + '</div><div class="note">' + catName(e.k) + (e.c !== '฿' ? ' · ' + esc(e.c) + esc(e.a) : '') + (sh ? ' · <i>' + (e.other ? other + ' paid, shared' : 'shared') + '</i>' : '') + '</div></div><b class="n">' + baht(e.b) + '</b>' + (e.other ? '' : '<div class="xa"><button data-ed="' + esc(e.id) + '" aria-label="Edit">' + K.svg('edit') + '</button><button data-rm="' + esc(e.id) + '" aria-label="Delete">' + K.svg('bin') + '</button></div>') + '</div>';
      });
      if (rows.length) h += '</div>';
      $('#x-list').innerHTML = h;
      $('#x-csv').hidden = !L.length;
    }
    $('#x-list').addEventListener('click', function (ev) {
      var b = ev.target.closest('button');
      if (!b) return;
      if (b.dataset.rm) { removed(b.dataset.rm, S.get(b.dataset.rm), 'Expense'); draw(); }
      if (b.dataset.ed) {
        var o = parse(S.get(b.dataset.ed));
        if (!o) return;
        editing = b.dataset.ed; cat = o.k; cur = o.c; shared = editing.indexOf('exs-') === 0;
        amt.value = o.a; note.value = o.x; date.value = o.d;
        ui(); scrollTo({ top: 0, behavior: 'instant' }); amt.focus();
      }
    });
    $('#x-csv').onclick = function () {
      var cell = function (v) { v = String(v == null ? '' : v); if (/^[=+\-@]/.test(v)) v = "'" + v; return '"' + v.replace(/"/g, '""') + '"'; };
      var out = [['Date', 'Category', 'Note', 'Amount', 'Currency', 'THB', HOME.sym, 'Shared']].concat(all(/^exs?-/).sort(function (a, b) { return a.d < b.d ? -1 : 1; }).map(function (e) { return [e.d, catName(e.k), e.x, e.a, e.c, e.b, (e.b / HOME.per).toFixed(2), e.id.indexOf('exs-') === 0 ? 'yes' : 'no']; }));
      K.share('thailand-expenses.csv', '﻿' + out.map(function (r) { return r.map(cell).join(','); }).join('\r\n'), 'text/csv');
    };
    function others() {
      S.others().then(function (rows) {
        theirs = rows.map(function (r) { var o = parse(r.note); if (o) o.id = r.id; return o; }).filter(Boolean);
        K.ls('td26.theirs', JSON.stringify(theirs));
        draw();
      }).catch(function () {});
    }
    theirs = K.J('td26.theirs', []);
    reset();
    draw();
    others();
    document.addEventListener('visibilitychange', function () { if (!document.hidden) others(); });
    document.addEventListener('td-change', draw);
    if (location.hash === '#add') amt.focus();
  }

  function notes() {
    var ta = $('#n-text'), q = $('#n-q'), editing = null, filt = 'open';
    function draw() {
      var v = q.value.trim().toLowerCase();
      var L = all(/^jn-/).filter(function (o) { return (filt === 'all' || (filt === 'done' ? o.f : !o.f)) && (!v || o.x.toLowerCase().indexOf(v) >= 0); });
      L.sort(function (a, b) { return (b.p ? 1 : 0) - (a.p ? 1 : 0) || b.t - a.t; });
      $('#n-list').innerHTML = L.length ? L.map(function (o) {
        var tm = new Intl.DateTimeFormat('en-GB', { timeZone: 'Asia/Bangkok', weekday: 'short', day: 'numeric', month: 'short', hour: '2-digit', minute: '2-digit' }).format(new Date(o.t));
        return '<article class="card nc' + (o.f ? ' fin' : '') + '"><button class="nk" data-do="f" data-id="' + esc(o.id) + '" aria-pressed="' + (o.f ? 'true' : 'false') + '" aria-label="Done"><span class="bx"><svg viewBox="0 0 24 24"><path d="M5 12.5l4.5 4.5L19 7.5"/></svg></span></button><div><p>' + esc(o.x) + '</p><small>' + (o.p ? '<b>Pinned</b> · ' : '') + tm + '</small></div><div class="xa"><button data-do="p" data-id="' + esc(o.id) + '" aria-pressed="' + (o.p ? 'true' : 'false') + '" aria-label="Pin">' + K.svg('flag') + '</button><button data-do="e" data-id="' + esc(o.id) + '" aria-label="Edit">' + K.svg('edit') + '</button><button data-do="d" data-id="' + esc(o.id) + '" aria-label="Delete">' + K.svg('bin') + '</button></div></article>';
      }).join('') : '<div class="empty">' + (v ? 'No note matches.' : filt === 'done' ? 'Nothing done yet.' : 'No notes yet. Write one above.') + '</div>';
      $('#n-cancel').hidden = !editing;
      $('#n-save').textContent = editing ? 'Save change' : 'Add note';
    }
    ta.value = K.ls('td26.draft') || '';
    ta.addEventListener('input', function () { if (!editing) K.ls('td26.draft', ta.value); });
    $('#n-form').addEventListener('submit', function (ev) {
      ev.preventDefault();
      var x = ta.value.trim().slice(0, 4000);
      if (!x) { ta.focus(); return; }
      var o = editing ? parse(S.get(editing)) || { t: Date.now() } : { t: Date.now() };
      o.x = x;
      save(editing || 'jn-' + K.uid(), o);
      if (!editing) K.ls('td26.draft', '');
      editing = null;
      ta.value = K.ls('td26.draft') || '';
      draw();
      K.toast('Saved');
    });
    $('#n-cancel').onclick = function () { editing = null; ta.value = K.ls('td26.draft') || ''; draw(); };
    q.addEventListener('input', draw);
    $$('[data-nf]').forEach(function (b) { b.onclick = function () { filt = b.dataset.nf; $$('[data-nf]').forEach(function (x) { x.setAttribute('aria-pressed', x === b ? 'true' : 'false'); }); draw(); }; });
    $('#n-list').addEventListener('click', function (ev) {
      var b = ev.target.closest('[data-do]');
      if (!b) return;
      var id = b.dataset.id, o = parse(S.get(id));
      if (!o) return;
      if (b.dataset.do === 'd') removed(id, S.get(id), 'Note');
      else if (b.dataset.do === 'e') { editing = id; ta.value = o.x; scrollTo({ top: 0, behavior: 'instant' }); ta.focus(); }
      else { o[b.dataset.do] = o[b.dataset.do] ? 0 : 1; save(id, o); }
      draw();
    });
    document.addEventListener('td-change', draw);
    draw();
    if (location.hash === '#add') ta.focus();
  }

  if ($('#spend')) spend(); else notes();
})();
