"use strict";
(async () => { await new Promise(r => setTimeout(r, 100));
const errs = []; window.addEventListener('error', e => errs.push(e.message));
const key = (code, k, shift) => document.dispatchEvent(new KeyboardEvent('keydown', {code, key:k, shiftKey:!!shift, bubbles:true, cancelable:true}));
const typeCh = ch => { const st = keySteps(ch); if (!st) return false; st.forEach(s => key(s.code, s.ch, s.shift)); return true; };
const typeAll = () => { let n = 0; while (session && !session.done && n++ < 6000){ const p = session.pos, ch = session.text[p]; if (!typeCh(ch)) return 'untypeable ' + ch; if (session.pos === p && !session.done) return 'stuck ' + ch; } return session.done ? '' : 'not done'; };
const latinL = ['en','es','fr','de','pt','it'], latinK = Object.keys(LAYOUTS).filter(k => !LAYOUTS[k].lang);
const combos = [...latinL.flatMap(l => latinK.map(k => [l, k])), ['ru','ru'], ['el','el'], ['ar','ar'], ['hi','hi']];
const fails = []; let runs = 0;
const run = (label, start, opts = {}) => {
  start(); closeModal();
  if (opts.race){ clearTimeout(cdTimer); session.locked = false; session.start = performance.now(); }
  const r = typeAll(); runs++;
  const names = opts.lesson != null ? [LESSONS[opts.lesson].name, groupName(LESSONS[opts.lesson].group)] : [];
  if ((r && !(opts.sprint && r === 'not done')) || session.errors || names.some(n => !n || /^(ls|ch)\./.test(n))) fails.push(`${label}: ${r} err=${session.errors} names=${names.join('|')}`);
  if (!session.done) finish();
  closeModal();
};
for (const [l, k] of combos){
  applyLayout(k); applyLanguage(l); closeModal();
  if (langId !== l || layoutId !== k){ fails.push(`combo ${l}/${k} -> ${langId}/${layoutId}`); continue; }
  for (let i = 0; i < LESSONS.length; i++) run(`${l}/${k} lesson ${i + 1}`, () => { setView('lessons'); startLesson(i); }, {lesson:i});
  run(`${l}/${k} practice`, () => setView('practice'));
  run(`${l}/${k} race`, () => setView('race'), {race:true});
  run(`${l}/${k} sprint`, () => setView('sprint'), {sprint:true});
  run(`${l}/${k} perfect`, () => setView('perfect'));
  run(`${l}/${k} placement`, () => { setView('lessons'); startPlacement(); });
  await new Promise(r => setTimeout(r, 0));
}
document.body.setAttribute('data-results', `combos=${combos.length} runs=${runs} fails=${fails.length} errors=${errs.length} | ` + fails.slice(0, 20).join(' | ') + ' | ' + errs.slice(0, 5).join(' | '));
})();
