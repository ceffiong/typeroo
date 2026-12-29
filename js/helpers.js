"use strict";
/* ---------- Helpers ---------- */
const $ = s => document.querySelector(s);
const rand = n => Math.floor(Math.random() * n);
const pick = a => a[rand(a.length)];
/* Capitalize, but fall back to a typeable letter (on AZERTY, É isn't typeable, so use E) */
const cap = w => { const f = w.charAt(0).toUpperCase(); return (typeable(f) ? f : adaptText(f) || f) + w.slice(1); };
const isLetter = c => /[\p{Ll}\p{Lo}\p{M}]/u.test(c);   // lower-case or caseless letters and vowel signs
const hasCase = c => c.toLowerCase() !== c.toUpperCase();
const keyInfo = ch => LAYOUT.charMap[ch] || null;                     // {code, shift}, direct keys only
/* Keystrokes needed for a character: one key, or an accent (dead) key followed by the letter */
function keySteps(ch){
  const direct = keyInfo(ch);
  if (direct) return [{...direct, ch}];
  const d = ch.normalize('NFD');
  if (d.length !== 2) return null;
  const deadCh = Object.keys(LAYOUT.dead).find(k => LAYOUT.dead[k] === d[1]);
  const dk = deadCh && keyInfo(deadCh), bk = keyInfo(d[0]);
  return dk && bk ? [{...dk, ch:deadCh, dead:true}, {...bk, ch:d[0]}] : null;
}
const lastStep = ch => { const s = keySteps(ch); return s ? s[s.length - 1] : null; };
const keyCode = ch => lastStep(ch)?.code || null;
const baseKey = ch => ch === ' ' ? 'space' : (lastStep(ch) ? LAYOUT.byCode[lastStep(ch).code][0] : ch.toLowerCase());
/* Accent-key composition while typing (e.g. ´ then e = é) */
let pendingDead = null;
function composeInput(typed){
  if (LAYOUT.dead[typed]){
    if (pendingDead){ pendingDead = null; return typed; }          // pressed twice: the accent itself
    pendingDead = typed; return null;
  }
  if (pendingDead){
    const c = (typed + LAYOUT.dead[pendingDead]).normalize('NFC');
    pendingDead = null;
    return c.length === 1 ? c : typed;
  }
  return typed;
}
/* Make any text typeable on the current keyboard: keep what it can type (directly or with an
   accent key), simplify the rest (é→e, ß→ss, curly quotes→straight), drop what's left. */
const SIMPLIFY = {'ß':'ss','ẞ':'SS','œ':'oe','Œ':'OE','æ':'ae','Æ':'AE','ø':'o','Ø':'O','«':'"','»':'"','“':'"','”':'"','„':'"',
  '‘':"'",'’':"'",'‚':"'",'–':'-','—':'-','…':'...','¿':'','¡':'','\u00a0':' '};
const typeable = ch => !!keySteps(ch);
function adaptText(text){
  let out = '';
  for (const ch of String(text).normalize('NFC').replace(/\s+/g, ' ')){
    if (typeable(ch)){ out += ch; continue; }
    let alt = SIMPLIFY[ch] ?? ch.normalize('NFD').replace(/\p{M}/gu, '');
    if ([...alt].every(typeable)) out += alt;
  }
  return out.replace(/ {2,}/g, ' ').trim();
}
let langId = 'en';
function refreshContent(){
  const L = LANGS[langId] || LANGS.en;
  WORDS = [...new Set(L.words.trim().split(/\s+/).map(adaptText).filter(w => w && !w.includes(' ')))];
  GAME_WORDS = [...new Set(WORDS.map(w => w.toLowerCase()).filter(w => /^[\p{Ll}\p{Lo}\p{M}]+$/u.test(w) && !w.includes('ß')))];
  SENTENCES = L.sentences.map(adaptText);
  PLACEMENT_TEXT = adaptText(L.placement);
  const dir = L.rtl ? 'rtl' : 'ltr';   // Arabic reads right to left
  ['#text', '#wgPrompt', '#wgInput', '#wgFeedback'].forEach(sel => { const el = document.querySelector(sel); if (el) el.dir = dir; });
  applyI18n();
}
function isRTL(){ return !!(LANGS[langId] || {}).rtl; }
{ // practice language: saved choice, else the browser language for new users, else English
  const nav = (typeof navigator !== 'undefined' && navigator.language || 'en').slice(0, 2);
  langId = LANGS[store.lang] ? store.lang : (!store.sessions.length && LANGS[nav]) ? nav : 'en';
  refreshContent();
}
const statKeyOfCode = code => code === 'Space' ? 'space' : LAYOUT.byCode[code]?.[0];
const needsShift = ch => !!keyInfo(ch)?.shift;
const fmtTime = s => `${Math.floor(s/60)}:${String(Math.floor(s%60)).padStart(2,'0')}`;
const keyLabel = k => k === 'space' ? t('k.space') : k.toUpperCase();
/* What the pressed key types on the chosen layout (by physical position), so the app's
   keyboard choice works even if the computer is set to a different layout. */
function typedChar(e){
  if (e.code === 'Space') return ' ';
  const k = LAYOUT.byCode[e.code];
  if (!k) return e.key && e.key.length === 1 ? e.key : null;
  let shift = e.shiftKey;
  if (hasCase(k[0]) && e.getModifierState && e.getModifierState('CapsLock')) shift = !shift;
  return shift ? k[1] : k[0];
}
function esc(s){ return String(s).replace(/[&<>"']/g, c => ({'&':'&amp;','<':'&lt;','>':'&gt;','"':'&quot;',"'":'&#39;'}[c])); }
