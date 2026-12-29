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
}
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
    : p.url === '/'
      ? {'@context':'https://schema.org', '@graph':[
          {'@type':'WebSite', name:NAME, url:SITE + '/'},
          {'@type':'WebApplication', name:NAME, url:SITE + '/', description:p.description, applicationCategory:'EducationalApplication',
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
    ...(posts.length ? [`<link rel="alternate" type="application/rss+xml" title="${NAME} blog" href="${SITE}/blog/feed.xml">`] : []),
    ...(p.noindex === 'true' ? ['<meta name="robots" content="noindex">'] : []),
    ...(ld ? [`<script type="application/ld+json">${JSON.stringify(ld).replace(/</g, '\\u003c')}</script>`] : []),
  ].join('\n');
}
function footer(){
  const group = g => pages.filter(p => p.group === g).sort((a, b) => (+a.order || 99) - (+b.order || 99));
  const list = items => `<ul>${items.map(p => `<li><a href="${p.url}">${esc(p.nav || p.title)}</a></li>`).join('')}</ul>`;
  const about = [...(posts.length ? [{url:'/blog/', nav:'Blog'}] : []), ...group('About')];
  return `<footer class="site" lang="en"><div class="cols">
  <div><h2>Practice</h2>${list(group('Practice'))}</div>
  <div><h2>Games</h2>${list(group('Games'))}</div>
  <div><h2>Keyboards</h2>${list(group('Keyboards'))}</div>
  <div><h2>${NAME}</h2>${list(about)}</div>
</div>
<p class="fine">${NAME} is free, with no account and no ads. Your progress stays in your browser.</p>
</footer>`;
}
const SHELL = read('index.html');

function appPage(p){
  let html = replaceBlock(SHELL, 'head', headTags(p));
  html = replaceBlock(html, 'intro', `<h1 class="page-h1">${esc(p.h1 || p.title)}</h1>`);
  const body = p.html.trim() ? `<div class="below-app"><article class="prose" lang="en">\n${p.html}\n</article></div>\n` : '';
  html = replaceBlock(html, 'content', body + footer());
  const attrs = [p.start && `data-start="${esc(p.start)}"`, p.keyboard && `data-layout="${esc(p.keyboard)}"`, p.minutes && `data-minutes="${esc(p.minutes)}"`].filter(Boolean).join(' ');
  if (attrs) html = html.replace('<html lang="en">', `<html lang="en" ${attrs}>`);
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
