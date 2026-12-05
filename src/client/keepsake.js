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

  function journal() {
    var root = $('#journal');
    if (!root || !J) return;
    function draw() {
      var s = stat(J);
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

  journal();
})();
