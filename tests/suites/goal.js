const R = []; const ok = (n, c, x='') => R.push(`${c ? 'PASS' : 'FAIL'} ${n} ${x}`);
window.__errs = []; window.addEventListener('error', e => __errs.push(e.message + ' @ ' + (e.error && e.error.stack || '').split('\n').slice(1,3).join(' < ')));
const wait = ms => new Promise(r => setTimeout(r, ms));
const key = (k, code, shift) => document.dispatchEvent(new KeyboardEvent('keydown', {key:k, code, shiftKey:!!shift, bubbles:true, cancelable:true}));
function typeChars(n){ for (let i = 0; i < n && session && !session.done; i++){ for (const s of keySteps(session.text[session.pos])) key(s.ch, s.code, s.shift); } }
const ago = n => { const d = new Date(); d.setDate(d.getDate() - n); d.setHours(12); return d; };
(async () => { await wait(150);
try {
  closeModal();
  ok('button shows streak 0', $('#goalBtn').textContent.trim() === '🔥 0' && $('#goalBtn').title.includes('0 of 10 min'), $('#goalBtn').title);
  // seeding from history: met 1 and 2 days ago, 4 days ago, not 3
  store.sessions = [ago(4), ago(2), ago(1)].map(d => ({t:+d, mode:'practice', label:'x', wpm:40, acc:95, sec:700}));
  store.sessions.push({t:+ago(3), mode:'practice', label:'x', wpm:40, acc:95, sec:100});
  delete store.days; delete store.bestStreak;
  ok('streak from history (today open)', currentStreak() === 2, currentStreak());
  ok('best from history', store.bestStreak === 2);
  logPractice(300); ok('not yet met', !store.days[dayKey()].ok && currentStreak() === 2);
  logPractice(310);
  ok('met today', store.days[dayKey()].ok && currentStreak() === 3 && store.bestStreak === 3);
  ok('toast says streak', $('#toast').textContent === 'Daily goal reached! 🔥 Streak: 3', $('#toast').textContent);
  renderGoalBtn(); ok('button 3', $('#goalBtn').textContent.trim() === '🔥 3');
  // a gap breaks it
  delete store.days[dayKey(ago(1))]; ok('gap breaks streak', currentStreak() === 1, currentStreak());
  store.days[dayKey(ago(1))] = {s:700, ok:true};

  // time from a finished test
  const before = todaySec();
  setTestSettings({min:1, extras:false}); typeChars(40); session.start = performance.now() - 61000; tick();
  ok('test adds 60s', todaySec() - before === 60, todaySec() - before);
  closeModal();
  // arcade
  const b2 = todaySec();
  startArcade('meteor'); arc.playTime = 95; arcadeOver();
  ok('arcade adds play time', todaySec() - b2 === 95, todaySec() - b2); closeModal();
  // word game
  const b3 = todaySec();
  setView('games'); startWordGame('unscramble'); wgBegin(); wg.began -= 40000; wg.submits = 3; wgOver();
  ok('word game adds play time', Math.abs(todaySec() - b3 - 40) <= 1, todaySec() - b3); closeModal();
  const b4 = todaySec(); startWordGame('recall'); wgBegin(); wgOver();
  ok('word game with no answers adds nothing', todaySec() === b4); closeModal();

  // the window
  setView('test');
  typeChars(5); const pos = session.pos;
  $('#goalBtn').click();
  ok('window opens', $('#modal').classList.contains('open') && $('#dialog').dataset.kind === 'info' && $('#dialog h2').textContent === 'Daily goal');
  ok('session paused', !!session.pausedAt);
  ok('14 days, today and 3 ok', document.querySelectorAll('.gday').length === 14 && document.querySelectorAll('.gday.ok').length === 4 && document.querySelector('.gday:last-child').classList.contains('today'), document.querySelectorAll('.gday.ok').length);
  ok('5 goal choices, 10 selected', [...document.querySelectorAll('[data-goal]')].map(b => b.dataset.goal + (b.classList.contains('primary') ? '*' : '')).join() === '5,10*,15,20,30');
  ok('tiles', [...document.querySelectorAll('#dialog .tile .val')].map(e => e.textContent).join('|').includes('|3|3'), [...document.querySelectorAll('#dialog .tile .val')].map(e => e.textContent).join('|'));
  key('Escape', 'Escape');
  ok('Esc closes, session kept', !$('#modal').classList.contains('open') && session.pos === pos && !session.done, session.pos + ' ' + pos);
  // goal change
  store.days[dayKey()] = {s:400}; $('#goalBtn').click();
  document.querySelector('[data-goal="5"]').click();
  ok('lower goal meets today', store.settings.goal === 5 && store.days[dayKey()].ok && document.querySelector('[data-goal="5"]').classList.contains('primary'));
  document.querySelector('[data-goal="30"]').click();
  ok('raising goal keeps the day', store.days[dayKey()].ok && goalMin() === 30);
  document.querySelector('#dialog .actions .primary').click();
  ok('Done closes', !$('#modal').classList.contains('open'));
  // arcade in progress: Esc in window doesn't restart
  startArcade('meteor'); arc.state = 'play'; arc.score = 77; $('#goalBtn').click();
  ok('arcade paused', arc.state === 'paused', arc.state);
  key('Escape', 'Escape'); ok('arcade not restarted', arc.score === 77 && !$('#modal').classList.contains('open'));
  setView('test');
  // backups
  const c = cleanStore({sessions:[], days:{'2026-12-01':{s:900, ok:true}, 'bad':{s:1}, '2026-12-02':{s:'x'}, '2026-12-03':{s:99999, ok:'yes'}}, bestStreak:7, settings:{goal:15}});
  ok('backup keeps days/goal/best', JSON.stringify(c.days) === '{"2026-12-01":{"s":900,"ok":true},"2026-12-03":{"s":86400}}' && c.bestStreak === 7 && c.settings.goal === 15, JSON.stringify(c.days));
  ok('backup drops bad goal', !cleanStore({sessions:[], settings:{goal:7}}).settings);
  // language
  applyLanguage('de'); ok('German tooltip', $('#goalBtn').title.startsWith('Tagesziel'), $('#goalBtn').title);
  $('#goalBtn').click(); ok('German window', $('#dialog h2').textContent === 'Tagesziel'); closeModal();
  applyLanguage('ar'); $('#goalBtn').click(); ok('Arabic window rtl', $('#dialog').dir === 'rtl' && $('#dialog h2').textContent === 'الهدف اليومي', $('#dialog').dir); closeModal();
  applyLanguage('en');
} catch (e) { ok('crash', false, e.message + ' ' + e.stack); }
ok('no page errors', !__errs.length, __errs.join(' ; '));
document.body.setAttribute('data-results', R.join(' | '));
})();
