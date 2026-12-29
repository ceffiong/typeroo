"use strict";
/* ---------- Backup card (Progress page): export, import, undo import ---------- */
const UNDO_KEY = STORE_KEY + '-before-import';
const hasUndo = () => { try { return !!localStorage.getItem(UNDO_KEY); } catch(e) { return false; } };

function backupCardHTML(){
  return `<div class="card section" id="backupCard">
    <h3>${esc(t('b.title'))}</h3>
    <p class="note">${esc(t('b.note'))}</p>
    <div class="actions" style="justify-content:flex-start">
      <button class="btn" id="exportBtn">${esc(t('b.export'))}</button>
      <button class="btn" id="importBtn">${esc(t('b.import'))}</button>
      <button class="btn" id="undoImportBtn"${hasUndo() ? '' : ' hidden'}>${esc(t('b.undo'))}</button>
      <input type="file" id="importFile" accept=".json,application/json" hidden>
    </div>
  </div>`;
}

function exportBackup(){
  const blob = new Blob([backupJSON()], {type:'application/json'});
  const a = document.createElement('a');
  a.href = URL.createObjectURL(blob);
  a.download = `keystride-backup-${new Date().toISOString().slice(0, 10)}.json`;
  document.body.appendChild(a); a.click(); a.remove();
  setTimeout(() => URL.revokeObjectURL(a.href), 1000);
  toast(t('b.exported'));
}

/* Put a whole new store in place and bring every screen in line with it */
function replaceStore(next){
  // a backup without a keyboard or language (an older one, say) keeps the ones in use now
  const lay = LAYOUTS[next.layout] ? next.layout : layoutId, lang = LANGS[next.lang] ? next.lang : langId;
  store = {...next, layout:lay, lang};
  saveStore();
  applyLayout(lay);                    // rebuilds lessons, keyboard, lesson list
  if (lang !== langId) applyLanguage(lang);
  renderHandsBtn();
  if (view !== 'progress') setView('progress'); else renderProgress();
}

const summary = d => {
  const passed = Object.values(d.profiles).reduce((a, p) => a + Object.values(p.lessons).filter(l => l.done).length, 0);
  return {sessions:d.sessions.length, passed, texts:(d.custom || []).length};
};

async function importBackup(file){
  let next;
  try { next = cleanStore(JSON.parse(await file.text())); }
  catch(e){ toast(t('b.bad'), 6000); return; }
  const n = summary(next), cur = summary(store);
  openDialog({
    title:esc(t('b.confirm')),
    sub:file.name,
    tiles:[[t('p.sessions'), n.sessions, ''], [t('b.lessons'), n.passed, ''], [t('b.texts'), n.texts, '']],
    missed:null,
    msg:esc(t('b.replaceMsg', {s:cur.sessions, l:cur.passed, x:cur.texts})),
    buttons:[{label:t('btn.cancel'), fn:() => {}},
             {label:t('b.replace'), primary:true, fn:() => {
               try { localStorage.setItem(UNDO_KEY, JSON.stringify(store)); } catch(e) {}
               replaceStore(next);
               toast(t('b.imported'));
             }}],
  });
}

function undoImport(){
  let prev = null;
  try { prev = JSON.parse(localStorage.getItem(UNDO_KEY)); } catch(e) {}
  if (!prev){ toast(t('b.noUndo')); return; }
  replaceStore(migrateStore(prev));
  try { localStorage.removeItem(UNDO_KEY); } catch(e) {}
  renderProgress();
  toast(t('b.undone'));
}

function wireBackup(){
  $('#exportBtn').onclick = exportBackup;
  $('#importBtn').onclick = () => $('#importFile').click();
  $('#importFile').onchange = e => { const f = e.target.files[0]; e.target.value = ''; if (f) importBackup(f); };
  $('#undoImportBtn').onclick = undoImport;
}
