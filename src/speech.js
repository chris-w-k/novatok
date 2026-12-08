/* Sound out and speech in.

   VOICE  says the line of a placeholder clip. A real clip has its own sound
          and does not use this. Two engines:
            device  the browser's speech synthesis: immediate, one voice per device
            claude  the artifact `tts` capability: four voices, a short delay
          "auto" uses the device engine, and changes to the Claude engine when
          the device has no voice.

   MIC    checks what the user says on a mic card. Three modes:
            dictation  the artifact `dictation` capability (Chrome, desktop app)
            self       no speech-to-text here: the user says it, then taps
            off        microphone refused: the feed uses tap cards
   The speech check is lenient. It accepts a word that is recognisable. */

var VOICE = (function () {
  'use strict';
  var pref = 'auto';
  var claude = null;            // the tts namespace, or null
  var deviceBroken = false;     // the device engine made no sound
  var deviceWorked = false;
  var gen = 0;                  // stop() raises it; older speech does nothing more
  var listeners = [];

  function hasDevice() {
    return typeof window !== 'undefined' && 'speechSynthesis' in window && typeof window.SpeechSynthesisUtterance === 'function';
  }
  function engine() {
    if (pref === 'claude') return claude ? 'claude' : (hasDevice() && !deviceBroken ? 'device' : 'none');
    if (pref === 'device') return hasDevice() && !deviceBroken ? 'device' : (claude ? 'claude' : 'none');
    if (hasDevice() && !deviceBroken) return 'device';
    return claude ? 'claude' : 'none';
  }
  function changed() { listeners.forEach(function (fn) { try { fn(engine()); } catch (e) {} }); }

  function englishVoices(lang) {
    var all = [];
    try { all = window.speechSynthesis.getVoices() || []; } catch (e) {}
    var en = all.filter(function (v) { return /^en([-_]|$)/i.test(v.lang || ''); });
    var exact = en.filter(function (v) { return (v.lang || '').replace('_', '-').toLowerCase() === lang.toLowerCase(); });
    return exact.length ? exact : en;
  }

  /* A device with no voices, or with sound blocked, never fires onend.
     Nothing may wait for ever on a voice, so each line has a time limit. */
  function budget(text) { return Math.min(7000, 1400 + text.length * 90); }

  function deviceSay(text, who, mine) {
    return new Promise(function (resolve) {
      var done = false, started = false;
      function finish(ok) { if (!done) { done = true; clearTimeout(t1); clearTimeout(t2); resolve(ok); } }
      var t1 = setTimeout(function () {
        if (started || done) return;
        /* No sound started. If this engine never worked, stop using it. */
        if (!deviceWorked) { deviceBroken = true; changed(); }
        try { window.speechSynthesis.cancel(); } catch (e) {}
        finish(false);
      }, 1500);
      var t2 = setTimeout(function () { finish(started); }, budget(text));
      try {
        var u = new window.SpeechSynthesisUtterance(text);
        u.lang = who.lang || 'en-GB';
        u.pitch = who.pitch || 1;
        u.rate = who.rate || 1;
        var voices = englishVoices(u.lang);
        if (voices.length) u.voice = voices[(who.n || 0) % voices.length];
        u.onstart = function () { started = true; deviceWorked = true; };
        u.onend = function () { finish(true); };
        u.onerror = function () { finish(false); };
        if (mine !== gen) return finish(false);
        window.speechSynthesis.cancel();
        window.speechSynthesis.speak(u);
      } catch (e) { finish(false); }
    });
  }

  function claudeSay(text, who) {
    return new Promise(function (resolve) {
      var t = setTimeout(function () { resolve(false); }, budget(text) + 2500);
      try {
        claude.speak(text, { voice: who.claude || 'buttery', rate: Math.max(0.7, Math.min(1.5, who.rate || 1)), language: 'en' })
          .then(function () { clearTimeout(t); resolve(true); })
          .catch(function () { clearTimeout(t); resolve(false); });
      } catch (e) { clearTimeout(t); resolve(false); }
    });
  }

  /* Resolves true when the line was spoken to the end. */
  function speak(text, who) {
    var mine = gen;
    var e = engine();
    if (e === 'none' || !text) return Promise.resolve(false);
    if (e === 'claude') return claudeSay(text, who || {});
    return deviceSay(text, who || {}, mine).then(function (ok) {
      /* The device engine failed for the first time: try the other engine once. */
      if (!ok && mine === gen && engine() === 'claude') return claudeSay(text, who || {});
      return ok;
    });
  }

  function stop() {
    gen += 1;
    try { if (hasDevice()) window.speechSynthesis.cancel(); } catch (e) {}
    try { if (claude && claude.stop) { var p = claude.stop(); if (p && p.catch) p.catch(function () {}); } } catch (e) {}
  }

  /* iOS does not play sound before a tap. Call this from the start button. */
  function unlock() {
    try {
      if (!hasDevice()) return;
      var u = new window.SpeechSynthesisUtterance(' ');
      u.volume = 0;
      window.speechSynthesis.speak(u);
    } catch (e) {}
  }

  if (hasDevice()) {
    try { window.speechSynthesis.getVoices(); window.speechSynthesis.onvoiceschanged = function () {}; } catch (e) {}
  }

  return {
    speak: speak, stop: stop, unlock: unlock, engine: engine,
    loops: function () { return engine() === 'device'; },      // the device engine can repeat a line freely
    setPref: function (p) { pref = p; changed(); },
    pref: function () { return pref; },
    setClaude: function (ns) { claude = ns || null; changed(); },
    hasClaude: function () { return !!claude; },
    onChange: function (fn) { listeners.push(fn); }
  };
})();

var MIC = (function () {
  'use strict';
  var dict = null;        // the dictation namespace, or null
  var refused = false;    // the user said no to the microphone
  var cur = null;         // the mic card that listens now

  function mode() { return refused ? 'off' : (dict ? 'dictation' : 'self'); }

  /* ---------- lenient matching ---------- */

  /* The language that the user learns and speaks into the mic: 'en' or 'es'. */
  var LANG = 'en';
  var DICTATION = { en: 'en', es: 'es-ES' };
  function setLanguage(lang) { LANG = DICTATION[lang] ? lang : 'en'; }

  var NUMBERS = {
    en: { '0': 'zero', '1': 'one', '2': 'two', '3': 'three', '4': 'four', '5': 'five', '6': 'six', '7': 'seven', '8': 'eight', '9': 'nine', '10': 'ten' },
    es: { '0': 'cero', '1': 'uno', '2': 'dos', '3': 'tres', '4': 'cuatro', '5': 'cinco', '6': 'seis', '7': 'siete', '8': 'ocho', '9': 'nueve', '10': 'diez' }
  };
  function norm(s) {
    /* The accents go (móvil = movil, ñ = n): the speech-to-text and the user
       are not exact with them. */
    s = String(s || '').toLowerCase().replace(/[’‘`]/g, "'");
    try { s = s.normalize('NFD').replace(/[\u0300-\u036f]/g, ''); } catch (e) {}
    if (LANG === 'en') {
      s = s.replace(/\bt[\s-]?shirts?\b|\btee[\s-]?shirts?\b/g, 'tshirt')
        .replace(/\bhot[\s-]?dogs?\b/g, 'hotdog')
        .replace(/\bpop[\s-]?corn\b/g, 'popcorn')
        .replace(/\bi am\b/g, "i'm").replace(/\bdo not\b/g, "don't");
    }
    var numbers = NUMBERS[LANG] || NUMBERS.en;
    return s.replace(/[^a-z0-9' ]+/g, ' ')
      .split(/\s+/).filter(Boolean)
      .map(function (w) { return numbers[w] || w; });
  }
  function distance(a, b) {
    if (a === b) return 0;
    var prev = [], i, j;
    for (j = 0; j <= b.length; j++) prev[j] = j;
    for (i = 1; i <= a.length; i++) {
      var row = [i];
      for (j = 1; j <= b.length; j++) {
        row[j] = Math.min(prev[j] + 1, row[j - 1] + 1, prev[j - 1] + (a[i - 1] === b[j - 1] ? 0 : 1));
      }
      prev = row;
    }
    return prev[b.length];
  }
  function near(heard, want) {
    if (heard === want) return true;
    var h = heard.replace(/'/g, ''), w = want.replace(/'/g, '');
    if (h === w || h === w + 's' || h + 's' === w) return true;
    var allow = w.length <= 3 ? 0 : (w.length <= 5 ? 1 : 2);
    return distance(h, w) <= allow;
  }
  /* The words of `want` must be in `heard`, in sequence. A phrase of four or
     more words can miss one word. */
  function contains(heard, want) {
    if (!want.length) return false;
    var need = want.length >= 4 ? want.length - 1 : want.length;
    var hit = 0, from = 0;
    for (var i = 0; i < want.length; i++) {
      for (var j = from; j < heard.length; j++) {
        if (near(heard[j], want[i])) { hit += 1; from = j + 1; break; }
      }
    }
    return hit >= need;
  }
  function matches(text, item) {
    var heard = norm(text);
    if (!heard.length) return false;
    var targets = LANG === 'en' ? [item.en].concat(item.accept || []) : [item[LANG] || item.en].concat(item['accept_' + LANG] || []);
    /* A pattern sentence ("This is my dog."): one word of a long sentence can
       be missing, but not the word of the sentence ("dog"). */
    var must = item.must && item.must[LANG];
    if (must && !contains(heard, norm(must))) return false;
    for (var i = 0; i < targets.length; i++) if (contains(heard, norm(targets[i]))) return true;
    return false;
  }

  /* ---------- dictation ---------- */

  function init(ns) {
    dict = ns || null;
    if (!dict) return;
    try {
      dict.onPartial(function (e) { feed(e && e.text, false); });
      dict.onFinal(function (e) { feed(e && e.text, true); });
      dict.onState(function (e) {
        if (!cur || !e) return;
        if (e.state === 'listening') { cur.listening = true; if (cur.hooks.onListening) cur.hooks.onListening(); }
        else if (e.state === 'idle' && cur.listening) {
          /* The dictation stopped (silence, hidden tab). Give the last words
             a moment to arrive, then tell the card. */
          var mine = cur;
          setTimeout(function () { if (cur === mine) { cur = null; mine.hooks.onEnded && mine.hooks.onEnded(mine.text); } }, 350);
        }
      });
    } catch (e) { dict = null; }
  }

  function feed(text, final) {
    if (!cur || !text) return;
    var all = (cur.finals + ' ' + text).trim();
    if (final) cur.finals = all;
    cur.text = all;
    if (cur.hooks.onText) cur.hooks.onText(all, !!final);
    if (matches(all, cur.item)) {
      var done = cur; cur = null;
      stopDictation();
      done.hooks.onMatch(all);
    }
  }

  function stopDictation() {
    try { var p = dict && dict.stop(); if (p && p.catch) p.catch(function () {}); } catch (e) {}
  }

  /* Call this directly from the click on the mic button, with nothing awaited
     before it. The first call asks the user for permission one time. */
  function startFromClick(item, hooks) {
    if (mode() !== 'dictation') return false;
    cancel();
    var mine = cur = { item: item, hooks: hooks, finals: '', text: '', listening: false };
    var p;
    /* The dictation listens in the language that the user learns, not in the language of the browser. */
    try { p = dict.start({ language: DICTATION[LANG] }); } catch (e) { p = Promise.reject(e); }
    Promise.resolve(p).catch(function (err) {
      var code = String((err && (err.code || err.reason || err.message)) || err || '');
      if (cur === mine) cur = null;
      if (/not_granted/.test(code)) refused = true;
      if (hooks.onRefused) hooks.onRefused(/not_granted/.test(code) ? 'not_granted' : (code || 'dismissed'));
    });
    return true;
  }

  /* The card left, or its time ended. Returns the words heard so far. */
  function cancel() {
    var text = cur ? cur.text : '';
    if (cur) { cur = null; stopDictation(); }
    return text;
  }

  return { init: init, mode: mode, startFromClick: startFromClick, cancel: cancel, matches: matches, setLanguage: setLanguage,
           hasDictation: function () { return !!dict; } };
})();

if (typeof module === 'object' && module.exports) module.exports = { MIC: MIC };
