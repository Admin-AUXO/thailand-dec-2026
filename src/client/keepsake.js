(function () {
  var S = window.TDS, K = window.TDK, TD = window.TD;
  if (!S || !K) return;
  var $ = K.$, $$ = K.$$, esc = K.esc;
  var calm = window.matchMedia && matchMedia('(prefers-reduced-motion: reduce)').matches;
  function parse(v) { try { return JSON.parse(v); } catch (e) { return null; } }

  K.petals = function (el, n) {
    if (calm || !el) return;
    var r = el.getBoundingClientRect(), x = r.left + r.width / 2, y = r.top + r.height / 2, box = document.createElement('div');
    box.className = 'petals';
    for (var i = 0; i < n; i++) {
      var p = document.createElement('i'), a = Math.PI * 2 * i / n + Math.random() * 0.5, d = 46 + Math.random() * 70;
      p.style.cssText = 'left:' + x + 'px;top:' + y + 'px;--x:' + Math.cos(a) * d + 'px;--y:' + (Math.sin(a) * d + 34) + 'px;--r:' + (Math.random() * 320 - 160) + 'deg;animation-delay:' + Math.random() * 90 + 'ms';
      box.appendChild(p);
    }
    document.body.appendChild(box);
    setTimeout(function () { box.remove(); }, 1500);
  };
  document.addEventListener('click', function (ev) {
    var b = ev.target.closest && ev.target.closest('.q[data-tick],.pk[data-tick]');
    if (b) setTimeout(function () { if (b.getAttribute('aria-pressed') === 'true') K.petals($('.bx', b), b.classList.contains('q') ? 10 : 5); }, 0);
  });

  var J = (function () { var n = $('#page-data'); return n ? parse(n.textContent) : null; })();
  function stat(D) {
    var out = { q: 0, qt: 0, p: 0, pt: D.pack.length, s: 0, st: D.days.length };
    D.days.forEach(function (d) {
      var n = d.items.filter(function (i) { return S.get(i); }).length;
      d.n = n;
      d.mood = S.get('nt-mood-' + d.key);
      d.note = S.get('nt-day-' + d.key);
      d.ink = (d.items.length && n >= Math.ceil(d.items.length / 2)) || !!(d.mood && d.note);
      if (d.ink) out.s++;
    });
    D.all.forEach(function (i) { out.qt++; if (S.get(i)) out.q++; });
    D.pack.forEach(function (i) { if (S.get(i)) out.p++; });
    return out;
  }
  K.rings = function (D) {
    var s = stat(D);
    return '<nav class="rings" aria-label="Your progress">' + [['quest/', 'Quests', s.q, s.qt], ['journal/', 'Stamps', s.s, s.st], ['pack/', 'Packed', s.p, s.pt]].map(function (x) {
      var c = 2 * Math.PI * 20, f = x[3] ? x[2] / x[3] : 0;
      return '<a href="' + TD.root + x[0] + '"><svg viewBox="0 0 48 48"><circle class="a" cx="24" cy="24" r="20"/><circle class="b" cx="24" cy="24" r="20" style="stroke-dasharray:' + c + ';stroke-dashoffset:' + c * (1 - f) + '"/></svg><b>' + x[2] + '</b><span>' + x[1] + '<small>of ' + x[3] + '</small></span></a>';
    }).join('') + '</nav>';
  };

  function letters() { return []; return (S.others ? K.J('td26.letters', []) : []).map(function (r) { var o = parse(r.note); if (o) o.id = r.id; return o; }).filter(Boolean).sort(function (a, b) { return a.u < b.u ? 1 : -1; }); }
  K.mail = function () {
    if (TD.site !== 'her') return '';
    var L = letters().filter(function (l) { return !S.get('lr-' + l.id); });
    return L.length ? '<button class="mail" data-letter="' + esc(L[L.length - 1].id) + '"><span class="soft">' + K.svg('mail') + '</span><span><b>A letter for you</b><i>Tap to open</i></span></button>' : '';
  };
  function openLetter(id, from) {
    var l = letters().filter(function (x) { return x.id === id; })[0];
    if (!l) return;
    var o = $('#letter');
    $('#letter-t').textContent = l.x;
    $('#letter-d').textContent = K.when(l.u);
    K.petals(from, 22);
    K.open(o);
    S.set('lr-' + id, 1);
  }
  K.when = function (u) { return new Intl.DateTimeFormat('en-GB', { timeZone: 'Asia/Bangkok', weekday: 'long', day: 'numeric', month: 'long', hour: '2-digit', minute: '2-digit' }).format(new Date(u)); };
  document.addEventListener('click', function (ev) {
    var b = ev.target.closest && ev.target.closest('[data-letter]');
    if (b) openLetter(b.dataset.letter, b);
    if (ev.target.closest && ev.target.closest('#letter-x')) K.close($('#letter'));
  });

  function journal() {
    var root = $('#journal');
    if (!root || !J) return;
    function draw() {
      var s = stat(J), list = letters();
      $('#j-n').textContent = s.s;
      $('#j-bar').style.width = s.s / s.st * 100 + '%';
      J.days.forEach(function (d) {
        var el = $('[data-jd="' + d.key + '"]');
        var had = el.classList.contains('inked');
        el.classList.toggle('inked', d.ink);
        if (d.ink && !had && el.dataset.ready) { el.classList.add('press'); K.petals($('.stamp', el), 18); setTimeout(function () { el.classList.remove('press'); }, 700); }
        el.dataset.ready = '1';
        $('.jq', el).textContent = d.n + ' of ' + d.items.length + ' quests';
        $$('[data-mood]', el).forEach(function (b) { b.setAttribute('aria-pressed', b.dataset.mood === d.mood ? 'true' : 'false'); });
      });
      if ($('#j-letters')) $('#j-letters').innerHTML = list.length ? list.map(function (l) { return '<button class="lt" data-letter="' + esc(l.id) + '"><span class="soft">' + K.svg(S.get('lr-' + l.id) ? 'open' : 'mail') + '</span><span><b>' + esc(S.get('lr-' + l.id) ? l.x.slice(0, 60) : 'Sealed letter') + '</b><i>' + esc(K.when(l.u)) + '</i></span></button>'; }).join('') : '<p class="note">Letters appear here when they arrive.</p>';
    }
    root.addEventListener('click', function (ev) {
      var b = ev.target.closest('[data-mood]');
      if (!b) return;
      var id = 'nt-mood-' + b.closest('[data-jd]').dataset.jd;
      S.set(id, S.get(id) === b.dataset.mood ? '' : b.dataset.mood);
    });
    document.addEventListener('td-change', draw);
    document.addEventListener('td-synced', draw);
    draw();
  }

  function write() {
    var f = $('#l-form');
    if (!f) return;
    var t = $('#l-text'), d = $('#l-date'), h = $('#l-time'), ed = null;
    function all() { return Object.keys(S.st).filter(function (i) { return i.indexOf('ln-') === 0 && S.st[i].v; }).map(function (i) { var o = parse(S.st[i].v); if (o) o.id = i; return o; }).filter(Boolean).sort(function (a, b) { return a.u < b.u ? -1 : 1; }); }
    function reset() { ed = null; t.value = ''; d.value = '2026-12-05'; h.value = '17:00'; $('#l-save').textContent = 'Seal letter'; $('#l-cancel').hidden = true; $('#l-err').textContent = ''; }
    function draw() {
      var L = all(), now = new Date().toISOString();
      $('#l-list').innerHTML = L.length ? L.map(function (l) { return '<article class="card lw"><div class="k2">' + (l.u <= now ? 'Delivered' : 'Opens') + ' ' + esc(K.when(l.u)) + '</div><p>' + esc(l.x) + '</p><div class="acts"><button class="btn sm" data-le="' + esc(l.id) + '">Edit</button><button class="btn sm ghost" data-ld="' + esc(l.id) + '">Delete</button></div></article>'; }).join('') : '<div class="empty">No letters yet.</div>';
    }
    f.addEventListener('submit', function (ev) {
      ev.preventDefault();
      var x = t.value.trim().slice(0, 3000);
      if (!x) { t.focus(); return; }
      var u = new Date(d.value + 'T' + (h.value || '09:00') + ':00+07:00');
      if (isNaN(u)) { $('#l-err').textContent = 'Choose a date and time.'; return; }
      S.set(ed || 'ln-' + K.uid(), JSON.stringify({ x: x, u: u.toISOString() }));
      reset();
      draw();
      K.toast('Sealed');
    });
    $('#l-cancel').onclick = reset;
    $('#l-list').addEventListener('click', function (ev) {
      var b = ev.target.closest('button');
      if (!b) return;
      if (b.dataset.ld) {
        if (b.dataset.sure) S.set(b.dataset.ld, '');
        else { b.dataset.sure = '1'; b.textContent = 'Tap again to delete'; setTimeout(function () { b.dataset.sure = ''; b.textContent = 'Delete'; }, 4000); return; }
        draw();
      }
      if (b.dataset.le) {
        var o = parse(S.get(b.dataset.le)), z = new Date(Date.parse(o.u) + 252e5).toISOString();
        ed = b.dataset.le; t.value = o.x; d.value = z.slice(0, 10); h.value = z.slice(11, 16);
        $('#l-save').textContent = 'Save letter'; $('#l-cancel').hidden = false; scrollTo({ top: 0, behavior: 'instant' }); t.focus();
      }
    });
    document.addEventListener('td-change', draw);
    reset();
    draw();
  }
  journal();
  write();
})();
