"use strict";
/* ---------- Text generation ---------- */
function pseudoWord(letters, focus){
  const len = 2 + rand(3); let s = '';
  for (let i = 0; i < len; i++) s += (focus.length && Math.random() < 0.5) ? pick(focus) : pick(letters);
  return s;
}
function genFromKeys(keys, newKeys, count){
  const set = new Set(keys);
  const letters = [...keys].filter(isLetter);
  const puncts = [...keys].filter(c => !isLetter(c));
  const newL = [...newKeys].filter(isLetter);
  const newP = [...newKeys].filter(c => !isLetter(c));
  const pool = WORDS.filter(w => [...w].every(c => set.has(c)));
  const poolNew = pool.filter(w => newL.some(c => w.includes(c)));
  const out = [];
  for (let i = 0; i < count; i++){
    let w;
    const pseudo = !pool.length || Math.random() < (pool.length < 12 ? 0.6 : 0.12);
    if (pseudo) w = pseudoWord(letters, newL);
    else w = (poolNew.length && Math.random() < 0.6) ? pick(poolNew) : pick(pool);
    if (puncts.length && Math.random() < (newP.length ? 0.4 : 0.15)){
      const p = (newP.length && Math.random() < 0.7) ? pick(newP) : pick(puncts);
      w = p === '/' ? w + '/' + (pool.length ? pick(pool) : pseudoWord(letters, newL)) : w + p;
    }
    out.push(w);
  }
  return out.join(' ');
}
function genCaps(n){
  if (LAYOUT.caseless){   // no capitals: practice the letters that need Shift instead
    const pool = WORDS.filter(w => [...w].some(needsShift));
    return Array.from({length:n}, () => pick(pool.length ? pool : WORDS)).join(' ');
  }
  return Array.from({length:n}, (_, i) => { const w = pick(WORDS); return (i === 0 || Math.random() < 0.5) ? cap(w) : w; }).join(' ');
}
function genNumbers(n){
  return Array.from({length:n}, () => Math.random() < 0.45 ? String(rand(Math.random() < 0.5 ? 100 : 10000)) : pick(WORDS)).join(' ');
}
/* Punctuation drill: uses the language's own marks (Arabic ، ؟ ؛, Hindi ।, Greek ;)
   and skips any the keyboard can't type */
function genPunct(n){
  const P = c => (LANGS[langId].punct || {})[c] || c;
  const ok = (...cs) => cs.every(c => typeable(P(c)));
  const opts = [
    [.12, ok(','), w => w + P(',')],
    [.10, ok('.'), w => w + P('.'), true],
    [.05, ok('?'), w => w + P('?'), true],
    [.04, ok('!'), w => w + P('!'), true],
    [.04, ok(';'), w => w + P(';')],
    [.04, ok(':'), w => w + P(':')],
    [.04, ok('(', ')'), w => '(' + w + ')'],
    [.04, ok('"'), w => '"' + w + '"'],
    [.04, ok('-'), w => w + '-' + pick(WORDS)],
  ].filter(o => o[1]);
  const out = []; let sentenceStart = true;
  for (let i = 0; i < n; i++){
    let w = pick(WORDS); if (sentenceStart) w = cap(w); sentenceStart = false;
    let r = Math.random();
    for (const [p, , fn, ends] of opts){ if (r < p){ w = fn(w); sentenceStart = !!ends; break; } r -= p; }
    out.push(w);
  }
  let s = out.join(' ');
  const stop = P('.');
  if (![P('.'), P('?'), P('!')].some(c => s.endsWith(c))) s = s.replace(/[,;:\-،؛]$/, '') + (typeable(stop) ? stop : '');
  return s;
}
function genSentences(k){
  const pool = [...SENTENCES]; const out = [];
  for (let i = 0; i < k && pool.length; i++) out.push(pool.splice(rand(pool.length), 1)[0]);
  return out.join(' ');
}
/* Typing test text: plain lower-case words, or (extras) capitals, punctuation and some numbers.
   Long enough that nobody runs out: about 170 words a minute. */
function genTest(minutes, extras){
  const n = minutes * 170;
  if (!extras){
    const out = [];
    while (out.length < n){ const w = pick(WORDS); if (w !== out[out.length - 1]) out.push(w); }
    return out.join(' ');
  }
  const digitsOk = [...'0123456789'].every(typeable);
  return genPunct(n).split(' ').map(w => digitsOk && /^\p{Ll}+$/u.test(w) && Math.random() < 0.07
    ? String(rand(Math.random() < 0.6 ? 100 : 10000)) : w).join(' ');
}
function lessonText(i){
  const L = LESSONS[i];
  switch (L.type){
    case 'caps': return genCaps(14);
    case 'numbers': return genNumbers(14);
    case 'punct': return genPunct(14);
    case 'sentences': return genSentences(2);
    default: return genFromKeys(L.keys, L.add, 14);
  }
}

/* ---------- Adaptive practice ---------- */
/* Keys missed at least 2% of the time (and tried at least 8 times), worst first.
   Rarer misses aren't a weakness, and rounded to a whole percent they would show as 0%. */
function weakKeys(limit = 4){
  return Object.entries(P().keyStats)
    .map(([k, s]) => ({k, n: s.h + s.m, m: s.m, rate: s.m / Math.max(1, s.h + s.m)}))
    .filter(r => r.n >= 8 && r.rate >= 0.02 && r.k !== 'space')
    .sort((a, b) => b.rate - a.rate).slice(0, limit);
}
/* Characters a non-letter key types on its own, without and with Shift (accent keys left out) */
function symbolChars(k){
  const info = LAYOUT.charMap[k];
  if (!info) return [];
  return (LAYOUT.byCode[info.code] || []).filter(c => c && c !== ' ' && !isLetter(c) && !LAYOUT.dead[c] && keyInfo(c));
}
const PAIRS = {'(':')', '[':']', '{':'}', '<':'>', '«':'»', '"':'"', "'":"'", '`':'`'};
const PAIRS_BACK = Object.fromEntries(Object.entries(PAIRS).map(([a, b]) => [b, a]));
/* A drill item for a symbol: a number for digits, a word with the mark after it or around it, or two joined words */
function symbolToken(c){
  const w = pick(WORDS);
  if (/\p{Nd}/u.test(c)){
    const digits = [...'0123456789'].filter(d => keyInfo(d));
    const n = Array.from({length:1 + Math.floor(Math.random() * 3)}, () => pick(digits));
    n.splice(Math.floor(Math.random() * (n.length + 1)), 0, c);
    return n.join('');
  }
  if (PAIRS[c] && keyInfo(PAIRS[c])) return c + w + PAIRS[c];
  if (PAIRS_BACK[c] && keyInfo(PAIRS_BACK[c])) return PAIRS_BACK[c] + w + c;
  if (/[.,;:!?…،؟؛।]/.test(c)) return w + c;
  return w + c + pick(WORDS);
}
function genPractice(){
  const focus = weakKeys().map(r => r.k);
  const fl = focus.filter(isLetter);
  const syms = [...new Set(focus.filter(k => !isLetter(k)).flatMap(symbolChars))];
  if (!focus.length) return {focus, text: Array.from({length:20}, () => pick(WORDS)).join(' ')};
  const scored = WORDS.map(w => ({w, s: [...w].filter(c => fl.includes(c)).length})).filter(x => x.s > 0);
  const total = scored.reduce((a, x) => a + x.s, 0);
  const weighted = () => { let r = Math.random() * total; for (const x of scored){ r -= x.s; if (r <= 0) return x.w; } return scored[0].w; };
  const out = [];
  let turn = 0;
  for (let i = 0; i < 20; i++){
    // weak number and symbol keys take turns: every third item, or two in three when no letter is weak
    if (syms.length && (i % 3 === 1 || !fl.length && i % 3 !== 0)) out.push(symbolToken(syms[turn++ % syms.length]));
    else out.push((scored.length && Math.random() < 0.75) ? weighted() : pick(WORDS));
  }
  return {focus, text: out.join(' ')};
}
