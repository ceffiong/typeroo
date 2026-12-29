"use strict";
/* ---------- Lesson list ---------- */
function renderLessonList(){
  const doneCount = LESSONS.filter((_, i) => P().lessons[i]?.done).length;
  let html = `
    <div class="side-top">
      <div class="side-progress">${esc(t('ls.done', {d:doneCount, n:LESSONS.length}))}
        <div class="bar"><div style="width:${doneCount / LESSONS.length * 100}%"></div></div></div>
      <div class="side-actions">
        <button class="btn sm" data-act="level">${esc(t('ls.chooseLevel'))}</button>
        <button class="btn sm" data-act="test">${esc(t('pl.title'))}</button>
      </div>
    </div>`;
  let group = '';
  LESSONS.forEach((L, i) => {
    if (L.group !== group){ group = L.group; html += `<h3>${esc(groupName(group))}</h3>`; }
    const st = P().lessons[i];
    const info = st?.bestWpm ? `${st.bestWpm} ${t('unit.wpm')}` : st?.placed ? t('ls.testedOut') : '';
    html += `<button class="lesson${i === currentLesson ? ' current' : ''}${st?.done ? ' done' : ''}" data-i="${i}"
      title="${esc(t(st?.done ? (st.placed && !st.bestWpm ? 'ls.tipPlaced' : 'ls.tipPassed') : 'ls.tipOpen'))}">
      <span class="num">${st?.done ? '✓' : i + 1}</span><span class="nm">${esc(L.name)}</span>
      ${info ? `<span class="best">${esc(info)}</span>` : ''}</button>`;
  });
  $('#lessonList').innerHTML = html;
}
$('#lessonList').addEventListener('click', e => {
  const act = e.target.closest('[data-act]');
  if (act){ act.dataset.act === 'test' ? startPlacement() : showLevelPicker(); return; }
  const b = e.target.closest('.lesson'); if (b) startLesson(+b.dataset.i);
});

/* ---------- Level picker & placement test ---------- */
function showLevelPicker(){
  store.onboarded = true; saveStore();
  $('#dialog').innerHTML = `
    <h2>${esc(t('lv.title'))}</h2>
    <div class="sub">${esc(t('lv.sub'))}</div>
    <div class="levels">
      <button class="level" data-lv="0"><b>🌱 ${esc(t('lv.beg'))}</b><span>${esc(t('lv.begD'))}</span></button>
      <button class="level" data-lv="5"><b>🌿 ${esc(t('lv.int'))}</b><span>${esc(t('lv.intD'))}</span></button>
      <button class="level" data-lv="14"><b>🌳 ${esc(t('lv.adv'))}</b><span>${esc(t('lv.advD'))}</span></button>
      <button class="level primary" data-lv="test"><b>🎯 ${esc(t('lv.test'))}</b><span>${esc(t('lv.testD'))}</span></button>
    </div>
    <p class="msg chip-label">${esc(t('lv.note'))}</p>`;
  $('#dialog').querySelectorAll('[data-lv]').forEach(b => b.onclick = () => {
    closeModal();
    if (view !== 'lessons') setView('lessons');
    if (b.dataset.lv === 'test') return startPlacement();
    startLesson(+b.dataset.lv);
    if (b.dataset.lv === '0') showHandGuide();
  });
  $('#modal').classList.add('open');
}

function startPlacement(){
  if (view !== 'lessons'){ setView('lessons'); }
  $('#modeHead').innerHTML = `
    <h2>${esc(t('pl.title'))}</h2>
    <span class="chip-label">${esc(t('pl.note'))}</span>
    <span class="spacer"></span>
    <button class="btn" id="endTest">${esc(t('pl.end'))}</button>`;
  $('#endTest').onclick = () => { if (session && !session.done) finish(); };
  startSession(PLACEMENT_TEXT, {mode:'placement', label:t('pl.title')});
}
function placementLesson(wpm){
  const s = session;
  if (s.keystrokes < 10 || wpm < 8) return 0;
  const inText = new Set([...s.text].map(baseKey));
  for (let i = 0; i < 14; i++){
    const keys = [...LESSONS[i].add].filter(k => inText.has(k));
    if (!keys.length) continue;
    if (keys.some(k => !(s.hits[k] || s.miss[k]))) return i;          // never reached these keys
    const h = keys.reduce((a, k) => a + (s.hits[k] || 0), 0), m = keys.reduce((a, k) => a + (s.miss[k] || 0), 0);
    if (m >= 2 && m / (h + m) > .15) return i;
  }
  const errRate = test => {
    if (![...s.text].some(test)) return 0;                              // the test text has none of these
    let n = 0, e = 0;
    for (let i = 0; i < s.pos; i++) if (test(s.text[i])){ n++; if (s.errAt.has(i)) e++; }
    return n ? e / n : 1;                                                // not reached counts as "needs work"
  };
  if (errRate(c => hasCase(c) && c === c.toUpperCase()) > .2) return 14;
  if (errRate(c => /[0-9]/.test(c)) > .2) return 15;
  if (errRate(c => /[,.;:?!'"()\-،؟।]/.test(c)) > .2) return 16;
  return 17;
}
function showPlacement(wpm, acc){
  const rec = placementLesson(wpm);
  for (let i = 0; i < rec; i++){
    const st = P().lessons[i];
    if (!st?.done) P().lessons[i] = {bestWpm:0, bestAcc:0, ...(st || {}), done:true, placed:true};
  }
  P().placement = {t:Date.now(), lesson:rec, wpm:Math.round(wpm), acc:Math.round(acc)};
  currentLesson = rec; P().lastLesson = rec; saveStore(); renderLessonList();
  const missed = Object.entries(session.miss).sort((a, b) => b[1] - a[1]).slice(0, 6);
  openDialog({
    title:esc(t('pl.result')),
    sub:t('pl.rec', {name:t('ls.title', {n:rec + 1, name:LESSONS[rec].name})}),
    tiles:[[t('st.speed'), Math.round(wpm), t('unit.wpm')], [t('st.accuracy'), Math.round(acc), '%'], [t('pl.startAt'), t('ls.lesson', {n:rec + 1}), '']],
    missed,
    msg: esc(rec === 0 ? t('pl.msg0') : t('pl.msgN', {n:rec})),
    buttons:[{label:t('btn.close'), fn:() => {}}, {label:t('pl.start', {n:rec + 1}), primary:true, fn:() => { startLesson(rec); if (rec === 0) showHandGuide(); }}],
  });
}
