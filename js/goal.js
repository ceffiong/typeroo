"use strict";
/* ---------- Daily goal and streak ----------
   Minutes of typing are added up per calendar day (the person's own time zone): lessons, practice,
   tests, My text and every game count once they're finished. A day counts towards the streak once
   the goal was reached that day; raising the goal later doesn't take earlier days away. The streak
   is the run of such days ending today, or yesterday while today's goal is still open. */
const GOAL_CHOICES = [5, 10, 15, 20, 30];
const GOAL_KEEP_DAYS = 400;
const dayKey = (d = new Date()) => `${d.getFullYear()}-${String(d.getMonth() + 1).padStart(2, '0')}-${String(d.getDate()).padStart(2, '0')}`;
const goalMin = () => GOAL_CHOICES.includes(store.settings?.goal) ? store.settings.goal : 10;
function goalDays(){
  if (!store.days){   // first run: build the days from the saved sessions
    store.days = {};
    for (const s of store.sessions){
      const k = dayKey(new Date(s.t)), d = store.days[k] || (store.days[k] = {s:0});
      d.s = Math.min(86400, d.s + (s.sec || 0));
    }
    for (const d of Object.values(store.days)) if (d.s >= goalMin() * 60) d.ok = true;
    store.bestStreak = Math.max(store.bestStreak || 0, longestStreak());
  }
  return store.days;
}
function streakFrom(d, days){
  let n = 0;
  while (days[dayKey(d)]?.ok){ n++; d.setDate(d.getDate() - 1); }
  return n;
}
function currentStreak(){
  const days = goalDays(), d = new Date();
  if (!days[dayKey(d)]?.ok) d.setDate(d.getDate() - 1);
  return streakFrom(d, days);
}
function longestStreak(){
  const days = store.days || {};
  let best = 0;
  for (const k of Object.keys(days)) if (days[k].ok){
    const [y, m, dd] = k.split('-').map(Number);
    best = Math.max(best, streakFrom(new Date(y, m - 1, dd), days));
  }
  return best;
}
const todaySec = () => goalDays()[dayKey()]?.s || 0;

/* Add finished practice time; say so when it completes today's goal */
function logPractice(sec){
  sec = Math.round(Math.min(sec, 3600));
  if (!(sec > 0)) return;
  const days = goalDays(), k = dayKey(), d = days[k] || (days[k] = {s:0});
  d.s = Math.min(86400, d.s + sec);
  const cut = new Date(); cut.setDate(cut.getDate() - GOAL_KEEP_DAYS);
  for (const old of Object.keys(days)) if (old < dayKey(cut)) delete days[old];
  if (!d.ok && d.s >= goalMin() * 60){
    d.ok = true;
    const n = currentStreak();
    store.bestStreak = Math.max(store.bestStreak || 0, n);
    toast(n > 1 ? t('goal.metStreak', {n}) : t('goal.met'), 6000);
  }
  renderGoalBtn();
}
function setGoal(min){
  store.settings = {...(store.settings || {}), goal:min};
  const d = goalDays()[dayKey()];
  if (d && !d.ok && d.s >= min * 60){ d.ok = true; store.bestStreak = Math.max(store.bestStreak || 0, currentStreak()); }
  saveStore(); renderGoalBtn();
}

const fmtMin = sec => Math.floor(sec / 60);
function renderGoalBtn(){
  const b = $('#goalBtn'); if (!b) return;
  const g = goalMin(), s = todaySec(), f = Math.min(1, s / (g * 60)), n = currentStreak(), C = 2 * Math.PI * 7;
  b.innerHTML = `<svg viewBox="0 0 18 18" width="16" height="16" aria-hidden="true"><circle cx="9" cy="9" r="7" fill="none" stroke="var(--border)" stroke-width="3"/>
    <circle cx="9" cy="9" r="7" fill="none" stroke="${f >= 1 ? 'var(--good, #2e9d5b)' : 'var(--accent)'}" stroke-width="3" stroke-linecap="round"
      stroke-dasharray="${(f * C).toFixed(1)} ${C.toFixed(1)}" transform="rotate(-90 9 9)"/></svg><span>🔥 ${n}</span>`;
  b.title = t('goal.tip', {m:fmtMin(s), g, n});
  b.setAttribute('aria-label', b.title);
}

/* The goal window: today, the streak, the last two weeks, and the goal to pick */
function openGoal(){
  if (typeof pauseTyping === 'function') pauseTyping();
  if (typeof pauseArcade === 'function') pauseArcade();
  if (typeof pauseWordGame === 'function') pauseWordGame();
  const days = goalDays(), g = goalMin(), s = todaySec(), n = currentStreak();
  const fmt = new Intl.DateTimeFormat(langId, {weekday:'narrow'}), full = new Intl.DateTimeFormat(langId, {weekday:'long', day:'numeric', month:'short'});
  const cols = [];
  for (let i = 13; i >= 0; i--){
    const d = new Date(); d.setDate(d.getDate() - i);
    const day = days[dayKey(d)] || {s:0}, h = Math.max(day.s ? 6 : 0, Math.min(1, day.s / (g * 60)) * 100);
    cols.push(`<div class="gday${day.ok ? ' ok' : ''}${i === 0 ? ' today' : ''}" title="${esc(full.format(d))}: ${esc(t('goal.dayMin', {m:fmtMin(day.s)}))}">
      <div class="gbar"><div style="height:${h}%"></div></div><span>${esc(fmt.format(d))}</span></div>`);
  }
  openDialog({
    kind:'info',
    title:esc(t('goal.title')),
    sub:t('goal.sub'),
    tiles:[[t('goal.today'), `${fmtMin(s)}/${g}`, t('goal.min')],
           [t('goal.streak'), n, ''], [t('goal.best'), Math.max(store.bestStreak || 0, n), '']],
    msg:`<div class="gweek">${cols.join('')}</div>
      <div class="gpick"><span>${esc(t('goal.pick'))}</span><span class="seg">${GOAL_CHOICES.map(m =>
        `<button class="btn sm${m === g ? ' primary' : ''}" data-goal="${m}" type="button">${m} ${esc(t('goal.min'))}</button>`).join('')}</span></div>`,
    buttons:[{label:t('goal.close'), primary:true, fn:() => {}}],
  });
  $('#dialog').querySelectorAll('[data-goal]').forEach(el => el.onclick = () => { setGoal(+el.dataset.goal); openGoal(); });
}
document.addEventListener('click', e => { if (e.target.closest('#goalBtn')) openGoal(); });
renderGoalBtn();
/* The day can change while the page stays open */
document.addEventListener('visibilitychange', () => { if (!document.hidden) renderGoalBtn(); });
