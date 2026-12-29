"use strict";
/* ---------- Arcade games (canvas) ---------- */
const ARCADE = {
  meteor:  {title:'Meteor Shower', lives:3, desc:'Type each falling word before it hits the ground.',
            help:'Start typing a word to lock onto it, then finish it to blast it. Each level makes the words longer and faster. You have 3 lives.'},
  balloons:{title:'Balloon Pop', lives:5, desc:'Type the letter on a balloon to pop it.',
            help:'Pop each balloon before it floats off the top. If two balloons share a letter, the higher one pops first. You have 5 lives.'},
  hurdles: {title:'Hurdle Dash', lives:3, desc:'Type the label on each hurdle to jump it.',
            help:'Your runner never stops. Type the label on the next hurdle before you reach it and you will leap over. Labels grow from single letters into words. You have 3 lives.'},
};
let arc = null, arcType = 'meteor', arcRAF = 0;
const ARC_FONT = '600 20px ui-monospace,SFMono-Regular,Menlo,Consolas,monospace';

function learnedLetters(){
  const done = Object.keys(P().lessons).filter(k => P().lessons[k].done).map(Number);
  const idx = Math.min(13, Math.max(4, P().lastLesson || 0, ...done));
  return [...new Set([...LESSONS[idx].keys].filter(isLetter))];
}
function stopArcade(){
  cancelAnimationFrame(arcRAF);
  if (arc && arc.state === 'play') arc.state = 'stopped';
}
function showOverlay(html){ const o = $('#arcOverlay'); o.innerHTML = `<div>${html}</div>`; o.style.display = 'grid'; }
function hideOverlay(){ $('#arcOverlay').style.display = 'none'; }

function arcadeColors(){
  const cs = getComputedStyle(document.documentElement), col = n => cs.getPropertyValue(n).trim();
  return {ink:col('--ink'), ink3:col('--ink-3'), surface:col('--surface'), surface2:col('--surface-2'), border:col('--border'),
    accent:col('--accent'), bad:col('--bad'), s:[col('--s1'), col('--s2'), col('--s3'), col('--s4')]};
}
function startArcade(type){
  stopArcade();
  arcType = type;
  const G = ARCADE[type];
  const letters = learnedLetters();
  $('#arcTitle').textContent = t(type + '.title');
  const srcName = gameSource() && type !== 'balloons' ? t('g.yourWords', {name:gameSource().name}) : '';
  $('#arcDesc').textContent = (type === 'balloons' ? t('g.letters', {list:letters.join(' ').toUpperCase()}) : t(type + '.short')) + srcName;
  const cv = $('#arcCanvas'), dpr = window.devicePixelRatio || 1;
  const w = cv.clientWidth || 800, h = cv.clientHeight || 440;
  cv.width = w * dpr; cv.height = h * dpr;
  const ctx = cv.getContext('2d'); ctx.setTransform(dpr, 0, 0, dpr, 0, 0);
  pendingDead = null;
  arc = {type, ctx, w, h, letters, c:arcadeColors(),
    items:[], particles:[], score:0, lives:G.lives, level:1, combo:0, bestCombo:0, cleared:0,
    keystrokes:0, errors:0, chars:0, hits:{}, miss:{}, state:'ready', spawnT:0.4, playTime:0, last:0,
    target:null, banner:null, flash:0, clock:0, jumpT:0,
    city:Array.from({length:Math.ceil(w / 38)}, (_, i) => ({x:i * 38 + rand(6), w:26 + rand(10), h:14 + rand(26)})),
    stars:Array.from({length:40}, () => ({x:Math.random() * w, y:Math.random() * (h - 80), r:Math.random() * 1.4 + .4}))};
  renderHud();
  showOverlay(`<h3>${esc(t(type + '.title'))}</h3><p>${esc(t(type + '.help'))}</p><p><b>${esc(t('o.start'))}</b></p>`);
  drawArcade();
}
function resumeArcade(){
  hideOverlay(); arc.state = 'play'; arc.last = 0;
  arcRAF = requestAnimationFrame(arcLoop);
}
function pauseArcade(){
  if (!arc || arc.state !== 'play') return;
  arc.state = 'paused'; cancelAnimationFrame(arcRAF);
  showOverlay(`<h3>${esc(t('o.paused'))}</h3><p><b>${esc(t('o.resume'))}</b></p>`);
}
window.addEventListener('blur', pauseArcade);
document.addEventListener('visibilitychange', () => { if (document.hidden) pauseArcade(); });

function renderHud(){
  if (!arc) return;
  $('#hScore').textContent = arc.score;
  $('#hLevel').textContent = arc.level;
  $('#hLives').textContent = arc.lives > 0 ? '❤️'.repeat(arc.lives) : '—';
  $('#hCombo').textContent = arc.combo ? `×${arc.combo}` : '0';
  $('#hBest').textContent = Math.max(gameStore(arc.type).best, arc.score);
}

function arcadeKey(e){
  if (e.ctrlKey || e.metaKey || e.altKey) return;
  if (e.key === 'Escape'){ e.preventDefault(); startArcade(arcType); return; }
  const typed = typedChar(e);
  if (typed == null || !arc) return;
  e.preventDefault();
  if (arc.state !== 'play'){
    if (typed === ' ' && (arc.state === 'ready' || arc.state === 'paused')) resumeArcade();
    return;
  }
  if (typed === ' ') return;
  const composed = composeInput(typed);
  if (composed == null) return;
  arc.keystrokes++;
  const k = composed.toLowerCase();
  ARC_IMPL[arc.type].key(k);
  renderHud();
}
function arcHit(k){ arc.hits[k] = (arc.hits[k] || 0) + 1; arc.chars++; }
function arcMiss(expected){
  arc.errors++; arc.combo = 0;
  if (expected) arc.miss[expected] = (arc.miss[expected] || 0) + 1;
}
function burst(x, y, color, n = 18){
  for (let i = 0; i < n; i++){
    const a = Math.random() * Math.PI * 2, s = 60 + Math.random() * 160;
    arc.particles.push({x, y, vx:Math.cos(a) * s, vy:Math.sin(a) * s, life:.7 + Math.random() * .4, color});
  }
}
function scored(points, x, y, color){
  arc.combo++; arc.bestCombo = Math.max(arc.bestCombo, arc.combo); arc.cleared++;
  arc.score += points;
  burst(x, y, color);
  const per = {meteor:8, balloons:12, hurdles:10}[arc.type];
  if (arc.cleared % per === 0){ arc.level++; arc.banner = {text:t('a.level', {n:arc.level}), t:1.6}; }
}
function loseLife(x, y){
  arc.lives--; arc.combo = 0; arc.flash = .35;
  burst(x, y, arc.c.bad, 10);
  if (arc.lives <= 0) arcadeOver();
}

/* Meteor Shower */
function spawnMeteor(){
  const L = arc.level;
  const minLen = L <= 2 ? 2 : 3, maxLen = L <= 2 ? 4 : L <= 4 ? 6 : L <= 6 ? 8 : 12;
  const firsts = new Set(arc.items.map(i => i.word[0]));
  const all = gameWords();
  let word = null;
  for (let t = 0; t < 30 && !word; t++){
    const w = pick(all);
    if (w.length >= minLen && w.length <= maxLen && !firsts.has(w[0])) word = w;
  }
  for (let t = 0; t < 30 && !word; t++){ const w = pick(all); if (!firsts.has(w[0])) word = w; }   // short custom lists
  if (!word) return;
  arc.ctx.font = ARC_FONT;
  const width = arc.ctx.measureText(word).width;
  arc.items.push({word, typed:0, width, x:16 + Math.random() * Math.max(1, arc.w - 32 - width), y:-10, v:.85 + Math.random() * .3});
}
function meteorKey(k){
  let t = arc.target;
  if (!t){
    t = arc.items.filter(i => i.word[0] === k).sort((a, b) => b.y - a.y)[0];
    if (!t){ arcMiss(null); return; }
    arc.target = t;
  }
  const expected = t.word[t.typed];
  if (k !== expected){ arcMiss(expected); return; }
  arcHit(expected); t.typed++;
  if (t.typed === t.word.length){
    arc.items.splice(arc.items.indexOf(t), 1); arc.target = null;
    scored(t.word.length * 10 * (1 + Math.floor(arc.combo / 5)), t.x + t.width / 2, t.y, arc.c.s[1]);
  }
}
function updateMeteor(dt){
  arc.spawnT -= dt;
  if (arc.spawnT <= 0){ spawnMeteor(); arc.spawnT = Math.max(.9, 2.8 - arc.level * .2) * (.8 + Math.random() * .4); }
  const speed = 30 + arc.level * 7, ground = arc.h - 40;
  for (const m of [...arc.items]){
    m.y += speed * m.v * dt;
    if (m.y >= ground){
      arc.items.splice(arc.items.indexOf(m), 1);
      if (arc.target === m) arc.target = null;
      loseLife(m.x + m.width / 2, ground);
      if (arc.state !== 'play') return;
    }
  }
}
function drawMeteor(){
  const {ctx, w, h, c} = arc, ground = h - 40;
  for (const s of arc.stars){ ctx.globalAlpha = .35; ctx.fillStyle = c.ink3; ctx.beginPath(); ctx.arc(s.x, s.y, s.r, 0, 7); ctx.fill(); }
  ctx.globalAlpha = 1;
  ctx.fillStyle = c.surface2;
  for (const b of arc.city) ctx.fillRect(b.x, ground - b.h, b.w, b.h);
  ctx.fillRect(0, ground, w, h - ground);
  ctx.font = ARC_FONT; ctx.textBaseline = 'middle';
  for (const m of arc.items){
    const cx = m.x + m.width / 2;
    const g = ctx.createLinearGradient(cx, m.y - 56, cx, m.y - 14);
    g.addColorStop(0, 'transparent'); g.addColorStop(1, c.s[1]);
    ctx.strokeStyle = g; ctx.lineWidth = 6; ctx.lineCap = 'round';
    ctx.beginPath(); ctx.moveTo(cx, m.y - 56); ctx.lineTo(cx, m.y - 16); ctx.stroke();
    ctx.fillStyle = c.s[1]; ctx.beginPath(); ctx.arc(cx, m.y - 14, 7, 0, 7); ctx.fill();
    if (m === arc.target){
      ctx.fillStyle = c.accent; ctx.globalAlpha = .18;
      roundRect(ctx, m.x - 6, m.y - 2, m.width + 12, 26, 6); ctx.fill(); ctx.globalAlpha = 1;
    }
    drawProgressText(ctx, m.word, m.typed, m.x, m.y + 11, m.width, c);
  }
}

/* Balloon Pop */
function spawnBalloon(){
  const onScreen = new Set(arc.items.map(b => b.ch));
  let ch = pick(arc.letters);
  for (let t = 0; t < 8 && onScreen.has(ch); t++) ch = pick(arc.letters);
  arc.items.push({ch, bx:34 + Math.random() * (arc.w - 68), y:arc.h + 36, v:.85 + Math.random() * .3,
    phase:Math.random() * 6, color:arc.c.s[rand(4)]});
}
function balloonKey(k){
  const b = arc.items.filter(i => i.ch === k).sort((a, b2) => a.y - b2.y)[0];
  if (!b){ arcMiss(null); return; }
  arcHit(k);
  arc.items.splice(arc.items.indexOf(b), 1);
  scored(10 * (1 + Math.floor(arc.combo / 10)), b.x, b.y, b.color);
}
function updateBalloons(dt){
  arc.spawnT -= dt;
  if (arc.spawnT <= 0){ spawnBalloon(); arc.spawnT = Math.max(.5, 1.7 - arc.level * .12) * (.75 + Math.random() * .5); }
  const speed = 38 + arc.level * 8;
  for (const b of [...arc.items]){
    b.y -= speed * b.v * dt;
    b.x = b.bx + Math.sin(arc.clock * 1.8 + b.phase) * 8;
    if (b.y < -40){
      arc.items.splice(arc.items.indexOf(b), 1);
      arc.miss[b.ch] = (arc.miss[b.ch] || 0) + 1;
      loseLife(b.x, 10);
      if (arc.state !== 'play') return;
    }
  }
}
function drawBalloons(){
  const {ctx, c} = arc;
  ctx.textAlign = 'center'; ctx.textBaseline = 'middle'; ctx.font = '700 22px -apple-system,BlinkMacSystemFont,sans-serif';
  for (const b of arc.items){
    ctx.strokeStyle = c.ink3; ctx.lineWidth = 1;
    ctx.beginPath(); ctx.moveTo(b.x, b.y + 28);
    ctx.quadraticCurveTo(b.x + 6, b.y + 44, b.x - 2, b.y + 60); ctx.stroke();
    ctx.fillStyle = b.color;
    ctx.beginPath(); ctx.moveTo(b.x - 5, b.y + 31); ctx.lineTo(b.x + 5, b.y + 31); ctx.lineTo(b.x, b.y + 25); ctx.fill();
    ctx.beginPath(); ctx.ellipse(b.x, b.y, 22, 27, 0, 0, 7); ctx.fill();
    ctx.fillStyle = 'rgba(255,255,255,.35)';
    ctx.beginPath(); ctx.ellipse(b.x - 8, b.y - 10, 5, 8, -.5, 0, 7); ctx.fill();
    ctx.lineWidth = 3; ctx.strokeStyle = 'rgba(0,0,0,.35)'; ctx.strokeText(b.ch, b.x, b.y + 1);
    ctx.fillStyle = '#fff'; ctx.fillText(b.ch, b.x, b.y + 1);
  }
  ctx.textAlign = 'left';
}

/* Hurdle Dash */
const RUNNER_X = 110, JUMP = .55;
function hurdleLabel(){
  const L = arc.level, set = new Set(arc.letters);
  if (L <= 2) return pick(arc.letters);
  const [a, b] = L <= 4 ? [2, 3] : L <= 6 ? [3, 5] : [4, 7];
  const custom = gameSource();
  const pool = gameWords().filter(w => w.length >= a && w.length <= b && (custom || [...w].every(c => set.has(c))));
  return pool.length ? pick(pool) : Array.from({length:a}, () => pick(arc.letters)).join('');
}
const hurdleSpeed = () => 150 + arc.level * 14;
function updateHurdles(dt){
  const speed = hurdleSpeed(), ground = arc.h - 70;
  arc.spawnT -= dt;
  if (arc.spawnT <= 0){
    const label = hurdleLabel();
    arc.items.push({label, typed:0, x:arc.w + 20, cleared:false, jumped:false});
    arc.spawnT = (230 + Math.random() * 220 + label.length * 40) / speed;
  }
  if (arc.jumpT > 0) arc.jumpT -= dt;
  for (const hd of [...arc.items]){
    hd.x -= speed * dt;
    if (!hd.cleared && hd.x <= RUNNER_X + 16){
      arc.items.splice(arc.items.indexOf(hd), 1);
      arc.miss[hd.label[hd.typed]] = (arc.miss[hd.label[hd.typed]] || 0) + 1;
      loseLife(RUNNER_X + 16, ground - 20);
      if (arc.state !== 'play') return;
      continue;
    }
    if (hd.cleared && !hd.jumped && hd.x <= RUNNER_X + speed * JUMP * .45){ hd.jumped = true; arc.jumpT = JUMP; }
    if (hd.x < -60) arc.items.splice(arc.items.indexOf(hd), 1);
  }
}
function hurdleKey(k){
  const t = arc.items.find(hd => !hd.cleared);
  if (!t){ arcMiss(null); return; }
  const expected = t.label[t.typed];
  if (k !== expected){ arcMiss(expected); return; }
  arcHit(expected); t.typed++;
  if (t.typed === t.label.length){
    t.cleared = true;
    scored(t.label.length * 10 * (1 + Math.floor(arc.combo / 5)), t.x + 13, arc.h - 110, arc.c.s[2]);
  }
}
function drawHurdles(){
  const {ctx, w, h, c} = arc, ground = h - 70;
  // ground with moving dashes
  ctx.fillStyle = c.surface2; ctx.fillRect(0, ground, w, h - ground);
  ctx.strokeStyle = c.ink3; ctx.lineWidth = 2;
  ctx.beginPath(); ctx.moveTo(0, ground); ctx.lineTo(w, ground); ctx.stroke();
  const off = (arc.clock * hurdleSpeed()) % 48;
  ctx.globalAlpha = .5;
  for (let x = -off; x < w; x += 48) ctx.fillRect(x, ground + 22, 22, 3);
  ctx.globalAlpha = 1;
  // hurdles and labels
  const target = arc.items.find(hd => !hd.cleared);
  ctx.font = ARC_FONT; ctx.textBaseline = 'middle';
  for (const hd of arc.items){
    const col = hd.cleared ? c.s[2] : c.s[1];
    ctx.strokeStyle = col; ctx.lineWidth = 4; ctx.lineCap = 'round';
    ctx.beginPath();
    ctx.moveTo(hd.x, ground); ctx.lineTo(hd.x, ground - 36);
    ctx.moveTo(hd.x + 26, ground); ctx.lineTo(hd.x + 26, ground - 36);
    ctx.moveTo(hd.x - 3, ground - 34); ctx.lineTo(hd.x + 29, ground - 34);
    ctx.stroke();
    if (hd.cleared) continue;
    const tw = ctx.measureText(hd.label).width, lx = hd.x + 13 - tw / 2, ly = ground - 62;
    ctx.fillStyle = c.surface; roundRect(ctx, lx - 8, ly - 15, tw + 16, 30, 7); ctx.fill();
    ctx.strokeStyle = hd === target ? c.accent : c.border; ctx.lineWidth = 2; ctx.stroke();
    drawProgressText(ctx, hd.label, hd.typed, lx, ly + 1, tw, c);
  }
  // runner
  const jumping = arc.jumpT > 0;
  const lift = jumping ? Math.sin(Math.PI * (1 - arc.jumpT / JUMP)) * 80 : 0;
  const x = RUNNER_X, hip = ground - 26 - lift, sw = jumping ? .5 : Math.sin(arc.clock * 14) * .7;
  ctx.strokeStyle = c.ink; ctx.lineWidth = 4; ctx.lineCap = 'round';
  ctx.beginPath();
  ctx.moveTo(x, hip); ctx.lineTo(x + Math.sin(sw) * 18, hip + Math.cos(sw) * 24);
  ctx.moveTo(x, hip); ctx.lineTo(x - Math.sin(sw) * 18, hip + Math.cos(sw) * 24);
  ctx.moveTo(x, hip); ctx.lineTo(x + 4, hip - 26);
  ctx.moveTo(x + 3, hip - 20); ctx.lineTo(x + 3 - Math.sin(sw) * 16, hip - 6);
  ctx.moveTo(x + 3, hip - 20); ctx.lineTo(x + 3 + Math.sin(sw) * 16, hip - 6);
  ctx.stroke();
  ctx.fillStyle = c.ink; ctx.beginPath(); ctx.arc(x + 6, hip - 36, 9, 0, 7); ctx.fill();
}

const ARC_IMPL = {
  meteor:  {update:updateMeteor,   draw:drawMeteor,   key:meteorKey},
  balloons:{update:updateBalloons, draw:drawBalloons, key:balloonKey},
  hurdles: {update:updateHurdles,  draw:drawHurdles,  key:hurdleKey},
};

/* Shared loop and drawing */
function drawProgressText(ctx, word, typed, x, y, width, c){
  const done = word.slice(0, typed);
  if (isRTL()){
    ctx.save(); ctx.direction = 'rtl'; ctx.textAlign = 'right';
    ctx.fillStyle = c.ink; ctx.fillText(word, x + width, y);
    if (done){ ctx.fillStyle = c.accent; ctx.fillText(done, x + width, y); }
    ctx.restore(); return;
  }
  ctx.fillStyle = c.accent; ctx.fillText(done, x, y);
  ctx.fillStyle = c.ink; ctx.fillText(word.slice(typed), x + ctx.measureText(done).width, y);
}
function roundRect(ctx, x, y, w, h, r){
  ctx.beginPath(); ctx.moveTo(x + r, y); ctx.arcTo(x + w, y, x + w, y + h, r); ctx.arcTo(x + w, y + h, x, y + h, r);
  ctx.arcTo(x, y + h, x, y, r); ctx.arcTo(x, y, x + w, y, r); ctx.closePath();
}
function arcLoop(t){
  if (!arc || arc.state !== 'play') return;
  const dt = arc.last ? Math.min(.05, (t - arc.last) / 1000) : 0;
  arc.last = t; arc.playTime += dt; arc.clock += dt;
  ARC_IMPL[arc.type].update(dt);
  for (const p of arc.particles){ p.x += p.vx * dt; p.y += p.vy * dt; p.vy += 220 * dt; p.life -= dt; }
  arc.particles = arc.particles.filter(p => p.life > 0);
  if (arc.banner && (arc.banner.t -= dt) <= 0) arc.banner = null;
  if (arc.flash > 0) arc.flash -= dt;
  drawArcade(); renderHud();
  if (arc.state === 'play') arcRAF = requestAnimationFrame(arcLoop);
}
function drawArcade(){
  const {ctx, w, h, c} = arc;
  ctx.fillStyle = c.surface; ctx.fillRect(0, 0, w, h);
  ARC_IMPL[arc.type].draw();
  for (const p of arc.particles){
    ctx.globalAlpha = Math.max(0, Math.min(1, p.life)); ctx.fillStyle = p.color;
    ctx.beginPath(); ctx.arc(p.x, p.y, 3, 0, 7); ctx.fill();
  }
  ctx.globalAlpha = 1;
  if (arc.banner){
    ctx.globalAlpha = Math.min(1, arc.banner.t); ctx.fillStyle = c.accent;
    ctx.font = '800 44px -apple-system,BlinkMacSystemFont,sans-serif'; ctx.textAlign = 'center'; ctx.textBaseline = 'middle';
    ctx.fillText(arc.banner.text, w / 2, h / 2 - 30); ctx.textAlign = 'left'; ctx.globalAlpha = 1;
  }
  if (arc.flash > 0){ ctx.globalAlpha = arc.flash * .5; ctx.fillStyle = c.bad; ctx.fillRect(0, 0, w, h); ctx.globalAlpha = 1; }
}

function arcadeOver(){
  arc.state = 'over'; cancelAnimationFrame(arcRAF);
  drawArcade(); renderHud();
  const sec = Math.max(1, arc.playTime);
  const acc = arc.keystrokes ? (arc.keystrokes - arc.errors) / arc.keystrokes * 100 : 100;
  const wpm = (arc.chars / 5) / (sec / 60);
  for (const k of new Set([...Object.keys(arc.hits), ...Object.keys(arc.miss)])){
    const st = P().keyStats[k] || (P().keyStats[k] = {h:0, m:0});
    st.h += arc.hits[k] || 0; st.m += arc.miss[k] || 0;
  }
  const g = gameStore(arc.type); g.played++;
  logPractice(arc.playTime);
  const newBest = arc.score > g.best; if (newBest) g.best = arc.score;
  const G = ARCADE[arc.type];
  if (arc.type === 'meteor' && arc.chars >= 10)
    store.sessions.push({t:Date.now(), mode:'meteor', label:t('meteor.title'), wpm:+wpm.toFixed(1), acc:+acc.toFixed(1), sec:Math.round(sec)});
  saveStore();
  const missed = Object.entries(arc.miss).sort((a, b) => b[1] - a[1]).slice(0, 6);
  openDialog({
    title: t(newBest ? 'r.newHigh' : 'r.gameOver'),
    sub: t('r.reached', {game:t(arc.type + '.title'), n:arc.level}),
    tiles: [[t('st.score'), arc.score, ''], [t('st.accuracy'), Math.round(acc), '%'],
            arc.type === 'meteor' ? [t('st.speed'), Math.round(wpm), t('unit.wpm')] : [t(arc.type === 'hurdles' ? 'r.hurdles' : 'r.popped'), arc.cleared, '']],
    missed, errors: arc.errors,
    msg: t('r.combo', {n:arc.bestCombo}) + ' ' + (newBest ? t('r.beat') : t('r.toBeat', {n:g.best})),
    buttons: [{label:t('btn.allGames'), fn:() => setView('games')}, {label:t('btn.playAgain'), primary:true, fn:() => startArcade(arcType)}],
  });
}
$('#arcBack').onclick = () => setView('games');
$('#arcRestart').onclick = () => startArcade(arcType);
