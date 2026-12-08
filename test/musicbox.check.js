const fs = require('fs');
const app = fs.readFileSync('src/app.js', 'utf8');
const a = app.indexOf('var MUSICBOX = (function () {'); const b = app.indexOf("document.addEventListener('visibilitychange'", a);
const code = app.slice(a, b);
const CONFIG = require('../src/config.js'); const { ITEMS, CLIPS, MUSIC, PERSONAS } = require('../src/content.js');
const PERSONA = {}; PERSONAS.forEach(p => PERSONA[p.id] = p);
function make(share) {
  const cfg = JSON.parse(JSON.stringify(CONFIG)); cfg.music.share = share;
  const settings = { music: true };
  const audio = { addEventListener() {}, play() { return Promise.resolve(); }, pause() {}, setAttribute() {}, readyState: 0, paused: true };
  const document = { createElement: () => audio };
  const fetch = () => Promise.resolve({ ok: true, blob: () => Promise.resolve({}) });
  const URL = { createObjectURL: () => 'blob:x' };
  const scheduleTester = () => {};
  return eval('(function(){' + code + '; return MUSICBOX; })()');
}
const vids = []; ITEMS.forEach(i => (CLIPS[i.id] || []).forEach(c => { if (c.type === 'video') vids.push(c); }));
const tally = {};
for (let n = 0; n < 3000; n++) {
  const box = make(n < 1500 ? 1 : CONFIG.music.share);
  const order = vids.slice().sort(() => Math.random() - 0.5);
  order.forEach(c => { const id = box.forCard(c, PERSONA[c.persona]); const k = (n < 1500 ? 'all' : 'cfg'); tally[c.id] = tally[c.id] || { all: {}, cfg: {} }; tally[c.id][k][id] = (tally[c.id][k][id] || 0) + 1; });
}
const pct = o => Object.keys(o).sort((x, y) => o[y] - o[x]).map(k => k + ' ' + Math.round(100 * o[k] / 1500) + '%').join(', ');
vids.forEach(c => console.log((c.id + ' ').padEnd(15) + (c.mood || (c.ownMusic ? 'own music' : '')).padEnd(11) + ' share 1: ' + pct(tally[c.id].all).padEnd(62) + ' | share ' + CONFIG.music.share + ': none ' + Math.round(100 * (tally[c.id].cfg['null'] || 0) / 1500) + '%'));
