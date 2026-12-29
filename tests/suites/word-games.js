"use strict";
const R = []; const ok = (n, c, x='') => R.push(`${c ? 'PASS' : 'FAIL'} ${n} ${x}`);
window.__errs = []; window.addEventListener('error', e => __errs.push(e.message));
let fake = 1000; performance.now = () => fake;
const key = (code, k) => document.dispatchEvent(new KeyboardEvent('keydown', {code, key:k, bubbles:true, cancelable:true}));
const typeCh = ch => keySteps(ch).forEach(s => key(s.code, s.ch));
// Timers: run the app's setInterval/setTimeout manually so the fake clock drives them
const timers = new Map(); let tid = 0;
window.setInterval = (fn, ms) => { timers.set(++tid, {fn, ms, every:true, at:fake + ms}); return tid; };
window.setTimeout = (fn, ms = 0) => { timers.set(++tid, {fn, ms, every:false, at:fake + ms}); return tid; };
window.clearInterval = window.clearTimeout = id => timers.delete(id);
const advance = ms => { const end = fake + ms; for (;;){ let nid = null, nt = Infinity; for (const [id, t] of timers) if (t.at < nt){ nt = t.at; nid = id; } if (nid === null || nt > end) break; fake = nt; const t = timers.get(nid); if (t.every) t.at += t.ms; else timers.delete(nid); t.fn(); } fake = end; };
const shown = () => $('#wgOverlay').style.display === 'grid';
try {
  closeModal(); applyLayout('us'); closeModal();
  // ---- Unscramble
  setView('games'); openGame('unscramble'); key('Space', ' ');
  ok('unscramble running', wg.state === 'play');
  advance(5000); const t0 = wg.timeLeft;
  ok('clock counts down', Math.abs(t0 - 85) < 0.2, t0.toFixed(2));
  window.dispatchEvent(new Event('blur'));
  ok('paused on blur', wg.state === 'paused' && shown(), $('#wgOverlay').textContent);
  advance(30000);
  ok('clock frozen while paused', wg.timeLeft === t0, wg.timeLeft.toFixed(2));
  ok('hint not triggered by pause', !wg.current.hinted);
  typeCh('a'); ok('letters ignored while paused', wg.input === '' && wg.state === 'paused');
  key('Space', ' ');
  ok('Space resumes', wg.state === 'play' && !shown());
  advance(4000);
  ok('clock continues from where it stopped', Math.abs(wg.timeLeft - (t0 - 4)) < 0.2, wg.timeLeft.toFixed(2));
  ok('hint after 10s of real play only', !wg.current.hinted); advance(1500);
  ok('hint arrives at 10s of play', wg.current.hinted);
  for (const ch of wg.current.word) typeCh(ch); key('Enter', 'Enter');
  ok('solving still works', wg.solved === 1);
  window.dispatchEvent(new Event('blur')); key('Escape', 'Escape');
  ok('Esc while paused restarts', wg.state === 'ready' && wg.solved === 0);
  key('Space', ' '); advance(91000);
  ok('time-up game over still fires', wg.state === 'over' && $('#modal').classList.contains('open'));
  closeModal();
  // ---- Flash Recall
  setView('games'); openGame('recall'); key('Space', ' ');
  ok('recall showing word', wg.state === 'show');
  const word = wg.current.text; advance(300);
  document.dispatchEvent(new Event('visibilitychange'));     // not hidden in this test, so nothing should happen
  ok('visible visibilitychange ignored', wg.state === 'show');
  window.dispatchEvent(new Event('blur'));
  ok('recall paused while showing', wg.state === 'paused' && shown());
  ok('word hidden while paused', !$('#wgPrompt').textContent.includes(word) && $('#wgBar').style.visibility === 'hidden');
  advance(60000);
  ok('still paused, no timer fired', wg.state === 'paused');
  $('#wgOverlay').click();
  ok('click resumes, same word shown again', wg.state === 'show' && wg.current.text === word && $('#wgPrompt').textContent === word && wg.round === 1);
  advance(900 + word.length * 120 + 10);
  ok('then hides for typing', wg.state === 'play');
  window.dispatchEvent(new Event('blur'));
  ok('no pause while typing the answer (untimed)', wg.state === 'play' && !shown());
  for (const ch of word) typeCh(ch); key('Enter', 'Enter');
  ok('correct answer scores', wg.correct === 1);
  window.dispatchEvent(new Event('blur'));
  ok('no pause during feedback', wg.state === 'wait');
  advance(1000); ok('next round arrives', wg.round === 2 && wg.state === 'show');
  setView('games'); window.dispatchEvent(new Event('blur'));
  ok('no pause outside the game view', wg.state !== 'paused');
  // ---- Meteor: stray keys mean not flawless
  setView('games'); openGame('meteor'); key('Space', ' ');
  arc.items = []; typeCh('q'); typeCh('z');
  arcadeOver();
  const d = $('#dialog').innerText;
  ok('meteor with stray errors not flawless', arc.errors === 2 && !d.includes('Flawless'), d.replace(/\s+/g,' ').slice(0, 120));
  closeModal();
  openGame('meteor'); key('Space', ' '); arcadeOver();
  ok('meteor with no errors still flawless', $('#dialog').innerText.includes('Flawless'));
  closeModal();
  // ---- typing pause still fine
  setView('lessons'); closeModal(); typeCh(session.text[0]); window.dispatchEvent(new Event('blur'));
  ok('lesson pause unaffected', !!session.pausedAt && $('#pauseOverlay').style.display === 'grid');
  ok('no exceptions', __errs.length === 0, __errs.join('; '));
} catch (e) { R.push('ERROR ' + e.stack); }
document.body.setAttribute('data-results', R.join(' | '));
