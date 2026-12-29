"use strict";
const R = []; const ok = (n, c, x='') => R.push(`${c ? 'PASS' : 'FAIL'} ${n} ${x}`);
let fake = 1000; performance.now = () => fake;
const press = ch => keySteps(ch).forEach(s => document.dispatchEvent(new KeyboardEvent('keydown', {key:s.ch, code:s.code, bubbles:true, cancelable:true})));
const next = () => press(session.text[session.pos]); const blur = () => window.dispatchEvent(new Event('blur'));
try {
  closeModal(); applyLayout('us'); setView('lessons'); closeModal();
  next(); fake += 2000; next(); const s0 = live().sec; blur(); fake += 10000;
  ok('lesson frozen', live().sec === s0); const p = session.pos; press('x');
  ok('resume key not typed', session.pos === p && session.errors === 0); fake += 1000;
  ok('lesson resumes', Math.abs(live().sec - s0 - 1) < 1e-9);
  setView('sprint'); next(); fake += 30000; blur(); fake += 120000; tick();
  ok('sprint not over while paused', !session.done); press('x'); fake += 30001; tick();
  ok('sprint ends at 60s of play', session.done && Math.round(live().sec) === 60); closeModal();
  setView('race'); blur(); ok('race countdown pauses', !!session.pausedAt); press('x');
  ok('countdown restarts', $('#countdown').textContent === '3');
} catch (e) { R.push('ERROR ' + e.stack); }
document.body.setAttribute('data-results', R.join(' | '));
