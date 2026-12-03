// Builds the small public site for andrewboehner.com (hosted as a Render static site):
// a home page and each app's privacy policy, rendered from the listing/PRIVACY-published.md files.
// Zero dependencies. Run: node build.js  -> writes ./public
const fs = require('fs'), path = require('path');
const OUT = path.join(__dirname, 'public');
fs.rmSync(OUT, { recursive: true, force: true });
fs.mkdirSync(OUT, { recursive: true });

const esc = (s) => s.replace(/&/g, '&amp;').replace(/</g, '&lt;').replace(/>/g, '&gt;');
const inline = (s) => esc(s)
  .replace(/\*\*([^*]+)\*\*/g, '<strong>$1</strong>')
  .replace(/`([^`]+)`/g, '<code>$1</code>')
  .replace(/([A-Za-z0-9._%+-]+@andrewboehner\.com)/g, '<a href="mailto:$1">$1</a>');
function md(src) {
  const out = []; let list = false;
  for (const line of src.split(/\r?\n/)) {
    if (/^- /.test(line)) { if (!list) { out.push('<ul>'); list = true; } out.push('<li>' + inline(line.slice(2)) + '</li>'); continue; }
    if (list) { out.push('</ul>'); list = false; }
    if (/^# /.test(line)) out.push('<h1>' + inline(line.slice(2)) + '</h1>');
    else if (/^## /.test(line)) out.push('<h2>' + inline(line.slice(3)) + '</h2>');
    else if (line.trim()) out.push('<p>' + inline(line) + '</p>');
  }
  if (list) out.push('</ul>');
  return out.join('\n');
}
const page = (title, body) => `<!doctype html>
<html lang="en"><head><meta charset="utf-8"><meta name="viewport" content="width=device-width, initial-scale=1">
<title>${esc(title)}</title>
<style>
:root{color-scheme:light dark}body{font:16px/1.6 system-ui,-apple-system,Segoe UI,Roboto,sans-serif;max-width:46rem;margin:0 auto;padding:2.5rem 1.25rem 4rem}
h1{font-size:1.9rem;line-height:1.2}h2{font-size:1.2rem;margin-top:2rem}a{color:#0b63ce}@media(prefers-color-scheme:dark){a{color:#6cb0ff}}
nav{font-size:.95rem;margin-bottom:2rem}footer{margin-top:3rem;font-size:.9rem;opacity:.75}code{font-size:.95em}
</style></head><body>
<nav><a href="/">Andrew Boehner</a></nav>
${body}
<footer>© 2026 Andrew Boehner · <a href="/terms.html">Terms of use</a> · <a href="mailto:support@andrewboehner.com">support@andrewboehner.com</a></footer>
</body></html>
`;

const apps = [
  { slug: 'tallywise', name: 'Tallywise', what: 'Team points, badges and leaderboards for finished work, with an assistant that answers questions about them.', privacy: path.join(__dirname, '..', 'trophies', 'listing', 'PRIVACY-published.md'), docs: path.join(__dirname, '..', 'trophies', 'docs') },
  { slug: 'proofsheet', name: 'Proofsheet', what: 'Print work items as board cards, detail sheets and lists; save as PDF or export CSV and HTML.', privacy: path.join(__dirname, '..', 'print-issues', 'listing', 'PRIVACY-published.md'), docs: path.join(__dirname, '..', 'print-issues', 'docs') },
];
// Copy each product's own help pages (index, guides, security statement) next to its privacy policy.
for (const a of apps) {
  if (!a.docs || !fs.existsSync(a.docs)) continue;
  fs.mkdirSync(path.join(OUT, a.slug), { recursive: true });
  for (const f of fs.readdirSync(a.docs)) if (/\.(html|css|svg)$/.test(f)) fs.copyFileSync(path.join(a.docs, f), path.join(OUT, a.slug, f));
  a.hasDocs = true;
}
for (const a of apps) {
  if (!fs.existsSync(a.privacy)) { console.log('skip (no published privacy policy yet):', a.slug); continue; }
  fs.mkdirSync(path.join(OUT, a.slug), { recursive: true });
  fs.writeFileSync(path.join(OUT, a.slug, 'privacy.html'), page(a.name + ' Privacy Policy', md(fs.readFileSync(a.privacy, 'utf8'))));
  a.ok = true;
}
fs.writeFileSync(path.join(OUT, 'terms.html'), page('Terms of Use', md(fs.readFileSync(path.join(__dirname, 'TERMS.md'), 'utf8'))));
const list = apps.filter((a) => a.ok).map((a) => `<li><strong>${esc(a.name)}</strong>: ${esc(a.what)} ${a.hasDocs ? `<a href="/${a.slug}/">Documentation</a> · ` : ''}<a href="/${a.slug}/privacy.html">Privacy policy</a></li>`).join('\n');
fs.writeFileSync(path.join(OUT, 'index.html'), page('Andrew Boehner', `<h1>Andrew Boehner</h1>
<p>Software and apps.</p>
<h2>Products</h2>
<ul>
${list}
</ul>
<p>Support and privacy questions: <a href="mailto:support@andrewboehner.com">support@andrewboehner.com</a>. See also the <a href="/terms.html">terms of use</a>.</p>`));
console.log('built', fs.readdirSync(OUT, { recursive: true }).join(', '));
