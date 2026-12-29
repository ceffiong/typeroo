"use strict";
/* ---------- Navigation ---------- */
const TYPING_VIEWS = ['lessons', 'practice', 'test', 'race', 'sprint', 'perfect', 'custom'];
function setView(v){
  if (v !== view) window.scrollTo(0, 0);   // a different screen starts at the top
  view = v;
  const tab = ['race', 'sprint', 'perfect', 'arcade', 'word'].includes(v) ? 'games' : v === 'custom' ? 'mytext' : v;
  document.querySelectorAll('#tabs button').forEach(b => b.classList.toggle('active', b.dataset.view === tab));
  $('#view-type').hidden = !TYPING_VIEWS.includes(v);
  $('#view-progress').hidden = v !== 'progress';
  $('#view-games').hidden = v !== 'games';
  $('#view-arcade').hidden = v !== 'arcade';
  $('#view-word').hidden = v !== 'word';
  $('#view-mytext').hidden = v !== 'mytext';
  $('#view-type').classList.toggle('no-side', v !== 'lessons');
  $('#race').hidden = v !== 'race';
  stopTimers(); stopArcade(); wgClear();
  if (v === 'lessons') startLesson(currentLesson);
  else if (v === 'practice') startPractice();
  else if (v === 'race') startRace();
  else if (v === 'sprint') startSprint();
  else if (v === 'test') startTest();
  else if (v === 'perfect') startPerfect();
  else if (v === 'arcade') startArcade(arcType);
  else if (v === 'word') startWordGame(wgType);
  else if (v === 'custom') startCustom();
  else if (v === 'mytext'){ session = null; renderMyText(); }
  else if (v === 'games'){ session = null; renderGames(); }
  else { session = null; renderProgress(); }
}
$('#tabs').addEventListener('click', e => { const b = e.target.closest('button'); if (b) setView(b.dataset.view); });

/* A landing page can ask for a keyboard and a first screen: <html data-layout="fr" data-start="sprint"> */
const PAGE = document.documentElement.dataset;
const pageLayout = LAYOUTS[PAGE.layout] ? PAGE.layout : null;
if (pageLayout && pageLayout !== layoutId){
  const had = store.layout;
  applyLayout(pageLayout);
  if (had) toast(t('set.kbSet', {kb:layoutName(pageLayout)}), 6000);
}
/* A page in another language (/es/, /fr/, ...) shows the app in that language */
if (LANGS[PAGE.lang] && PAGE.lang !== langId) applyLanguage(PAGE.lang);
renderLessonList();
renderHandsBtn();
const START_GAMES = ['meteor', 'balloons', 'race', 'sprint', 'hurdles', 'unscramble', 'recall', 'perfect'];
if (START_GAMES.includes(PAGE.start)) openGame(PAGE.start);
else {
  if (PAGE.start === 'test' && TEST_MINUTES.includes(+PAGE.minutes)) store.settings = {...(store.settings || {}), test:{...testSettings(), min:+PAGE.minutes}};
  setView(['practice', 'test', 'mytext', 'games', 'progress'].includes(PAGE.start) ? PAGE.start : 'lessons');
}
if (!store.onboarded && !store.sessions.length && view === 'lessons') showLevelPicker();
if (!store.layout && !pageLayout){     // first run with layouts: auto-detect once
  detectLayout().then(id => {
    if (id && id !== layoutId){ applyLayout(id); toast(t('set.autoDetected', {kb:layoutName(id)}), 6000); }
    else { store.layout = layoutId; saveStore(); }
  });
}
