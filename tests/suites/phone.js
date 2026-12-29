/* Each screen: [name, setup]. With #shot=N in the app URL the probe stops on screen N for a screenshot. */
const wait = ms => new Promise(r => setTimeout(r, ms));
function seed(){
  const now = Date.now();
  store.sessions = Array.from({length:40}, (_, i) => ({t:now - (40 - i) * 864e5, mode:i % 3 ? 'lesson' : 'practice', label:i % 3 ? LESSONS[i % 8].name : 'Smart practice', wpm:20 + i, acc:90 + i % 10, sec:60}));
  const p = P(); for (const k of 'asdfjklgheirtu') p.keyStats[k] = {h:50, m:3 + k.charCodeAt(0) % 7};
  for (let i = 0; i < 6; i++) p.lessons[i] = {bestWpm:30 + i, bestAcc:97, done:true};
  saveStore();
}
const SCREENS = [
  ['lessons', () => { closeModal(); setView('lessons'); }],
  ['practice', () => { closeModal(); setView('practice'); }],
  ['mytext', () => { closeModal(); setView('mytext'); }],
  ['games', () => { closeModal(); setView('games'); }],
  ['progress', () => { closeModal(); seed(); setView('progress'); }],
  ['levelPicker', () => { setView('lessons'); showLevelPicker(); }],
  ['handGuide', () => { closeModal(); setView('lessons'); showHandGuide(); }],
  ['results', () => { closeModal(); showResults({wpm:42, acc:96, sec:61, passed:true, newBest:true}); }],
  ...['meteor','balloons','race','sprint','hurdles','unscramble','recall','perfect'].map(g => ['game-' + g, () => { closeModal(); setView('games'); openGame(g); }]),
];
(async () => { await wait(150); const R = []; const shot = +(location.hash.match(/shot=(\d+)/) || [])[1];
  for (const [i, [name, fn]] of SCREENS.entries()){
    if (!isNaN(shot) && i !== shot) continue;
    try { fn(); } catch(e){ R.push(name + ' ERR ' + e.message); continue; }
    await wait(80);
    const W = document.documentElement.clientWidth, sw = document.documentElement.scrollWidth;
    const vis = e => { const b = e.getBoundingClientRect(); return b.width && getComputedStyle(e).visibility !== 'hidden' && (e.offsetParent !== null || getComputedStyle(e).position === 'fixed'); };
    const out = [...document.querySelectorAll('body *')].filter(e => vis(e) && e.getBoundingClientRect().right > W + 1 && !e.closest('[data-scroll-ok]'));
    const leaf = out.filter(e => !out.some(o => o !== e && e.contains(o))).slice(0, 6)
      .map(e => (e.id ? '#' + e.id : e.tagName.toLowerCase() + (e.className && typeof e.className == 'string' ? '.' + e.className.trim().split(/\s+/).join('.') : '')) + '→' + Math.round(e.getBoundingClientRect().right));
    R.push(`${sw > W || leaf.length ? 'OVER' : 'ok  '} ${name}: scroll=${sw} ${leaf.join(' ')}`);
    if (!isNaN(shot)) break;
  }
  document.body.setAttribute('data-results', R.join(' || '));
})();
