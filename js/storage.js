"use strict";
/* ---------- Storage ---------- */
const STORE_KEY = 'typeroo-v1';
const OLD_STORE_KEY = 'keystride-v1';   // the app's earlier name: progress saved under it is picked up once
function migrateStore(d){
  if (!d || !Array.isArray(d.sessions)) d = {sessions:[]};
  d.profiles = d.profiles || {};
  if (d.keyStats || d.lessons){   // migrate pre-layout data into the US QWERTY profile
    d.profiles.us = d.profiles.us || {keyStats:d.keyStats || {}, lessons:d.lessons || {}, lastLesson:d.lastLesson || 0, placement:d.placement};
    delete d.keyStats; delete d.lessons; delete d.lastLesson; delete d.placement;
  }
  return d;
}
function loadStore(){
  let d = null;
  try { d = JSON.parse(localStorage.getItem(STORE_KEY) ?? localStorage.getItem(OLD_STORE_KEY)); } catch(e) {}
  return migrateStore(d);
}
let store = loadStore();
/* Saving can fail (storage full, or turned off by the browser). Say so once, instead of losing progress silently. */
let saveFailed = false;
function saveStore(){
  try { localStorage.setItem(STORE_KEY, JSON.stringify(store)); saveFailed = false; }
  catch(e){
    if (saveFailed) return;
    saveFailed = true;
    if (typeof toast === 'function') toast(t('b.saveFail'), 10000);
  }
}

/* ---------- Backups: export and import ----------
   An imported file is rebuilt field by field: only known fields with the right types are kept,
   so a damaged or hand-edited file can't break the app or inject markup. */
const BACKUP_APP = 'typeroo', OLD_BACKUP_APPS = ['keystride'];
function backupJSON(){
  return JSON.stringify({app:BACKUP_APP, version:1, exported:new Date().toISOString(), data:store}, null, 1);
}
function cleanStore(raw){
  const isObj = v => !!v && typeof v === 'object' && !Array.isArray(v);
  const num = (v, min = 0, max = 1e9) => typeof v === 'number' && isFinite(v) ? Math.min(max, Math.max(min, v)) : null;
  const str = (v, max = 200) => typeof v === 'string' ? v.slice(0, max) : '';
  const d0 = isObj(raw) && (raw.app === BACKUP_APP || OLD_BACKUP_APPS.includes(raw.app)) && isObj(raw.data) ? raw.data : raw;
  if (!isObj(d0) || !Array.isArray(d0.sessions)) throw new Error('not-backup');
  const d = migrateStore(JSON.parse(JSON.stringify(d0)));
  const out = {profiles:{}, games:{}, custom:[]};
  out.sessions = d.sessions.filter(s => isObj(s) && [s.t, s.wpm, s.acc, s.sec].every(v => num(v) !== null))
    .slice(-500).map(s => ({t:s.t, mode:str(s.mode, 30), label:str(s.label), wpm:num(s.wpm, 0, 1000), acc:num(s.acc, 0, 100), sec:num(s.sec),
      ...(Number.isInteger(s.lesson) && s.lesson >= 0 && s.lesson < 100 && LAYOUTS[s.layout] ? {lesson:s.lesson, layout:s.layout} : {}),
      ...(typeof s.name === 'string' && s.name ? {name:str(s.name, 60)} : {}),
      ...([1, 3, 5].includes(s.min) ? {min:s.min, extras:s.extras === true} : {})}));
  for (const [id, p] of Object.entries(isObj(d.profiles) ? d.profiles : {})){
    if (!LAYOUTS[id] || !isObj(p)) continue;
    const prof = out.profiles[id] = {keyStats:{}, lessons:{}, lastLesson:Math.round(num(p.lastLesson, 0, 99) || 0)};
    for (const [k, st] of Object.entries(isObj(p.keyStats) ? p.keyStats : {}))
      if ([...k].length <= 2 || k === 'space') if (isObj(st) && num(st.h) !== null && num(st.m) !== null) prof.keyStats[k] = {h:num(st.h), m:num(st.m)};
    for (const [i, L] of Object.entries(isObj(p.lessons) ? p.lessons : {}))
      if (/^\d{1,2}$/.test(i) && isObj(L)) prof.lessons[i] = {bestWpm:num(L.bestWpm, 0, 1000) || 0, bestAcc:num(L.bestAcc, 0, 100) || 0, done:L.done === true, ...(L.placed === true ? {placed:true} : {})};
    if (isObj(p.placement) && num(p.placement.lesson, 0, 99) !== null)
      prof.placement = {t:num(p.placement.t) || 0, lesson:Math.round(p.placement.lesson), wpm:num(p.placement.wpm, 0, 1000) || 0, acc:num(p.placement.acc, 0, 100) || 0};
  }
  const GAME_IDS = ['meteor', 'balloons', 'race', 'sprint', 'hurdles', 'unscramble', 'recall', 'perfect'];
  for (const id of GAME_IDS){
    const g = isObj(d.games) && d.games[id];
    if (isObj(g)) out.games[id] = {best:num(g.best) || 0, played:Math.round(num(g.played) || 0), wins:Math.round(num(g.wins) || 0)};
  }
  const ids = new Set();
  for (const c of Array.isArray(d.custom) ? d.custom.slice(0, 200) : []){
    if (!isObj(c) || !str(c.text, 20000).trim()) continue;
    let id = /^[\w-]{1,40}$/.test(c.id) && !ids.has(c.id) ? c.id : '';
    while (!id || ids.has(id)) id = String(Date.now()) + '-' + ids.size;
    ids.add(id);
    out.custom.push({id, name:str(c.name, 60) || 'Untitled', lang:LANGS[c.lang] ? c.lang : 'other',
      mode:c.mode === 'words' ? 'words' : 'passage', text:str(c.text, 20000), t:num(c.t) || Date.now()});
  }
  if (LAYOUTS[d.layout]) out.layout = d.layout;
  if (LANGS[d.lang]) out.lang = d.lang;
  if (isObj(d.settings)){
    const st = {};
    if (typeof d.settings.hands === 'boolean') st.hands = d.settings.hands;
    const ts = d.settings.test;
    if (isObj(ts) && [1, 3, 5].includes(ts.min)) st.test = {min:ts.min, extras:ts.extras === true};
    if ([5, 10, 15, 20, 30].includes(d.settings.goal)) st.goal = d.settings.goal;
    if (Object.keys(st).length) out.settings = st;
  }
  if (isObj(d.tests)) for (const [k, g] of Object.entries(d.tests))
    if (/^[135]p?$/.test(k) && isObj(g)) (out.tests ||= {})[k] = {best:num(g.best, 0, 1000) || 0, played:Math.round(num(g.played) || 0)};
  if (ids.has(d.gameSource)) out.gameSource = d.gameSource;
  if (isObj(d.days)) for (const [k, v] of Object.entries(d.days).slice(-1000))
    if (/^\d{4}-\d\d-\d\d$/.test(k) && isObj(v) && num(v.s) !== null) (out.days ||= {})[k] = {s:Math.round(num(v.s, 0, 86400)), ...(v.ok === true ? {ok:true} : {})};
  if (num(d.bestStreak, 0, 1e5)) out.bestStreak = Math.round(d.bestStreak);
  out.onboarded = true;
  return out;
}

let layoutId = LAYOUTS[store.layout] ? store.layout : 'us';
let LAYOUT = prepareLayout(layoutId);
let LESSONS = buildLessons();
/* Per-keyboard progress: key stats, lesson progress and placement differ by layout */
const P = () => store.profiles[layoutId] || (store.profiles[layoutId] = {keyStats:{}, lessons:{}, lastLesson:0});
