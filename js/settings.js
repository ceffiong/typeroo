"use strict";
/* ---------- Keyboard layout picker ---------- */
function toast(msg, ms = 4500){
  const t = $('#toast'); t.textContent = msg; t.classList.add('show');
  clearTimeout(toast.timer); toast.timer = setTimeout(() => t.classList.remove('show'), ms);
}
let coupleMsg = '';
function applyLayout(id){
  layoutId = LAYOUTS[id] ? id : 'us';
  coupleMsg = '';
  const lay = LAYOUTS[layoutId];
  // A Russian/Greek/Arabic/Hindi keyboard can only type its own script, and vice versa
  if (lay.lang && langId !== lay.lang){ langId = lay.lang; coupleMsg = ' ' + t('set.couple', {lang:LANGS[langId].name}); }
  else if (!lay.lang && LANGS[langId].script){ langId = 'en'; coupleMsg = ' ' + t('set.couple', {lang:LANGS.en.name}); }
  store.lang = langId; const ls = document.querySelector('#langSel'); if (ls) ls.value = langId;
  LAYOUT = prepareLayout(layoutId);
  LESSONS = buildLessons();
  refreshContent();                    // re-check which accented letters this keyboard can type
  store.layout = layoutId; saveStore();
  $('#layoutSel').value = layoutId;
  buildKeyboard(kbEl);
  currentLesson = Math.min(P().lastLesson || 0, LESSONS.length - 1);
  renderLessonList();
  setView(view);                       // restart whatever is open with the new layout
}
async function detectLayout(){
  try {
    const m = await navigator.keyboard?.getLayoutMap?.();
    if (!m || !m.size) return null;
    const g = c => m.get(c);
    if (g('KeyQ') === 'й') return 'ru';
    if (g('KeyW') === 'ς') return 'el';
    if (g('KeyQ') === 'ض') return 'ar';
    if (g('KeyQ') === 'ौ') return 'hi';
    if (g('KeyQ') === 'a') return 'fr';
    if (g('KeyQ') === "'") return 'dvorak';
    if (g('KeyS') === 'r') return 'colemak';
    if (g('KeyY') === 'z') return 'de';
    if (g('Semicolon') === 'ñ') return 'es';
    if (g('Semicolon') === 'ò') return 'it';
    if (g('Semicolon') === 'ç') return g('Quote') === 'º' ? 'pt' : 'br';
    if (g('Backslash') === '#') return 'uk';
    return 'us';
  } catch(e) { return null; }
}
function applyLanguage(id){
  id = LANGS[id] ? id : 'en';
  // Non-Latin scripts need their own keyboard
  // (and a Latin language can't be typed on a Russian/Greek/Arabic/Hindi keyboard)
  if (!LANG_LAYOUTS[id].includes(layoutId) && (LANGS[id].script || LAYOUTS[layoutId].lang)){ langId = id; applyLayout(LANG_LAYOUTS[id][0]); }
  langId = id;
  store.lang = langId; saveStore();
  $('#langSel').value = langId;
  refreshContent();
  buildKeyboard(kbEl);                 // key labels (shift, space, ...) follow the interface language
  setView(view);
}
/* Keyboards that type a language's accented letters directly */
const LANG_LAYOUTS = {es:['es'], fr:['fr'], de:['de'], pt:['br', 'pt'], it:['it'], ru:['ru'], el:['el'], ar:['ar'], hi:['hi'],
  en:Object.keys(LAYOUTS).filter(id => !LAYOUTS[id].lang)};
$('#langSel').innerHTML = Object.entries(LANGS).map(([id, l]) => `<option value="${id}">${esc(l.name)}</option>`).join('');
$('#langSel').value = langId;
$('#langSel').onchange = e => {
  applyLanguage(e.target.value); e.target.blur();
  const fits = LANG_LAYOUTS[langId].includes(layoutId);
  toast(t(fits ? 'set.practicing' : 'set.practicingSimpl', {lang:LANGS[langId].name, kb:layoutName(layoutId)}), fits ? 3500 : 7000);
};
function renderLayoutOptions(){
  $('#layoutSel').innerHTML = Object.keys(LAYOUTS).map(id => `<option value="${id}">${esc(layoutName(id))}</option>`).join('');
  $('#layoutSel').value = layoutId;
}
renderLayoutOptions();
$('#layoutSel').onchange = e => {
  applyLayout(e.target.value);
  toast(t('set.kbSet', {kb:layoutName(layoutId)}) + coupleMsg, coupleMsg ? 7000 : 4500);
  e.target.blur();
};
$('#detectBtn').onclick = async () => {
  const id = await detectLayout();
  if (!id) return toast(t('set.noDetect'));
  if (id !== layoutId) applyLayout(id);
  toast(t('set.detected', {kb:layoutName(id)}) + coupleMsg);
};
