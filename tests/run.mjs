/* Runs Typeroo's tests in headless Chrome. No dependencies: `node tests/run.mjs [suite ...]`.
   With no names it runs every suite except the long sweep; `all` adds the sweep.
   Each app suite is a script in tests/suites/ that runs inside a copy of the app (index.html opened from
   disk) and reports "PASS ..." / "FAIL ..." lines in <body data-results>. The site suite builds _site/,
   serves it locally and checks every page and link. Set CHROME to the browser's path if it isn't found. */
import fs from 'node:fs';
import os from 'node:os';
import path from 'node:path';
import http from 'node:http';
import {execFile, execFileSync} from 'node:child_process';

const ROOT = path.resolve(path.dirname(new URL(import.meta.url).pathname), '..');
const SUITES_DIR = path.join(ROOT, 'tests', 'suites');
const VERBOSE = process.argv.includes('--verbose') || process.argv.includes('-v');

/* suite: [kind, options]. checks = PASS/FAIL lines; budget = Chrome's virtual time in ms */
const SUITES = {
  'typing-test': {kind:'checks'},
  'share':       {kind:'checks'},
  'goal':        {kind:'checks'},
  'bugs':        {kind:'checks'},
  'word-games':  {kind:'checks'},
  'pause':       {kind:'checks'},
  'import':      {kind:'checks'},
  'theme':       {kind:'theme'},
  'phone':       {kind:'phone', widths:[390, 1100]},
  'site':        {kind:'site'},
  'sweep':       {kind:'sweep', budget:600000, slow:true},
};

function findChrome(){
  const list = [process.env.CHROME, '/Applications/Google Chrome.app/Contents/MacOS/Google Chrome',
    '/Applications/Chromium.app/Contents/MacOS/Chromium', 'google-chrome', 'google-chrome-stable', 'chromium', 'chromium-browser'].filter(Boolean);
  for (const c of list){
    if (c.includes('/')){ if (fs.existsSync(c)) return c; continue; }
    try { return execFileSync('which', [c], {encoding:'utf8', stdio:['ignore', 'pipe', 'ignore']}).trim(); } catch(e) {}
  }
  throw new Error('Chrome not found: set CHROME to its path');
}
const CHROME = findChrome();
const TMP_DIRS = [];   // removed when the run ends
const tmp = name => { const d = fs.mkdtempSync(path.join(os.tmpdir(), `typeroo-${name}-`)); TMP_DIRS.push(d); return d; };

/* Load a page headless and return <body data-results>, or null */
function chrome(url, {profile, budget = 60000, size = '1100,900', flags = []} = {}){
  const args = ['--headless=new', '--disable-gpu', ...(process.env.CI ? ['--no-sandbox'] : []),   // GitHub's Linux runners don't allow Chrome's sandbox
    '--no-first-run', '--no-default-browser-check', '--allow-file-access-from-files',
    `--user-data-dir=${profile}`, `--window-size=${size}`, `--virtual-time-budget=${budget}`, ...flags, '--dump-dom', url];
  return new Promise(resolve => {
    execFile(CHROME, args, {maxBuffer:64 << 20, timeout:budget + 120000}, (err, out) => {
      const m = /data-results="([^"]*)"/.exec(out || '');
      resolve(m ? m[1].replace(/&quot;/g, '"').replace(/&#39;/g, "'").replace(/&lt;/g, '<').replace(/&gt;/g, '>').replace(/&amp;/g, '&') : null);
    });
  });
}
/* A copy of the app with the suite's script added after main.js */
function appCopy(suite, extra = ''){
  const dir = tmp(suite);
  for (const f of ['index.html', 'css', 'js', 'img']) fs.cpSync(path.join(ROOT, f), path.join(dir, f), {recursive:true});
  fs.copyFileSync(path.join(SUITES_DIR, suite + '.js'), path.join(dir, 'suite.js'));
  const html = fs.readFileSync(path.join(dir, 'index.html'), 'utf8');
  if (!html.includes('<script src="js/main.js"></script>')) throw new Error('index.html: main.js script tag not found');
  fs.writeFileSync(path.join(dir, 'index.html'), html.replace('<script src="js/main.js"></script>', '<script src="js/main.js"></script>\n<script src="suite.js"></script>'));
  if (extra) fs.writeFileSync(path.join(dir, 'wrap.html'), extra);
  return dir;
}
const checkLines = res => (res || '').split(' | ').map(s => s.trim()).filter(s => /^(PASS|FAIL|ERROR)/.test(s));
function checksResult(res, prefix = ''){
  const lines = checkLines(res);
  const pass = lines.filter(l => l.startsWith('PASS')).length;
  const fails = lines.filter(l => !l.startsWith('PASS')).map(l => prefix + l);
  if (!lines.length) fails.push(prefix + 'no results (the page crashed or timed out)');
  return {pass, fails, lines:lines.map(l => prefix + l)};
}

/* ---------- Kinds of suite ---------- */
async function runChecks(name, o){
  const dir = appCopy(name);
  return checksResult(await chrome(`file://${dir}/index.html`, {profile:path.join(dir, 'profile'), budget:o.budget}));
}
/* Theme: under a light and a dark system setting; the second load checks what the first one saved */
async function runTheme(name){
  const out = {pass:0, fails:[], lines:[]};
  for (const [scheme, flag] of [['light', 1], ['dark', 0]]){
    const dir = appCopy(name), profile = path.join(dir, 'profile');
    for (const phase of ['', '#second']){
      const r = checksResult(await chrome(`file://${dir}/index.html${phase}`, {profile, flags:[`--blink-settings=preferredColorScheme=${flag}`]}), `[${scheme}${phase}] `);
      out.pass += r.pass; out.fails.push(...r.fails); out.lines.push(...r.lines);
    }
  }
  return out;
}
/* Phone: every screen at each width; nothing may make the page scroll sideways.
   The app runs in an iframe, because headless windows can't be narrower than 500px. */
async function runPhone(name, o){
  const out = {pass:0, fails:[], lines:[]};
  for (const w of o.widths){
    const wrap = `<!DOCTYPE html><html><body style="margin:0"><iframe id=f src="index.html" style="width:${w}px;height:1400px;border:0;display:block"></iframe>
<script>setTimeout(() => { document.body.setAttribute('data-results', document.getElementById('f').contentDocument.body.getAttribute('data-results') || '') }, 7000)</script></body></html>`;
    const dir = appCopy(name, wrap);
    const res = await chrome(`file://${dir}/wrap.html`, {profile:path.join(dir, 'profile'), budget:9000, size:`${w + 20},1400`});
    const screens = (res || '').split(' || ').filter(Boolean);
    if (!screens.length) out.fails.push(`[${w}px] no results`);
    for (const s of screens){
      const m = /scroll=(\d+)/.exec(s), bad = s.includes(' ERR ') || !m || +m[1] > w;
      out.lines.push(`[${w}px] ${s}`);
      if (bad) out.fails.push(`[${w}px] ${s}`); else out.pass++;
    }
  }
  return out;
}
/* Sweep: every lesson, drill and speed game typed through on every language and keyboard pairing */
async function runSweep(name, o){
  const dir = appCopy(name);
  const res = await chrome(`file://${dir}/index.html`, {profile:path.join(dir, 'profile'), budget:o.budget});
  const m = /runs=(\d+) fails=(\d+) errors=(\d+)/.exec(res || '');
  if (!m) return {pass:0, fails:['no results (the page crashed or timed out)'], lines:[]};
  const fails = +m[2] || +m[3] ? res.split(' | ').slice(1).filter(Boolean) : [];
  if ((+m[2] || +m[3]) && !fails.length) fails.push(res.split(' | ')[0]);
  return {pass:+m[1] - +m[2], fails, lines:[res.split(' | ')[0]]};
}
/* Site: build, serve, open every page and check it starts the right screen, language and keyboard */
async function runSite(){
  execFileSync(process.execPath, [path.join(ROOT, 'tools', 'build.mjs')], {cwd:ROOT, stdio:VERBOSE ? 'inherit' : 'ignore'});
  const SITE = path.join(ROOT, '_site'), probe = fs.readFileSync(path.join(ROOT, 'tests', 'site-probe.js'));
  const server = http.createServer((req, res) => {
    const u = decodeURIComponent(new URL(req.url, 'http://x').pathname);
    if (u === '/__probe.js'){ res.writeHead(200, {'content-type':'text/javascript'}); return res.end(probe); }
    let f = path.join(SITE, u);
    if (!f.startsWith(SITE)){ res.writeHead(403); return res.end(); }
    if (fs.existsSync(f) && fs.statSync(f).isDirectory()) f = path.join(f, 'index.html');
    if (!fs.existsSync(f)){ res.writeHead(404); return res.end('not found'); }
    const ext = path.extname(f), types = {'.html':'text/html; charset=utf-8', '.js':'text/javascript', '.css':'text/css', '.svg':'image/svg+xml', '.png':'image/png', '.xml':'application/xml', '.txt':'text/plain', '.webmanifest':'application/manifest+json'};
    let body = fs.readFileSync(f);
    if (ext === '.html') body = body.toString().replace('</head>', '<script src="/__probe.js"></script></head>');
    res.writeHead(200, {'content-type':types[ext] || 'application/octet-stream'});
    res.end(body);
  });
  await new Promise(r => server.listen(0, '127.0.0.1', r));
  const base = `http://127.0.0.1:${server.address().port}`;
  const out = {pass:0, fails:[], lines:[]};

  const files = [];
  (function walk(d){ for (const e of fs.readdirSync(d, {withFileTypes:true})){ const f = path.join(d, e.name); if (e.isDirectory()) walk(f); else if (e.name.endsWith('.html')) files.push(f); } })(SITE);

  /* links */
  let links = 0;
  for (const f of files) for (const [, h] of fs.readFileSync(f, 'utf8').matchAll(/href="(\/[^"#?]*)/g)){
    links++;
    const p = path.join(SITE, h);
    if (!(fs.existsSync(p) && (fs.statSync(p).isFile() || fs.existsSync(path.join(p, 'index.html'))))) out.fails.push(`broken link ${h} in ${path.relative(SITE, f)}`);
  }
  out.lines.push(`${links} internal links checked`);

  /* pages */
  const GAME_VIEW = {meteor:'arcade', balloons:'arcade', hurdles:'arcade', unscramble:'word', recall:'word', race:'race', sprint:'sprint', perfect:'perfect'};
  const pages = files.filter(f => f.endsWith('index.html') || f.endsWith('404.html')).map(f => {
    const html = fs.readFileSync(f, 'utf8'), tag = (/<html([^>]*)>/.exec(html) || [])[1] || '';
    const attr = a => (new RegExp(`\\s${a}="([^"]*)"`).exec(tag) || [])[1];
    const url = '/' + path.relative(SITE, f).replace(/index\.html$/, '');
    const app = html.includes('id="view-type"');
    const start = attr('data-start');
    return {url, app, lang:attr('data-lang'), layout:attr('data-layout'), minutes:attr('data-minutes'),
            view:app ? GAME_VIEW[start] || start || 'lessons' : '-'};
  });
  const check = async p => {
    for (let attempt = 0; attempt < 3; attempt++){   // a page that loads only partly is tried again
      const raw = await chrome(base + p.url, {profile:tmp('site'), budget:5000});
      let r; try { r = JSON.parse(raw); } catch(e){ r = null; }
      const problems = [];
      if (!r) problems.push('no results');
      else {
        if (r.h1s !== 1) problems.push(`${r.h1s} h1 headings`);
        if (r.errs) problems.push('errors: ' + r.errs);
        if (r.sw > r.W) problems.push(`scrolls sideways (${r.sw}px > ${r.W}px)`);
        if (r.ld && r.ld.includes('BAD')) problems.push('bad JSON-LD');
        if (p.app && r.view !== p.view) problems.push(`opens ${r.view}, expected ${p.view}`);
        if (p.lang && r.lang !== p.lang) problems.push(`language ${r.lang}, expected ${p.lang}`);
        if (p.layout && r.layout !== p.layout) problems.push(`keyboard ${r.layout}, expected ${p.layout}`);
        if (p.app && p.lang && r.htmlLang !== p.lang) problems.push(`html lang ${r.htmlLang}`);
      }
      if (!problems.length || attempt === 2) return problems.length ? `${p.url}: ${problems.join('; ')}` : null;
    }
  };
  for (let i = 0; i < pages.length; i += 4){
    const res = await Promise.all(pages.slice(i, i + 4).map(check));
    res.forEach((bad, j) => { const u = pages[i + j].url; if (bad) out.fails.push(bad); else { out.pass++; out.lines.push(`PASS ${u}`); } });
  }
  server.close();
  return out;
}

/* ---------- Main ---------- */
const names = process.argv.slice(2).filter(a => !a.startsWith('-'));
const run = names.includes('all') ? Object.keys(SUITES) : names.length ? names : Object.keys(SUITES).filter(n => !SUITES[n].slow);
for (const n of run) if (!SUITES[n]){ console.error(`unknown suite "${n}". Suites: ${Object.keys(SUITES).join(', ')}, all`); process.exit(2); }
console.log(`Chrome: ${CHROME}`);
let failed = 0;
for (const name of run){
  const o = SUITES[name], t0 = Date.now();
  process.stdout.write(`${name.padEnd(12)} … `);
  const kind = {checks:runChecks, theme:runTheme, phone:runPhone, sweep:runSweep, site:runSite}[o.kind];
  let r;
  try { r = await kind(name, o); } catch(e){ r = {pass:0, fails:['crashed: ' + e.message], lines:[]}; }
  const secs = ((Date.now() - t0) / 1000).toFixed(0);
  console.log(r.fails.length ? `FAILED: ${r.fails.length} failing, ${r.pass} passed (${secs}s)` : `ok: ${r.pass} passed (${secs}s)`);
  if (VERBOSE) for (const l of r.lines) console.log('    ' + l);
  for (const f of r.fails) console.log('    ✗ ' + f);
  if (r.fails.length) failed++;
}
for (const d of TMP_DIRS) fs.rmSync(d, {recursive:true, force:true});
console.log(failed ? `\n${failed} suite(s) failed` : '\nAll suites passed');
process.exit(failed ? 1 : 0);
