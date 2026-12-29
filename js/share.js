"use strict";
/* ---------- Sharing a result ----------
   Typing tests and the speed games (race, sprint, perfect run) get a Share button on their results.
   It opens a panel with a picture of the result (drawn on a canvas, so it also works offline and from
   file://), the system share sheet where the browser has one, copy-to-clipboard, a download, and links
   to post on the usual sites. Nothing leaves the device until the person picks one of those. */
const SITE = 'https://typeroo.org';
const SHARE_MODES = ['test', 'race', 'sprint', 'perfect'];
const SHARE_PAGES = {1:'/typing-test/', 3:'/typing-test/3-minute/', 5:'/typing-test/5-minute/'};

/* What to share for the finished session, or null when the mode isn't shared */
function shareInfo({wpm, acc, sec, place, newBest}){
  const m = session.meta, mode = m.mode;
  if (!SHARE_MODES.includes(mode)) return null;
  const perfect = mode === 'perfect';
  const n = Math.round(wpm), a = Math.round(acc);
  const url = SITE + (mode === 'test' ? SHARE_PAGES[m.min] || SHARE_PAGES[1] : '/typing-games/');
  const text = perfect ? t('share.textPerf', {n:session.pos, label:m.label})
                       : t('share.text', {n, u:t('unit.wpm'), a, label:m.label});
  const badge = mode === 'race' ? t('r.place' + place) : newBest ? t('r.pb') : '';
  const big = perfect ? [session.pos, t('r.chars')] : [n, t('unit.wpm')];
  const stats = perfect
    ? [[t('st.speed'), `${n} ${t('unit.wpm')}`], [t('st.time'), fmtTime(sec)]]
    : [[t('st.accuracy'), a + '%'], [t('st.time'), fmtTime(sec)]];
  stats.push([t('share.keyboard'), layoutName(layoutId)]);
  return {url, text, file:`typeroo-${perfect ? session.pos + '-chars' : n + '-wpm'}.png`,
          card:{big, label:m.label, badge, stats}};
}

/* The picture: 1200×630, the size social sites use for link previews */
function drawShareCard({big, label, badge, stats}){
  const W = 1200, H = 630, c = document.createElement('canvas');
  c.width = W; c.height = H;
  const g = c.getContext('2d'), rtl = isRTL() || document.documentElement.dir === 'rtl';
  const FONT = 'system-ui, -apple-system, "Segoe UI", Roboto, "Noto Sans", Helvetica, Arial, sans-serif';
  const font = (w, px) => { g.font = `${w} ${px}px ${FONT}`; };
  const X = x => rtl ? W - x : x;                 // mirror positions for right-to-left languages
  g.direction = rtl ? 'rtl' : 'ltr'; g.textAlign = 'start'; g.textBaseline = 'alphabetic';
  const fit = (s, w, px, max) => { font(w, px); while (g.measureText(s).width > max && px > 14) font(w, --px); return px; };
  const round = (x, y, w, h, r) => { g.beginPath(); g.roundRect ? g.roundRect(x, y, w, h, r) : g.rect(x, y, w, h); };

  const bg = g.createLinearGradient(0, 0, W, H);
  bg.addColorStop(0, '#0f1d33'); bg.addColorStop(1, '#173a6b');
  g.fillStyle = bg; g.fillRect(0, 0, W, H);

  // logo: the keycap from the favicon, then the name
  const lx = rtl ? W - 72 - 64 : 72;
  g.save(); g.translate(lx, 60);
  g.fillStyle = '#2a78d6'; round(0, 0, 64, 64, 14); g.fill();
  g.fillStyle = 'rgba(255,255,255,.16)'; round(7, 6, 50, 46, 10); g.fill();
  g.fillStyle = '#fff'; g.fill(new Path2D('M18 16h28v8h-10v22h-8V24H18z'));
  g.restore();
  g.fillStyle = '#fff'; font(700, 40); g.fillText('Typeroo', X(152), 106);

  if (badge){
    const px = fit(badge, 700, 30, 520); const bw = g.measureText(badge).width + 44;
    g.fillStyle = '#f5c242'; round(rtl ? 72 : W - 72 - bw, 62, bw, 58, 29); g.fill();
    g.fillStyle = '#2b1d00'; g.textAlign = 'center'; g.fillText(badge, rtl ? 72 + bw / 2 : W - 72 - bw / 2, 101 + (30 - px) / 3);
    g.textAlign = 'start';
  }

  // the result: a big number and its unit
  g.fillStyle = '#9fb3cf'; fit(label, 500, 36, W - 144); g.fillText(label, X(72), 228);
  const [num, unit] = big;
  font(800, 200); g.fillStyle = '#fff'; g.fillText(String(num), X(64), 420);
  const nw = g.measureText(String(num)).width;
  g.fillStyle = '#8fc1ff'; fit(unit, 600, 64, W - 144 - nw - 28); g.fillText(unit, X(64 + nw + 24), 420);

  // stats along the bottom
  const colW = (W - 144) / stats.length;
  stats.forEach(([l, v], i) => {
    const x = X(72 + i * colW);
    g.fillStyle = '#9fb3cf'; fit(l.toUpperCase(), 600, 22, colW - 24); g.fillText(l.toUpperCase(), x, 500);
    g.fillStyle = '#fff'; fit(v, 700, 40, colW - 24); g.fillText(v, x, 548);
  });
  g.fillStyle = 'rgba(255,255,255,.12)'; g.fillRect(72, 462, W - 144, 2);
  g.fillStyle = '#8fc1ff'; font(600, 26); g.textAlign = 'end'; g.fillText('typeroo.org', X(W - 72), 600);
  return c;
}

function copyText(s){
  if (navigator.clipboard && window.isSecureContext) return navigator.clipboard.writeText(s);
  return new Promise((ok, fail) => {          // older browsers and file://
    const ta = document.createElement('textarea'); ta.value = s; ta.setAttribute('readonly', '');
    ta.style.cssText = 'position:fixed;opacity:0'; document.body.appendChild(ta); ta.select();
    try { document.execCommand('copy') ? ok() : fail(); } catch(e){ fail(e); } finally { ta.remove(); }
  });
}

/* Open (or close) the share panel inside the results dialog */
function toggleSharePanel(info){
  const old = $('#sharePanel'), btn = $('#dialog [data-share]');
  btn?.classList.toggle('active', !old); btn?.setAttribute('aria-expanded', String(!old));
  if (old){ old.remove(); return; }
  const canvas = drawShareCard(info.card), img = canvas.toDataURL('image/png');
  const msg = `${info.text} ${info.url}`, q = encodeURIComponent;
  const links = [
    ['X', `https://x.com/intent/post?text=${q(info.text)}&url=${q(info.url)}`],
    ['Facebook', `https://www.facebook.com/sharer/sharer.php?u=${q(info.url)}`],
    ['WhatsApp', `https://wa.me/?text=${q(msg)}`],
    ['LinkedIn', `https://www.linkedin.com/sharing/share-offsite/?url=${q(info.url)}`],
  ];
  const panel = document.createElement('div');
  panel.id = 'sharePanel'; panel.className = 'share-panel';
  panel.innerHTML = `
    <img src="${img}" alt="${esc(info.text)}" width="1200" height="630">
    <p class="share-text">${esc(msg)}</p>
    <div class="share-btns">
      <button class="btn" data-act="copy" type="button">${esc(t('share.copy'))}</button>
      <a class="btn" data-act="save" href="${img}" download="${esc(info.file)}">${esc(t('share.save'))}</a>
      ${links.map(([n, u]) => `<a class="btn" href="${esc(u)}" target="_blank" rel="noopener noreferrer">${esc(n)}</a>`).join('')}
      ${navigator.share ? `<button class="btn" data-act="native" type="button">${esc(t('share.native'))}</button>` : ''}
    </div>`;
  $('#dialog .actions').before(panel);

  let file = null;   // ready before the click: some browsers only allow sharing straight after one
  canvas.toBlob(b => { if (b && typeof File === 'function') file = new File([b], info.file, {type:'image/png'}); });
  panel.querySelector('[data-act="copy"]').onclick = e => {
    const btn = e.currentTarget;
    copyText(msg).then(() => { btn.textContent = t('share.copied'); setTimeout(() => btn.textContent = t('share.copy'), 2000); },
                       () => toast(t('share.copyFail')));
  };
  const nat = panel.querySelector('[data-act="native"]');
  if (nat) nat.onclick = () => {
    const data = {title:'Typeroo', text:info.text, url:info.url};
    if (file && navigator.canShare && navigator.canShare({files:[file]})) data.files = [file];
    navigator.share(data).catch(() => {});      // cancelled, or not allowed: nothing to do
  };
  panel.scrollIntoView({block:'nearest'});
}

/* Phones and tablets without a keyboard: send the page's address on, to open it later on a computer.
   The share sheet where there is one (email, messages, AirDrop), else the address is copied. */
function pageLink(){
  const canon = document.querySelector('link[rel="canonical"]')?.href;
  if (canon) return canon;
  return /^https?:$/.test(location.protocol) ? location.origin + location.pathname : SITE + '/';
}
function sendPageLink(btn){
  const url = pageLink();
  const copied = () => { btn.textContent = t('touch.copied'); setTimeout(() => { btn.textContent = t('touch.send'); }, 2500); };
  const copy = () => copyText(url).then(copied, () => toast(url, 10000));   // can't copy: show it to copy by hand
  if (navigator.share) navigator.share({title:document.title, text:t('touch.shareText'), url})
    .catch(e => { if (e && e.name !== 'AbortError') copy(); });              // cancelled: nothing to do
  else copy();
}
document.addEventListener('click', e => { const b = e.target.closest('#sendLinkBtn'); if (b) sendPageLink(b); });
