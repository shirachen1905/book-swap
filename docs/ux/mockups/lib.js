// One source for look, components and shared logic. Screens only compose these.
// Colors are read from docs/ux/DESIGN.md, so the document and the mockups cannot drift apart.
const fs = require('fs'), path = require('path');
const doc = fs.readFileSync(path.join(__dirname, '..', 'DESIGN.md'), 'utf8');
const roles = [...doc.matchAll(/^\| `(\w+)` \| `(#\w{6})` \| `(#\w{6})` \|/gm)];
if (roles.length < 36) throw new Error('Color roles are missing in DESIGN.md');
const vars = dark => roles.map(([, n, l, d]) => `--${n}:${dark ? d : l}`).join(';');
const c = n => `var(--${n})`;

// Type roles from DESIGN.md
const T = {
  headlineSmall: 'font-size:24px;line-height:32px;font-weight:400',
  titleLarge: 'font-size:22px;line-height:28px;font-weight:400',
  titleMedium: 'font-size:16px;line-height:24px;font-weight:500',
  bodyLarge: 'font-size:16px;line-height:24px;font-weight:400',
  bodyMedium: 'font-size:14px;line-height:20px;font-weight:400',
  labelLarge: 'font-size:14px;line-height:20px;font-weight:500',
  labelMedium: 'font-size:12px;line-height:16px;font-weight:500',
};
const ICON = {
  map: 'M9 4 3 6v14l6-2 6 2 6-2V4l-6 2-6-2ZM9 4v14M15 6v14',
  list: 'M9 6h11M9 12h11M9 18h11M4.5 6h.01M4.5 12h.01M4.5 18h.01',
  books: 'M5 4h4v16H5zM9 4h4v16H9zM14 5l4-1 3 15-4 1z',
  person: 'M12 12a4 4 0 1 0 0-8 4 4 0 0 0 0 8ZM4 21c0-4 3.6-6 8-6s8 2 8 6',
  add: 'M12 5v14M5 12h14',
  back: 'M5 12h14M13 6l6 6-6 6',
  edit: 'M4 20l1-4L16 5l3 3L8 19l-4 1ZM14 7l3 3',
  bin: 'M4 7h16M9 7V4h6v3M6 7l1 13h10l1-13M10 11v5M14 11v5',
  search: 'M11 18a7 7 0 1 0 0-14 7 7 0 0 0 0 14ZM16 16l5 5',
  camera: 'M4 8h3l2-3h6l2 3h3v11H4zM12 16.5a3.5 3.5 0 1 0 0-7 3.5 3.5 0 0 0 0 7Z',
  pin: 'M12 21s7-6.2 7-11.5A7 7 0 0 0 5 9.5C5 14.8 12 21 12 21ZM12 12a2.5 2.5 0 1 0 0-5 2.5 2.5 0 0 0 0 5Z',
  check: 'M5 12.5l4.5 4.5L19 7.5',
  alert: 'M12 8v5M12 16.5h.01M12 21a9 9 0 1 0 0-18 9 9 0 0 0 0 18Z',
  exit: 'M10 4H5v16h5M14 8l4 4-4 4M18 12H9',
  inbox: 'M4 13l3-8h10l3 8v6H4zM4 13h5l1 3h4l1-3h5',
  target: 'M12 18a6 6 0 1 0 0-12 6 6 0 0 0 0 12ZM12 2v4M12 18v4M2 12h4M18 12h4',
};
const icon = (n, size = 24) => `<svg aria-hidden="true" width="${size}" height="${size}" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.8" stroke-linecap="round" stroke-linejoin="round" style="flex:none"><path d="${ICON[n]}"/></svg>`;

const btn = `display:inline-flex;align-items:center;justify-content:center;gap:8px;min-height:48px;box-sizing:border-box;padding:8px 24px;border-radius:24px;${T.labelLarge};font-family:inherit;cursor:pointer;`;
const S = {
  filled: btn + `border:0;background:${c('primary')};color:${c('onPrimary')}`,
  outlined: btn + `border:1px solid ${c('outline')};background:transparent;color:${c('primary')}`,
  text: btn + `border:0;padding:8px 12px;background:transparent;color:${c('primary')}`,
  danger: btn + `border:0;padding:8px 12px;background:transparent;color:${c('error')}`,
  iconBtn: `display:inline-flex;align-items:center;justify-content:center;width:48px;height:48px;border:0;border-radius:24px;background:transparent;color:${c('onSurfaceVariant')};cursor:pointer;padding:0;flex:none`,
  input: `width:100%;box-sizing:border-box;min-height:56px;padding:12px 16px;border:1px solid ${c('outline')};border-radius:8px;background:transparent;color:${c('onSurface')};${T.bodyLarge};font-family:inherit`,
  label: `display:flex;flex-direction:column;gap:4px;min-width:0;${T.labelMedium};color:${c('onSurfaceVariant')}`,
  card: `display:flex;gap:12px;padding:12px;border:1px solid ${c('outlineVariant')};border-radius:12px;background:${c('surfaceContainerLowest')};color:${c('onSurface')}`,
};

// ---- components (return markup; {{ }} holes are filled by the screen's logic)
const showIf = (key, html, hint = false) => `<sc-if value="{{ ${key} }}" hint-placeholder-val="{{ ${hint} }}">${html}</sc-if>`;
const fieldError = k => showIf(`er.${k}`, `<span role="alert" style="display:flex;align-items:center;gap:4px;color:${c('error')}">${icon('alert', 16)}<span>{{ er.${k} }}</span></span>`);
const field = (label, k, hint = '', extra = '', type = 'text') => `<label style="${S.label}">${label}<input type="${type}" value="{{ f.${k} }}" onChange="{{ on.${k} }}" aria-invalid="{{ bad.${k} }}" placeholder="${hint}" ${extra} style="${S.input}">${fieldError(k)}</label>`;
const area = (label, k, hint = '') => `<label style="${S.label}">${label}<textarea rows="2" value="{{ f.${k} }}" onChange="{{ on.${k} }}" placeholder="${hint}" style="${S.input};resize:none"></textarea></label>`;
const topBar = (title, back = '') => `<header style="flex:none;min-height:64px;box-sizing:border-box;display:flex;align-items:center;gap:4px;padding:8px ${back ? '4px' : '16px'}">${back ? `<button type="button" class="s" onClick="{{ ${back} }}" aria-label="חזרה" style="${S.iconBtn};color:${c('onSurface')}">${icon('back')}</button>` : ''}<h1 style="margin:0;${T.titleLarge}">${title}</h1></header>`;
const cover = (letter, cls) => `<span aria-hidden="true" class="cv ${cls}">${letter}</span>`;
const snackbar = showIf('msg', `<div role="status" style="position:absolute;bottom:164px;left:16px;right:16px;display:flex;align-items:center;min-height:48px;box-sizing:border-box;padding:12px 16px;border-radius:8px;background:${c('inverseSurface')};color:${c('inverseOnSurface')};${T.bodyMedium}">{{ msg }}</div>`);

const scroll = 'flex:1 1 0;min-height:0;overflow-y:auto;box-sizing:border-box;padding:0 16px 16px;display:flex;flex-direction:column;';
const grow = 'min-width:0;flex:1 1 0';
const muted = `color:${c('onSurfaceVariant')}`;
const chips = list => `<sc-for list="{{ ${list} }}" as="x" hint-placeholder-count="3"><button type="button" class="chip" aria-pressed="{{ x.on }}" onClick="{{ x.pick }}"><span class="lab">{{ x.label }}</span></button></sc-for>`;
const summary = showIf('err', `<p role="alert" style="margin:0;display:flex;gap:8px;align-items:center;padding:12px;border-radius:12px;background:${c('errorContainer')};color:${c('onErrorContainer')}">${icon('alert', 20)}<span>{{ err }}</span></p>`);
const streets = `<svg aria-hidden="true" width="100%" height="100%" viewBox="0 0 412 620" preserveAspectRatio="xMidYMid slice" style="position:absolute;inset:0"><rect width="412" height="620" fill="var(--surfaceContainerHigh)"/><path d="M0 520 Q80 500 120 560 T170 620 H0Z" fill="var(--primaryContainer)" opacity=".55"/><g fill="none" stroke="var(--surfaceContainerLowest)" stroke-linecap="round"><path d="M-10 120 L420 190" stroke-width="20"/><path d="M110 -10 L170 640" stroke-width="16"/><path d="M300 -10 L280 640" stroke-width="20"/><path d="M-10 330 L420 300" stroke-width="14"/><path d="M-10 235 L420 250M220 -10 L225 300" stroke-width="8"/></g></svg>`;

// NAV is the single menu definition for all screens.
const NAV = [['מפה', 'map'], ['רשימה', 'list'], ['הספרים שלי', 'books'], ['פרופיל', 'person']];
const navItem = (name, key, on) => {
  const look = `flex:1 1 0;display:flex;flex-direction:column;align-items:center;gap:4px;border:0;padding:0;background:transparent;font-family:inherit;${T.labelMedium};color:${c(on ? 'onSurface' : 'onSurfaceVariant')};cursor:pointer`;
  const pill = `display:flex;align-items:center;justify-content:center;width:64px;height:32px;border-radius:16px;${on ? `background:${c('secondaryContainer')};color:${c('onSecondaryContainer')}` : ''}`;
  return `<button type="button"${on ? ' aria-current="page"' : ''} onClick="{{ nav.${key} }}" style="${look}"><span style="${pill}">${icon(key)}</span>${name}</button>`;
};
const navBar = active => `<nav aria-label="ראשי" style="flex:none;min-height:80px;box-sizing:border-box;display:flex;padding:12px 8px;background:${c('surfaceContainer')}">${NAV.map(([n, k]) => navItem(n, k, n === active)).join('')}</nav>`;
const phone = (body, h) => `<div dir="rtl" ref="{{ root }}" style="position:relative;width:412px;height:${h}px;box-sizing:border-box;overflow:hidden;display:flex;flex-direction:column;background:${c('surface')};color:${c('onSurface')};font-family:Roboto,'Noto Sans Hebrew',sans-serif;${T.bodyMedium}">${body}</div>`;

// ---- logic shared by every screen (String.raw keeps regex backslashes)
const LOGIC = String.raw`
go(view,more){this.setState({view,err:'',errs:{},...more})}
text(v,m){return (v||'').trim().length>1?'':m}
form(keys){const on={};keys.forEach(k=>{on[k]=e=>{const v=e.target.value;this.setState(s=>({f:{...s.f,[k]:v},err:'',errs:{...s.errs,[k]:''}}))}});return on}
base(){const s=this.state,errs=s.errs||{};return{f:s.f,msg:s.msg||'',err:s.err||'',er:errs,bad:Object.fromEntries(Object.entries(errs).filter(e=>e[1]).map(e=>[e[0],'true'])),root:e=>{this.el=e}}}
fail(errs){const n=Object.values(errs).filter(Boolean).length;if(!n)return false;this.setState({errs,msg:'',err:n===1?'יש לתקן את השדה המסומן.':'יש לתקן את '+n+' השדות המסומנים.'});setTimeout(()=>{const e=this.el&&this.el.querySelector('[aria-invalid="true"]');if(e){e.scrollIntoView({block:'center'});e.focus({preventScroll:true})}},60);return true}
say(msg){clearTimeout(this.t3);this.setState({msg});this.t3=setTimeout(()=>this.setState({msg:''}),4000)}
flash(i){clearTimeout(this.t1);clearTimeout(this.t2);this.setState({hl:i});const calm=typeof matchMedia==='function'&&matchMedia('(prefers-reduced-motion: reduce)').matches;this.t1=setTimeout(()=>{if(this.row)this.row.scrollIntoView({block:'center',behavior:calm?'auto':'smooth'})},80);this.t2=setTimeout(()=>this.setState({hl:null}),3600)}
componentWillUnmount(){[this.t1,this.t2,this.t3,this.t4,this.t5].forEach(clearTimeout)}
`;

const CSS = dark => `body{margin:0;${vars(dark)}}
a{color:${c('primary')}}a:hover{color:${c('onSurface')}}
button:focus-visible,input:focus-visible,textarea:focus-visible{outline:3px solid ${c('tertiary')};outline-offset:2px}
input::placeholder,textarea::placeholder{color:${c('onSurfaceVariant')};opacity:1}
main{scrollbar-width:none}
.s:hover{background:${c('surfaceContainerHigh')} !important}
[aria-invalid="true"]{border:2px solid ${c('error')} !important}
.cv{flex:none;display:flex;align-items:center;justify-content:center;box-sizing:border-box;width:56px;height:80px;border-radius:8px 4px 4px 8px;border-right:5px solid rgba(0,0,0,.18);font-size:24px;font-weight:500}
.cv.a{background:${c('primary')};color:${c('onPrimary')}}
.cv.b{background:${c('tertiary')};color:${c('onTertiary')}}
.cv.c{background:${c('primaryContainer')};color:${c('onPrimaryContainer')}}
.cv.d{background:${c('tertiaryContainer')};color:${c('onTertiaryContainer')}}
.st{flex:none;align-self:flex-start;padding:4px 8px;border-radius:8px;font-size:12px;line-height:16px;font-weight:500}
.st.available{background:${c('primaryContainer')};color:${c('onPrimaryContainer')}}
.st.reserved{background:${c('tertiaryContainer')};color:${c('onTertiaryContainer')}}
.st.plain{background:${c('surfaceContainerHigh')};color:${c('onSurfaceVariant')}}
.st.given{background:${c('surfaceVariant')};color:${c('onSurfaceVariant')};box-shadow:inset 0 0 0 1px ${c('outline')}}
.chip{min-height:48px;padding:0;border:0;background:transparent;font-family:inherit;cursor:pointer}
.chip .lab{display:flex;align-items:center;min-height:32px;box-sizing:border-box;padding:0 14px;border:1px solid ${c('outline')};border-radius:8px;font-size:14px;line-height:20px;font-weight:500;color:${c('onSurfaceVariant')}}
.chip[aria-pressed="true"] .lab{background:${c('secondaryContainer')};color:${c('onSecondaryContainer')};border-color:${c('secondaryContainer')}}
.av{display:flex;align-items:center;justify-content:center;border-radius:50%;font-weight:500}
.av.a,.ph.a{background:${c('primaryContainer')};color:${c('onPrimaryContainer')}}.av.b,.ph.b{background:${c('tertiaryContainer')};color:${c('onTertiaryContainer')}}.av.d,.ph.d{background:${c('secondaryContainer')};color:${c('tertiary')}}.ph.c{background:${c('surfaceContainerHigh')};color:${c('primary')}}
.pn.available{--on:${c('onPrimary')};color:${c('primary')}}.pn.reserved{--on:${c('onTertiary')};color:${c('tertiary')}}.pn.given{--on:${c('surface')};color:${c('outline')}}
.hl{outline:3px solid ${c('tertiary')};outline-offset:-3px}
.spin{animation:spin 1s linear infinite}@keyframes spin{to{transform:rotate(360deg)}}
@media (prefers-reduced-motion:reduce){.spin{animation:none}}`;

module.exports = { c, T, S, CSS, LOGIC, icon, showIf, fieldError, field, area, topBar, cover, snackbar, navBar, phone, chips, summary, streets, scroll, grow, muted };
