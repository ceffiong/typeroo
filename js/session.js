"use strict";
/* ---------- Typing session ---------- */
let view = 'lessons', session = null, spans = [], ticker = null, raceRAF = null, bots = [], cdTimer = null;
let currentLesson = Math.min(P().lastLesson || 0, LESSONS.length - 1);

function stopTimers(){
  clearInterval(ticker); cancelAnimationFrame(raceRAF); clearTimeout(cdTimer);
  $('#countdown').style.display = 'none'; $('#pauseOverlay').style.display = 'none';
}

/* ---------- Pause when the window loses focus ----------
   The clock stops while paused; on resume, the paused time is taken off by moving session.start forward. */
function pauseTyping(){
  if (!TYPING_VIEWS.includes(view) || !session || session.done || session.pausedAt) return;
  const inCountdown = session.meta.mode === 'race' && !session.start;
  if (!session.start && !inCountdown) return;          // nothing typed yet: no clock to stop
  session.pausedAt = performance.now();
  stopTimers();
  $('#pauseOverlay').innerHTML = `<b>${esc(t('o.paused'))}</b><span>${esc(t('o.anyKey'))}</span>`;
  $('#pauseOverlay').style.display = 'grid';
}
function resumeTyping(){
  if (!session?.pausedAt) return;
  $('#pauseOverlay').style.display = 'none';
  if (session.start) session.start += performance.now() - session.pausedAt;
  session.pausedAt = 0;
  if (!session.start) return raceCountdown();          // left during the race countdown: count down again
  ticker = setInterval(tick, 250);
  if (session.meta.mode === 'race') raceLoop();
  updateStats(); highlightNext();
}
window.addEventListener('blur', pauseTyping);
document.addEventListener('visibilitychange', () => { if (document.hidden) pauseTyping(); });
$('#pauseOverlay').addEventListener('click', resumeTyping);

function startSession(text, meta){
  stopTimers();
  pendingDead = null;
  session = {text, meta, pos:0, keystrokes:0, errors:0, start:0, end:0, errAt:new Set(), hits:{}, miss:{}, done:false, locked:false};
  const box = $('#text'); box.innerHTML = ''; box.scrollTop = 0;
  spans = [...text].map(ch => { const s = document.createElement('span'); s.className = 'ch'; s.textContent = ch; box.appendChild(s); return s; });
  spans[0].classList.add('cur');
  updateStats(); highlightNext();
}

function live(){
  if (!session) return {sec:0, wpm:0, acc:100};
  const now = session.end || session.pausedAt || performance.now();
  let sec = session.start ? (now - session.start) / 1000 : 0;
  if (session.meta.limit) sec = Math.min(sec, session.meta.limit);
  const wpm = sec >= 1 ? (session.pos / 5) / (sec / 60) : 0;
  const acc = session.keystrokes ? (session.keystrokes - session.errors) / session.keystrokes * 100 : 100;
  return {sec, wpm, acc};
}
function updateStats(){
  const {sec, wpm, acc} = live();
  const limit = session?.meta.limit;
  $('#sWpm').innerHTML = `${Math.round(wpm)} <small>${esc(t('unit.wpm'))}</small>`;
  $('#sAcc').textContent = `${Math.round(acc)}%`;
  $('#sErr').textContent = session ? session.errors : 0;
  $('#sTime').textContent = limit ? fmtTime(Math.ceil(limit - sec)) : fmtTime(sec);
  $('#pbar').style.width = !session ? '0' : limit ? (sec / limit * 100) + '%' : (session.pos / session.text.length * 100) + '%';
}
function tick(){
  updateStats();
  if (session && !session.done && session.meta.limit && live().sec >= session.meta.limit) finish();
}
function scrollText(){
  const box = $('#text'), cur = spans[session.pos]; if (!cur) return;
  const lh = parseFloat(getComputedStyle(box).lineHeight);
  const top = cur.offsetTop - 12;
  if (top - box.scrollTop > lh * 1.5) box.scrollTop = top - lh;
}

function onKeyDown(e){
  if (e.target && e.target.closest && e.target.closest('input, textarea, select')) return;
  if ($('#modal').classList.contains('open')){
    if (e.key === 'Enter'){ e.preventDefault(); $('#dialog .primary')?.click(); }
    else if (e.key === 'Escape'){ e.preventDefault(); dismissModal(); }
    return;
  }
  if (view === 'arcade') return arcadeKey(e);
  if (view === 'word') return wordGameKey(e);
  if (!TYPING_VIEWS.includes(view) || !session) return;
  if (e.ctrlKey || e.metaKey || e.altKey) return;
  if (e.key === 'Escape'){ e.preventDefault(); restart(); return; }
  if (session.pausedAt){ e.preventDefault(); resumeTyping(); return; }   // the resume key isn't typed
  const typed = typedChar(e);
  if (typed == null) return;
  e.preventDefault();
  if (session.done || session.locked) return;
  if (!session.start){ session.start = performance.now(); ticker = setInterval(tick, 250); }
  const composed = composeInput(typed);
  if (composed == null){ flashKey(e.code, false); highlightNext(); return; }   // accent key: wait for the letter
  const expected = session.text[session.pos];
  const k = baseKey(expected);
  session.keystrokes++;
  if (composed === expected){
    session.hits[k] = (session.hits[k] || 0) + 1;
    const s = spans[session.pos];
    s.classList.remove('cur', 'miss', 'shake');
    s.classList.add(session.errAt.has(session.pos) ? 'fixed' : 'ok');
    session.pos++;
    flashKey(keyCode(expected), false);
    if (session.pos >= session.text.length){ finish(); return; }
    spans[session.pos].classList.add('cur');
    scrollText();
  } else {
    session.errors++;
    session.miss[k] = (session.miss[k] || 0) + 1;
    session.errAt.add(session.pos);
    const s = spans[session.pos];
    s.classList.add('miss'); s.classList.remove('shake'); void s.offsetWidth; s.classList.add('shake');
    flashKey(e.code, true);
    if (session.meta.suddenDeath){ finish(); return; }
  }
  updateStats(); highlightNext();
  if (session.meta.mode === 'race') drawRace();
}
document.addEventListener('keydown', onKeyDown);
document.addEventListener('click', e => { const b = e.target.closest('button'); if (b) b.blur(); });

function finish(){
  session.done = true;
  session.end = session.meta.limit ? Math.min(performance.now(), session.start + session.meta.limit * 1000) : performance.now();
  stopTimers();
  const {sec, wpm, acc} = live();
  updateStats(); highlightNext();

  for (const k of new Set([...Object.keys(session.hits), ...Object.keys(session.miss)])){
    const st = P().keyStats[k] || (P().keyStats[k] = {h:0, m:0});
    st.h += session.hits[k] || 0; st.m += session.miss[k] || 0;
  }
  const m = session.meta;
  store.sessions.push({t:Date.now(), mode:m.mode, label:m.label, wpm:+wpm.toFixed(1), acc:+acc.toFixed(1), sec:Math.round(sec),
    ...(m.mode === 'lesson' ? {lesson:m.lesson, layout:layoutId} : {}), ...(m.name ? {name:m.name} : {}),
    ...(m.mode === 'test' ? {min:m.min, extras:m.extras} : {})});
  if (store.sessions.length > 500) store.sessions.splice(0, store.sessions.length - 500);
  logPractice(sec);
  if (session.meta.mode === 'placement'){
    if (session.keystrokes < 10) store.sessions.pop();
    saveStore(); showPlacement(wpm, acc); return;
  }

  let place = null, passed = null, newBest = false;
  if (session.meta.mode === 'lesson'){
    const L = P().lessons[session.meta.lesson] || (P().lessons[session.meta.lesson] = {bestWpm:0, bestAcc:0, done:false});
    L.bestWpm = Math.max(L.bestWpm, Math.round(wpm)); L.bestAcc = Math.max(L.bestAcc, Math.round(acc));
    passed = acc >= 90; if (passed) L.done = true;
    renderLessonList();
  }
  if (session.meta.mode === 'race'){
    drawRace(sec);
    const len = session.text.length;
    place = 1 + bots.filter(b => len / (b.wpm * 5 / 60) < sec).length;
    const g = gameStore('race'); g.played++; if (place === 1) g.wins = (g.wins || 0) + 1;
  }
  if (session.meta.mode === 'sprint'){
    const g = gameStore('sprint'); g.played++;
    if (Math.round(wpm) > g.best){ g.best = Math.round(wpm); newBest = true; }
  }
  if (session.meta.mode === 'test'){
    const tests = store.tests || (store.tests = {}), k = testKey(session.meta);
    const g = tests[k] || (tests[k] = {best:0, played:0}); g.played++;
    if (Math.round(wpm) > g.best){ g.best = Math.round(wpm); newBest = true; }
  }
  if (session.meta.mode === 'perfect'){
    const g = gameStore('perfect'); g.played++;
    if (session.pos > g.best){ g.best = session.pos; newBest = true; }
  }
  saveStore();
  showResults({wpm, acc, sec, passed, place, newBest});
}

function restart(){
  if (view === 'lessons') session?.meta.mode === 'placement' ? startPlacement() : startLesson(currentLesson, true);
  else if (view === 'practice') startPractice();
  else if (view === 'race') startRace();
  else if (view === 'sprint') startSprint();
  else if (view === 'test') startTest();
  else if (view === 'perfect') startPerfect();
  else if (view === 'word') startWordGame(wgType);
  else if (view === 'custom') startCustom(true);
  else if (view === 'arcade') startArcade(arcType);
}
