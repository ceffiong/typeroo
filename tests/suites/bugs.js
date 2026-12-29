const R = []; const ok = (n, c, x='') => R.push(`${c ? 'PASS' : 'FAIL'} ${n} ${x}`);
window.__errs = []; window.addEventListener('error', e => __errs.push(e.message + ' @ ' + (e.error && e.error.stack || '').split('\n').slice(1,4).join(' < ')));
const wait = ms => new Promise(r => setTimeout(r, ms));
const key = (k, code, shift) => document.dispatchEvent(new KeyboardEvent('keydown', {key:k, code, shiftKey:!!shift, bubbles:true, cancelable:true}));
function typeChars(n){ for (let i = 0; i < n && session && !session.done; i++){ const steps = keySteps(session.text[session.pos]); for (const s of steps) key(s.ch, s.code, s.shift); } }
const backdrop = () => { const m = $('#modal'); m.dispatchEvent(new PointerEvent('pointerdown', {bubbles:true})); m.dispatchEvent(new MouseEvent('click', {bubbles:true})); };
(async () => { await wait(150);
try {
  closeModal();
  /* 1. weak keys: rare misses don't count, nothing shows 0% */
  P().keyStats = {a:{h:995, m:5}, b:{h:90, m:10}, c:{h:4, m:3}};
  ok('rare misses are not weak', weakKeys().map(r => r.k).join() === 'b', weakKeys().map(r => r.k).join());
  store.sessions = [{t:1, mode:'practice', label:'x', wpm:30, acc:95, sec:60}];
  setView('progress');
  ok('no 0% in weakest list', !/\b0%/.test($('#weakList').textContent), $('#weakList').textContent);

  /* 2. smart practice drills number and symbol keys on every keyboard */
  let bad = [], missing = [];
  for (const id of Object.keys(LAYOUTS)){
    applyLayout(id); closeModal();
    const nonLetters = Object.values(LAYOUT.byCode).map(k => k[0]).filter(c => c !== ' ' && !isLetter(c) && [...c].length === 1);
    for (let round = 0; round * 4 < nonLetters.length; round++){
      const ks = nonLetters.slice(round * 4, round * 4 + 4);
      P().keyStats = Object.fromEntries(ks.map(k => [k, {h:20, m:10}]));
      const drilled = new Set();
      for (let i = 0; i < 6; i++){
        const {text} = genPractice();
        for (const ch of text) { if (ch !== ' ' && !keySteps(ch)) bad.push(id + ':' + ch); const st = keySteps(ch); if (st) drilled.add(LAYOUT.byCode[st[st.length - 1].code][0]); }
      }
      for (const k of ks) if (symbolChars(k).length && !drilled.has(k)) missing.push(id + ':' + k);
    }
  }
  ok('every practice character is typeable', !bad.length, [...new Set(bad)].slice(0, 10).join(' '));
  ok('every weak number/symbol key gets drilled', !missing.length, missing.slice(0, 10).join(' '));
  applyLayout('us'); closeModal();
  P().keyStats = {'1':{h:20, m:10}, '/':{h:20, m:10}, '[':{h:20, m:10}};
  const sample = genPractice().text;
  ok('US sample has numbers, / and brackets', /\d/.test(sample) && sample.includes('/') && /[[\]{}]/.test(sample), sample);
  setView('practice'); typeChars(40);
  ok('practice with symbols can be typed', session.pos >= 40 && session.errors === 0, session.pos + ' errors=' + session.errors);

  /* 3. My text: a lone dash isn't a word */
  ok('textWords skips dashes', textWords('one - two — three').join() === 'one,two,three');
  practiceCustom({id:'t1', name:'Dashes', text:'one - two — three', mode:'words', lang:'en'});
  ok('drill has no lone dashes', view === 'custom' && !session.text.split(' ').some(w => !/[\p{L}\p{N}]/u.test(w)), session.text);
  setView('lessons');
  practiceCustom({id:'t2', name:'Only dashes', text:'- — -', mode:'words', lang:'en'});
  ok('drill from dashes only is refused', view === 'lessons' && $('#toast').classList.contains('show'));

  /* 4. scroll resets on a new screen, not on the same one */
  document.body.style.minHeight = '5000px'; window.scrollTo(0, 800);
  setView('lessons'); ok('same screen keeps scroll', scrollY === 800, scrollY);
  setView('games'); ok('new screen starts at top', scrollY === 0, scrollY);
  document.body.style.minHeight = '';

  /* 5. dialogs */
  setView('lessons'); showLevelPicker();
  $('#dialog').dispatchEvent(new MouseEvent('click', {bubbles:true}));
  ok('click inside keeps dialog', $('#modal').classList.contains('open'));
  backdrop(); ok('click outside closes', !$('#modal').classList.contains('open'));
  startLesson(0); typeChars(5); const s0 = session, p0 = session.pos;
  showHandGuide(); key('Escape', 'Escape');
  ok('Esc mid-lesson carries on', !$('#modal').classList.contains('open') && session === s0 && session.pos === p0, session.pos);
  typeChars(9999);
  ok('lesson finished shows results', session.done && $('#modal').classList.contains('open'));
  const sDone = session; backdrop();
  ok('outside click after results starts again', !$('#modal').classList.contains('open') && session !== sDone && session.pos === 0);
  openGame('meteor'); arcadeOver(); ok('game over dialog open', $('#modal').classList.contains('open'));
  backdrop(); ok('outside click after game over restarts game', !$('#modal').classList.contains('open') && arc.state === 'ready', arc.state);
  setView('progress'); await importBackup(new File([JSON.stringify({app:'typeroo', data:{sessions:[]}})], 'b.json'));
  const before = JSON.stringify(store.sessions);
  backdrop(); ok('outside click cancels import', !$('#modal').classList.contains('open') && JSON.stringify(store.sessions) === before);

  /* 6. session labels follow the language */
  store.sessions = [{t:1, mode:'practice', label:'Práctica inteligente', wpm:30, acc:95, sec:60},
                    {t:2, mode:'sprint', label:'Sprint de 60 segundos', wpm:31, acc:95, sec:60}];
  setView('lessons'); startLesson(2); typeChars(9999); closeModal();
  practiceCustom({id:'t3', name:'Verbs', text:'run walk jump', mode:'passage', lang:'en'}); typeChars(9999); closeModal();
  const last = store.sessions[store.sessions.length - 2];
  ok('lesson session saves number and keyboard', last.lesson === 2 && last.layout === 'us', JSON.stringify(last));
  ok('text session saves name', store.sessions[store.sessions.length - 1].name === 'Verbs');
  setView('progress');
  const rows = () => [...document.querySelectorAll('#view-progress tbody tr td:nth-child(2)')].map(td => td.textContent);
  ok('old Spanish labels shown in English', rows().includes('Smart practice') && rows().includes('60-Second Sprint'), rows().join(' / '));
  applyLanguage('de'); setView('progress');
  ok('labels follow German', rows().includes(t('tab.practice')) && rows().some(r => r.startsWith(t('ls.title', {n:3, name:''}).trim().slice(0, 4))) && rows().some(r => r.includes('Verbs')), rows().join(' / '));
  applyLanguage('en');
  const cleaned = cleanStore({sessions:[{t:1, mode:'lesson', label:'x', wpm:1, acc:1, sec:1, lesson:3, layout:'fr'}, {t:2, mode:'lesson', label:'y', wpm:1, acc:1, sec:1, lesson:'<b>', layout:'zz'}, {t:3, mode:'custom', label:'z', wpm:1, acc:1, sec:1, name:'N'}]});
  ok('backup keeps valid details, drops bad ones', cleaned.sessions[0].lesson === 3 && cleaned.sessions[0].layout === 'fr' && !('lesson' in cleaned.sessions[1]) && cleaned.sessions[2].name === 'N');
  ok('no exceptions', __errs.length === 0, __errs.join('; '));
} catch (e) { R.push('ERROR ' + e.stack); }
document.body.setAttribute('data-results', R.join(' | '));
})();
