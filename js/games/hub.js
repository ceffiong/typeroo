"use strict";
/* ---------- Games hub ---------- */
/* Word source: the practice language, or one of your saved My text lists */
const gameSource = () => (store.custom || []).find(c => c.id === store.gameSource) || null;
function customWordList(item){
  return [...new Set(adaptText(cleanText(item.text)).split(' ')
    .map(w => w.replace(/^[^\p{L}\p{M}]+|[^\p{L}\p{M}]+$/gu, '').toLowerCase())
    .filter(w => w && /^[\p{Ll}\p{Lo}\p{M}]+$/u.test(w)))];
}
function gameWords(){
  const src = gameSource();
  if (src){ const w = customWordList(src); if (w.length >= 3) return w; }
  return GAME_WORDS;
}
function gameStore(id){
  store.games = store.games || {};
  return store.games[id] || (store.games[id] = {best:0, played:0, wins:0});
}
const GAME_LIST = [
  {id:'meteor', icon:'☄️', best: g => g.best ? t('g.hi', {n:g.best}) : t('g.noHi')},
  {id:'balloons', icon:'🎈', best: g => g.best ? t('g.hi', {n:g.best}) : t('g.noHi')},
  {id:'race', icon:'🏁', best: g => g.played ? t('g.races', {w:g.wins || 0, n:g.played}) : t('g.noRaces')},
  {id:'sprint', icon:'⏱️', best: g => g.best ? t('g.bestWpm', {n:g.best}) : t('g.noBest')},
  {id:'hurdles', icon:'🏃', best: g => g.best ? t('g.hi', {n:g.best}) : t('g.noHi')},
  {id:'unscramble', icon:'🔤', best: g => g.best ? t('g.hi', {n:g.best}) : t('g.noHi')},
  {id:'recall', icon:'🧠', best: g => g.best ? t('g.hi', {n:g.best}) : t('g.noHi')},
  {id:'perfect', icon:'🎯', best: g => g.best ? t('g.record', {n:g.best}) : t('g.noRecord')},
];
function renderGames(){
  const opts = [`<option value="">${esc(t('g.srcBuiltin', {lang:LANGS[langId].name}))}</option>`,
    ...(store.custom || []).map(c => `<option value="${esc(c.id)}">${esc(t('g.srcMine', {name:c.name, n:customWordList(c).length}))}</option>`)];
  $('#gameSrc').innerHTML = opts.join('');
  $('#gameSrc').value = gameSource() ? store.gameSource : '';
  $('#gamesGrid').innerHTML = GAME_LIST.map(g => `
    <button class="game-card" data-game="${g.id}">
      <span class="icon" aria-hidden="true">${g.icon}</span>
      <span><h3>${esc(t(g.id + '.title'))}</h3><p>${esc(t(g.id + '.desc'))}</p>
        <span class="meta"><span class="chip">${esc(t(g.id + '.tag'))}</span><span class="chip-label">${esc(g.best(gameStore(g.id)))}</span></span></span>
    </button>`).join('');
}
$('#gameSrc').onchange = e => {
  store.gameSource = e.target.value || null; saveStore(); e.target.blur();
  const src = gameSource();
  if (src && customWordList(src).length < 3) toast(t('g.toastFew'));
  else toast(src ? t('g.toastMine', {name:src.name}) : t('g.toastBuiltin', {lang:LANGS[langId].name}));
};
$('#gamesGrid').addEventListener('click', e => { const c = e.target.closest('[data-game]'); if (c) openGame(c.dataset.game); });
function openGame(id){
  if (id === 'race' || id === 'sprint' || id === 'perfect') setView(id);
  else if (id === 'unscramble' || id === 'recall'){ wgType = id; setView('word'); }
  else { arcType = id; setView('arcade'); }
}
