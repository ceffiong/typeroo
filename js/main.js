"use strict";
/* ---------- Navigation ---------- */
const TYPING_VIEWS = ['lessons', 'practice', 'race', 'sprint', 'perfect', 'custom'];
function setView(v){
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
  else if (v === 'perfect') startPerfect();
  else if (v === 'arcade') startArcade(arcType);
  else if (v === 'word') startWordGame(wgType);
  else if (v === 'custom') startCustom();
  else if (v === 'mytext'){ session = null; renderMyText(); }
  else if (v === 'games'){ session = null; renderGames(); }
  else { session = null; renderProgress(); }
}
$('#tabs').addEventListener('click', e => { const b = e.target.closest('button'); if (b) setView(b.dataset.view); });

renderLessonList();
renderHandsBtn();
setView('lessons');
if (!store.onboarded && !store.sessions.length) showLevelPicker();
if (!store.layout){                    // first run with layouts: auto-detect once
  detectLayout().then(id => {
    if (id && id !== layoutId){ applyLayout(id); toast(t('set.autoDetected', {kb:layoutName(id)}), 6000); }
    else { store.layout = layoutId; saveStore(); }
  });
}
