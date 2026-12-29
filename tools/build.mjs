/* Builds the public site into _site/:
   - every page in content/pages becomes a copy of the app (index.html) with its own title, description,
     heading and text below the app, or a plain article page when it says "type: doc";
   - posts in content/blog become the blog, with an index and an RSS feed;
   - plus sitemap.xml, robots.txt, 404.html and the app's own files.
   No dependencies: run with `node tools/build.mjs`. */
import fs from 'node:fs';
import path from 'node:path';
import {execFileSync} from 'node:child_process';
import {markdown, frontMatter} from './markdown.mjs';

const ROOT = path.resolve(path.dirname(new URL(import.meta.url).pathname), '..');
const OUT = path.join(ROOT, '_site');
const SITE = 'https://typeroo.org';
const NAME = 'Typeroo';
const COPY = ['css', 'js', 'img', 'site.webmanifest', 'CNAME'];
/* Visitor stats: Cloudflare Web Analytics (no cookies). Paste the site token from the Cloudflare dashboard;
   empty means no stats script. Only the published site counts visits, not index.html opened locally. */
const CF_ANALYTICS_TOKEN = 'f7472eafe984433cbe00cd990e95fe64';
const STATS = CF_ANALYTICS_TOKEN
  ? `<script defer src="https://static.cloudflareinsights.com/beacon.min.js" data-cf-beacon='{"token": "${CF_ANALYTICS_TOKEN}"}'></script>\n`
  : '';
const withStats = html => html.replace('</body>', STATS + '</body>');

/* Languages of the site. A page in another language says so with "lang: es" in its front matter,
   and "alt: home" (or another key) joins it to its translations, for hreflang links. */
const LANG_ORDER = ['en', 'es', 'fr', 'de', 'pt', 'it', 'ru', 'el', 'ar', 'hi'];
const RTL = ['ar'];
const HREFLANG = {pt:'pt-BR'};
const SITE_TEXT = {
  en:{name:'English', langs:'Languages', fine:'is free, with no account and no ads. Your progress stays in your browser.'},
  es:{name:'Español', langs:'Idiomas', site:'Typeroo en español', fine:'es gratis, sin cuenta y sin anuncios. Tu progreso se guarda en tu navegador.'},
  fr:{name:'Français', langs:'Langues', site:'Typeroo en français', fine:'est gratuit, sans compte et sans publicité. Votre progression reste dans votre navigateur.'},
  de:{name:'Deutsch', langs:'Sprachen', site:'Typeroo auf Deutsch', fine:'ist kostenlos, ohne Konto und ohne Werbung. Dein Fortschritt bleibt in deinem Browser.'},
  pt:{name:'Português (Brasil)', langs:'Idiomas', site:'Typeroo em português', fine:'é grátis, sem conta e sem anúncios. Seu progresso fica no seu navegador.'},
  it:{name:'Italiano', langs:'Lingue', site:'Typeroo in italiano', fine:'è gratuito, senza account e senza pubblicità. I tuoi progressi restano nel browser.'},
  ru:{name:'Русский', langs:'Языки', site:'Typeroo на русском', fine:'бесплатный, без регистрации и без рекламы. Ваш прогресс хранится в браузере.'},
  el:{name:'Ελληνικά', langs:'Γλώσσες', site:'Το Typeroo στα ελληνικά', fine:'είναι δωρεάν, χωρίς λογαριασμό και χωρίς διαφημίσεις. Η πρόοδός σας μένει στον browser σας.'},
  ar:{name:'العربية', langs:'اللغات', site:'Typeroo بالعربية', fine:'مجاني، بلا حساب وبلا إعلانات. يبقى تقدمك في متصفحك.'},
  hi:{name:'हिन्दी', langs:'भाषाएँ', site:'Typeroo हिन्दी में', fine:'मुफ़्त है, बिना अकाउंट और बिना विज्ञापन के। आपकी प्रगति आपके ब्राउज़र में ही रहती है।'},
};
/* The app's own interface strings, to put its static labels into the page's language */
const I18N = new Function(fs.readFileSync(path.join(ROOT, 'js/data/i18n-strings.js'), 'utf8').replace(/^"use strict";/, '') + ';return I18N')();
function translateShell(html, lang){
  if (lang === 'en') return html;
  const tr = k => I18N[lang]?.[k] ?? I18N.en[k];
  return html
    .replace(/(<([a-z0-9]+)\b[^>]*\sdata-i18n="([^"]+)"[^>]*>)([^<]*)(<\/\2>)/g, (m, open, tag, k, text, close) => tr(k) != null ? open + esc(tr(k)) + close : m)
    .replace(/<[a-z0-9]+\b[^>]*\sdata-i18n-(title|ph)="([^"]+)"[^>]*>/g, (m, kind, k) => {
      const attr = kind === 'title' ? 'title' : 'placeholder';
      return tr(k) == null ? m : m.replace(new RegExp(`\\s${attr}="[^"]*"`), ` ${attr}="${esc(tr(k))}"`);
    });
}

const esc = s => String(s ?? '').replace(/&/g, '&amp;').replace(/</g, '&lt;').replace(/>/g, '&gt;').replace(/"/g, '&quot;');
const read = f => fs.readFileSync(path.join(ROOT, f), 'utf8');
function write(rel, html){
  const f = path.join(OUT, rel);
  fs.mkdirSync(path.dirname(f), {recursive:true});
  fs.writeFileSync(f, html);
}
const fileFor = url => url.endsWith('/') ? url.slice(1) + 'index.html' : url.slice(1);
/* Last change of a source file, from git when available (for the sitemap) */
function lastmod(rel){
  try {
    const d = execFileSync('git', ['log', '-1', '--format=%cs', '--', rel], {cwd:ROOT, encoding:'utf8', stdio:['ignore', 'pipe', 'ignore']}).trim();
    if (d) return d;
  } catch(e) {}
  return fs.statSync(path.join(ROOT, rel)).mtime.toISOString().slice(0, 10);
}
function replaceBlock(html, name, content){
  const re = new RegExp(`<!-- build:${name} -->[\\s\\S]*?<!-- /build:${name} -->`);
  if (!re.test(html)) throw new Error(`index.html has no build:${name} block`);
  return html.replace(re, () => content);
}
/* Root-relative asset paths, so pages in sub-folders find css/, js/ and img/ */
const absolutize = html => html.replace(/(href|src)="(css|js|img)\//g, '$1="/$2/').replace(/href="site\.webmanifest"/, 'href="/site.webmanifest"');

function load(dir){
  const base = path.join(ROOT, dir);
  if (!fs.existsSync(base)) return [];
  const out = [];
  (function walk(d){
    for (const e of fs.readdirSync(d, {withFileTypes:true})){
      const f = path.join(d, e.name);
      if (e.isDirectory()) walk(f);
      else if (e.name.endsWith('.md')){
        const rel = path.relative(ROOT, f);
        const {data, body} = frontMatter(fs.readFileSync(f, 'utf8'));
        out.push({...data, src:rel, body, html:markdown(body)});
      }
    }
  })(base);
  return out;
}

/* ---------- Content ---------- */
const pages = load('content/pages');
const posts = load('content/blog').filter(p => p.draft !== 'true').map(p => {
  const m = path.basename(p.src, '.md').match(/^(\d{4}-\d{2}-\d{2})-(.+)$/);
  if (!m) throw new Error(`${p.src}: blog files are named YYYY-MM-DD-slug.md`);
  return {...p, date:p.date || m[1], url:p.permalink || `/blog/${m[2]}/`, type:'post'};
}).sort((a, b) => b.date.localeCompare(a.date));
for (const p of [...pages, ...posts]){
  for (const k of ['title', 'description']) if (!p[k]) throw new Error(`${p.src}: missing ${k}`);
  if (p.description.length > 170) console.warn(`warning: ${p.src}: description is ${p.description.length} characters; Google shows about 155`);
}
for (const p of pages){
  if (!p.permalink) throw new Error(`${p.src}: missing permalink`);
  p.url = p.permalink;
  p.lang = p.lang || 'en';
  if (!SITE_TEXT[p.lang]) throw new Error(`${p.src}: unknown lang ${p.lang}`);
}
const translations = p => p.alt ? pages.filter(q => q.alt === p.alt).sort((a, b) => LANG_ORDER.indexOf(a.lang) - LANG_ORDER.indexOf(b.lang)) : [];
const homes = pages.filter(p => p.alt === 'home').sort((a, b) => LANG_ORDER.indexOf(a.lang) - LANG_ORDER.indexOf(b.lang));
const urls = new Set();
for (const p of [...pages, ...posts]){ if (urls.has(p.url)) throw new Error(`two pages at ${p.url}`); urls.add(p.url); }

/* ---------- Shared pieces ---------- */
const fullTitle = p => p.fullTitle || `${p.title} | ${NAME}`;
function headTags(p){
  const url = SITE + p.url, title = fullTitle(p), img = SITE + (p.image || '/img/og.png');
  const ld = p.type === 'post'
    ? {'@context':'https://schema.org', '@type':'BlogPosting', headline:p.title, description:p.description, datePublished:p.date,
       ...(p.updated ? {dateModified:p.updated} : {}), url, image:img,
       author:p.author ? {'@type':'Person', name:p.author} : {'@type':'Organization', name:NAME, url:SITE + '/'},
       publisher:{'@type':'Organization', name:NAME, url:SITE + '/', logo:{'@type':'ImageObject', url:SITE + '/img/icon-512.png'}}}
    : p.alt === 'home'
      ? {'@context':'https://schema.org', '@graph':[
          {'@type':'WebSite', name:NAME, url:SITE + '/', inLanguage:HREFLANG[p.lang] || p.lang},
          {'@type':'WebApplication', name:NAME, url, description:p.description, applicationCategory:'EducationalApplication', inLanguage:HREFLANG[p.lang] || p.lang,
           operatingSystem:'Any (web browser with a physical keyboard)', isAccessibleForFree:true,
           offers:{'@type':'Offer', price:'0', priceCurrency:'USD'}, image:img}]}
      : null;
  return [
    `<title>${esc(title)}</title>`,
    `<meta name="description" content="${esc(p.description)}">`,
    ...(p.noindex === 'true' ? [] : [`<link rel="canonical" href="${url}">`]),
    `<meta property="og:type" content="${p.type === 'post' ? 'article' : 'website'}">`,
    `<meta property="og:site_name" content="${NAME}">`,
    `<meta property="og:title" content="${esc(p.ogTitle || p.title)}">`,
    `<meta property="og:description" content="${esc(p.description)}">`,
    `<meta property="og:url" content="${url}">`,
    `<meta property="og:image" content="${img}">`,
    `<meta name="twitter:card" content="summary_large_image">`,
    ...(translations(p).length > 1 ? [...translations(p).map(q => `<link rel="alternate" hreflang="${HREFLANG[q.lang] || q.lang}" href="${SITE + q.url}">`),
      ...translations(p).filter(q => q.lang === 'en').map(q => `<link rel="alternate" hreflang="x-default" href="${SITE + q.url}">`)] : []),
    ...(posts.length ? [`<link rel="alternate" type="application/rss+xml" title="${NAME} blog" href="${SITE}/blog/feed.xml">`] : []),
    ...(p.noindex === 'true' ? ['<meta name="robots" content="noindex">'] : []),
    ...(ld ? [`<script type="application/ld+json">${JSON.stringify(ld).replace(/</g, '\\u003c')}</script>`] : []),
  ].join('\n');
}
function footer(lang = 'en'){
  const order = (a, b) => (+a.order || 99) - (+b.order || 99);
  const group = g => pages.filter(p => p.lang === 'en' && p.group === g).sort(order);
  const list = items => `<ul>${items.map(p => `<li><a href="${p.url}">${esc(p.nav || p.title)}</a></li>`).join('')}</ul>`;
  const langList = `<ul>${homes.map(h => `<li><a href="${h.url}" lang="${h.lang}" hreflang="${HREFLANG[h.lang] || h.lang}"${RTL.includes(h.lang) ? ' dir="rtl"' : ''}>${esc(SITE_TEXT[h.lang].name)}</a></li>`).join('')}</ul>`;
  const T = SITE_TEXT[lang], fine = `<p class="fine">${NAME} ${esc(T.fine)}</p>`;
  if (lang !== 'en') return `<footer class="site" lang="${lang}"${RTL.includes(lang) ? ' dir="rtl"' : ''}><div class="cols">
  <div><h2>${esc(T.site)}</h2>${list(pages.filter(p => p.lang === lang).sort(order))}</div>
  <div><h2>${esc(T.langs)}</h2>${langList}</div>
</div>
${fine}
</footer>`;
  const about = [...(posts.length ? [{url:'/blog/', nav:'Blog'}] : []), ...group('About')];
  return `<footer class="site" lang="en"><div class="cols">
  <div><h2>Practice</h2>${list(group('Practice'))}</div>
  <div><h2>Games</h2>${list(group('Games'))}</div>
  <div><h2>Keyboards</h2>${list(group('Keyboards'))}</div>
  <div><h2>${NAME}</h2>${list(about)}</div>
  ${homes.length > 1 ? `<div><h2>${SITE_TEXT.en.langs}</h2>${langList}</div>` : ''}
</div>
${fine}
</footer>`;
}
const SHELL = read('index.html');

function appPage(p){
  let html = replaceBlock(translateShell(SHELL, p.lang), 'head', headTags(p));
  const dir = RTL.includes(p.lang) ? ' dir="rtl"' : '';   // the text only: the app and its keyboard stay left to right
  html = replaceBlock(html, 'intro', `<h1 class="page-h1"${dir}>${esc(p.h1 || p.title)}</h1>`);
  const body = p.html.trim() ? `<div class="below-app"><article class="prose" lang="${p.lang}"${dir}>\n${p.html}\n</article></div>\n` : '';
  html = replaceBlock(html, 'content', body + footer(p.lang));
  const attrs = [`lang="${p.lang}"`, p.lang !== 'en' && `data-lang="${p.lang}"`,
    p.start && `data-start="${esc(p.start)}"`, p.keyboard && `data-layout="${esc(p.keyboard)}"`, p.minutes && `data-minutes="${esc(p.minutes)}"`].filter(Boolean).join(' ');
  html = html.replace('<html lang="en">', `<html ${attrs}>`);
  return withStats(absolutize(html));
}
/* Plain article page: blog, privacy, 404 */
function docPage(p, inner){ return withStats(docPageHTML(p, inner)); }
function docPageHTML(p, inner){
  const head = SHELL.slice(SHELL.indexOf('<head>') + 6, SHELL.indexOf('</head>'))
    .replace(/<!-- build:head -->[\s\S]*?<!-- \/build:head -->/, headTags(p));
  const active = u => p.url.startsWith(u) && u !== '/' ? ' class="active"' : '';
  return absolutize(`<!DOCTYPE html>
<html lang="en">
<head>${head}</head>
<body>
<header class="site">
  <div class="brand"><a href="/">Type<span>roo</span></a></div>
  <nav>
    <a href="/">Lessons</a>
    <a href="/typing-test/">Typing test</a>
    <a href="/typing-games/">Games</a>
    ${posts.length ? `<a href="/blog/"${active('/blog/')}>Blog</a>` : ''}
  </nav>
  <button class="btn sm" id="themeBtn" type="button">◐ Auto</button>
</header>
<main class="prose">
${inner}
</main>
${footer()}
<script src="js/theme.js"></script>
</body>
</html>
`);
}
const fmtDate = d => new Date(d + 'T12:00:00Z').toLocaleDateString('en-US', {year:'numeric', month:'long', day:'numeric', timeZone:'UTC'});

/* ---------- Write ---------- */
fs.rmSync(OUT, {recursive:true, force:true});
fs.mkdirSync(OUT);
for (const f of COPY) fs.cpSync(path.join(ROOT, f), path.join(OUT, f), {recursive:true});

for (const p of pages) write(fileFor(p.url), p.type === 'doc' ? docPage(p, `<h1>${esc(p.h1 || p.title)}</h1>\n${p.html}`) : appPage(p));
for (const p of posts){
  write(fileFor(p.url), docPage(p, `<article>
<h1>${esc(p.title)}</h1>
<p class="meta"><time datetime="${p.date}">${fmtDate(p.date)}</time>${p.author ? ' · ' + esc(p.author) : ''}</p>
${p.html}
<hr>
<p><a class="cta" href="${p.cta || '/'}">${esc(p.ctaText || 'Practice on Typeroo, free')}</a></p>
</article>`));
}
const blogIndex = posts.length ? {url:'/blog/', title:'Typing tips and guides', description:'Guides to touch typing, typing speed and keyboard layouts from Typeroo, the free typing tutor.'} : null;
if (blogIndex){
  write('blog/index.html', docPage(blogIndex, `<h1>${esc(blogIndex.title)}</h1>
<ul class="post-list">
${posts.map(p => `<li><time datetime="${p.date}">${fmtDate(p.date)}</time><br><a href="${p.url}">${esc(p.title)}</a><p>${esc(p.description)}</p></li>`).join('\n')}
</ul>`));
  write('blog/feed.xml', `<?xml version="1.0" encoding="utf-8"?>
<rss version="2.0"><channel>
<title>${NAME} blog</title><link>${SITE}/blog/</link><description>${esc(blogIndex.description)}</description>
${posts.slice(0, 30).map(p => `<item><title>${esc(p.title)}</title><link>${SITE}${p.url}</link><guid>${SITE}${p.url}</guid><pubDate>${new Date(p.date + 'T12:00:00Z').toUTCString()}</pubDate><description>${esc(p.description)}</description></item>`).join('\n')}
</channel></rss>
`);
}
write('404.html', docPage({url:'/404.html', title:'Page not found', description:'This page does not exist.', noindex:'true'},
  `<h1>Page not found</h1>
<p>There's nothing at this address. Try one of these:</p>
<ul><li><a href="/">Typing lessons</a></li><li><a href="/typing-test/">Typing test</a></li><li><a href="/typing-games/">Typing games</a></li></ul>`));

const entries = [
  ...pages.filter(p => p.noindex !== 'true').map(p => ({loc:p.url, mod:p.updated || lastmod(p.src)})),
  ...posts.map(p => ({loc:p.url, mod:p.updated || p.date})),
  ...(blogIndex ? [{loc:'/blog/', mod:posts[0].updated || posts[0].date}] : []),
];
write('sitemap.xml', `<?xml version="1.0" encoding="UTF-8"?>
<urlset xmlns="http://www.sitemaps.org/schemas/sitemap/0.9">
${entries.map(e => `  <url><loc>${SITE}${e.loc}</loc><lastmod>${e.mod}</lastmod></url>`).join('\n')}
</urlset>
`);
write('robots.txt', `User-agent: *\nAllow: /\n\nSitemap: ${SITE}/sitemap.xml\n`);

console.log(`built ${pages.length} pages and ${posts.length} posts into _site/`);
