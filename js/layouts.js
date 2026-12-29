"use strict";
/* ---------- Keyboard layouts ----------
   Each key is "base char + shifted char". Rows follow physical positions, so finger
   assignments, hand drawing and lesson order work the same on every layout.          */
const LETTERS_US = 'qwertyuiop|asdfghjkl|zxcvbnm'.split('|').map(r => [...r].map(c => c + c.toUpperCase()));
const NUM_US = ['`~','1!','2@','3#','4$','5%','6^','7&','8*','9(','0)','-_','=+'];
const LAYOUTS = {
  us: {name:'English (US) · QWERTY', iso:false, rows:[
    NUM_US,
    [...LETTERS_US[0], '[{', ']}', '\\|'],
    [...LETTERS_US[1], ';:', "'\""],
    [...LETTERS_US[2], ',<', '.>', '/?']]},
  uk: {name:'English (UK) · QWERTY', iso:true, rows:[
    ['`¬','1!','2"','3£','4$','5%','6^','7&','8*','9(','0)','-_','=+'],
    [...LETTERS_US[0], '[{', ']}'],
    [...LETTERS_US[1], ';:', "'@", '#~'],
    ['\\|', ...LETTERS_US[2], ',<', '.>', '/?']]},
  de: {name:'German · QWERTZ', iso:true, dead:{'^':'\u0302','´':'\u0301','`':'\u0300'}, rows:[
    ['^°','1!','2"','3§','4$','5%','6&','7/','8(','9)','0=','ß?','´`'],
    ['qQ','wW','eE','rR','tT','zZ','uU','iI','oO','pP','üÜ','+*'],
    [...LETTERS_US[1], 'öÖ', 'äÄ', "#'"],
    ['<>','yY','xX','cC','vV','bB','nN','mM',',;','.:','-_']]},
  fr: {name:'French · AZERTY', iso:true, dead:{'^':'\u0302','¨':'\u0308'}, rows:[
    ['²²','&1','é2','"3',"'4",'(5','-6','è7','_8','ç9','à0',')°','=+'],
    ['aA','zZ','eE','rR','tT','yY','uU','iI','oO','pP','^¨','$£'],
    ['qQ','sS','dD','fF','gG','hH','jJ','kK','lL','mM','ù%','*µ'],
    ['<>','wW','xX','cC','vV','bB','nN',',?',';.',':/','!§']]},
  es: {name:'Spanish · QWERTY', iso:true, dead:{'´':'\u0301','¨':'\u0308','`':'\u0300','^':'\u0302'}, rows:[
    ['ºª','1!','2"','3·','4$','5%','6&','7/','8(','9)','0=',"'?",'¡¿'],
    [...LETTERS_US[0], '`^', '+*'],
    [...LETTERS_US[1], 'ñÑ', '´¨', 'çÇ'],
    ['<>', ...LETTERS_US[2], ',;', '.:', '-_']]},
  it: {name:'Italian · QWERTY', iso:true, rows:[
    ['\\|','1!','2"','3£','4$','5%','6&','7/','8(','9)','0=',"'?",'ì^'],
    [...LETTERS_US[0], 'èé', '+*'],
    [...LETTERS_US[1], 'òç', 'à°', 'ù§'],
    ['<>', ...LETTERS_US[2], ',;', '.:', '-_']]},
  pt: {name:'Portuguese (Portugal) · QWERTY', iso:true, dead:{'´':'\u0301','`':'\u0300','~':'\u0303','^':'\u0302'}, rows:[
    ['\\|','1!','2"','3#','4$','5%','6&','7/','8(','9)','0=',"'?",'«»'],
    [...LETTERS_US[0], '+*', '´`'],
    [...LETTERS_US[1], 'çÇ', 'ºª', '~^'],
    ['<>', ...LETTERS_US[2], ',;', '.:', '-_']]},
  br: {name:'Portuguese (Brazil) · ABNT2', iso:true, dead:{'´':'\u0301','`':'\u0300','~':'\u0303','^':'\u0302','¨':'\u0308'}, rows:[
    ["'\"",'1!','2@','3#','4$','5%','6¨','7&','8*','9(','0)','-_','=+'],
    [...LETTERS_US[0], '´`', '[{'],
    [...LETTERS_US[1], 'çÇ', '~^', ']}'],
    ['\\|', ...LETTERS_US[2], ',<', '.>', ';:', '/?']]},
  ru: {name:'Russian · ЙЦУКЕН', iso:false, lang:'ru', rows:[
    ['ёЁ','1!','2"','3№','4;','5%','6:','7?','8*','9(','0)','-_','=+'],
    ['йЙ','цЦ','уУ','кК','еЕ','нН','гГ','шШ','щЩ','зЗ','хХ','ъЪ','\\/'],
    ['фФ','ыЫ','вВ','аА','пП','рР','оО','лЛ','дД','жЖ','эЭ'],
    ['яЯ','чЧ','сС','мМ','иИ','тТ','ьЬ','бБ','юЮ','.,']]},
  el: {name:'Greek', iso:false, lang:'el', dead:{'΄':'\u0301','¨':'\u0308'}, rows:[
    ['`~','1!','2@','3#','4$','5%','6^','7&','8*','9(','0)','-_','=+'],
    [';:','ς΅','εΕ','ρΡ','τΤ','υΥ','θΘ','ιΙ','οΟ','πΠ','[{',']}','\\|'],
    ['αΑ','σΣ','δΔ','φΦ','γΓ','ηΗ','ξΞ','κΚ','λΛ','΄¨',"'\""],
    ['ζΖ','χΧ','ψΨ','ωΩ','βΒ','νΝ','μΜ',',<','.>','/?']]},
  ar: {name:'Arabic (101)', iso:false, lang:'ar', caseless:true, rows:[
    ['ذّ','1!','2@','3#','4$','5%','6^','7&','8*','9(','0)','-_','=+'],
    ['ضَ','صً','ثُ','قٌ',['ف','لإ'],'غإ','ع‘','ه÷','خ×','ح؛','ج<','د>','\\|'],
    ['شِ','سٍ','ي]','ب[',['ل','لأ'],'اأ','تـ','ن،','م/','ك:','ط"'],
    ['ئ~','ءْ','ؤ}','ر{',['لا','لآ'],'ىآ','ة’','و,','ز.','ظ؟']]},
  hi: {name:'Hindi · InScript', iso:false, lang:'hi', caseless:true, rows:[
    ['ॊऒ','1ऍ','2ॅ',['3','्र'],['4','र्'],['5','ज्ञ'],['6','त्र'],['7','क्ष'],['8','श्र'],'9(','0)','-ः','ृऋ'],
    ['ौऔ','ैऐ','ाआ','ीई','ूऊ','बभ','हङ','गघ','दध','जझ','डढ','़ञ','ॉऑ'],
    ['ोओ','ेए','्अ','िइ','ुउ','पफ','रऱ','कख','तथ','चछ','टठ'],
    ['ॆऎ','ंँ','मण','नऩ','वऴ','लळ','सश',',ष','.।','य?']]},
  dvorak: {name:'Dvorak', iso:false, rows:[
    ['`~','1!','2@','3#','4$','5%','6^','7&','8*','9(','0)','[{',']}'],
    ["'\"", ',<', '.>', 'pP','yY','fF','gG','cC','rR','lL','/?','=+','\\|'],
    ['aA','oO','eE','uU','iI','dD','hH','tT','nN','sS','-_'],
    [';:','qQ','jJ','kK','xX','bB','mM','wW','vV','zZ']]},
  colemak: {name:'Colemak', iso:false, rows:[
    NUM_US,
    ['qQ','wW','fF','pP','gG','jJ','lL','uU','yY',';:','[{',']}','\\|'],
    ['aA','rR','sS','tT','dD','hH','nN','eE','iI','oO',"'\""],
    ['zZ','xX','cC','vV','bB','kK','mM',',<','.>','/?']]},
};
const NUM_CODES = ['Backquote','Digit1','Digit2','Digit3','Digit4','Digit5','Digit6','Digit7','Digit8','Digit9','Digit0','Minus','Equal'];
const TOP_CODES = ['KeyQ','KeyW','KeyE','KeyR','KeyT','KeyY','KeyU','KeyI','KeyO','KeyP','BracketLeft','BracketRight','Backslash'];
const HOME_CODES = ['KeyA','KeyS','KeyD','KeyF','KeyG','KeyH','KeyJ','KeyK','KeyL','Semicolon','Quote','Backslash'];
const BOT_CODES = ['KeyZ','KeyX','KeyC','KeyV','KeyB','KeyN','KeyM','Comma','Period','Slash'];
const FINGER_CODE = {};
[['L',0,'Backquote Digit1 KeyQ KeyA KeyZ IntlBackslash'], ['L',1,'Digit2 KeyW KeyS KeyX'], ['L',2,'Digit3 KeyE KeyD KeyC'],
 ['L',3,'Digit4 Digit5 KeyR KeyT KeyF KeyG KeyV KeyB'], ['R',3,'Digit6 Digit7 KeyY KeyU KeyH KeyJ KeyN KeyM'],
 ['R',2,'Digit8 KeyI KeyK Comma'], ['R',1,'Digit9 KeyO KeyL Period'],
 ['R',0,'Digit0 Minus Equal KeyP BracketLeft BracketRight Backslash Semicolon Quote Slash IntlRo']]
  .forEach(([hand, f, codes]) => codes.split(' ').forEach(c => FINGER_CODE[c] = {hand, f}));
const FINGER_NAMES = ['pinky','ring','middle','index'];

function prepareLayout(id){
  const def = LAYOUTS[id];
  const norm = k => Array.isArray(k) ? k : [...k].length === 2 ? [...k] : [k, k];
  const rows = def.rows.map(r => r.map(norm));
  const [num, top, home, bot] = rows;
  const codes = [NUM_CODES, TOP_CODES.slice(0, top.length), HOME_CODES.slice(0, home.length),
                 def.iso ? ['IntlBackslash', ...BOT_CODES, 'IntlRo'].slice(0, bot.length) : BOT_CODES];
  const byCode = {Space:[' ', ' ']}, charMap = {' ':{code:'Space', shift:false}};
  rows.forEach((row, r) => row.forEach((k, i) => { byCode[codes[r][i]] = k; }));
  const single = c => [...c].length === 1;
  for (const [code, k] of Object.entries(byCode)){
    if (single(k[0]) && !charMap[k[0]]) charMap[k[0]] = {code, shift:false};
    if (k[1] !== k[0] && single(k[1]) && !charMap[k[1]]) charMap[k[1]] = {code, shift:true};
  }
  return {id, ...def, rows, dead:def.dead || {}, codes, byCode, charMap,
    pos:{top, home, bottom: def.iso ? bot.slice(1, 11) : bot}};   // letter positions, without the ISO extra key
}

/* Layout names in the interface language: "German · QWERTZ" becomes "Deutsch · QWERTZ" for a German speaker */
const LAYOUT_LANG = {us:'en-US', uk:'en-GB', de:'de', fr:'fr', es:'es', it:'it', pt:'pt-PT', br:'pt-BR', ru:'ru', el:'el', ar:'ar', hi:'hi'};
function layoutName(id){
  const def = LAYOUTS[id], tag = LAYOUT_LANG[id];
  if (!tag || langId === 'en' || typeof Intl.DisplayNames !== 'function') return def.name;
  try {
    let lang = new Intl.DisplayNames([langId], {type:'language', languageDisplay:'standard'}).of(tag);
    if (!lang || lang === tag) return def.name;
    lang = lang.charAt(0).toLocaleUpperCase(langId) + lang.slice(1);
    const label = def.name.split(' · ')[1] || (id === 'ar' ? '101' : '');
    return label ? `${lang} · ${label}` : lang;
  } catch(e) { return def.name; }
}

/* Lessons follow physical positions: index fingers first, then outward, row by row */
const LESSON_POS = [
  ['home',[3,6]], ['home',[2,7]], ['home',[1,8]], ['home',[0,9]], ['home',[4,5]],
  ['top',[2,7]], ['top',[3,6]], ['top',[4,5]], ['top',[1,8]], ['top',[0,9]],
  ['bottom',[2,6,7]], ['bottom',[3,5]], ['bottom',[1,8]], ['bottom',[0,4,9]],
];
const EXTRA_LESSONS = ['caps', 'numbers', 'punct', 'sentences'];
const CHAR_NAMES = {',':'comma', '.':'period', "'":'apostrophe', '-':'hyphen', ':':'colon', '"':'quote'};
/* Lesson and group names are built when shown, so they follow the interface language */
function lessonName(chars){
  const n = [...chars].map(c => CHAR_NAMES[c] ? t('ch.' + CHAR_NAMES[c]) : c === 'ς' ? c : c.toUpperCase());
  return n.length === 1 ? n[0] : t('ls.and', {a:n.slice(0, -1).join(t('ls.sep')), b:n[n.length - 1]});
}
const groupName = g => t('ls.g.' + g);
function buildLessons(){
  let acc = '';
  const out = LESSON_POS.map(([row, idx]) => {
    // skip multi-character keys and accent (dead) keys: accents are taught inside real words
    const add = idx.map(i => LAYOUT.pos[row][i][0]).filter(c => [...c].length === 1 && !LAYOUT.dead[c]).join('');
    acc += add;
    return {group:row, add, keys:acc, get name(){ return lessonName(this.add); }};
  });
  const caseless = LAYOUT.caseless;
  return [...out, ...EXTRA_LESSONS.map(type => ({type, group:'beyond', keys:acc,
    get name(){ return t(type === 'caps' && caseless ? 'ls.shiftLetters' : 'ls.' + type); }}))];
}
