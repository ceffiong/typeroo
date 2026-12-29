const R = []; const ok = (n, c, x='') => R.push(`${c ? 'PASS' : 'FAIL'} ${n} ${x}`);
window.__errs = []; window.addEventListener('error', e => __errs.push(e.message + ' @ ' + (e.error && e.error.stack || '').split('\n').slice(1,3).join(' < ')));
const wait = ms => new Promise(r => setTimeout(r, ms));
const key = (k, code, shift) => document.dispatchEvent(new KeyboardEvent('keydown', {key:k, code, shiftKey:!!shift, bubbles:true, cancelable:true}));
function typeChars(n){ for (let i = 0; i < n && session && !session.done; i++){ for (const s of keySteps(session.text[session.pos])) key(s.ch, s.code, s.shift); } }
const cards = {};
function finishTimed(n, sec){ typeChars(n); session.start = performance.now() - sec * 1000; tick(); }
const btnTexts = () => [...document.querySelectorAll('#dialog .actions button')].map(b => b.textContent).join('/');
(async () => { await wait(150);
try {
  closeModal();
  setTestSettings({min:3, extras:false});
  finishTimed(120, 181);
  ok('test result has Share first', btnTexts() === 'Share/Smart practice/Try again', btnTexts());
  const shareBtn = () => [...document.querySelectorAll('#dialog .actions button')].find(b => b.textContent === t('share.btn'));
  shareBtn().click();
  ok('dialog stays open', $('#modal').classList.contains('open'));
  const p = $('#sharePanel');
  ok('panel shown', !!p);
  ok('image is a png data url', p.querySelector('img').src.startsWith('data:image/png'));
  const txt = p.querySelector('.share-text').textContent;
  ok('text has speed, accuracy, label and 3-minute URL', /I typed \d+ wpm with \d+% accuracy on Typeroo \(Typing test · 3 min\)\. Can you beat it\? https:\/\/typeroo\.org\/typing-test\/3-minute\/$/.test(txt), txt);
  const hrefs = [...p.querySelectorAll('a[target]')].map(a => a.href);
  ok('4 social links, encoded', hrefs.length === 4 && hrefs[0].startsWith('https://x.com/intent/post?text=I%20typed') && hrefs.every(h => h.includes('typeroo.org%2Ftyping-test%2F3-minute%2F')), hrefs[0]);
  ok('save has filename', /^typeroo-\d+-wpm\.png$/.test(p.querySelector('[data-act="save"]').getAttribute('download')));
  ok('native share button only if supported', !!p.querySelector('[data-act="native"]') === !!navigator.share);
  cards.en_test = p.querySelector('img').src;
  shareBtn().click(); ok('second click hides panel', !$('#dialog [data-share]').classList.contains('active') && !$('#sharePanel') && $('#modal').classList.contains('open'));
  shareBtn().click(); ok('opens again', !!$('#sharePanel'));
  dismissModal(); ok('closing removes the panel with the dialog content', !$('#modal').classList.contains('open'));
  setTestSettings({min:3, extras:false}); finishTimed(40, 181); shareBtn().click();
  ok('reopened result has fresh panel', document.querySelectorAll('#sharePanel').length === 1);
  dismissModal();

  // lessons and practice: no share
  setView('practice'); typeChars(session.text.length); 
  ok('practice has no share', $('#modal').classList.contains('open') && !btnTexts().includes('Share'), btnTexts());
  closeModal();

  // sprint
  setView('sprint'); finishTimed(150, 61);
  ok('sprint has share', btnTexts().startsWith('Share/'), btnTexts()); shareBtn().click();
  ok('sprint links to games page', $('#sharePanel .share-text').textContent.endsWith('https://typeroo.org/typing-games/'));
  cards.en_sprint = $('#sharePanel img').src; closeModal();

  // perfect: end with a mistake
  setView('perfect'); typeChars(45); key('`', 'Backquote');
  ok('perfect has share', session.done && btnTexts().startsWith('Share/'), btnTexts()); shareBtn().click();
  const pt = $('#sharePanel .share-text').textContent;
  ok('perfect text', /^I typed 45 characters without a single mistake/.test(pt), pt);
  cards.en_perfect = $('#sharePanel img').src; closeModal();

  // race
  setView('race'); clearTimeout(cdTimer); $('#countdown').style.display = 'none'; session.locked = false; session.start = performance.now() - 30000; typeChars(session.text.length);
  ok('race has share', btnTexts().startsWith('Share/'), btnTexts()); shareBtn().click();
  cards.en_race = $('#sharePanel img').src; closeModal();

  // other languages
  for (const [lang, kb] of [['ar', 'ar'], ['hi', 'hi'], ['de', 'de'], ['ru', 'ru']]){
    applyLanguage(lang); applyLayout(kb); closeModal();
    setTestSettings({min:1, extras:false}); finishTimed(150, 61);
    shareBtn().click();
    const s = $('#sharePanel .share-text').textContent;
    ok(lang + ' text translated', s.includes(t('test.label', {n:1})) && !s.includes('share.') && s.endsWith('https://typeroo.org/typing-test/'), s);
    cards[lang] = $('#sharePanel img').src; closeModal();
  }
  applyLanguage('en'); applyLayout('us');

  // copy (fallback path on file://)
  setTestSettings({min:1, extras:false}); finishTimed(100, 61); shareBtn().click();
  const cb = $('#sharePanel [data-act="copy"]'); cb.click(); await wait(50);
  ok('copy shows confirmation', cb.textContent === 'Copied ✓' || $('#toast').classList.contains('show'), cb.textContent + ' / ' + $('#toast').textContent);
  // "Send this page to my computer" on touch screens
  closeModal();
  const canon = document.querySelector('link[rel="canonical"]'), home = canon.href;
  ok('send link: the page\'s canonical address', pageLink() === 'https://typeroo.org/', pageLink());
  canon.href = 'https://typeroo.org/es/'; ok('send link follows the page', pageLink() === 'https://typeroo.org/es/');
  canon.remove(); ok('send link without one: the site', pageLink() === 'https://typeroo.org/', pageLink()); document.head.appendChild(canon); canon.href = home;
  const sb = $('#sendLinkBtn');
  ok('send button labelled', sb && sb.textContent === 'Send this page to my computer', sb && sb.textContent);
  let shared = null; const realShare = navigator.share;
  Object.defineProperty(navigator, 'share', {configurable:true, value:d => { shared = d; return Promise.resolve(); }});
  sb.click(); await wait(20);
  ok('send uses the share sheet', shared && shared.url === 'https://typeroo.org/' && shared.text.includes('computer'), JSON.stringify(shared));
  Object.defineProperty(navigator, 'share', {configurable:true, value:undefined});
  $('#toast').textContent = ''; sb.click(); await wait(500);
  ok('send without a share sheet copies or shows the link', sb.textContent.startsWith('Link copied') || $('#toast').textContent === 'https://typeroo.org/', sb.textContent + ' / ' + $('#toast').textContent);
  Object.defineProperty(navigator, 'share', {configurable:true, value:realShare});
  applyLanguage('fr'); ok('send button translated', $('#sendLinkBtn').textContent === 'Envoyer cette page sur mon ordinateur'); applyLanguage('en');
} catch (e) { ok('crash', false, e.message + ' ' + e.stack); }
ok('no page errors', !__errs.length, __errs.join(' ; '));
document.body.setAttribute('data-results', R.join(' | '));
document.body.setAttribute('data-cards', JSON.stringify(cards));
})();
