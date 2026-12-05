// A small Markdown subset, enough for the series' own texts: headings, paragraphs, lists,
// fenced code, tables, quotes, links, **bold**, *italic*, `code`. HTML comments pass through
// untouched (the build uses <!-- code --> as a slot marker).
import {escapeHtml, highlightLines} from './highlight.mjs';

export function slugify(s) {
  return s.toLowerCase().replace(/<[^>]+>/g, '').replace(/[^\p{L}\p{N}]+/gu, '-').replace(/^-|-$/g, '');
}

export function inline(s) {
  const codes = [];
  s = s.replace(/`([^`]+)`/g, (_, c) => `\u0000${codes.push(c) - 1}\u0000`);
  s = escapeHtml(s);
  s = s.replace(/\*\*([^*]+)\*\*/g, '<strong>$1</strong>');
  s = s.replace(/(^|[\s(«])\*([^*\s][^*]*?)\*/g, '$1<em>$2</em>');
  s = s.replace(/\[([^\]]+)\]\(([^)\s]+)\)/g, (_, text, url) =>
    `<a href="${url}"${/^https?:/.test(url) ? ' target="_blank" rel="noopener"' : ''}>${text}</a>`);
  return s.replace(/\u0000(\d+)\u0000/g, (_, i) => `<code>${escapeHtml(codes[+i])}</code>`);
}

export function codeBlock(src, lang) {
  const lines = highlightLines(src, lang);
  return `<pre class="code" data-lang="${lang || 'text'}"><code>${lines.map(l => `<span class="line">${l || ' '}</span>`).join('')}</code></pre>`;
}

/** Markdown to HTML. Returns {html, title}: the first # heading is taken out as the page title. */
export function markdown(src) {
  const lines = src.replace(/\r\n/g, '\n').split('\n');
  const out = [];
  let title = '', para = [];
  const flush = () => { if (para.length) { out.push(`<p>${inline(para.join(' '))}</p>`); para = []; } };

  for (let i = 0; i < lines.length; i++) {
    const line = lines[i];
    let m;
    if ((m = line.match(/^```(\w*)\s*$/))) {
      flush();
      const body = [];
      while (++i < lines.length && !/^```\s*$/.test(lines[i])) body.push(lines[i]);
      out.push(codeBlock(body.join('\n'), m[1] === 'text' ? '' : m[1]));
    } else if (/^\s*<!--.*-->\s*$/.test(line)) {
      flush(); out.push(line.trim());
    } else if ((m = line.match(/^(#{1,4})\s+(.*)$/))) {
      flush();
      if (m[1].length === 1 && !title) { title = m[2]; continue; }
      const n = m[1].length, text = inline(m[2]);
      out.push(`<h${n} id="${slugify(m[2])}">${text}</h${n}>`);
    } else if (/^-{3,}\s*$/.test(line)) {
      flush(); out.push('<hr>');
    } else if (/^\|/.test(line) && /^\|[\s:|-]+\|\s*$/.test(lines[i + 1] || '')) {
      flush();
      const cells = l => l.trim().replace(/^\||\|$/g, '').split('|').map(c => inline(c.trim()));
      const head = cells(line);
      i++;
      const rows = [];
      while (i + 1 < lines.length && /^\|/.test(lines[i + 1])) rows.push(cells(lines[++i]));
      out.push(`<div class="table"><table><thead><tr>${head.map(c => `<th>${c}</th>`).join('')}</tr></thead><tbody>${
        rows.map(r => `<tr>${r.map(c => `<td>${c}</td>`).join('')}</tr>`).join('')}</tbody></table></div>`);
    } else if (/^>\s?/.test(line)) {
      flush();
      const body = [line.replace(/^>\s?/, '')];
      while (i + 1 < lines.length && /^>\s?/.test(lines[i + 1])) body.push(lines[++i].replace(/^>\s?/, ''));
      out.push(`<blockquote><p>${inline(body.join(' '))}</p></blockquote>`);
    } else if ((m = line.match(/^(\s*)([-*]|\d+\.)\s+(.*)$/))) {
      flush();
      const ordered = /\d/.test(m[2]);
      const items = [m[3]];
      while (i + 1 < lines.length) {
        const next = lines[i + 1];
        const item = next.match(/^\s*([-*]|\d+\.)\s+(.*)$/);
        if (item && /\d/.test(item[1]) === ordered) { items.push(item[2]); i++; }
        else if (/^\s{2,}\S/.test(next)) { items[items.length - 1] += ' ' + next.trim(); i++; }
        else break;
      }
      const tag = ordered ? 'ol' : 'ul';
      out.push(`<${tag}>${items.map(t => `<li>${inline(t)}</li>`).join('')}</${tag}>`);
    } else if (!line.trim()) {
      flush();
    } else {
      para.push(line.trim());
    }
  }
  flush();
  return {html: out.join('\n'), title};
}
