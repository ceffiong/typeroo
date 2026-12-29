"use strict";
const R = []; const ok = (n, c, x='') => R.push(`${c ? 'PASS' : 'FAIL'} ${n} ${x}`);
window.__errs = []; window.addEventListener('error', e => __errs.push(e.message));
(async () => { await new Promise(r => setTimeout(r, 100));
try {
  for (const L of ['en', 'de', 'ar']){
    closeModal(); applyLanguage(L); closeModal();
    const evil = {app:'keystride', data:{sessions:[{t:1, wpm:50, acc:99, sec:30, label:'<img src=x onerror=alert(1)>'}],
      custom:[{id:'"><img src=x onerror=alert(1)>', name:'<b>n</b>', text:'hello world', mode:'words'}]}};
    await importBackup(new File([JSON.stringify(evil)], 'e.json'));
    const btns = [...document.querySelectorAll('#dialog button')];
    ok(L + ' import dialog translated', btns.length === 2 && btns[1].textContent === t('b.replace'), btns.map(b => b.textContent).join('/'));
    btns[1].click();
    ok(L + ' language kept after import', langId === L || (L === 'ar' && langId === 'ar'), langId);
    setView('mytext');
    ok(L + ' hostile text renders safely', !document.querySelector('img[src="x"]') && document.querySelectorAll('#mtList [data-mt-play]').length === 1 && !document.querySelector('#mtList b b'));
    document.querySelector('#mtList [data-mt-play]').click();
    // Latin text can't be typed on the Arabic keyboard, so there it's simplified away
    if (L !== 'ar') ok(L + ' practising imported text works', view === 'custom' && session.text.includes('hello'));
    setView('progress');
    ok(L + ' progress safe', !document.querySelector('#view-progress img'));
    $('#undoImportBtn').click();
  }
  ok('no exceptions', __errs.length === 0, __errs.join('; '));
} catch (e) { R.push('ERROR ' + e.stack); }
document.body.setAttribute('data-results', R.join(' | '));
})();
