"use strict";
/* ---------- Word games (free typing: Unscramble, Flash Recall) ---------- */
const WORD_GAMES = {unscramble:{}, recall:{}};   // texts come from the interface translations (t)
let wg = null, wgType = 'unscramble', wgTimers = [];
function wgClear(){ wgTimers.forEach(t => { clearTimeout(t); clearInterval(t); }); wgTimers = []; }
function wgLater(fn, ms){ wgTimers.push(setTimeout(fn, ms)); }
function wgOverlay(html){ const o = $('#wgOverlay'); if (html){ o.innerHTML = `<div>${html}</div>`; o.style.display = 'grid'; } else o.style.display = 'none'; }
function wgFeedback(text, cls){ const f = $('#wgFeedback'); f.textContent = text; f.className = 'wg-feedback' + (cls ? ' ' + cls : ''); }
function wordOf(a, b){
  const all = gameWords(), pool = all.filter(w => w.length >= a && w.length <= b);
  return pool.length ? pick(pool) : pick(all);
}

function startWordGame(type){
  wgClear(); wgType = type;
  const uns = type === 'unscramble';
  $('#wgTitle').textContent = t(type + '.title');
  $('#wgDesc').textContent = t(type + '.short') + (gameSource() ? t('g.yourWords', {name:gameSource().name}) : '');
  $('#wgLbl2').textContent = t(uns ? 'st.solved' : 'st.round'); $('#wgLbl3').textContent = t(uns ? 'st.time' : 'st.lives');
  $('#wgLegend').innerHTML = [t('lg.enter'), t('lg.back'), ...(uns ? [t('lg.tab')] : [])].map(x => `<span>${esc(x)}</span>`).join('')
    + `<span style="margin-left:auto">${esc(t('lg.esc'))}</span>`;
  pendingDead = null;
  wg = {type, state:'ready', input:'', score:0, streak:0, bestStreak:0, solved:0, skipped:0, round:0, lives:3,
        timeLeft:90, submits:0, correct:0, hits:{}, miss:{}, current:null};
  $('#wgPrompt').innerHTML = ''; $('#wgSub').textContent = ''; $('#wgBar').style.visibility = 'hidden';
  wgFeedback('');
  renderWgInput(); renderWgHud();
  wgOverlay(`<h3>${esc(t(type + '.title'))}</h3><p>${esc(t(type + '.help'))}</p><p><b>${esc(t('o.start'))}</b></p>`);
}
function wgBegin(){
  wgOverlay(null); wg.state = 'play'; renderWgInput();
  wg.began = performance.now(); wg.pausedMs = 0;   // play time, for the daily goal
  if (wg.type === 'unscramble'){ unscrambleClock(); nextUnscramble(); }
  else nextRecall();
}
function unscrambleClock(){
  let last = performance.now();
  wgTimers.push(setInterval(() => {
    const now = performance.now(); wg.timeLeft -= (now - last) / 1000; last = now;
    if (wg.current && !wg.current.hinted && now - wg.current.t > 10000){ wg.current.hinted = true; renderScramble(); }
    renderWgHud();
    if (wg.timeLeft <= 0) wgOver();
  }, 100));
}

/* Pause when the window loses focus: Unscramble while its clock runs, Flash Recall while a word is
   being shown (the only timed part). Space resumes, as in the arcade games. */
function pauseWordGame(){
  if (view !== 'word' || !wg) return;
  if (!(wg.type === 'unscramble' ? wg.state === 'play' : wg.state === 'show')) return;
  wgClear();
  wg.state = 'paused'; wg.pausedAt = performance.now();
  if (wg.type === 'recall'){            // hide the word, so pausing can't be used to study it
    $('#wgBar').style.visibility = 'hidden';
    $('#wgPrompt').innerHTML = '<span class="dim">• • •</span>';
  }
  wgOverlay(`<h3>${esc(t('o.paused'))}</h3><p><b>${esc(t('o.resume'))}</b></p>`);
}
function resumeWordGame(){
  if (!wg || wg.state !== 'paused') return;
  wgOverlay(null);
  wg.pausedMs = (wg.pausedMs || 0) + performance.now() - wg.pausedAt;
  if (wg.type === 'unscramble'){
    if (wg.current) wg.current.t += performance.now() - wg.pausedAt;   // the hint timer skips the pause too
    wg.state = 'play'; renderWgInput(); unscrambleClock();
  } else showRecall(wg.current.text);  // show the same word again, for the full time
}
window.addEventListener('blur', pauseWordGame);
document.addEventListener('visibilitychange', () => { if (document.hidden) pauseWordGame(); });
$('#wgOverlay').addEventListener('click', () => { if (wg?.state === 'paused') resumeWordGame(); });
function renderWgHud(){
  if (!wg) return;
  $('#wgScore').textContent = wg.score;
  $('#wgV2').textContent = wg.type === 'unscramble' ? wg.solved : Math.max(1, wg.round);
  $('#wgV3').textContent = wg.type === 'unscramble' ? fmtTime(Math.max(0, Math.ceil(wg.timeLeft))) : (wg.lives > 0 ? '❤️'.repeat(wg.lives) : '—');
  $('#wgStreak').textContent = wg.streak ? `×${wg.streak}` : '0';
  $('#wgBest').textContent = Math.max(gameStore(wg.type).best, wg.score);
}
function renderWgInput(){
  const el = $('#wgInput');
  if (!wg || wg.state === 'ready'){ el.innerHTML = ''; return; }
  if (wg.state === 'show'){ el.innerHTML = `<span class="ph">${esc(t('w.watch'))}</span>`; return; }
  // Unscramble ignores case; show the typing in capitals so it matches the letter tiles
  const shown = wg.type === 'unscramble' ? graphemes(wg.input).map(g => g.toUpperCase()).join('') : wg.input;
  el.innerHTML = (wg?.input ? esc(shown) : `<span class="ph">${esc(t('w.typing'))}</span>`) + '<span class="caret"></span>';
}
function shakeInput(){ const el = $('#wgInput'); el.classList.remove('shake'); void el.offsetWidth; el.classList.add('shake'); }

/* Unscramble */
const graphemes = w => typeof Intl !== 'undefined' && Intl.Segmenter
  ? [...new Intl.Segmenter(undefined, {granularity:'grapheme'}).segment(w)].map(x => x.segment) : [...w];
function scramble(w){
  let s = w;
  for (let t = 0; t < 20 && s === w; t++) s = graphemes(w).sort(() => Math.random() - .5).join('');
  return s;
}
const sortLetters = w => [...w].sort().join('');
function nextUnscramble(){
  const n = wg.solved, [a, b] = n < 4 ? [4, 5] : n < 10 ? [5, 6] : [6, 8];
  let w; do { w = wordOf(a, b); } while (new Set(w).size < 2);
  wg.current = {word:w, scr:scramble(w), t:performance.now(), hinted:false};
  wg.input = ''; renderScramble(); renderWgInput();
}
function renderScramble(){
  const c = wg.current;
  $('#wgPrompt').innerHTML = graphemes(c.scr).map(ch => `<span class="lt">${esc(ch.toUpperCase())}</span>`).join('');
  $('#wgSub').innerHTML = c.hinted ? esc(t('w.hint', {x:'\u0001'})).replace('\u0001', `<b>${esc(graphemes(c.word)[0].toUpperCase())}</b>`) : esc(t('w.letters', {n:graphemes(c.word).length}));
}
function unscrambleSubmit(){
  const guess = wg.input, c = wg.current;
  if (!guess) return;
  wg.submits++;
  const ok = guess === c.word || (sortLetters(guess) === sortLetters(c.word) && gameWords().includes(guess));
  if (ok){
    const pts = c.word.length * 10 + wg.streak * 5;
    wg.score += pts; wg.streak++; wg.bestStreak = Math.max(wg.bestStreak, wg.streak); wg.solved++; wg.correct++;
    wgFeedback(`✓ ${guess.toUpperCase()}  +${pts}`, 'good');
    nextUnscramble();
  } else {
    wg.streak = 0; wg.input = ''; renderWgInput(); shakeInput();
    wgFeedback(t('w.no'), 'bad');
  }
  renderWgHud();
}
function unscrambleSkip(){
  wg.skipped++; wg.streak = 0; wg.timeLeft -= 5;
  wgFeedback(t('w.skipped', {w:wg.current.word.toUpperCase()}), 'bad');
  nextUnscramble(); renderWgHud();
}

/* Flash Recall */
function recallContent(r){
  if (r <= 3) return wordOf(3, 5);
  if (r <= 6) return Math.random() < .5 ? wordOf(6, 9) : `${wordOf(3, 5)} ${wordOf(3, 5)}`;
  if (r <= 9) return [wordOf(3, 6), wordOf(3, 6), wordOf(3, 6)].join(' ');
  if (r <= 12) return `${wordOf(3, 6)} ${100 + rand(900)} ${wordOf(3, 6)}`;
  return Array.from({length:4}, () => Math.random() < .3 ? String(10 + rand(990)) : wordOf(3, 7)).join(' ');
}
function nextRecall(){
  wg.round++;
  showRecall(recallContent(wg.round));
}
function showRecall(text){
  wg.current = {text}; wg.input = ''; wg.state = 'show';
  $('#wgPrompt').textContent = text;
  $('#wgSub').textContent = t('w.memo');
  renderWgInput(); renderWgHud();
  const ms = 900 + text.length * 120;
  const bar = $('#wgBar'), fill = bar.firstElementChild;
  bar.style.visibility = 'visible';
  fill.style.transition = 'none'; fill.style.width = '100%'; void fill.offsetWidth;
  fill.style.transition = `width ${ms}ms linear`; fill.style.width = '0%';
  wgLater(() => {
    if (!wg || wg.state !== 'show') return;
    wg.state = 'play'; bar.style.visibility = 'hidden';
    $('#wgPrompt').innerHTML = '<span class="dim">• • •</span>';
    $('#wgSub').textContent = t('w.now');
    renderWgInput();
  }, ms);
}
function recallSubmit(){
  const ans = wg.current.text, guess = wg.input;
  if (!guess) return;
  wg.submits++;
  for (let i = 0; i < ans.length; i++){
    const k = baseKey(ans[i]);
    if (guess[i] === ans[i]) wg.hits[k] = (wg.hits[k] || 0) + 1; else wg.miss[k] = (wg.miss[k] || 0) + 1;
  }
  wg.state = 'wait';
  $('#wgPrompt').textContent = ans;
  if (guess === ans){
    const pts = ans.length * 10 * (1 + Math.floor(wg.streak / 3));
    wg.score += pts; wg.streak++; wg.bestStreak = Math.max(wg.bestStreak, wg.streak); wg.correct++;
    wgFeedback(t('w.perfect', {n:pts}), 'good');
    renderWgHud();
    wgLater(() => { wgFeedback(''); nextRecall(); }, 900);
  } else {
    wg.lives--; wg.streak = 0;
    wgFeedback(t('w.typed', {g:guess}), 'bad'); shakeInput();
    $('#wgSub').textContent = t('w.was');
    renderWgHud();
    wgLater(() => { if (wg.lives <= 0) wgOver(); else { wgFeedback(''); nextRecall(); } }, 1800);
  }
}

function wordGameKey(e){
  if (e.ctrlKey || e.metaKey || e.altKey || !wg) return;
  if (e.key === 'Escape'){ e.preventDefault(); startWordGame(wgType); return; }
  const typed = ['Tab', 'Backspace', 'Enter'].includes(e.key) ? null : typedChar(e);
  if (typed != null || ['Tab', 'Backspace', 'Enter'].includes(e.key)) e.preventDefault();
  if (wg.state === 'ready'){ if (typed === ' ') wgBegin(); return; }
  if (wg.state === 'paused'){ if (typed === ' ') resumeWordGame(); return; }
  if (wg.state !== 'play') return;
  if (e.key === 'Enter') return wg.type === 'unscramble' ? unscrambleSubmit() : recallSubmit();
  if (e.key === 'Tab'){ if (wg.type === 'unscramble') unscrambleSkip(); return; }
  if (e.key === 'Backspace'){ wg.input = wg.input.slice(0, -1); renderWgInput(); return; }
  if (typed == null || wg.input.length >= 48) return;
  const composed = composeInput(typed);
  if (composed == null) return;
  if (wg.type === 'unscramble'){ if (composed === ' ') return; wg.input += composed.toLowerCase(); }
  else wg.input += composed;
  renderWgInput();
}

function wgOver(){
  wgClear(); wg.state = 'over'; renderWgHud();
  for (const k of new Set([...Object.keys(wg.hits), ...Object.keys(wg.miss)])){
    const st = P().keyStats[k] || (P().keyStats[k] = {h:0, m:0});
    st.h += wg.hits[k] || 0; st.m += wg.miss[k] || 0;
  }
  const g = gameStore(wg.type); g.played++;
  if (wg.began && wg.submits) logPractice((performance.now() - wg.began - (wg.pausedMs || 0)) / 1000);
  const newBest = wg.score > g.best; if (newBest) g.best = wg.score;
  saveStore();
  const tiles = wg.type === 'unscramble'
    ? [[t('st.score'), wg.score, ''], [t('st.solved'), wg.solved, ''], [t('r.bestStreak'), wg.bestStreak, '']]
    : [[t('st.score'), wg.score, ''], [t('r.rounds'), wg.correct, ''], [t('r.bestStreak'), wg.bestStreak, '']];
  const missed = wg.type === 'recall' ? Object.entries(wg.miss).sort((a, b) => b[1] - a[1]).slice(0, 6) : null;
  openDialog({
    title: t(newBest ? 'r.newHigh' : wg.type === 'unscramble' ? 'r.timeUp' : 'r.gameOver'),
    sub: t(wg.type + '.title'), tiles, missed,
    msg: (wg.type === 'unscramble' ? t('r.unsMsg', {s:wg.solved, k:wg.skipped}) : t('r.recMsg', {n:wg.round})) + ' '
      + (newBest ? t('r.beat') : t('r.toBeat', {n:g.best})),
    buttons: [{label:t('btn.allGames'), fn:() => setView('games')}, {label:t('btn.playAgain'), primary:true, fn:() => startWordGame(wgType)}],
  });
}
$('#wgRestart').onclick = () => startWordGame(wgType);
document.querySelector('[data-back-games]').onclick = () => setView('games');
