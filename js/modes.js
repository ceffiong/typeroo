"use strict";
/* ---------- Modes ---------- */
function startLesson(i, keepText){
  currentLesson = i; P().lastLesson = i; saveStore();
  const L = LESSONS[i];
  const newKeys = L.add ? [...L.add] : [];
  $('#modeHead').innerHTML = `
    <h2>${esc(t('ls.title', {n:i + 1, name:L.name}))}</h2>
    ${P().lessons[i]?.done ? `<span class="chip passed">✓ ${esc(t('ls.passed'))}</span>` : ''}
    ${newKeys.length ? `<span class="chip-label">${esc(t('ls.newKeys'))}</span><div class="chips">${newKeys.map(k => `<span class="chip">${esc(k.toUpperCase())}</span>`).join('')}</div>` : ''}
    <span class="spacer"></span>
    <button class="btn" id="newText">${esc(t('btn.newText'))}</button>`;
  $('#newText').onclick = () => startLesson(i);
  const text = keepText && session && session.meta.mode === 'lesson' && session.meta.lesson === i ? session.text : lessonText(i);
  startSession(text, {mode:'lesson', lesson:i, label:t('ls.title', {n:i + 1, name:L.name})});
  renderLessonList();
}

function startPractice(){
  const {focus, text} = genPractice();
  $('#modeHead').innerHTML = `
    <h2>${esc(t('tab.practice'))}</h2>
    ${focus.length
      ? `<span class="chip-label">${esc(t('pr.drilling'))}</span><div class="chips">${focus.map(k => `<span class="chip">${esc(keyLabel(k))}</span>`).join('')}</div>`
      : `<span class="chip-label">${esc(t('pr.mixed'))}</span>`}
    <span class="spacer"></span>
    <button class="btn" id="newText">${esc(t('btn.newDrill'))}</button>`;
  $('#newText').onclick = startPractice;
  startSession(text, {mode:'practice', label:t('tab.practice')});
}

function recentWpm(){
  const s = store.sessions.slice(-8);
  return s.length ? s.reduce((a, x) => a + x.wpm, 0) / s.length : 0;
}
function startRace(){
  const base = Math.max(15, recentWpm() || 25);
  bots = [
    {name:'Pebble', wpm:Math.round(base * 0.75), color:'var(--s2)'},
    {name:'Comet',  wpm:Math.round(base * 1.0),  color:'var(--s3)'},
    {name:'Blaze',  wpm:Math.round(base * 1.25), color:'var(--s4)'},
  ];
  $('#modeHead').innerHTML = `
    <button class="btn" data-back>${esc(t('btn.allGamesBack'))}</button>
    <h2>${esc(t('race.title'))}</h2>
    <span class="chip-label">${esc(t('race.note', {n:Math.round(base)}))}</span>
    <span class="spacer"></span>
    <button class="btn" id="newText">${esc(t('btn.newRace'))}</button>`;
  $('#newText').onclick = startRace;
  const carSvg = c => `<svg class="car" viewBox="0 0 48 24" style="color:${c}"><path d="M3 17 L8 9 Q10 6 14 6 L28 6 Q32 6 35 9 L40 12 L44 13 Q46 14 46 16 L46 18 L3 18 Z" fill="currentColor"/><path d="M14 8.5 L27 8.5 L31.5 12 L11.5 12 Z" fill="var(--surface)" opacity=".75"/><circle cx="13" cy="19" r="4" fill="var(--ink)" stroke="var(--surface)" stroke-width="2"/><circle cx="36" cy="19" r="4" fill="var(--ink)" stroke="var(--surface)" stroke-width="2"/></svg>`;
  const lanes = [{name:t('race.you'), color:'var(--s1)', you:true}, ...bots];
  $('#race').innerHTML = lanes.map((l, i) => `
    <div class="lane"><span class="who">${esc(l.name)}</span>
      <div class="road">${carSvg(l.color)}</div>
      <span class="spd" id="spd${i}">${l.you ? '' : l.wpm + ' ' + esc(t('unit.wpm'))}</span></div>`).join('');
  startSession(genSentences(2), {mode:'race', label:t('race.title')});
  session.locked = true;
  drawRace(0);
  raceCountdown();
}
function raceCountdown(){
  session.locked = true;
  const cd = $('#countdown'); cd.style.display = 'grid';
  let n = 3; cd.textContent = n;
  const tick = () => {
    n--;
    if (n > 0){ cd.textContent = n; cdTimer = setTimeout(tick, 700); }
    else if (n === 0){
      cd.textContent = t('race.go'); session.locked = false; session.start = performance.now();
      ticker = setInterval(updateStats, 250); highlightNext(); raceLoop(); cdTimer = setTimeout(tick, 450);
    }
    else cd.style.display = 'none';
  };
  cdTimer = setTimeout(tick, 700);
  highlightNext();
}
function drawRace(atSec){
  if (!session || session.meta.mode !== 'race') return;
  const cars = $('#race').querySelectorAll('.car');
  const len = session.text.length;
  const sec = atSec ?? (session.start ? ((session.pausedAt || performance.now()) - session.start) / 1000 : 0);
  const place = (el, f) => { el.style.left = `calc(${f * 100}% - ${f * 48}px)`; };
  place(cars[0], session.pos / len);
  $('#spd0').textContent = Math.round(live().wpm) + ' ' + t('unit.wpm');
  bots.forEach((b, i) => place(cars[i + 1], Math.min(1, (b.wpm * 5 / 60) * sec / len)));
}
function raceLoop(){
  if (!session || session.done || session.meta.mode !== 'race') return;
  drawRace(); raceRAF = requestAnimationFrame(raceLoop);
}
$('#modeHead').addEventListener('click', e => {
  if (e.target.closest('[data-back]')) setView('games');
  if (e.target.closest('[data-back-mytext]')) setView('mytext');
});

/* ---------- 60-second sprint ---------- */
function startSprint(){
  const best = gameStore('sprint').best;
  $('#modeHead').innerHTML = `
    <button class="btn" data-back>${esc(t('btn.allGamesBack'))}</button>
    <h2>${esc(t('sprint.title'))}</h2>
    <span class="chip-label">${esc(t('sprint.note') + (best ? t('sprint.best', {n:best}) : ''))}</span>
    <span class="spacer"></span>
    <button class="btn" id="newText">${esc(t('btn.newText'))}</button>`;
  $('#newText').onclick = startSprint;
  startSession(Array.from({length:150}, () => pick(WORDS)).join(' '), {mode:'sprint', label:t('sprint.title'), limit:60});
}

/* ---------- Typing test: 1, 3 or 5 minutes, optionally with punctuation and numbers ---------- */
const TEST_MINUTES = [1, 3, 5];
const testSettings = () => ({min:1, extras:false, ...(store.settings?.test || {})});
const testKey = ({min, extras}) => min + (extras ? 'p' : '');
const testBest = s => (store.tests || {})[testKey(s)]?.best || 0;
function setTestSettings(change){
  store.settings = {...(store.settings || {}), test:{...testSettings(), ...change}}; saveStore();
  if (view === 'test') startTest(); else setView('test');
}
function startTest(){
  const s = testSettings(), best = testBest(s);
  $('#modeHead').innerHTML = `
    <h2>${esc(t('test.title'))}</h2>
    <div class="seg" role="group" aria-label="${esc(t('st.time'))}">${TEST_MINUTES.map(m =>
      `<button class="btn sm${m === s.min ? ' primary' : ''}" data-min="${m}" aria-pressed="${m === s.min}">${esc(t('test.min', {n:m}))}</button>`).join('')}</div>
    <label class="chk"><input type="checkbox" id="testExtras"${s.extras ? ' checked' : ''}> ${esc(t('test.extras'))}</label>
    ${best ? `<span class="chip-label">${esc(t('test.best', {n:best}))}</span>` : ''}
    <span class="spacer"></span>
    <button class="btn" id="newText">${esc(t('btn.newText'))}</button>`;
  $('#modeHead').querySelectorAll('[data-min]').forEach(b => b.onclick = () => setTestSettings({min:+b.dataset.min}));
  $('#testExtras').onchange = e => { e.target.blur(); setTestSettings({extras:e.target.checked}); };
  $('#newText').onclick = startTest;
  startSession(genTest(s.min, s.extras), {mode:'test', min:s.min, extras:s.extras,
    label:t(s.extras ? 'test.labelX' : 'test.label', {n:s.min}), limit:s.min * 60});
}

/* ---------- Perfect run ---------- */
function startPerfect(){
  const best = gameStore('perfect').best;
  $('#modeHead').innerHTML = `
    <button class="btn" data-back>${esc(t('btn.allGamesBack'))}</button>
    <h2>${esc(t('perfect.title'))}</h2>
    <span class="chip-label">${esc(t('perfect.note') + (best ? t('perfect.best', {n:best}) : ''))}</span>
    <span class="spacer"></span>
    <button class="btn" id="newText">${esc(t('btn.newText'))}</button>`;
  $('#newText').onclick = startPerfect;
  const shuffled = [...SENTENCES].sort(() => Math.random() - .5);
  startSession(shuffled.join(' '), {mode:'perfect', label:t('perfect.title'), suddenDeath:true});
}
