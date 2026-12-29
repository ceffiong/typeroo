const R = []; const ok = (n, c, x='') => R.push(`${c ? 'PASS' : 'FAIL'} ${n} ${x}`);
window.__errs = []; window.addEventListener('error', e => __errs.push(e.message));
const bg = () => getComputedStyle(document.body).backgroundColor;
(async () => { await new Promise(r => setTimeout(r, 150));
try {
  closeModal();
  const sysDark = matchMedia('(prefers-color-scheme: dark)').matches, phase = location.hash.slice(1) || 'first';
  const b = $('#themeBtn');
  if (phase === 'first'){
    ok('starts on Auto', getTheme() === 'auto' && !document.documentElement.dataset.theme && b.textContent.includes('Auto'), b.textContent);
    ok('auto follows system', (bg() === 'rgb(13, 13, 13)') === sysDark, bg() + ' sysDark=' + sysDark);
    b.click();
    ok('click → Light', getTheme() === 'light' && document.documentElement.dataset.theme === 'light' && b.textContent.includes('Light') && bg() === 'rgb(249, 249, 247)', bg());
    b.click();
    ok('click → Dark', getTheme() === 'dark' && bg() === 'rgb(13, 13, 13)' && getComputedStyle(document.documentElement).colorScheme === 'dark', bg());
    setView('progress'); ok('progress heatmap uses dark ramp', isDarkTheme());
    openGame('meteor'); const before = arc.c.ink; b.click(); b.click(); /* → auto → light */
    ok('running game picks up new colors', arc.c.ink !== before || sysDark, before + ' → ' + arc.c.ink);
    b.click(); /* → dark */ ok('saved', localStorage.getItem('typeroo-theme') === 'dark');
    applyLanguage('de'); ok('label translated', b.textContent.includes('Dunkel') && b.title.startsWith('Farbschema'), b.textContent);
    applyLanguage('en');
  } else {
    ok('dark kept after reload, before scripts', document.documentElement.dataset.theme === 'dark' && bg() === 'rgb(13, 13, 13)');
    b.click(); ok('→ Auto clears saving', getTheme() === 'auto' && localStorage.getItem('typeroo-theme') === null);
    b.click(); ok('Light overrides system', bg() === 'rgb(249, 249, 247)', 'sysDark=' + sysDark);
    b.click(); b.click(); /* back to auto */
  }
  ok('no exceptions', __errs.length === 0, __errs.join('; '));
} catch (e) { R.push('ERROR ' + e.stack); }
document.body.setAttribute('data-results', R.join(' | '));
})();
