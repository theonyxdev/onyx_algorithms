// Tiny syntax highlighter for the languages the series uses. No dependencies:
// the build must run on a bare Node in CI and locally.

const KEYWORDS = {
  python: 'and as assert break class continue def del elif else except False finally for from global if import in is lambda None nonlocal not or pass raise return True try while with yield',
  typescript: 'as break case catch class const continue default do else export extends false finally for from function if import in instanceof interface let new null of readonly return switch this throw true try type typeof undefined var void while yield',
};
const BUILTINS = {
  python: 'print len range set dict list tuple float int str enumerate abs min max sorted heapq deque',
  typescript: 'Map Set Math console Array Infinity Generator number string boolean',
};
const PATTERNS = {
  python: /("""[\s\S]*?"""|'''[\s\S]*?'''|f?"(?:\\.|[^"\\\n])*"|f?'(?:\\.|[^'\\\n])*')|(#[^\n]*)|(\b\d+(?:\.\d+)?\b)|([A-Za-z_]\w*)|(\s+)|([\s\S])/g,
  typescript: /(`(?:\\.|[^`\\])*`|"(?:\\.|[^"\\\n])*"|'(?:\\.|[^'\\\n])*')|(\/\/[^\n]*|\/\*[\s\S]*?\*\/)|(\b\d+(?:\.\d+)?\b)|([A-Za-z_$][\w$]*)|(\s+)|([\s\S])/g,
};
PATTERNS.javascript = PATTERNS.typescript;
KEYWORDS.javascript = KEYWORDS.typescript;
BUILTINS.javascript = BUILTINS.typescript;

export const escapeHtml = s => s.replace(/&/g, '&amp;').replace(/</g, '&lt;').replace(/>/g, '&gt;');

/** Split source into [class, text] tokens. Unknown languages come back as one plain token. */
function tokenize(src, lang) {
  const re = PATTERNS[lang];
  if (!re) return [['', src]];
  const kw = new Set(KEYWORDS[lang].split(' ')), bi = new Set(BUILTINS[lang].split(' '));
  const out = [];
  let prevWord = '';
  re.lastIndex = 0;
  for (let m; (m = re.exec(src));) {
    const [text, str, com, num, word] = m;
    let cls = '';
    if (str) cls = 'str';
    else if (com) cls = 'com';
    else if (num) cls = 'num';
    else if (word) {
      if (kw.has(word)) cls = 'kw';
      else if (prevWord === 'def' || prevWord === 'function' || /^\s*\(/.test(src.slice(re.lastIndex))) cls = 'fn';
      else if (bi.has(word)) cls = 'bi';
      else if (prevWord === 'type' || prevWord === 'class' || /^[A-Z]/.test(word)) cls = 'ty';
      prevWord = word;
    } else if (!/^\s+$/.test(text)) {
      prevWord = ''; // `def name` counts across spaces only
    }
    out.push([cls, text]);
  }
  return out;
}

/** Highlighted HTML split into lines: each line is one string, spans never cross a line break. */
export function highlightLines(src, lang) {
  const lines = [''];
  for (const [cls, text] of tokenize(src.replace(/\r\n/g, '\n').replace(/\n$/, ''), lang)) {
    text.split('\n').forEach((part, i) => {
      if (i > 0) lines.push('');
      if (part) lines[lines.length - 1] += cls ? `<span class="t-${cls}">${escapeHtml(part)}</span>` : escapeHtml(part);
    });
  }
  return lines;
}
