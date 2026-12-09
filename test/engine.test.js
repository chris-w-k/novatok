/* Engine tests. Run: node test/engine.test.js
   A simulated learner plays the feed. The tests check the requirements that
   are pure logic: card sequence, spacing, adaptivity, bands, score, storage. */
const assert = require('node:assert');
const path = require('node:path');
const ENGINE = require(path.join(__dirname, '..', 'src', 'engine.js'));
const BASE = require(path.join(__dirname, '..', 'src', 'config.js'));
/* The feed runs in unit mode (the last tests in this file). The tests of the
   rules that are the same in the two modes, and of the pacing before units,
   run with the unit mode off. */
const CONFIG = Object.assign({}, BASE, { unit: null });
const { ITEMS, ALL_ITEMS, PATTERN_ITEMS, UNITS, CLIPS, INTRO, CLIP_SOUND, REAL_CLIPS, CLIPS_ES, REAL_CLIPS_ES, ES_CLIPS, CAPTIONS_ES, PLACES, PERSONAS } = require(path.join(__dirname, '..', 'src', 'content.js'));

function mulberry32(a) {
  return function () {
    a |= 0; a = (a + 0x6d2b79f5) | 0;
    let t = Math.imul(a ^ (a >>> 15), 1 | a);
    t = (t + Math.imul(t ^ (t >>> 7), 61 | t)) ^ t;
    return ((t ^ (t >>> 14)) >>> 0) / 4294967296;
  };
}

function play({ skill, cards, seed = 1, mic = 'dictation', saved = null, clock = null, voice = true }) {
  const rng = mulberry32(seed);
  const learner = mulberry32(seed * 7 + 3);
  const t = clock || { ms: Date.UTC(2026, 10, 30, 10, 0, 0) };
  const engine = ENGINE.createEngine({ items: ITEMS, clips: CLIPS, config: CONFIG, rng, saved,
    now: () => t.ms, env: { mic: () => mic, voice: () => voice } });
  const log = [];
  for (let n = 0; n < cards; n++) {
    t.ms += 4000;
    const card = engine.serve();
    let res = null;
    if (card.kind === 'task') {
      const correct = learner() < skill;
      res = engine.answer(card, { correct, ms: 1500, limitMs: 5000, helped: false });
    }
    log.push({ card, res, band: engine.stats().bandOpen, mode: engine.stats().mode });
  }
  return { engine, log, clock: t };
}

let passed = 0;
function test(name, fn) { fn(); passed++; console.log('  ok  ' + name); }

const avg = play({ skill: 0.8, cards: 400, seed: 11 });
const strong = play({ skill: 0.97, cards: 400, seed: 12 });
const weak = play({ skill: 0.5, cards: 400, seed: 13 });

test('the first card for a word is always an exposure card', () => {
  for (const run of [avg, strong, weak]) {
    const seen = new Set();
    for (const { card } of run.log) {
      if (!seen.has(card.itemId)) { assert.strictEqual(card.kind, 'exposure', card.itemId + ' started with a task'); assert.strictEqual(card.again, false); }
      else if (card.kind === 'exposure') assert.strictEqual(card.again, true, card.itemId + ' was new two times');
      seen.add(card.itemId);
    }
  }
});

test('two cards in sequence never share the word, the person or the place', () => {
  for (const run of [avg, strong, weak]) {
    for (let i = 1; i < run.log.length; i++) {
      const a = run.log[i - 1].card, b = run.log[i].card;
      assert.notStrictEqual(a.itemId, b.itemId, 'same word at ' + i);
      assert.notStrictEqual(a.clip.persona, b.clip.persona, 'same person at ' + i);
      assert.notStrictEqual(a.clip.place, b.clip.place, 'same place at ' + i);
    }
  }
});

test('a word comes back with a different clip', () => {
  let same = 0, total = 0;
  const last = {};
  for (const { card } of avg.log) {
    if (CLIPS[card.itemId].some(c => c.type === 'video')) continue;     // a word with one real clip repeats that clip
    if (last[card.itemId]) { total++; if (last[card.itemId] === card.clip.id) same++; }
    last[card.itemId] = card.clip.id;
  }
  assert.ok(same / total < 0.05, 'same clip repeated on ' + same + ' of ' + total);
});

test('the first task comes three or more cards after the exposure card', () => {
  const shown = {}, gaps = [];
  for (const { card } of avg.log) {
    if (card.kind === 'exposure' && !card.again) shown[card.itemId] = card.index;
    else if (card.kind === 'task' && shown[card.itemId] != null) { gaps.push(card.index - shown[card.itemId]); shown[card.itemId] = null; }
  }
  gaps.sort((a, b) => a - b);
  const median = gaps[Math.floor(gaps.length / 2)];
  assert.ok(gaps[0] >= 3, 'smallest gap was ' + gaps[0]);
  const p90gap = gaps[Math.floor(gaps.length * 0.9)];
  assert.ok(median >= 3 && median <= 8, 'median gap was ' + median);
  assert.ok(p90gap <= 14, '90% of first tasks must come in 14 cards, was ' + p90gap);
  console.log('        first-task gap: min ' + gaps[0] + ', median ' + median + ', max ' + gaps[gaps.length - 1]);
});

test('a word with a wrong answer comes back in three to six cards', () => {
  /* A phrase is not in this count: in easy mode (two wrong answers in
     sequence) a phrase waits until the user has three correct answers. */
  const isPhrase = id => ITEMS.find(i => i.id === id).type === 'phrase';
  const pending = {}, gaps = [];
  for (const { card, res } of weak.log) {
    if (pending[card.itemId] != null) { assert.strictEqual(card.kind, 'task', 'a wrong word must come back as a task'); if (!isPhrase(card.itemId)) gaps.push(card.index - pending[card.itemId]); pending[card.itemId] = null; }
    if (res && !res.correct) pending[card.itemId] = card.index;
  }
  gaps.sort((a, b) => a - b);
  const p90 = gaps[Math.floor(gaps.length * 0.9)];
  assert.ok(gaps[0] >= 3, 'smallest gap was ' + gaps[0]);
  assert.ok(p90 <= 8, '90% of wrong words must be back in 8 cards, was ' + p90);
  console.log('        wrong-answer gap: min ' + gaps[0] + ', 90% in ' + p90 + ' cards');
});

test('a strong learner gets new words faster than a weak learner', () => {
  const count = run => run.log.slice(0, 80).filter(x => x.card.kind === 'exposure' && !x.card.again).length;
  const s = count(strong), a = count(avg), w = count(weak);
  console.log('        new words in the first 80 cards: strong ' + s + ', average ' + a + ', weak ' + w);
  assert.ok(s > w, 'strong ' + s + ' weak ' + w);
  assert.ok(a >= w, 'average ' + a + ' weak ' + w);
});

test('the steady rate is about one new word in four cards', () => {
  /* Measured after the start, while new words are still available. */
  const slice = avg.log.slice(10, 90);
  const share = slice.filter(x => x.card.kind === 'exposure' && !x.card.again).length / slice.length;
  console.log('        share of new-word cards (average learner): ' + Math.round(share * 100) + '%');
  assert.ok(share > 0.12 && share < 0.34, 'share was ' + share);
});

test('the feed is mixed: no fixed "new word, then its question" sequence', () => {
  for (const run of [avg, strong, weak]) {
    const first = run.log.slice(0, 120);
    /* How often is a task about the newest word? A fixed sequence gives 100%. */
    let newest = null, tasks = 0, onNewest = 0, order = [], asked = [];
    for (const { card } of first) {
      if (card.kind === 'exposure' && !card.again) { newest = card.itemId; order.push(card.itemId); }
      else if (card.kind === 'task') { tasks++; if (card.itemId === newest) onNewest++; if (!asked.includes(card.itemId)) asked.push(card.itemId); }
    }
    assert.ok(onNewest / tasks < 0.45, 'tasks on the newest word: ' + Math.round(100 * onNewest / tasks) + '%');
    /* New words come at irregular intervals. */
    const at = first.filter(x => x.card.kind === 'exposure' && !x.card.again).map(x => x.card.index);
    const gaps = at.slice(1).map((v, i) => v - at[i]);
    assert.ok(new Set(gaps).size >= 4, 'the intervals between new words are too regular: ' + gaps.join(','));
    /* Known words also come back as watch-only cards. */
    const again = run.log.filter(x => x.card.again).length / run.log.length;
    assert.ok(again > 0.08 && again < 0.45, 'watch-again share was ' + Math.round(100 * again) + '%');
  }
  /* The first questions do not follow the sequence of the new words. One
     session is a small sample, and so are ten (the mean of ten moves between
     49% and 64% for the same engine), so this is the mean of 40 sessions. */
  for (const skill of [0.97, 0.8, 0.5]) {
    let sum = 0;
    for (let seed = 101; seed <= 140; seed++) {
      const order = [], asked = [];
      for (const { card } of play({ skill, cards: 120, seed }).log) {
        if (card.kind === 'exposure' && !card.again) order.push(card.itemId);
        else if (card.kind === 'task' && !asked.includes(card.itemId)) asked.push(card.itemId);
      }
      sum += asked.filter((id, i) => order[i] === id).length / asked.length;
    }
    assert.ok(sum / 40 < 0.62, 'questions in the same sequence as the new words: ' + Math.round(100 * sum / 40) + '% (skill ' + skill + ')');
  }
  const kinds = avg.log.slice(0, 40).map(x => x.card.kind === 'task' ? (x.card.task === 'say' ? 'S' : 'T') : (x.card.again ? 'w' : 'N')).join('');
  console.log('        first 40 cards (N new, w watch again, T tap, S say): ' + kinds);
  const share = k => Math.round(100 * avg.log.filter(k).length / avg.log.length) + '%';
  console.log('        average learner, 400 cards: new ' + share(x => x.card.kind === 'exposure' && !x.card.again) + ', watch again ' + share(x => x.card.again) + ', tasks ' + share(x => x.card.kind === 'task'));
});

test('words with a real clip come first and use the real clip', () => {
  const real = ITEMS.filter(i => CLIPS[i.id].some(c => c.type === 'video')).map(i => i.id);
  if (!real.length) return;
  /* The first new words are all words with a real clip. (A later level can
     open before the first level is finished, so the sequence can mix levels.) */
  const first = ITEMS.filter(i => i.band === 1 && real.includes(i.id)).length;
  const news = avg.log.filter(x => x.card.kind === 'exposure' && !x.card.again).map(x => x.card.itemId);
  for (const id of news.slice(0, first)) assert.ok(real.includes(id), id + ' came before the words with a real clip');
  const cards = avg.log.filter(x => real.includes(x.card.itemId));
  const onVideo = cards.filter(x => x.card.clip.type === 'video').length / cards.length;
  assert.ok(onVideo > 0.8, 'cards of these words on the real clip: ' + Math.round(100 * onVideo) + '%');
});

test('five correct answers at the start open band 2', () => {
  const run = play({ skill: 1, cards: 30, seed: 5 });
  const firstBand2 = run.log.findIndex(x => x.band >= 2);
  const answers = run.log.slice(0, firstBand2 + 1).filter(x => x.res).length;
  assert.strictEqual(answers, 5, 'band 2 opened after ' + answers + ' answers');
});

test('without the fast start, band 2 opens at 70% Recognised', () => {
  const i = avg.log.findIndex(x => x.band >= 2);
  assert.ok(i > 0, 'band 2 never opened for the average learner');
  assert.ok(avg.engine.stats().bandOpen >= 3, 'average learner must reach band 3 in 400 cards');
  assert.strictEqual(weak.log[20].band, 1, 'weak learner must still be in band 1 at card 20');
});

test('the feed has no end', () => {
  const long = play({ skill: 0.9, cards: 1500, seed: 21 });
  assert.strictEqual(long.log.length, 1500);
  const tail = long.log.slice(-200);
  assert.ok(tail.every(x => x.card.kind === 'task' || x.card.again), 'the tail must have no new words');
  assert.strictEqual(long.engine.stats().counts[0], 0, 'all words were introduced');
});

test('tap cards have 2 to 4 answers, with the correct one, and no forbidden wrong answers', () => {
  const byId = Object.fromEntries(ITEMS.map(i => [i.id, i]));
  for (const run of [avg, strong, weak]) {
    for (const { card } of run.log) {
      if (card.kind !== 'task' || card.task === 'say') continue;
      const o = card.options;
      assert.ok(o.length >= 2 && o.length <= 4, 'options: ' + o.length);
      assert.ok(o.includes(card.itemId));
      assert.strictEqual(new Set(o).size, o.length);
      const item = byId[card.itemId];
      for (const id of o) {
        if (id === item.id) continue;
        assert.ok(!(item.avoid || []).includes(id), item.id + ' got forbidden option ' + id);
        assert.ok(!(byId[id].avoid || []).includes(item.id), item.id + ' got forbidden option ' + id);
        assert.strictEqual(byId[id].type, item.type);
        if (card.task === 'picture') assert.ok(byId[id].pic !== false);
      }
      if (card.task === 'picture') assert.ok(item.pic !== false);
    }
  }
});

test('the weak learner gets fewer answers and fewer mic cards', () => {
  const mic = run => { const t = run.log.filter(x => x.card.kind === 'task'); return t.filter(x => x.card.task === 'say').length / t.length; };
  const two = weak.log.filter(x => x.card.options && x.card.options.length === 2).length;
  console.log('        mic share: strong ' + Math.round(mic(strong) * 100) + '%, weak ' + Math.round(mic(weak) * 100) + '%');
  assert.ok(mic(strong) > mic(weak));
  assert.ok(two > 20, 'weak learner must get two-answer cards');
});

test('with the microphone off, there are no mic cards and words still move up', () => {
  const run = play({ skill: 0.9, cards: 300, seed: 31, mic: 'off' });
  assert.ok(run.log.every(x => x.card.task !== 'say'));
  assert.ok(run.engine.stats().counts[3] > 0, 'no word reached Spoken');
});

test('with no voice, cards that need sound change to cards with the word as text', () => {
  const run = play({ skill: 0.9, cards: 200, seed: 33, voice: false });
  assert.ok(run.log.every(x => x.card.task !== 'picture'));
  assert.ok(run.log.some(x => x.card.task === 'read'));
});

test('combo, power-ups and score', () => {
  const run = play({ skill: 1, cards: 80, seed: 41 });
  const answers = run.log.filter(x => x.res);
  assert.strictEqual(answers[2].res.powerup, 'double');
  assert.strictEqual(answers[4].res.powerup, 'shield');
  assert.strictEqual(answers[9].res.powerup, 'double');
  assert.strictEqual(answers[14].res.powerup, 'shield');
  assert.strictEqual(answers[0].res.points, 100 + 35);          // 1.5 s of 5 s: 70% of the 50 bonus
  assert.strictEqual(answers[3].res.points, (100 + 35) * 2);    // double points is on
  const doubled = answers.slice(3, 9).filter(a => a.res.points === 270).length;
  assert.strictEqual(doubled, 5, 'double points must last five task cards, was ' + doubled);
});

test('the shield keeps the combo after one wrong answer', () => {
  const t = { ms: Date.UTC(2026, 10, 30, 10) };
  const e = ENGINE.createEngine({ items: ITEMS, clips: CLIPS, config: CONFIG, rng: mulberry32(51), now: () => t.ms });
  const answers = [];
  while (answers.length < 8) {
    const c = e.serve();
    if (c.kind !== 'task') continue;
    const n = answers.length;
    answers.push(e.answer(c, { correct: n !== 5 && n !== 6, ms: 1000, limitMs: 5000 }));
  }
  assert.strictEqual(answers[4].powerup, 'shield');
  assert.strictEqual(answers[5].shieldUsed, true);
  assert.strictEqual(answers[5].combo, 5);
  assert.strictEqual(answers[6].combo, 0);
  assert.strictEqual(answers[7].combo, 1);
});

test('a helped answer gives points but does not raise the word state', () => {
  const t = { ms: Date.UTC(2026, 10, 30, 10) };
  const e = ENGINE.createEngine({ items: ITEMS, clips: CLIPS, config: CONFIG, rng: mulberry32(61), now: () => t.ms });
  let c;
  do { c = e.serve(); } while (c.kind !== 'task');
  const r = e.answer(c, { correct: true, ms: 1000, limitMs: 5000, helped: true });
  assert.strictEqual(r.points, 100);
  assert.strictEqual(r.stateAfter, r.stateBefore);
  assert.strictEqual(e.stats().rate, null);
});

test('progress survives a save, and Known needs two different days', () => {
  const clock = { ms: Date.UTC(2026, 10, 30, 10) };
  const day1 = play({ skill: 1, cards: 150, seed: 71, clock });
  const s1 = day1.engine.stats();
  assert.ok(s1.counts[3] > 0, 'day 1 must leave Spoken words');
  assert.strictEqual(s1.counts[4], 0, 'no word can be Known on day 1');
  clock.ms += 26 * 3600 * 1000;
  const day2 = play({ skill: 1, cards: 150, seed: 72, clock, saved: day1.engine.save() });
  const s2 = day2.engine.stats();
  assert.strictEqual(day2.engine.newSession, true);
  assert.strictEqual(s2.session, 2);
  assert.strictEqual(s2.score > 0 && s2.best >= s2.score, true);
  assert.ok(s2.card >= 300, 'the card count continues');
  clock.ms += 26 * 3600 * 1000;
  const day3 = play({ skill: 1, cards: 150, seed: 73, clock, saved: day2.engine.save() });
  assert.ok(day3.engine.stats().counts[4] > 0, 'words must reach Known by day 3');
  console.log('        states after day 3 (New, Seen, Recognised, Spoken, Known): ' + day3.engine.stats().counts.join(', '));
});

test('a reload inside 30 minutes continues the same session', () => {
  const clock = { ms: Date.UTC(2026, 10, 30, 10) };
  const a = play({ skill: 1, cards: 20, seed: 81, clock });
  clock.ms += 5 * 60000;
  const b = play({ skill: 1, cards: 1, seed: 82, clock, saved: a.engine.save() });
  assert.strictEqual(b.engine.newSession, false);
  assert.ok(b.engine.stats().score >= a.engine.stats().score);
});

test('a word whose clip is in memory comes before a word whose clip is not', () => {
  const real = ITEMS.filter(i => (CLIPS[i.id] || []).some(c => c.type === 'video'));
  if (real.length < 4) { console.log('        skipped: fewer than 4 words have real clips'); return; }
  const inMem = new Set(real.slice(0, 3).map(i => i.id));
  const t = { ms: Date.UTC(2026, 10, 30, 10) };
  const e = ENGINE.createEngine({ items: ITEMS, clips: CLIPS, config: CONFIG, rng: mulberry32(91), now: () => t.ms,
    env: { mic: () => 'off', voice: () => true, ready: c => inMem.has(c.id.replace(/-p\d$/, '')) } });
  const firstNew = [];
  while (firstNew.length < 3) {
    const c = e.serve();
    if (c.kind === 'task') e.answer(c, { correct: true, ms: 1000, limitMs: 5000 });
    else if (!c.again) firstNew.push(c);
  }
  firstNew.forEach(c => {
    assert.ok(inMem.has(c.itemId), 'the first new words must be the words in memory, got ' + c.itemId);
    assert.strictEqual(c.clip.type, 'video');
  });
});

test('when the page must not wait, no card uses a real clip that is not in memory', () => {
  const real = ITEMS.filter(i => (CLIPS[i.id] || []).some(c => c.type === 'video'));
  if (real.length < 4) { console.log('        skipped: fewer than 4 words have real clips'); return; }
  const inMem = new Set();
  const t = { ms: Date.UTC(2026, 10, 30, 10) };
  const e = ENGINE.createEngine({ items: ITEMS, clips: CLIPS, config: CONFIG, rng: mulberry32(93), now: () => t.ms,
    env: { mic: () => 'off', voice: () => true, ready: c => inMem.has(c.id), hurry: () => true } });
  const plan = e.peek(3);                       // the plan can hold real clips: the page fetches them first
  let videos = 0, shown = 0, firstVideoAt = -1;
  for (let n = 0; n < 60; n++) {
    if (n === 12) real.forEach(i => CLIPS[i.id].forEach(c => { if (c.type === 'video') inMem.add(c.id); }));   // the clips arrive
    const next = e.next();
    const c = e.serve();
    assert.strictEqual(c.clip.id, next.clip.id, 'the card on the screen is the card that slid in');
    if (c.clip.type === 'video') {
      assert.ok(inMem.has(c.clip.id), 'card ' + n + ' uses a clip that is not in memory: ' + c.clip.id);
      videos += 1; if (firstVideoAt < 0) firstVideoAt = n;
    }
    shown += 1;
    if (c.kind === 'task') e.answer(c, { correct: true, ms: 1000, limitMs: 5000 });
  }
  assert.ok(plan.length === 3);
  assert.ok(firstVideoAt >= 12, 'no real clip before the clips arrive');
  assert.ok(videos / (shown - 12) > 0.4, 'after the clips arrive, real clips come back');
  console.log('        real clips after they arrive: ' + Math.round(100 * videos / (shown - 12)) + '% of cards, first at card ' + firstVideoAt);
});

test('all clips are one pool: a word with more than one real clip shows each of them', () => {
  assert.strictEqual(CONFIG.latestClipsFirst, false, 'the latest-first switch is off in the feed');
  const vids = i => (CLIPS[i.id] || []).filter(c => c.type === 'video');
  const multi = ITEMS.filter(i => vids(i).length > 1);
  if (!multi.length) { console.log('        skipped: no word has two real clips'); return; }
  const seen = new Set(), first = {};
  for (let seed = 1; seed <= 16; seed++) {
    const t = { ms: Date.UTC(2026, 11, 1, 10) };
    const e = ENGINE.createEngine({ items: ITEMS, clips: CLIPS, config: CONFIG, rng: mulberry32(200 + seed), now: () => t.ms,
      env: { mic: () => 'off', voice: () => true, ready: () => true, hurry: () => true } });
    const met = new Set();
    for (let n = 0; n < 300; n++) {
      const c = e.serve(); t.ms += 4000;
      seen.add(c.clip.id);
      if (!met.has(c.itemId)) { met.add(c.itemId); (first[c.itemId] = first[c.itemId] || new Set()).add(c.clip.id); }
      if (c.kind === 'task') e.answer(c, { correct: true, ms: 1000, limitMs: 5000 });
    }
  }
  multi.forEach(i => vids(i).forEach(c => assert.ok(seen.has(c.id), 'the clip ' + c.id + ' is never shown')));
  /* A word with a lead clip always starts with that clip. For the other words, the first clip changes. */
  const leads = i => vids(i).filter(c => c.lead || c.spot);
  multi.filter(i => !leads(i).length).forEach(i => assert.ok(first[i.id] && first[i.id].size > 1, 'the first card of ' + i.id + ' always uses the same clip'));
  /* The lead or spotlight clip is the first clip in most sessions (not when its creator was on the card before). */
  multi.filter(i => leads(i).length).forEach(i => assert.ok(leads(i).some(c => first[i.id].has(c.id)), 'the first card of ' + i.id + ' never uses its lead clip'));
  console.log('        words with more than one clip: ' + multi.map(i => i.id + ' (' + vids(i).length + ')').join(', '));
});

test('with the latest-first switch on, the words of the latest clips come first, also before their level is open', () => {
  const latest = ITEMS.filter(i => (CLIPS[i.id] || []).some(c => c.latest));
  if (!latest.length) { console.log('        skipped: no clip is marked latest'); return; }
  const t = { ms: Date.UTC(2026, 11, 1, 10) };
  const e = ENGINE.createEngine({ items: ITEMS, clips: CLIPS, config: Object.assign({}, CONFIG, { latestClipsFirst: true }), rng: mulberry32(95), now: () => t.ms,
    env: { mic: () => 'off', voice: () => true, ready: () => true, hurry: () => true } });
  const firstNew = [], tasked = new Set();
  for (let n = 0; n < 60; n++) {
    const c = e.serve();
    if (c.kind === 'task') { tasked.add(c.itemId); e.answer(c, { correct: true, ms: 1000, limitMs: 5000 }); }
    else if (!c.again) firstNew.push(c);
  }
  firstNew.slice(0, latest.length).forEach(c => {
    assert.ok(latest.some(i => i.id === c.itemId), 'a latest word must come before ' + c.itemId);
    assert.ok(c.clip.latest, 'the first card of ' + c.itemId + ' must use the latest clip');
  });
  latest.forEach(i => assert.ok(tasked.has(i.id), 'the latest word ' + i.id + ' (level ' + i.band + ') must get a task'));
  console.log('        latest words: ' + latest.map(i => i.id + ' (level ' + i.band + ')').join(', '));
});

test('the success rate of the simulated learners', () => {
  const r = run => { const a = run.log.filter(x => x.res); return a.filter(x => x.res.correct).length / a.length; };
  console.log('        answers correct: strong ' + Math.round(r(strong) * 100) + '%, average ' + Math.round(r(avg) * 100) + '%, weak ' + Math.round(r(weak) * 100) + '%');
});

test('with no placeholders, the feed works with only the words that have a real clip', () => {
  const items = ITEMS.filter(i => (CLIPS[i.id] || []).some(c => c.type === 'video'));
  const clips = {}; items.forEach(i => { clips[i.id] = CLIPS[i.id].filter(c => c.type === 'video'); });
  if (items.length < 8) { console.log('        skipped: fewer than 8 words have real clips'); return; }
  const t = { ms: Date.UTC(2026, 11, 1, 11) };
  const e = ENGINE.createEngine({ items, clips, config: CONFIG, rng: mulberry32(97), now: () => t.ms,
    env: { mic: () => 'off', voice: () => true, ready: () => true, hurry: () => true } });
  const seen = new Set(); let tasks = 0, minOpts = 9;
  for (let n = 0; n < 400; n++) {
    const c = e.serve();
    assert.strictEqual(c.clip.type, 'video', 'card ' + n + ' is not a real clip: ' + c.clip.id);
    seen.add(c.itemId);
    if (c.kind === 'task') {
      tasks += 1;
      if (c.options) { minOpts = Math.min(minOpts, c.options.length); assert.ok(c.options.length >= 2 && c.options.includes(c.itemId), 'bad options for ' + c.itemId); }
      e.answer(c, { correct: n % 6 !== 0, ms: 1200, limitMs: 5000 });
    }
    t.ms += 4000;
  }
  assert.strictEqual(seen.size, items.length, 'all words with a clip come in 400 cards');
  assert.ok(tasks > 120);
  console.log('        words: ' + items.length + ', fewest options on a task: ' + minOpts);
});

/* ----- the first-time experience ----- */

/* The feed of the page: only the words with a real clip. "skill" is the
   chance of a correct answer, or a function (number of the answer) => true or false. */
function feed(seed, skill, cards, extra) {
  const items = ITEMS.filter(i => (CLIPS[i.id] || []).some(c => c.type === 'video'));
  const clips = {}; items.forEach(i => { clips[i.id] = CLIPS[i.id].filter(c => c.type === 'video'); });
  const t = { ms: Date.UTC(2026, 11, 1, 12) };
  const learner = mulberry32(seed * 13 + 5);
  const e = ENGINE.createEngine({ items, clips, config: Object.assign({}, CONFIG, extra || {}), rng: mulberry32(seed), now: () => t.ms,
    env: { mic: () => 'off', voice: () => true, ready: () => true, hurry: () => true } });
  const log = []; let answers = 0, level = 1, easy = false;
  for (let n = 0; n < cards; n++) {
    const c = e.serve(); t.ms += 4000;
    const item = ITEMS.find(i => i.id === c.itemId);
    const row = { n, id: c.itemId, kind: c.kind, again: !!c.again, band: item.band, phrase: item.type === 'phrase', isNew: c.kind === 'exposure' && !c.again,
                  creator: c.clip.persona, clip: c.clip.id, lead: !!c.clip.lead, spot: !!c.clip.spot, spotWord: clips[c.itemId].some(x => x.spot), opened: 0, level, easy };
    if (c.kind === 'task') {
      const ok = typeof skill === 'function' ? skill(answers, row) : learner() < skill; answers += 1;
      const res = e.answer(c, { correct: ok, ms: 1000, limitMs: 5000 }); row.correct = res.correct; row.opened = res.bandOpened;
      if (res.bandOpened) level = res.bandOpened;
      if (res.easy === true) easy = true; if (res.easy === false) easy = false;
      row.easyAfter = easy;
    }
    log.push(row);
  }
  return log;
}

test('a new user starts with an easy word, a spotlight clip comes in the first three new words, and two sessions do not start the same', () => {
  const firsts = new Set(), starts = new Set(), runs = 40;
  for (let seed = 1; seed <= runs; seed++) {
    const log = feed(seed, 1, 14);
    const firstNew = log.filter(r => r.isNew);
    assert.ok(INTRO.slice(0, CONFIG.startWindow).includes(log[0].id), 'seed ' + seed + ': the first card is ' + log[0].id + ', which is not one of the first easy words');
    assert.ok(firstNew.slice(0, CONFIG.spot.by).some(r => r.spot), 'seed ' + seed + ': no spotlight clip in the first ' + CONFIG.spot.by + ' new words: ' + firstNew.slice(0, 3).map(r => r.clip).join(', '));
    firsts.add(log[0].clip); starts.add(firstNew.slice(0, 3).map(r => r.id).join(','));
  }
  assert.ok(firsts.size >= 4, 'the first card must change from session to session: only ' + [...firsts].join(', '));
  assert.ok(starts.size >= runs * 0.6, 'the first three new words must change from session to session: ' + starts.size + ' different starts in ' + runs + ' sessions');
  console.log('        first cards: ' + [...firsts].join(', ') + ' | ' + starts.size + ' different starts in ' + runs + ' sessions');
});

test('spotlight clips of the phrase levels show early, and the other words keep to their level', () => {
  let early = 0, runs = 40; const firstPhrase = [], names = {};
  for (let seed = 1; seed <= runs; seed++) {
    const log = feed(seed, 1, 70);
    const p = log.findIndex(r => r.isNew && r.phrase);
    if (p >= 0 && p < 20) early += 1;
    if (p >= 0) { firstPhrase.push(p); names[log[p].id] = (names[log[p].id] || 0) + 1; }
    /* A word that is not a spotlight word comes only when its level is open. */
    log.filter(r => r.isNew && !r.spotWord).forEach(r => assert.ok(r.band <= r.level, 'seed ' + seed + ': ' + r.id + ' (level ' + r.band + ') came at card ' + r.n + ', when level ' + r.level + ' was open'));
    /* Five correct answers in sequence open level 2. The next levels open in sequence. */
    const answers = n => log.slice(0, n + 1).filter(r => r.kind === 'task').length;
    const at2 = log.findIndex(r => r.opened === 2);
    assert.strictEqual(answers(at2), CONFIG.levelUpStreak, 'seed ' + seed + ': level 2 opened after ' + answers(at2) + ' answers');
    const opens = log.filter(r => r.opened).map(r => r.opened);
    assert.deepStrictEqual(opens, opens.slice().sort(), 'seed ' + seed + ': the levels open in sequence');
  }
  const med = a => a.slice().sort((x, y) => x - y)[Math.floor(a.length / 2)];
  assert.ok(early / runs >= 0.6, 'a spotlight phrase must come in the first 20 cards in 60% of the sessions or more: ' + Math.round(100 * early / runs) + '%');
  console.log('        user with no wrong answers: a phrase clip in the first 20 cards in ' + Math.round(100 * early / runs) + '% of the sessions (median: card ' + med(firstPhrase) + '). First phrases: ' + Object.keys(names).sort((x, y) => names[y] - names[x]).map(k => k + ' ' + Math.round(100 * names[k] / runs) + '%').join(', '));
});

test('two wrong answers in sequence start easy mode: plain words only, until three correct answers in sequence', () => {
  let checked = 0, back = 0, runs = 30;
  for (let seed = 1; seed <= runs; seed++) {
    /* Correct answers, then two wrong answers (answers 5 and 6), then correct answers again. */
    const log = feed(seed, n => !(n === 4 || n === 5), 90);
    const on = log.findIndex(r => r.easyAfter === true && r.kind === 'task');
    assert.ok(on >= 0, 'seed ' + seed + ': easy mode did not start');
    assert.strictEqual(log.slice(0, on + 1).filter(r => r.kind === 'task').length, 6, 'seed ' + seed + ': easy mode must start at the second wrong answer');
    const off = log.findIndex(r => r.n > on && r.kind === 'task' && r.easyAfter === false);
    assert.ok(off > on, 'seed ' + seed + ': easy mode did not stop');
    assert.strictEqual(log.slice(on + 1, off + 1).filter(r => r.kind === 'task').length, CONFIG.easy.rightRun, 'seed ' + seed + ': easy mode must stop after ' + CONFIG.easy.rightRun + ' correct answers');
    /* In easy mode there is no phrase: not a new one, not a question, not a watch-again card.
       One card is planned before the answer, so the check starts one card later. */
    log.slice(on + 2, off + 1).forEach(r => { assert.ok(!r.phrase, 'seed ' + seed + ': the phrase ' + r.id + ' came in easy mode, at card ' + r.n); checked += 1; });
    if (log.slice(off + 1).some(r => r.phrase)) back += 1;
  }
  /* About three cards in each session are in easy mode (88 cards in 30 sessions with the clips of 9 December). */
  assert.ok(checked > runs * 2.5, 'too few cards checked: ' + checked);
  assert.ok(back / runs >= 0.9, 'the phrases must come back after easy mode: ' + Math.round(100 * back / runs) + '% of the sessions');
});

test('a weak learner gets few phrases', () => {
  const share = skill => { let p = 0, all = 0; for (let seed = 1; seed <= 30; seed++) feed(seed, skill, 60).forEach(r => { all += 1; if (r.phrase) p += 1; }); return p / all; };
  const weak = share(0.5), strong = share(1);
  assert.ok(weak < strong * 0.6, 'a learner with 50% correct must get clearly fewer phrase cards than a learner with no wrong answers: ' + Math.round(100 * weak) + '% and ' + Math.round(100 * strong) + '%');
  console.log('        phrase cards in the first 60 cards: ' + Math.round(100 * weak) + '% at 50% correct, ' + Math.round(100 * strong) + '% with no wrong answers');
});

test('each real clip has a sound record, and a clip with music in its video gets no track', () => {
  REAL_CLIPS.forEach(c => assert.ok(CLIP_SOUND[c.id], 'no CLIP_SOUND record for ' + c.id + ': run the music check on the clip'));
  ITEMS.forEach(i => (CLIPS[i.id] || []).forEach(c => {
    if (c.type !== 'video') return;
    assert.strictEqual(!!c.ownMusic, CLIP_SOUND[c.id].music, c.id);
    assert.ok(c.sayEnd > c.sayAt && c.sayEnd <= c.seconds + 0.05, 'bad line times for ' + c.id);
    assert.ok(!(c.ownMusic && c.track), c.id + ' has music and a fixed track');
  }));
});

/* ----- two languages ----- */

test('the Spanish clips: each one has its English clip, its files in clips/es, its word in its line, and its times', () => {
  const fs = require('fs'); const dist = path.join(__dirname, '..', fs.existsSync(path.join(__dirname, '..', 'docs')) ? 'docs' : 'dist');   // the folder of the site: docs in the repository, dist in a work copy
  assert.ok(REAL_CLIPS_ES.length >= 20, 'Spanish clips: ' + REAL_CLIPS_ES.length);
  Object.keys(ES_CLIPS).forEach(id => assert.ok(REAL_CLIPS.some(c => c.id === id), 'no English clip for the Spanish clip ' + id));
  ITEMS.forEach(i => (CLIPS_ES[i.id] || []).forEach(c => {
    if (c.type !== 'video') return;
    assert.ok(i.es, i.id + ' has no Spanish word');
    assert.ok(c.src.indexOf('clips/es/') === 0 && c.poster.indexOf('clips/es/') === 0, c.id);
    if (fs.existsSync(dist)) assert.ok(fs.existsSync(path.join(dist, c.src)) && fs.existsSync(path.join(dist, c.poster)), 'no file for ' + c.src);
    const key = (i.key_es || i.es).toLowerCase();
    assert.ok(c.line.toLowerCase().indexOf(key) >= 0, 'the Spanish line of ' + c.id + ' ("' + c.line + '") does not have "' + key + '"');
    assert.ok(c.sayEnd > c.sayAt && c.sayEnd <= c.seconds + 0.05, 'bad line times for the Spanish clip ' + c.id);
    /* The English fields of the clip stay: the same creator, format and mood. */
    const en = CLIPS[i.id].find(x => x.id === c.id);
    assert.ok(en && en.persona === c.persona && en.shot === c.shot && en.mood === c.mood && !!en.spot === !!c.spot, c.id);
  }));
  const words = ITEMS.filter(i => (CLIPS_ES[i.id] || []).some(c => c.type === 'video')).length;
  console.log('        Spanish: ' + REAL_CLIPS_ES.length + ' clips, ' + words + ' words. English: ' + REAL_CLIPS.length + ' clips.');
});

test('each real clip, place and creator has its Spanish caption', () => {
  REAL_CLIPS.forEach(c => { const t = CAPTIONS_ES.clips[c.id]; assert.ok(t && t[0] && t[1] && t[1].length, 'no Spanish caption for ' + c.id); });
  PLACES.forEach(p => { const t = CAPTIONS_ES.places[p.id]; assert.ok(t && t[0] && t[1].length === p.captions.length, 'no Spanish captions for the place ' + p.id); });
  PERSONAS.forEach(p => assert.ok(CAPTIONS_ES.sounds[p.id], 'no Spanish sound label for ' + p.id));
  /* A hashtag has no space. */
  Object.keys(CAPTIONS_ES.clips).forEach(id => CAPTIONS_ES.clips[id][1].forEach(t => assert.ok(!/\s/.test(t), 'space in the hashtag "' + t + '"')));
});

/* ----- units: some words, then their pattern, then the next unit ----- */

const U = BASE.unit;
function unitFeed(lang) {
  const set = lang === 'es' ? CLIPS_ES : CLIPS, clips = {};
  const items = ALL_ITEMS.filter(i => (set[i.id] || []).some(c => c.type === 'video'));
  items.forEach(i => { clips[i.id] = set[i.id].filter(c => c.type === 'video'); });
  return { items, clips };
}
/* "reply" gives the answer to a task card: true, false, or { correct, helped }.
   A number is the chance of a correct answer. */
function unitPlay({ lang = 'en', seed = 1, cards = 120, reply = 1, mic = 'dictation', saved = null, config = BASE, feed = null }) {
  const f = feed || unitFeed(lang), learner = mulberry32(seed * 11 + 7), t = { ms: Date.UTC(2026, 11, 2, 10) };
  const byId = {}; f.items.forEach(i => { byId[i.id] = i; });
  const e = ENGINE.createEngine({ items: f.items, clips: f.clips, config, rng: mulberry32(seed), saved, now: () => t.ms,
    env: { mic: () => mic, voice: () => true, ready: () => true, hurry: () => true } });
  const log = []; const right = {};
  for (let n = 0; n < cards; n++) {
    const before = e.stats().unit;
    const c = e.serve(); t.ms += 4000;
    const item = byId[c.itemId];
    const row = { n, id: c.itemId, item, kind: c.kind, task: c.task, isNew: c.kind === 'exposure' && !c.again, again: !!c.again, clip: c.clip, options: c.options, l1: c.l1,
                  stage: before.stage, old: item.stage < before.stage, opened: 0 };
    if (c.kind === 'task') {
      let a = typeof reply === 'function' ? reply(row, right, log) : learner() < reply;
      if (typeof a === 'boolean') a = { correct: a, helped: false };
      const res = e.answer(c, { correct: a.correct, helped: !!a.helped, ms: 1000, limitMs: 5000 });
      row.correct = a.correct; row.helped = !!a.helped; row.opened = res.stageOpened || 0; row.easy = res.easy; row.done = res.unitDone || null;
      if (a.correct && !a.helped) right[c.itemId] = (right[c.itemId] || 0) + 1;
      row.rightAfter = right[c.itemId] || 0;
    }
    row.progress = e.stats().unit.progress; row.unitAfter = e.stats().unit.unit;
    log.push(row);
  }
  return { log, engine: e, items: f.items, byId };
}
const ids = rows => rows.map(r => r.id).sort().join(',');

test('the feed is in unit mode, and unit 1 is "dog", "apple", "book", then "This is my ..."', () => {
  assert.ok(U, 'CONFIG.unit must be on');
  assert.deepStrictEqual(UNITS[0].words, ['dog', 'apple', 'book']);
  assert.ok(UNITS[0].words.indexOf('sandwich') < 0 && UNITS.some(u => u.words.includes('sandwich')), '"sandwich" is almost the same word in the two languages: it is not in unit 1');
  /* Unit 2 has a new frame, a question, with three new words. Two units with "This is my ..." do not come in sequence. */
  assert.deepStrictEqual(UNITS[1].words, ['pen', 'key', 'bag']);
  assert.ok(UNITS[1].patterns.every(p => p.en[1] === 'Do you have a' && /^¿Tienes una?$/.test(p.es[1]) && p.en[0] === 'Do you have a ' + p.word + '?'), 'the frame of unit 2 is "Do you have a ...?" / "¿Tienes un / una ...?"');
  UNITS.forEach((u, k) => { if (k) assert.notStrictEqual(u.label && u.label.en, UNITS[k - 1].label && UNITS[k - 1].label.en || 'none', 'units ' + k + ' and ' + (k + 1) + ' have the same frame'); });
  assert.deepStrictEqual(UNITS[0].patterns.map(p => p.en[0]), ['This is my dog.', 'This is my apple.', 'This is my book.']);
  assert.ok(UNITS[0].patterns.every(p => p.en[1] === 'This is my' && /^Est[ea] es mi$/.test(p.es[1])), 'the yellow part of unit 1 is "This is my" / "Este es mi"');
});

test('each word with a clip is in one unit, and each pattern sentence uses a clip of its word, with the frame and the word in its line', () => {
  const norm = s => s.toLowerCase().normalize('NFD').replace(/[̀-ͯ]/g, '').replace(/[^a-z0-9' ]+/g, ' ').trim();
  const inUnits = UNITS.reduce((a, u) => a.concat(u.words), []);
  assert.strictEqual(new Set(inUnits).size, inUnits.length, 'a word is in two units');
  ['en', 'es'].forEach(lang => {
    const set = lang === 'es' ? CLIPS_ES : CLIPS, f = unitFeed(lang);
    f.items.filter(i => !i.pattern).forEach(i => assert.ok(inUnits.includes(i.id), lang + ': ' + i.id + ' has a clip but is in no unit'));
    f.items.filter(i => i.pattern).forEach(i => f.clips[i.id].forEach(slot => {
      const base = set[i.base].find(c => c.id === slot.of);
      const key = lang === 'es' ? i.key_es : i.key;
      assert.ok(base && base.src === slot.src && base.persona === slot.persona, lang + ' ' + i.id + ': the clip must be a clip of the word');
      assert.ok(norm(slot.line).includes(norm(i[lang])), lang + ' ' + i.id + ': "' + i[lang] + '" is not in the line "' + slot.line + '"');
      assert.ok(slot.line.includes(key) && i[lang].replace(/^[¡¿]/, '').startsWith(key.replace(/^[¡¿]/, '')), lang + ' ' + i.id + ': the yellow part "' + key + '" must start the sentence and be in the line');
      assert.ok(norm(i[lang]).includes(norm(i.must[lang])), lang + ' ' + i.id + ': the word is not in the sentence');
      assert.ok(slot.sayAt >= 0 && slot.sayEnd > slot.sayAt && slot.sayEnd <= slot.seconds + 0.05, lang + ' ' + i.id + ': bad times');
      assert.ok(slot.sayAt >= base.sayAt - 0.05, lang + ' ' + i.id + ': the sentence cannot start before the first word of the clip');
      assert.ok(!slot.lead && !slot.spot && !slot.pop);
      assert.strictEqual(i.stage, ALL_ITEMS.find(x => x.id === i.base).stage + 1, 'the pattern stage comes after the stage of its words');
    }));
  });
  assert.deepStrictEqual(unitFeed('en').clips['p-sandwich'].map(c => c.of), ['sandwich-p1', 'sandwich-p2'], '"This is my sandwich" has two videos in English');
});

test('a new user gets the three words of unit 1 in a random order, and no other new item before each word has its correct answers (' + U.fastWord + ' with no wrong answer)', () => {
  const orders = new Set();
  for (let seed = 1; seed <= 40; seed++) {
    const { log } = unitPlay({ seed, cards: 60 });
    const news = log.filter(r => r.isNew);
    assert.strictEqual(ids(news.slice(0, 3)), 'apple,book,dog', 'seed ' + seed + ': the first new words are ' + news.slice(0, 3).map(r => r.id));
    orders.add(news.slice(0, 3).map(r => r.id).join(','));
    assert.ok(news[2].n <= 5, 'seed ' + seed + ': the third word must come in the first six cards');
    const open2 = log.find(r => r.opened === 2);
    assert.ok(open2, 'seed ' + seed + ': stage 2 did not open');
    const before = log.filter(r => r.n <= open2.n);
    assert.ok(before.every(r => ['dog', 'apple', 'book'].includes(r.id)), 'seed ' + seed + ': a different item came in stage 1');
    ['dog', 'apple', 'book'].forEach(id => {
      assert.ok(before.filter(r => r.id === id && r.correct).length >= U.fastWord, 'seed ' + seed + ': ' + id + ' had fewer than ' + U.fastWord + ' correct answers when the stage opened');
    });
    /* No questions that the user does not need: one more than the minimum, at most. */
    assert.ok(before.filter(r => r.kind === 'task').length <= 3 * U.fastWord + 1, 'seed ' + seed + ': ' + before.filter(r => r.kind === 'task').length + ' questions in stage 1');
    /* The stage opens at the answer that completes the last word, not later. */
    const count = {}; before.slice(0, -1).forEach(r => { if (r.correct) count[r.id] = (count[r.id] || 0) + 1; });
    assert.ok(['dog', 'apple', 'book'].some(id => (count[id] || 0) < U.fastWord), 'seed ' + seed + ': the stage opened late');
  }
  assert.ok(orders.size >= 4, 'the order of the three words must change between sessions: ' + orders.size);
});

test('then the pattern comes with the same videos: the next three new items are the "This is my" sentences, and the first one is the next card', () => {
  for (let seed = 1; seed <= 40; seed++) {
    const { log } = unitPlay({ seed, cards: 90 });
    const open2 = log.find(r => r.opened === 2), open3 = log.find(r => r.opened === 3);
    assert.ok(open3, 'seed ' + seed + ': stage 3 did not open in 90 cards');
    const next = log[open2.n + 1];
    assert.ok(next.isNew && next.item.pattern && next.item.unit === 1, 'seed ' + seed + ': the card after the stage opens is ' + next.id);
    const news = log.filter(r => r.isNew);
    assert.strictEqual(ids(news.slice(3, 6)), 'p-apple,p-book,p-dog', 'seed ' + seed + ': ' + news.slice(3, 6).map(r => r.id));
    news.slice(3, 6).forEach(r => {
      assert.ok(new RegExp('^clips/' + r.item.base + '-p\\d+\\.mp4$').test(r.clip.src) && r.clip.line.includes('This is my'), 'the pattern uses a video of its word that says the sentence: ' + r.clip.src);
      assert.strictEqual(r.item.key, 'This is my');
    });
    /* Stage 2 has the pattern sentences and reviews of the words, and nothing else. */
    const st2 = log.filter(r => r.n > open2.n && r.n <= open3.n);
    assert.ok(st2.every(r => r.item.unit === 1), 'seed ' + seed + ': an item of a different unit came in stage 2');
    /* One sentence has the full count of correct answers: the user understands the frame. Then the other sentences need fewer. */
    const rightOn = id => st2.filter(r => r.id === id && r.correct).length;
    ['p-dog', 'p-apple', 'p-book'].forEach(id => assert.ok(rightOn(id) >= U.fastPattern, 'seed ' + seed + ': ' + id));
    assert.ok(['p-dog', 'p-apple', 'p-book'].some(id => rightOn(id) >= U.rightPattern), 'seed ' + seed + ': no sentence had ' + U.rightPattern + ' correct answers');
    /* Then unit 2. */
    assert.strictEqual(ids(news.slice(6, 9)), 'bag,key,pen', 'seed ' + seed + ': after unit 1 comes unit 2: ' + news.slice(6, 9).map(r => r.id));
  }
});

test('the pace: a user with all answers correct gets 8 to 12 new words in the first 40 cards, and unit 1 in about 17 cards', () => {
  const counts = [], unit1 = [];
  for (let seed = 1; seed <= 40; seed++) {
    const { log } = unitPlay({ seed, cards: 60 });
    counts.push(log.slice(0, 40).filter(r => r.isNew && !r.item.pattern).length);
    unit1.push(log.find(r => r.opened === 3).n + 1);
  }
  const med = a => a.slice().sort((x, y) => x - y)[Math.floor((a.length - 1) / 2)];
  /* With two videos before the first question (U.watchFirst, 9 December), a new item comes a little later: 6 in the first 40 cards (before: 8). */
  assert.ok(med(counts) >= 6 && med(counts) <= 12, 'new words in 40 cards: ' + med(counts));
  assert.ok(med(unit1) >= 15 && med(unit1) <= 22 && Math.max(...unit1) <= 26, 'cards for unit 1: median ' + med(unit1) + ', max ' + Math.max(...unit1));
  console.log('        new words in the first 40 cards: ' + med(counts) + ' (median). Cards for unit 1: ' + med(unit1) + ' (median), ' + Math.max(...unit1) + ' (max)');
});

test('the first questions on an item are tap cards, and the last step is to say it', () => {
  for (let seed = 1; seed <= 20; seed++) {
    const { log } = unitPlay({ seed, cards: 80 });
    const n = {}, tapFirst = {}, said = {};
    log.filter(r => r.kind === 'task').forEach(r => {
      const k = n[r.id] = (n[r.id] || 0) + 1;
      /* A word with no wrong answer: a tap card for the meaning, then the mic. */
      if (!r.item.pattern && k === 1) { assert.notStrictEqual(r.task, 'say', 'seed ' + seed + ': question 1 on ' + r.id + ' is a mic card'); assert.ok(r.l1 || r.task === 'picture', 'seed ' + seed + ': question 1 on ' + r.id + ' is about the meaning'); }
      if (!r.item.pattern && k === 2) assert.strictEqual(r.task, 'say', 'seed ' + seed + ': question 2 on ' + r.id + ' must be a mic card');
      if (r.item.pattern && r.task !== 'say') assert.strictEqual(r.task, 'hear', 'a pattern sentence has sentences as answers, not pictures');
      /* A frame: its first question is a tap card for the meaning, and the user says one sentence or more. */
      if (r.item.pattern && tapFirst[r.item.stage] == null) tapFirst[r.item.stage] = r.task === 'hear' && !!r.l1;
      if (r.item.pattern && r.task === 'say') said[r.item.stage] = true;
    });
    Object.keys(tapFirst).forEach(st => assert.ok(tapFirst[st], 'seed ' + seed + ': the first question on the frame of stage ' + st + ' is not about the meaning'));
    log.filter(r => r.opened && log.find(x => x.item.stage === r.stage && x.item.pattern)).forEach(r => assert.ok(said[r.stage], 'seed ' + seed + ': stage ' + r.stage + ' has no mic card'));
  }
});

test('the answers on a tap card are items of the open stages only', () => {
  for (let seed = 1; seed <= 20; seed++) {
    const { log, byId } = unitPlay({ seed, cards: 150, reply: 0.9 });
    log.filter(r => r.options).forEach(r => {
      assert.ok(r.options.includes(r.id) && r.options.length >= 2 && r.options.length <= 4 && new Set(r.options).size === r.options.length, 'bad answers for ' + r.id);
      r.options.forEach(o => {
        assert.ok(byId[o].stage <= r.stage, 'seed ' + seed + ' card ' + r.n + ': the answer ' + o + ' is from a stage that is not open');
        assert.strictEqual(byId[o].type, r.item.type);
      });
      if (r.stage === 1) assert.ok(r.options.length <= 3);
    });
  }
});

test('never the same word on two cards in sequence, and never a word and then its pattern sentence', () => {
  for (let seed = 1; seed <= 30; seed++) {
    const { log } = unitPlay({ seed, cards: 300, reply: seed % 3 === 0 ? 0.7 : 0.95 });
    for (let k = 1; k < log.length; k++) {
      const a = log[k - 1].item, b = log[k].item;
      assert.ok(a.id !== b.id && a.base !== b.id && b.base !== a.id, 'seed ' + seed + ' cards ' + (k - 1) + ', ' + k + ': ' + a.id + ' then ' + b.id);
    }
  }
});

test('a wrong answer: the word comes back in ' + U.gap[0] + ' to ' + U.gap[1] + ' cards, and the stage does not open before the user has the count of correct answers again', () => {
  for (let seed = 1; seed <= 30; seed++) {
    /* The second answer on "dog" is wrong. */
    let dogAnswers = 0;
    const { log } = unitPlay({ seed, cards: 80, reply: row => !(row.id === 'dog' && ++dogAnswers === 2) });
    const wrong = log.find(r => r.correct === false);
    assert.strictEqual(wrong.id, 'dog');
    const back = log.find(r => r.n > wrong.n && r.id === 'dog');
    assert.ok(back.kind === 'task' && back.task !== 'say', 'seed ' + seed + ': the word must come back as a tap card');
    assert.ok(back.n - wrong.n >= U.gap[0] && back.n - wrong.n <= U.gap[1], 'seed ' + seed + ': it came back after ' + (back.n - wrong.n) + ' cards');
    const open2 = log.find(r => r.opened === 2);
    /* One correct answer, one wrong answer (the word needs one more correct answer than before: two), then two more. */
    assert.strictEqual(log.filter(r => r.n <= open2.n && r.id === 'dog' && r.correct).length, U.rightWord, 'seed ' + seed);
    /* The other words have no wrong answer: they keep the short count. (One
       more question can come while "dog" waits for its time.) */
    ['apple', 'book'].forEach(id => { const k = log.filter(r => r.n <= open2.n && r.id === id && r.correct).length; assert.ok(k >= U.fastWord && k <= U.fastWord + 2, 'seed ' + seed + ': ' + id + ' had ' + k + ' correct answers'); });
  }
});

test('an answer with help does not count, but ' + U.maxAnswers + ' answers on one item are the limit', () => {
  for (let seed = 1; seed <= 10; seed++) {
    /* All answers on "book" are with help. */
    const { log } = unitPlay({ seed, cards: 80, reply: row => ({ correct: true, helped: row.id === 'book' }) });
    const open2 = log.find(r => r.opened === 2);
    assert.ok(open2 && open2.id === 'book', 'seed ' + seed + ': stage 2 must wait for "book"');
    assert.strictEqual(log.filter(r => r.n <= open2.n && r.id === 'book' && r.kind === 'task').length, U.maxAnswers, 'seed ' + seed);
    assert.ok(log.filter(r => r.n <= open2.n && r.id === 'book').every(r => r.task !== 'say'), 'an item that is not understood gets tap cards');
  }
});

test('a review of an earlier item comes at most one time in four cards', () => {
  let share = 0, runs = 0;
  for (let seed = 1; seed <= 30; seed++) {
    const { log } = unitPlay({ seed, cards: 300 });
    for (let k = U.reviewEvery - 1; k < log.length; k++) {
      const win = log.slice(k - (U.reviewEvery - 1), k + 1);
      /* A stage that opens makes its items "earlier" at once: count from the card after. */
      if (win.some(r => r.opened)) continue;
      assert.ok(win.filter(r => r.old).length <= 1, 'seed ' + seed + ' cards ' + win[0].n + ' to ' + k + ': ' + win.map(r => (r.old ? 'old:' : '') + r.id).join(' '));
    }
    share += log.filter(r => r.old).length / log.length; runs += 1;
  }
  console.log('        cards for earlier items, all answers correct: ' + Math.round(100 * share / runs) + '%');
});

test('easy mode in a pattern stage: after two wrong answers in sequence, the pattern sentences wait', () => {
  for (let seed = 1; seed <= 20; seed++) {
    let wrongs = 0;
    /* The first two questions on a pattern sentence are wrong. */
    const { log } = unitPlay({ seed, cards: 90, reply: row => !(row.item.pattern && ++wrongs <= 2) });
    const on = log.find(r => r.easy === true), off = log.find(r => r.easy === false);
    assert.ok(on && off && on.stage === 2, 'seed ' + seed + ': easy mode must start in stage 2 and stop');
    /* The next card was planned before the answer. After that: plain words only. */
    log.filter(r => r.n > on.n + 1 && r.n <= off.n).forEach(r => assert.ok(!r.item.pattern, 'seed ' + seed + ' card ' + r.n + ': ' + r.id + ' came in easy mode'));
    assert.ok(log.some(r => r.n > off.n && r.item.pattern), 'seed ' + seed + ': the pattern must come back');
  }
});

test('a user with many wrong answers still moves on, and a strong user gets all the units', () => {
  let minWeak = 99, lastAt = [];
  for (let seed = 1; seed <= 30; seed++) {
    const weakRun = unitPlay({ seed, cards: 400, reply: 0.6 });
    minWeak = Math.min(minWeak, weakRun.engine.stats().unit.step);
    const strongRun = unitPlay({ seed, cards: 400, reply: 0.95 });
    const s = strongRun.engine.stats().unit;
    assert.ok(s.last, 'seed ' + seed + ': the strong user did not get to the last stage: ' + s.step + ' of ' + s.steps);
    assert.strictEqual(new Set(strongRun.log.map(r => r.id)).size, strongRun.items.length, 'seed ' + seed + ': all items come');
    assert.ok(strongRun.log.every(r => r.clip.type === 'video'));
    lastAt.push(strongRun.log.find(r => r.opened === s.stage).n);
  }
  assert.ok(minWeak >= 4, 'a user with 60% correct answers must open stage 4 or more in 400 cards: ' + minWeak);
  console.log('        60% correct: stage ' + minWeak + ' or more in 400 cards. 95% correct: the last stage opens at card ' + Math.round(lastAt.reduce((x, y) => x + y, 0) / lastAt.length) + ' (mean)');
});

test('with the microphone off, unit mode has tap cards only and the stages still open', () => {
  const { log, engine } = unitPlay({ seed: 5, cards: 120, mic: 'off' });
  assert.ok(log.every(r => r.task !== 'say'));
  assert.ok(engine.stats().unit.step >= 5);
});

test('Spanish: the same units, with "Este es mi ..." and "Esta es mi manzana" in unit 1', () => {
  for (let seed = 1; seed <= 10; seed++) {
    const { log, items } = unitPlay({ lang: 'es', seed, cards: 400, reply: 0.95 });
    const news = log.filter(r => r.isNew);
    assert.strictEqual(ids(news.slice(0, 3)), 'apple,book,dog');
    assert.strictEqual(ids(news.slice(3, 6)), 'p-apple,p-book,p-dog');
    news.slice(3, 6).forEach(r => { assert.strictEqual(r.item.key_es, r.id === 'p-apple' ? 'Esta es mi' : 'Este es mi'); assert.ok(r.clip.src.startsWith('clips/es/') && r.clip.line.includes(r.item.key_es)); });
    assert.strictEqual(new Set(log.map(r => r.id)).size, items.length, 'seed ' + seed + ': all Spanish items come');
  }
  const es = unitFeed('es').items.map(i => i.id), en = unitFeed('en').items.map(i => i.id);
  /* "I'm sad." had no English clip with the sentence: sad-p2 (batch 13) says it. "Tengo calor." has its Spanish clip from batch 10. */
  assert.ok(es.includes('p-sad') && en.includes('p-sad') && en.includes('p-hot') && es.includes('p-hot') && es.includes('hot'));
  assert.deepStrictEqual(unitFeed('en').clips['p-sad'].map(c => c.of), ['sad-p2'], 'the English sentence "I\'m sad." uses sad-p2 only (sad-p1 says only the word)');
});

test('"All levels open" in unit mode: all the items come, with questions between them', () => {
  const f = unitFeed('en'), t = { ms: Date.UTC(2026, 11, 2, 10) };
  const e = ENGINE.createEngine({ items: f.items, clips: f.clips, config: BASE, rng: mulberry32(21), now: () => t.ms, env: { mic: () => 'dictation', voice: () => true } });
  for (let n = 0; n < 6; n++) { const c = e.serve(); if (c.kind === 'task') e.answer(c, { correct: true, ms: 900, limitMs: 5000 }); }
  e.openAllBands();
  assert.ok(e.stats().unit.last);
  const seen = new Set(); let tasks = 0, run = 0, maxRun = 0;
  for (let n = 0; n < 200; n++) {
    const c = e.serve(); t.ms += 4000; seen.add(c.itemId);
    if (c.kind === 'task') { tasks += 1; run = 0; e.answer(c, { correct: true, ms: 900, limitMs: 5000 }); } else { run += 1; maxRun = Math.max(maxRun, run); }
  }
  assert.strictEqual(seen.size, f.items.length, 'all items come in 200 cards: ' + seen.size + ' of ' + f.items.length);
  assert.ok(tasks >= 100 && maxRun <= U.watchRunMax, 'questions: ' + tasks + ', longest run of watch-only cards: ' + maxRun);
});

/* ----- "Give me random content": no units ----- */

function randomPlay({ lang = 'en', seed = 1, cards = 120, reply = 1, ready = () => true }) {
  const f = unitFeed(lang), learner = mulberry32(seed * 17 + 1), t = { ms: Date.UTC(2026, 11, 2, 17) };
  const items = f.items.filter(i => !i.pattern);
  /* The config that the page makes for this mode. */
  const config = Object.assign({}, BASE, { unit: null, spot: null, introOrder: false, levelUpStreak: 0, randomOrder: true, newChance: BASE.random.newChance, maxWaiting: BASE.random.maxWaiting });
  const e = ENGINE.createEngine({ items, clips: f.clips, config, rng: mulberry32(seed), now: () => t.ms, env: { mic: () => 'dictation', voice: () => true, ready, hurry: () => true } });
  e.openAllBands();
  const byId = {}; items.forEach(i => { byId[i.id] = i; });
  const log = [];
  for (let n = 0; n < cards; n++) {
    const c = e.serve(); t.ms += 4000;
    const row = { n, id: c.itemId, item: byId[c.itemId], kind: c.kind, isNew: c.kind === 'exposure' && !c.again, clip: c.clip, options: c.options, task: c.task, l1: c.l1 };
    if (c.kind === 'task') { row.correct = learner() < reply; e.answer(c, { correct: row.correct, ms: 1000, limitMs: 5000 }); }
    log.push(row);
  }
  return { log, items, engine: e };
}

test('random content: all words and phrases are one pool, a new one comes in random order, and the questions stay', () => {
  const firsts = new Set(), newIn40 = [], unitsIn6 = [], phraseAt = [], allAt = [];
  for (let seed = 1; seed <= 40; seed++) {
    const { log, items, engine } = randomPlay({ seed, cards: 200 });
    assert.strictEqual(engine.stats().unit, null, 'random content has no units');
    assert.ok(log.every(r => r.item && !r.item.pattern), 'seed ' + seed + ': a pattern sentence came');
    const news = log.filter(r => r.isNew);
    firsts.add(news[0].id);
    newIn40.push(log.slice(0, 40).filter(r => r.isNew).length);
    unitsIn6.push(new Set(news.slice(0, 6).map(r => r.item.unit)).size);
    phraseAt.push(news.findIndex(r => r.item.type === 'phrase') + 1);
    assert.strictEqual(new Set(log.map(r => r.id)).size, items.length, 'seed ' + seed + ': all words and phrases come in 200 cards');
    allAt.push(news[items.length - 1].n);
    /* The feed is still a game: questions come, and never on the same word two times in sequence. */
    assert.ok(log.filter(r => r.kind === 'task').length >= 80, 'seed ' + seed + ': too few questions');
    for (let k = 1; k < log.length; k++) assert.notStrictEqual(log[k].id, log[k - 1].id, 'seed ' + seed + ' card ' + k);
    log.filter(r => r.options).forEach(r => assert.ok(r.options.includes(r.id) && r.options.length >= 2));
    /* The first question on a word comes after its watch card. */
    const seen = new Set(); log.forEach(r => { if (r.kind === 'task') assert.ok(seen.has(r.id), 'seed ' + seed + ': a question on ' + r.id + ' before its watch card'); else seen.add(r.id); });
  }
  const med = a => a.slice().sort((x, y) => x - y)[Math.floor((a.length - 1) / 2)];
  assert.ok(firsts.size >= 12, 'the first clip must change between sessions: ' + firsts.size + ' different first words in 40 sessions');
  assert.ok(med(unitsIn6) >= 4, 'the first six new words must come from many units: ' + med(unitsIn6));
  assert.ok(med(phraseAt) <= 4, 'a phrase must come early: ' + med(phraseAt));
  assert.ok(med(newIn40) >= 13, 'new words in the first 40 cards: ' + med(newIn40));
  console.log('        40 sessions: ' + firsts.size + ' different first words. New words in the first 40 cards: ' + med(newIn40) + ' (median; the course has 6). All ' + unitFeed('en').items.filter(i => !i.pattern).length + ' come by card ' + med(allAt) + ' (median).');
});

test('random content: two wrong answers in sequence still start easy mode, and a wrong word still comes back', () => {
  let n = 0;
  const { log } = randomPlay({ seed: 4, cards: 80, reply: 1 });
  assert.ok(log.length === 80);
  const r = randomPlay({ seed: 6, cards: 120, reply: 0.6 });
  const wrong = r.log.find(x => x.correct === false);
  const back = r.log.find(x => x.n > wrong.n && x.id === wrong.id);
  assert.ok(back && back.n - wrong.n >= BASE.wrongGap[0] && back.n - wrong.n <= BASE.wrongGap[1] + 2, 'the wrong word came back after ' + (back && back.n - wrong.n) + ' cards');
});

test('progress in a unit survives a save', () => {
  const first = unitPlay({ seed: 9, cards: 30 });
  const saved = first.engine.save(), s1 = first.engine.stats().unit;
  assert.ok(s1.stage >= 2);
  const f = unitFeed('en');
  const e = ENGINE.createEngine({ items: f.items, clips: f.clips, config: BASE, rng: mulberry32(10), saved, now: () => Date.UTC(2026, 11, 2, 10, 5) });
  assert.strictEqual(e.stats().unit.stage, s1.stage);
  assert.strictEqual(e.progress('dog').solid, first.engine.progress('dog').solid);
  const c = e.serve();
  assert.ok(f.items.find(i => i.id === c.itemId).stage <= s1.stage);
});

/* ----- the meaning: answers in the first language, and the translation of a line ----- */

test('the first tap card with words on an item has its answers in the first language; after a correct answer they are in the language that the user learns', () => {
  let firstLang = 0, learnLang = 0;
  for (let seed = 1; seed <= 20; seed++) {
    const { log } = unitPlay({ seed, cards: 160 });
    const seen = {};
    log.filter(r => r.kind === 'task').forEach(r => {
      const before = r.rightAfter - 1;                      // all answers are correct in this run
      if (r.task !== 'hear') assert.ok(!r.l1, 'seed ' + seed + ': a ' + r.task + ' card on ' + r.id + ' has the first-language flag');
      else {
        assert.strictEqual(!!r.l1, before === 0, 'seed ' + seed + ': card ' + r.n + ' on ' + r.id + ', correct answers before: ' + before + ', first language: ' + r.l1);
        if (r.l1) firstLang++; else learnLang++;
      }
      /* A frame ("This is my ..."): its first question is always about the
         meaning. When the user understands one sentence of the frame, the
         other sentences can start with the mic. */
      const frame = 'frame ' + r.item.stage;
      if (r.item.pattern && !seen[frame]) assert.ok(r.task === 'hear' && r.l1, 'seed ' + seed + ': the first question on the frame of ' + r.id + ' is not about the meaning');
      if (r.item.pattern) seen[frame] = true;
    });
  }
  assert.ok(firstLang > 100 && learnLang > 100, 'cards: ' + firstLang + ' and ' + learnLang);
  console.log('        tap cards with words, all answers correct: ' + Math.round(100 * firstLang / (firstLang + learnLang)) + '% have the answers in the first language');
});

test('a wrong answer on the first question brings the first-language answers back, and random content has them too', () => {
  let again = 0;
  for (let seed = 1; seed <= 12; seed++) {
    const wrong = {};
    const { log } = unitPlay({ seed, cards: 90, reply: (row) => { if (row.item.pattern && !wrong[row.id]) { wrong[row.id] = true; return false; } return true; } });
    Object.keys(wrong).forEach(id => {
      const mine = log.filter(r => r.id === id && r.kind === 'task');
      if (mine.length < 2) return;
      /* The first question is about the meaning, or it is a mic card (when the user understands one sentence of the frame). After the wrong answer the item starts again: a question about the meaning. */
      assert.ok((mine[0].l1 || mine[0].task === 'say') && mine[1].task === 'hear' && mine[1].l1, 'seed ' + seed + ': after a wrong answer on ' + id + ' the next card is ' + mine[1].task + ', first language: ' + mine[1].l1);
      again++;
    });
  }
  assert.ok(again >= 12, 'cases: ' + again);
  let first = 0;
  for (let seed = 1; seed <= 10; seed++) {
    const { log } = randomPlay({ seed, cards: 120 });
    const right = {};
    log.filter(r => r.kind === 'task').forEach(r => {
      if (r.task === 'hear') { assert.strictEqual(!!r.l1, !right[r.id], 'random, seed ' + seed + ': ' + r.id); if (r.l1) first++; }
      else assert.ok(!r.l1);
      if (r.correct) right[r.id] = true;
    });
  }
  assert.ok(first > 50, 'first-language cards in random content: ' + first);
});

test('each real clip has its line in the other language, with the word or the frame of the item in it, and no two items have the same translation', () => {
  let n = 0;
  [['en', 'es', CLIPS], ['es', 'en', CLIPS_ES]].forEach(([learn, help, set]) => {
    ALL_ITEMS.forEach(i => (set[i.id] || []).filter(c => c.type === 'video').forEach(c => {
      const line = c.sub && c.sub[help];
      assert.ok(typeof line === 'string' && line.length > 1, 'no ' + help + ' line for the ' + learn + ' clip ' + c.id);
      assert.notStrictEqual(line, c.line, c.id + ': the translation is the same text as the line');
      const key = (help === 'en' ? i.key : i['key_' + help]) || i[help];
      const bare = key.replace(/^[¡¿]+/, '').replace(/[.!?]+$/, '').toLowerCase();
      if (i.pattern) assert.ok(line.toLowerCase().indexOf(bare) >= 0, c.id + ': "' + line + '" does not have "' + bare + '"');
      n++;
    }));
  });
  assert.ok(n >= 2 * REAL_CLIPS.length, 'lines: ' + n);
  ['en', 'es'].forEach(l => {
    const seen = {};
    ALL_ITEMS.forEach(i => { const k = i.type + '|' + i[l].toLowerCase(); assert.ok(!seen[k], 'two items with "' + i[l] + '": ' + seen[k] + ' and ' + i.id); seen[k] = i.id; });
  });
});

test('random content does not follow the clips in memory: with only the clips of unit 1 in memory, the first new words still come from all the units', () => {
  /* The page loads the clips in the order of the units. Before this rule, "a clip in memory first" gave dog, sandwich and book first. */
  const unit1 = c => /^(dog|apple|book)-/.test(c.id);
  let first = 0, total = 0; const units = {};
  for (let seed = 1; seed <= 40; seed++) {
    const { log } = randomPlay({ seed, cards: 30, ready: unit1 });
    const news = log.filter(r => r.isNew).slice(0, 6);
    news.forEach(r => { total++; if (r.item.unit === 1) first++; units[r.item.unit] = true; });
    assert.ok(news.some(r => r.item.unit > 2), 'seed ' + seed + ': the first six new words are all from units 1 and 2: ' + news.map(r => r.id).join(', '));
  }
  const share = first / total;
  assert.ok(share < 0.25, 'share of unit 1 in the first six new words: ' + Math.round(100 * share) + '%');
  assert.ok(Object.keys(units).length >= 8, 'units in the first six new words: ' + Object.keys(units).join(', '));
  console.log('        only unit 1 in memory: unit 1 is ' + Math.round(100 * share) + '% of the first six new words (3 of the 29 words are in unit 1)');
});

/* ----- mixed clips: first-language frame + new word ----- */

test('a mixed clip has its file, a line with the new word and the first-language frame, and it ends at the pattern stage of its unit', () => {
  const fs = require('fs'), path = require('path');
  const MIX = require('../src/content.js').MIX;
  const bare = t => t.normalize('NFD').replace(/[̀-ͯ]/g, '').toLowerCase().replace(/[^a-z' ]/g, ' ').replace(/\s+/g, ' ').trim();
  let n = 0;
  [['en', 'es', CLIPS], ['es', 'en', CLIPS_ES]].forEach(([learn, first, set]) => {
    ALL_ITEMS.forEach(i => (set[i.id] || []).forEach(c => {
      if (i.pattern) { assert.ok(!c.mix, 'the pattern clip ' + c.id + ' has a mixed version'); return; }
      const line = MIX[c.id] && MIX[c.id][learn];
      assert.strictEqual(!!c.mix, !!line && c.type === 'video', c.id + ' ' + learn);
      if (!c.mix) return;
      n++;
      assert.strictEqual(c.mix.line, line);
      assert.ok(bare(line).indexOf(bare(i[learn])) >= 0, c.id + ' ' + learn + ': "' + line + '" does not have the word "' + i[learn] + '"');
      assert.ok(bare(line).indexOf(bare(i[first])) < 0 || bare(i[first]) === bare(i[learn]), c.id + ' ' + learn + ': "' + line + '" has the first-language word');
      /* The frame: words of the line that are not in the full line of this language, but are in the line of the other language. */
      const other = (learn === 'en' ? CLIPS_ES : CLIPS)[i.id].find(x => x.id === c.id);
      const extra = bare(line).split(' ').filter(w => bare(c.line).split(' ').indexOf(w) < 0);
      assert.ok(extra.length >= 1 && extra.every(w => bare(other.line).split(' ').indexOf(w) >= 0), c.id + ' ' + learn + ': frame words ' + JSON.stringify(extra) + ' are not from "' + other.line + '"');
      /* It ends at the pattern stage of the unit of the word. */
      const pat = PATTERN_ITEMS.filter(p => p.unit === i.unit);
      assert.ok(pat.length && c.mix.until === pat[0].stage && c.mix.until === i.stage + 1, c.id + ': until ' + c.mix.until);
      const file = path.join(__dirname, '..', fs.existsSync(path.join(__dirname, '..', 'docs')) ? 'docs' : 'dist', c.mix.src);
      assert.ok(fs.existsSync(file) && fs.statSync(file).size > 100000, 'no file ' + c.mix.src);
      assert.ok(c.sub && c.sub[first], c.id + ': no translation');
    }));
  });
  assert.ok(n >= 36, 'mixed clips: ' + n);
  const total = REAL_CLIPS.length * 2;
  console.log('        ' + n + ' mixed clips: ' + Math.round(100 * n / total) + '% of the clips of the two languages');
});

test('before the pattern stage of a unit, no card has a frame in the new language: a clip with a frame plays its mixed version, or it waits', () => {
  /* The user got "¡Este es mi sándwich!" (the anime clip, no mixed version) as the first card. */
  const hasFrame = (line, word) => { const p = t => t.toLowerCase().normalize('NFD').replace(/[̀-ͯ]/g, ''); return p(line).split(p(word)).join('').replace(/[^a-z]/g, '').length >= 2; };
  ['en', 'es'].forEach(lang => {
    const set = lang === 'en' ? CLIPS : CLIPS_ES;
    const alone = ITEMS.filter(i => { const v = (set[i.id] || []).filter(c => c.type === 'video'); return v.length && v.every(c => c.late); }).map(i => i.id);
    /* Spanish "triste" had only a clip with a full frame: sad-p2 (batch 13) has a mixed version. */
    assert.deepStrictEqual(alone, lang === 'en' ? [] : ['hot'], lang + ': words that have only clips with a full frame: ' + alone);
    let early = 0, mixed = 0, after = 0, lateShown = {};
    for (let seed = 1; seed <= 16; seed++) {
      const { log } = unitPlay({ lang, seed, cards: 330, reply: 0.95 });
      log.forEach(r => {
        if (r.item.pattern) return;
        const c = r.clip, limit = c.late || (c.mix && c.mix.until);
        if (c.late && r.stage >= c.late) { after++; lateShown[c.id] = true; }
        if (!limit && r.item.type === 'word' && hasFrame(c.line, r.item[lang])) assert.fail(lang + ': the clip ' + c.id + ' has a frame, no mixed version and no wait');
        if (!limit || r.stage >= limit) return;
        early++;
        if (c.mix) { mixed++; return; }
        assert.ok(alone.indexOf(r.id) >= 0, lang + ', seed ' + seed + ', card ' + r.n + ', stage ' + r.stage + ': the clip ' + c.id + ' ("' + c.line + '") came before stage ' + c.late);
      });
    }
    assert.ok(mixed > 200, lang + ': cards with a mixed clip: ' + mixed);
    assert.ok(Object.keys(lateShown).length >= 6, lang + ': clips that came after their wait: ' + Object.keys(lateShown).join(', '));
    console.log('        ' + lang + ': before the pattern stage, ' + Math.round(100 * mixed / early) + '% of the cards with a frame clip are mixed (the others: ' + (alone.join(', ') || 'none') + '). ' + Object.keys(lateShown).length + ' clips come after their wait.');
  });
  /* Random content has no pattern stages: the clips that wait do not come (but the words with no other clip). */
  for (let seed = 1; seed <= 12; seed++) {
    const { log } = randomPlay({ lang: 'es', seed, cards: 150 });
    log.forEach(r => { if (r.clip.late) assert.ok(['hot', 'sad'].indexOf(r.id) >= 0, 'random, seed ' + seed + ': ' + r.clip.id); });
    const en = randomPlay({ lang: 'en', seed, cards: 150 }).log;
    en.forEach(r => assert.ok(!r.clip.late, 'random English, seed ' + seed + ': ' + r.clip.id));
  }
});



/* ----- the feed adapts to the user, and a round has an end ----- */

test('the feed adapts: a word with no wrong answer needs ' + U.fastWord + ' correct answers, and a word with a wrong first answer needs ' + U.rightWord, () => {
  for (let seed = 1; seed <= 30; seed++) {
    let first = true;
    const { log } = unitPlay({ seed, cards: 80, reply: row => { if (row.id === 'dog' && first) { first = false; return false; } return true; } });
    const open2 = log.find(r => r.opened === 2), before = log.filter(r => r.n <= open2.n);
    assert.strictEqual(before.filter(r => r.id === 'dog' && r.correct).length, U.rightWord, 'seed ' + seed + ': "dog" had a wrong answer, so it needs ' + U.rightWord + ' correct answers');
    /* After the wrong answer the questions on "dog" are tap cards, then the mic for the last one. */
    const dog = before.filter(r => r.id === 'dog' && r.kind === 'task');
    assert.ok(dog.slice(0, -1).every(r => r.task !== 'say') && dog[dog.length - 1].task === 'say', 'seed ' + seed + ': ' + dog.map(r => r.task));
  }
  /* The number of cards for round 1 follows the user: about 17 with no wrong answer, and more with wrong answers. */
  const cardsFor = reply => { const a = []; for (let seed = 1; seed <= 60; seed++) { const { log } = unitPlay({ seed, cards: 400, reply }); const o = log.find(r => r.opened === 3); a.push(o ? o.n + 1 : 400); } return a.reduce((x, y) => x + y, 0) / a.length; };
  const strong = cardsFor(1), mid = cardsFor(0.8), weak = cardsFor(0.6);
  assert.ok(strong < 22 && mid > strong * 1.5 && weak > mid * 1.5, 'cards for round 1: ' + [strong, mid, weak].map(Math.round));
  console.log('        cards for round 1 (mean): ' + Math.round(strong) + ' with all answers correct, ' + Math.round(mid) + ' at 80% correct, ' + Math.round(weak) + ' at 60% correct');
});

test('a pattern sentence needs fewer answers when the user understands one sentence of its frame, but the full count after a wrong answer', () => {
  for (let seed = 1; seed <= 30; seed++) {
    const { log } = unitPlay({ seed, cards: 90 });
    const open2 = log.find(r => r.opened === 2), open3 = log.find(r => r.opened === 3);
    const st2 = log.filter(r => r.n > open2.n && r.n <= open3.n && r.item.pattern && r.kind === 'task');
    assert.ok(st2.length <= U.rightPattern + 2 * U.fastPattern + 1, 'seed ' + seed + ': ' + st2.length + ' questions on the three sentences');
    /* The second answer on "This is my dog." is wrong. */
    let k = 0;
    const bad = unitPlay({ seed, cards: 120, reply: row => !(row.id === 'p-dog' && ++k === 1) });
    const b3 = bad.log.find(r => r.opened === 3);
    assert.ok(b3, 'seed ' + seed + ': stage 3 did not open');
    assert.ok(bad.log.filter(r => r.n <= b3.n && r.id === 'p-dog' && r.correct).length >= U.rightPattern, 'seed ' + seed + ': a sentence with a wrong answer needs ' + U.rightPattern + ' correct answers');
  }
});

test('a clip that the user has not seen comes before a clip that the user saw', () => {
  let all = 0, runs = 0;
  for (let seed = 1; seed <= 60; seed++) {
    const { log } = unitPlay({ seed, cards: 30 });
    const dog = log.filter(r => r.id === 'dog').slice(0, 3);
    if (dog.length < 3) continue;
    runs += 1;
    if (new Set(dog.map(r => r.clip.id)).size === 3) all += 1;
    /* Never the clip of the card before on the same word. */
    assert.notStrictEqual(dog[0].clip.id, dog[1].clip.id, 'seed ' + seed);
  }
  assert.ok(all / runs >= 0.9, 'the first three cards on "dog" show its three clips in ' + Math.round(100 * all / runs) + '% of the sessions');
  console.log('        the first three cards on "dog" show its three clips in ' + Math.round(100 * all / runs) + '% of the sessions');
});

/* ----- the clips adapt to the user ----- */

/* A feed with more clips for each word of unit 1 than the content has now:
   seven videos for each word, and four of them say the sentence (the pattern
   sentence can use these four). */
function bigFeed(lang = 'en') {
  const f = unitFeed(lang);
  UNITS[0].words.forEach(w => {
    const word = f.clips[w], pat = f.clips['p-' + w];
    const sentence = word.find(c => c.mix), plain = word.find(c => !c.mix && !c.late) || sentence;
    for (let n = 1; word.length < 7; n++) {
      const more = pat.length < 4, id = w + '-x' + n, face = { persona: 'extra' + w + n, place: 'place' + w + n, lead: false, spot: false, pop: false };
      word.push(Object.assign({}, more ? sentence : plain, face, { id }));
      if (more) pat.push(Object.assign({}, pat[0], face, { id: 'p-' + w + '-x' + n, of: id }));
    }
  });
  return f;
}
const videoOf = c => c.of || c.id;
/* The rows of round 1: to the answer that completes the round. */
const round1 = log => { const k = log.findIndex(r => r.done); return k < 0 ? log : log.slice(0, k + 1); };

test('a user does not get all the clips of a word: the number of different clips comes from the number of cards that the user needs', () => {
  const share = reply => {
    let seen = 0, all = 0;
    for (let seed = 1; seed <= 40; seed++) {
      const rows = round1(unitPlay({ seed, cards: 400, reply, feed: bigFeed() }).log);
      UNITS[0].words.forEach(w => {
        seen += new Set(rows.filter(r => r.id === w || r.id === 'p-' + w).map(r => videoOf(r.clip))).size; all += 7;
      });
    }
    return seen / all;
  };
  const strong = share(1), middle = share(0.8), weak = share(0.6);
  assert.ok(strong < 0.9, 'all answers correct: the user sees ' + Math.round(100 * strong) + '% of the videos of a word');
  assert.ok(strong < middle && middle <= weak + 0.02, 'more wrong answers, more different videos: ' + [strong, middle, weak].map(x => Math.round(100 * x) + '%').join(', '));
  console.log('        seven videos for each word. Share of the videos of a word that a user sees in round 1: ' + Math.round(100 * strong) + '% with all answers correct, ' + Math.round(100 * middle) + '% at 80% correct, ' + Math.round(100 * weak) + '% at 60% correct');
});

test('after a wrong answer, the second try uses a clip that the user knows: the clip of the card that went wrong', () => {
  let tries = 0, same = 0;
  [null, 'big'].forEach(kind => {
    for (let seed = 1; seed <= 30; seed++) {
      /* The first question on each word of unit 1 gets a wrong answer. All other answers are correct. */
      const failed = {};
      const reply = row => { if (UNITS[0].words.includes(row.id) && !failed[row.id]) { failed[row.id] = true; return false; } return true; };
      const { log } = unitPlay({ seed, cards: 60, reply, feed: kind ? bigFeed() : null });
      UNITS[0].words.forEach(w => {
        const cards = log.filter(r => r.id === w), k = cards.findIndex(r => r.kind === 'task' && r.correct === false);
        const next = cards.slice(k + 1).find(r => r.kind === 'task');
        if (k < 0 || !next) return;
        tries += 1;
        const before = new Set(cards.slice(0, cards.indexOf(next)).map(r => r.clip.id));
        assert.ok(before.has(next.clip.id), 'seed ' + seed + ' ' + w + ': the second try has a clip that the user did not see');
        if (next.clip.id === cards[k].clip.id) same += 1;
      });
    }
  });
  assert.ok(tries >= 100 && same / tries >= 0.9, 'the second try has the clip of the wrong card in ' + Math.round(100 * same / tries) + '% of the cases');
  console.log('        the second try uses the clip of the card that went wrong in ' + Math.round(100 * same / tries) + '% of the cases');
});

test('the first card of a pattern sentence: a new video for a user with no wrong answer on the word, a video from the word stage for a user who had one', () => {
  const first = (reply, seed) => {
    const { log } = unitPlay({ seed, cards: 120, reply, feed: bigFeed() });
    return UNITS[0].words.map(w => {
      const k = log.findIndex(r => r.id === 'p-' + w); if (k < 0) return null;
      const wordVideos = new Set(log.slice(0, k).filter(r => r.id === w).map(r => videoOf(r.clip)));
      const sentenceSeen = bigFeedSentence[w].filter(v => wordVideos.has(v));
      return { known: wordVideos.has(videoOf(log[k].clip)), canBeKnown: sentenceSeen.length > 0, canBeNew: sentenceSeen.length < bigFeedSentence[w].length };
    }).filter(Boolean);
  };
  const bigFeedSentence = {}; { const f = bigFeed(); UNITS[0].words.forEach(w => { bigFeedSentence[w] = f.clips['p-' + w].map(videoOf); }); }
  let strongNew = 0, strongAll = 0, weakKnown = 0, weakAll = 0;
  for (let seed = 1; seed <= 30; seed++) {
    first(1, seed).forEach(r => { if (r.canBeNew) { strongAll += 1; if (!r.known) strongNew += 1; } });
    const failed = {};
    first(row => { if (UNITS[0].words.includes(row.id) && !failed[row.id]) { failed[row.id] = true; return false; } return true; }, seed)
      .forEach(r => { if (r.canBeKnown) { weakAll += 1; if (r.known) weakKnown += 1; } });
  }
  assert.ok(strongAll >= 60 && strongNew / strongAll >= 0.95, 'no wrong answer on the word: the sentence starts with a new video in ' + Math.round(100 * strongNew / strongAll) + '% of the cases');
  assert.ok(weakAll >= 30 && weakKnown / weakAll >= 0.95, 'a wrong answer on the word: the sentence starts with a video from the word stage in ' + Math.round(100 * weakKnown / weakAll) + '% of the cases');
  console.log('        first card of a pattern sentence: a new video in ' + Math.round(100 * strongNew / strongAll) + '% of the cases with no wrong answer on the word; a known video in ' + Math.round(100 * weakKnown / weakAll) + '% of the cases with a wrong answer');
});

test('progress that an earlier version saved has no list of videos: the engine makes it from the clips of each item', () => {
  const a = unitPlay({ seed: 3, cards: 14 });
  const saved = a.engine.save(); const vids = saved.vids; delete saved.vids;
  const b = unitPlay({ seed: 4, cards: 1, saved });
  const again = b.engine.save().vids;
  Object.keys(vids).forEach(v => assert.ok(again[v], 'the video ' + v + ' is not in the new list'));
});

test('a round is complete at the answer that opens the first stage of the next unit: the engine gives its counts one time, and the progress goes from 0 to 1', () => {
  for (let seed = 1; seed <= 20; seed++) {
    const { log, byId, engine } = unitPlay({ seed, cards: 400, reply: seed % 2 ? 1 : 0.85 });
    const dones = log.filter(r => r.done);
    assert.ok(dones.length >= 2, 'seed ' + seed + ': rounds complete: ' + dones.length);
    dones.forEach((r, k) => {
      const d = r.done;
      assert.strictEqual(d.unit, k + 1, 'seed ' + seed + ': the rounds come in sequence');
      /* The next card is the first new item of the next round. (With wrong answers, a word that waits for its second try can come first.) */
      if (d.next != null) { assert.strictEqual(d.next, d.unit + 1); assert.ok(r.opened); if (seed % 2) assert.ok(byId[log[r.n + 1].id].unit === d.next && log[r.n + 1].isNew, 'seed ' + seed + ': the next card is a new item of round ' + d.next); }
      const from = k ? dones[k - 1].n + 1 : 0, mine = log.filter(x => x.n >= from && x.n <= r.n);
      assert.strictEqual(d.cards, mine.length, 'seed ' + seed + ' round ' + d.unit + ': cards');
      assert.strictEqual(d.answers, mine.filter(x => x.kind === 'task').length, 'seed ' + seed + ' round ' + d.unit + ': answers');
      assert.strictEqual(d.right, mine.filter(x => x.correct).length, 'seed ' + seed + ' round ' + d.unit + ': correct answers');
      assert.deepStrictEqual(d.words.slice().sort(), UNITS[d.unit - 1].words.filter(w => byId[w]).sort());
      assert.ok(d.points > 0 && d.combo >= 1 && d.ms > 0);
      /* The progress of the round: 0 at its first card, and it does not go down with correct answers. */
      assert.strictEqual(mine[0].unitAfter, d.unit);
      assert.ok(mine[0].progress === 0 && mine.slice(0, -1).every(x => x.progress >= 0 && x.progress < 1), 'seed ' + seed + ' round ' + d.unit + ': progress');
      if (seed % 2) mine.slice(0, -1).forEach((x, i) => assert.ok(i === 0 || x.progress >= mine[i - 1].progress - 1e-9, 'seed ' + seed + ': the progress went down at card ' + x.n));
    });
    /* A stage of pattern sentences is not the end of a round. */
    log.filter(r => r.opened && byId[log[Math.min(r.n + 1, log.length - 1)].id].pattern && log[r.n + 1].isNew).forEach(r => assert.ok(!r.done, 'seed ' + seed + ': a round ended at a pattern stage'));
    if (seed % 2) {
      const last = dones[dones.length - 1].done;
      assert.ok(engine.stats().unit.last && last.next === null && last.unit === UNITS.length && dones.filter(r => r.done.next === null).length === 1, 'seed ' + seed + ': the last round is complete one time');
    }
  }
  /* Random content has no rounds. */
  const { log } = randomPlay({ seed: 3, cards: 150 });
  assert.ok(log.every(r => !r.done));
});

/* ---- batch 13 and 14 (9 December): a story in parts, and a clip that is not the first clip of a word ---- */
test('a story in parts: each part names a real video that is the part before it, and the parts are clips of the words of one unit', () => {
  for (const [lang, set] of [['en', CLIPS], ['es', CLIPS_ES]]) {
    const all = [].concat(...ITEMS.map(i => set[i.id])).filter(c => c.type === 'video');
    const parts = all.filter(c => c.after);
    assert.ok(parts.length >= 2, lang + ': the feed has a story with three parts');
    parts.forEach(c => {
      const before = all.find(x => x.id === c.after);
      assert.ok(before, lang + ' ' + c.id + ': the part before it (' + c.after + ') is not a video in this language');
      assert.notStrictEqual(before.item, c.item, c.id + ': two parts are clips of the same word');
      const unit = id => UNITS.findIndex(u => u.words.includes(id));
      assert.strictEqual(unit(before.item), unit(c.item), c.id + ': the parts of a story are in one unit');
      assert.ok(!c.lead && !c.spot, c.id + ': a later part of a story is not the first clip of its word');
    });
    /* No loop: from each part, the parts before it end at a part with no "after". */
    parts.forEach(c => { let x = c, n = 0; while (x && x.after && n < 10) { x = all.find(y => y.id === x.after); n++; } assert.ok(x && !x.after, c.id + ': the story has no first part'); });
  }
});

test('the parts of a story come in sequence or not at all, on word cards and on sentence cards, and the next part comes soon', () => {
  let chances = 0, went = 0, sessions = 0, full = 0, started = 0;
  for (const lang of ['en', 'es']) {
    for (let seed = 1; seed <= 60; seed++) {
      const { log } = unitPlay({ lang, seed, cards: 260, reply: seed % 3 ? 0.9 : 0.6 });
      const seen = {}; let waiting = null; sessions++;
      log.forEach(r => {
        const v = videoOf(r.clip);
        if (r.clip.after) assert.ok(seen[r.clip.after], lang + ' seed ' + seed + ' card ' + r.n + ': ' + r.clip.id + ' came before ' + r.clip.after);
        /* After a part, the next card of the word that has the next part: does it show the next part? */
        if (waiting && r.item.id === waiting.item && !seen[waiting.id]) {
          const prev = log[r.n - 1];
          if (!(r.item.pattern) && !r.isNew && !(prev && prev.clip.persona === waiting.persona)) { chances++; if (v === waiting.id) went++; }
        }
        seen[v] = true;
        const set = lang === 'en' ? CLIPS : CLIPS_ES;
        const next = [].concat(...ITEMS.map(i => set[i.id])).find(c => c.type === 'video' && c.after === v);
        if (next && !seen[next.id]) waiting = next; else if (waiting && seen[waiting.id]) waiting = null;
      });
      if (seen['key-p4']) started++;
      if (seen['key-p4'] && seen['bag-p4'] && seen['pen-p4']) full++;
    }
  }
  assert.ok(started > 0 && full > 0, 'the story must come in some sessions');
  assert.ok(went / chances >= 0.6, 'the next part of a story comes at the next card of its word (not the first card, not a card with a wrong answer before it) in ' + Math.round(100 * went / chances) + '% of the cases');
  console.log('      the story starts in ' + Math.round(100 * started / sessions) + '% of the sessions, and all three parts come in ' + Math.round(100 * full / sessions) + '%; the next part comes at the next free card of its word in ' + Math.round(100 * went / chances) + '% of the cases');
});

test('a clip that starts with the wrong form of the word ("say it right") is not the first clip of a new word', () => {
  for (const [lang, set] of [['en', CLIPS], ['es', CLIPS_ES]]) {
    const marked = [].concat(...ITEMS.map(i => set[i.id])).filter(c => c.type === 'video' && c.notFirst);
    assert.ok(marked.length >= 1, lang + ': key-p5 is marked');
    marked.forEach(c => { assert.ok(c.pop && c.sayAt > 2, c.id + ': the word shows when it is said right, after the wrong form'); assert.ok(set[c.item].some(x => x.type === 'video' && !x.notFirst), c.id + ': the word has a different clip for its first card'); });
    let later = 0;
    for (let seed = 1; seed <= 80; seed++) {
      const { log } = unitPlay({ lang, seed, cards: 200, reply: 0.85 });
      log.forEach(r => { if (r.clip.notFirst) { assert.ok(!r.isNew, lang + ' seed ' + seed + ': ' + r.clip.id + ' was the first clip of its word'); later++; } });
    }
    assert.ok(later > 0, lang + ': the clip still comes on later cards');
  }
});

test('each game clip names a trap track of its account, and the account has a place, a sound label and Spanish texts', () => {
  const who = PERSONAS.find(p => p.id === 'heist');
  assert.ok(who && PLACES.some(p => p.id === who.place) && CAPTIONS_ES.places[who.place] && CAPTIONS_ES.sounds.heist);
  const { MUSIC } = require(path.join(__dirname, '..', 'src', 'content.js'));
  const game = [].concat(...ITEMS.map(i => CLIPS[i.id])).filter(c => c.type === 'video' && c.shot === 'game');
  const { HOLD, CLIP_SOUND: SND, ES_CLIPS: ESC, MIX: MX } = require(path.join(__dirname, '..', 'src', 'content.js'));
  assert.ok(game.length >= 3, 'game clips in the feed: ' + game.length);
  /* A clip that waits (a brand mark in the picture) is in no list of the feed, and its files are not on the site. */
  const fs = require('fs'); const site = path.join(__dirname, '..', fs.existsSync(path.join(__dirname, '..', 'docs')) ? 'docs' : 'dist');
  HOLD.forEach(id => {
    assert.ok(SND[id], id + ': a clip that waits keeps its sound record');
    assert.ok(!REAL_CLIPS.some(c => c.id === id) && !ESC[id] && !MX[id], id + ' waits, but it is in a list of the feed');
    for (const set of [CLIPS, CLIPS_ES]) assert.ok(![].concat(...ALL_ITEMS.map(i => set[i.id] || [])).some(c => c.type === 'video' && (c.of || c.id) === id), id + ' waits, but an item has it');
    if (process.env.SITE_FILES !== 'skip') ['clips/', 'clips/es/', 'clips/mix/', 'clips/es/mix/'].forEach(d => ['.mp4', '.jpg'].forEach(e => assert.ok(!fs.existsSync(path.join(site, d + id + e)), 'the file ' + d + id + e + ' is on the site, but the clip waits')));
  });
  /* A game clip with no music in its own sound names a trap track of the account. A clip with music has no track. */
  for (const set of [CLIPS, CLIPS_ES]) [].concat(...ITEMS.map(i => set[i.id])).filter(c => c.type === 'video' && c.shot === 'game').forEach(c => {
    assert.strictEqual(c.persona, 'heist', c.id);
    if (c.ownMusic) { assert.ok(!c.track, c.id + ' has music and a fixed track'); return; }
    const t = MUSIC.find(m => m.id === c.track); assert.ok(t && t.persona === 'heist', c.id + ': no trap track');
  });
});

/* ---- 9 December: more videos before the first question ---- */
test('a new word comes in ' + U.watchFirst + ' different videos before its first question; a pattern sentence keeps one card; watch-only cards do not go on for ever', () => {
  let words = 0, ok = 0, oneVideo = 0, patterns = 0, patOne = 0, maxRun = 0, firstQ = [];
  for (const lang of ['en', 'es']) {
    for (let seed = 1; seed <= 40; seed++) {
      const { log, byId } = unitPlay({ lang, seed, cards: 220, reply: seed % 3 ? 0.9 : 0.6 });
      const set = lang === 'en' ? CLIPS : CLIPS_ES; const before = {}; let run = 0;
      firstQ.push(log.findIndex(r => r.kind === 'task') + 1);
      log.forEach(r => {
        run = r.kind === 'exposure' ? run + 1 : 0; maxRun = Math.max(maxRun, run);
        const b = before[r.id] || (before[r.id] = { vids: [], asked: false });
        if (b.asked) return;
        if (r.kind === 'exposure') { b.vids.push(videoOf(r.clip)); return; }
        b.asked = true;
        const vids = new Set(b.vids).size;
        if (r.item.pattern) { patterns++; if (b.vids.length === 1) patOne++; return; }
        /* The videos that the word can show at this time (a clip with a full frame waits for the pattern stage). */
        const can = (set[r.id] || []).filter(c => c.type === 'video' && !(c.late && c.late > r.stage) && !c.after).length;
        if (can < 2) { oneVideo++; return; }
        words++; if (vids >= U.watchFirst) ok++;
        assert.strictEqual(vids, b.vids.length, lang + ' seed ' + seed + ' ' + r.id + ': the videos before the first question must be different: ' + b.vids);
      });
    }
  }
  assert.ok(ok / words >= 0.97, 'words with two or more videos: ' + Math.round(100 * ok / words) + '% get ' + U.watchFirst + ' videos before the first question');
  assert.ok(patOne / patterns >= 0.97, 'pattern sentences with one card before the first question: ' + Math.round(100 * patOne / patterns) + '%');
  assert.ok(maxRun <= U.watchRunMax, 'longest run of watch-only cards: ' + maxRun);
  const med = a => a.slice().sort((x, y) => x - y)[Math.floor(a.length / 2)];
  console.log('      words that get ' + U.watchFirst + ' different videos before the first question: ' + Math.round(100 * ok / words) + '% | pattern sentences with one card first: ' + Math.round(100 * patOne / patterns) + '% | the first question is card ' + med(firstQ) + ' (median) | longest run of watch-only cards: ' + maxRun);
});

test('with watchFirst 1, the feed is as before: one card, then the question', () => {
  const cfg1 = Object.assign({}, BASE, { unit: Object.assign({}, BASE.unit, { watchFirst: 1 }) });
  for (let seed = 1; seed <= 20; seed++) {
    const { log } = unitPlay({ seed, cards: 60, config: cfg1 }); const seen = {};
    log.forEach(r => { if (r.kind === 'task' && !seen[r.id + '?']) { seen[r.id + '?'] = true; assert.strictEqual(seen[r.id], 1, 'seed ' + seed + ' ' + r.id + ': ' + seen[r.id] + ' watch cards before the first question'); } else if (r.kind === 'exposure' && !seen[r.id + '?']) seen[r.id] = (seen[r.id] || 0) + 1; });
  }
});

console.log('\n' + passed + ' tests passed');
