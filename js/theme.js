"use strict";
/* Light/dark theme: Auto follows the system; Light and Dark override it. Saved per browser, not in backups.
   index.html applies the saved choice in <head> before the page draws, so there is no flash.
   Used by the app and by the plain text pages (which have no translations, so labels fall back to English). */
const THEME_KEY = 'typeroo-theme', THEMES = ['auto', 'light', 'dark'];
const THEME_ICON = {auto:'◐', light:'☀︎', dark:'☾'};
const THEME_EN = {auto:'Auto', light:'Light', dark:'Dark', tip:'Color theme: Auto follows your system setting'};
const themeText = k => typeof t === 'function' ? t('th.' + k) : THEME_EN[k];
function getTheme(){ try { const v = localStorage.getItem(THEME_KEY); return THEMES.includes(v) ? v : 'auto'; } catch(e){ return 'auto'; } }
function isDarkTheme(){ const v = getTheme(); return v === 'dark' || (v === 'auto' && matchMedia('(prefers-color-scheme: dark)').matches); }
function renderThemeBtn(){
  const b = document.getElementById('themeBtn'); if (!b) return;
  const v = getTheme();
  b.textContent = THEME_ICON[v] + ' ' + themeText(v);
  b.title = themeText('tip');
  b.setAttribute('aria-label', themeText('tip') + ': ' + themeText(v));
}
function setTheme(v){
  try { if (v === 'auto') localStorage.removeItem(THEME_KEY); else localStorage.setItem(THEME_KEY, v); } catch(e) {}
  if (v === 'auto') delete document.documentElement.dataset.theme; else document.documentElement.dataset.theme = v;
  renderThemeBtn();
  themeChanged();
}
/* Parts of the app that copy colors when they draw */
function themeChanged(){
  if (typeof view === 'undefined') return;
  if (view === 'progress' && typeof renderProgress === 'function') renderProgress();
  if (view === 'arcade' && typeof arc !== 'undefined' && arc && typeof arcadeColors === 'function'){ arc.c = arcadeColors(); if (typeof drawArcade === 'function') drawArcade(); }
}
matchMedia('(prefers-color-scheme: dark)').addEventListener('change', () => { if (getTheme() === 'auto') themeChanged(); });
document.addEventListener('click', e => {
  if (!e.target.closest('#themeBtn')) return;
  setTheme(THEMES[(THEMES.indexOf(getTheme()) + 1) % THEMES.length]);
});
renderThemeBtn();
