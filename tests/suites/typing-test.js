const R = []; const ok = (n, c, x='') => R.push(`${c ? 'PASS' : 'FAIL'} ${n} ${x}`);
window.__errs = []; window.addEventListener('error', e => __errs.push(e.message + ' @ ' + (e.error && e.error.stack || '').split('\n').slice(1,3).join(' < ')));
const wait = ms => new Promise(r => setTimeout(r, ms));
const key = (k, code, shift) => document.dispatchEvent(new KeyboardEvent('keydown', {key:k, code, shiftKey:!!shift, bubbles:true, cancelable:true}));
function typeChars(n){ for (let i = 0; i < n && session && !session.done; i++){ for (const s of keySteps(session.text[session.pos])) key(s.ch, s.code, s.shift); } }
const words = s => s.split(' ').length;
(async () => { await wait(150);
try {
  closeModal();
  setView('test');
  ok('tab active', document.querySelector('#tabs button.active').dataset.view === 'test');
  ok('1 min default', session.meta.limit === 60 && session.meta.min === 1 && words(session.text) >= 170, words(session.text));
  ok('three length buttons, 1 selected', [...$('#modeHead').querySelectorAll('[data-min]')].map(b => b.dataset.min + (b.classList.contains('primary') ? '*' : '')).join() === '1*,3,5');
  ok('no best shown yet', !$('#modeHead').textContent.includes('best'));
  $('#modeHead').querySelector('[data-min="3"]').click();
  ok('3 min selected and saved', session.meta.limit === 180 && store.settings.test.min === 3 && words(session.text) >= 510);
  $('#testExtras').click();
  ok('extras on', session.meta.extras && /[A-Z]/.test(session.text) && /[.,]/.test(session.text) && /\d/.test(session.text), session.text.slice(0, 120));
  ok('checkbox not focused (typing works)', document.activeElement !== $('#testExtras'));
  typeChars(30); ok('typing works with extras', session.pos >= 30 && session.errors === 0, session.pos);
  key('Escape', 'Escape'); ok('Esc restarts', session.pos === 0 && session.meta.mode === 'test');

  /* every character typeable on every keyboard, both kinds, 5 minutes */
  const bad = [];
  for (const id of Object.keys(LAYOUTS)){
    applyLayout(id); closeModal();
    for (const extras of [false, true]) for (const ch of new Set(genTest(5, extras))) if (ch !== ' ' && !typeable(ch)) bad.push(id + (extras ? '+' : '') + ':' + ch);
  }
  ok('all test text typeable on all keyboards', !bad.length, bad.slice(0, 10).join(' '));
  applyLayout('us'); closeModal();

  /* finishing: best per length/type, results, saved session */
  setTestSettings({min:1, extras:false});
  typeChars(60); session.start = performance.now() - 61000; tick();
  ok('test ends at time limit', session.done && $('#modal').classList.contains('open'));
  ok('results show new best', $('#dialog h2').textContent.includes(t('r.pb')) && $('#dialog .sub').textContent === 'Typing test · 1 min', $('#dialog .sub').textContent);
  ok('best stored for 1 min plain', store.tests['1'].best > 0 && store.tests['1'].played === 1, JSON.stringify(store.tests));
  const rec = store.sessions[store.sessions.length - 1];
  ok('session saves length', rec.mode === 'test' && rec.min === 1 && rec.extras === false && rec.sec === 60, JSON.stringify(rec));
  const btns = [...document.querySelectorAll('#dialog button')].map(b => b.textContent);
  ok('result buttons', btns.join('/') === 'Share/Smart practice/Try again', btns.join('/'));
  document.querySelector('#dialog .primary').click();
  ok('try again starts new test', !$('#modal').classList.contains('open') && session.pos === 0 && $('#modeHead').textContent.includes('Your best'));
  setTestSettings({min:5, extras:true});
  ok('other length has its own (empty) best', !$('#modeHead').textContent.includes('Your best'));

  /* labels and translation */
  setView('progress');
  const rows = () => [...document.querySelectorAll('#view-progress tbody tr td:nth-child(2)')].map(td => td.textContent);
  ok('progress label', rows().includes('Typing test · 1 min'), rows().join(' / '));
  applyLanguage('de'); setView('progress');
  ok('German label', rows().includes('Tipptest · 1 Min.'), rows().join(' / '));
  setView('test'); ok('German header', $('#modeHead h2').textContent === 'Tipptest' && $('#modeHead').textContent.includes('Satzzeichen'));
  applyLanguage('en');

  /* backups */
  const c = cleanStore({sessions:[{t:1, mode:'test', label:'x', wpm:50, acc:99, sec:60, min:3, extras:true}, {t:2, mode:'test', label:'y', wpm:1, acc:1, sec:1, min:7}],
    tests:{'3p':{best:50, played:2}, '9':{best:1, played:1}, '1':'bad'}, settings:{hands:false, test:{min:5, extras:'yes'}}});
  ok('backup keeps valid test data', c.sessions[0].min === 3 && c.sessions[0].extras === true && !('min' in c.sessions[1]) && c.tests['3p'].best === 50 && !c.tests['9'] && !c.tests['1'] && c.settings.test.min === 5 && c.settings.test.extras === false && c.settings.hands === false, JSON.stringify(c.tests) + JSON.stringify(c.settings));
  const round = cleanStore(JSON.parse(backupJSON()));
  ok('export/import round trip keeps bests', JSON.stringify(round.tests) === JSON.stringify(store.tests), JSON.stringify(round.tests));
  ok('no exceptions', __errs.length === 0, __errs.join('; '));
} catch (e) { R.push('ERROR ' + e.stack); }
document.body.setAttribute('data-results', R.join(' | '));
})();
