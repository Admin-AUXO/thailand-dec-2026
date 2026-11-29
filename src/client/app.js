(function () {
  var TD = window.TD;
  var P = 'td26.';
  var NOTE = /^(nt|jr|jn|ln|exs?)-/;

  function ls(k, v) {
    try {
      if (v === undefined) return localStorage.getItem(k);
      localStorage.setItem(k, v);
    } catch (e) {}
    return null;
  }
  function J(k, d) {
    try {
      var v = JSON.parse(ls(k) || '');
      return v == null ? d : v;
    } catch (e) {
      return d;
    }
  }
  function $(s, r) { return (r || document).querySelector(s); }
  function $$(s, r) { return Array.prototype.slice.call((r || document).querySelectorAll(s)); }
  function esc(s) { return String(s == null ? '' : s).replace(/&/g, '&amp;').replace(/</g, '&lt;').replace(/"/g, '&quot;'); }
  function uid() { return Date.now().toString(36) + Math.random().toString(36).slice(2, 8); }
  function pageData() {
    var n = $('#page-data');
    try { return n ? JSON.parse(n.textContent) : null; } catch (e) { return null; }
  }
  var toastT;
  function toast(m) {
    var t = $('#toast');
    if (!t) return;
    t.textContent = m;
    t.classList.add('show');
    clearTimeout(toastT);
    toastT = setTimeout(function () { t.classList.remove('show'); }, 2400);
  }
  function kindOf(id) {
    return /^exs?-/.test(id) ? 'expense' : /^(dn|pr|lr)-/.test(id) ? 'plan' : id.indexOf('q-') === 0 ? 'quest' : id.indexOf('pk-') === 0 ? 'pack' : id.indexOf('bd-') === 0 ? 'badge' : NOTE.test(id) ? 'note' : 'other';
  }
  function device() { return ls(P + 'device') || (TD.site === 'her' ? 'her phone' : 'his phone'); }

  function Store(app) {
    var self = this;
    this.app = app;
    this.st = J(P + app + '.s', {});
    this.ev = J(P + app + '.e', []);
    this.out = J(P + app + '.o', { i: {}, e: [] });
    this.save = function () {
      ls(P + app + '.s', JSON.stringify(self.st));
      ls(P + app + '.e', JSON.stringify(self.ev));
      ls(P + app + '.o', JSON.stringify(self.out));
    };
    this.get = function (id) {
      var r = self.st[id];
      return r ? r.v : NOTE.test(id) ? '' : 0;
    };
    this.set = function (id, val, action) {
      var old = self.get(id);
      if (old === val) return false;
      var now = Date.now();
      self.st[id] = { v: val, t: now };
      var e = { e: uid(), t: now, dv: device(), id: id, k: kindOf(id), a: action || (NOTE.test(id) ? 'note' : 'tick'), o: old, n: val };
      self.ev.push(e);
      if (self.ev.length > 6000) self.ev.splice(0, self.ev.length - 6000);
      self.out.i[id] = 1;
      self.out.e.push(e);
      self.save();
      fire(id);
      sync.soon();
      return true;
    };
    this.at = function (eventId) {
      var m = {};
      for (var i = 0; i < self.ev.length; i++) {
        var e = self.ev[i];
        m[e.id] = e.n;
        if (e.e === eventId) break;
      }
      return m;
    };
    this.undo = function (eventId) {
      var e = self.ev.filter(function (x) { return x.e === eventId; })[0];
      if (!e || self.get(e.id) !== e.n) return false;
      return self.set(e.id, e.o, 'undo');
    };
    this.restore = function (eventId) {
      var target = self.at(eventId);
      var ids = {};
      Object.keys(self.st).forEach(function (k) { ids[k] = 1; });
      var n = 0;
      Object.keys(ids).forEach(function (id) {
        var want = id in target ? target[id] : NOTE.test(id) ? '' : 0;
        if (self.get(id) !== want && self.set(id, want, 'restore')) n++;
      });
      return n;
    };
    this.dump = function () {
      return { app: app, device: device(), exported: new Date().toISOString(), state: self.st, events: self.ev };
    };
    this.load = function (d) {
      var n = 0;
      Object.keys(d.state || {}).forEach(function (id) {
        var r = d.state[id];
        if (!self.st[id] || self.st[id].t < r.t) { self.st[id] = r; self.out.i[id] = 1; n++; }
      });
      mergeEvents(self, d.events || []);
      self.save();
      Object.keys(self.st).forEach(fire);
      sync.soon();
      return n;
    };
  }
  function mergeEvents(S, list) {
    var have = {};
    S.ev.forEach(function (e) { have[e.e] = 1; });
    var add = 0;
    list.forEach(function (e) { if (!have[e.e]) { S.ev.push(e); have[e.e] = 1; add++; } });
    if (add) S.ev.sort(function (a, b) { return a.t - b.t; });
    return add;
  }
  function fire(id) { document.dispatchEvent(new CustomEvent('td-change', { detail: { id: id } })); }

  var S = new Store(TD.app);
  window.TDS = S;
  window.TDK = {
    $: $, $$: $$, esc: esc, uid: uid, toast: toast, ls: ls, J: J, bkk: bkk, icons: TD.soft,
    svg: function (k) { return '<svg viewBox="0 0 24 24">' + (TD.soft[k] || '') + '</svg>'; },
    share: function (name, text, type) {
      var blob = new Blob([text], { type: type }), file = window.File ? new File([blob], name, { type: type }) : null;
      if (file && navigator.canShare && navigator.canShare({ files: [file] })) { navigator.share({ files: [file], title: name }).catch(function () {}); return; }
      var a = document.createElement('a');
      a.href = URL.createObjectURL(blob);
      a.download = name;
      document.body.appendChild(a);
      a.click();
      a.remove();
    }
  };

  var sync = (function () {
    var cfg = TD.sbUrl && TD.sbKey && TD.secret ? { u: TD.sbUrl.replace(/\/$/, ''), k: TD.sbKey } : null;
    var pill = $('#sync');
    var timer, busy = false, again = false, last = 0;
    function show(state, label) {
      if (!pill) return;
      pill.className = 'pill ' + state;
      pill.lastChild.textContent = label;
    }
    function rpc(body) {
      var c = window.AbortController ? new AbortController() : null, to = setTimeout(function () { if (c) c.abort(); }, 20000);
      return fetch(cfg.u + '/rest/v1/rpc/td_sync', { method: 'POST', signal: c ? c.signal : undefined, headers: { apikey: cfg.k, 'Content-Type': 'application/json' }, body: JSON.stringify(Object.assign({ p_secret: TD.secret }, body)) }).then(function (r) {
        clearTimeout(to);
        if (!r.ok) throw new Error(r.status);
        return r.json();
      });
    }
    function rowOf(store, id) {
      var r = store.st[id];
      return { app: store.app, id: id, done: !NOTE.test(id) && r.v === 1, note: NOTE.test(id) ? String(r.v) : null, updated_at: new Date(r.t).toISOString() };
    }
    function evRow(store, e) {
      return { id: e.e, app: store.app, device: e.dv, item: e.id, kind: e.k, action: e.a, old: String(e.o), new: String(e.n), at: new Date(e.t).toISOString() };
    }
    var CK = P + TD.app + '.c2', cur = J(CK, {});
    function back(t) { return t ? new Date(Date.parse(t) - 15000).toISOString() : null; }
    function exchange(want) {
      var ids = Object.keys(S.out.i).slice(0, 400), evs = S.out.e.slice(0, 800), sent = {};
      ids.forEach(function (id) { sent[id] = S.st[id].t; });
      return rpc({
        p_rows: ids.map(function (id) { var r = rowOf(S, id); return { id: r.id, done: r.done, note: r.note, updated_at: r.updated_at }; }),
        p_events: evs.map(function (e) { var r = evRow(S, e); delete r.app; return r; }),
        p_since: back(cur.p), p_esince: want === 'history' ? back(cur.e) : null, p_want: want
      }).then(function (a) {
        ids.forEach(function (id) { if (S.st[id].t === sent[id]) delete S.out.i[id]; });
        S.out.e = S.out.e.filter(function (e) { return evs.indexOf(e) < 0; });
        var changed = [];
        a.rows.forEach(function (r) {
          var t = Date.parse(r.updated_at), v = NOTE.test(r.id) ? r.note || '' : r.done ? 1 : 0;
          if (!S.st[r.id] || S.st[r.id].t < t) {
            if (S.get(r.id) !== v) changed.push(r.id);
            S.st[r.id] = { v: v, t: t };
            delete S.out.i[r.id];
          }
        });
        if (a.events.length) mergeEvents(S, a.events.map(function (r) { var note = NOTE.test(r.item); return { e: r.id, t: Date.parse(r.at), dv: r.device, id: r.item, k: r.kind, a: r.action, o: note ? r.old : Number(r.old), n: note ? r.new : Number(r.new) }; }));
        cur.p = a.now;
        if (want === 'history') cur.e = a.now;
        cur.ok = Date.now();
        ls(CK, JSON.stringify(cur));
        S.save();
        var had = ls(P + 'letters') || '[]', got = JSON.stringify(a.letters || []);
        if (TD.site === 'her' && had !== got) { ls(P + 'letters', got); document.dispatchEvent(new CustomEvent('td-letters')); }
        changed.forEach(fire);
        if (Object.keys(S.out.i).length && ids.length >= 400) again = true;
        return a;
      });
    }
    function run() {
      if (!cfg) return Promise.resolve();
      if (!navigator.onLine) { show('', 'Offline'); return Promise.resolve(); }
      if (busy) { again = true; return Promise.resolve(); }
      busy = true;
      last = Date.now();
      show('busy', 'Syncing');
      return exchange(TD.page === 'history' ? 'history' : '').then(function () {
        show('on', 'Sync on');
        document.dispatchEvent(new CustomEvent('td-synced'));
      }).catch(function (e) { if (/404/.test(e && e.message)) show('', 'Sync waiting'); else show('err', 'Sync error'); }).then(function () { busy = false; if (again) { again = false; run(); } });
    }
    show('', cfg ? 'Sync on' : 'Sync off');
    if (cfg) {
      setTimeout(run, 600);
      setInterval(function () { if (!document.hidden) run(); }, 300000);
      document.addEventListener('visibilitychange', function () {
        if (!document.hidden) { if (Date.now() - last > 30000) run(); }
        else if (Object.keys(S.out.i).length || S.out.e.length) run();
      });
      addEventListener('online', run);
      addEventListener('offline', function () { show('', 'Offline'); });
    }
    return {
      on: !!cfg,
      soon: function () { if (cfg) { clearTimeout(timer); timer = setTimeout(run, 4000); } },
      run: run,
      others: function () { return cfg ? exchange('spend').then(function (a) { return a.shared; }) : Promise.reject(new Error('off')); },
      state: function () { return cfg ? (Object.keys(S.out.i).length ? Object.keys(S.out.i).length + ' waiting to sync' : cur.ok ? 'Synced ' + new Intl.DateTimeFormat('en-GB', { hour: '2-digit', minute: '2-digit' }).format(cur.ok) : 'Not synced yet') : 'Sync is off: changes stay on this phone. Export a backup now and then.'; },
      pullRaw: function () { return cfg ? exchange('her').then(function (a) { return { rows: a.her.rows, events: a.her.events.map(function (e) { return { id: e.item, dv: e.device, t: Date.parse(e.at) }; }) }; }) : Promise.reject(new Error('off')); }
    };
  })();

  S.others = sync.others;
  S.syncOn = sync.on;

  var offB = $('#off');
  function netUi() { if (offB) offB.classList.toggle('show', !navigator.onLine); }
  addEventListener('online', netUi);
  addEventListener('offline', netUi);
  netUi();

  if ('serviceWorker' in navigator) {
    navigator.serviceWorker.register(TD.root + 'sw.js', { scope: TD.root }).catch(function () {});
  }

  (function installUi() {
    var box = $('#inst'), txt = $('#inst-t'), b = $('#inst-b'), x = $('#inst-x');
    if (!box) return;
    var key = P + 'inst-x-' + TD.site;
    var standalone = (window.matchMedia && matchMedia('(display-mode: standalone)').matches) || navigator.standalone;
    if (standalone || ls(key)) return;
    var dp = null;
    x.onclick = function () { ls(key, '1'); box.classList.remove('show'); };
    addEventListener('beforeinstallprompt', function (e) {
      e.preventDefault();
      dp = e;
      txt.textContent = 'Install this as an app on your phone. It works offline.';
      b.hidden = false;
      box.classList.add('show');
    });
    b.onclick = function () {
      if (dp) dp.prompt();
      box.classList.remove('show');
    };
    if (/iphone|ipad|ipod/i.test(navigator.userAgent)) {
      txt.textContent = 'Add to Home Screen: tap the Share button, then "Add to Home Screen". Open it once from the Home Screen and unlock it there too.';
      box.classList.add('show');
    }
    addEventListener('appinstalled', function () { box.classList.remove('show'); });
  })();

  var openOv = null, lastFocus = null;
  function ovOpen(el) {
    lastFocus = document.activeElement;
    el.hidden = false;
    document.body.classList.add('noscroll');
    openOv = el;
    var f = $$('button,a[href],input,textarea', el).filter(function (x) { return !x.hidden; });
    if (f.length) f[0].focus();
  }
  function ovClose(el) {
    el.hidden = true;
    document.body.classList.remove('noscroll');
    openOv = null;
    if (lastFocus && lastFocus.focus) try { lastFocus.focus(); } catch (e) {}
  }
  document.addEventListener('keydown', function (ev) {
    if (!openOv) return;
    if (ev.key === 'Escape' && openOv.id !== 'dev') { ovClose(openOv); return; }
    if (ev.key !== 'Tab') return;
    var f = $$('button,a[href],input,textarea', openOv).filter(function (x) { return !x.hidden; });
    if (!f.length) return;
    var first = f[0], last = f[f.length - 1];
    if (ev.shiftKey && document.activeElement === first) { ev.preventDefault(); last.focus(); }
    else if (!ev.shiftKey && document.activeElement === last) { ev.preventDefault(); first.focus(); }
    else if (f.indexOf(document.activeElement) < 0) { ev.preventDefault(); first.focus(); }
  });
  document.addEventListener('click', function (ev) {
    if (openOv && ev.target === openOv && openOv.id !== 'dev') ovClose(openOv);
  });

  window.TDK.open = ovOpen;
  window.TDK.close = ovClose;

  /*KEEPSAKE*/

  (function deviceSheet() {
    var d = $('#dev');
    if (!d || ls(P + 'device')) return;
    $$('[data-dev]', d).forEach(function (bt) {
      if (bt.dataset.dev === device()) bt.classList.add('fill'); else bt.classList.remove('fill');
      bt.onclick = function () { ls(P + 'device', bt.dataset.dev); ovClose(d); };
    });
    setTimeout(function () { ovOpen(d); }, 700);
  })();

  $$('[data-copy]').forEach(function (b) {
    b.addEventListener('click', function () {
      var t = b.dataset.copy;
      (navigator.clipboard ? navigator.clipboard.writeText(t) : Promise.reject()).then(function () { toast('Copied'); }, function () {
        var a = document.createElement('textarea'); a.value = t; document.body.appendChild(a); a.select();
        try { document.execCommand('copy'); toast('Copied'); } catch (e) {}
        a.remove();
      });
    });
  });

  var showD = $('#show');
  function showBig(t, p, e) {
    if (!showD) return;
    $('#show-t').textContent = t || '';
    $('#show-p').textContent = p || '';
    $('#show-e').textContent = e || '';
    $('#show-c').onclick = function () { navigator.clipboard && navigator.clipboard.writeText(t); toast('Copied'); };
    $('#show-x').onclick = function () { ovClose(showD); };
    ovOpen(showD);
  }
  document.addEventListener('click', function (ev) {
    var b = ev.target.closest && ev.target.closest('[data-show]');
    if (b) showBig(b.dataset.show, b.dataset.p, b.dataset.e);
  });
  document.addEventListener('keydown', function (ev) {
    if ((ev.key === 'Enter' || ev.key === ' ') && ev.target.matches && ev.target.matches('[role=button][data-show]')) { ev.preventDefault(); ev.target.click(); }
  });

  function paintTicks() {
    $$('[data-tick]').forEach(function (b) { b.setAttribute('aria-pressed', S.get(b.dataset.tick) ? 'true' : 'false'); });
    $$('textarea[data-note]').forEach(function (t) {
      if (document.activeElement !== t) t.value = S.get(t.dataset.note) || '';
    });
  }
  document.addEventListener('click', function (ev) {
    var b = ev.target.closest && ev.target.closest('[data-tick]');
    if (!b || (ev.target.closest && ev.target.closest('a'))) return;
    var id = b.dataset.tick, nv = S.get(id) ? 0 : 1;
    S.set(id, nv);
    if (nv && b.dataset.p) {
      var f = document.createElement('span');
      f.className = 'float';
      f.textContent = '+' + b.dataset.p;
      b.appendChild(f);
      setTimeout(function () { f.remove(); }, 900);
      if (navigator.vibrate) try { navigator.vibrate(12); } catch (e) {}
    }
  });
  document.addEventListener('keydown', function (ev) {
    if ((ev.key === 'Enter' || ev.key === ' ') && ev.target.matches && ev.target.matches('li[data-tick]')) { ev.preventDefault(); ev.target.click(); }
  });
  $$('textarea[data-note]').forEach(function (t) {
    var tm;
    var commit = function () { S.set(t.dataset.note, t.value); };
    t.addEventListener('input', function () { clearTimeout(tm); tm = setTimeout(commit, 700); });
    t.addEventListener('blur', function () { clearTimeout(tm); commit(); });
  });

  function questPage() {
    var root = $('[data-quest]');
    if (!root) return;
    var tiers = JSON.parse(root.dataset.tiers), half = +root.dataset.half, mx = +root.dataset.max;
    var ready = false;
    var RULES = [
      [/first tuk-tuk/i, function (c) { return c.has(/tuk-tuk through the dawn/i); }],
      [/sunrise club/i, function (c) { return c.n([/tuk-tuk through the dawn/i, /sunrise on the river kwai/i, /monk on the dawn/i]) >= 2; }],
      [/temple runner/i, function (c) { return c.n([/all 344 steps/i, /khao pun cave/i, /tier 7/i, /big buddha/i]) >= 3; }],
      [/waterfall wizard/i, function (c) { return c.n([/tier 7/i, /fish nibble/i, /turquoise pool/i]) >= 3; }],
      [/river soul/i, function (c) { return c.n([/kayak/i, /stars/i]) >= 2; }],
      [/golden hour/i, function (c) { return c.cnt(/watch the sunset/i) >= 3; }],
      [/street-food/i, function (c) { return c.card('food') >= 8; }],
      [/7-eleven/i, function (c) { return c.card('seven') >= 8; }],
      [/thai talker/i, function (c) { return c.card('say', /all five/i) >= 5; }],
      [/secret keeper/i, function (c) { return c.card('secret') >= $$('[data-kind=secret] [data-tick]').length; }],
      [/perfect day/i, function (c) { return $$('.qc[data-kind=day]').some(function (x) { return x.dataset.done === '1'; }); }],
      [/halfway/i, function (c) { return c.score >= half; }]
    ];
    function ctx(score) {
      var items = $$('[data-tick][data-q]').map(function (b) { return { t: b.dataset.q, d: !!S.get(b.dataset.tick), kind: b.closest('.qc').dataset.kind }; });
      return {
        score: score,
        has: function (rx) { return items.some(function (i) { return i.d && rx.test(i.t); }); },
        cnt: function (rx) { return items.filter(function (i) { return i.d && rx.test(i.t); }).length; },
        n: function (rxs) { var s = this; return rxs.filter(function (r) { return s.has(r); }).length; },
        card: function (k, skip) { return items.filter(function (i) { return i.d && i.kind === k && !(skip && skip.test(i.t)); }).length; }
      };
    }
    function calc() {
      var total = 0;
      $$('.qc').forEach(function (c) {
        var e = 0, m = 0, d = 0, its = $$('[data-tick][data-q]', c);
        its.forEach(function (b) {
          var p = +b.dataset.p;
          m += p;
          if (S.get(b.dataset.tick)) { e += p; d++; }
        });
        total += e;
        c.dataset.done = d === its.length && its.length ? '1' : '0';
        var fg = $('.fg', c);
        if (fg) { var C = 2 * Math.PI * 18; fg.style.strokeDasharray = C; fg.style.strokeDashoffset = C * (1 - (m ? e / m : 0)); }
        var lab = $('.ring b', c); if (lab) lab.textContent = d + '/' + its.length;
        var pt = $('.cpts', c); if (pt) pt.textContent = e + ' / ' + m + ' pts';
      });
      $('#score').textContent = total;
      $('#bar').style.width = Math.min(100, (total / mx) * 100) + '%';
      var lvl = total <= parseInt(tiers[0][1].split(' to ')[1], 10) ? 0 : total <= parseInt(tiers[1][1].split(' to ')[1], 10) ? 1 : 2;
      $('#level').textContent = tiers[lvl][0];
      $$('.lv div').forEach(function (d, i) { d.classList.toggle('on', i === lvl); });
      var c = ctx(total), got = 0;
      $$('.bdg').forEach(function (b) {
        var rule = RULES.filter(function (r) { return r[0].test(b.dataset.t); })[0];
        if (rule) {
          var v = rule[1](c) ? 1 : 0;
          if (S.get(b.dataset.bd) !== v) {
            S.set(b.dataset.bd, v, v ? 'unlock' : 'lock');
            if (v && ready) toast('Badge unlocked: ' + b.dataset.t);
          }
        }
        var on = !!S.get(b.dataset.bd);
        b.classList.toggle('on', on);
        b.setAttribute('aria-pressed', on ? 'true' : 'false');
        if (on) got++;
      });
      $('#badges').textContent = got;
      applyFilter();
    }
    var filt = 'all';
    function today() {
      var t = bkk().date, m = /\d{4}-\d{2}-(\d{2})/.exec(t);
      return m ? parseInt(m[1], 10) : 0;
    }
    $$('.qc[data-kind]').forEach(function (c, i) {
      var h = $('header', c);
      h.setAttribute('role', 'button');
      h.tabIndex = 0;
      function ui() { h.setAttribute('aria-expanded', c.classList.contains('shut') ? 'false' : 'true'); }
      var d = today();
      if (d >= 5 && d <= 11 ? parseInt(c.dataset.dom, 10) !== d : i > 0) c.classList.add('shut');
      ui();
      h.onclick = function () { c.classList.toggle('shut'); ui(); };
      h.onkeydown = function (e) { if (e.key === 'Enter' || e.key === ' ') { e.preventDefault(); h.click(); } };
    });
    function applyFilter() {
      var td = today();
      $$('.qc').forEach(function (c) {
        var show = true;
        if (filt === 'today') show = c.dataset.kind === 'day' && parseInt(c.dataset.dom, 10) === td;
        else if (filt === 'food') show = c.dataset.kind === 'food';
        else if (filt === 'seven') show = c.dataset.kind === 'seven';
        else if (filt === 'bonus') show = c.dataset.kind === 'bonus' || c.dataset.kind === 'secret' || c.dataset.kind === 'say';
        else if (filt === 'done') show = c.dataset.done === '1';
        c.hidden = !show;
      });
      var any = $$('.qc').some(function (c) { return !c.hidden; });
      var e = $('#qempty'); if (e) e.hidden = any;
    }
    $$('[data-f]').forEach(function (b) {
      b.addEventListener('click', function () {
        filt = b.dataset.f;
        $$('[data-f]').forEach(function (x) { x.setAttribute('aria-pressed', x === b ? 'true' : 'false'); });
        applyFilter();
      });
    });
    document.addEventListener('click', function (ev) {
      var b = ev.target.closest && ev.target.closest('.bdg');
      if (b && !RULES.some(function (r) { return r[0].test(b.dataset.t); })) S.set(b.dataset.bd, S.get(b.dataset.bd) ? 0 : 1);
    });
    document.addEventListener('td-change', function () { paintTicks(); calc(); });
    paintTicks();
    calc();
    ready = true;
    if (today() && !$$('.qc:not([hidden])').length) { filt = 'all'; applyFilter(); }
  }

  function packPage() {
    var root = $('[data-pack]');
    if (!root) return;
    var only = false;
    function calc() {
      var all = $$('.pk', root), d = all.filter(function (b) { return S.get(b.dataset.tick); }).length;
      $('#pkn').textContent = d + ' of ' + all.length + ' packed';
      $('#pkb').style.width = (all.length ? (d / all.length) * 100 : 0) + '%';
      all.forEach(function (b) { b.hidden = only && !!S.get(b.dataset.tick); });
      $$('.pcard', root).forEach(function (c) {
        var left = $$('.pk', c).filter(function (b) { return !b.hidden; }).length;
        c.hidden = only && !left;
      });
    }
    var t = $('#only');
    if (t) t.addEventListener('click', function () { only = !only; t.setAttribute('aria-pressed', only ? 'true' : 'false'); calc(); });
    document.addEventListener('td-change', function () { paintTicks(); calc(); });
    paintTicks();
    calc();
  }

  function phrasesPage() {
    var q = $('#q');
    if (!q) return;
    var sec = '';
    function apply() {
      var v = q.value.trim().toLowerCase();
      $$('.pcard').forEach(function (c) {
        var vis = 0;
        $$('[data-s]', c).forEach(function (r) {
          var ok = (!v || r.dataset.s.indexOf(v) >= 0 || (c.dataset.title || '').indexOf(v) >= 0);
          r.hidden = !ok;
          if (ok) vis++;
        });
        var secOk = !sec || c.dataset.sec === sec;
        c.hidden = !vis || !secOk;
      });
      var any = $$('.pcard').some(function (c) { return !c.hidden; });
      $('#pempty').hidden = any;
    }
    q.addEventListener('input', apply);
    $$('[data-sec-f]').forEach(function (b) {
      b.addEventListener('click', function () {
        sec = b.dataset.secF;
        $$('[data-sec-f]').forEach(function (x) { x.setAttribute('aria-pressed', x === b ? 'true' : 'false'); });
        apply();
      });
    });
    apply();
  }

  function bkk() {
    var h = (location.hash || '').replace('#', '');
    var m = /^(\d{4}-\d{2}-\d{2})(?:T(\d{2}):(\d{2}))?$/.exec(h);
    if (m) return { date: m[1], mins: m[2] ? +m[2] * 60 + +m[3] : 12 * 60, fake: true };
    var p = {};
    new Intl.DateTimeFormat('en-CA', { timeZone: 'Asia/Bangkok', year: 'numeric', month: '2-digit', day: '2-digit', hour: '2-digit', minute: '2-digit', hourCycle: 'h23' }).formatToParts(new Date()).forEach(function (x) { p[x.type] = x.value; });
    return { date: p.year + '-' + p.month + '-' + p.day, mins: +p.hour * 60 + +p.minute };
  }

  var PIN = window.TDK.svg('pin');
  function clampNotes() {
    $$('.pg-today .tl .note, .pg-days .tl .note').forEach(function (n) {
      if (n.classList.contains('cl') || !n.offsetParent) return;
      n.classList.add('cl');
      if (n.scrollHeight <= n.clientHeight + 2) return;
      var b = document.createElement('button');
      b.className = 'more';
      b.textContent = 'More';
      b.setAttribute('aria-expanded', 'false');
      b.onclick = function () {
        var o = n.classList.toggle('open');
        b.textContent = o ? 'Less' : 'More';
        b.setAttribute('aria-expanded', o ? 'true' : 'false');
      };
      n.parentNode.insertBefore(b, n.nextSibling);
    });
  }

  function todayPage() {
    var host = $('#today');
    var D = pageData();
    if (!host || !D) return;
    var days = D.days, now = bkk(), idx = 0, msg = '';
    var first = days[0].date, last = days[days.length - 1].date;
    var exact = days.findIndex(function (d) { return d.date === now.date; });
    if (exact >= 0) idx = exact;
    else if (now.date < first) {
      idx = 0;
      var n = Math.ceil((Date.parse(first) - Date.parse(now.date)) / 864e5);
      msg = n + (n === 1 ? ' day' : ' days') + ' to go. Showing the first day.';
    } else if (now.date > last) {
      idx = days.length - 1;
      msg = 'The trip is over. Showing the last day.';
    }
    var live = exact >= 0;
    function tmin(t) {
      var m = /(\d{1,2}):(\d{2})/.exec(t || '');
      return m ? +m[1] * 60 + +m[2] : null;
    }
    function until(m) {
      var n = m - now.mins;
      if (!(n > 0)) return '';
      return ' in ' + (n < 60 ? n + ' min' : Math.floor(n / 60) + ' h' + (n % 60 ? ' ' + (n % 60) : ''));
    }
    function doneId(d, r) {
      return 'dn-' + d.date.slice(5) + '-' + (r.time + ' ' + r.what.replace(/<[^>]+>/g, '')).toLowerCase().replace(/[^a-z0-9]+/g, '-').replace(/^-|-$/g, '').slice(0, 48);
    }
    function timed(d) {
      return d.rows.map(function (r, i) { return { i: i, r: r, m: tmin(r.time) }; }).filter(function (x) { return x.m != null; }).sort(function (a, b) { return a.m - b.m; });
    }
    function pick(d) {
      var cur = null, next = null;
      timed(d).forEach(function (x) {
        var fin = S.get(doneId(d, x.r));
        if (x.m <= now.mins) cur = fin ? null : x;
        else if (!next && !fin) next = x;
      });
      return { cur: cur, next: next };
    }
    function span(n) { return n < 60 ? n + ' min' : Math.floor(n / 60) + ' h' + (n % 60 ? ' ' + (n % 60) + ' min' : ''); }
    function clock() { return ('0' + Math.floor(now.mins / 60)).slice(-2) + ':' + ('0' + now.mins % 60).slice(-2); }
    function prep(from) {
      var L = (D.prep || []).filter(function (p) { return p.from <= from && p.to >= from && !S.get(p.id); });
      var soon = (D.prep || []).filter(function (p) { return p.from > from && !S.get(p.id); });
      if (days[0].date <= from) { soon = []; L = L.sort(function (x, y) { return x.to < y.to ? -1 : 1; }).slice(0, 2); }
      if (!L.length && !soon.length) return '';
      return '<div class="todo"><h3>To do before ' + esc(days[0].date > from ? 'you go' : 'it is due') + '</h3>' + L.map(function (p) {
        return '<div class="tdi"><button class="nk" data-fin="' + p.id + '" aria-label="Mark done"><span class="bx"></span></button><div><b>' + esc(p.t) + '</b>' + (p.n ? '<span>' + esc(p.n) + '</span>' : '') + '</div>' + (p.u ? '<a class="btn sm" href="' + p.u + '" target="_blank" rel="noopener">Open</a>' : p.l ? '<a class="btn sm" href="' + TD.root + p.l + '">Open</a>' : '') + '</div>';
      }).join('') + soon.map(function (p) { return '<p class="note">' + esc(p.t) + ': <i>opens ' + (+p.from.slice(8)) + ' Dec</i></p>'; }).join('') + '</div>';
    }
    function quickAdd() {
      return '<div class="fa"><a class="btn sm" href="' + TD.root + 'spend/#add">' + window.TDK.svg('money') + 'Expense</a><a class="btn sm" href="' + TD.root + 'notes/#add">' + window.TDK.svg('note') + 'Note</a></div>';
    }
    function arc() {
      var a = 395, b = 1072, k = Math.max(0, Math.min(1, (now.mins - a) / (b - a))), up = now.mins >= a && now.mins <= b, x = 10 + 100 * k, y = 34 - 28 * Math.sin(Math.PI * k);
      return '<svg class="arc" viewBox="0 0 120 40" role="img" aria-label="' + (up ? 'Sunset about 17:52' : 'Sunrise about 06:35') + '"><path d="M10 34Q60 -22 110 34"/><path class="h" d="M2 34h116"/>' + (up ? '<circle cx="' + x + '" cy="' + (34 - 4 * 28 * k * (1 - k)) + '" r="4.5"/>' : '<circle class="m" cx="60" cy="18" r="4"/>') + '</svg>';
    }
    function focus(d) {
      var F = pick(d), c = F.cur, n = F.next, tm = days[idx + 1], t1 = tm && timed(tm)[0];
      var quiet = !c && n && n.m - now.mins > 45 && now.mins < 600, h = '<section class="focus" aria-label="Focus now"><div class="fh"><h2>Focus now</h2><span>' + clock() + ' Thai time</span>' + arc() + '</div>';
      var main = c || (quiet ? null : n);
      if (main) {
        var r = main.r, late = c && n && n.m - now.mins <= 15;
        if (c && n) { var pc = Math.max(2, Math.min(100, (now.mins - c.m) / (n.m - c.m) * 100)); h += '<div class="fp"><i style="width:' + pc + '%"></i></div>'; }
        h += '<div class="fm"><span class="soft"><svg viewBox="0 0 24 24">' + r.ic + '</svg></span><div><div class="fw">' + r.what + '</div><div class="ft">' + (c ? 'Since ' + esc(r.time) + (n ? ', ' + (late ? '<b>wrap up, ' : '') + span(n.m - now.mins) + ' left' + (late ? '</b>' : '') : '') : 'At ' + esc(r.time) + ', in ' + span(n.m - now.mins)) + '</div></div></div>';
        if (r.notes) h += '<div class="note">' + r.notes + '</div>';
        h += '<div class="acts">' + (r.url ? '<a class="btn sm fill" href="' + esc(r.url) + '" target="_blank" rel="noopener">Open in Maps</a>' : '') + (r.tel ? '<a class="btn sm" href="tel:' + esc(r.tel) + '">Call</a>' : '') + '<button class="btn sm" data-fin="' + doneId(d, r) + '">Done</button></div>';
      } else if (n) h += '<div class="fw">Rest. Nothing for ' + span(n.m - now.mins) + '.</div>';
      else if (timed(d).length) h += '<div class="fw">Nothing left on today\'s plan.</div>';
      else h += '<div class="fw">A free day.</div><div class="note">' + (d.rows[0] ? d.rows[0].what : '') + '</div>';
      if (n && main !== n) h += '<div class="fn"><b class="n">' + esc(n.r.time) + '</b><div>' + n.r.what + '</div><span>in ' + span(n.m - now.mins) + '</span></div>';
      if (t1 && (!n || now.mins >= 1080)) h += '<div class="fn"><b class="n">' + esc(t1.r.time) + '</b><div><i>' + (t1.m < 360 ? 'Early start tomorrow: ' : 'Tomorrow: ') + '</i>' + t1.r.what + '</div></div>';
      return h + quickAdd() + '</section>' + prep(now.date);
    }
    function actions(r) {
      var a = '';
      if (r.url) a += '<a class="btn sm" href="' + esc(r.url) + '" target="_blank" rel="noopener">Open in Maps</a>';
      if (r.tel) a += '<a class="btn sm" href="tel:' + esc(r.tel) + '">Call</a>';
      return a ? '<div class="acts">' + a + '</div>' : '';
    }
    function card(r, tag) {
      return '<div class="card now">' + (tag ? '<span class="tag">' + tag + '</span>' : '') + '<div class="tm">' + esc(r.time) + '</div><div class="what">' + r.what + '</div>' + (r.notes ? '<div class="note">' + r.notes + '</div>' : '') + actions(r) + '</div>';
    }
    function render() {
      var d = days[idx];
      var today = live && idx === exact, F = today ? pick(d) : null;
      var nowRow = F ? (F.cur ? F.cur.i : -1) : d.rows.length ? 0 : -1, nextRow = F && F.next ? F.next.i : -1;
      var h = '<div class="hero l-' + d.leg + '"><div class="k">Day ' + (idx + 1) + ' of ' + days.length + ' · ' + esc(d.label) + '</div><h1>' + esc(d.title) + '</h1>';
      h += '<p>' + esc(D.sun || '') + '</p>';
      h += '<div class="nav"><button id="pv" aria-label="Previous day" ' + (idx === 0 ? 'disabled style="opacity:.4"' : '') + '>' + window.TDK.svg('left') + '</button><button id="nx" aria-label="Next day" ' + (idx === days.length - 1 ? 'disabled style="opacity:.4"' : '') + '>' + window.TDK.svg('right') + '</button></div></div>';
      var edge = msg && idx === (now.date < first ? 0 : days.length - 1), head = h;
      h = '';
      var quick = '<nav class="quick" aria-label="Shortcuts"><a href="' + TD.root + 'days/#' + d.id.replace(' ', '') + '">Full day</a>' + (D.quick || []).map(function (x) { return '<a href="' + TD.root + x[0] + '">' + x[1] + '</a>'; }).join('') + '</nav>';
      if (edge) h += '<section class="focus"><div class="fh"><h2>' + (now.date < first ? 'Focus now' : 'Trip over') + '</h2><span>' + clock() + ' Thai time</span></div><div class="fw">' + esc(msg.split('. ')[0]) + '</div>' + (now.date < first ? '<div class="note" id="pkleft"></div>' : '') + quickAdd() + '</section>' + prep(now.date);
      h += '<div class="l-' + d.leg + '">' + (today || (edge) ? '' : head + quick);
      var extra = (today || edge) && D.dash ? window.TDK.rings(D.dash) : '';
      if (today || edge) h = window.TDK.mail() + h;
      h += today ? focus(d) : d.rows[0] ? card(d.rows[0], 'Starts') : '';
      if (today || edge) h += extra + quick + head;
      if (d.stay) {
        h += '<div class="card"><div class="k2">Tonight</div><div class="what">' + esc(d.stay.name) + '</div><div class="note">' + esc(d.stay.en || '') + '</div>';
        h += '<div class="acts">' + (d.stay.url ? '<a class="btn sm" href="' + esc(d.stay.url) + '" target="_blank" rel="noopener">Open in Maps</a>' : '') + (d.stay.th ? '<button class="btn sm fill" data-show="' + esc(d.stay.th) + '" data-e="Show this to the driver">Show to driver</button><button class="btn sm ghost" data-copy="' + esc(d.stay.th) + '">Copy Thai</button>' : '') + '</div></div>';
      }
      var rest = d.rows.some(function (r, i) { return i !== nowRow && i !== nextRow; });
      var lone = today && !timed(d).length && d.rows.length === 1;
      if (!lone) h += '<div class="sec"><h2>' + (today ? 'Rest of the day' : 'The day') + '</h2></div><div class="card flat">';
      if (!rest && !lone) h += '<div class="note">Nothing else planned.</div>';
      var past0 = '', pastN = 0;
      d.rows.forEach(function (r, i) {
        if (i === nowRow || i === nextRow || lone) return;
        var m = tmin(r.time), past = today && (S.get(doneId(d, r)) || (m != null && m < now.mins));
        var row = '<div class="tl' + (past ? ' past' : '') + '"><div class="tm">' + esc(r.time) + '<span class="soft"><svg viewBox="0 0 24 24">' + r.ic + '</svg></span></div><div><div class="what">' + r.what + '</div>' + (r.notes ? '<div class="note">' + r.notes + '</div>' : '') + (r.tel ? actions({ tel: r.tel }) : '') + '</div>' + (r.url ? '<a class="pin" href="' + esc(r.url) + '" target="_blank" rel="noopener" aria-label="Open in Maps">' + PIN + '</a>' : '') + '</div>';
        if (past) { past0 += row; pastN++; } else h += row;
      });
      if (rest && pastN && h.slice(-18) === '<div class="card flat">'.slice(-18)) h += '<div class="note">Nothing else planned.</div>';
      h += '</div>';
      if (pastN) h += '<details class="fold"><summary>Earlier today <small>· ' + pastN + '</small></summary><div class="in">' + past0 + '</div></details>';
      if (d.photos && d.photos.length) h += d.photos;
      h += '<div class="sec"><h2>Help</h2></div><div class="sosr"><a href="tel:1155">1155<small>Tourist police</small></a><a href="tel:1669">1669<small>Ambulance</small></a></div></div>';
      host.innerHTML = h;
      clampNotes();
      $('#pv').onclick = function () { if (idx > 0) { idx--; render(); scrollTo(0, 0); } };
      $('#nx').onclick = function () { if (idx < days.length - 1) { idx++; render(); scrollTo(0, 0); } };
      document.body.className = 'l-' + d.leg;
    }
    render();
    var loaded = now.date;
    setInterval(tickClock, 60000);
    document.addEventListener('visibilitychange', tickClock);
    function tickClock() {
      if (document.hidden) return;
      var n = bkk();
      if (n.date !== loaded) { location.reload(); return; }
      if (n.mins === now.mins) return;
      now = n;
      if (document.activeElement && host.contains(document.activeElement) && /INPUT|TEXTAREA/.test(document.activeElement.tagName)) return;
      if ((live && idx === exact) || msg) render();
    }
    host.addEventListener('click', function (ev) {
      var b = ev.target.closest('[data-fin]');
      if (!b) return;
      var id = b.dataset.fin;
      S.set(id, 1);
      undoBar(id);
    });
    function undoBar(id) {
      var t = $('#toast');
      clearTimeout(toastT);
      t.innerHTML = 'Marked done <button>Undo</button>';
      t.classList.add('show', 'act');
      $('button', t).onclick = function () { S.set(id, 0, 'undo'); t.classList.remove('show', 'act'); };
      toastT = setTimeout(function () { t.classList.remove('show', 'act'); }, 6000);
    }
    document.addEventListener('td-letters', render);
    document.addEventListener('td-change', function (e) { if (/^(dn|pr|lr|q|pk|nt-mood)-/.test(e.detail.id)) render(); });
    var sx = 0, sy = 0;
    host.addEventListener('touchstart', function (e) { sx = e.touches[0].clientX; sy = e.touches[0].clientY; }, { passive: true });
    host.addEventListener('touchend', function (e) {
      var dx = e.changedTouches[0].clientX - sx, dy = e.changedTouches[0].clientY - sy;
      if (Math.abs(dx) > 70 && Math.abs(dy) < 50) { if (dx < 0 && idx < days.length - 1) { idx++; } else if (dx > 0 && idx > 0) { idx--; } else return; render(); }
    }, { passive: true });
  }

  function daysPage() {
    var nav = $('.daynav');
    if (!nav) return;
    var links = $$('a', nav), secs = links.map(function (a) { return document.getElementById(a.getAttribute('href').slice(1)); });
    var now = bkk().date, cur = -1;
    function go(i, top) {
      if (i < 0 || i >= secs.length) return;
      cur = i;
      secs.forEach(function (s, j) { s.hidden = j !== i; });
      links.forEach(function (a, j) {
        a.classList.toggle('act', i === j);
        if (i === j) a.setAttribute('aria-current', 'true'); else a.removeAttribute('aria-current');
      });
      nav.scrollTo({ left: links[i].offsetLeft - nav.clientWidth / 2 + links[i].offsetWidth / 2 });
      $('#dprev').disabled = i === 0;
      $('#dnext').disabled = i === secs.length - 1;
      if (top) scrollTo({ top: 0, behavior: 'instant' });
      clampNotes();
    }
    function step(i) {
      go(i, true);
      history.replaceState(null, '', '#' + secs[cur].id);
    }
    links.forEach(function (a, i) { a.addEventListener('click', function (e) { e.preventDefault(); step(i); }); });
    $('#dprev').onclick = function () { step(cur - 1); };
    $('#dnext').onclick = function () { step(cur + 1); };
    window.TDday = function (el) { var i = secs.indexOf(el.closest('.day')); if (i >= 0) go(i, false); };
    var t = secs.findIndex(function (x) { return x.dataset.date === now; });
    go(t >= 0 ? t : 0, false);
  }

  function reveal() {
    var id = location.hash.slice(1), el = id && document.getElementById(id);
    if (!el || id === 'find') return;
    if (window.TDday && el.closest('.day')) window.TDday(el);
    var d = el.closest('details');
    if (d) d.open = true;
    var q = el.closest('.qc');
    if (q) q.classList.remove('shut');
    if (el.classList.contains('day')) { scrollTo({ top: 0, behavior: 'instant' }); return; }
    setTimeout(function () {
      el.scrollIntoView({ block: 'center', behavior: 'instant' });
      if (el.tagName === 'DIV' || el.tagName === 'SPAN') { el.classList.add('hit'); setTimeout(function () { el.classList.remove('hit'); }, 2200); }
      else el.scrollIntoView({ block: 'start', behavior: 'instant' });
    }, 60);
  }

  function finder() {
    var q = $('#find'), out = $('#found'), hubs = $('#hubs'), n = $('#finder-data');
    if (!q || !n) return;
    var E = JSON.parse(n.textContent), low = E.map(function (e) { return (e[2] + ' ' + e[3] + ' ' + e[4] + ' ' + e[5]).toLowerCase(); });
    function mark(t, ws) {
      var h = esc(t);
      ws.forEach(function (w) { h = h.replace(new RegExp('(' + esc(w).replace(/[.*+?^${}()|[\]\\]/g, '\\$&') + ')(?![^<]*>)', 'ig'), '<mark>$1</mark>'); });
      return h;
    }
    function run() {
      var v = q.value.trim().toLowerCase(), ws = v.split(/\s+/).filter(Boolean);
      hubs.hidden = v.length > 1;
      if (v.length < 2) { out.innerHTML = ''; return; }
      var r = [];
      E.forEach(function (e, i) {
        if (!ws.every(function (w) { return low[i].indexOf(w) >= 0; })) return;
        var t = e[2].toLowerCase();
        r.push([t.indexOf(v) === 0 ? 0 : t.indexOf(v) > 0 ? 1 : ws.every(function (w) { return t.indexOf(w) >= 0; }) ? 2 : 3, i]);
      });
      r.sort(function (a, b) { return a[0] - b[0] || a[1] - b[1]; });
      out.innerHTML = r.length ? '<p class="sub">' + r.length + (r.length === 1 ? ' result' : ' results') + (r.length > 40 ? ', first 40 shown' : '') + '</p>' + r.slice(0, 40).map(function (x) {
        var e = E[x[1]];
        return '<a class="res" href="' + TD.root + e[0] + '/#' + e[1] + '"><b>' + mark(e[2], ws.filter(function (w) { return w.length > 1; })) + '</b>' + (e[3] ? '<span>' + esc(e[3]) + '</span>' : '') + '<small>' + esc(e[5] + (e[4] ? ' / ' + e[4] : '')) + '</small></a>';
      }).join('') : '<div class="empty">Nothing found. Try one shorter word.</div>';
      try { sessionStorage.setItem('td26.q', q.value); } catch (e) {}
    }
    q.addEventListener('input', run);
    try { q.value = sessionStorage.getItem('td26.q') || ''; } catch (e) {}
    if (location.hash === '#find') q.focus();
    run();
  }

  function historyPage() {
    var host = $('#hist');
    if (!host) return;
    var D = pageData() || { labels: {} };
    var filt = 'all', seen = {};
    function fmtV(e, v) {
      if (/^(jn|ln|exs?)-/.test(e.id)) { if (!v) return 'empty'; try { var o = JSON.parse(v); return e.k === 'expense' ? '฿' + Math.round(o.b) + (o.x ? ' ' + o.x : '') : String(o.x).slice(0, 60) + (o.f ? ' (done)' : ''); } catch (x) { return ''; } }
      if (e.k === 'note') return v ? '"' + String(v).slice(0, 60) + '"' : 'empty';
      return v ? 'done' : 'not done';
    }
    function render() {
      var list = S.ev.slice().sort(function (a, b) { return b.t - a.t; }).filter(function (e) { return filt === 'all' || e.k === filt; });
      var recent = {};
      S.ev.slice().sort(function (a, b) { return b.t - a.t; }).slice(0, 20).forEach(function (e) { recent[e.e] = 1; });
      if (!list.length) { host.innerHTML = '<div class="empty">Nothing yet. Ticks, notes and badges will appear here.</div>'; return; }
      var h = '', cur = '';
      list.forEach(function (e) {
        var d = new Intl.DateTimeFormat('en-GB', { timeZone: 'Asia/Bangkok', weekday: 'short', day: 'numeric', month: 'short' }).format(new Date(e.t));
        if (d !== cur) { cur = d; h += '<div class="dg">' + esc(d) + '</div>'; }
        var tm = new Intl.DateTimeFormat('en-GB', { timeZone: 'Asia/Bangkok', hour: '2-digit', minute: '2-digit' }).format(new Date(e.t));
        var undo = recent[e.e] && S.get(e.id) === e.n ? '<button class="btn sm ghost" data-undo="' + e.e + '">Undo</button>' : '';
        var act = e.a === 'unlock' ? 'Badge unlocked' : e.a === 'lock' ? 'Badge locked' : e.a === 'undo' ? 'Undone' : e.a === 'restore' ? 'Restored' : e.k === 'note' ? 'Note' : e.k === 'expense' ? (e.n ? (e.o ? 'Changed' : 'Added') : 'Deleted') : e.n ? 'Ticked' : 'Unticked';
        h += '<div class="ev"><div class="tm">' + tm + '</div><div><div class="what">' + act + ': ' + esc(D.labels[e.id] || (/^exs?-/.test(e.id) ? 'Expense' : /^jn-/.test(e.id) ? 'Note' : /^l[nr]-/.test(e.id) ? 'Letter' : /^(dn|pr)-/.test(e.id) ? e.id.replace(/^(dn|pr)-/, '').replace(/-/g, ' ') : e.id)) + '</div><div class="dv">' + esc(e.dv || '') + ' · ' + e.k + '</div><div class="diff">' + esc(fmtV(e, e.o)) + ' → ' + esc(fmtV(e, e.n)) + '</div></div><div class="acts">' + undo + '<button class="btn sm ghost" data-rest="' + e.e + '">Restore to here</button></div></div>';
      });
      host.innerHTML = h;
    }
    host.addEventListener('click', function (ev) {
      var b = ev.target.closest('button');
      if (!b) return;
      if (b.dataset.undo) { toast(S.undo(b.dataset.undo) ? 'Undone' : 'Cannot undo, changed since'); render(); }
      if (b.dataset.rest) {
        if (b.dataset.armed) { var n = S.restore(b.dataset.rest); toast('Restored ' + n + ' items'); render(); }
        else { b.dataset.armed = '1'; b.textContent = 'Tap again to confirm'; setTimeout(function () { b.dataset.armed = ''; b.textContent = 'Restore to here'; }, 4000); }
      }
    });
    $$('[data-hf]').forEach(function (b) {
      b.addEventListener('click', function () {
        filt = b.dataset.hf;
        $$('[data-hf]').forEach(function (x) { x.setAttribute('aria-pressed', x === b ? 'true' : 'false'); });
        render();
      });
    });
    var dv = $('#devname');
    function dvUi() { if (dv) dv.textContent = device(); }
    $$('[data-setdev]').forEach(function (b) { b.addEventListener('click', function () { ls(P + 'device', b.dataset.setdev); dvUi(); toast('This is ' + b.dataset.setdev); }); });
    dvUi();
    var ex = $('#exp');
    if (ex) ex.addEventListener('click', function () {
      var name = 'thailand-' + TD.site + '-progress-' + new Date().toISOString().slice(0, 10) + '.json';
      var blob = new Blob([JSON.stringify(S.dump(), null, 1)], { type: 'application/json' });
      var file = window.File ? new File([blob], name, { type: 'application/json' }) : null;
      if (file && navigator.canShare && navigator.canShare({ files: [file] })) navigator.share({ files: [file], title: name }).catch(function () {});
      else {
        var a = document.createElement('a');
        a.href = URL.createObjectURL(blob);
        a.download = name;
        document.body.appendChild(a);
        a.click();
        a.remove();
      }
    });
    var im = $('#imp');
    if (im) im.addEventListener('change', function () {
      var f = im.files[0];
      if (!f) return;
      f.text().then(function (t) {
        var d = JSON.parse(t);
        if (!d.state) throw new Error('bad');
        var n = S.load(d);
        toast('Imported ' + n + ' items');
        render();
      }).catch(function () { toast('That file is not a backup'); });
      im.value = '';
    });
    var sy = $('#syncnow');
    if (sy) sy.addEventListener('click', function () { sync.on ? sync.run().then(render) : toast('Sync is off on this build'); });
    var st = $('#syncstate');
    function stUi() { if (st) st.textContent = sync.state(); }
    stUi();
    document.addEventListener('td-synced', stUi);
    document.addEventListener('td-change', stUi);
    document.addEventListener('td-change', render);
    render();
  }

  function herPage() {
    var host = $('#herp');
    if (!host) return;
    var D = pageData();
    function draw(rows, evs) {
      var st = {};
      rows.forEach(function (r) { st[r.id] = NOTE.test(r.id) ? r.note || '' : r.done ? 1 : 0; });
      var score = 0, done = 0, tot = 0;
      D.cards.forEach(function (c) {
        var e = 0, n = 0;
        c.items.forEach(function (i) { tot++; if (st[i.id]) { e += i.p; n++; done++; } });
        score += e;
        c.e = e; c.n = n;
      });
      var h = '<div class="score l-rose"><div class="n">' + score + '</div><div class="l"><b>of ' + D.max + ' points</b><small>' + done + ' of ' + tot + ' quests</small></div></div>';
      var got = D.badges.filter(function (b) { return st[b.id]; });
      h += '<div class="sec"><h2>Badges (' + got.length + ' of ' + D.badges.length + ')</h2></div><div class="card flat">' + (got.length ? got.map(function (b) { return '<span class="chip" style="margin:3px">' + esc(b.t) + '</span>'; }).join('') : '<span class="note">None yet.</span>') + '</div>';
      h += '<div class="sec"><h2>By card</h2></div>';
      D.cards.forEach(function (c) { h += '<div class="card l-verm" style="--leg:' + esc(c.color) + '"><b>' + esc(c.label + ' ' + c.title) + '</b><div class="note">' + c.n + ' of ' + c.items.length + ' · ' + c.e + ' pts</div></div>'; });
      var notes = Object.keys(st).filter(function (k) { return NOTE.test(k) && st[k]; });
      if (notes.length) {
        h += '<div class="sec"><h2>Her notes</h2></div>';
        notes.forEach(function (k) { h += '<div class="card flat"><div class="k2">' + esc(D.labels[k] || k) + '</div>' + esc(st[k]) + '</div>'; });
      }
      var last = evs.slice(0, 15);
      if (last.length) {
        h += '<div class="sec"><h2>Latest changes</h2></div><div class="card flat">';
        last.forEach(function (e) {
          var tm = new Intl.DateTimeFormat('en-GB', { timeZone: 'Asia/Bangkok', weekday: 'short', hour: '2-digit', minute: '2-digit' }).format(new Date(e.t));
          h += '<div class="ev"><div class="tm">' + tm + '</div><div><div class="what">' + esc(D.labels[e.id] || (/^lr-/.test(e.id) ? 'Opened a letter' : e.id)) + '</div><div class="dv">' + esc(e.dv) + '</div></div></div>';
        });
        h += '</div>';
      }
      host.innerHTML = h;
    }
    if (!sync.on) {
      host.innerHTML = '<div class="card flat"><b>Sync is off.</b><p class="note">Her ticks only reach this phone once the shared sync is switched on. Until then her progress stays on her phone.</p></div>';
      return;
    }
    function load() { sync.pullRaw(TD.herApp).then(function (r) { ls(P + 'her.cache', JSON.stringify(r)); draw(r.rows, r.events); }).catch(function () { if (!J(P + 'her.cache', null)) host.innerHTML = '<div class="empty">Could not load her progress. Check the connection.</div>'; }); }
    var saved = J(P + 'her.cache', null);
    if (saved) draw(saved.rows, saved.events);
    load();
    setInterval(function () { if (!document.hidden) load(); }, 120000);
    document.addEventListener('visibilitychange', function () { if (!document.hidden) load(); });
  }

  paintTicks();
  questPage();
  packPage();
  phrasesPage();
  todayPage();
  daysPage();
  clampNotes();
  finder();
  reveal();
  addEventListener('hashchange', reveal);
  historyPage();
  herPage();
  if (!$('[data-quest]') && !$('[data-pack]')) document.addEventListener('td-change', paintTicks);
})();
