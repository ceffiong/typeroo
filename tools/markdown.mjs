/* A small Markdown converter for the site's own pages and posts (trusted content).
   Blocks: # headings, paragraphs, - and 1. lists, > quotes, --- rules, | tables |, raw HTML lines, ``` code.
   Inline: **bold**, *italic*, `code`, [links](url), ![images](src). Inline HTML such as <kbd>F</kbd> passes through. */

const escHTML = s => s.replace(/&/g, '&amp;').replace(/</g, '&lt;').replace(/>/g, '&gt;').replace(/"/g, '&quot;');
export const slug = s => s.toLowerCase().replace(/<[^>]+>/g, '').replace(/&\w+;/g, '').replace(/[^\p{L}\p{N}]+/gu, '-').replace(/^-|-$/g, '');

export function inline(s){
  const codes = [];
  s = s.replace(/`([^`]+)`/g, (m, c) => { codes.push(`<code>${escHTML(c)}</code>`); return `\u0000${codes.length - 1}\u0000`; });
  s = s.replace(/&(?![#\w]+;)/g, '&amp;');
  s = s.replace(/!\[([^\]]*)\]\(([^)\s]+)\)/g, (m, alt, src) => `<img src="${src}" alt="${escHTML(alt)}" loading="lazy">`);
  s = s.replace(/\[([^\]]+)\]\(([^)\s]+)\)/g, (m, txt, href) => `<a href="${href}"${/^https?:/.test(href) ? ' rel="noopener"' : ''}>${txt}</a>`);
  s = s.replace(/\*\*(.+?)\*\*/g, '<strong>$1</strong>');
  s = s.replace(/(^|[^*\w])\*(?!\s)(.+?)\*(?!\w)/g, '$1<em>$2</em>');
  return s.replace(/\u0000(\d+)\u0000/g, (m, i) => codes[i]);
}

export function markdown(src){
  const lines = src.replace(/\r\n?/g, '\n').split('\n');
  const out = []; let i = 0;
  const isBlank = l => !l.trim();
  const startsBlock = l => /^(#{1,6}\s|[-*]\s|\d+\.\s|>|```|\||<|---\s*$)/.test(l);
  while (i < lines.length){
    const l = lines[i];
    if (isBlank(l)){ i++; continue; }
    let m;
    if ((m = l.match(/^(#{1,6})\s+(.*?)\s*$/))){
      const n = m[1].length, text = inline(m[2]);
      out.push(n >= 2 ? `<h${n} id="${slug(text)}">${text}</h${n}>` : `<h1>${text}</h1>`); i++; continue;
    }
    if (/^---\s*$/.test(l)){ out.push('<hr>'); i++; continue; }
    if (l.startsWith('```')){
      const code = []; i++;
      while (i < lines.length && !lines[i].startsWith('```')) code.push(lines[i++]);
      i++; out.push(`<pre><code>${escHTML(code.join('\n'))}</code></pre>`); continue;
    }
    if (l.startsWith('<')){                     // raw HTML block, up to the next blank line
      const html = [];
      while (i < lines.length && !isBlank(lines[i])) html.push(lines[i++]);
      out.push(html.join('\n')); continue;
    }
    if (l.startsWith('>')){
      const q = [];
      while (i < lines.length && lines[i].startsWith('>')) q.push(lines[i++].replace(/^>\s?/, ''));
      out.push(`<blockquote>${markdown(q.join('\n'))}</blockquote>`); continue;
    }
    if (l.startsWith('|')){
      const rows = [];
      while (i < lines.length && lines[i].startsWith('|')) rows.push(lines[i++]);
      const cells = r => r.replace(/^\||\|\s*$/g, '').split('|').map(c => inline(c.trim()));
      const hasHead = rows[1] && /^\|[\s:|-]+\|?\s*$/.test(rows[1]);
      const head = hasHead ? `<thead><tr>${cells(rows[0]).map(c => `<th>${c}</th>`).join('')}</tr></thead>` : '';
      const body = (hasHead ? rows.slice(2) : rows).map(r => `<tr>${cells(r).map(c => `<td>${c}</td>`).join('')}</tr>`).join('');
      out.push(`<table>${head}<tbody>${body}</tbody></table>`); continue;
    }
    if ((m = l.match(/^([-*]|\d+\.)\s/))){
      const ordered = /\d/.test(m[1]), re = ordered ? /^\d+\.\s+/ : /^[-*]\s+/;
      const items = [];
      while (i < lines.length && (re.test(lines[i]) || (/^\s{2,}\S/.test(lines[i]) && items.length))){
        if (re.test(lines[i])) items.push(lines[i].replace(re, '')); else items[items.length - 1] += ' ' + lines[i].trim();
        i++;
      }
      const tag = ordered ? 'ol' : 'ul';
      out.push(`<${tag}>${items.map(x => `<li>${inline(x)}</li>`).join('')}</${tag}>`); continue;
    }
    const para = [];
    while (i < lines.length && !isBlank(lines[i]) && !(para.length && startsBlock(lines[i]))) para.push(lines[i++]);
    out.push(`<p>${inline(para.join(' '))}</p>`);
  }
  return out.join('\n');
}

/* Front matter: a block of "key: value" lines between --- lines at the top of the file */
export function frontMatter(src){
  const m = src.match(/^---\n([\s\S]*?)\n---\n?/);
  if (!m) return {data:{}, body:src};
  const data = {};
  for (const line of m[1].split('\n')){
    const kv = line.match(/^(\w+):\s*(.*)$/);
    if (kv) data[kv[1]] = kv[2].replace(/^"(.*)"$/, '$1').trim();
  }
  return {data, body:src.slice(m[0].length)};
}
