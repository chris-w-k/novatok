/* The feed: cards, gestures, tasks, the game layer, settings and the tester panel. */
(function () {
  'use strict';

  var cfg = CONFIG;
  var KEY = 'novatok.v1';
  var LANG_NAMES = { en: 'English', es: 'Español' };
  /* The button under a subtitle, in the first language of the user. */
  var TR_LABEL = { en: 'See translation', es: 'Ver traducción' };
  var ITEM = {}, PERSONA = {}, PLACE = {};
  /* In unit mode the feed has the words and their pattern sentences ("This is my dog."). */
  var POOL = cfg.unit ? ALL_ITEMS : ITEMS;
  POOL.forEach(function (i) { ITEM[i.id] = i; });
  /* THE LANGUAGE TO LEARN
     The user learns English or Spanish. Each language has its own clips of
     the same words. The help language is the other one of the two. */
  var CLIP_SETS = { en: { clips: CLIPS, real: REAL_CLIPS }, es: { clips: CLIPS_ES, real: REAL_CLIPS_ES } };
  /* With no placeholders, the feed has only the words with a real clip, and only their real clips. */
  function isVideo(c) { return c.type === 'video'; }
  function feedOf(lang) {
    var set = CLIP_SETS[lang], items, clips = {};
    items = cfg.placeholders && lang === 'en' ? ITEMS : POOL.filter(function (i) { return (set.clips[i.id] || []).some(isVideo); });
    items.forEach(function (i) { clips[i.id] = cfg.placeholders && lang === 'en' ? set.clips[i.id] : set.clips[i.id].filter(isVideo); });
    return { items: items, clips: clips, real: set.real };
  }
  /* A language is in the feed when it has clips. */
  var LEARN = ['en', 'es'].filter(function (l) { return feedOf(l).items.length > 0; });
  var FEED_ITEMS = [], FEED_CLIPS = {}, FEED_REAL = [];
  function useLanguage(lang) {
    var f = feedOf(lang);
    FEED_ITEMS = f.items; FEED_CLIPS = f.clips; FEED_REAL = f.real;
    MIC.setLanguage(lang);
  }
  /* The word of an item in the language that the user learns, the part of a
     phrase that shows in yellow, and the help language. */
  function word(item) { return item[settings.learn] || item.en; }
  function keyOf(item) { return settings.learn === 'en' ? item.key : item['key_' + settings.learn]; }
  function helpLang() { return settings.learn === 'en' ? 'es' : 'en'; }
  PERSONAS.forEach(function (p, n) { p.n = n; PERSONA[p.id] = p; });
  PLACES.forEach(function (p) { PLACE[p.id] = p; });

  function $(id) { return document.getElementById(id); }
  function el(tag, cls, text) {
    var n = document.createElement(tag);
    if (cls) n.className = cls;
    if (text != null) n.textContent = text;
    return n;
  }

  /* Icons are fixed strings from this file, never data. */
  var ICONS = {
    sliders: '<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2.2" stroke-linecap="round"><path d="M4 7h9M19 7h1M4 17h1M11 17h9"/><circle cx="16" cy="7" r="2.4"/><circle cx="8" cy="17" r="2.4"/></svg>',
    close: '<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2.4" stroke-linecap="round"><path d="M6 6l12 12M18 6L6 18"/></svg>',
    cross: '<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="3.4" stroke-linecap="round"><path d="M6 6l12 12M18 6L6 18"/></svg>',
    check: '<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="3.4" stroke-linecap="round" stroke-linejoin="round"><path d="M4.5 12.5l5 5L19.5 7"/></svg>',
    heart: '<svg class="heart" viewBox="0 0 24 24" fill="currentColor"><path d="M12 21.35l-1.45-1.32C5.4 15.36 2 12.28 2 8.5 2 5.42 4.42 3 7.5 3c1.74 0 3.41.81 4.5 2.09C13.09 3.81 14.76 3 16.5 3 19.58 3 22 5.42 22 8.5c0 3.78-3.4 6.86-8.55 11.54L12 21.35z"/></svg>',
    comment: '<svg viewBox="0 0 24 24" fill="currentColor"><path d="M12 3C6.5 3 2 6.6 2 11c0 2.4 1.3 4.5 3.4 6L4.5 21l4.3-2.2c1 .2 2.1.4 3.2.4 5.5 0 10-3.6 10-8.1S17.5 3 12 3z"/></svg>',
    share: '<svg viewBox="0 0 24 24" fill="currentColor"><path d="M14 4l8 7.5-8 7.5v-4.6C8.5 14.4 5 16 2.5 20c.6-5.6 3.6-10.6 11.5-11.4V4z"/></svg>',
    speaker: '<svg viewBox="0 0 24 24" fill="currentColor"><path d="M3 9.5v5h4l5 4.5V5L7 9.5H3z"/><path d="M15.5 8.5a5 5 0 0 1 0 7M18 6a8.5 8.5 0 0 1 0 12" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round"/></svg>',
    mic: '<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2.2" stroke-linecap="round" stroke-linejoin="round"><rect x="9" y="3" width="6" height="11" rx="3" fill="currentColor"/><path d="M5.5 11.5a6.5 6.5 0 0 0 13 0M12 18v3"/></svg>',
    picture: '<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2.2" stroke-linecap="round" stroke-linejoin="round"><rect x="3" y="4.5" width="18" height="15" rx="3"/><circle cx="9" cy="10" r="1.6" fill="currentColor"/><path d="M4 17l5-4.5 3.5 3 3-2.5L20 17"/></svg>',
    up: '<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="3" stroke-linecap="round" stroke-linejoin="round"><path d="M6 13l6-6 6 6M6 19l6-6 6 6"/></svg>',
    shield: '<svg viewBox="0 0 24 24" fill="currentColor"><path d="M12 2.5l8 3v6c0 5-3.4 8.6-8 10-4.6-1.4-8-5-8-10v-6l8-3z"/></svg>',
    globe: '<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round"><circle cx="12" cy="12" r="9"/><path d="M3 12h18M12 3c3 3.2 3 14.8 0 18M12 3c-3 3.2-3 14.8 0 18"/></svg>',
    star: '<svg viewBox="0 0 24 24" fill="currentColor" stroke="currentColor" stroke-width="1.6" stroke-linejoin="round"><path d="M12 2.6l2.8 6 6.5.8-4.8 4.5 1.3 6.5L12 17.2l-5.8 3.2 1.3-6.5L2.7 9.4l6.5-.8z"/></svg>'
  };
  function icon(name) { var s = document.createElement('span'); s.innerHTML = ICONS[name]; return s.firstChild; }

  var store = {
    get: function () { try { return JSON.parse(localStorage.getItem(KEY)) || {}; } catch (e) { return {}; } },
    set: function (v) { try { localStorage.setItem(KEY, JSON.stringify(v)); } catch (e) {} },
    clear: function () { try { localStorage.removeItem(KEY); } catch (e) {} }
  };

  /* ---------- sound effects and vibration ---------- */

  var SFX = (function () {
    var ctx = null, on = true;
    function unlock() {
      try {
        var AC = window.AudioContext || window.webkitAudioContext;
        ctx = ctx || (AC ? new AC() : null);
        if (ctx && ctx.state === 'suspended') ctx.resume();
      } catch (e) { ctx = null; }
    }
    function tone(freq, at, dur, type, vol) {
      if (!ctx || !on) return;
      try {
        var o = ctx.createOscillator(), g = ctx.createGain(), t = ctx.currentTime + at;
        o.type = type || 'square'; o.frequency.value = freq;
        g.gain.setValueAtTime(0.0001, t);
        g.gain.exponentialRampToValueAtTime(vol || 0.07, t + 0.012);
        g.gain.exponentialRampToValueAtTime(0.0001, t + dur);
        o.connect(g); g.connect(ctx.destination);
        o.start(t); o.stop(t + dur + 0.03);
      } catch (e) {}
    }
    return {
      unlock: unlock,
      set: function (v) { on = !!v; },
      good: function () { tone(660, 0, 0.09); tone(990, 0.08, 0.15); },
      bad: function () { tone(170, 0, 0.24, 'sawtooth', 0.06); },
      power: function () { [523, 659, 784, 1047].forEach(function (f, i) { tone(f, i * 0.07, 0.13); }); },
      swipe: function () { tone(320, 0, 0.04, 'triangle', 0.03); },
      /* The round is complete: a short tune. A run up, two steps, then a
         chord that stays, with a bass note and some high notes on top. */
      fanfare: function () {
        [523.25, 659.25, 783.99, 1046.5].forEach(function (f, i) { tone(f, i * 0.1, 0.17, 'square', 0.06); });
        tone(880, 0.56, 0.13, 'square', 0.06); tone(987.77, 0.68, 0.13, 'square', 0.06);
        [1046.5, 1318.51, 1567.98].forEach(function (f) { tone(f, 0.8, 1.25, 'triangle', 0.075); });
        tone(1046.5, 0.8, 0.5, 'square', 0.04);
        tone(130.81, 0.8, 1.1, 'sawtooth', 0.05); tone(261.63, 0.8, 1.1, 'triangle', 0.06);
        [2093, 2637.02, 3135.96, 4186.01, 3135.96, 2637.02].forEach(function (f, i) { tone(f, 1.0 + i * 0.075, 0.12, 'sine', 0.035); });
      },
      star: function (n) { var f = 783.99 * Math.pow(1.2599, n); tone(f, 0, 0.14, 'triangle', 0.08); tone(f * 2, 0.03, 0.18, 'sine', 0.045); },
      tick: function () { tone(1400, 0, 0.03, 'square', 0.02); }
    };
  })();
  function buzz(pattern) { try { if (navigator.vibrate) navigator.vibrate(pattern); } catch (e) {} }

  /* ---------- the NovaPals webview handoff ----------
     The same contract as the earlier webview prototypes: one JSON message
     when the first screen is ready. It is sent only inside the app.
     "End" is not sent, because v0 has no finish line. */
  var BRIDGE = {
    ready: function () {
      var rn = window.ReactNativeWebView;
      if (!rn || typeof rn.postMessage !== 'function') return;
      function send() { try { rn.postMessage(JSON.stringify({ type: 'NovaPals.Prototype.Start' })); } catch (e) {} }
      send(); setTimeout(send, 1200); setTimeout(send, 3500);
    }
  };

  /* ---------- analytics: one function for all events ----------
     v0 writes to the console and to the tester panel. PostHog goes here later. */
  var LOG = [];
  function track(event, props) {
    var row = { event: event, at: Date.now() };
    if (props) Object.keys(props).forEach(function (k) { if (props[k] !== undefined) row[k] = props[k]; });
    LOG.push(row);
    if (LOG.length > 400) LOG.shift();
    try { console.log('[novatok]', event, JSON.stringify(props || {})); } catch (e) {}
    scheduleTester();
  }
  window.NOVATOK = window.WOZZIT = { log: LOG };       // the clip states are added below (WOZZIT is the old name: the test tools use it)

  /* ---------- state ---------- */

  var settings, engine;
  var session = { micOff: false, exposures: 0, sayHints: 0 };
  var history = [], pos = -1;
  var started = false, animating = false, sheetOpen = false;
  var current = null, currentNode = null;
  var stack = $('stack');

  /* SAVED PROGRESS
     The device keeps the settings, and the progress for each language that
     the user learns: the word states, the open unit and the best score. The
     start screen has two buttons. "Tap to start" starts from zero, and that
     replaces the progress of that language. "Tap to continue" continues from
     the last session. The progress is written only after the user starts:
     the feed that waits behind the start screen is not progress. */
  var engineLang = 'en';       // the language of the engine that runs now
  /* 'course': the units. 'random': "Give me random content" on the start
     screen: all words and phrases in random order, with no units. The random
     mode does not read or change the saved progress. */
  var mode = 'course';
  var RANDOM_CFG = Object.assign({}, cfg, { unit: null, spot: null, introOrder: false, levelUpStreak: 0, randomOrder: true,
    newChance: cfg.random.newChance, maxWaiting: cfg.random.maxWaiting });
  function persist() {
    var data = store.get();
    data.settings = settings;
    delete data.engine;        // the place of the progress in an earlier version
    /* Not before the first answer: a tap on "Tap to start" by mistake does
       not remove the saved progress at once. */
    if (cfg.keepProgress && started && engine && mode === 'course' && engine.stats().life.answers > 0) {
      data.progress = data.progress || {};
      data.progress[engineLang] = engine.save();
      data.best = data.best || {};
      data.best[engineLang] = Math.max(data.best[engineLang] || 0, engine.stats().best);
    }
    store.set(data);
  }
  /* The saved progress for a language, or null. */
  function progressOf(lang) {
    if (!cfg.keepProgress) return null;
    var p = (store.get().progress || {})[lang];
    return p && p.v === 1 && p.items && p.card > 0 ? p : null;
  }

  function hash(str) {
    var h = 2166136261;
    for (var i = 0; i < str.length; i++) { h ^= str.charCodeAt(i); h = Math.imul(h, 16777619); }
    return h >>> 0;
  }
  function compact(n) { return n >= 1000 ? (Math.round(n / 100) / 10) + 'K' : String(n); }
  function clipSeconds(item, clip) { return clip.seconds || (item.type === 'phrase' ? cfg.clip.phraseSeconds : cfg.clip.wordSeconds); }
  function lenClass(text) { return text.length <= 7 ? 's' : (text.length <= 13 ? 'm' : 'l'); }
  function pct(part, whole) { return whole > 0 ? Math.round(100 * part / whole) + '%' : 'no data'; }

  /* ---------- real clips ----------
     One video element plays all the clips. A phone lets a page play sound
     only after a tap, and it remembers that for the element that played. So
     the start button plays a silent clip on this element, and the element
     can then play each clip with sound. If the browser still refuses, the
     clip plays with no sound and a chip asks for one tap. */
  var SILENT = 'data:video/mp4;base64,AAAAIGZ0eXBpc29tAAACAGlzb21pc28yYXZjMW1wNDEAAAWcbW9vdgAAAGxtdmhkAAAAAAAAAAAAAAAAAAAD6AAAAMgAAQAAAQAAAAAAAAAAAAAAAAEAAAAAAAAAAAAAAAAAAAABAAAAAAAAAAAAAAAAAABAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAwAAAmF0cmFrAAAAXHRraGQAAAADAAAAAAAAAAAAAAABAAAAAAAAAMgAAAAAAAAAAAAAAAAAAAAAAAEAAAAAAAAAAAAAAAAAAAABAAAAAAAAAAAAAAAAAABAAAAAABAAAAAQAAAAAAAkZWR0cwAAABxlbHN0AAAAAAAAAAEAAADIAAAAAAABAAAAAAHZbWRpYQAAACBtZGhkAAAAAAAAAAAAAAAAAAAoAAAACABVxAAAAAAALWhkbHIAAAAAAAAAAHZpZGUAAAAAAAAAAAAAAABWaWRlb0hhbmRsZXIAAAABhG1pbmYAAAAUdm1oZAAAAAEAAAAAAAAAAAAAACRkaW5mAAAAHGRyZWYAAAAAAAAAAQAAAAx1cmwgAAAAAQAAAURzdGJsAAAAwHN0c2QAAAAAAAAAAQAAALBhdmMxAAAAAAAAAAEAAAAAAAAAAAAAAAAAAAAAABAAEABIAAAASAAAAAAAAAABFUxhdmM2MC4zMS4xMDIgbGlieDI2NAAAAAAAAAAAAAAAGP//AAAANmF2Y0MBZAAK/+EAGWdkAAqscgRewEQAAAMABAAAAwBQPEiWEYABAAZo6EOyyLD9+PgAAAAAEHBhc3AAAAABAAAAAQAAABRidHJ0AAAAAAAAcogAAHKIAAAAGHN0dHMAAAAAAAAAAQAAAAIAAAQAAAAAFHN0c3MAAAAAAAAAAQAAAAEAAAAcc3RzYwAAAAAAAAABAAAAAQAAAAEAAAABAAAAHHN0c3oAAAAAAAAAAAAAAAIAAALRAAAADAAAABhzdGNvAAAAAAAAAAIAAAXhAAAIvgAAAmV0cmFrAAAAXHRraGQAAAADAAAAAAAAAAAAAAACAAAAAAAAALoAAAAAAAAAAAAAAAEBAAAAAAEAAAAAAAAAAAAAAAAAAAABAAAAAAAAAAAAAAAAAABAAAAAAAAAAAAAAAAAAAAkZWR0cwAAABxlbHN0AAAAAAAAAAEAAAC6AAAEAAABAAAAAAHdbWRpYQAAACBtZGhkAAAAAAAAAAAAAAAAAABWIgAAFABVxAAAAAAALWhkbHIAAAAAAAAAAHNvdW4AAAAAAAAAAAAAAABTb3VuZEhhbmRsZXIAAAABiG1pbmYAAAAQc21oZAAAAAAAAAAAAAAAJGRpbmYAAAAcZHJlZgAAAAAAAAABAAAADHVybCAAAAABAAABTHN0YmwAAAB+c3RzZAAAAAAAAAABAAAAbm1wNGEAAAAAAAAAAQAAAAAAAAAAAAEAEAAAAABWIgAAAAAANmVzZHMAAAAAA4CAgCUAAgAEgICAF0AVAAAAAAA+gAAABPoFgICABROIVuUABoCAgAECAAAAFGJ0cnQAAAAAAAA+gAAABPoAAAAYc3R0cwAAAAAAAAABAAAABQAABAAAAAA0c3RzYwAAAAAAAAADAAAAAQAAAAEAAAABAAAAAgAAAAMAAAABAAAAAwAAAAEAAAABAAAAKHN0c3oAAAAAAAAAAAAAAAUAAAAVAAAABAAAAAQAAAAEAAAABAAAABxzdGNvAAAAAAAAAAMAAAXMAAAIsgAACMoAAAAac2dwZAEAAAByb2xsAAAAAgAAAAH//wAAABxzYmdwAAAAAHJvbGwAAAABAAAABQAAAAEAAABidWR0YQAAAFptZXRhAAAAAAAAACFoZGxyAAAAAAAAAABtZGlyYXBwbAAAAAAAAAAAAAAAAC1pbHN0AAAAJal0b28AAAAdZGF0YQAAAAEAAAAATGF2ZjYwLjE2LjEwMAAAAAhmcmVlAAADCm1kYXTeAgBMYXZjNjAuMzEuMTAyAAIwQA4AAAK9BgX//7ncRem95tlIt5Ys2CDZI+7veDI2NCAtIGNvcmUgMTY0IHIzMTA4IDMxZTE5ZjkgLSBILjI2NC9NUEVHLTQgQVZDIGNvZGVjIC0gQ29weWxlZnQgMjAwMy0yMDIzIC0gaHR0cDovL3d3dy52aWRlb2xhbi5vcmcveDI2NC5odG1sIC0gb3B0aW9uczogY2FiYWM9MSByZWY9MTYgZGVibG9jaz0xOjA6MCBhbmFseXNlPTB4MzoweDEzMyBtZT11bWggc3VibWU9MTAgcHN5PTEgcHN5X3JkPTEuMDA6MC4wMCBtaXhlZF9yZWY9MSBtZV9yYW5nZT0yNCBjaHJvbWFfbWU9MSB0cmVsbGlzPTIgOHg4ZGN0PTEgY3FtPTAgZGVhZHpvbmU9MjEsMTEgZmFzdF9wc2tpcD0xIGNocm9tYV9xcF9vZmZzZXQ9LTIgdGhyZWFkcz0xIGxvb2thaGVhZF90aHJlYWRzPTEgc2xpY2VkX3RocmVhZHM9MCBucj0wIGRlY2ltYXRlPTEgaW50ZXJsYWNlZD0wIGJsdXJheV9jb21wYXQ9MCBzdGl0Y2hhYmxlPTEgY29uc3RyYWluZWRfaW50cmE9MCBiZnJhbWVzPTggYl9weXJhbWlkPTIgYl9hZGFwdD0yIGJfYmlhcz0wIGRpcmVjdD0zIHdlaWdodGI9MSBvcGVuX2dvcD0wIHdlaWdodHA9MiBrZXlpbnQ9MjUwIGtleWludF9taW49MTAgc2NlbmVjdXQ9NDAgaW50cmFfcmVmcmVzaD0wIHJjX2xvb2thaGVhZD02MCByYz1jcmYgbWJ0cmVlPTEgY3JmPTQwLjAgcWNvbXA9MC42MCBxcG1pbj0wIHFwbWF4PTY5IHFwc3RlcD00IGlwX3JhdGlvPTEuNDAgYXE9MToxLjAwAIAAAAAMZYiBAH/+wHeBS0StARggBwEYIAcBGCAHAAAACEGaCC2K/6uAARggBw==';
  var player = document.createElement('video');
  player.className = 'player';
  player.preload = 'auto';
  player.playsInline = true;
  player.setAttribute('playsinline', '');
  var soundBlocked = false;

  /* A clip is fetched one time and kept in memory, so that it starts at once.
     The page fetches all real clips in the background from the moment it
     opens: first the clips of the next cards, then the others. */
  var CLIP = {}, warmQueue = [], warmBusy = 0, posters = [];
  var clipStats = { shown: 0, starts: [], slow: 0, voice: 0, swapped: 0, nextFetched: 0, nextReady: 0, nextSeen: 0 };
  function clipRec(src) { return CLIP[src] || (CLIP[src] = { state: 'idle', url: null, promise: null, ms: 0, kb: 0 }); }
  function clipReady(src) { return !!CLIP[src] && CLIP[src].state === 'ready'; }
  function fetchClip(src, urgent) {
    var r = clipRec(src);
    if (r.promise) return r.promise;
    var t0 = performance.now();
    r.state = 'loading';
    r.promise = fetch(src, { priority: urgent ? 'high' : 'low' })
      .then(function (res) { if (!res.ok) throw new Error(String(res.status)); return res.blob(); })
      .then(function (b) {
        r.url = URL.createObjectURL(b);
        r.state = 'ready';
        r.ms = Math.round(performance.now() - t0);
        r.kb = Math.round(b.size / 1024);
        scheduleTester();
        return r.url;
      })
      .catch(function (e) {
        /* The fetch failed: the video element loads the file itself. */
        r.url = src;
        r.state = 'direct';
        r.fails = (r.fails || 0) + 1;
        track('clip_fetch_failed', { clip: src.replace(/^.*\//, ''), why: String(e && e.message || e).slice(0, 60), tries: r.fails });
        /* Two more tries, later. */
        if (r.fails < 3) setTimeout(function () { if (r.state === 'direct') { r.promise = null; r.state = 'idle'; warm([src], false); } }, 5000 * r.fails);
        return src;
      })
      .then(function (url) { clipProgress(); return url; });
    return r.promise;
  }
  /* The start screen says how many real clips are ready. */
  function clipProgress() {
    var n = $('clipLoad');
    if (!n || !FEED_REAL.length) return;
    var done = FEED_REAL.filter(function (c) { return clipReady(srcOf(c)); }).length;
    n.textContent = done < FEED_REAL.length ? 'Real clips ready: ' + pct(done, FEED_REAL.length) : 'All real clips are ready';
  }
  /* The card on the screen needs this clip now. */
  function loadClip(src) { return fetchClip(src, true); }
  function pump() {
    while (warmBusy < cfg.clip.warmParallel && warmQueue.length) {
      var src = warmQueue.shift();
      if (clipRec(src).promise) continue;
      warmBusy += 1;
      fetchClip(src, false).then(function () { warmBusy -= 1; pump(); });
    }
  }
  function warm(list, first) {
    var q = first ? list.concat(warmQueue) : warmQueue.concat(list);
    warmQueue = q.filter(function (s, i) { return q.indexOf(s) === i && !clipRec(s).promise; });
    pump();
  }
  /* ----- the two versions of a word clip -----
     mixed: the frame in the first language of the user and the new word
     ("This is my perro."). full: all in the new language. A clip plays the
     mixed version until the pattern stage of its unit opens. Random content
     has no pattern stages: it plays the mixed version. With "All levels
     open" all stages are open: the full version. */
  function mixOn(clip, random) {
    if (!clip || !clip.mix || !cfg.mixFrames) return false;
    if (random || mode === 'random') return true;
    var u = engine && engine.stats().unit;
    return !!u && !u.free && u.stage < clip.mix.until;
  }
  function srcOf(clip, random) { return mixOn(clip, random) ? clip.mix.src : clip.src; }
  /* The clip of a card as the user gets it. The version is fixed when the
     card comes on the screen, so a card that the user goes back to does not
     change. */
  function viewClip(entry) {
    var clip = entry.card.clip;
    if (entry.mix === undefined) entry.mix = mixOn(clip);
    if (!entry.mix) return clip;
    if (!entry.view) {
      entry.view = Object.assign({}, clip, { src: clip.mix.src, line: clip.mix.line, mixed: true });
      /* A speak card for one word: the user says only the word ("perro").
         The mixed clip plays ("This is my perro."), but the text of the card
         is only the word. A mixed sentence as text looks like the thing to
         read aloud. The translation is then the meaning of the word. */
      var it = ITEM[entry.card.itemId];
      if (entry.card.kind === 'task' && entry.card.task === 'say' && it && !it.pattern) {
        entry.view.line = word(it);
        entry.view.sub = { en: it.en, es: it.es };
        entry.view.wordOnly = true;
      }
    }
    return entry.view;
  }

  /* Each time a card comes on the screen: the clip of the next card is
     fetched at once, in front of the background downloads. The clips of the
     cards after it go to the front of the background queue. */
  function preload() {
    var plan = engine.peek(cfg.preload).filter(function (c) { return c.clip.type === 'video'; })
      .map(function (c) { return srcOf(c.clip); });
    var next = engine.peek(1)[0];
    if (next && next.clip.type === 'video' && !clipRec(srcOf(next.clip)).promise) {
      clipStats.nextFetched += 1;
      fetchClip(srcOf(next.clip), true);
    }
    warm(plan, true);
  }
  window.WOZZIT.clips = CLIP;
  window.WOZZIT.items = POOL;                                                          // for the test tools
  window.WOZZIT.hears = function (text, id) { return MIC.matches(text, ITEM[id]); };   // would the mic check accept this text?
  window.WOZZIT.clipStats = clipStats;
  /* Random content: the engine for it is made when the start screen shows,
     and the clips of its first cards load at once after the clips of the
     first course cards. So the first random cards do not wait. */
  var randomEngine = null;
  function planClips(e) {
    return e.peek(cfg.preload).filter(function (c) { return c.clip.type === 'video'; }).map(function (c) { return srcOf(c.clip, true); });
  }
  function shuffled(list) {
    var a = list.slice();
    for (var i = a.length - 1; i > 0; i--) { var j = Math.floor(Math.random() * (i + 1)); var t = a[i]; a[i] = a[j]; a[j] = t; }
    return a;
  }
  function warmAll() {
    preload();
    if (randomEngine) warm(planClips(randomEngine), false);
    var all = [], pics = [], later = [];
    /* The clips load in the first-time order, so the first cards are ready
       first. In unit mode that is the order of the units. */
    function place(i) { var v = cfg.unit ? i.rank : i.order; return v == null ? 99999 : v; }
    FEED_ITEMS.slice().sort(function (x, y) { return place(x) - place(y); }).forEach(function (i) {
      (FEED_CLIPS[i.id] || []).slice().sort(function (x, y) { return (y.lead ? 1 : 0) - (x.lead ? 1 : 0); }).forEach(function (c) {
        if (c.type !== 'video') return;
        /* The version that the clip plays now. The other version of a mixed
           clip goes to the end of the list (the full version is necessary
           from the pattern stage of its unit). */
        var now = srcOf(c), other = c.mix ? (now === c.src ? c.mix.src : c.src) : null;
        if (all.indexOf(now) < 0) all.push(now);     // a pattern sentence uses the video of its word
        if (other && later.indexOf(other) < 0) later.push(other);
        if (c.poster && pics.indexOf(c.poster) < 0) pics.push(c.poster);
      });
    });
    later.forEach(function (src) { if (all.indexOf(src) < 0) all.push(src); });
    warm(all.slice(0, cfg.clip.warmMax), false);
    if (cfg.music.on) setTimeout(MUSICBOX.warm, 1500);
    /* The first pictures of the clips. They start after the page load, so
       that a slow network does not hold the page. */
    function warmPosters() { pics.forEach(function (src) { var im = new Image(); im.src = src; posters.push(im); }); }
    if (document.readyState === 'complete') warmPosters();
    else window.addEventListener('load', warmPosters, { once: true });
  }
  function unlockPlayer() {
    try {
      player.muted = false;
      player.src = SILENT;
      var p = player.play();
      if (p && p.then) p.then(function () { player.pause(); }).catch(function () {});
    } catch (e) {}
  }
  function attachPlayer(node) {
    try { player.pause(); } catch (e) {}
    player.removeAttribute('data-src');
    node.querySelector('.videoslot').appendChild(player);
    return player;
  }
  function soundChip(show) {
    var chip = $('soundChip');
    if (chip) chip.hidden = !show;
  }
  function unblockSound() {
    if (!soundBlocked) return;
    soundBlocked = false;
    soundChip(false);
    MUSICBOX.resume();
    if (current && current.replay) current.replay();
  }

  /* ---------- build a card ---------- */

  /* The spoken line as a subtitle, with the target word marked. */
  function lineNode(line, word, cls) {
    var p = el('div', cls || 'subline');
    if (!word) { p.textContent = line; return p; }
    var low = line.toLowerCase();
    var i = low.lastIndexOf(word.toLowerCase());
    if (i < 0) {
      /* "Excuse me." in the line "Excuse me!": look again with no end mark. */
      word = word.replace(/^[¡¿]+/, '').replace(/[.!?]+$/, '');
      i = word ? low.lastIndexOf(word.toLowerCase()) : -1;
    }
    if (i < 0) { p.textContent = line; return p; }
    /* "Sorry! Sorry!": a line that is only the word, two or more times. Each one is yellow. */
    var w = word.toLowerCase(), starts = [i];
    if (low.indexOf(w) !== i && !low.split(w).join('').replace(/[\s.,!?¡¿]/g, '')) {
      starts = [];
      for (var k = low.indexOf(w); k >= 0; k = low.indexOf(w, k + w.length)) starts.push(k);
    }
    var at = 0;
    starts.forEach(function (s) {
      p.appendChild(document.createTextNode(line.slice(at, s)));
      p.appendChild(el('mark', '', line.slice(s, s + word.length)));
      at = s + word.length;
    });
    p.appendChild(document.createTextNode(line.slice(at)));
    return p;
  }

  function railItem(name, count) {
    var s = el('span');
    s.appendChild(icon(name));
    s.appendChild(document.createTextNode(count));
    return s;
  }

  /* mode: 'live' (the user plays it), 'replay' (a previous card), 'peek' (the card that slides in) */
  function buildCard(entry, mode) {
    var card = entry.card, item = ITEM[card.itemId], clip = viewClip(entry);
    var place = PLACE[clip.place] || PLACES[0], who = PERSONA[clip.persona] || PERSONAS[0];
    var node = el('article', 'card fmt-' + clip.format);
    node.style.setProperty('--a', place.a);
    node.style.setProperty('--b', place.b);
    node.style.setProperty('--dur', clipSeconds(item, clip) + 's');
    node.dataset.kind = card.kind;
    node.dataset.len = lenClass(word(item));
    if (item.emoji.length > 3) node.dataset.long = '1';

    var c = el('div', 'clip');
    if (clip.type === 'video') {
      node.classList.add('is-video');
      if (clip.shot) node.classList.add('shot-' + clip.shot);
      if (clip.pop) {
        node.classList.add('pop');
        /* The large word must stay in the frame: a long word is smaller. */
        node.style.setProperty('--pop-size', Math.min(18, Math.floor(10 * 86 / (0.66 * Math.max(1, (clip.line || '').length))) / 10) + 'cqw');
      }
      if (clip.poster) {
        var poster = el('img', 'poster');
        poster.src = clip.poster;
        poster.alt = '';
        poster.draggable = false;
        c.appendChild(poster);
      }
      c.appendChild(el('div', 'videoslot'));
      /* Security camera clip: the feed draws the camera name and the clock,
         because the video model cannot write clean text. */
      if (clip.shot === 'cctv') {
        var osd = el('div', 'cam-osd');
        osd.setAttribute('aria-hidden', 'true');
        osd.appendChild(el('i'));
        osd.appendChild(el('span', '', 'REC'));
        osd.appendChild(el('span', 'cam-name', 'CAM 2'));
        osd.appendChild(el('time', '', '03:12:41'));
        c.appendChild(osd);
      }
      c.appendChild(el('div', 'spin'));
    } else {
      var props = el('div', 'props');
      place.props.forEach(function (p) { props.appendChild(el('i', '', p)); });
      c.appendChild(props);
      c.appendChild(el('div', 'subject', item.emoji));
    }
    var waves = el('div', 'waves');
    waves.appendChild(el('b'));
    waves.appendChild(icon('speaker'));
    /* Sound-only card: the label says that the missing picture is correct. */
    var listen = el('div', 'listen');
    listen.appendChild(el('strong', '', 'Listen!'));
    listen.appendChild(el('span', '', 'Sound only'));
    waves.appendChild(listen);
    c.appendChild(waves);
    node.appendChild(c);

    var bar = el('div', 'clipbar');
    bar.appendChild(el('i'));
    node.appendChild(bar);
    if (clip.type !== 'video') node.appendChild(el('div', 'tag', 'Placeholder clip'));
    node.appendChild(el('div', 'burst', word(item)));
    /* A real clip always has its subtitle, with the key word in yellow. For a
       phrase, "key" is the word that carries the meaning ("hungry" in "I'm
       hungry"); with no key, the full phrase is yellow. */
    if (clip.line && (clip.line !== word(item) || clip.type === 'video')) { node.classList.add('has-line'); node.appendChild(lineNode(clip.line, keyOf(item) || word(item))); }
    /* The translation of the subtitle. A small button is under the subtitle:
       a tap on the button, or on the subtitle, shows the line in the first
       language of the user. On a task card this starts after the answer
       (class tr-ok), because the translation gives the answer. */
    var subEl = node.querySelector('.subline');
    if (subEl && clip.type === 'video' && clip.sub && clip.sub[helpLang()]) {
      var pill = el('button', 'tr-pill');
      pill.type = 'button';
      pill.appendChild(icon('globe'));
      pill.appendChild(el('span', '', TR_LABEL[helpLang()] || TR_LABEL.en));
      if (mode === 'peek') pill.tabIndex = -1;
      subEl.appendChild(pill);
      node.classList.add('has-tr');
      if (card.kind === 'exposure' || mode === 'replay' || entry.result) node.classList.add('tr-ok');
    }

    /* The social frame. Display only: nothing here is a real control. */
    var rail = el('div', 'rail');
    rail.setAttribute('aria-hidden', 'true');
    var av = el('div', 'avatar', who.handle.charAt(0).toUpperCase());
    av.style.background = who.tint;
    rail.appendChild(av);
    /* A pattern sentence uses the video of its word: the same counts and the same caption. */
    var videoId = clip.of || clip.id;
    var h = hash(videoId);
    rail.appendChild(railItem('heart', compact(900 + h % 96000)));
    rail.appendChild(railItem('comment', compact(12 + (h >>> 7) % 2400)));
    rail.appendChild(railItem('share', compact(3 + (h >>> 13) % 900)));
    node.appendChild(rail);

    var meta = el('div', 'meta');
    meta.appendChild(el('b', '', '@' + who.handle));
    /* The caption and the hashtags are about the item. Before the answer on
       a task card they would give the answer away, so that card shows the
       caption of the place. */
    var spoil = card.kind === 'task' && mode !== 'replay' && !entry.result;
    /* The caption, the hashtags and the sound label are in the first
       language of the user (the help language), not in the language that the
       user learns. */
    var es = helpLang() === 'es' ? CAPTIONS_ES : null;
    var esClip = es && es.clips[videoId], esPlace = es && es.places[place.id];
    var placeTag = esPlace ? esPlace[0] : place.id;
    var placeWords = esPlace ? esPlace[1][clip.placeCaptionN || 0] : (clip.placeCaption || place.captions[0]);
    var words = spoil ? placeWords : (esClip ? esClip[0] : (clip.caption || item[helpLang()] || item.en));
    var tags = spoil ? [placeTag, 'novatok'] : (esClip ? esClip[1] : (clip.tags || [])).concat(placeTag);
    tags = tags.filter(function (t, n) { return tags.indexOf(t) === n; });      // a clip tag can be the same as the place tag (#cinema)
    var soundName = es ? (es.sounds[who.id] || es.originalSound) : (who.sound || 'original sound');
    meta.appendChild(el('p', '', words + '  ' + tags.map(function (t) { return '#' + t; }).join(' ')));
    meta.appendChild(el('small', '', '♪ ' + soundName + ' · ' + who.handle));
    node.appendChild(meta);

    var help = el('button', 'help');
    help.type = 'button';
    help.setAttribute('aria-label', 'Help in ' + LANG_NAMES[helpLang()]);
    help.appendChild(icon('globe'));
    help.appendChild(document.createTextNode(helpLang().toUpperCase()));
    if (mode === 'peek') help.tabIndex = -1;
    node.appendChild(help);

    node.appendChild(el('div', 'task'));
    node.appendChild(el('div', 'flash'));

    if (mode === 'replay') node.classList.add('show-word');
    else if (card.kind === 'task') {
      if (card.task === 'picture') node.classList.add('soundonly');
      if (card.task === 'read') node.classList.add('textonly', 'show-word');
    }
    return node;
  }

  /* ---------- play a card ---------- */

  /* ---------- music ---------- */

  /* One track plays under a clip. The tracks are separate files (the MUSIC
     list), so a clip is not made again for its music. A clip keeps its track
     for the session, as a real post has one sound. */
  var MUSICBOX = (function () {
    var el = null, urls = {}, trackOf = {}, cur = null, wanted = null, lastId = null, sinceQuiet = 99;
    function node() {
      if (!el) { el = document.createElement('audio'); el.loop = true; el.preload = 'auto'; el.setAttribute('playsinline', ''); }
      return el;
    }
    function load(t) {
      if (!urls[t.id]) {
        urls[t.id] = fetch(t.src, { priority: 'low' }).then(function (r) { if (!r.ok) throw new Error(String(r.status)); return r.blob(); })
          .then(function (b) { return URL.createObjectURL(b); })
          .catch(function () { return t.src; });
      }
      return urls[t.id];
    }
    function choose(clip, who) {
      if (!cfg.music.on || !settings.music || !MUSIC.length || clip.type !== 'video' || clip.ownMusic) return null;
      /* A clip keeps its track, or its silence, for the session. */
      if (clip.id in trackOf) return trackOf[clip.id];
      /* A clip can name its track: a dance with no music in the video always gets one. */
      if (clip.track) {
        var fixed = MUSIC.filter(function (t) { return t.id === clip.track; })[0];
        if (fixed) return (trackOf[clip.id] = fixed);
      }
      /* A real feed has some clips with no music. But not a clip with a
         mood (its track helps to show the emotion), and not two quiet clips
         near to each other. */
      var quiet = !clip.mood && sinceQuiet >= 6 && Math.random() >= cfg.music.share;
      sinceQuiet = quiet ? 0 : sinceQuiet + 1;
      if (quiet) return (trackOf[clip.id] = null);
      function fits(t, mood) { return Array.isArray(t.mood) ? t.mood.indexOf(mood) >= 0 : t.mood === mood; }
      var pool = clip.mood ? MUSIC.filter(function (t) { return fits(t, clip.mood); }) : [];
      if (!pool.length) {
        /* The sound of the creator, or a track for all clips. The sound of
           the creator is two times as likely. */
        var own = MUSIC.filter(function (t) { return t.persona === who.id && !t.mood; });
        var any = MUSIC.filter(function (t) { return !t.persona && !t.mood; });
        pool = own.concat(own, any);
      }
      if (!pool.length) return (trackOf[clip.id] = null);
      var other = pool.filter(function (t) { return t.id !== lastId; });
      var list = other.length ? other : pool;
      return (trackOf[clip.id] = list[Math.floor(Math.random() * list.length)]);
    }
    function start(t) {
      wanted = t;
      if (cur === t && el && !el.paused) return;
      load(t).then(function (url) {
        if (wanted !== t) return;
        var a = node();
        cur = t; lastId = t.id;
        a.src = url;
        a.volume = cfg.music.volume;
        var go = function () {
          if (wanted !== t) return;
          /* Start at a random time, with 10 seconds or more before the end. */
          try { if (isFinite(a.duration)) a.currentTime = Math.random() * Math.max(0, Math.min(cfg.music.startMaxS, a.duration - 10)); } catch (e) {}
          var p = a.play(); if (p && p.catch) p.catch(function () {});
        };
        if (a.readyState >= 1) go(); else a.addEventListener('loadedmetadata', go, { once: true });
        scheduleTester();
      });
    }
    function stop() { wanted = null; cur = null; if (el) { try { el.pause(); } catch (e) {} } scheduleTester(); }
    return {
      /* The start tap gives this player the right to play sound. */
      unlock: function () {
        if (!MUSIC.length || !cfg.music.on) return;
        var a = node();
        if (!a.src) { a.muted = true; a.src = MUSIC[0].src; }
        var p = a.play();
        if (p && p.then) p.then(function () { if (!wanted) a.pause(); a.muted = false; }).catch(function () { a.muted = false; });
      },
      /* One track at a time, and only when the first clips are in memory, so
         that the music does not take the network from the clips. A track
         that a card needs loads at once (start). */
      warm: function () {
        var i = 0, waited = 0;
        (function next() {
          if (i >= MUSIC.length) return;
          var ready = FEED_REAL.filter(function (c) { return clipReady(srcOf(c)); }).length;
          if (ready < Math.min(cfg.music.afterClips, FEED_REAL.length) && waited < 60) { waited += 1; setTimeout(next, 1000); return; }
          load(MUSIC[i++]).then(next, next);
        })();
      },
      forCard: function (clip, who) {
        var t = choose(clip, who);
        if (t) start(t); else stop();
        return t ? t.id : null;
      },
      pause: function () { if (el) { try { el.pause(); } catch (e) {} } },
      resume: function () { if (el && wanted) { var p = el.play(); if (p && p.catch) p.catch(function () {}); } },
      stop: stop,
      now: function () { return cur && el && !el.paused ? cur.id : null; }
    };
  })();
  document.addEventListener('visibilitychange', function () { if (document.hidden) MUSICBOX.pause(); else MUSICBOX.resume(); });

  function runCard(entry, node, live) {
    var card = entry.card, item = ITEM[card.itemId], clip = viewClip(entry);
    var who = PERSONA[clip.persona] || PERSONAS[0];
    var video = clip.type === 'video' ? attachPlayer(node) : null;
    var tune = MUSICBOX.forCard(clip, who);
    if (live && card.swapped && !entry.counted) { entry.counted = true; clipStats.swapped += 1; }
    /* Was the clip of this card in memory when the card came? */
    if (live && video && !entry.seen) { entry.seen = true; clipStats.nextSeen += 1; if (clipReady(clip.src)) clipStats.nextReady += 1; }
    var taskBox = node.querySelector('.task');
    var ctl = { dead: false, answered: !!entry.result, helped: false, listening: false, timers: [], raf: 0, timer: null, loops: 0,
                play: 0, unsub: [], sound: false, onSound: null, clipStarted: false, voiced: false, taskOpen: false };
    var barEl = null, timerEl = null, micBtn = null, heardEl = null, missTimer = 0;

    function later(fn, ms) {
      var t = setTimeout(function () { if (!ctl.dead) fn(); }, ms);
      ctl.timers.push(t);
      return t;
    }

    /* Security camera clip: the clock follows the time of the clip. */
    var camClock = node.querySelector('.cam-osd time');
    if (camClock && video) {
      (function tickCam() {
        var t = 11561 + Math.floor(video.currentTime || 0);   // 03:12:41
        var two = function (n) { return (n < 10 ? '0' : '') + n; };
        camClock.textContent = two(Math.floor(t / 3600)) + ':' + two(Math.floor(t / 60) % 60) + ':' + two(t % 60);
        later(tickCam, 250);
      })();
    }

    entry.shownAt = Date.now();
    track('card_shown', { index: card.index, item: item.id, kind: card.kind, task: card.task || undefined,
      clip: clip.id, mix: clip.mixed || undefined, creator: who.handle, music: tune || undefined, real: clip.type === 'video' || undefined, swapped: card.swapped || undefined, again: card.again || undefined, state: ENGINE.NAMES[card.stateBefore], replay: live ? undefined : true });

    /* The line of the clip. Resolves when the line ends. */
    function sayLine(opts) {
      if (video) return playVideo(opts);
      soundStarted();
      return VOICE.speak(clip.line || word(item), who);
    }
    /* From now, the user can hear the line: the clip plays, or the voice speaks. */
    function soundStarted() {
      if (ctl.sound || ctl.dead) return;
      ctl.sound = true;
      ctl.soundAt = performance.now();
      if (ctl.onSound) ctl.onSound();
    }
    function playVideo(opts) {
      var token = (ctl.play += 1);
      var t0 = performance.now();
      var first = !ctl.clipStarted;
      /* Recall card: the clip shows the thing, but does not say the word. */
      var silent = card.kind === 'task' && card.task === 'say' && !card.hint && !ctl.answered;
      function stale() { return ctl.dead || token !== ctl.play; }
      /* One video element plays all clips, so each listener is removed when a new play starts. */
      ctl.unsub.forEach(function (f) { f(); });
      ctl.unsub = [];
      function on(name, fn, once) {
        function off() { video.removeEventListener(name, h); }
        function h(e) { if (once) off(); if (!stale()) fn(e); }
        video.addEventListener(name, h);
        ctl.unsub.push(off);
        return off;
      }
      if (first && ctl.play === 1) {
        clipStats.shown += 1;
        later(function () {
          if (ctl.clipStarted) return;
          clipStats.slow += 1;
          track('clip_slow', { clip: clip.id, state: clipRec(clip.src).state });
        }, cfg.clip.slowMs);
      }
      if (!clipReady(clip.src) && !node.classList.contains('playing')) node.classList.add('loading');

      return new Promise(function (resolve) {
        var done = false, last = 0;
        function finish(ok) { if (!done) { done = true; resolve(ok); } }

        /* The clip is late or broken. The voice of the device says the line,
           so that the card still works. The clip then plays with no sound. */
        function voiceInstead(why) {
          if (stale() || done || silent || ctl.voiced || ctl.clipStarted) return;
          ctl.voiced = true;
          clipStats.voice += 1;
          track('clip_voice', { clip: clip.id, why: why, ms: Math.round(performance.now() - t0), voice: VOICE.engine() });
          if (VOICE.engine() === 'none') node.classList.add('show-word');
          soundStarted();
          VOICE.speak(clip.line || word(item), who).then(function () { ctl.voiced = false; finish(true); });
        }
        if (first && !silent && cfg.deviceVoice) later(function () { voiceInstead('late'); }, cfg.clip.voiceAfterMs[card.kind === 'task' ? 'task' : 'watch']);

        loadClip(clip.src).then(function (url) {
          if (stale()) return finish(false);
          try {
            if (video.getAttribute('data-src') !== clip.src) { video.src = url; video.setAttribute('data-src', clip.src); }
            video.loop = card.kind === 'exposure' || ctl.answered;
            video.muted = silent || soundBlocked || ctl.voiced;
            /* An answer card must not wait for a line that comes late in the clip:
               the clip starts a little before the line. After the answer, and on a
               watch card, the clip plays from its start. */
            var from = card.kind === 'task' && !ctl.answered && clip.sayAt > cfg.clip.leadInS + 0.5 ? clip.sayAt - cfg.clip.leadInS : 0;
            if (opts && opts.from != null) from = opts.from;
            try { video.currentTime = from; } catch (e) {}
            on('playing', function () {
              node.classList.remove('loading');
              node.classList.add('playing');
              if (!ctl.clipStarted) {
                ctl.clipStarted = true;
                clipStats.starts.push(Math.round(performance.now() - t0));
                scheduleTester();
              }
              if (!silent) soundStarted();
            }, true);
            on('error', function () {
              node.classList.remove('loading');
              track('clip_error', { clip: clip.id, code: video.error ? video.error.code : 0 });
              if (silent || ctl.clipStarted || !cfg.deviceVoice) finish(false); else voiceInstead('error');
            }, true);
            var p = video.play();
            if (p && p.catch) p.catch(function () {
              if (stale()) return finish(false);
              if (video.muted) { if (!ctl.voiced) finish(false); return; }
              /* The browser refused sound with no tap: play with no sound, and ask for one tap. */
              soundBlocked = true;
              soundChip(true);
              video.muted = true;
              var q = video.play();
              if (q && q.catch) q.catch(function () { finish(false); });
            });
            if (video.loop) {
              var off = on('timeupdate', function () {
                if (video.currentTime < last) {
                  off();
                  /* The voice said the first line. From the second loop, the clip has its sound. */
                  if (video.muted && !silent && !soundBlocked && !ctl.voiced) video.muted = false;
                  finish(true);
                }
                last = video.currentTime;
              });
            } else {
              on('ended', function () { finish(true); }, true);
            }
          } catch (e) { finish(false); }
        });
        later(function () { finish(false); }, 12000);
      });
    }
    function noVoice() { return !video && VOICE.engine() === 'none'; }

    /* ----- exposure card: watch only ----- */
    function exposure() {
      if (live) session.exposures += 1;
      if (video && clip.pop && clip.sayAt > 0.6) {
        /* The word shows at the moment when it is said in the clip. */
        (function wait() {
          if (ctl.clipStarted && video.currentTime >= clip.sayAt - 0.1) { node.classList.add('show-word', 'popped'); return; }
          later(wait, 50);
        })();
      } else later(function () { node.classList.add('show-word'); }, noVoice() ? 0 : 180);
      (function loop() {
        sayLine().then(function () {
          if (ctl.dead) return;
          ctl.loops += 1;
          if (!video && VOICE.loops() && ctl.loops < cfg.clip.maxSpokenLoops) later(loop, 1200);
        });
      })();
      if (live && session.exposures <= 3) {
        later(function () {
          var hint = el('div', 'hint');
          hint.appendChild(icon('up'));
          hint.appendChild(el('span', '', 'Swipe up'));
          node.appendChild(hint);
        }, 1300);
      }
    }

    /* ----- task card ----- */
    function task() {
      var silent = card.task === 'read' || (card.task === 'say' && !card.hint);
      /* With no voice on this device, the word shows as text. */
      if (!silent && noVoice()) node.classList.add('show-word');
      if (silent) { ctl.sound = true; later(openTask, 350); return; }
      /* Tap card: the answer box opens at once, and the user answers while
         the clip plays. Mic card: the box opens after the line, because the
         microphone must not hear the clip. A swipe up opens it at once.
         The timer never starts before the sound. */
      var mic = card.task === 'say';
      ctl.onSound = function () { if (mic) later(openTask, cfg.clip.sayAfterMs); };
      later(soundStarted, cfg.clip.soundCapMs);
      sayLine().then(function (ok) { if (ok !== false) later(openTask, 120); });
      if (!mic) later(openTask, cfg.clip.tapAfterMs);
      if (mic && live && (session.sayHints += 1) <= 2) {
        later(function () {
          if (ctl.taskOpen) return;
          var hint = el('div', 'hint');
          hint.appendChild(icon('up'));
          hint.appendChild(el('span', '', 'Swipe up to answer'));
          node.appendChild(hint);
        }, 500);
      }
    }
    function openTask() {
      if (ctl.dead || ctl.answered || ctl.taskOpen) return false;
      ctl.taskOpen = true;
      var hint = node.querySelector('.hint');
      if (hint) hint.remove();
      showTask();
      return true;
    }

    function renderTask(done) {
      taskBox.textContent = '';
      var say = card.task === 'say';
      /* l1: the first tap card of an item is about the meaning. The user
         hears the line, and the answers are in the first language. */
      var l1 = card.task === 'hear' && !!card.l1;
      var head = el('div', 'task-head');
      head.appendChild(icon(say ? 'mic' : (card.task === 'hear' ? 'speaker' : 'picture')));
      head.appendChild(el('span', '', say ? 'Say it' : (l1 ? 'Tap the meaning' : (card.task === 'hear' ? (item.type === 'phrase' ? 'Tap the words' : 'Tap the word') : 'Tap the picture'))));
      if (l1) head.appendChild(el('em', 'lang-chip', helpLang().toUpperCase()));
      taskBox.appendChild(head);
      timerEl = el('div', 'timer');
      barEl = el('i');
      timerEl.appendChild(barEl);
      if (done) timerEl.style.visibility = 'hidden';
      taskBox.appendChild(timerEl);

      if (say) {
        var wrap = el('div', 'micwrap');
        micBtn = el('button', 'micbtn');
        micBtn.type = 'button';
        micBtn.setAttribute('aria-label', 'Speak');
        micBtn.appendChild(icon('mic'));
        heardEl = el('div', 'heard quiet', 'Tap, then speak');
        wrap.appendChild(micBtn);
        wrap.appendChild(heardEl);
        if (!done) {
          var cant = el('button', 'cant', "Can't speak now");
          cant.type = 'button';
          cant.addEventListener('click', cantSpeak);
          wrap.appendChild(cant);
          micBtn.addEventListener('click', micClick);
        } else { micBtn.disabled = true; }
        taskBox.appendChild(wrap);
      } else {
        micBtn = null; heardEl = null;
        var pics = card.task !== 'hear';
        var opts = el('div', 'opts n' + card.options.length + (pics ? ' pics' : '') + (!pics && item.type === 'phrase' ? ' phrases' : '') + (l1 ? ' l1' : ''));
        card.options.forEach(function (id, n) {
          var o = ITEM[id];
          var b = el('button', 'opt' + (pics ? ' pic' : ''), pics ? o.emoji : (l1 ? (o[helpLang()] || word(o)) : word(o)));
          b.type = 'button';
          b.dataset.id = id;
          if (pics) b.setAttribute('aria-label', 'Picture ' + (n + 1));
          b.appendChild(el('kbd', '', String(n + 1)));
          if (done) b.disabled = true;
          else b.addEventListener('click', function () { resolve(id === item.id, { chosen: id }); });
          opts.appendChild(b);
        });
        taskBox.appendChild(opts);
      }
    }

    function showTask() {
      renderTask(false);
      node.classList.add('task-open');
      var limit = (card.task === 'say' ? cfg.timers.mic : cfg.timers.tap) * 1000;
      ctl.timer = { limit: limit, left: limit, running: true, last: performance.now() };
      ctl.raf = requestAnimationFrame(tick);
    }

    function tick(t) {
      if (ctl.dead || ctl.answered || !ctl.timer) return;
      var tm = ctl.timer;
      var d = Math.max(0, Math.min(250, t - tm.last));
      tm.last = t;
      if (tm.running && ctl.sound && t - (ctl.soundAt || 0) >= cfg.clip.timerAfterSoundMs && !document.hidden && !sheetOpen) tm.left -= d;
      var f = Math.max(0, Math.min(1, tm.left / tm.limit));
      if (barEl) barEl.style.transform = 'scaleX(' + f + ')';
      if (timerEl) timerEl.classList.toggle('low', f < 0.3);
      if (tm.left <= 0) { resolve(false, { timeout: true, heard: card.task === 'say' ? MIC.cancel() : '' }); return; }
      ctl.raf = requestAnimationFrame(tick);
    }

    function setHeard(text, quiet) {
      if (!heardEl) return;
      heardEl.textContent = text;
      heardEl.classList.toggle('quiet', !!quiet);
    }

    /* The user tapped the mic button. The speech-to-text must start directly
       from this tap, with nothing awaited before it. */
    function micClick() {
      if (ctl.dead || ctl.answered || ctl.listening) return;
      var tm = ctl.timer;
      /* The microphone must not hear the clip or the music. */
      if (video) { try { video.muted = true; } catch (e) {} }
      MUSICBOX.pause();
      if (MIC.mode() !== 'dictation') { selfSay(); return; }
      tm.running = false;                    // the first use shows a permission question
      ctl.listening = true;
      var ok = MIC.startFromClick(item, {
        onListening: function () {
          if (ctl.dead || ctl.answered) return;
          /* More time for the first try only. A second try does not add time:
             a card must not stay open for one try after the other. */
          if (!ctl.micRaised) {
            ctl.micRaised = true;
            tm.left = Math.max(tm.left, cfg.micListenMinSeconds * 1000);
            tm.limit = Math.max(tm.limit, tm.left);
          }
          tm.running = true;
          micBtn.classList.add('listening');
          setHeard('Listening', true);
        },
        onText: function (text, final) {
          if (ctl.dead || ctl.answered) return;
          setHeard(text, false);
          clearTimeout(missTimer);
          /* A finished phrase that is not the word: wait a moment for more, then it is wrong. */
          if (final) missTimer = later(function () { resolve(false, { heard: MIC.cancel() || text, check: 'dictation' }); }, 1100);
        },
        onMatch: function (text) { resolve(true, { heard: text, check: 'dictation' }); },
        onEnded: function (text) {
          if (ctl.dead || ctl.answered) return;
          ctl.listening = false; tm.running = true;
          micBtn.classList.remove('listening');
          if (text) resolve(false, { heard: text, check: 'dictation' });
          else setHeard('Tap, then speak', true);
        },
        onRefused: function (code) {
          if (ctl.dead || ctl.answered) return;
          ctl.listening = false; tm.running = true;
          micBtn.classList.remove('listening');
          if (code === 'not_granted') { track('mic_refused', { item: item.id }); toTap('refused'); }
          else setHeard('Tap, then speak', true);
        }
      });
      if (!ok) { ctl.listening = false; tm.running = true; selfSay(); }
    }

    /* No speech-to-text here: the user says it, and the card trusts the user. */
    function selfSay() {
      ctl.listening = true;
      micBtn.classList.add('listening');
      setHeard('Say it now', true);
      later(function () { resolve(true, { check: 'self', selfReport: true }); }, 1500);
    }

    function toTap(why) {
      MIC.cancel();
      clearTimeout(missTimer);
      ctl.listening = false;
      engine.retask(card);
      node.classList.toggle('soundonly', card.task === 'picture');
      node.classList.toggle('textonly', card.task === 'read');
      if (card.task === 'read') node.classList.add('show-word');
      renderTask(false);
      var limit = cfg.timers.tap * 1000;
      ctl.timer.limit = limit; ctl.timer.left = limit; ctl.timer.running = true;
      track('mic_to_tap', { item: item.id, why: why });
      if (card.task !== 'read') sayLine();
    }
    function cantSpeak() {
      if (ctl.dead || ctl.answered) return;
      session.micOff = true;
      syncSettings();
      track('cant_speak', { item: item.id });
      toTap('cant_speak');
    }

    function paintResult(animated) {
      var r = entry.result;
      node.classList.remove('soundonly', 'textonly');
      node.classList.add('show-word', 'task-open');
      if (node.classList.contains('has-tr')) node.classList.add('tr-ok');
      Array.prototype.forEach.call(taskBox.querySelectorAll('.opt'), function (b) {
        b.disabled = true;
        if (b.dataset.id === item.id) b.classList.add('right');
        else if (b.dataset.id === r.chosen) b.classList.add('wrong');
        else b.classList.add('dim');
      });
      /* The right picture gets its word, so that the answer is clear. */
      var rightPic = taskBox.querySelector('.opt.pic.right');
      if (rightPic && !rightPic.querySelector('small')) rightPic.appendChild(el('small', '', word(item)));
      if (micBtn) {
        micBtn.disabled = true;
        micBtn.classList.remove('listening');
        micBtn.classList.add(r.correct ? 'right' : 'wrong');
        setHeard(r.correct ? (r.heard || word(item)) : (r.heard ? 'You said: ' + r.heard : ''), !r.correct);
        var cant = taskBox.querySelector('.cant');
        if (cant) cant.remove();
      }
      /* The verdict, in the place of the instruction: correct or wrong, and
         for a wrong answer the right answer in words. */
      var head = taskBox.querySelector('.task-head');
      if (head) {
        head.textContent = '';
        head.className = 'task-head verdict ' + (r.correct ? 'good' : 'bad');
        var badge = el('span', 'badge');
        badge.appendChild(icon(r.correct ? 'check' : 'cross'));
        head.appendChild(badge);
        head.appendChild(el('span', 'verdict-text', r.correct ? 'Correct!' : (r.timeout ? 'Too slow' : 'Wrong')));
        if (!r.correct) {
          var ans = el('span', 'verdict-answer');
          ans.appendChild(document.createTextNode('It is '));
          ans.appendChild(el('strong', '', word(item)));
          head.appendChild(ans);
        }
      }
      node.classList.toggle('was-wrong', !r.correct);
      if (timerEl) timerEl.style.display = 'none';
      /* The subtitle goes above the answer box, which can be high. */
      node.style.setProperty('--task-h', taskBox.offsetHeight + 'px');
      if (!animated) return;
      var flash = node.querySelector('.flash');
      flash.className = 'flash ' + (r.correct ? 'good' : 'bad');
      if (r.points) node.appendChild(el('div', 'points', '+' + r.points));
    }

    function resolve(correct, x) {
      if (ctl.dead || ctl.answered) return;
      ctl.answered = true;
      x = x || {};
      cancelAnimationFrame(ctl.raf);
      clearTimeout(missTimer);
      MIC.cancel();
      var tm = ctl.timer || { limit: 0, left: 0 };
      var ms = Math.max(0, Math.round(tm.limit - tm.left));
      var res = engine.answer(card, { correct: correct, ms: ms, limitMs: tm.limit, helped: ctl.helped,
        timeout: !!x.timeout, selfReport: !!x.selfReport });
      entry.result = { correct: correct, chosen: x.chosen || null, heard: x.heard || '', points: res.points, timeout: !!x.timeout };
      persist();
      preload();
      paintResult(true);
      track('answer', { index: card.index, item: item.id, task: card.task, l1: (card.task === 'hear' && card.l1) || undefined, correct: correct, ms: ms,
        helped: ctl.helped || undefined, timeout: x.timeout || undefined,
        check: x.check || (card.task === 'say' ? 'dictation' : 'tap'), heard: x.heard || undefined,
        points: res.points, combo: res.combo, state: ENGINE.NAMES[res.stateAfter], mode: engine.stats().mode });
      if (correct && res.combo >= 2) track('combo', { combo: res.combo });
      if (res.powerup) {
        track('power_up', { type: res.powerup, combo: res.combo });
        toast(res.powerup === 'double' ? 'Double points!' : 'Shield!');
        SFX.power();
      } else if (correct) SFX.good();
      else SFX.bad();
      if (res.shieldUsed) toast('Shield used', true);
      /* Two wrong answers in sequence: plain words only for some cards. */
      if (res.easy === true) { track('easy_mode', { on: true }); setTimeout(function () { toast('Easy words now'); }, 500); }
      if (res.easy === false) { track('easy_mode', { on: false }); setTimeout(function () { toast('Phrases are back!'); }, 500); }
      if (res.bandOpened) {
        track('band_opened', { band: res.bandOpened });
        setTimeout(function () { toast('Level ' + res.bandOpened + '!'); SFX.power(); }, res.powerup ? 900 : 0);
      }
      /* Unit mode: the user understands the items of the stage, so the next
         stage opens. A stage of words is a new level. A stage of pattern
         sentences shows its frame ("This is my …"). */
      /* The round is complete: the celebration comes in the place of the message. */
      var partyNow = !!res.unitDone && !!cfg.round && cfg.round.party;
      if (partyNow) partyDue(res.unitDone);
      if (res.stageOpened) {
        var su = engine.stats().unit, unitDef = UNITS[su.unit - 1] || {};
        var frame = su.pattern && unitDef.label ? (unitDef.label[settings.learn] || unitDef.label.en) : '';
        /* The meaning of the frame, in the first language of the user. */
        var frameL1 = frame && unitDef.label[helpLang()] && unitDef.label[helpLang()] !== frame ? unitDef.label[helpLang()] : '';
        track('stage_opened', { stage: res.stageOpened, unit: su.unit, pattern: su.pattern || undefined, frame: frame || undefined });
        if (!partyNow) setTimeout(function () { toast(frame ? '“' + frame + '”' : 'Round ' + su.unit + '!', false, frameL1); SFX.power(); }, res.powerup ? 900 : 0);
      }
      buzz(correct ? 20 : [30, 40, 30]);
      renderHud(correct);
      /* After a wrong answer the card shows the right answer, and the clip
         plays from its line, so the user hears the right answer at once.
         Then the feed goes to the next card. The engine brings the word back
         some cards later, for a new try. */
      var hold = cfg.feedbackMs;
      if (!correct) {
        hold = cfg.feedbackWrongMs;
        var at = 0;
        if (video && clip.sayEnd) {
          at = Math.max(0, (clip.sayAt || 0) - cfg.wrong.leadS);
          hold = Math.max(cfg.wrong.minMs, Math.min(cfg.wrong.maxMs, (clip.sayEnd - at) * 1000 + cfg.wrong.afterMs + cfg.wrong.startMs));
        }
        later(function () { sayLine({ from: at }); }, cfg.wrong.startMs);
      }
      later(function () {
        if (current === ctl && pos === history.length - 1 && !sheetOpen && !ctl.reading) goNext();
      }, hold);
    }

    /* ----- the translation of the subtitle ----- */
    ctl.translate = function (how) {
      var sub = node.querySelector('.subline'), l1 = helpLang();
      var text = clip.sub && clip.sub[l1];
      if (ctl.dead || !sub || !text || !node.classList.contains('tr-ok') || !node.classList.contains('show-word')) return false;
      var open = node.classList.toggle('tr-open');
      if (open && !sub.querySelector('.tr-line')) {
        /* The same part is yellow as in the subtitle: the word, or the frame of a pattern. */
        var box = lineNode(text, (l1 === 'en' ? item.key : item['key_' + l1]) || item[l1] || '', 'tr-line');
        box.insertBefore(el('small', '', LANG_NAMES[l1]), box.firstChild);
        sub.appendChild(box);
      }
      var answered = live && card.kind === 'task' && !!entry.result;
      if (open) {
        track('translation_opened', { index: card.index, item: item.id, clip: clip.id, lang: l1, how: how, kind: card.kind, pattern: item.pattern || undefined });
        /* The user reads: an answered card does not go to the next card by
           itself. After some seconds the card shows how to go on. */
        if (answered && !ctl.reading) {
          ctl.reading = true;
          later(function () {
            if (node.querySelector('.hint')) return;
            var hint = el('div', 'hint');
            hint.appendChild(icon('up'));
            hint.appendChild(el('span', '', 'Swipe up'));
            node.appendChild(hint);
            /* On a short screen the subtitle can be high: the sign must not be on it. */
            if (hint.getBoundingClientRect().bottom + 6 > sub.getBoundingClientRect().top) hint.remove();
          }, 2500);
        }
      } else if (answered && ctl.reading) {
        /* The user closed the translation: the feed goes on. */
        later(function () {
          if (current === ctl && pos === history.length - 1 && !sheetOpen && !node.classList.contains('tr-open')) goNext();
        }, 600);
      }
      return true;
    };
    var trBtn = node.querySelector('.tr-pill');
    /* A tap with a finger or the mouse comes from the swipe code (endDrag). This is for the keyboard only. */
    if (trBtn) trBtn.addEventListener('click', function (e) { if (e.detail === 0) ctl.translate('button'); });

    /* ----- help in the native language ----- */
    node.querySelector('.help').addEventListener('click', function () {
      var box = node.querySelector('.helpbox');
      if (box) { box.remove(); return; }
      box = el('div', 'helpbox');
      box.appendChild(el('small', '', LANG_NAMES[helpLang()]));
      box.appendChild(el('strong', '', item[helpLang()] || item.en));
      if (clip.sub && clip.sub[helpLang()] && clip.sub[helpLang()] !== (item[helpLang()] || item.en)) box.appendChild(el('span', '', clip.sub[helpLang()]));
      node.appendChild(box);
      var before = live && card.kind === 'task' && !ctl.answered;
      if (before) ctl.helped = true;
      track('help_opened', { index: card.index, item: item.id, lang: helpLang(), before_answer: before || undefined });
      later(function () { if (box.parentNode) box.remove(); }, 3500);
    });

    ctl.replay = function () {
      if (ctl.dead) return;
      if (card.kind === 'task' && !ctl.answered && (card.task === 'read' || (card.task === 'say' && !card.hint))) return;
      sayLine();
    };
    ctl.pressOption = function (n) {
      if (ctl.dead || ctl.answered) return;
      var b = taskBox.querySelectorAll('.opt')[n];
      if (b) b.click();
      else if (n === 0 && micBtn) micBtn.click();
    };
    /* A swipe up on a task card: the answer box opens at once. */
    ctl.openTask = function () {
      if (card.kind !== 'task' || !live || entry.result) return false;
      var ok = openTask();
      if (ok) track('task_opened_by_swipe', { index: card.index, item: item.id, task: card.task, ms: Date.now() - entry.shownAt });
      return ok;
    };
    ctl.music = function () { tune = MUSICBOX.forCard(clip, who); };
    ctl.shake = function () {
      taskBox.classList.remove('shake');
      void taskBox.offsetWidth;
      taskBox.classList.add('shake');
    };
    ctl.leave = function () {
      if (ctl.dead) return;
      ctl.dead = true;
      ctl.timers.forEach(clearTimeout);
      ctl.unsub.forEach(function (f) { f(); });
      ctl.unsub = [];
      cancelAnimationFrame(ctl.raf);
      VOICE.stop();
      MIC.cancel();
      if (video) { try { video.pause(); } catch (e) {} }
      track('card_left', { index: card.index, item: item.id, kind: card.kind, ms: Date.now() - entry.shownAt });
    };

    if (card.kind === 'exposure') exposure();
    else if (entry.result) { renderTask(true); paintResult(false); sayLine(); }
    else if (live) task();
    return ctl;
  }

  /* ---------- the feed: move between cards ---------- */

  function frontierLocked() {
    var e = history[pos];
    return !!e && pos === history.length - 1 && e.card.kind === 'task' && !e.result;
  }
  function canNext() { return pos < history.length - 1 || !frontierLocked(); }
  function canPrev() { return pos > 0 && !frontierLocked(); }

  function peekEntry(dir) {
    if (dir === 'down') return history[pos - 1];
    if (pos < history.length - 1) return history[pos + 1];
    return { card: engine.next(), result: null };
  }

  /* Put card i on the screen as the current card. */
  function mount(i) {
    if (current) { current.leave(); current = null; }
    stack.textContent = '';
    pos = i;
    var entry = history[i];
    var live = i === history.length - 1 && (entry.card.kind === 'exposure' || !entry.result);
    currentNode = buildCard(entry, live ? 'live' : 'replay');
    stack.appendChild(currentNode);
    current = runCard(entry, currentNode, live);
    preload();
  }

  function commit(dir) {
    if (dir === 'down') { mount(pos - 1); return; }
    if (pos < history.length - 1) { mount(pos + 1); return; }
    var card = engine.serve();
    history.push({ card: card, result: null });
    while (history.length > cfg.historyMax) history.shift();
    persist();
    mount(history.length - 1);
    scheduleTester();
  }

  function slide(dir, peekNode) {
    if (animating) return;
    animating = true;
    var h = stack.clientHeight || 1, sign = dir === 'up' ? 1 : -1;
    var old = currentNode;
    var inc = peekNode;
    if (!inc) {
      inc = buildCard(peekEntry(dir), 'peek');
      inc.style.transform = 'translateY(' + (sign * h) + 'px)';
      stack.appendChild(inc);
    }
    if (current) { current.leave(); current = null; }
    SFX.swipe();
    void inc.offsetHeight;
    inc.classList.add('moving');
    inc.style.transform = 'translateY(0)';
    if (old) { old.classList.add('moving'); old.style.transform = 'translateY(' + (-sign * h) + 'px)'; }
    setTimeout(function () { animating = false; commit(dir); }, 270);
  }

  /* A swipe up on a task card with no answer. The first swipe opens the
     answer box. With the box open, the card stays and says why. */
  function nudgeLocked() {
    if (current && current.openTask && current.openTask()) return;
    if (current && current.shake) current.shake();
    toast('Answer first', true);
  }
  function goNext() {
    if (!started || animating || sheetOpen || party.lock) return;
    if (!canNext()) { nudgeLocked(); return; }
    slide('up');
  }
  function goPrev() {
    if (!started || animating || sheetOpen || party.lock || !canPrev()) return;
    slide('down');
  }

  /* Swipe with a finger or the mouse. */
  var drag = null;
  stack.addEventListener('pointerdown', function (e) {
    if (!started || animating || sheetOpen || party.lock || drag) return;
    /* The translation button is in the part of the screen where a swipe
       starts, so a swipe can start on it. Its tap is in endDrag. */
    var ctrl = e.target.closest && e.target.closest('button, .helpbox');
    if (ctrl && !(ctrl.classList && ctrl.classList.contains('tr-pill'))) return;
    drag = { id: e.pointerId, y0: e.clientY, t0: performance.now(), dy: 0, dir: null, ok: false, peek: null, sub: !!(e.target.closest && e.target.closest('.subline')), pill: !!ctrl };
    try { stack.setPointerCapture(e.pointerId); } catch (err) {}
  });
  stack.addEventListener('pointermove', function (e) {
    if (!drag || e.pointerId !== drag.id) return;
    var h = stack.clientHeight || 1;
    drag.dy = e.clientY - drag.y0;
    if (!drag.dir && Math.abs(drag.dy) > 8) {
      drag.dir = drag.dy < 0 ? 'up' : 'down';
      drag.ok = drag.dir === 'up' ? canNext() : canPrev();
      if (drag.ok) {
        drag.peek = buildCard(peekEntry(drag.dir), 'peek');
        stack.appendChild(drag.peek);
      }
    }
    if (!drag.dir) return;
    var sign = drag.dir === 'up' ? 1 : -1;
    var d = drag.dir === 'up' ? Math.min(0, drag.dy) : Math.max(0, drag.dy);
    if (!drag.ok) d *= 0.18;
    if (currentNode) currentNode.style.transform = 'translateY(' + d + 'px)';
    if (drag.peek) drag.peek.style.transform = 'translateY(' + (sign * h + d) + 'px)';
  });
  function endDrag(e) {
    if (!drag || e.pointerId !== drag.id) return;
    var g = drag;
    drag = null;
    try { stack.releasePointerCapture(e.pointerId); } catch (err) {}
    /* A tap. On the subtitle: its translation. On the rest of the card: the line again. */
    if (!g.dir) { if (e.type === 'pointerup') { if (soundBlocked) unblockSound(); else if (current && g.sub && current.translate && current.translate(g.pill ? 'button' : 'subtitle')) { /* done */ } else if (current) current.replay(); } return; }
    var h = stack.clientHeight || 1;
    var dist = Math.abs(g.dy), speed = dist / Math.max(1, performance.now() - g.t0);
    var forward = g.dir === 'up' ? g.dy < 0 : g.dy > 0;
    if (g.ok && forward && e.type === 'pointerup' && (dist > h * 0.18 || speed > 0.45)) { slide(g.dir, g.peek); return; }
    /* Not far enough, or not permitted: the card goes back. */
    if (currentNode) {
      currentNode.classList.add('moving');
      currentNode.style.transform = 'translateY(0)';
      var node = currentNode;
      setTimeout(function () { node.classList.remove('moving'); }, 280);
    }
    if (g.peek) g.peek.remove();
    if (!g.ok && g.dir === 'up' && dist > 30) nudgeLocked();
  }
  stack.addEventListener('pointerup', endDrag);
  stack.addEventListener('pointercancel', endDrag);

  var wheelLock = false;
  $('phone').addEventListener('wheel', function (e) {
    if (sheetOpen || !started) return;
    e.preventDefault();
    if (party.lock) { if (e.deltaY > 24) partyClose('wheel'); return; }
    if (wheelLock || Math.abs(e.deltaY) < 24) return;
    wheelLock = true;
    setTimeout(function () { wheelLock = false; }, 560);
    if (e.deltaY > 0) goNext(); else goPrev();
  }, { passive: false });

  document.addEventListener('keydown', function (e) {
    if (e.key === 'Escape' && sheetOpen) { closeSheet(); return; }
    if (!started || sheetOpen || e.metaKey || e.ctrlKey || e.altKey) return;
    if (party.lock) { if (e.key === 'ArrowDown' || e.key === 'PageDown') { e.preventDefault(); partyClose('key'); } return; }
    if (e.key === 'ArrowDown' || e.key === 'PageDown') { e.preventDefault(); goNext(); }
    else if (e.key === 'ArrowUp' || e.key === 'PageUp') { e.preventDefault(); goPrev(); }
    else if (/^[1-4]$/.test(e.key) && current) current.pressOption(Number(e.key) - 1);
  });

  /* ---------- HUD and toasts ---------- */

  function renderHud(bump) {
    var s = engine.stats();
    $('hudScore').textContent = String(s.score);
    var c = $('hudCombo');
    c.hidden = s.combo < 2;
    c.textContent = '×' + s.combo;
    if (bump && s.combo >= 2) { c.classList.remove('bump'); void c.offsetWidth; c.classList.add('bump'); }
    var chips = $('hudChips');
    chips.textContent = '';
    if (s.doubleLeft > 0) chips.appendChild(el('span', 'chip', '2× · ' + s.doubleLeft));
    if (s.shield > 0) {
      var sh = el('span', 'chip shield');
      sh.appendChild(icon('shield'));
      sh.appendChild(document.createTextNode('Shield'));
      chips.appendChild(sh);
    }
    /* The ring: the number of the round, and how much of it is done. When a
       round is complete, the ring stays full until the celebration closes. */
    var ring = $('hudRound'), u = s.unit;
    ring.hidden = !u || u.free || mode !== 'course';
    if (!ring.hidden) {
      var n = party.due ? party.due.unit : u.unit, part = party.due ? 1 : Math.max(0, Math.min(1, u.progress || 0));
      var was = Number(ring.getAttribute('data-part') || 0);
      $('hudRoundN').textContent = String(n);
      $('hudRoundFill').style.strokeDashoffset = String(100 - 100 * part);
      ring.setAttribute('data-part', String(part));
      ring.setAttribute('aria-label', partyText().roundN.replace('{n}', n) + ': ' + Math.round(100 * part) + '%');
      ring.classList.toggle('full', part >= 1);
      ring.classList.toggle('zero', part <= 0);
      if (part > was + 0.001) { ring.classList.remove('bump'); void ring.offsetWidth; ring.classList.add('bump'); }
    }
  }

  var toastTimer = 0;
  /* sub: a second line, in the first language of the user (the meaning of a
     frame). The message then stays longer. */
  function toast(text, quiet, sub) {
    var t = $('toast');
    t.textContent = '';
    t.classList.toggle('long', !!sub);
    t.appendChild(el('b', quiet ? 'quiet' : '', text));
    if (sub) t.appendChild(el('small', '', sub));
    clearTimeout(toastTimer);
    toastTimer = setTimeout(function () { t.textContent = ''; }, sub ? 2800 : 1500);
  }

  /* ---------- the round is complete: the celebration ----------
     A round is one unit: its words, then its pattern sentences. The answer
     that completes it gives the counts of the round (engine: unitDone). The
     feed stops, and a screen shows confetti, a short tune, stars for the
     share of correct answers, the frame and the words of the round, and the
     result. The button or a swipe up starts the next round. The texts are in
     the first language of the user. */
  var PARTY_TEXT = {
    en: { round: 'Round {n} complete!', course: 'Course complete!', perfect: 'Perfect round', great: 'Great round', done: 'Round done',
          learned: 'You learned', correct: 'correct', combo: 'best combo', points: 'points',
          next: 'Next round', words: '{n} new words', phrases: '{n} new phrases', keep: 'Keep going', keepNote: 'All rounds are done', swipe: 'or swipe up', roundN: 'Round {n}' },
    es: { round: '¡Ronda {n} completada!', course: '¡Curso completado!', perfect: 'Ronda perfecta', great: 'Muy bien', done: 'Ronda terminada',
          learned: 'Has aprendido', correct: 'aciertos', combo: 'mejor combo', points: 'puntos',
          next: 'Siguiente ronda', words: '{n} palabras nuevas', phrases: '{n} frases nuevas', keep: 'Seguir', keepNote: 'Has terminado todas las rondas', swipe: 'o desliza hacia arriba', roundN: 'Ronda {n}' }
  };
  var party = { due: null, lock: false, open: false, armed: false, timers: [], raf: 0, shownAt: 0 };
  function partyText() { return PARTY_TEXT[helpLang()] || PARTY_TEXT.en; }
  function partyLater(fn, ms) { party.timers.push(setTimeout(fn, ms)); }

  /* The answer completed a round. From now the feed does not move: the
     celebration comes a moment later, when the user saw that the answer is
     correct. */
  function partyDue(done) {
    party.due = done; party.lock = true;
    track('round_complete', { unit: done.unit, cards: done.cards, answers: done.answers, correct: pct(done.right, done.answers),
      seconds: Math.round(done.ms / 1000), best_combo: done.combo, points: done.points, last: done.next == null || undefined });
    partyLater(function () { if (party.due === done && !party.open) partyShow(done); }, cfg.round.showAfterMs);
  }

  function partyShow(done) {
    var T = partyText(), box = $('party'), l1 = helpLang();
    var rate = done.answers ? done.right / done.answers : 1;
    var stars = rate >= cfg.round.stars[1] ? 3 : (rate >= cfg.round.stars[0] ? 2 : 1);
    var unitDef = UNITS[done.unit - 1] || {};
    party.open = true; party.armed = false; party.shownAt = Date.now();
    /* The card under the screen stops: its clip, its timers and the music. */
    if (current) { current.leave(); current = null; }
    MUSICBOX.pause();

    $('partyRibbon').textContent = rate >= 1 ? T.perfect : (stars >= 2 ? T.great : T.done);
    $('partyTitle').textContent = done.next == null ? T.course : T.round.replace('{n}', done.unit);
    var starBox = $('partyStars');
    starBox.textContent = '';
    for (var i = 0; i < 3; i++) {
      var st = el('i', i < stars ? 'on' : '');
      st.appendChild(icon('star'));
      st.style.setProperty('--d', (380 + i * 240) + 'ms');
      starBox.appendChild(st);
      if (i < stars) (function (k) { partyLater(function () { SFX.star(k); buzz(12); }, 380 + k * 240); })(i);
    }

    /* The frame of the round with its meaning, then the words. */
    var learned = $('partyLearned');
    learned.textContent = '';
    learned.appendChild(el('small', 'party-label', T.learned));
    var frame = unitDef.label ? (unitDef.label[settings.learn] || unitDef.label.en) : '';
    if (frame) {
      var f = el('p', 'party-frame');
      f.appendChild(el('b', '', frame));
      if (unitDef.label[l1] && unitDef.label[l1] !== frame) f.appendChild(el('span', '', unitDef.label[l1]));
      learned.appendChild(f);
    }
    var mine = done.words.map(function (id) { return ITEM[id]; }).filter(Boolean);
    var list = el('ul', 'party-words' + (mine.some(function (it) { return it.type === 'phrase'; }) ? ' phrases' : ''));
    mine.forEach(function (it, n) {
      var li = el('li');
      li.style.setProperty('--d', (760 + n * 110) + 'ms');
      if (it.emoji) li.appendChild(el('i', '', it.emoji));
      li.appendChild(el('b', '', word(it)));
      if (it[l1] && it[l1] !== word(it)) li.appendChild(el('span', '', it[l1]));
      list.appendChild(li);
    });
    learned.appendChild(list);

    /* The result: the share of correct answers, the best combo, the points. */
    var stats = $('partyStats');
    stats.textContent = '';
    function tile(label) {
      var d = el('div'), dd = el('dd', '', '');
      d.appendChild(el('dt', '', label)); d.appendChild(dd); stats.appendChild(d);
      return dd;
    }
    function countUp(node, to, show, delay) {
      node.textContent = show(0);
      partyLater(function () {
        var t0 = performance.now(), last = -1;
        (function step() {
          if (!party.open) return;
          var k = Math.min(1, (performance.now() - t0) / 800), v = Math.round(to * (1 - Math.pow(1 - k, 3)));
          node.textContent = show(v);
          var beat = Math.floor(k * 10);
          if (beat !== last && k < 1) { last = beat; SFX.tick(); }
          if (k < 1) party.raf2 = requestAnimationFrame(step);
        })();
      }, delay);
    }
    countUp(tile(T.correct), Math.round(100 * rate), function (v) { return v + '%'; }, 1050);
    tile(T.combo).textContent = '×' + done.combo;
    countUp(tile(T.points), done.points, function (v) { return v.toLocaleString(l1); }, 1150);

    var btn = $('partyNext');
    btn.textContent = '';
    btn.appendChild(document.createTextNode(done.next == null ? T.keep : T.next));
    var nextItems = (UNITS[done.next - 1] || { words: [] }).words.map(function (id) { return ITEM[id]; }).filter(Boolean);
    var isPhrases = nextItems.length > 0 && nextItems.every(function (it) { return it.type === 'phrase'; });
    btn.appendChild(el('small', '', done.next == null ? T.keepNote : (isPhrases ? T.phrases : T.words).replace('{n}', done.newWords)));
    $('partyHint').textContent = T.swipe;

    box.classList.remove('in', 'out');
    box.hidden = false;
    void box.offsetWidth;
    box.classList.add('in');
    confetti();
    SFX.fanfare();
    buzz([30, 50, 30, 50, 90]);
    renderHud(false);
    /* A tap that was for the card must not close the screen. */
    partyLater(function () { party.armed = true; try { btn.focus({ preventScroll: true }); } catch (e) {} }, cfg.round.armMs);
  }

  /* Confetti: two bursts from the lower corners, then pieces that fall from
     the top for three seconds. One canvas, no library. */
  function confetti() {
    var cv = $('partyConfetti'), box = $('party');
    var w = box.clientWidth || 1, h = box.clientHeight || 1, dpr = Math.min(2, window.devicePixelRatio || 1);
    cv.width = Math.round(w * dpr); cv.height = Math.round(h * dpr);
    var g = cv.getContext && cv.getContext('2d');
    if (!g) return;
    var calm = !!window.matchMedia && window.matchMedia('(prefers-reduced-motion: reduce)').matches;
    var COLORS = ['#ff3b6b', '#ffd23f', '#33d68a', '#fff6e6', '#4cc9f0', '#b388ff'];
    var bits = [];
    function shoot(n, x, y, angle, spread, speed) {
      for (var i = 0; i < n; i++) {
        var a = angle + (Math.random() - 0.5) * spread, v = speed * (0.5 + Math.random() * 0.7);
        bits.push({ x: x, y: y, vx: Math.cos(a) * v, vy: Math.sin(a) * v, w: 6 + Math.random() * 7, h: 4 + Math.random() * 9,
                    r: Math.random() * 6.28, vr: (Math.random() - 0.5) * 0.4, tilt: Math.random() * 6.28, vt: 0.08 + Math.random() * 0.14,
                    c: COLORS[Math.floor(Math.random() * COLORS.length)], round: Math.random() < 0.25 });
      }
    }
    function burst(n) { shoot(n, -10, h * 0.74, -1.05, 0.95, h * 0.03); shoot(n, w + 10, h * 0.74, -2.09, 0.95, h * 0.03); }
    function draw() {
      g.setTransform(dpr, 0, 0, dpr, 0, 0);
      g.clearRect(0, 0, w, h);
      bits.forEach(function (b) {
        g.save();
        g.translate(b.x, b.y); g.rotate(b.r); g.scale(1, Math.cos(b.tilt));
        g.fillStyle = b.c;
        if (b.round) { g.beginPath(); g.arc(0, 0, b.w / 2, 0, 6.2832); g.fill(); } else g.fillRect(-b.w / 2, -b.h / 2, b.w, b.h);
        g.restore();
      });
    }
    if (calm) {
      /* Less motion: the pieces lie still. */
      for (var i = 0; i < 70; i++) shoot(1, Math.random() * w, Math.random() * h * 0.5, 0, 0, 0);
      draw();
      return;
    }
    burst(70);
    var t0 = performance.now(), prev = t0, second = false, rained = 0;
    (function frame(now) {
      if (!party.open) return;
      now = now || performance.now();
      var dt = Math.min(3, (now - prev) / 16.67), t = now - t0;
      prev = now;
      if (!second && t > 700) { second = true; burst(40); }
      /* About 40 pieces in a second, from 0.3 to 3.3 seconds. */
      if (t > 300 && t < 3300) { var want = Math.floor((t - 300) * 0.04); while (rained < want) { rained += 1; shoot(1, Math.random() * w, -12, 1.57, 0.7, 2 + Math.random() * 2.5); } }
      var drag = Math.pow(0.985, dt);
      bits = bits.filter(function (b) {
        b.vy += 0.24 * dt; b.vx *= drag; b.vy *= drag;
        b.tilt += b.vt * dt; b.r += b.vr * dt;
        b.x += (b.vx + Math.sin(b.tilt) * 0.9) * dt; b.y += b.vy * dt;
        return b.y < h + 24;
      });
      draw();
      if (bits.length || t < 3300) party.raf = requestAnimationFrame(frame);
    })();
  }

  function partyReset() {
    party.timers.forEach(clearTimeout);
    party.timers = [];
    cancelAnimationFrame(party.raf); cancelAnimationFrame(party.raf2);
    party.due = null; party.lock = false; party.open = false; party.armed = false;
    var box = $('party');
    box.hidden = true;
    box.classList.remove('in', 'out');
  }
  /* The next round starts: its first card is the next card. */
  function partyClose(how) {
    if (!party.open || !party.armed) return;
    var done = party.due, T = partyText();
    party.armed = false;
    track('round_continue', { unit: done.unit, how: how, seconds: Math.round((Date.now() - party.shownAt) / 100) / 10 });
    SFX.unlock();
    $('party').classList.add('out');
    partyLater(function () {
      partyReset();
      renderHud(false);
      if (done.next != null) toast(T.roundN.replace('{n}', done.next), true);
      goNext();
    }, 220);
  }
  window.NOVATOK.showRound = function (done) { if (started && !party.lock) partyDue(done); };   // for the test tools: the celebration with these counts
  $('partyNext').addEventListener('click', function () { partyClose('button'); });
  (function () {
    var y0 = null, box = $('party');
    box.addEventListener('pointerdown', function (e) { y0 = e.clientY; });
    box.addEventListener('pointerup', function (e) { if (y0 != null && y0 - e.clientY > 50) partyClose('swipe'); y0 = null; });
    box.addEventListener('pointercancel', function () { y0 = null; });
  })();

  /* ---------- tester panel ---------- */

  var testerQueued = false;
  function scheduleTester() {
    if (testerQueued || !engine) return;
    testerQueued = true;
    setTimeout(function () { testerQueued = false; renderTester(); }, 120);
  }

  function describe(row) {
    if (row.event === 'answer') return (row.correct ? '✓ ' : '✗ ') + row.item + ' · ' + row.task + ' · ' + (row.ms / 1000).toFixed(1) + ' s' + (row.helped ? ' · helped' : '') + (row.timeout ? ' · time' : '');
    if (row.event === 'card_shown') return row.item + ' · ' + (row.task || (row.again ? 'watch again' : 'new word')) + (row.replay ? ' · replay' : '');
    if (row.event === 'card_left') return row.item + ' · ' + (row.ms / 1000).toFixed(1) + ' s on card';
    if (row.event === 'power_up') return row.type;
    if (row.event === 'combo') return '×' + row.combo;
    if (row.event === 'help_opened') return row.item + ' · ' + row.lang;
    if (row.event === 'band_opened') return 'level ' + row.band;
    if (row.event === 'stage_opened') return 'level ' + row.unit + (row.frame ? ' · ' + row.frame : ' · words');
    return row.item || '';
  }

  function renderTester() {
    var s = engine.stats();
    var voiceName = { device: 'Device voice', claude: 'Claude voice', none: 'No voice: text only' }[VOICE.engine()];
    var micName = session.micOff ? 'Off: tap cards' : { dictation: 'Speech-to-text', self: 'Self-check', off: 'Refused: tap cards' }[MIC.mode()];
    var modeName = { push: 'Push: harder', steady: 'Steady', support: 'Support: easier' }[s.mode];
    [$('tester'), $('testerSheet')].forEach(function (root) {
      if (!root) return;
      root.textContent = '';
      function section(title, rows) {
        var sec = el('section');
        sec.appendChild(el('h3', '', title));
        if (rows) {
          var dl = el('dl');
          rows.forEach(function (r) { dl.appendChild(el('dt', '', r[0])); dl.appendChild(el('dd', '', String(r[1]))); });
          sec.appendChild(dl);
        }
        root.appendChild(sec);
        return sec;
      }
      section('This session', [
        ['Cards viewed', s.ss.cards], ['Answers', s.ss.answers],
        ['Correct', pct(s.ss.right, s.ss.answers)], ['Helped', pct(s.ss.helped, s.ss.answers)],
        ['New words', s.ss.newWords], ['Best combo', s.ss.bestCombo]
      ]);
      section('Engine', [
        ['Mode', modeName],
        ['Correct, last ' + cfg.rateWindow, s.rate == null ? 'no data' : Math.round(s.rate * 100) + '%'],
        ['Target', Math.round(cfg.targetSuccess * 100) + '%'],
        ['Level open', mode === 'random' ? 'All: random content' : (s.unit ? s.unit.unit + (s.unit.pattern ? ' · pattern' : ' · words') : s.bandOpen)]
      ].concat(s.unit ? [['Understood in this stage', pct(s.unit.understood, s.unit.items)], ['Stage', pct(s.unit.step, s.unit.steps) + ' of all stages']] : []).concat([
        ['Easy mode (2 wrong)', s.easy ? 'On: plain words only' : 'Off']
      ]));
      var words = section('Word states');
      var bar = el('div', 'statebar'), legend = el('div', 'legend');
      s.counts.forEach(function (n, i) {
        var seg = el('i', 's' + i);
        seg.style.width = (100 * n / s.total) + '%';
        bar.appendChild(seg);
        var item = el('span');
        item.appendChild(el('i', 's' + i));
        item.appendChild(document.createTextNode(ENGINE.NAMES[i] + ' ' + Math.round(100 * n / s.total) + '%'));
        legend.appendChild(item);
      });
      words.appendChild(bar);
      words.appendChild(legend);
      if (FEED_REAL.length) {
        var inMem = FEED_REAL.filter(function (c) { return clipReady(srcOf(c)); }).length;
        var st = clipStats.starts.slice().sort(function (a, b) { return a - b; });
        section('Real clips', [
          ['In memory', pct(inMem, FEED_REAL.length)],
          ['Start time, median', st.length ? (st[Math.floor((st.length - 1) / 2)] / 1000).toFixed(2) + ' s' : 'no data'],
          ['Slow starts', pct(clipStats.slow, clipStats.shown)],
          ['Not ready: placeholder', pct(clipStats.swapped, clipStats.shown + clipStats.swapped)],
          ['In memory when shown', pct(clipStats.nextReady, clipStats.nextSeen)]
        ]);
      }
      section('This device', (cfg.deviceVoice ? [['Voice', voiceName]] : []).concat([['Mic check', micName], ['Music', MUSICBOX.now() || (MUSIC.length ? 'off for this card' : 'no tracks yet')]]));
      var ev = section('Last events');
      var ul = el('ul', 'log');
      LOG.slice(-7).reverse().forEach(function (row) {
        var li = el('li');
        li.appendChild(el('b', '', row.event));
        li.appendChild(document.createTextNode(' ' + describe(row)));
        ul.appendChild(li);
      });
      ev.appendChild(ul);
    });
  }

  /* ---------- settings ---------- */

  function check(id, on) { var n = $(id); if (n) n.checked = !!on; }
  function syncSettings() {
    check('startLearnEn', settings.learn === 'en'); check('startLearnEs', settings.learn === 'es');
    check('setLearnEn', settings.learn === 'en'); check('setLearnEs', settings.learn === 'es');
    check('setVoiceAuto', settings.voice === 'auto'); check('setVoiceDevice', settings.voice === 'device'); check('setVoiceClaude', settings.voice === 'claude');
    check('setMicOff', session.micOff);
    check('setSfx', settings.sfx);
    check('setMusic', settings.music);
  }
  /* The language to learn. A change starts the feed again in that language. */
  function setLearn(lang) {
    if (lang === settings.learn || LEARN.indexOf(lang) < 0) { syncSettings(); return; }
    persist();                 // the progress of the language that the user leaves
    settings.learn = lang;
    /* The choice is saved at once, not only at "Tap to start". */
    var data = store.get(); data.settings = settings; store.set(data);
    track('learn_language', { lang: lang });
    restart();
  }
  ['startLearnEn', 'startLearnEs', 'setLearnEn', 'setLearnEs'].forEach(function (id) {
    if ($(id)) $(id).addEventListener('change', function (e) { if (e.target.checked) setLearn(e.target.value); });
  });
  /* The choice shows only when the two languages have clips. */
  if (LEARN.length < 2) Array.prototype.forEach.call(document.querySelectorAll('.learn-choice'), function (n) { n.remove(); });
  if (!cfg.deviceVoice && $('voiceSetting')) $('voiceSetting').remove();
  ['setVoiceAuto', 'setVoiceDevice', 'setVoiceClaude'].forEach(function (id) {
    if (!$(id)) return;
    $(id).addEventListener('change', function (e) {
      if (!e.target.checked) return;
      settings.voice = e.target.value;
      VOICE.setPref(settings.voice);
      persist();
      scheduleTester();
    });
  });
  $('setMicOff').addEventListener('change', function (e) {
    session.micOff = e.target.checked;
    track(session.micOff ? 'cant_speak' : 'can_speak', {});
  });
  $('setSfx').addEventListener('change', function (e) { settings.sfx = e.target.checked; SFX.set(settings.sfx); persist(); });
  if (!MUSIC.length || !cfg.music.on) $('musicSetting').remove();
  else $('setMusic').addEventListener('change', function (e) {
    settings.music = e.target.checked;
    persist();
    if (settings.music) { if (current && current.music) current.music(); } else MUSICBOX.stop();
  });

  $('resetBtn').addEventListener('click', function () {
    track('back_to_start', {});
    restart();
  });
  /* Back to the start screen. The progress stays on the device: the user
     selects "Tap to start" or "Tap to continue" there. */
  function restart() {
    if (current) { current.leave(); current = null; }
    MUSICBOX.stop();
    partyReset();
    persist();
    closeSheet();
    history = []; pos = -1; started = false; currentNode = null;
    stack.textContent = '';
    session = { micOff: false, exposures: 0, sayHints: 0 };
    start({});
  }

  $('allLevelsBtn').addEventListener('click', function () {
    engine.openAllBands();
    persist();
    track('all_levels_opened', {});
    $('allLevelsBtn').disabled = true;
    $('allLevelsBtn').textContent = 'Open';
    scheduleTester();
    closeSheet();
    toast('All levels open', true);
  });

  function openSheet() {
    sheetOpen = true;
    syncSettings();
    var all = engine.stats().unit ? engine.stats().unit.last : engine.stats().bandOpen >= engine.stats().maxBand;
    $('allLevelsBtn').disabled = all;
    $('allLevelsBtn').textContent = all ? 'Open' : 'Open all';
    $('sheet').hidden = false;
    renderTester();
    $('closeSheet').focus();
  }
  function closeSheet() {
    sheetOpen = false;
    $('sheet').hidden = true;
    if (started) $('openSheet').focus();
  }
  $('openSheet').appendChild(icon('sliders'));
  $('closeSheet').appendChild(icon('close'));
  $('openSheet').addEventListener('click', openSheet);
  $('soundChip').addEventListener('click', unblockSound);
  $('closeSheet').addEventListener('click', closeSheet);
  $('sheet').addEventListener('click', function (e) { if (e.target === $('sheet')) closeSheet(); });

  /* ---------- start ---------- */

  /* resume: continue from the saved progress. If not, the feed starts from
     zero. random: all content in random order, with no units. */
  function begin(resume, random) {
    if (started) return;
    var saved = resume === true ? progressOf(settings.learn) : null;
    mode = random === true ? 'random' : 'course';
    if (saved) engine = makeEngine(saved);
    if (mode === 'random') {
      /* The engine from the start screen: the clips of its first cards are
         in memory or on their way. The other clips now load in a random
         order, because the cards come from all the units. */
      engine = randomEngine || makeEngine(null, true);
      warmQueue = shuffled(warmQueue);
    }
    randomEngine = null;
    started = true;
    persist();                 // after "Tap to start", the first answer replaces the saved progress of this language
    /* The course: the plan from before the tap can hold clips that are not
       in memory yet. From now a card never waits, so the next cards are
       planned again: words with a clip in memory first. Random content keeps
       its plan, because its clips were fetched for that plan. */
    if (mode !== 'random') engine.replan();
    if (cfg.deviceVoice) VOICE.unlock();
    SFX.unlock();
    unlockPlayer();
    MUSICBOX.unlock();
    $('start').hidden = true;
    $('hud').hidden = false;
    renderHud(false);
    var s = engine.stats();
    track('session_start', { session: s.session, learn: settings.learn, voice: VOICE.engine(),
      mic: MIC.mode(), level: s.unit ? s.unit.unit : s.bandOpen, new_session: engine.newSession, continued: !!saved || undefined, random: mode === 'random' || undefined });
    if (mode === 'random') toast('Random content', true);
    goNext();
  }
  $('go').addEventListener('click', function () { begin(false); });
  $('goOn').addEventListener('click', function () { begin(true); });
  $('goRandom').addEventListener('click', function () { begin(false, true); });

  function makeEngine(saved, random) {
    engineLang = settings.learn;
    var e = ENGINE.createEngine({
      /* Random content has the words and the phrases, not the pattern sentences. */
      items: random ? FEED_ITEMS.filter(function (i) { return !i.pattern; }) : FEED_ITEMS,
      clips: FEED_CLIPS, config: random ? RANDOM_CFG : cfg, saved: saved || null,
      env: {
        mic: function () { return session.micOff ? 'off' : MIC.mode(); },
        voice: function () { return VOICE.engine() !== 'none' || FEED_REAL.length > 0; },
        /* A clip that the page could not fetch plays from the network, so the feed does not hide it. */
        ready: function (clip) { var r = CLIP[srcOf(clip)]; return !!r && (r.state === 'ready' || r.state === 'direct'); },
        /* After the start, a card never waits for a clip. */
        hurry: function () { return started; }
      }
    });
    if (random) e.openAllBands();
    return e;
  }
  /* The start screen: "Tap to continue" shows when the device has progress
     for the language. Then "Tap to start" is the second button. */
  function paintStart() {
    var saved = progressOf(settings.learn), on = $('goOn'), go = $('go');
    on.hidden = !saved;
    go.classList.toggle('second', !!saved);
    $('goNote').textContent = saved ? 'New session, from zero' : '';
    if (saved) {
      var inStage = FEED_ITEMS.filter(function (i) { return i.stage === saved.stage; })[0];
      var level = cfg.unit ? (inStage ? inStage.unit : 1) : saved.bandOpen;
      var words = FEED_ITEMS.filter(function (i) { return !i.pattern && saved.items[i.id] && saved.items[i.id].s >= ENGINE.S.SEEN; }).length;
      $('goOnNote').textContent = (cfg.unit ? 'Round ' : 'Level ') + level + ' · ' + words + (words === 1 ? ' word' : ' words');
    }
    var best = ((store.get().best || {})[settings.learn]) || 0;
    $('startBest').textContent = best > 0 ? 'Best score: ' + best : '';
  }

  function start(hotData) {
    var saved = store.get();
    /* With no saved choice, the first language of the user is the language
       of the device: an English device learns Spanish, all other devices
       learn English. (The saved choice can be lost: the storage of the page
       can come back empty. Then the feed must not change to the direction
       in which the frames are in a language that the user does not know.) */
    var deviceLang = String((navigator.languages && navigator.languages[0]) || navigator.language || '').toLowerCase();
    settings = Object.assign({ learn: deviceLang.indexOf('en') === 0 ? 'es' : 'en', voice: 'auto', sfx: true, music: true }, saved.settings || {});
    if (LEARN.indexOf(settings.learn) < 0) settings.learn = LEARN[0] || 'en';
    useLanguage(settings.learn);
    document.documentElement.setAttribute('data-learn', settings.learn);
    VOICE.setPref(settings.voice);
    SFX.set(settings.sfx);
    /* The feed behind the start screen starts from zero. "Tap to continue" replaces it with the saved progress. */
    mode = 'course';
    randomEngine = makeEngine(null, true);
    engine = makeEngine(null);
    warmAll();
    clipProgress();
    syncSettings();
    $('start').hidden = false;
    $('hud').hidden = true;
    paintStart();
    renderTester();
    BRIDGE.ready();
  }

  /* The artifact gives two extra features when the viewer permits them:
     a Claude voice, and speech-to-text for the mic cards. */
  if (window.claude && typeof window.claude.use === 'function') {
    try {
      if (cfg.deviceVoice) window.claude.use('tts').then(function (ns) { VOICE.setClaude(ns); scheduleTester(); }).catch(function () {});
      window.claude.use('dictation').then(function (ns) { MIC.init(ns); scheduleTester(); }).catch(function () {});
    } catch (e) {}
  }
  VOICE.onChange(scheduleTester);

  window.addEventListener('pagehide', function () {
    if (!engine) return;
    var s = engine.stats();
    track('session_end', { cards: s.ss.cards, answers: s.ss.answers, score: s.score });
    persist();
  });

  /* Keep the place across a new published version: progress is in storage,
     so a new version starts on the start screen with the progress kept. */
  var hot = window.claude && window.claude.hot;
  if (hot && typeof hot.snapshot === 'function') { try { hot.snapshot(function () { return { started: started }; }); } catch (e) {} }
  if (hot && typeof hot.ready === 'function') hot.ready(start);
  else start((hot && hot.data) || {});
})();
