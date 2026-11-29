(function () {
  var K = window.TDK, TD = window.TD;
  if (!K) return;
  var $ = K.$, $$ = K.$$, esc = K.esc;
  var calm = window.matchMedia && matchMedia('(prefers-reduced-motion: reduce)').matches;

  var BASE = { bkk: ['Bangkok', 13.74, 100.5], kan: ['Kanchanaburi', 14.02, 99.53], era: ['Erawan', 14.35, 99.18], pat: ['Pattaya', 12.91, 100.87] };
  function baseOf(date) { var d = +date.slice(8); return date.slice(0, 7) !== '2026-12' ? 'bkk' : d === 6 ? 'kan' : d === 7 || d === 8 ? 'era' : d === 9 || d === 10 ? 'pat' : 'bkk'; }
  function kind(c) { return c <= 1 ? ['sun', 'Clear'] : c <= 2 ? ['partly', 'Some cloud'] : c <= 3 ? ['cloud', 'Cloudy'] : c <= 48 ? ['cloud', 'Mist'] : c >= 95 ? ['storm', 'Thunderstorm'] : ['rain', c <= 57 ? 'Drizzle' : c >= 80 ? 'Showers' : 'Rain']; }
  function air(p) { return p <= 12 ? 'Clean air' : p <= 35 ? 'Fair air' : p <= 55 ? 'Hazy, mask if sensitive' : 'Bad haze, wear a KN95'; }
  function cacheOf(b) { return K.J('td26.wx.' + b, null); }
  var waiting = {}, tried = {};
  function load(b) {
    if (waiting[b] || !navigator.onLine || Date.now() - (tried[b] || 0) < 300000) return;
    var old = cacheOf(b), B = BASE[b];
    if (old && Date.now() - old.t < 5400000) return;
    waiting[b] = 1;
    tried[b] = Date.now();
    var at = '?latitude=' + B[1] + '&longitude=' + B[2] + '&timezone=Asia%2FBangkok';
    var get = function (u) { return fetch(u).then(function (r) { if (!r.ok) throw 0; return r.json(); }); };
    Promise.all([
      get('https://api.open-meteo.com/v1/forecast' + at + '&current=temperature_2m,apparent_temperature,weather_code&daily=weather_code,temperature_2m_max,temperature_2m_min,precipitation_probability_max&forecast_days=16'),
      get('https://air-quality-api.open-meteo.com/v1/air-quality' + at + '&current=pm2_5').catch(function () { return null; })
    ]).then(function (r) {
      K.ls('td26.wx.' + b, JSON.stringify({ t: Date.now(), c: r[0].current, d: r[0].daily, p: r[1] && r[1].current ? r[1].current.pm2_5 : null }));
      document.dispatchEvent(new CustomEvent('td-weather'));
    }).catch(function () {}).then(function () { waiting[b] = 0; });
  }
  K.weather = function (date, today) {
    var b = baseOf(date), w = cacheOf(b);
    load(b);
    if (!w || !w.d) return '';
    var i = w.d.time.indexOf(date);
    if (i < 0) return '';
    var live = today && Date.now() - w.t < 10800000, k = kind(live ? w.c.weather_code : w.d.weather_code[i]), n = Math.round;
    var rain = w.d.precipitation_probability_max[i];
    if (!live && rain != null && rain < 30 && /rain|storm/.test(k[0])) k = ['partly', 'mostly dry'];
    return '<div class="wx">' + K.svg('wx_' + k[0]) + '<div><b>' + (live ? n(w.c.temperature_2m) + '° now, feels ' + n(w.c.apparent_temperature) + '°' : n(w.d.temperature_2m_min[i]) + '–' + n(w.d.temperature_2m_max[i]) + '°') + '</b><span>' + esc(BASE[b][0]) + ': ' + k[1].toLowerCase() + (rain == null ? '' : ', ' + rain + '% rain') + (live && w.p != null ? '. ' + air(w.p) : '') + '</span></div></div>';
  };

  K.count = function (el, to) {
    var from = +el.textContent || 0;
    if (calm || from === to || document.hidden) { el.textContent = to; return; }
    var t0 = performance.now(), id = el._c = {};
    (function step(t) {
      if (el._c !== id) return;
      var k = Math.max(0, Math.min(1, (t - t0) / 600)), e = 1 - Math.pow(1 - k, 4);
      el.textContent = Math.round(from + (to - from) * e);
      if (k < 1) requestAnimationFrame(step);
    })(t0);
  };
  K.sky = function (mins) { return mins < 330 || mins >= 1140 ? 'night' : mins < 480 ? 'dawn' : mins < 960 ? 'day' : 'dusk'; };
  K.lanterns = function (sky) {
    if (TD.site !== 'her' || (sky !== 'night' && sky !== 'dusk')) return '';
    return '<div class="lan" aria-hidden="true">' + [0, 1, 2, 3, 4].map(function () { return '<svg viewBox="0 0 24 34"><path class="g" d="M5 9Q12 1 19 9L17 25Q12 28 7 25Z"/><path d="M5 9Q12 1 19 9M5 9l2 16M19 9l-2 16M7 25q5 3 10 0M9 8l1 18M15 8l-1 18M12 27v5"/></svg>'; }).join('') + '</div>';
  };

  function tools() {
    var root = $('#tools');
    if (!root) return;
    var D = JSON.parse($('#page-data').textContent), per = TD.home.per, a = $('#t-thb'), b = $('#t-home');
    function num(x) { var s = x.value.replace(/[,\s]/g, ''); return /^\d*\.?\d*$/.test(s) && s !== '' && s !== '.' ? +s : null; }
    function fmt(n) { return n >= 100 ? String(Math.round(n)) : String(Math.round(n * 100) / 100); }
    a.oninput = function () { var v = num(a); b.value = v == null ? '' : fmt(v / per); };
    b.oninput = function () { var v = num(b); a.value = v == null ? '' : fmt(v * per); };
    $$('[data-thb]').forEach(function (x) { x.onclick = function () { a.value = x.dataset.thb; a.oninput(); }; });
    var bill = $('#t-bill'), ppl = 2;
    function split() { var v = num(bill); $('#t-each').textContent = v ? '฿' + Math.ceil(v / ppl).toLocaleString('en-GB') + ' each, about ' + TD.home.sym + fmt(Math.ceil(v / ppl) / per) : 'Type the bill total'; $('#t-ppl').textContent = ppl; }
    bill.oninput = split;
    $('#t-less').onclick = function () { ppl = Math.max(1, ppl - 1); split(); };
    $('#t-plus').onclick = function () { ppl = Math.min(20, ppl + 1); split(); };
    $('#t-show').onsubmit = function (e) { e.preventDefault(); var v = $('#t-text').value.trim(); if (v) K.big(v, '', ''); else $('#t-text').focus(); };
    var now = K.bkk(), st = D.stays.filter(function (s) { return s.date === now.date; })[0];
    if (!st) st = now.date < D.stays[0].date ? D.stays[0] : null;
    var h = $('#t-home-card');
    if (st && st.th) h.innerHTML = '<div class="k2">' + (st.date === now.date ? 'Tonight' : 'First night') + '</div><div class="what">' + esc(st.name) + '</div><div class="acts"><button class="btn sm fill" data-show="' + esc(st.th) + '" data-e="Please take me to this address">Show to driver</button>' + (st.url ? '<a class="btn sm" href="' + esc(st.url) + '" target="_blank" rel="noopener">Open in Maps</a>' : '') + '</div>';
    else h.hidden = true;
    function clock() {
      var f = function (z) { return new Intl.DateTimeFormat('en-GB', { timeZone: z, weekday: 'short', hour: '2-digit', minute: '2-digit' }).format(new Date()); };
      $('#t-clock').innerHTML = '<div><span>Thailand</span><b>' + f('Asia/Bangkok') + '</b></div><div><span>' + (TD.site === 'her' ? 'UK' : 'India') + '</span><b>' + f(TD.site === 'her' ? 'Europe/London' : 'Asia/Kolkata') + '</b></div>';
    }
    function wx() {
      var t = now.date < '2026-12-04' ? '2026-12-04' : now.date, out = '';
      for (var i = 0; i < 5; i++) {
        var d = new Date(Date.parse(t) + i * 864e5).toISOString().slice(0, 10), w = K.weather(d, d === now.date);
        if (w) out += '<div class="wd"><em>' + new Intl.DateTimeFormat('en-GB', { timeZone: 'UTC', weekday: 'short', day: 'numeric' }).format(new Date(d)) + '</em>' + w + '</div>';
      }
      $('#t-wx').innerHTML = out || '<p class="note">' + (navigator.onLine ? 'Loading the forecast…' : 'The forecast needs a connection.') + '</p>';
    }
    document.addEventListener('td-weather', wx);
    setInterval(clock, 20000);
    setTimeout(function () { if (!$('#t-wx .wd')) $('#t-wx').innerHTML = '<p class="note">No forecast right now. Try again with a connection.</p>'; }, 12000);
    clock(); wx(); split();
  }
  K.tools = tools;
})();
