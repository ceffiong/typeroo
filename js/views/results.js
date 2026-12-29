"use strict";
/* ---------- Results modal ---------- */
function showResults(r){
  const {wpm, acc, sec, passed, place, newBest} = r;
  const missed = Object.entries(session.miss).sort((a, b) => b[1] - a[1]).slice(0, 6);
  const mode = session.meta.mode;
  let title, msg;
  if (mode === 'race'){
    title = t('r.place' + place);
    msg = t(place === 1 ? 'r.raceWin' : 'r.raceLose');
  } else if (mode === 'sprint'){
    title = t(newBest ? 'r.pb' : 'r.timeUp');
    msg = t('r.sprintMsg', {n:Math.round(session.pos / 5), b:gameStore('sprint').best});
  } else if (mode === 'test'){
    title = t(newBest ? 'r.pb' : 'r.timeUp');
    msg = t('test.msg', {n:Math.round(session.pos / 5), b:testBest(session.meta)});
  } else if (mode === 'perfect'){
    const all = session.pos >= session.text.length;
    title = t(all ? 'r.flawlessRun' : newBest ? 'r.newRecord' : 'r.runOver');
    msg = t('r.perfMsg', {n:session.pos, b:gameStore('perfect').best});
  } else if (mode === 'lesson'){
    title = t(passed ? 'r.lessonDone' : 'r.almost');
    msg = t(acc >= 97 ? 'r.lessonGreat' : passed ? 'r.lessonPass' : 'r.lessonFail');
  } else if (mode === 'custom'){
    const c = customCur, last = c.mode === 'passage' && c.part >= c.parts.length - 1;
    title = c.mode === 'words' ? t('r.drillDone') : last ? t('r.textDone') : t('r.partDone', {n:c.part + 1, m:c.parts.length});
    msg = t(c.mode === 'words' ? 'r.mixMsg' : last ? 'r.textMsg' : 'r.partMsg');
  } else { title = t('r.drillDone'); msg = t('r.drillMsg'); }
  title = esc(title); msg = esc(msg);

  const buttons = [];
  if (mode === 'lesson'){
    buttons.push({label:t('btn.retry'), fn:() => startLesson(currentLesson)});
    if (currentLesson < LESSONS.length - 1) buttons.push({label:t('btn.nextLesson'), primary:passed, fn:() => startLesson(currentLesson + 1)});
    if (!passed || currentLesson === LESSONS.length - 1) buttons[0].primary = true;
  } else if (mode === 'race') buttons.push({label:t('btn.allGames'), fn:() => setView('games')}, {label:t('btn.raceAgain'), primary:true, fn:startRace});
  else if (mode === 'test') buttons.push({label:t('tab.practice'), fn:() => setView('practice')}, {label:t('btn.tryAgain'), primary:true, fn:startTest});
  else if (mode === 'sprint') buttons.push({label:t('btn.allGames'), fn:() => setView('games')}, {label:t('btn.sprintAgain'), primary:true, fn:startSprint});
  else if (mode === 'custom'){
    const c = customCur, more = c.mode === 'passage' && c.part < c.parts.length - 1;
    buttons.push({label:t('btn.myTexts'), fn:() => setView('mytext')});
    if (c.mode === 'words') buttons.push({label:t('btn.anotherMix'), primary:true, fn:() => startCustom()});
    else {
      buttons.push({label:t('btn.retryPart'), primary:!more, fn:() => startCustom(true)});
      if (more) buttons.push({label:t('btn.nextPart'), primary:true, fn:() => { c.part++; startCustom(true); }});
    }
  }
  else if (mode === 'perfect') buttons.push({label:t('btn.allGames'), fn:() => setView('games')}, {label:t('btn.tryAgain'), primary:true, fn:startPerfect});
  else buttons.push({label:t('btn.anotherDrill'), primary:true, fn:startPractice});
  const share = shareInfo(r);
  if (share) buttons.unshift({label:t('share.btn'), keep:true, share:true, fn:() => toggleSharePanel(share)});

  const tiles = mode === 'perfect'
    ? [[t('r.chars'), session.pos, ''], [t('st.speed'), Math.round(wpm), t('unit.wpm')], [t('st.time'), fmtTime(sec), '']]
    : [[t('st.speed'), Math.round(wpm), t('unit.wpm')], [t('st.accuracy'), Math.round(acc), '%'], [t('st.time'), fmtTime(sec), '']];
  openDialog({title, sub:session.meta.label, missed, errors:session.errors, msg, buttons, tiles});
}
function openDialog({title, sub, tiles, missed, errors = 0, msg, buttons, kind = ''}){
  $('#dialog').dataset.kind = kind;   // 'info': closing it leaves the game or session as it was
  $('#dialog').innerHTML = `
    <h2>${title}</h2>
    <div class="sub">${esc(sub)}</div>
    <div class="tiles">${tiles.map(([l, v, u]) => `<div class="tile"><div class="lbl">${esc(l)}</div><div class="val">${esc(v)}${u ? `<small>${esc(u)}</small>` : ''}</div></div>`).join('')}</div>
    ${missed == null ? '' : missed.length ? `<p class="msg"><span class="chip-label">${esc(t('r.missed'))}</span>${missed.map(([k, n]) => `<span class="chip">${esc(keyLabel(k))} ×${n}</span>`).join(' ')}</p>` : errors ? '' : `<p class="msg">${esc(t('r.flawless'))}</p>`}
    <p class="msg">${msg}</p>
    <div class="actions">${buttons.map((b, i) => `<button class="btn${b.primary ? ' primary' : ''}" data-b="${i}"${b.share ? ' data-share aria-expanded="false"' : ''}>${esc(b.label)}</button>`).join('')}</div>`;
  $('#dialog').querySelectorAll('[data-b]').forEach(el => el.onclick = () => { const b = buttons[+el.dataset.b]; if (!b.keep) closeModal(); b.fn(); });
  $('#modal').classList.add('open');
}
function closeModal(){ $('#modal').classList.remove('open'); $('#dialog').classList.remove('wide'); }
/* Esc, or a click outside the dialog: close it. A finished game or session starts again, one in progress
   carries on (for example after opening the hand guide mid-lesson), and a finished placement test goes to the lesson. */
function dismissModal(){
  const info = $('#dialog').dataset.kind === 'info';
  closeModal();
  if (info) return;
  if (view === 'arcade' || view === 'word') return restart();
  if (!session || !session.start || !session.done) return;
  if (session.meta.mode === 'placement') startLesson(currentLesson); else restart();
}
let modalPressed = false;   // only a click that starts and ends outside the dialog closes it (not a text selection drag)
$('#modal').addEventListener('pointerdown', e => { modalPressed = e.target === e.currentTarget; });
$('#modal').addEventListener('click', e => { if (e.target === e.currentTarget && modalPressed) dismissModal(); modalPressed = false; });
