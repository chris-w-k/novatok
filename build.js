/* Puts the styles and the scripts into one self-contained page: index.html in the folder of the site (docs or dist). */
const fs = require('node:fs');
const path = require('node:path');
const src = f => fs.readFileSync(path.join(__dirname, 'src', f), 'utf8');
const js = ['config.js', 'content.js', 'engine.js', 'speech.js', 'app.js'].map(f => '/* ===== ' + f + ' ===== */\n' + src(f)).join('\n');
if (/<\/script/i.test(js)) throw new Error('the script text must not contain a closing script tag');
/* A syntax error in one file stops all the script of the page: find it here. */
try { new Function(js); } catch (e) { throw new Error('the script of the page has a syntax error: ' + e.message); }
const html = src('index.template.html').replace('/*__CSS__*/', () => src('styles.css')).replace('/*__JS__*/', () => js);
/* The folder of the site: "docs" in the GitHub repository (GitHub Pages serves that folder), "dist" in a work copy. */
const OUT = fs.existsSync(path.join(__dirname, 'docs')) ? 'docs' : 'dist';
fs.mkdirSync(path.join(__dirname, OUT), { recursive: true });
fs.writeFileSync(path.join(__dirname, OUT, 'index.html'), html);
console.log(OUT + '/index.html', (html.length / 1024).toFixed(1) + ' KB');
