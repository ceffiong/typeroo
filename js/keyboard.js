"use strict";
/* ---------- Keyboard ---------- */
function buildKeyboard(el){
  el.innerHTML = '';
  const L = LAYOUT, [num, top, home, bot] = L.rows, [cN, cT, cH, cB] = L.codes;
  const keys = (row, codes) => row.map((k, i) => ({code:codes[i], k}));
  const rows = L.iso ? [
    [...keys(num, cN), {code:'Backspace', l:t('kb.delete'), w:2}],
    [{code:'Tab', l:t('kb.tab'), w:1.5}, ...keys(top, cT), {code:'Enter', l:t('kb.return'), w:1.5}],
    [{code:'CapsLock', l:t('kb.caps'), w:1.8}, ...keys(home, cH), {code:'EnterLow', l:'', w:1.2}],
    [{code:'ShiftLeft', l:t('kb.shift'), w:1.3}, ...keys(bot, cB), {code:'ShiftRight', l:t('kb.shift'), w:2.7}],
  ] : [
    [...keys(num, cN), {code:'Backspace', l:t('kb.delete'), w:2}],
    [{code:'Tab', l:t('kb.tab'), w:1.5}, ...keys(top, cT).map((x, i, a) => i === a.length - 1 ? {...x, w:1.5} : x)],
    [{code:'CapsLock', l:t('kb.caps'), w:1.8}, ...keys(home, cH), {code:'Enter', l:t('kb.return'), w:2.2}],
    [{code:'ShiftLeft', l:t('kb.shift'), w:2.4}, ...keys(bot, cB), {code:'ShiftRight', l:t('kb.shift'), w:2.6}],
  ];
  rows.push([{gap:true, w:4}, {code:'Space', l:t('kb.space'), w:7}, {gap:true, w:4}]);
  for (const row of rows){
    const r = document.createElement('div'); r.className = 'kb-row';
    for (const spec of row){
      const d = document.createElement('div');
      d.style.flexGrow = spec.w || 1;
      if (spec.gap){ d.className = 'key gap'; r.appendChild(d); continue; }
      d.className = 'key'; d.dataset.key = spec.code;
      if (spec.l != null){ d.classList.add('mod'); d.textContent = spec.l; }
      else {
        const [b, sh] = spec.k;
        if (isLetter(b) && sh === b.toUpperCase()) d.textContent = sh;
        else d.innerHTML = (sh !== b ? `<span class="sh">${esc(sh)}</span>` : '') + `<span>${esc(b)}</span>`;
      }
      if (FINGER_CODE[spec.code]) d.dataset.f = FINGER_CODE[spec.code].f;
      if (spec.code === 'KeyF' || spec.code === 'KeyJ') d.classList.add('bump');
      r.appendChild(d);
    }
    el.appendChild(r);
  }
}
const kbEl = $('#keyboard');
buildKeyboard(kbEl);
const kbKey = k => kbEl.querySelector(`.key[data-key="${CSS.escape(k)}"]`);

/* ---------- Hands overlay ---------- */
const SVGNS = 'http://www.w3.org/2000/svg';
const HOME_KEYS = {L:['KeyA','KeyS','KeyD','KeyF'], R:['Semicolon','KeyL','KeyK','KeyJ']};   // pinky, ring, middle, index (physical)
const handsOn = () => store.settings?.hands !== false;
function drawHands(kb, step){
  const show = kb !== kbEl || handsOn();
  kb.classList.toggle('with-hands', show);
  let svg = kb.querySelector('svg.hands');
  if (!show){ svg?.remove(); return; }
  if (!svg){
    svg = document.createElementNS(SVGNS, 'svg');
    svg.setAttribute('class', 'hands'); svg.setAttribute('aria-hidden', 'true');
    kb.appendChild(svg);
  }
  const box = kb.getBoundingClientRect();
  if (!box.width) return;
  svg.setAttribute('width', box.width); svg.setAttribute('height', box.height);
  const kc = k => {
    const r = kb.querySelector(`.key[data-key="${CSS.escape(k)}"]`).getBoundingClientRect();
    return {x:r.left - box.left + r.width / 2, y:r.top - box.top + r.height / 2, w:r.width, h:r.height};
  };
  const f0 = kc('KeyF'), unit = f0.w, row = f0.h + 5, sp = kc('Space');
  let reach = null, thumb = null, shift = null;
  if (step){
    const code = step.code;
    if (code === 'Space') thumb = 'R';
    else if (FINGER_CODE[code]) reach = {...FINGER_CODE[code], key:code};
    if (step.shift){ const side = FINGER_CODE[code]?.hand === 'L' ? 'R' : 'L'; shift = {hand:side, key:side === 'L' ? 'ShiftLeft' : 'ShiftRight'}; }
  }
  // Finger widths and knuckle offsets (pinky is shortest, middle is longest)
  const FW = [.40, .46, .48, .48], KNUCKLE_DY = [-.32, -.08, 0, -.1], KNUCKLE_DX = [.3, .12, .05, -.05];
  const COL = ['var(--s1)', 'var(--s2)', 'var(--s3)', 'var(--s4)'];
  const OUT = 'var(--ink-3)', FILL = 'var(--surface-2)';
  const ln = (a, b, color, w, extra = '') =>
    `<line x1="${a.x}" y1="${a.y}" x2="${b.x}" y2="${b.y}" stroke="${color}" stroke-width="${w}" stroke-linecap="round" ${extra}/>`;
  const poly = (pts, color, r) =>
    `<polygon points="${pts.map(p => `${p.x},${p.y}`).join(' ')}" fill="${color}" stroke="${color}" stroke-width="${r * 2}" stroke-linejoin="round"/>`;
  let outline = '', fill = '', front = '';
  for (const hand of ['L', 'R']){
    const dir = hand === 'L' ? 1 : -1;   // toward the middle of the keyboard
    const homes = HOME_KEYS[hand].map(kc);
    const knuckles = homes.map((home, f) => ({x:home.x + dir * unit * KNUCKLE_DX[f], y:home.y + row * (1.68 + KNUCKLE_DY[f])}));
    const kP = knuckles[0], kI = knuckles[3], kM = knuckles[2];
    // Palm: wide at the knuckles, narrower at the wrist, rounded corners. Sits below the bottom row.
    const R = unit * .28, wristY = kM.y + row * 1.15;
    const palm = [
      {x:kP.x - dir * unit * .2, y:kP.y},
      {x:kI.x + dir * unit * .3, y:kI.y},
      {x:kI.x + dir * unit * .15, y:wristY},
      {x:kP.x + dir * unit * .15, y:wristY},
    ];
    outline += poly(palm, OUT, R + 1.5); fill += poly(palm, FILL, R);
    // Thumb rests on the space bar beside the index finger, angled inward
    const tb = {x:kI.x + dir * unit * .1, y:kI.y + row * .6};
    const tt = {x:kI.x + dir * unit * 1.05, y:sp.y - sp.h * .15};
    const tw = unit * .5;
    outline += ln(tb, tt, OUT, tw + 3); fill += ln(tb, tt, FILL, tw);
    if (thumb === hand) front += ln(tb, tt, 'var(--accent)', tw, 'opacity=".35"');
    front += `<circle cx="${tt.x}" cy="${tt.y}" r="${tw * .3}" fill="${OUT}" opacity=".8"/>`;
    if (thumb === hand) front += `<circle cx="${tt.x}" cy="${tt.y}" r="${unit * .3}" fill="none" stroke="var(--accent)" stroke-width="3"/>`;
    // Fingers
    knuckles.forEach((kn, f) => {
      const isReach = reach && reach.hand === hand && reach.f === f;
      const isShift = shift && shift.hand === hand && f === 0;
      const target = isReach ? kc(reach.key) : isShift ? kc(shift.key) : homes[f];
      const tip = {x:isShift ? target.x - dir * target.w * .15 : target.x, y:target.y + target.h * .3};
      const w = unit * FW[f];
      outline += ln(kn, tip, OUT, w + 3); fill += ln(kn, tip, FILL, w);
      if (isReach || isShift) front += ln(kn, tip, 'var(--accent)', w, 'opacity=".35"');
      front += `<circle cx="${tip.x}" cy="${tip.y}" r="${w * .32}" fill="${COL[f]}"/>`;
      if (isReach || isShift) front += `<circle cx="${tip.x}" cy="${tip.y}" r="${unit * .3}" fill="none" stroke="var(--accent)" stroke-width="3"/>`;
    });
  }
  svg.innerHTML = `<g opacity=".78">${outline}${fill}</g>${front}`;
}
const currentChar = () => session && !session.done && session.pos < session.text.length ? session.text[session.pos] : null;
/* The key to press next: for accented letters, the accent key first, then the letter */
function currentStep(){
  const ch = currentChar(); if (ch == null) return null;
  const steps = keySteps(ch); if (!steps) return null;
  return steps.length === 2 && !pendingDead ? steps[0] : steps[steps.length - 1];
}
function renderHandsBtn(){ $('#handsBtn').textContent = t(handsOn() ? 'btn.hide' : 'btn.show'); }
$('#handsBtn').onclick = () => {
  store.settings = {...(store.settings || {}), hands:!handsOn()}; saveStore();
  renderHandsBtn(); drawHands(kbEl, currentStep());
};
window.addEventListener('resize', () => { if (TYPING_VIEWS.includes(view)) drawHands(kbEl, currentStep()); });

const homeLabel = code => LAYOUT.byCode[code][0].toUpperCase();
function showHandGuide(){
  const d = $('#dialog');
  d.classList.add('wide');
  d.innerHTML = `
    <h2>${esc(t('hg.title'))}</h2>
    <div class="sub">${esc(t('hg.sub'))}</div>
    <div class="kb fingers" id="guideKb"></div>
    <div class="legend" style="margin-bottom:14px">
      <span><i style="background:color-mix(in srgb,var(--s1) 45%,var(--key))"></i>${esc(t('lg.pinky'))}</span>
      <span><i style="background:color-mix(in srgb,var(--s2) 45%,var(--key))"></i>${esc(t('lg.ring'))}</span>
      <span><i style="background:color-mix(in srgb,var(--s3) 45%,var(--key))"></i>${esc(t('lg.middle'))}</span>
      <span><i style="background:color-mix(in srgb,var(--s4) 50%,var(--key))"></i>${esc(t('lg.index'))}</span>
      <span><i style="background:var(--ink-3)"></i>${esc(t('lg.thumbs'))}</span>
    </div>
    <ul class="tips">
      <li>${tb('hg.t1', {f:homeLabel('KeyF'), j:homeLabel('KeyJ')})}</li>
      <li>${tb('hg.t2', {l:['KeyA','KeyS','KeyD','KeyF'].map(homeLabel).join(' '), r:['KeyJ','KeyK','KeyL','Semicolon'].map(homeLabel).join(' ')})}</li>
      ${['hg.t3', 'hg.t4', 'hg.t5', 'hg.t6', 'hg.t7', 'hg.t8'].map(k => `<li>${tb(k)}</li>`).join('')}
    </ul>
    <div class="actions"><button class="btn primary" data-close>${esc(t('btn.gotIt'))}</button></div>`;
  buildKeyboard($('#guideKb'));
  d.querySelector('[data-close]').onclick = closeModal;
  $('#modal').classList.add('open');
  requestAnimationFrame(() => { const g = $('#guideKb'); if (g) drawHands(g, null); });   // the dialog may have changed by then
}
$('#guideBtn').onclick = showHandGuide;

function highlightNext(){
  kbEl.querySelectorAll('.key.next').forEach(e => e.classList.remove('next'));
  const hint = $('#hint');
  if (!session || session.done || session.pos >= session.text.length){ hint.innerHTML = ''; drawHands(kbEl, null); return; }
  const ch = session.text[session.pos];
  const steps = keySteps(ch) || [], step = currentStep();
  drawHands(kbEl, step);
  const code = step?.code, fg = FINGER_CODE[code];
  if (code) kbKey(code)?.classList.add('next');
  const finger = code === 'Space' ? t('f.thumb') : fg ? t(`f.${fg.hand}${fg.f}`) : '';
  let shiftTxt = '';
  if (step?.shift){
    const side = fg?.hand === 'L' ? 'R' : 'L';
    kbKey(side === 'L' ? 'ShiftLeft' : 'ShiftRight')?.classList.add('next');
    shiftTxt = esc(t(side === 'L' ? 'h.shiftL' : 'h.shiftR'));
  }
  const shown = ch === ' ' ? t('k.space') : ch;
  const lead = session.pos === 0 && !session.start && !session.locked ? esc(t('h.ready')) + ' ' : '';
  const b = x => `<b>${esc(x)}</b>`;
  if (steps.length === 2){
    hint.innerHTML = pendingDead
      ? esc(t('h.accent2', {b:'\u0001b', f:finger, s:'\u0001s', ch:'\u0001c'})).replace('\u0001b', b(steps[1].ch)).replace('\u0001s', shiftTxt).replace('\u0001c', b(ch))
      : lead + esc(t('h.accent', {ch:'\u0001c', d:'\u0001d', f:finger, s:'\u0001s', b:'\u0001b'})).replace('\u0001c', b(ch)).replace('\u0001d', b(steps[0].ch)).replace('\u0001s', shiftTxt).replace('\u0001b', b(steps[1].ch));
    return;
  }
  hint.innerHTML = lead + esc(t('h.next', {k:'\u0001k', f:finger, s:'\u0001s'})).replace('\u0001k', b(shown)).replace('\u0001s', shiftTxt);
}
function flashKey(k, wrong){
  const el = kbKey(k); if (!el) return;
  el.classList.add('pressed'); if (wrong) el.classList.add('wrong');
  setTimeout(() => el.classList.remove('pressed', 'wrong'), 140);
}
