"use strict";
/* A session's name in the current interface language. Saved names are only a fallback:
   lessons from before lesson numbers were saved, or practised on another keyboard. */
const MODE_TITLES = {practice:'tab.practice', race:'race.title', sprint:'sprint.title', perfect:'perfect.title', meteor:'meteor.title', placement:'pl.title'};
function sessionLabel(s){
  if (MODE_TITLES[s.mode]) return t(MODE_TITLES[s.mode]);
  if (s.mode === 'lesson' && s.layout === layoutId && LESSONS[s.lesson]) return t('ls.title', {n:s.lesson + 1, name:LESSONS[s.lesson].name});
  if (s.mode === 'custom' && s.name) return t('mt.label', {name:s.name});
  if (s.mode === 'test' && TEST_MINUTES.includes(s.min)) return t(s.extras ? 'test.labelX' : 'test.label', {n:s.min});
  return s.label;
}
/* ---------- Progress view ---------- */
function lineChart(el, rows, {title, field, unit, fixedMax}){
  const W = 520, H = 200, P = {l:36, r:12, t:12, b:24};
  const n = rows.length, vals = rows.map(r => r[field]);
  const max = fixedMax || Math.max(20, Math.ceil(Math.max(...vals) * 1.15 / 10) * 10);
  const min = fixedMax ? Math.max(0, Math.floor(Math.min(...vals) / 10) * 10 - 10) : 0;
  const pw = W - P.l - P.r, ph = H - P.t - P.b;
  const x = i => P.l + (n === 1 ? pw / 2 : i * pw / (n - 1));
  const y = v => P.t + ph - (v - min) / (max - min) * ph;
  let grid = '';
  for (let t = 0; t <= 4; t++){
    const v = min + (max - min) * t / 4, yy = y(v);
    grid += `<line class="grid" x1="${P.l}" x2="${W - P.r}" y1="${yy}" y2="${yy}"/><text class="axis" x="${P.l - 6}" y="${yy + 4}" text-anchor="end">${Math.round(v)}</text>`;
  }
  const path = vals.map((v, i) => `${i ? 'L' : 'M'}${x(i).toFixed(1)},${y(v).toFixed(1)}`).join(' ');
  const dots = n <= 40 ? vals.map((v, i) => `<circle cx="${x(i)}" cy="${y(v)}" r="4" fill="var(--s1)" stroke="var(--surface)" stroke-width="2"/>`).join('') : '';
  el.innerHTML = `<h3>${esc(title)}</h3>
    <svg viewBox="0 0 ${W} ${H}" role="img" aria-label="${esc(title)}">
      ${grid}
      <text class="axis" x="${P.l}" y="${H - 4}">${esc(t('p.oldest'))}</text>
      <text class="axis" x="${W - P.r}" y="${H - 4}" text-anchor="end">${esc(t('p.latest'))}</text>
      <path d="${path}" fill="none" stroke="var(--s1)" stroke-width="2" stroke-linejoin="round" stroke-linecap="round"/>
      ${dots}
      <line class="xh" y1="${P.t}" y2="${P.t + ph}" stroke="var(--ink-3)" stroke-width="1" stroke-dasharray="3 3" style="display:none"/>
      <circle class="hd" r="6" fill="var(--s1)" stroke="var(--surface)" stroke-width="2" style="display:none"/>
      <rect x="${P.l - 10}" y="0" width="${pw + 20}" height="${H}" fill="transparent" class="hit"/>
    </svg><div class="tip"></div>`;
  const svg = el.querySelector('svg'), tip = el.querySelector('.tip'), xh = el.querySelector('.xh'), hd = el.querySelector('.hd');
  const hit = el.querySelector('.hit');
  hit.addEventListener('mousemove', e => {
    const r = svg.getBoundingClientRect(), sx = (e.clientX - r.left) * W / r.width;
    const i = n === 1 ? 0 : Math.max(0, Math.min(n - 1, Math.round((sx - P.l) / (pw / (n - 1)))));
    const row = rows[i];
    xh.setAttribute('x1', x(i)); xh.setAttribute('x2', x(i)); xh.style.display = '';
    hd.setAttribute('cx', x(i)); hd.setAttribute('cy', y(row[field])); hd.style.display = '';
    tip.innerHTML = `<b>${Math.round(row[field])}${unit}</b><br>${esc(sessionLabel(row))}<br>${new Date(row.t).toLocaleString([], {month:'short', day:'numeric', hour:'numeric', minute:'2-digit'})}`;
    const scale = r.width / W, er = el.getBoundingClientRect();
    tip.style.left = (r.left - er.left + x(i) * scale) + 'px';
    tip.style.top = (r.top - er.top + y(row[field]) * scale - 10) + 'px';
    tip.style.display = 'block';
  });
  hit.addEventListener('mouseleave', () => { tip.style.display = xh.style.display = hd.style.display = 'none'; });
}

function renderProgress(){
  const el = $('#view-progress');
  const S = store.sessions;
  if (!S.length){
    el.innerHTML = `<h2>${esc(t('tab.progress'))}</h2><div class="card empty">${esc(t('p.empty'))}</div>` + backupCardHTML();
    wireBackup();
    return;
  }
  const last10 = S.slice(-10);
  const avg = (a, f) => a.reduce((s, x) => s + x[f], 0) / a.length;
  const best = Math.max(...S.map(s => s.wpm));
  const totalMin = S.reduce((a, s) => a + s.sec, 0) / 60;
  el.innerHTML = `
    <h2>${esc(t('tab.progress'))}</h2>
    <div class="ptiles">
      <div class="tile"><div class="lbl">${esc(t('p.sessions'))}</div><div class="val">${S.length}</div></div>
      <div class="tile"><div class="lbl">${esc(t('p.bestSpeed'))}</div><div class="val">${Math.round(best)}<small>${esc(t('unit.wpm'))}</small></div></div>
      <div class="tile"><div class="lbl">${esc(t('p.avgSpeed'))}</div><div class="val">${Math.round(avg(last10, 'wpm'))}<small>${esc(t('unit.wpm'))}</small></div></div>
      <div class="tile"><div class="lbl">${esc(t('p.avgAcc'))}</div><div class="val">${Math.round(avg(last10, 'acc'))}<small>%</small></div></div>
    </div>
    <div class="charts">
      <div class="card chart" id="chWpm"></div>
      <div class="card chart" id="chAcc"></div>
    </div>
    <div class="card section">
      <h3>${esc(t('p.keyAcc'))}</h3>
      <p class="note">${esc(t('p.keyNote'))}</p>
      <div class="kb" id="heatKb"></div>
      <div class="legend" id="heatLegend"></div>
      <div class="weak" id="weakList"></div>
    </div>
    <div class="card section">
      <details><summary>${esc(t('p.table', {n:S.length}))}</summary>
        <table><thead><tr><th>${esc(t('p.when'))}</th><th>${esc(t('p.activity'))}</th><th>${esc(t('p.speedCol'))}</th><th>${esc(t('p.accCol'))}</th><th>${esc(t('st.time'))}</th></tr></thead>
        <tbody>${S.slice().reverse().map(s => `<tr><td>${new Date(s.t).toLocaleString(langId)}</td><td>${esc(sessionLabel(s))}</td><td>${Math.round(s.wpm)}</td><td>${Math.round(s.acc)}</td><td>${fmtTime(s.sec)}</td></tr>`).join('')}</tbody></table>
      </details>
      <p style="margin:14px 0 0"><button class="btn" id="resetBtn">${esc(t('p.reset'))}</button>
        <span class="chip-label" style="margin-left:8px">${esc(t('p.minutes', {n:Math.round(totalMin)}))}</span></p>
    </div>
    ${backupCardHTML()}`;
  wireBackup();
  const rows = S.slice(-50);
  lineChart($('#chWpm'), rows, {title:t('p.chartSpeed', {n:rows.length}), field:'wpm', unit:' ' + t('unit.wpm')});
  lineChart($('#chAcc'), rows, {title:t('p.chartAcc', {n:rows.length}), field:'acc', unit:'%', fixedMax:100});

  // Heatmap: single-hue blue ramp; dark mode uses its own steps
  const dark = isDarkTheme();
  const RAMP = dark ? ['#184f95','#256abf','#3987e5','#6da7ec','#b7d3f6'] : ['#cde2fb','#86b6ef','#3987e5','#1c5cab','#0d366b'];
  const INK  = dark ? ['#fff','#fff','#fff','#0b0b0b','#0b0b0b'] : ['#0b0b0b','#0b0b0b','#fff','#fff','#fff'];
  const BUCKETS = [[0.02, t('p.b1')], [0.05, t('p.b2')], [0.10, t('p.b3')], [0.20, t('p.b4')], [Infinity, t('p.b5')]];
  const hk = $('#heatKb'); buildKeyboard(hk);
  hk.querySelectorAll('.key[data-key]').forEach(k => {
    const key = statKeyOfCode(k.dataset.key), st = key && P().keyStats[key];
    const n = st ? st.h + st.m : 0;
    if (!st || n < 5){ if (key) k.title = t('p.noData', {k:keyLabel(key)}); return; }
    const rate = st.m / n, b = BUCKETS.findIndex(x => rate < x[0]);
    k.style.background = RAMP[b]; k.style.color = INK[b]; k.style.borderColor = 'transparent';
    k.querySelectorAll('.sh').forEach(s => s.style.color = INK[b]);
    k.title = t('p.keyTip', {k:keyLabel(key), m:st.m, n, r:(rate * 100).toFixed(1)});
  });
  $('#heatLegend').innerHTML = `<span>${esc(t('p.missRate'))}</span>` + BUCKETS.map((b, i) => `<span><i style="background:${RAMP[i]}"></i>${esc(b[1])}</span>`).join('') +
    `<span><i style="background:var(--key);border:1px solid var(--border)"></i>${esc(t('p.noDataLg'))}</span>`;
  const weak = weakKeys(5);
  $('#weakList').innerHTML = weak.length
    ? `<span>${esc(t('p.weakest'))}</span>` + weak.map(r => `<span class="chip">${esc(keyLabel(r.k))} ${(r.rate * 100).toFixed(0)}%</span>`).join('')
    : esc(t('p.noWeak'));
  $('#resetBtn').onclick = () => {
    if (confirm(t('p.resetConfirm'))){
      store = {sessions:[], profiles:{}, layout:store.layout, lang:store.lang, settings:store.settings, custom:store.custom, onboarded:true}; saveStore(); currentLesson = 0; renderLessonList(); renderProgress();
    }
  };
}
