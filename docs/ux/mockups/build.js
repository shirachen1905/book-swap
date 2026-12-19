// node build.js  ->  project/*.dc.html + project/canvas.json, with checks.
const fs = require('fs'), path = require('path');
const { CSS } = require('./lib'), screens = require('./screens');
const TITLE = 'Book Swap mockups', OUT = path.join(__dirname, 'project');
fs.mkdirSync(OUT, { recursive: true });
const boards = {}; let bad = 0;
for (const s of screens) {
  const html = `<!doctype html>
<html lang="he" dir="rtl">
<head>
<meta charset="utf-8">
<title>${s.title.split(' · ')[0].replace(/&/g, '&amp;')}</title>
<script src="./support.js"></script>
</head>
<body>
<x-dc>
<helmet>
<link rel="stylesheet" href="https://fonts.googleapis.com/css2?family=Noto+Sans+Hebrew:wght@400;500&amp;family=Roboto:wght@400;500&amp;display=swap">
<style>
${CSS(s.dark)}
</style>
</helmet>
${s.body}
</x-dc>
<script type="text/x-dc" data-dc-script data-props='{"$preview":{"width":${s.w},"height":${s.h}}}'>
class Component extends DCLogic {
${s.logic}
}
</script>
</body>
</html>
`;
  fs.writeFileSync(path.join(OUT, s.file), html);
  boards[s.file] = { x: s.x, y: s.y, w: s.w, h: s.h, title: s.title, page: s.page, is_interactive: true, ...(s.w > 500 ? { expand: 'fill' } : {}) };
  // Template faults are silent in the canvas, so catch them here.
  const faults = [];
  for (const t of ['div', 'main', 'nav', 'aside', 'section', 'label', 'span', 'button', 'a', 'table', 'tbody', 'tr', 'th', 'td', 'select', 'article', 'header', 'footer', 'h3', 'h1', 'h2', 'p', 'textarea', 'svg', 'g', 'sc-if', 'sc-for']) {
    const open = (s.body.match(new RegExp(`<${t}[\\s>]`, 'g')) || []).length, close = s.body.split(`</${t}>`).length - 1;
    if (open !== close) faults.push(`<${t}> ${open} opened, ${close} closed`);
  }
  const v = new Function(`class DCLogic{};class Component extends DCLogic{${s.logic}\n};return new Component()`)().renderVals();
  const loops = new Set([...s.body.matchAll(/ as="(\w+)"/g)].map(m => m[1]));
  for (const m of s.body.matchAll(/\{\{ ([^}]*?) \}\}/g)) {
    const [root, key] = m[1].split('.');
    if (!/^[\w.]+$/.test(m[1])) faults.push(`${m[0]} is an expression`);
    else if (root !== 'true' && root !== 'false' && !loops.has(root) && (v[root] === undefined || (['on', 'nav'].includes(root) && v[root][key] === undefined))) faults.push(`${m[0]} has no value`);
  }
  for (const m of s.body.matchAll(/href="([\w-]+\.dc\.html)"/g)) if (!screens.some(o => o.file === m[1])) faults.push(`broken link ${m[1]}`);
  for (const o of screens) if (o !== s && o.page === s.page && o.x < s.x + s.w && s.x < o.x + o.w && o.y < s.y + s.h && s.y < o.y + o.h) faults.push(`overlaps ${o.file}`);
  bad += faults.length; console.log(s.file, faults.length ? [...new Set(faults)].join(' | ') : 'ok');
}
fs.writeFileSync(path.join(OUT, 'canvas.json'), JSON.stringify({ v: 3, createdOnFiles: { v: 1, at: new Date().toISOString().replace(/\.\d+/, '') }, title: TITLE, launch: { view: 'canvas' }, pages: screens.pages, boards, order: Object.keys(boards), notes: screens.notes, designSystems: [] }, null, 1));
process.exitCode = bad ? 1 : 0;
