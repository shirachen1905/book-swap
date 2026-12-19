// Map, list by distance and book details (UC4, UC5, UC7 from the seeker's side).
const { c, T, S, icon, showIf, topBar, chips, streets, cover, navBar, scroll, grow, muted } = require('./lib');

// ---- map (M6)
const pins = `<sc-for list="{{ pins }}" as="p" hint-placeholder-count="6"><button type="button" class="{{ p.cls }}" onClick="{{ p.open }}" aria-label="{{ p.label }}" style="position:absolute;left:{{ p.left }};top:{{ p.top }};width:48px;height:48px;margin:-44px 0 0 -24px;padding:0;border:0;background:transparent;cursor:pointer"><svg aria-hidden="true" width="48" height="48" viewBox="0 0 24 24" fill="none"><path d="M12 22s7.5-6.5 7.5-12.3A7.5 7.5 0 0 0 4.5 9.7C4.5 15.5 12 22 12 22Z" fill="currentColor" stroke="var(--surface)" stroke-width="1"/><path d="{{ p.mark }}" stroke="var(--on)" stroke-width="1.5" stroke-linecap="round" stroke-linejoin="round"/></svg></button></sc-for>`;
const dot = showIf('hasLoc', `<span aria-hidden="true" style="position:absolute;left:50%;top:48%;width:16px;height:16px;margin:-8px 0 0 -8px;box-sizing:border-box;border:3px solid ${c('surfaceContainerLowest')};border-radius:50%;background:${c('tertiary')};box-shadow:0 0 0 10px color-mix(in srgb,${c('tertiary')} 25%,transparent)"></span>`, true);
const ask = showIf('locAsk', `<section aria-label="הרשאת מיקום" style="position:absolute;left:16px;right:16px;bottom:16px;padding:16px;border-radius:16px;background:${c('surfaceContainerLowest')};box-shadow:0 2px 8px rgba(0,0,0,.25);display:flex;flex-direction:column;gap:8px"><h2 style="margin:0;${T.titleMedium}">להציג ספרים קרובים אלייך?</h2><p style="margin:0;${muted}">המיקום משמש למרכוז המפה ולחישוב מרחק. הוא מתפרסם רק אם בוחרים בו כנקודת איסוף.</p><div style="display:flex;gap:8px"><button type="button" onClick="{{ allow }}" style="${S.filled};flex:1">אישור מיקום</button><button type="button" class="s" onClick="{{ deny }}" style="${S.text}">לא עכשיו</button></div></section>`);
const banner = (key, ico, text, action, label) => showIf(key, `<div role="status" style="flex:none;display:flex;align-items:center;gap:8px;margin:0 16px 8px;padding:4px 12px;border-radius:12px;background:${c('tertiaryContainer')};color:${c('onTertiaryContainer')}">${icon(ico, 20)}<span style="${grow}">${text}</span><button type="button" class="s" onClick="{{ ${action} }}" style="${S.text};color:inherit">${label}</button></div>`);
const map = topBar('ספרים בסביבה') + `<div role="group" aria-label="סינון לפי סטטוס" style="flex:none;display:flex;gap:8px;padding:0 16px 8px">${chips('mapFilters')}</div>` + banner('locDenied', 'target', 'אין גישה למיקום, אז המפה מוצגת לפי מרכז העיר.', 'allow', 'אישור') +
  `<main style="position:relative;flex:1 1 0;min-height:0;overflow:hidden">${streets}${dot}${pins}${showIf('locOk', `<button type="button" onClick="{{ center }}" aria-label="מרכוז המפה במיקום שלי" style="${S.iconBtn};position:absolute;bottom:16px;left:16px;background:${c('surfaceContainerLowest')};color:${c('primary')};box-shadow:0 1px 4px rgba(0,0,0,.3)">${icon('target')}</button>`, true)}${ask}</main>` + navBar('מפה');

// ---- list by distance (M7, S2, S3, S4)
const near = `<button type="button" class="s" onClick="{{ b.open }}" style="${S.card};flex:none;text-align:start;font-family:inherit;cursor:pointer">${cover('{{ b.letter }}', '{{ b.cv }}')}<span style="${grow};display:flex;flex-direction:column;gap:2px"><span style="${T.titleMedium}">{{ b.title }}</span><span style="${T.bodyMedium};${muted}">{{ b.by }}</span><span style="display:flex;align-items:center;gap:4px;${T.bodyMedium};color:${c('primary')}">${icon('pin', 16)}{{ b.distText }}</span></span><span class="{{ b.tagCls }}">{{ b.tag }}</span></button>`;
const nothing = `<div style="display:flex;flex-direction:column;align-items:center;gap:12px;padding:40px 16px;text-align:center;${muted}">${icon('search')}<p style="margin:0;${T.bodyLarge}">לא נמצאו ספרים מתאימים בסביבה.</p><button type="button" class="s" onClick="{{ resetList }}" style="${S.outlined}">ניקוי החיפוש</button></div>`;
const findBox = `<label style="flex:none;display:flex;align-items:center;gap:8px;min-height:56px;box-sizing:border-box;padding:0 16px;border-radius:28px;background:${c('surfaceContainerHigh')};${muted}">${icon('search')}<input type="text" aria-label="חיפוש לפי שם ספר או סופר/ת" value="{{ f.find }}" onChange="{{ on.find }}" placeholder="שם ספר או סופר/ת" style="${grow};border:0;background:transparent;padding:12px 0;color:${c('onSurface')};${T.bodyLarge};font-family:inherit"></label>`;
const more = showIf('hasMore', `<button type="button" class="s" onClick="{{ loadMore }}" style="${S.text};flex:none">{{ moreText }}</button>`, true);
const list = topBar('ספרים זמינים') + banner('offline', 'alert', 'אין חיבור לרשת. מוצגים ספרים שנשמרו במכשיר.', 'retry', 'ניסיון חוזר') +
  `<main onScroll="{{ onScroll }}" style="${scroll}gap:8px">${findBox}<div role="group" aria-label="סינון לפי מרחק" style="flex:none;display:flex;gap:8px">${chips('distFilters')}</div><sc-for list="{{ near }}" as="b" hint-placeholder-count="5">${near}</sc-for>${showIf('noNear', nothing)}${more}</main>` + navBar('רשימה');

// ---- book details (M8, S1)
const photo = `<div class="{{ d.photoCls }}" style="position:relative;flex:none;height:200px;border-radius:16px;overflow:hidden"><svg role="img" aria-label="תמונת העותק" width="100%" height="100%" viewBox="0 0 380 200" preserveAspectRatio="xMidYMid slice"><rect y="150" width="380" height="50" fill="var(--surfaceContainerHighest)"/><g transform="rotate(-6 190 100)"><rect x="140" y="32" width="100" height="138" rx="6" fill="currentColor"/><rect x="230" y="32" width="10" height="138" rx="3" fill="rgba(0,0,0,.22)"/><path d="M156 62h60M156 78h42" stroke="var(--surface)" stroke-width="5" stroke-linecap="round"/></g></svg><span style="position:absolute;bottom:8px;right:8px;padding:4px 8px;border-radius:8px;background:${c('surface')};color:${c('onSurface')};${T.labelMedium}">תמונת העותק</span></div>`;
const fact = (label, value) => `<div style="${grow};padding:12px;border-radius:12px;background:${c('surfaceContainerLow')}"><span style="display:block;${T.labelMedium};${muted}">${label}</span>{{ ${value} }}</div>`;
const part = (key, title, value) => showIf(key, `<section><h3 style="margin:0 0 4px;${T.titleMedium}">${title}</h3><p style="margin:0;${T.bodyLarge}">{{ ${value} }}</p></section>`, true);
const actions = showIf('canAsk', `<button type="button" onClick="{{ request }}" style="${S.filled}">בקשת הספר</button>`, true) +
  showIf('asked', `<div role="status" style="display:flex;gap:8px;align-items:center;padding:12px;border-radius:12px;background:${c('primaryContainer')};color:${c('onPrimaryContainer')}">${icon('check')}<span style="${grow}">הבקשה נשלחה. הסטטוס יתעדכן כאן.</span></div><button type="button" class="s" onClick="{{ unrequest }}" style="${S.outlined}">ביטול הבקשה</button>`) +
  showIf('taken', `<p role="status" style="margin:0;padding:12px;border-radius:12px;background:${c('surfaceContainer')};text-align:center">{{ takenText }}</p>`) +
  showIf('isOwn', `<div style="display:flex;gap:8px"><button type="button" onClick="{{ editOwn }}" style="${S.filled};flex:1">${icon('edit', 20)}עריכת הספר</button><button type="button" class="s" onClick="{{ delOwn }}" style="${S.danger}">${icon('bin', 20)}מחיקה</button></div>`);
const details = topBar('פרטי הספר', 'fromDetails') + `<main style="${scroll}gap:16px">${photo}<div style="display:flex;gap:12px;align-items:flex-start">${cover('{{ d.letter }}', '{{ d.cv }}')}<div style="${grow};display:flex;flex-direction:column;gap:4px;align-items:flex-start"><h2 style="margin:0;${T.headlineSmall}">{{ d.title }}</h2><span style="${T.bodyLarge};${muted}">{{ d.by }}</span><span class="{{ d.stCls }}">{{ d.statusText }}</span></div></div><div style="display:flex;gap:8px">${fact('מרחק', 'd.distText')}${fact('מצב הספר', 'd.condText')}${fact('נמסר על ידי', 'd.owner')}</div>${part('d.desc', 'על הספר', 'd.desc')}${part('d.note', 'הערה על העותק', 'd.note')}</main><footer style="flex:none;display:flex;flex-direction:column;gap:8px;padding:12px 16px 16px;background:${c('surface')};border-top:1px solid ${c('outlineVariant')}">${actions}</footer>`;

const members = String.raw`
others=[
{id:'o1',title:'בית בקצה השדה',author:'נורית גל',year:'2018',cond:'good',status:'available',cv:'b',owner:'רון אביב',px:22,py:22,desc:'זוג צעיר עובר לכפר קטן ומגלה שהבית כבר מכיר אותם.',note:'עטוף בניילון'},
{id:'o2',title:'שבע דקות לחצות',author:'אלון ריבק',year:'2022',cond:'new',status:'available',cv:'a',owner:'יעל שרון',px:78,py:28,desc:'מותחן שמתרחש כולו בלילה אחד בתחנת רכבת.',note:'נקרא פעם אחת'},
{id:'o3',title:'מתכונים של יום חול',author:'סיגל אמיר',year:'2017',cond:'worn',status:'available',cv:'d',owner:'משה דיין-לוי',px:30,py:66,desc:'ארוחות פשוטות בחצי שעה.',note:'יש כתם קטן בעמוד 40'},
{id:'o4',title:'המפה החסרה',author:'גיא נבון',year:'2015',cond:'good',status:'reserved',cv:'c',owner:'יעל שרון',px:70,py:74,desc:'שלושה חברים מחפשים רחוב שנעלם מהמפה.',note:''},
{id:'o5',title:'שיעורים בתכנות',author:'ענבר צור',year:'2024',cond:'new',status:'available',cv:'b',owner:'עומר כץ',px:86,py:52,desc:'מבוא לתכנות עם תרגילים פתורים.',note:''},
{id:'o6',title:'הלילה של הינשופים',author:'הדס לביא',year:'2011',cond:'worn',status:'available',cv:'a',owner:'רון אביב',px:16,py:48,desc:'ספר ילדים על יער שמתעורר כשכולם ישנים.',note:''},
{id:'o7',title:'כשהרכבת איחרה',author:'דורון מאיר',year:'2020',cond:'good',status:'available',cv:'c',owner:'שקד מזרחי',px:62,py:15,desc:'סיפורים קצרים על מפגשים מקריים.',note:''},
{id:'o8',title:'אטלס קטן לכוכבים',author:'מאיה רום',year:'2019',cond:'good',status:'given',cv:'d',owner:'עומר כץ',px:50,py:84,desc:'מדריך לצפייה בשמיים מהמרפסת.',note:''},
{id:'o9',title:'שיחות עם הים',author:'תמר אלוני',year:'2023',cond:'new',status:'available',cv:'c',owner:'שקד מזרחי',px:88,py:86,desc:'יומן מסע לאורך החוף.',note:''},
{id:'o10',title:'חתול על הגג ממול',author:'איתי מור',year:'2016',cond:'good',status:'available',cv:'b',owner:'יעל שרון',px:36,py:13,desc:'ידידות לא צפויה בין שכן לחתול.',note:''}]
MARK={available:'M9.2 7.2h5.6v5H9.2zM12 7.2v5',reserved:'M12 6.9v3l2 1.3',given:'M9.4 9.9l1.9 1.9 3.4-3.9'}
far(b){return Math.round(Math.hypot(b.px-50,b.py-48)*.5)*50}
view(b){const s=this.state,m=this.far(b);return{...b,m,letter:b.title[0],by:b.author+' · '+b.year,stCls:'st '+b.status,statusText:this.STAT[b.status],condText:this.COND[b.cond],owner:b.mine?'הספר שלך':b.owner,photoCls:'ph '+b.cv,
distText:s.loc!=='ok'?'לא ידוע':m<50?'ממש כאן':m<1000?m+' מ׳ ממך':(m/1000).toFixed(1)+' ק״מ ממך',open:()=>this.go('details',{book:b.id,from:s.view,msg:''})}}
shared(){return[...this.state.rows.map(r=>({...r,mine:true})),...this.others].map(b=>this.view(b))}
loadMore(){if(this.state.busy)return;this.setState({busy:true});this.t5=setTimeout(()=>this.setState(s=>({busy:false,shown:s.shown+6})),700)}
valsNearby(){const s=this.state,all=this.shared(),q=s.f.find.trim(),pick=(k,v)=>({on:String(s[k]===v),pick:()=>this.setState({[k]:v,shown:6})});
const found=all.filter(b=>b.status==='available'&&(s.loc!=='ok'||b.m<=s.max)&&(b.title.includes(q)||b.author.includes(q))).sort((a,b)=>a.m-b.m),d=all.find(b=>b.id===s.book)||all[0],asked=s.asked.includes(d.id);
return{isMapView:s.view==='map',isList:s.view==='list',isDetails:s.view==='details',
pins:all.filter(b=>s.show==='all'||b.status===s.show).map(b=>({cls:'pn '+b.status,left:b.px+'%',top:b.py+'%',mark:this.MARK[b.status],label:b.title+', '+b.statusText,open:b.open})),
mapFilters:[['all','הכול'],['available','זמין'],['reserved','שמור'],['given','נמסר']].map(([k,label])=>({label,...pick('show',k)})),
locAsk:s.loc==='ask',locDenied:s.loc==='no',locOk:s.loc==='ok',hasLoc:s.loc==='ok',allow:()=>{this.setState({loc:'ok'});this.say('המפה מוצגת לפי המיקום שלך.')},deny:()=>this.setState({loc:'no',msg:''}),center:()=>this.say('המפה ממורכזת במיקום שלך.'),
offline:s.offline,retry:()=>{this.setState({offline:false});this.say('החיבור חזר, והרשימה מעודכנת.')},
distFilters:[[9999,'הכול'],[1000,'עד 1 ק״מ'],[500,'עד 500 מ׳']].map(([k,label])=>({label,...pick('max',k)})),resetList:()=>this.setState(p=>({max:9999,f:{...p.f,find:''}})),
near:found.slice(0,s.shown).map(b=>({...b,tag:b.mine?'שלך':b.condText,tagCls:'st plain'})),noNear:!found.length,hasMore:found.length>s.shown,moreText:s.busy?'טוענים עוד ספרים…':'עוד ספרים',loadMore:()=>this.loadMore(),
onScroll:e=>{const t=e.currentTarget;if(found.length>s.shown&&t.scrollTop>0&&t.scrollTop+t.clientHeight>t.scrollHeight-60)this.loadMore()},
d,isOwn:!!d.mine,asked:asked&&!d.mine,canAsk:!d.mine&&!asked&&d.status==='available',taken:!d.mine&&d.status!=='available',takenText:d.status==='given'?'הספר כבר נמסר.':'הספר שמור כרגע למישהו אחר.',
request:()=>this.setState({asked:[...s.asked,d.id]}),unrequest:()=>this.setState({asked:s.asked.filter(i=>i!==d.id)}),fromDetails:()=>this.go(s.from),
editOwn:()=>this.edit(s.rows.findIndex(r=>r.id===d.id)),delOwn:()=>this.setState({del:s.rows.findIndex(r=>r.id===d.id)})}}`;

module.exports = {
  views: showIf('isMapView', map) + showIf('isList', list) + showIf('isDetails', details),
  members, vals: 'valsNearby', state: `loc:'ok',show:'all',max:9999,shown:6,busy:false,offline:false,book:'o2',from:'list',asked:[]`,
  rows: [{ title: 'Find a nearby book', frames: [
    ['Map', 'Map · UC4', `view:'map'`],
    ['MapAsk', 'Map: ask for location · UC4', `view:'map',loc:'ask'`],
    ['MapDenied', 'Map: location denied · UC4', `view:'map',loc:'no'`],
    ['NearbyList', 'List by distance · UC4', `view:'list'`],
    ['ListOffline', 'List: offline · UC4', `view:'list',offline:true`],
    ['BookDetails', 'Book details · UC5', `view:'details'`],
    ['BookRequested', 'Book details: requested · UC7', `view:'details',asked:['o2']`],
  ] }],
};
