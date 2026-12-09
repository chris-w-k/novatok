/* The adaptive engine. Pure logic: no DOM, no timers, no storage.
   It decides which card comes next, and it keeps the word states, the score,
   the combo and the power-ups. The same file runs in the page and in the
   Node tests.

   Word states:  New -> Seen -> Recognised -> Spoken -> Known
     Seen        the user saw the exposure card
     Recognised  correct on a tap card
     Spoken      correct on a mic card
     Known       correct on two different days
   A correct answer moves a word up one state. A wrong answer moves it down
   one state (not below Seen) and brings it back after a few cards.

   Unit mode (CONFIG.unit): the feed teaches in units. Each item has a stage
   (content.js: unit 1 words, unit 1 pattern sentences, unit 2 words, ...).
   Only the items of the open stages come. The next stage opens when the user
   understands each item of the open stage: N correct answers with no help,
   and no wrong answer that waits for its second try. */
(function (root, factory) {
  if (typeof module === 'object' && module.exports) module.exports = factory();
  else root.ENGINE = factory();
})(typeof self !== 'undefined' ? self : this, function () {
  'use strict';

  var S = { NEW: 0, SEEN: 1, RECOGNISED: 2, SPOKEN: 3, KNOWN: 4 };
  var NAMES = ['New', 'Seen', 'Recognised', 'Spoken', 'Known'];

  function pad(n) { return (n < 10 ? '0' : '') + n; }
  function dayString(ms) {
    var d = new Date(ms);
    return d.getFullYear() + '-' + pad(d.getMonth() + 1) + '-' + pad(d.getDate());
  }
  function addDays(day, n) {
    var p = day.split('-').map(Number);
    return dayString(new Date(p[0], p[1] - 1, p[2] + n).getTime());
  }

  function createEngine(o) {
    var items = o.items, cfg = o.config, clips = o.clips;
    var rng = o.rng || Math.random;
    var now = o.now || Date.now;
    var env = {
      mic: (o.env && o.env.mic) || function () { return 'dictation'; },   // 'dictation' | 'self' | 'off'
      voice: (o.env && o.env.voice) || function () { return true; },      // can the page speak?
      ready: (o.env && o.env.ready) || null,                              // is this real clip in memory? (optional)
      hurry: (o.env && o.env.hurry) || null                               // true: a card must not wait for a clip (optional)
    };
    var byId = {};
    items.forEach(function (i) { byId[i.id] = i; });
    var maxBand = items.reduce(function (m, i) { return Math.max(m, i.band); }, 1);
    var hasVideo = {};
    items.forEach(function (i) { hasVideo[i.id] = (clips[i.id] || []).some(function (c) { return c.type === 'video'; }); });
    /* A spotlight word has a clip that stands out (a clip with an emotion,
       the security camera clip, the dance routine). Such a word can come
       early, also before its level is open, so that a new user sees these
       clips. */
    var isSpot = {};
    items.forEach(function (i) { isSpot[i.id] = (clips[i.id] || []).some(function (c) { return c.type === 'video' && c.spot; }); });
    function plain(i) { return i.type !== 'phrase'; }
    /* Unit mode. */
    var U = cfg.unit || null;
    function stageOf(i) { return i.stage || 1; }
    var stages = [];
    items.forEach(function (i) { if (stages.indexOf(stageOf(i)) < 0) stages.push(stageOf(i)); });
    stages.sort(function (x, y) { return x - y; });
    var hasLatest = {};
    items.forEach(function (i) { hasLatest[i.id] = (clips[i.id] || []).some(function (c) { return c.type === 'video' && c.latest; }); });

    var queue = [];          // planned cards, not shown yet
    var trail = [];          // the last two cards shown
    var lastServed = null;   // the card on screen
    var st = restore(o.saved);
    var newSession = beginOrContinueSession();

    /* ---------- state ---------- */

    function fresh() {
      return { v: 1, card: 0, session: 0, day: null, lastActive: 0, bandOpen: 1, stage: null, sinceNew: 99, streak: 0, wrongRun: 0, easy: false, easyRight: 0,
               window: [], fast: { n: 0, ok: true, done: false }, items: {},
               score: 0, best: 0, combo: 0, shield: 0, doubleLeft: 0, awards: 0,
               ss: null, life: { cards: 0, answers: 0, right: 0 }, ru: null, fin: false, vids: null };
    }

    function restore(saved) {
      var s = fresh();
      if (saved && saved.v === 1 && saved.items) {
        try { s = Object.assign(s, JSON.parse(JSON.stringify(saved))); } catch (e) { s = fresh(); }
      }
      items.forEach(function (i) {
        var p = s.items[i.id];
        if (!p) p = s.items[i.id] = { s: S.NEW, due: null, sess: 0, day: null, retry: false, last: -99, intro: -99, clip: null, task: null, days: [], seen: 0, right: 0, wrong: 0, solid: 0 };
        if (p.intro == null) p.intro = p.last;      // progress saved by an earlier version
        /* A task card that the user saw but did not answer (the page closed)
           must not make the word disappear. */
        if (p.s >= S.SEEN && p.due == null) p.due = s.card;
      });
      /* The videos that the user saw. A word and its pattern sentence use the
         same videos, so the list is for all items. (Progress that an earlier
         version saved has no list: it comes from the clips of each item.) */
      if (!s.vids) {
        s.vids = {};
        items.forEach(function (i) {
          (s.items[i.id].cs || []).forEach(function (id) {
            var c = (clips[i.id] || []).filter(function (x) { return x.id === id; })[0];
            s.vids[c ? videoOf(c) : id] = 1;
          });
        });
      }
      if (s.stage == null || stages.indexOf(s.stage) < 0) s.stage = stages[0];
      if (U && !s.ru) s.ru = newRound(unitOf(s.stage));
      return s;
    }

    function beginOrContinueSession() {
      var t = now(), today = dayString(t);
      var isNew = !st.session || !st.ss || t - st.lastActive > cfg.sessionGapMinutes * 60000 || st.day !== today;
      if (isNew) {
        st.session += 1;
        st.day = today;
        st.score = 0; st.combo = 0; st.shield = 0; st.doubleLeft = 0;
        st.ss = { cards: 0, answers: 0, right: 0, helped: 0, newWords: 0, bestCombo: 0, startedAt: t };
      }
      st.lastActive = t;
      return isNew;
    }

    function P(id) { return st.items[id]; }
    /* The unit (the round) of a stage, and the counts for one round: the
       page shows them when the round is complete. */
    function unitOf(stage) {
      var first = items.filter(function (i) { return stageOf(i) === stage; })[0];
      return first ? first.unit || 1 : 1;
    }
    function newRound(unit) { return { unit: unit, cards: 0, answers: 0, right: 0, points: 0, combo: 0, t0: now() }; }
    function between(range) { return range[0] + Math.floor(rng() * (range[1] - range[0] + 1)); }
    function pickOne(list) { return list[Math.floor(rng() * list.length)]; }
    function shuffle(list) {
      var a = list.slice();
      for (var i = a.length - 1; i > 0; i--) { var j = Math.floor(rng() * (i + 1)); var t = a[i]; a[i] = a[j]; a[j] = t; }
      return a;
    }

    function rate() {
      if (st.window.length < 3) return null;
      var right = st.window.filter(Boolean).length;
      return right / st.window.length;
    }
    function mode() {
      var r = rate();
      if (r == null) return 'steady';
      if (r > cfg.pushAbove) return 'push';
      if (r < cfg.supportBelow) return 'support';
      return 'steady';
    }

    function isDue(p, at) {
      return p.s >= S.SEEN && p.due != null && p.due <= at &&
             (p.sess || 0) <= st.session && (!p.day || p.day <= st.day);
    }

    /* ---------- planning ---------- */

    /* The feed must feel mixed, not "a new word, then a question on that
       word". So: new words come at random moments, words that are due come
       in random order, and a word the user knows can come back as a
       watch-only card in a different clip. */
    function planOne() {
      if (U) return planUnit();
      var pos = queue.length;
      var at = st.card + pos;                       // the index this card will get
      var prev = queue[pos - 1] || lastServed;
      var queued = {};
      queue.forEach(function (c) { queued[c.itemId] = true; });
      /* The word of a task card that has no answer yet must not be planned
         again: its next card depends on the answer. */
      var open1 = lastServed && lastServed.kind === 'task' && !lastServed.answered ? lastServed.itemId : null;
      function blocked(id) { return queued[id] || id === open1 || (prev && prev.itemId === id); }
      function untasked(p) { return p.right + p.wrong === 0; }

      var m = mode();
      /* A word that the user saw stays in the plan, also if its level is not open
         (a word of a latest clip can come before its level). */
      var open = items.filter(function (i) { return i.band <= st.bandOpen || P(i.id).s !== S.NEW; });
      /* Easy mode (two wrong answers in sequence): plain words only. The
         phrases wait, the new ones and the ones that the user saw. */
      var easy = !!st.easy;
      if (easy) { var plainOpen = open.filter(plain); if (plainOpen.length) open = plainOpen; }
      var due = open.filter(function (i) { return !blocked(i.id) && isDue(P(i.id), at); });
      var news = open.filter(function (i) { return P(i.id).s === S.NEW && !blocked(i.id); });
      /* A spotlight word can come before its level is open. */
      if (cfg.spot && !easy && !cfg.latestClipsFirst) items.forEach(function (i) {
        if (i.band > st.bandOpen && isSpot[i.id] && P(i.id).s === S.NEW && !blocked(i.id)) news.push(i);
      });
      /* The latest clips: their words can come before their level is open, so a tester sees the clips at once. */
      if (cfg.latestClipsFirst) items.forEach(function (i) {
        if (i.band > st.bandOpen && hasLatest[i.id] && P(i.id).s === S.NEW && !blocked(i.id)) news.push(i);
      });

      /* Words that wait for their first task: shown, never answered. */
      var waiting = open.filter(function (i) { var p = P(i.id); return p.s === S.SEEN && untasked(p); }).length +
                    queue.filter(function (c) { return c.kind === 'exposure' && !c.again; }).length;
      var tail = trail.concat(queue).slice(-2);
      var twoNew = tail.length === 2 && tail.every(function (c) { return c.kind === 'exposure' && !c.again; });
      var roomForNew = news.length > 0 && waiting < cfg.maxWaiting;

      /* 1. A word with a wrong answer comes back first. */
      var retry = due.filter(function (i) { return P(i.id).retry; });
      if (retry.length) return makeTask(pickOne(retry), prev);
      /* A word must not wait too long for its first question. */
      var fresh = due.filter(function (i) { return untasked(P(i.id)); });
      var late = fresh.filter(function (i) { return at - P(i.id).intro >= cfg.firstTaskMax; })
        .sort(function (x, y) { return P(x.id).intro - P(y.id).intro; });
      if (late.length) return makeTask(late[0], prev);
      /* 2. A new word, at a random moment. */
      if (roomForNew && !twoNew && rng() < cfg.newChance[m]) return makeExposure(pickNew(news, prev), prev, false);
      /* 3. A word that is due, in random order. The first question on a word
         waits until there is a choice of words to ask about. If not, the
         questions follow the sequence of the new words, and the user sees
         the pattern. */
      var reviews = due.filter(function (i) { return !untasked(P(i.id)); });
      var canAskFresh = fresh.length >= cfg.minChoice || (fresh.length > 0 && (!roomForNew || rng() < cfg.soloAskChance));
      /* First questions get a fixed share of the cards, or a long list of
         reviews makes each new word wait too long. */
      if (canAskFresh && (!reviews.length || rng() < cfg.freshShare)) return makeTask(pickOne(fresh), prev);
      if (reviews.length) return review(pickOne(reviews), prev, true);
      if (canAskFresh) return makeTask(pickOne(fresh), prev);
      /* 4. Nothing is due: a new word, if there is room. */
      if (roomForNew && !twoNew) return makeExposure(pickNew(news, prev), prev, false);
      /* 5. The feed has no end: a word that the user saw, but not in the last cards. */
      var extra = open.filter(function (i) {
        var p = P(i.id);
        return p.s >= S.SEEN && !blocked(i.id) && !p.retry && p.last <= at - 3 && !(untasked(p) && p.seen >= 2);
      });
      if (extra.length) return review(weighted(extra, at), prev, false);
      if (roomForNew) return makeExposure(pickNew(news, prev), prev, false);
      var any = (easy && items.some(function (i) { return plain(i) && P(i.id).s >= S.SEEN && !(prev && prev.itemId === i.id); }) ? items.filter(plain) : items)
        .filter(function (i) { return !(prev && prev.itemId === i.id) && P(i.id).s >= S.SEEN; })
        .sort(function (x, y) { return P(x.id).last - P(y.id).last; });
      if (any.length) return makeTask(any[0], prev);
      return makeExposure(items.filter(function (i) { return P(i.id).s === S.NEW; }).concat(items)[0], prev, false);
    }


    /* ---------- unit mode: planning ---------- */

    /* How many correct answers with no help an item needs. The feed adapts
       to the user: an item with no wrong answer and no help needs fewer (a
       tap for the meaning, then the mic). A pattern sentence needs fewer
       again when the user understands one sentence of the same frame: the
       frame is the new thing, and the user knows the word. After a wrong
       answer the item needs the full count. */
    function clean(p) { return !p.wrong && !p.help; }
    function framePassed(i) {
      return items.some(function (x) { return x !== i && !!x.pattern && stageOf(x) === stageOf(i) && (P(x.id).solid || 0) >= U.rightPattern; });
    }
    function need(i) {
      var p = P(i.id);
      if (i.pattern) return U.fastPattern && clean(p) && framePassed(i) ? Math.min(U.rightPattern, U.fastPattern) : U.rightPattern;
      return U.fastWord && clean(p) ? Math.min(U.rightWord, U.fastWord) : U.rightWord;
    }
    /* The user understands an item: enough correct answers with no help, and
       no wrong answer that waits for its second try. */
    function understood(i) {
      var p = P(i.id);
      /* A user who has many wrong answers must not stay in one stage for
         ever: after "maxAnswers" answers on an item, one correct answer is
         sufficient. */
      return !p.retry && ((p.solid || 0) >= need(i) || (p.right + p.wrong >= U.maxAnswers && p.right > 0));
    }
    /* A word and its pattern sentence ("dog", "This is my dog."). */
    function related(a, b) { return !!a && !!b && (a.base === b.id || b.base === a.id); }
    /* A clip that has a frame in the new language and no mixed version
       ("¡Este es mi sándwich!") waits for the pattern stage of its unit
       (clip.late): a new word comes first in a frame that the user knows.
       Random content has no pattern stages, so such a clip does not come
       there. An item that has no other clip is an exception: its clip comes. */
    function shown(i) {
      var all = clips[i.id] || [];
      /* A story has parts in the clips of different words (clip.after: the
         video of the part before). A part can come only when the user saw
         the part before it: the parts come in sequence, or not at all. */
      var open = all.filter(storyOpen);
      if (open.length) all = open;
      /* A clip that starts with a wrong form of the word ("say it right")
         is not the first clip of a new word: the first thing that the user
         hears is the right word. */
      if (P(i.id).s === S.NEW) {
        var first = all.filter(function (c) { return !c.notFirst; });
        if (first.length) all = first;
      }
      if (!cfg.mixFrames) return all;
      var ok = all.filter(function (c) { return !c.late || (U ? (st.free || st.stage >= c.late) : !cfg.randomOrder); });
      return ok.length ? ok : all;
    }
    function storyOpen(c) { return !c.after || !!(st.vids && st.vids[c.after]); }
    /* A clip of this item that the user has not seen, and that can play now. */
    function sawClip(p, c) { return (p.cs || []).indexOf(c.id) >= 0; }
    /* The video of a clip. The clip of a pattern sentence uses the video of a clip of its word (clip.of). */
    function videoOf(c) { return c.of || c.id; }
    /* The user saw this video, on a card of this item or of the item that shares the video (the word, or its sentence). */
    function sawVideo(p, c) { return sawClip(p, c) || !!(st.vids && st.vids[videoOf(c)]); }
    function hasUnseenClip(i) { var p = P(i.id); return shown(i).some(function (c) { return !sawVideo(p, c) && (c.type !== 'video' || inMemory(c)); }); }
    /* MORE VIDEOS BEFORE THE FIRST QUESTION (U.watchFirst)
       A new word comes in N different videos before its first question:
       the first card, then watch-only cards with videos that the user did
       not see. A word that has fewer videos gets the videos that it has. A
       pattern sentence keeps one card: the user knows its word. */
    function watchCards(i) { return (P(i.id).seen || 0) + queue.filter(function (q) { return q.itemId === i.id && q.kind === 'exposure'; }).length; }
    function needsWatch(i) {
      if (!U || !(U.watchFirst > 1) || i.pattern) return false;
      var p = P(i.id);
      if (p.right + p.wrong > 0 || p.retry || queue.some(function (q) { return q.itemId === i.id && q.kind === 'task'; })) return false;
      if (watchCards(i) >= U.watchFirst) return false;
      /* A video that the user did not see, and that is not on a card in the plan. */
      var planned = queue.filter(function (q) { return q.itemId === i.id && q.clip; }).map(function (q) { return videoOf(q.clip); });
      return shown(i).some(function (c) { return !sawVideo(p, c) && planned.indexOf(videoOf(c)) < 0 && (c.type !== 'video' || inMemory(c)); });
    }
    function hasOtherClip(i) { var p = P(i.id); return shown(i).some(function (c) { return c.id !== p.clip && (c.type !== 'video' || inMemory(c)); }); }
    /* The items that can show a creator and a place that were not on the card before. */
    function faceFirst(list, prev) {
      var other = list.filter(function (i) { return freshFace(i, prev); });
      return other.length ? other : list;
    }

    function planUnit() {
      var pos = queue.length;
      var at = st.card + pos;
      var prev = queue[pos - 1] || lastServed;
      var prevItem = prev ? byId[prev.itemId] : null;
      var queued = {};
      /* A watch-only card of an item that the user saw does not change the
         item, so a question on the item can be in the plan after it. Without
         this, a stage of three items often has no item to ask about, and
         the user gets a question that is not necessary. */
      queue.forEach(function (c) { if (!(c.kind === 'exposure' && c.again)) queued[c.itemId] = true; });
      var open1 = lastServed && lastServed.kind === 'task' && !lastServed.answered ? lastServed.itemId : null;
      /* Not the same word on two cards in sequence, and not a word and then
         its pattern sentence: they use the same video. */
      function near(i) { return !!prevItem && (prevItem.id === i.id || related(prevItem, i)); }
      function blocked(i) { return queued[i.id] || i.id === open1 || near(i); }
      function untasked(p) { return p.right + p.wrong === 0; }

      var open = items.filter(function (i) { return stageOf(i) <= st.stage; });
      /* Easy mode (two wrong answers in sequence): plain words only. The
         pattern sentences and the phrases wait. */
      if (st.easy) { var plainOpen = open.filter(plain); if (plainOpen.length) open = plainOpen; }
      var due = open.filter(function (i) { return !blocked(i) && isDue(P(i.id), at); });
      var news = open.filter(function (i) { return P(i.id).s === S.NEW && !blocked(i); });
      var recent = trail.concat(queue);
      var tail = recent.slice(-2);
      var twoNew = tail.length === 2 && tail.every(function (c) { return c.kind === 'exposure' && !c.again; });
      /* "All levels open" (tester panel): all the items are one pool, and no stage waits. */
      function isOld(i) { return !st.free && stageOf(i) < st.stage; }
      /* The items of the open stage get most of the cards. An earlier item
         comes back for a review at most one time in each "reviewEvery" cards. */
      var oldOk = !recent.slice(-(U.reviewEvery - 1)).some(function (c) { return isOld(byId[c.itemId]); });
      /* In easy mode the items of a pattern stage wait, so the earlier words get all the cards. */
      if (!open.some(function (i) { return !isOld(i); })) oldOk = true;
      /* A stage that opened a moment ago shows at once: its first item is the next card. */
      var low = news.reduce(function (m, i) { return Math.min(m, stageOf(i)); }, Infinity);
      var started = !news.length || items.some(function (i) { return stageOf(i) === low && P(i.id).s !== S.NEW; }) ||
                    queue.some(function (c) { return stageOf(byId[c.itemId]) === low; });

      /* 1. A word with a wrong answer comes back first. */
      var retry = due.filter(function (i) { return P(i.id).retry; });
      if (retry.length) return makeTask(pickOne(retry), prev);
      if (!started) return makeExposure(newInUnit(news, prev), prev, false);
      /* Not four watch-only cards in sequence: after three, a question comes,
         on an item that is due, or on the one that the user saw the longest
         time ago. */
      var last3 = recent.slice(-3);
      if (last3.length === 3 && last3.every(function (c) { return c.kind === 'exposure'; })) {
        var ask = open.filter(function (i) { return P(i.id).s >= S.SEEN && !near(i) && i.id !== open1 && !queued[i.id] && (oldOk || !isOld(i)); })
          .sort(function (x, y) { return (isDue(P(y.id), at) ? 1 : 0) - (isDue(P(x.id), at) ? 1 : 0) || (P(x.id).last - P(y.id).last); });
        /* A new word that waits for its second video gets no question here.
           But the watch-only cards do not go on for ever: after
           "watchRunMax" of them, a question comes. */
        var ready = ask.filter(function (i) { return !needsWatch(i); });
        var run = 0;
        for (var r = recent.length - 1; r >= 0 && recent[r].kind === 'exposure'; r--) run += 1;
        if (ready.length) return makeTask(ready[0], prev);
        if (ask.length && run >= (U.watchRunMax || 5)) return makeTask(ask[0], prev);
      }
      /* 2. A word must not wait too long for its first question. */
      var late = due.filter(function (i) { var p = P(i.id); return untasked(p) && at - p.intro >= U.firstTaskMax; })
        .sort(function (x, y) { return P(x.id).intro - P(y.id).intro; });
      if (late.length) return taskOrWatch(late[0], prev);
      var dueNow = due.filter(function (i) { return !isOld(i); });
      /* A new item whose first card is in the plan, but not on the screen
         yet: its first question can be in the plan too. If not, a new stage
         starts with three watch-only cards in sequence. */
      queue.forEach(function (c, k) {
        var i = byId[c.itemId];
        if (c.kind !== 'exposure' || c.again || P(i.id).s !== S.NEW || near(i) || open.indexOf(i) < 0) return;
        /* With more videos before the first question, the next watch-only
           card of the item can be in the plan too: the time counts from
           the last card of the item in the plan. */
        var mine = queue.filter(function (q) { return q.itemId === i.id; });
        var lastK = queue.lastIndexOf(mine[mine.length - 1]);
        var more = needsWatch(i);
        if ((mine.length === 1 || more) && !mine.some(function (q) { return q.kind === 'task'; }) && at >= st.card + lastK + U.firstTaskMin && dueNow.indexOf(i) < 0) dueNow.push(i);
      });
      var dueOld = oldOk ? due.filter(isOld).sort(function (x, y) { return P(x.id).due - P(y.id).due; }) : [];
      /* 3. The next new item of the unit. It does not wait long: if the
         last item of a stage comes late, it is alone at the end, and the
         feed must put other cards between its questions. */
      var sinceNew = 0;
      for (var k = recent.length - 1; k >= 0 && !(recent[k].kind === 'exposure' && !recent[k].again); k--) sinceNew += 1;
      if (news.length && !twoNew && (!dueNow.length || (U.newAfter && sinceNew >= U.newAfter) || rng() < U.newChance)) return makeExposure(newInUnit(news, prev), prev, false);
      /* 4. A review of an earlier item: the one that waited longest. */
      if (dueOld.length) return unitReview(faceFirst(dueOld.slice(0, 3), prev)[0], prev);
      /* 5. An item of the open stage that is due. */
      if (dueNow.length) return unitReview(pickOne(faceFirst(dueNow, prev)), prev);
      /* 6. The next new item, also as the third new card in sequence. */
      if (news.length) return makeExposure(newInUnit(news, prev), prev, false);
      /* 7. Nothing is due. First, a watch-only card with a clip that the
         user has not seen: a different creator or type of clip, and no
         question that the user does not need. */
      var twoWatch = tail.length === 2 && tail.every(function (c) { return c.kind === 'exposure'; });
      /* Not an item that the user learns now: its next card is a question,
         and a watch-only card before it makes the question wait. */
      var unseen = twoWatch ? [] : open.filter(function (i) { var p = P(i.id); return p.s >= S.SEEN && !blocked(i) && !p.retry && (oldOk || !isOld(i)) && (isOld(i) || understood(i)) && hasUnseenClip(i); });
      if (unseen.length) return makeExposure(pickOne(faceFirst(unseen, prev)), prev, true);
      /* Then an earlier item comes back before its time: the one that the
         user saw the longest time ago. */
      var idle = oldOk ? open.filter(function (i) {
        var p = P(i.id);
        return isOld(i) && p.s >= S.SEEN && !blocked(i) && !untasked(p) && p.last <= at - U.reviewIdleAfter;
      }).sort(function (x, y) { return P(x.id).last - P(y.id).last; }) : [];
      if (idle.length) return unitReview(faceFirst(idle.slice(0, 3), prev)[0], prev);
      /* 8. Or an item of the open stage. An item that the user does not
         understand yet comes first, then the one that the user saw the
         longest time ago. */
      /* Not an item with a wrong answer before its time: it comes back after some cards, not at once. */
      var pull = open.filter(function (i) { return !isOld(i) && P(i.id).s >= S.SEEN && !near(i) && i.id !== open1 && !(P(i.id).retry && !isDue(P(i.id), at)); })
        .sort(function (x, y) { return (queued[x.id] ? 1 : 0) - (queued[y.id] ? 1 : 0) || (understood(x) ? 1 : 0) - (understood(y) ? 1 : 0) || (P(x.id).last - P(y.id).last); });
      /* The user understands this item and it is not due: the card is only
         there because the item that waits cannot come two times in sequence.
         So it is a watch-only card, not one more question. */
      if (pull.length && understood(pull[0]) && !P(pull[0].id).retry && !twoWatch) return makeExposure(pull[0], prev, true);
      if (pull.length) return taskOrWatch(pull[0], prev);
      var any = open.filter(function (i) { return P(i.id).s >= S.SEEN && !near(i); })
        .sort(function (x, y) { return P(x.id).last - P(y.id).last; });
      if (!any.length) any = items.filter(function (i) { return P(i.id).s >= S.SEEN && !near(i); })
        .sort(function (x, y) { return P(x.id).last - P(y.id).last; });
      if (any.length) return taskOrWatch(any[0], prev);
      var first = items.filter(function (i) { return P(i.id).s === S.NEW; })
        .sort(function (x, y) { return stageOf(x) - stageOf(y); });
      return makeExposure(first[0] || items[0], prev, false);
    }

    /* The next new item: from the lowest stage that has one, in random order.
       An item whose clip is in memory comes before an item whose clip is not. */
    function newInUnit(news, prev) {
      var low = news.reduce(function (m, i) { return Math.min(m, stageOf(i)); }, Infinity);
      var list = news.filter(function (i) { return stageOf(i) === low; });
      var hot = list.filter(function (i) { return shown(i).some(function (c) { return c.type !== 'video' || inMemory(c); }); });
      return pickOne(faceFirst(hot.length ? hot : list, prev));
    }

    /* A card for an item that the user saw before. Most are questions. A
       watch-only card comes only for a word that has a second clip to show. */
    /* The first question on a new word comes after its watch-only cards (U.watchFirst). */
    function taskOrWatch(item, prev) { return needsWatch(item) ? makeExposure(item, prev, true, true) : makeTask(item, prev); }
    function unitReview(item, prev) {
      var p = P(item.id);
      if (needsWatch(item)) return makeExposure(item, prev, true, true);
      /* Not as the third watch-only card in sequence. */
      var tail = trail.concat(queue).slice(-2);
      var twoWatch = tail.length === 2 && tail.every(function (c) { return c.kind === 'exposure'; });
      /* Only for an item that the user understands: an item that the user
         learns now gets its question, with no card that makes it wait. */
      if (p.right + p.wrong > 0 && !p.retry && !twoWatch && understood(item) && hasOtherClip(item) && rng() < U.watchAgainShare) return makeExposure(item, prev, true);
      return makeTask(item, prev);
    }

    /* A card for a word that the user saw before: a task, or a watch-only card. */
    function review(item, prev, isDueNow) {
      var p = P(item.id);
      if (p.right + p.wrong === 0) return isDueNow ? makeTask(item, prev) : makeExposure(item, prev, true);
      if (rng() < (isDueNow ? cfg.watchAgainShare : cfg.watchAgainShareIdle)) return makeExposure(item, prev, true);
      return makeTask(item, prev);
    }

    /* Random, with more weight for a low word state and for a long time not seen. */
    function weighted(list, at) {
      var weights = list.map(function (i) { var p = P(i.id); return (5 - p.s) + Math.min(3, (at - p.last) / 10); });
      var total = weights.reduce(function (x, y) { return x + y; }, 0);
      var r = rng() * total;
      for (var k = 0; k < list.length; k++) { r -= weights[k]; if (r <= 0) return list[k]; }
      return list[list.length - 1];
    }

    /* New words come from the lowest open band first, with some from the
       newest band so that an opened band shows quickly. */
    /* The page says which real clips it has in memory. With no page (tests), all are. */
    function inMemory(c) { return !env.ready || env.ready(c); }
    function hurry() { return !!env.hurry && env.hurry(); }

    /* This card is the next card on the screen. If its real clip is not in
       memory and the page must not wait, another clip of the same word plays:
       a real clip that is in memory, or a placeholder. */
    function settle(card) {
      var c = card && card.clip;
      if (!c || c.type !== 'video' || inMemory(c) || !hurry()) return card;
      var other = chooseClip(byId[card.itemId], lastServed, true);
      if (other) { card.clip = other; card.swapped = c.id; }
      return card;
    }

    function pickNew(news, prev) {
      /* Random content: any new word or phrase of the full list, with no
         order. Not the creator of the card before, if there is a choice.
         The clips in memory do not change the choice: the page loads them
         in the order of the units, so "in memory first" gave the first
         units first. The page fetches the clips of the planned cards. */
      if (cfg.randomOrder) return pickOne(faceFirst(news, prev));
      if (cfg.spot && !st.easy && !cfg.latestClipsFirst) {
        /* The spotlight words that can come now: the ones with their clip in memory. */
        var spots = news.filter(function (i) {
          return isSpot[i.id] && shown(i).some(function (c) { return c.type === 'video' && c.spot && inMemory(c); });
        });
        var planned = queue.filter(function (c) { return c.kind === 'exposure' && !c.again; });
        var introduced = items.filter(function (i) { return P(i.id).s !== S.NEW; }).length + planned.length;
        var hadSpot = items.some(function (i) { return isSpot[i.id] && P(i.id).s !== S.NEW; }) || planned.some(function (c) { return isSpot[c.itemId]; });
        /* At the latest, new word number "by" is a spotlight word. */
        var must = !hadSpot && introduced >= cfg.spot.by - 1;
        if (spots.length && introduced >= cfg.spot.after && (must || rng() < cfg.spot.share)) return spotPick(spots, prev);
      }
      /* The regular choice is from the open levels only. */
      var inLevel = news.filter(function (i) { return i.band <= st.bandOpen; });
      if (inLevel.length && !cfg.latestClipsFirst) news = inLevel;
      /* While only some words have real clips, those words come first, so a tester sees them at once. */
      if (cfg.realClipsFirst) {
        var real = news.filter(function (i) { return hasVideo[i.id]; });
        /* A word whose clip is in memory comes before a word whose clip is not. */
        var hot = real.filter(function (i) { return shown(i).some(function (c) { return c.type === 'video' && inMemory(c); }); });
        var latest = hot.filter(function (i) { return shown(i).some(function (c) { return c.type === 'video' && c.latest && inMemory(c); }); });
        if (cfg.latestClipsFirst && latest.length) {
          /* Not the same creator on two cards in sequence, if a different word is there. */
          var other = latest.filter(function (i) {
            return shown(i).some(function (c) { return c.type === 'video' && c.latest && inMemory(c) && (!prev || !prev.clip || c.persona !== prev.clip.persona); });
          });
          return pickOne(other.length ? other : latest);
        }
        if (hot.length) return ordered(hot, prev);
        if (real.length && !hurry()) return ordered(real, prev);
        /* The page must not wait: the words with no real clip come now, and
           the other words come when their clips are in memory. */
        if (real.length && real.length < news.length) news = news.filter(function (i) { return !hasVideo[i.id]; });
      }
      return ordered(news, prev);
    }

    /* True if the first card of this word can show a creator and a place
       that were not on the card before. The first card uses the lead or
       spotlight clip of the word, if it has one. */
    function freshFace(i, prev) {
      if (!prev || !prev.clip) return true;
      /* Random content: all the clips count, not only the clips in memory
         (see pickNew). */
      var list = shown(i).filter(function (c) { return c.type !== 'video' || cfg.randomOrder || inMemory(c); });
      var first = list.filter(function (c) { return c.lead || c.spot; });
      return (first.length ? first : list).some(function (c) { return c.persona !== prev.clip.persona && c.place !== prev.clip.place; });
    }

    /* A random spotlight word. A phrase has more weight, because the clips
       with the strongest emotions are phrases. Not the creator of the card
       before, if there is a choice. */
    function spotPick(list, prev) {
      var other = list.filter(function (i) { return freshFace(i, prev); });
      var pool = other.length ? other : list;
      var weights = pool.map(function (i) { return plain(i) ? 1 : (cfg.spot.phraseWeight || 1); });
      var r = rng() * weights.reduce(function (x, y) { return x + y; }, 0);
      for (var k = 0; k < pool.length; k++) { r -= weights[k]; if (r <= 0) return pool[k]; }
      return pool[pool.length - 1];
    }

    /* Which new word comes now. With the first-time order: the level first
       (the newest open level gets the larger share, so that harder words
       come in step by step), then the place of the word in the list. With no
       first-time order: a random word of the lowest or the newest level. */
    function ordered(list, prev) {
      var levels = [];
      list.forEach(function (i) { if (levels.indexOf(i.band) < 0) levels.push(i.band); });
      levels.sort(function (x, y) { return x - y; });
      var top = levels[levels.length - 1];
      if (!cfg.introOrder) {
        var b0 = levels.length > 1 && rng() < 0.6 ? top : levels[0];
        return pickOne(list.filter(function (i) { return i.band === b0; }));
      }
      /* A level that opened a moment ago shows at once: its first word is the next new word. */
      var started = items.some(function (i) { return i.band === top && P(i.id).s !== S.NEW; }) ||
                    queue.some(function (c) { return byId[c.itemId].band === top; });
      var band = levels.length > 1 && started && rng() >= cfg.newLevelShare ? pickOne(levels.slice(0, -1)) : top;
      /* Easy mode: the lowest level that has a new word. */
      if (st.easy) band = levels[0];
      var inBand = list.filter(function (i) { return i.band === band; })
        .sort(function (x, y) { return (x.order == null ? 999 : x.order) - (y.order == null ? 999 : y.order); });
      /* Not the same creator on two cards in sequence, if a different word is there. */
      var other = inBand.filter(function (i) { return freshFace(i, prev); });
      /* A random word of the first words in the list, so that two sessions do not start the same. */
      return pickOne((other.length ? other : inBand).slice(0, Math.max(1, cfg.startWindow || 1)));
    }

    /* strict: only clips that can start at once (placeholders, and real clips in memory). */
    /* unseen: the card is one of the first videos of a new word (U.watchFirst): a video that the user did not see. */
    function chooseClip(item, prev, strict, unseen) {
      var all = shown(item);
      if (strict) {
        all = all.filter(function (c) { return c.type !== 'video' || inMemory(c); });
        if (!all.length) return null;
      }
      var p = P(item.id);
      /* The clips of this item on the cards that are in the plan, but not on
         the screen yet: the user sees them before this card. (The first
         question on a new item can be in the plan with its first card.) */
      var planned = queue.filter(function (q) { return q.itemId === item.id && q.clip; }).map(function (q) { return q.clip.id; });
      var lastClip = planned.length ? planned[planned.length - 1] : p.clip;
      function saw(c) { return sawVideo(p, c) || planned.indexOf(c.id) >= 0; }
      function differs(c) { return !prev || !prev.clip || (c.persona !== prev.clip.persona && c.place !== prev.clip.place); }
      /* A word that has real clips uses them, and not its placeholders. The
         placeholders come back only if the real clip would put the same
         creator on two cards in sequence. */
      var videos = all.filter(function (c) { return c.type === 'video'; });
      var loaded = videos.filter(inMemory);
      var pools = cfg.realClipsFirst && videos.length ? [videos, all] : [all];
      if (cfg.realClipsFirst && loaded.length && loaded.length < videos.length) pools.unshift(loaded);
      /* The first card of a word uses its lead or spotlight clip, if the
         word has one. But not if its creator or place was on the card before
         and the word has a different clip. */
      /* With the latest-first switch (for a review of new clips), the first
         card of a word uses its latest clip, also if its creator was on the
         card before: a tester must see the new clip. This comes before the
         lead and spotlight clips. */
      var newest = loaded.filter(function (c) { return c.latest; });
      if (cfg.latestClipsFirst && newest.length && p.s === S.NEW && !planned.length) return pickOne(newest);
      var lead = loaded.filter(function (c) { return c.lead || c.spot; });
      if (lead.length && p.s === S.NEW && !planned.length) {
        var leadOk = lead.filter(differs);
        if (leadOk.length) return pickOne(leadOk);
        /* All the real clips of the word are lead clips, and each one would
           put the same creator on two cards in sequence. With placeholders
           on, a placeholder with a different creator comes (the loop below).
           The live feed has no placeholders: the lead clip comes. */
        if (lead.length === loaded.length && !all.some(function (c) { return c.type !== 'video' && differs(c); })) return pickOne(lead);
      }
      /* THE CLIP ADAPTS TO THE USER. A word can have many clips, and a user
         does not get all of them. How many different clips a user gets comes
         from the number of cards that the user needs: few for a user who
         answers correctly, more for a user who needs more practice. There is
         no rule that each clip must come, and no rule that a clip must come
         again in a later stage or in a different task.
         A user who needs support gets a clip that the user knows:
         - After a wrong answer, the second try uses the clip of the card
           that went wrong: the same scene and the same voice. */
      if (U && U.retrySameClip !== false && p.retry && p.clip && !planned.length) {
        var again = (loaded.length ? loaded : all).filter(function (c) { return c.id === p.clip; });
        if (again.length) return again[0];
      }
      /* - The first card of a pattern sentence, when the user had a wrong
           answer or used the help on its word: a video from the word stage.
           The scene is known, so only the frame is new. A user with no wrong
           answer on the word gets a video that the user did not see. */
      var wordOf = item.base ? byId[item.base] : null;
      if (U && U.patternKnownClip !== false && wordOf && p.s === S.NEW && !planned.length) {
        var wp = P(wordOf.id);
        if ((wp.wrong || 0) + (wp.help || 0) > 0) {
          var known = (loaded.length ? loaded : videos).filter(function (c) { return !!st.vids[videoOf(c)]; });
          var knownOk = known.filter(differs);
          if (knownOk.length) return pickOne(knownOk);
          if (known.length) return pickOne(known);
        }
      }
      /* One of the first videos of a new word: a video that the user did
         not see. It comes also if its creator was on the card before (the
         same video two times before the first question is worse). */
      if (unseen) {
        var fresh0 = (loaded.length ? loaded : videos).filter(function (c) { return !saw(c); });
        var fresh1 = fresh0.filter(differs);
        if (fresh1.length) return pickOne(fresh1);
        if (fresh0.length) return pickOne(fresh0);
      }
      /* A story goes on: the user saw a part of a story, so the next part
         comes before the other clips that the user did not see. (shown()
         gives the next part only after the part before it.) Not when its
         creator was on the card before. */
      var nextPart = (loaded.length ? loaded : videos).filter(function (c) { return c.after && !saw(c) && differs(c); });
      if (nextPart.length) return pickOne(nextPart);
      for (var k = 0; k < pools.length; k++) {
        /* A clip that the user has not seen comes before a clip that the user saw. */
        var novel = pools[k].filter(function (c) { return !saw(c) && differs(c); });
        if (novel.length) return pickOne(novel);
        var fresh = pools[k].filter(function (c) { return c.id !== lastClip; });
        var best = fresh.filter(differs);
        if (!best.length) best = pools[k].filter(differs);
        if (best.length) return pickOne(best);
      }
      var rest = all.filter(function (c) { return c.id !== lastClip; });
      return pickOne(rest.length ? rest : all);
    }

    /* again: a watch-only card for a word that is not new. */
    function makeExposure(item, prev, again, unseen) {
      return { kind: 'exposure', itemId: item.id, task: null, again: !!again, clip: chooseClip(item, prev, false, unseen) };
    }

    /* The first tap card with words is about the meaning: its answers are in
       the first language of the user. After a correct answer, the answers
       are in the language that the user learns (the written form). A wrong
       answer that puts the item back to zero brings the first language back. */
    function inFirstLanguage(card) {
      if (card.kind !== 'task' || card.task !== 'hear') return false;
      var p = P(card.itemId);
      return U ? !(p.solid > 0) : p.s < S.RECOGNISED;
    }

    function tapTask(item, p) {
      if (!env.voice()) return item.pic === false ? 'hear' : 'read';
      if (item.pic === false) return 'hear';
      if (!p.task) return rng() < 0.5 ? 'hear' : 'picture';     // the first tap card: one of the two types
      return p.task === 'hear' ? 'picture' : 'hear';
    }

    function makeTask(item, prev) {
      var p = P(item.id), m = mode(), mic = env.mic();
      var card = { kind: 'task', itemId: item.id, task: null, hint: true, options: null, clip: chooseClip(item, prev) };
      var useMic = false;
      if (mic !== 'off' && U) {
        /* Unit mode: the first questions on an item are tap cards (the
           meaning, then the written form). The last step to "understood" is
           to say it. Later reviews are tap cards and mic cards. */
        var left = need(item) - (p.solid || 0);
        if (p.retry || left > 1) useMic = false;
        else if (left === 1) useMic = !(m === 'support' && rng() < 0.5);
        else useMic = rng() < U.micShare;
      } else if (mic !== 'off') {
        if (p.s === S.RECOGNISED) useMic = !(m === 'support' && rng() < 0.5);
        else if (p.s >= S.SPOKEN) useMic = rng() < cfg.micShare[m];
      }
      if (useMic) {
        card.task = 'say';
        /* Recall: the clip does not say the word first. Only for words the
           user said before, and only when the page can show a picture. */
        card.hint = !(p.s >= S.SPOKEN && item.pic !== false && (!U || understood(item)) && rng() < cfg.recallShare[m]);
      } else {
        card.task = tapTask(item, p);
        card.options = pickOptions(item, card.task);
      }
      return card;
    }

    function pickOptions(item, task) {
      var n = cfg.options[mode()];
      if (item.type === 'phrase') n = Math.min(n, cfg.phraseOptionsMax);
      var avoid = item.avoid || [];
      var needPic = task === 'picture' || task === 'read';
      var pool = items.filter(function (x) {
        return x.id !== item.id && avoid.indexOf(x.id) < 0 && (x.avoid || []).indexOf(item.id) < 0 &&
               x.type === item.type && (!needPic || x.pic !== false) &&
               x.en.toLowerCase() !== item.en.toLowerCase() && (!x.es || !item.es || x.es.toLowerCase() !== item.es.toLowerCase());
      });
      var open = pool.filter(function (x) { return U ? stageOf(x) <= st.stage : x.band <= st.bandOpen; });
      var same = open.filter(function (x) { return U ? stageOf(x) === stageOf(item) : x.band === item.band; });
      /* Unit mode: the wrong answers are items of the open stages only, so a
         small unit gives fewer answers. */
      if (U && open.length) n = Math.max(2, Math.min(n, open.length + 1));
      var src = same.length >= n - 1 ? same : (open.length >= n - 1 ? open : pool);
      var wrong = shuffle(src).slice(0, n - 1).map(function (x) { return x.id; });
      return shuffle(wrong.concat(item.id));
    }

    /* Change a mic card into a tap card (microphone refused, or "Can't speak now"). */
    function retask(card) {
      var item = byId[card.itemId];
      card.task = tapTask(item, P(item.id));
      card.hint = true;
      card.options = pickOptions(item, card.task);
      card.l1 = inFirstLanguage(card);
      return card;
    }

    function fill(n) {
      var guard = 0;
      while (queue.length < n && guard++ < 20) queue.push(planOne());
      return queue;
    }

    /* ---------- serve and answer ---------- */

    function serve() {
      if (!queue.length) fill(1);
      var card = settle(queue.shift());
      var item = byId[card.itemId], p = P(item.id);
      if (card.kind === 'task') {
        if (card.task === 'say' && env.mic() === 'off') retask(card);
        if ((card.task === 'picture' || (card.task === 'hear' && item.pic !== false)) && !env.voice()) {
          card.task = 'read'; card.options = pickOptions(item, 'read');
        }
        /* At the time of the card, not of the plan: an answer between the
           two can change the item. */
        card.l1 = inFirstLanguage(card);
      }
      card.index = st.card;
      st.card += 1;
      st.ss.cards += 1; st.life.cards += 1;
      st.lastActive = now();
      p.last = card.index; p.seen += 1; p.clip = card.clip.id;
      if (!p.cs) p.cs = [];
      if (p.cs.indexOf(card.clip.id) < 0) p.cs.push(card.clip.id);
      st.vids[videoOf(card.clip)] = (st.vids[videoOf(card.clip)] || 0) + 1;
      if (st.ru) st.ru.cards += 1;
      if (card.kind === 'exposure' && p.s === S.NEW) {
        card.again = false;
        p.s = S.SEEN;
        p.due = card.index + (U ? U.firstTaskMin : cfg.firstTaskMin);
        p.intro = card.index;
        p.sess = 0; p.day = null;
        p.t0 = now();
        st.sinceNew = 0;
        st.ss.newWords += 1;
      } else if (card.kind === 'exposure') {
        /* Watch again: no change of state. If its task was due, the task comes a few cards later. */
        card.again = true;
        st.sinceNew += 1;
        /* Unit mode: one card between, so that an item that the user learns does not wait. */
        if (p.due != null && p.due <= card.index + 1) p.due = card.index + (U ? 2 : between(cfg.watchAgainGap));
      } else {
        st.sinceNew += 1;
        if (card.task !== 'say') p.task = card.task;
        p.due = null;                       // set again by answer()
      }
      card.stateBefore = p.s;
      lastServed = card;
      trail.push(card);
      while (trail.length > Math.max(2, U ? U.reviewEvery - 1 : 2)) trail.shift();
      fill(cfg.preload);
      return card;
    }

    function awardFor(combo) {
      if (cfg.comboAwards[combo]) return cfg.comboAwards[combo];
      var top = Math.max.apply(null, Object.keys(cfg.comboAwards).map(Number));
      if (combo > top && combo % cfg.comboRepeatEvery === 0) return (combo / cfg.comboRepeatEvery) % 2 === 0 ? 'double' : 'shield';
      return null;
    }

    function promote(p, card) {
      var idx = card.index;
      p.retry = false;
      if (p.s <= S.SEEN) {
        p.s = S.RECOGNISED; p.due = idx + between(cfg.sameSessionGap); p.sess = 0; p.day = null;
      } else if (p.s === S.RECOGNISED) {
        /* Spoken needs a mic card. With the microphone off, a second correct
           tap must still move the word, or it stays here for ever. */
        if (card.task === 'say' || env.mic() === 'off') { p.s = S.SPOKEN; p.due = idx + 1; p.sess = st.session + 1; p.day = null; }
        else { p.due = idx + between(cfg.sameSessionGap); }
      } else if (p.s === S.SPOKEN) {
        if (p.days.length >= 2) { p.s = S.KNOWN; p.due = idx + 1; p.sess = 0; p.day = addDays(st.day, between(cfg.knownGapDays)); }
        else { p.due = idx + 1; p.sess = 0; p.day = addDays(st.day, 1); }
      } else {
        p.due = idx + 1; p.sess = 0; p.day = addDays(st.day, between(cfg.knownGapDays) * 2);
      }
    }

    /* r: { correct, ms, limitMs, helped, timeout, selfReport } */
    function answer(card, r) {
      var item = byId[card.itemId], p = P(item.id);
      var before = p.s, correct = !!r.correct, helped = !!r.helped;
      var out = { correct: correct, helped: helped, points: 0, powerup: null, shieldUsed: false,
                  comboBroken: false, bandOpened: 0, stateBefore: before, stateAfter: before };
      var hadDouble = st.doubleLeft > 0;

      st.ss.answers += 1; st.life.answers += 1;
      st.lastActive = now();
      if (helped) { st.ss.helped += 1; p.help = (p.help || 0) + 1; }
      /* Unit mode: how many correct answers the item needed before this answer. */
      var leftBefore = U ? Math.max(0, need(item) - (p.solid || 0)) : 0;

      if (correct) {
        st.ss.right += 1; st.life.right += 1; p.right += 1;
        if (helped) {
          /* The answer counts for the score, but it is not proof that the
             user knows the word. The state does not go up. */
          p.due = card.index + between(cfg.helpedGap);
        } else {
          if (p.days.indexOf(st.day) < 0) p.days.push(st.day);
          promote(p, card);
        }
        var bonus = 0;
        if (!helped && r.limitMs > 0) bonus = Math.round(cfg.points.speedBonus * Math.max(0, Math.min(1, 1 - r.ms / r.limitMs)));
        out.points = (cfg.points.correct + bonus) * (hadDouble ? 2 : 1);
        st.score += out.points;
        if (st.score > st.best) st.best = st.score;
        st.combo += 1;
        if (st.combo > st.ss.bestCombo) st.ss.bestCombo = st.combo;
        var award = awardFor(st.combo);
        if (award === 'double') { st.doubleLeft = cfg.doublePointsCards + (hadDouble ? 1 : 0); out.powerup = 'double'; st.awards += 1; }
        if (award === 'shield') { st.shield = 1; out.powerup = 'shield'; st.awards += 1; }
      } else {
        p.wrong += 1;
        p.s = Math.max(S.SEEN, p.s - 1);
        p.retry = true;
        p.due = card.index + between(cfg.wrongGap);
        p.sess = 0; p.day = null;
        if (st.shield > 0) { st.shield -= 1; out.shieldUsed = true; }
        else { out.comboBroken = st.combo > 0; st.combo = 0; }
      }
      if (hadDouble) st.doubleLeft -= 1;

      if (U) {
        /* Unit mode: the count of correct answers with no help says when the
           item comes back. Not understood: soon. Understood: later, and later
           again after each more correct answer. All in the same session. */
        if (correct && !helped) p.solid = (p.solid || 0) + 1;
        /* A wrong answer: the item needs one more correct answer than before
           the answer (p.wrong is more than zero now, so "need" is the full count). */
        if (!correct) p.solid = Math.max(0, need(item) - Math.min(need(item), leftBefore + 1));
        p.sess = 0; p.day = null;
        if (correct && !helped && p.solid >= need(item)) p.due = card.index + Math.round(between(U.reviewGap) * Math.pow(U.reviewGrow, p.solid - need(item)));
        /* After a correct answer the next question comes soon. After a wrong
           answer or an answer with help, the item waits some cards. */
        else p.due = card.index + between(correct && !helped && U.fastGap ? U.fastGap : U.gap);
        /* The user now understands the frame: the other sentences of the
           frame need fewer answers. One of them can be understood from this
           moment, so its next card is a review, not a question at once. */
        if (correct && !helped && item.pattern && p.solid >= U.rightPattern) items.forEach(function (x) {
          var q = P(x.id);
          if (x !== item && x.pattern && stageOf(x) === stageOf(item) && q.s >= S.SEEN && q.right + q.wrong > 0 && understood(x) && q.due != null && q.due < card.index + U.reviewGap[0]) q.due = card.index + between(U.reviewGap);
        });
        st.ru.answers += 1;
        if (correct) st.ru.right += 1;
        st.ru.points += out.points;
        if (st.combo > st.ru.combo) st.ru.combo = st.combo;
      }

      if (!helped) {
        st.window.push(correct);
        while (st.window.length > cfg.rateWindow) st.window.shift();
        /* A run of correct answers opens the next level: the feed gets harder
           as the user shows that the current level is easy. */
        /* Two wrong answers in sequence: easy mode (plain words only), until
           the user has some correct answers in sequence. */
        if (cfg.easy) {
          if (correct) {
            st.wrongRun = 0;
            if (st.easy) { st.easyRight = (st.easyRight || 0) + 1; if (st.easyRight >= cfg.easy.rightRun) { st.easy = false; st.easyRight = 0; out.easy = false; } }
          } else {
            st.wrongRun = (st.wrongRun || 0) + 1; st.easyRight = 0;
            if (!st.easy && st.wrongRun >= cfg.easy.wrongRun) { st.easy = true; out.easy = true; }
          }
        }
        st.streak = correct ? (st.streak || 0) + 1 : 0;
        if (!U && cfg.levelUpStreak && st.streak >= cfg.levelUpStreak && st.bandOpen < maxBand) {
          /* But not before the user answered some words of the newest level:
             each level gets its turn, and no level is jumped. */
          var top = items.filter(function (i) { return i.band === st.bandOpen; });
          var done = top.filter(function (i) { return P(i.id).right > 0; }).length;
          if (done >= Math.min(cfg.levelUpWords || 0, top.length)) { st.bandOpen += 1; out.bandOpened = st.bandOpen; st.streak = 0; }
        }
        if (!U && !st.fast.done) {
          st.fast.n += 1;
          if (!correct) st.fast.ok = false;
          if (st.fast.n >= cfg.fastStartAnswers) {
            st.fast.done = true;
            if (st.fast.ok && st.bandOpen < 2 && maxBand >= 2) { st.bandOpen = 2; out.bandOpened = 2; }
          }
        }
      }

      /* Unit mode: the next stage opens when the user understands each item of the open stage. */
      if (U) {
        var nowItems = items.filter(function (i) { return stageOf(i) === st.stage; });
        var nextStage = stages.filter(function (n) { return n > st.stage; })[0];
        if (nextStage != null && nowItems.every(understood)) {
          var unitNow = unitOf(st.stage), unitNext = unitOf(nextStage);
          st.stage = nextStage; out.stageOpened = nextStage;
          /* The first stage of the next unit: the round is complete. */
          if (unitNext !== unitNow) out.unitDone = closeRound(unitNow, unitNext);
          /* The first item of the new stage is the next card. */
          queue.length = 0;
        } else if (nextStage == null && !st.free && !st.fin && nowItems.every(understood)) {
          /* The last round is complete: the page shows this one time. */
          st.fin = true;
          out.unitDone = closeRound(unitOf(st.stage), null);
        }
      }
      /* The next band opens when enough words in the current band are Recognised or higher. */
      while (!U && st.bandOpen < maxBand) {
        var band = items.filter(function (i) { return i.band === st.bandOpen; });
        var ok = band.filter(function (i) { return P(i.id).s >= S.RECOGNISED; }).length;
        if (band.length && ok / band.length >= cfg.bandUnlockShare) { st.bandOpen += 1; out.bandOpened = st.bandOpen; }
        else break;
      }

      /* Cards planned before this answer are planned again, apart from the
         next one (the page has it loaded). So a wrong word can come back
         after three cards, as a task. */
      card.answered = true;
      if (queue.length > 1) queue.length = 1;
      fill(cfg.preload);

      out.stateAfter = p.s;
      out.combo = st.combo; out.score = st.score; out.shield = st.shield; out.doubleLeft = st.doubleLeft;
      return out;
    }

    /* How much of the round is done, 0 to 1: the correct answers of its
       items, as a part of the correct answers that the items need. */
    function roundProgress(unit) {
      var mine = items.filter(function (i) { return (i.unit || 1) === unit; });
      if (!mine.length) return 0;
      var sum = mine.reduce(function (t, i) { return t + (understood(i) ? 1 : Math.min(1, (P(i.id).solid || 0) / need(i)) * 0.9); }, 0);
      return sum / mine.length;
    }

    /* The counts of the round that is complete. A new count starts. */
    function closeRound(unit, next) {
      var r = st.ru || newRound(unit);
      var mine = items.filter(function (i) { return (i.unit || 1) === unit; });
      var done = { unit: unit, next: next, cards: r.cards, answers: r.answers, right: r.right, points: r.points, combo: r.combo, ms: Math.max(0, now() - r.t0),
                   words: mine.filter(function (i) { return !i.pattern; }).map(function (i) { return i.id; }),
                   patterns: mine.filter(function (i) { return !!i.pattern; }).map(function (i) { return i.id; }),
                   newWords: next == null ? 0 : items.filter(function (i) { return (i.unit || 1) === next && !i.pattern; }).length };
      st.ru = newRound(next == null ? unit : next);
      return done;
    }

    function stats() {
      var counts = [0, 0, 0, 0, 0];
      items.forEach(function (i) { counts[P(i.id).s] += 1; });
      var unit = null;
      if (U) {
        var inStage = items.filter(function (i) { return stageOf(i) === st.stage; });
        unit = { stage: st.stage, last: !!st.free || st.stage >= stages[stages.length - 1], free: !!st.free, step: stages.indexOf(st.stage) + 1, steps: stages.length,
                 unit: inStage.length ? inStage[0].unit || 1 : 1, pattern: inStage.some(function (i) { return !!i.pattern; }),
                 items: inStage.length, understood: inStage.filter(understood).length, progress: roundProgress(inStage.length ? inStage[0].unit || 1 : 1) };
      }
      return { card: st.card, session: st.session, day: st.day, bandOpen: st.bandOpen, maxBand: maxBand, easy: !!st.easy, unit: unit,
               rate: rate(), mode: mode(), score: st.score, best: st.best, combo: st.combo,
               shield: st.shield, doubleLeft: st.doubleLeft, counts: counts, total: items.length,
               ss: Object.assign({}, st.ss), life: Object.assign({}, st.life) };
    }

    return {
      S: S, NAMES: NAMES,
      newSession: newSession,
      peek: function (n) { return fill(n || 1).slice(0, n || 1); },   // the plan: these clips are fetched first
      next: function () { return settle(fill(1)[0]); },               // the next card, as the screen shows it
      replan: function () { queue.length = 0; },                      // the conditions changed: plan the next cards again
      serve: serve,
      answer: answer,
      retask: retask,
      openAllBands: function () { st.bandOpen = maxBand; if (U) { st.stage = stages[stages.length - 1]; st.free = true; } queue.length = 0; },   // tester panel: no level waits
      stats: stats,
      progress: function (id) { return Object.assign({}, P(id)); },
      save: function () { return JSON.parse(JSON.stringify(st)); },
      touch: function () { st.lastActive = now(); }
    };
  }

  return { createEngine: createEngine, S: S, NAMES: NAMES, dayString: dayString, addDays: addDays };
});
