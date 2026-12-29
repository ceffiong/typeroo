"use strict";
/* ---------- My text: practice your own words ---------- */
let customCur = null, mtEditing = null;
const cleanText = t => String(t).replace(/\r/g, '').replace(/[\t\n]+/g, ' ');
/* Words of a text: pieces between spaces with at least one letter or digit, so a lone "-" or "—" isn't a word */
const textWords = text => text.split(' ').filter(w => /[\p{L}\p{N}]/u.test(w));
function splitParts(text, max = 320){
  const sentences = text.split(/(?<=[.!?…])\s+/), parts = [];
  let cur = '';
  for (const sn of sentences){
    if ((cur + ' ' + sn).trim().length <= max){ cur = (cur + ' ' + sn).trim(); continue; }
    if (cur) parts.push(cur);
    if (sn.length <= max){ cur = sn; continue; }
    cur = '';
    for (const w of sn.split(' ')){            // very long sentence: break on words
      if ((cur + ' ' + w).trim().length > max && cur){ parts.push(cur); cur = w; } else cur = (cur + ' ' + w).trim();
    }
  }
  if (cur) parts.push(cur);
  return parts;
}
function simplifiedChars(text){
  const out = new Map();
  for (const ch of new Set(cleanText(text))){
    if (ch === ' ' || typeable(ch)) continue;
    out.set(ch, adaptText(ch));
  }
  return out;
}
function mtForm(){
  return {name:$('#mtName').value.trim(), lang:$('#mtLang').value, text:$('#mtText').value,
          mode:document.querySelector('input[name="mtMode"]:checked').value};
}
function mtUpdateInfo(){
  const raw = $('#mtText').value, clean = adaptText(cleanText(raw));
  if (!raw.trim()){ $('#mtInfo').textContent = ''; return; }
  const words = textWords(clean).length, simp = simplifiedChars(raw);
  let msg = tp('n.words', words) + ' · ' + tp('n.chars', clean.length);
  if (mtForm().mode === 'passage') msg += ' · ' + tp('n.parts', splitParts(clean).length);
  if (simp.size){
    const list = [...simp].slice(0, 8).map(([a, b]) => b ? `${a}→${b}` : t('mt.removed', {ch:a})).join(t('ls.sep'));
    msg += t('mt.endSentence') + tp('mt.simp', simp.size, {kb:layoutName(layoutId), list:list + (simp.size > 8 ? '…' : '')});
  }
  $('#mtInfo').textContent = msg;
}
function renderMyText(){
  $('#mtLang').innerHTML = Object.entries(LANGS).map(([id, l]) => `<option value="${id}">${esc(l.name)}</option>`).join('') + `<option value="other">${esc(t('mt.other'))}</option>`;
  if (!mtEditing){ $('#mtLang').value = langId; }
  $('#mtCancel').hidden = !mtEditing;
  $('#mtHeading').textContent = t(mtEditing ? 'mt.editHeading' : 'mt.heading');
  const list = (store.custom || []).slice().sort((a, b) => b.t - a.t);
  $('#mtList').innerHTML = list.length ? list.map(c => {
    const words = textWords(cleanText(c.text)).length;
    return `<div class="mt-item">
      <span class="nm"><b>${esc(c.name)}</b><span>${esc(LANGS[c.lang]?.name || t('mt.other'))} · ${esc(tp('n.words', words))} · ${esc(t(c.mode === 'words' ? 'mt.modeWords' : 'mt.modePassage'))}</span></span>
      <button class="btn sm primary" data-mt-play="${esc(c.id)}">${esc(t('btn.practice'))}</button>
      <button class="btn sm" data-mt-edit="${esc(c.id)}">${esc(t('btn.edit'))}</button>
      <button class="btn sm" data-mt-del="${esc(c.id)}" aria-label="${esc(t('mt.deleteLbl', {name:c.name}))}">✕</button></div>`;
  }).join('') : `<p class="note">${esc(t('mt.empty'))}</p>`;
  mtUpdateInfo();
}
function practiceCustom(item){
  const clean = adaptText(cleanText(item.text));
  if (!clean || item.mode === 'words' && !textWords(clean).length) return toast(t('mt.nothing'));
  customCur = {...item, parts:splitParts(clean), words:[...new Set(textWords(clean))], part:0};
  setView('custom');
}
function startCustom(sameText){
  const c = customCur;
  if (!c) return setView('mytext');
  const isWords = c.mode === 'words';
  $('#modeHead').innerHTML = `
    <button class="btn" data-back-mytext>← ${esc(t('btn.myTexts'))}</button>
    <h2>${esc(c.name)}</h2>
    <span class="chip">${esc(LANGS[c.lang]?.name || t('mt.other'))}</span>
    <span class="chip-label">${esc(isWords ? tp('mt.drillFrom', c.words.length) : t('mt.part', {n:c.part + 1, m:c.parts.length}))}</span>
    <span class="spacer"></span>
    <button class="btn" id="newText">${esc(t(isWords ? 'btn.newMix' : 'btn.restartPart'))}</button>`;
  $('#newText').onclick = () => startCustom(!isWords);
  let text;
  if (isWords){
    const n = Math.min(25, Math.max(8, c.words.length));
    text = sameText && session?.meta.mode === 'custom' ? session.text : Array.from({length:n}, () => pick(c.words)).join(' ');
  } else text = c.parts[c.part];
  startSession(text, {mode:'custom', name:c.name, label:t('mt.label', {name:c.name})});
}
function mtSave(practice){
  const f = mtForm();
  if (!adaptText(cleanText(f.text))) return toast(t('mt.needText'));
  const item = {id:mtEditing || String(Date.now()), name:f.name || cleanText(f.text).trim().slice(0, 30) + '…', lang:f.lang, mode:f.mode, text:f.text.slice(0, 20000), t:Date.now()};
  if (practice === 'try') return practiceCustom(item);
  store.custom = (store.custom || []).filter(c => c.id !== item.id);
  store.custom.push(item); saveStore();
  mtEditing = null; $('#mtName').value = ''; $('#mtText').value = '';
  practiceCustom(item);
}
$('#mtSave').onclick = () => mtSave();
$('#mtTry').onclick = () => mtSave('try');
$('#mtCancel').onclick = () => { mtEditing = null; $('#mtName').value = ''; $('#mtText').value = ''; renderMyText(); };
$('#mtText').addEventListener('input', mtUpdateInfo);
document.querySelectorAll('input[name="mtMode"]').forEach(r => r.addEventListener('change', mtUpdateInfo));
$('#mtList').addEventListener('click', e => {
  const b = e.target.closest('button'); if (!b) return;
  const find = id => (store.custom || []).find(c => c.id === id);
  if (b.dataset.mtPlay) practiceCustom(find(b.dataset.mtPlay));
  else if (b.dataset.mtEdit){
    const c = find(b.dataset.mtEdit); mtEditing = c.id;
    $('#mtName').value = c.name; $('#mtText').value = c.text; $('#mtLang').value = c.lang;
    document.querySelector(`input[name="mtMode"][value="${c.mode}"]`).checked = true;
    renderMyText(); $('#mtLang').value = c.lang;
  } else if (b.dataset.mtDel){
    const c = find(b.dataset.mtDel);
    if (confirm(t('mt.deleteConfirm', {name:c.name}))){ store.custom = store.custom.filter(x => x.id !== c.id); saveStore(); renderMyText(); }
  }
});
