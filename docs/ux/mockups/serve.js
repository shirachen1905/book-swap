// node serve.js  ->  http://localhost:4173  A small stand-in for the canvas runtime, for local checks only.
const http = require('http'), fs = require('fs'), path = require('path'), DIR = path.join(__dirname, 'project');
const RUNTIME = String.raw`
const src=document.getElementById('src'),host=document.getElementById('host');
const get=(sc,p)=>p==='true'?true:p==='false'?false:p.split('.').reduce((o,k)=>o==null?o:o[k],sc);
const ONE=/^\{\{ ([\w.]+) \}\}$/,fill=(sc,s)=>s.replace(/\{\{ ([\w.]+) \}\}/g,(_,p)=>{const v=get(sc,p);return v==null?'':v});
function add(n,sc,out){
  if(n.nodeType===3)return n.data.split(/(\{\{ [\w.]+ \}\})/).forEach(p=>{if(!ONE.test(p))return out.append(p);const e=document.createElement('span');e.textContent=fill(sc,p);out.append(e)}); // the canvas wraps values in a span too
  if(n.nodeType!==1)return;
  if(n.tagName==='TEMPLATE'){const key=ONE.exec(n.dataset.if||n.dataset.list)[1],v=get(sc,key);
    if(n.dataset.if){if(v)n.content.childNodes.forEach(c=>add(c,sc,out))}
    else (v||[]).forEach(it=>n.content.childNodes.forEach(c=>add(c,{...sc,[n.getAttribute('as')]:it},out)));return}
  const e=n.cloneNode(false);let val;
  for(const a of [...n.attributes]){const m=ONE.exec(a.value),v=m&&get(sc,m[1]);
    if(a.name==='ref'){e.removeAttribute('ref');if(v)v(e)}
    else if(a.name.startsWith('on')){e.removeAttribute(a.name);if(typeof v!=='function')console.error('no handler for '+a.value);e.addEventListener(a.name==='onchange'?(n.tagName==='SELECT'||n.type==='checkbox'?'change':'input'):a.name.slice(2),v)}
    else if(a.name==='checked'){e.removeAttribute('checked');e.checked=!!v}
    else if(a.name==='value'&&m)val=v;
    else if(a.name==='aria-invalid')v?e.setAttribute(a.name,v):e.removeAttribute(a.name);
    else e.setAttribute(a.name,fill(sc,a.value))}
  n.childNodes.forEach(c=>add(c,sc,e));if(val!==undefined)e.value=val;out.append(e)}
class DCLogic{constructor(){this.props={}}setState(u){const p=typeof u==='function'?u(this.state):u;this.state={...this.state,...p};draw()}}
let app;function draw(){const f=document.createDocumentFragment(),v=app.renderVals();src.content.childNodes.forEach(n=>add(n,v,f));const all=()=>[...host.querySelectorAll('input,select,textarea')],i=all().indexOf(document.activeElement);host.replaceChildren(f);if(i>=0&&all()[i])all()[i].focus()}
`;
http.createServer((req, res) => {
  const file = req.url.split('?')[0].slice(1) || 'Main.dc.html';
  if (!/^[\w-]+\.dc\.html$/.test(file) || !fs.existsSync(path.join(DIR, file))) { res.writeHead(404); return res.end('Not found'); }
  const s = fs.readFileSync(path.join(DIR, file), 'utf8'), cut = (a, b) => s.split(a)[1].split(b)[0];
  const body = cut('</helmet>', '</x-dc>').replace(/<sc-for list=/g, '<template data-list=').replace(/<sc-if value=/g, '<template data-if=').replace(/<\/sc-(for|if)>/g, '</template>');
  const logic = cut('data-dc-script', '</script>').replace(/^[^>]*>/, '');
  res.writeHead(200, { 'content-type': 'text/html; charset=utf-8' });
  res.end(`<!doctype html><html lang="he" dir="rtl"><head><title>${file}</title>${cut('<helmet>', '</helmet>')}</head><body><template id="src">${body}</template><div id="host"></div><script>${RUNTIME}${logic};app=new Component();draw()</script></body></html>`);
}).listen(4173, '127.0.0.1', () => console.log('http://localhost:4173'));
