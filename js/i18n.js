"use strict";
function t(key, vars){
  let s = (I18N[langId] && I18N[langId][key]) ?? I18N.en[key] ?? key;
  if (vars) s = s.replace(/\{(\w+)\}/g, (m, k) => vars[k] ?? m);
  return s;
}
/* A count with the right plural form: key.one, key.few, key.many, ... as the language needs, else key.other */
function tp(key, n, vars){
  const lang = I18N[langId]?.[`${key}.other`] != null ? langId : 'en';   // use one language's forms, never a mix
  const cat = new Intl.PluralRules(lang).select(n);
  return t(I18N[lang][`${key}.${cat}`] != null ? `${key}.${cat}` : `${key}.other`, {n, ...vars});
}
/* A translation as HTML: escaped, with **bold** marking the words to emphasize */
const tb = (key, vars) => esc(t(key, vars)).replace(/\*\*(.+?)\*\*/g, '<b>$1</b>');
/* Update every static label tagged with data-i18n, and set reading direction for Arabic */
function applyI18n(){
  document.documentElement.lang = langId;
  document.querySelectorAll('[data-i18n]').forEach(el => { el.textContent = t(el.dataset.i18n); });
  document.querySelectorAll('[data-i18n-ph]').forEach(el => { el.placeholder = t(el.dataset.i18nPh); });
  if (typeof renderLayoutOptions === 'function') renderLayoutOptions();
  if (typeof renderThemeBtn === 'function') renderThemeBtn();
  if (typeof renderGoalBtn === 'function') renderGoalBtn();
  document.querySelectorAll('[data-i18n-title]').forEach(el => { el.title = t(el.dataset.i18nTitle); });
  const hb = document.querySelector('#handsBtn');
  if (hb) hb.textContent = t(store.settings?.hands !== false ? 'btn.hide' : 'btn.show');
  const dir = isRTL() ? 'rtl' : 'ltr';
  ['#view-games', '#view-arcade .mode-head', '#view-arcade .hud', '#arcOverlay', '#view-arcade .legend',
   '#view-word .mode-head', '#view-word .hud', '#wgOverlay', '#wgLegend', '#dialog', '#modeHead', '#hint', '#view-type .stats']
    .forEach(sel => document.querySelectorAll(sel).forEach(el => { el.dir = dir; }));
}
