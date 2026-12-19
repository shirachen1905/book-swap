// My books, add, edit, pickup point, delete and requests (UC3, UC6, UC7).
const { c, T, S, icon, showIf, fieldError, field, area, topBar, cover, navBar, chips, streets, summary, scroll, grow, muted } = require('./lib');

// ---- my books (UC6)
const bookCard = `<article class="{{ r.cls }}" ref="{{ r.ref }}" style="${S.card};flex:none;padding-bottom:4px">${cover('{{ r.letter }}', '{{ r.cv }}')}<div style="${grow};display:flex;flex-direction:column">
<div style="display:flex;gap:8px;align-items:flex-start"><h2 style="margin:0;${grow};${T.titleMedium}">{{ r.title }}</h2><span class="{{ r.stCls }}">{{ r.statusText }}</span></div>
<span style="${muted}">{{ r.by }}</span>
<div style="display:flex;align-items:center"><span style="${grow};${muted}">{{ r.condText }}</span><button type="button" class="s" onClick="{{ r.edit }}" aria-label="{{ r.editLabel }}" style="${S.iconBtn}">${icon('edit', 20)}</button><button type="button" class="s" onClick="{{ r.del }}" aria-label="{{ r.delLabel }}" style="${S.iconBtn}">${icon('bin', 20)}</button></div>
</div></article>`;
const emptyList = `<div style="display:flex;flex-direction:column;align-items:center;gap:12px;padding:48px 16px;text-align:center;${muted}">${icon('books')}<p style="margin:0;${T.bodyLarge}">אין כאן ספרים בסטטוס הזה.</p><button type="button" class="s" onClick="{{ showAll }}" style="${S.outlined}">הצגת כל הספרים</button></div>`;
const fab = `<button type="button" onClick="{{ add }}" style="position:absolute;bottom:96px;left:16px;display:flex;align-items:center;gap:8px;min-height:56px;padding:0 20px;border:0;border-radius:16px;background:${c('primary')};color:${c('onPrimary')};${T.labelLarge};font-family:inherit;box-shadow:0 2px 6px rgba(0,0,0,.28);cursor:pointer">${icon('add')}הוספת ספר</button>`;
const mine = extra => topBar('הספרים שלי') +
  `<main style="${scroll}gap:8px;padding-bottom:96px"><div role="group" aria-label="סינון לפי סטטוס" style="display:flex;gap:8px">${chips('filters')}</div>${extra}
<sc-for list="{{ rows }}" as="r" hint-placeholder-count="4">${bookCard}</sc-for>${showIf('empty', emptyList)}</main>` + fab + navBar('הספרים שלי');

// ---- add a book: search in Open Library (UC3)
const spinner = `<div role="status" style="display:flex;align-items:center;justify-content:center;gap:12px;padding:24px"><svg class="spin" aria-hidden="true" width="28" height="28" viewBox="0 0 24 24" fill="none" stroke="var(--primary)" stroke-width="3" stroke-linecap="round"><path d="M12 3a9 9 0 1 1-9 9"/></svg>מחפשים…</div>`;
const resultCard = `<button type="button" class="s" onClick="{{ b.pick }}" style="${S.card};flex:none;align-items:center;text-align:start;font-family:inherit;cursor:pointer">${cover('{{ b.letter }}', '{{ b.cv }}')}<span style="${grow};display:flex;flex-direction:column"><span style="${T.titleMedium}">{{ b.title }}</span><span style="${T.bodyMedium};${muted}">{{ b.by }}</span></span></button>`;
const notFound = `<div role="status" style="padding:16px;border-radius:12px;background:${c('surfaceContainerHighest')}"><h2 style="margin:0 0 4px;${T.titleMedium}">לא מצאנו את הספר</h2><p style="margin:0;${muted}">אפשר לבדוק את האיות, או להזין את הפרטים ידנית.</p></div>`;
const search = topBar('הוספת ספר', 'toMine') +
  `<main style="${scroll}gap:16px"><p style="margin:0;${muted}">נמלא עבורך את הפרטים מתוך Open Library.</p>${field('שם הספר או ISBN', 'q', 'לדוגמה: הנמל הישן')}<button type="button" onClick="{{ runSearch }}" style="${S.filled};flex:none">${icon('search', 20)}חיפוש</button>
${showIf('loading', spinner)}${showIf('hasResults', `<h2 style="margin:0;${T.titleMedium}">תוצאות חיפוש</h2>`, true)}<sc-for list="{{ results }}" as="b" hint-placeholder-count="3">${resultCard}</sc-for>${showIf('noResults', notFound)}
<button type="button" class="s" onClick="{{ manual }}" style="${S.outlined};flex:none">הזנה ידנית</button></main>`;

// ---- details form, for add and for edit (UC3, UC6)
const photo = `<section aria-label="תמונת העותק" style="display:flex;flex-direction:column;gap:4px"><button type="button" class="s" onClick="{{ shoot }}" aria-invalid="{{ bad.photo }}" style="${S.outlined};min-height:64px;border-radius:12px;width:100%">${showIf('hasPhoto', `<span style="display:flex;align-items:center;gap:8px">${icon('check')}התמונה צורפה · צילום מחדש</span>`)}${showIf('noPhoto', `<span style="display:flex;align-items:center;gap:8px">${icon('camera')}צילום העותק שלך</span>`, true)}</button><span style="${T.labelMedium}">${fieldError('photo')}</span></section>`;
const condition = `<section aria-label="מצב הספר" style="display:flex;flex-direction:column"><span style="${T.labelMedium};${muted}">מצב הספר</span><div style="display:flex;gap:8px">${chips('conds')}</div><span style="${T.labelMedium}">${fieldError('cond')}</span></section>`;
const point = `<section aria-label="נקודת איסוף" style="display:flex;align-items:center;gap:12px;padding:4px 12px;border-radius:12px;background:${c('surfaceContainer')}">${icon('pin')}<span style="${grow}"><span style="display:block;${T.labelMedium};${muted}">נקודת איסוף</span>{{ placeText }}</span><button type="button" class="s" onClick="{{ toMap }}" style="${S.text}">שינוי</button></section>`;
const form = topBar('{{ formTitle }}', 'fromForm') +
  `<main style="${scroll}gap:16px">${field('שם הספר', 'title', 'לדוגמה: הנמל הישן')}<div style="display:flex;gap:12px"><div style="flex:2 1 0;min-width:0">${field('שם הסופר/ת', 'author', 'שם מלא')}</div><div style="${grow}">${field('שנת הוצאה', 'year', '2019', 'inputmode="numeric"')}</div></div>${area('תקציר (לא חובה)', 'desc', 'על מה הספר?')}${photo}${condition}${field('הערה (לא חובה)', 'note', 'לדוגמה: יש סימוני עיפרון')}${point}${summary}
<div style="display:flex;gap:8px"><button type="button" onClick="{{ save }}" style="${S.filled};flex:1">{{ saveLabel }}</button><button type="button" class="s" onClick="{{ toMine }}" style="${S.outlined}">ביטול</button></div></main>`;

// ---- pickup point on the map (UC3, M4)
const marker = `<span aria-hidden="true" style="position:absolute;left:{{ pinX }};top:{{ pinY }};width:48px;height:48px;margin:-44px 0 0 -24px;pointer-events:none;color:${c('primary')}"><svg width="48" height="48" viewBox="0 0 24 24" fill="currentColor"><path d="M12 22s7.5-6.5 7.5-12.3A7.5 7.5 0 0 0 4.500 9.700C4.500 15.500 12 22 12 22Z"/><circle cx="12" cy="9.700" r="2.800" fill="var(--onPrimary)"/></svg></span>`;
const pickup = topBar('נקודת איסוף', 'toForm') +
  `<main style="flex:1 1 0;min-height:0;display:flex;flex-direction:column"><div style="position:relative;flex:1 1 0;min-height:0;overflow:hidden">${streets}<button type="button" onClick="{{ place }}" aria-label="הזזת הסיכה לנקודה שנלחצה במפה" style="position:absolute;inset:0;width:100%;height:100%;border:0;background:transparent;cursor:pointer"></button>${marker}<button type="button" onClick="{{ gps }}" aria-label="חזרה למיקום שלי" style="${S.iconBtn};position:absolute;bottom:16px;left:16px;background:${c('surfaceContainerLowest')};color:${c('primary')};box-shadow:0 1px 4px rgba(0,0,0,.3)">${icon('target')}</button></div>
<div style="flex:none;padding:16px;display:flex;flex-direction:column;gap:12px;background:${c('surfaceContainerLow')}"><h2 style="margin:0;${T.titleMedium}">{{ placeText }}</h2><p style="margin:0;${muted}">אפשר לבחור פינת רחוב קרובה, כדי לא לחשוף את כתובת הבית.</p><button type="button" onClick="{{ toForm }}" style="${S.filled}">אישור הנקודה</button></div></main>`;

// ---- delete confirmation (UC6)
const dialog = showIf('asking', `<div style="position:absolute;inset:0;display:flex;align-items:center;justify-content:center;padding:24px;background:rgba(0,0,0,.45)"><section role="alertdialog" aria-label="מחיקת ספר" style="box-sizing:border-box;width:100%;max-width:320px;padding:24px;border-radius:16px;background:${c('surfaceContainerHigh')}"><h2 style="margin:0 0 12px;${T.headlineSmall}">למחוק את הספר?</h2><p style="margin:0 0 20px;${muted}">{{ delText }}</p><div style="display:flex;justify-content:flex-end;gap:8px"><button type="button" class="s" onClick="{{ keep }}" style="${S.text}">ביטול</button><button type="button" class="s" onClick="{{ remove }}" style="${S.danger}">מחיקת הספר</button></div></section></div>`);

// ---- requests for my books (UC7, the owner's side)
const reqBanner = showIf('hasReq', `<button type="button" class="s" onClick="{{ toRequests }}" style="flex:none;display:flex;align-items:center;gap:8px;min-height:48px;padding:8px 12px;border:0;border-radius:12px;background:${c('tertiaryContainer')};color:${c('onTertiaryContainer')};${T.labelLarge};font-family:inherit;text-align:start;cursor:pointer">${icon('inbox')}<span style="${grow}">{{ reqText }}</span><span>הצגה</span></button>`, true);
const requests = topBar('בקשות לספרים שלי', 'toMine') + `<main style="${scroll}gap:8px"><sc-for list="{{ reqs }}" as="q" hint-placeholder-count="2"><article style="${S.card};flex:none;flex-direction:column"><div style="display:flex;gap:12px">${cover('{{ q.letter }}', '{{ q.cv }}')}<div style="${grow};display:flex;flex-direction:column;gap:4px;align-items:flex-start"><h2 style="margin:0;${T.titleMedium}">{{ q.title }}</h2><span style="${muted}">{{ q.whoText }}</span><span class="{{ q.stCls }}">{{ q.statusText }}</span></div></div><div style="display:flex;gap:8px"><button type="button" onClick="{{ q.next }}" style="${S.filled};flex:1;padding:8px 12px">{{ q.nextText }}</button><button type="button" class="s" onClick="{{ q.drop }}" style="${S.outlined};padding:8px 16px">{{ q.dropText }}</button></div></article></sc-for>${showIf('noReq', `<div style="display:flex;flex-direction:column;align-items:center;gap:12px;padding:48px 16px;text-align:center;${muted}">${icon('inbox')}<p style="margin:0;${T.bodyLarge}">אין בקשות שמחכות לך.</p><button type="button" class="s" onClick="{{ toMine }}" style="${S.outlined}">לספרים שלי</button></div>`)}</main>`;

const members = String.raw`
FRESH={q:'',title:'',author:'',year:'',desc:'',note:'',cond:'',photo:false,px:50,py:48,moved:false,email:'',pass:'',pass2:'',name:'',find:''}
books=[{id:'m1',title:'הנמל הישן',author:'תמר אלוני',year:'2019',cond:'new',status:'available',cv:'a',px:60,py:38,desc:'סיפור על משפחה שחוזרת לעיר חוף אחרי עשרים שנה.',note:''},
{id:'m2',title:'מבוא לסטטיסטיקה',author:'ד"ר אורי שקד',year:'2021',cond:'good',status:'reserved',cv:'b',px:44,py:58,desc:'ספר לימוד עם תרגילים ופתרונות.',note:'יש סימוני עיפרון בפרק 3'},
{id:'m3',title:'קיץ אחד בגליל',author:'מיכל ברק',year:'2016',cond:'worn',status:'available',cv:'c',px:64,py:60,desc:'',note:'הכריכה מקופלת בפינה'},
{id:'m4',title:'האי של נגה',author:'יעל דרורי',year:'2012',cond:'good',status:'given',cv:'d',px:38,py:36,desc:'',note:''}]
catalog=[{title:'הגן שמעבר לגשר',author:'רותם נחמני',year:'2020',cv:'b',desc:'שתי שכנות מטפחות יחד גן נטוש ומגלות סוד ישן.'},
{title:'הגן הסודי של סבתא',author:'איתי מור',year:'2014',cv:'a',desc:'סיפורים קצרים על צמחים וזיכרונות.'},
{title:'גן בעיר הגדולה',author:'ליאת שני',year:'2023',cv:'d',desc:'מדריך לגינון במרפסת.'}]
COND={new:'כמו חדש',good:'טוב',worn:'משומש'}
STAT={available:'זמין',reserved:'שמור',given:'נמסר'}
fill(b){this.go('form',{msg:'',f:{...this.FRESH,...b}})}
edit(i){this.setState({open:i});this.fill({...this.state.rows[i],photo:true})}
mark(id,status,msg,reqs){this.setState(s=>({rows:s.rows.map(r=>r.id===id?{...r,status}:r),reqs:reqs(s.reqs)}));this.say(msg)}
runSearch(){const q=this.state.f.q.trim();if(this.state.loading||this.fail({q:this.text(q,'יש להזין שם ספר או ISBN.')}))return;this.setState({loading:true,found:null,err:''});this.t4=setTimeout(()=>this.finish(),900)}
finish(){const q=this.state.f.q.trim();this.setState({loading:false,found:this.catalog.filter(b=>b.title.includes(q)||b.author.includes(q))})}
save(){const s=this.state,f=s.f,isNew=s.open===null,y=Number(f.year);
if(this.fail({title:this.text(f.title,'יש להזין את שם הספר.'),author:this.text(f.author,'יש להזין שם סופר/ת.'),year:/^\d{4}$/.test(f.year.trim())&&y>=1450&&y<=2026?'':'שנה ב-4 ספרות.',photo:f.photo?'':'צריך לצלם את העותק שלך.',cond:f.cond?'':'יש לבחור את מצב הספר.'}))return;
const row={...f,id:isNew?'n'+(s.rows.length+1)+f.title.length:f.id,title:f.title.trim(),author:f.author.trim(),status:isNew?'available':f.status,cv:f.cv||'c'};
this.go('mine',{filter:'all',rows:isNew?[row,...s.rows]:s.rows.map((r,i)=>i===s.open?row:r)});this.say(isNew?'הספר נוסף, והוא מופיע במפה וברשימה.':'השינויים נשמרו.');this.flash(isNew?0:s.open)}
valsBooks(){const s=this.state,f=s.f,isNew=s.open===null,set=o=>this.setState(p=>({f:{...p.f,...o}})),clear=k=>this.setState(p=>({err:'',errs:{...p.errs,[k]:''}}));
const rows=s.rows.map((r,i)=>({...r,i})).filter(r=>s.filter==='all'||r.status===s.filter),deco=b=>({...b,letter:b.title[0],by:b.author+' · '+b.year}),waiting=s.reqs.filter(q=>!q.ok).length,without=q=>l=>l.filter(x=>x.n!==q.n);
return{isMine:s.view==='mine',isSearch:s.view==='search',isForm:s.view==='form',isPickup:s.view==='pickup',isReqs:s.view==='requests',
filters:[['all','הכול'],['available','זמין'],['reserved','שמור'],['given','נמסר']].map(([k,label])=>({label,on:String(s.filter===k),pick:()=>this.setState({filter:k})})),showAll:()=>this.setState({filter:'all'}),empty:!rows.length,
rows:rows.map(r=>({...deco(r),cls:r.i===s.hl?'hl':'',ref:e=>{if(e&&r.i===this.state.hl)this.row=e},stCls:'st '+r.status,statusText:this.STAT[r.status],condText:'מצב: '+this.COND[r.cond],editLabel:'עריכת '+r.title,delLabel:'מחיקת '+r.title,edit:()=>this.edit(r.i),del:()=>this.setState({del:r.i,msg:''})})),
hasReq:s.reqs.length>0,noReq:!s.reqs.length,reqText:waiting===1?'בקשה חדשה אחת מחכה לך':waiting?waiting+' בקשות חדשות מחכות לך':'בקשות שאישרת',toRequests:()=>this.go('requests',{msg:''}),
reqs:s.reqs.map(q=>{const b=s.rows.find(r=>r.id===q.id);return{...deco(b),whoText:q.who+(q.ok?' · הבקשה אושרה':' · מבקש/ת את הספר'),stCls:'st '+b.status,statusText:this.STAT[b.status],nextText:q.ok?'סימון כנמסר':'אישור ושמירת הספר',dropText:q.ok?'ביטול השמירה':'דחייה',
next:()=>q.ok?this.mark(q.id,'given','הספר סומן כנמסר.',without(q)):this.mark(q.id,'reserved','הספר שמור עבור '+q.who+'.',l=>l.map(x=>x.n===q.n?{...x,ok:true}:x)),drop:()=>q.ok?this.mark(q.id,'available','הספר זמין שוב.',without(q)):this.mark(q.id,b.status,'הבקשה נדחתה.',without(q))}}),
add:()=>this.go('search',{open:null,found:null,loading:false,msg:'',f:{...this.FRESH}}),toMine:()=>this.go('mine'),fromForm:()=>this.go(isNew?'search':'mine'),toForm:()=>this.setState({view:'form'}),toMap:()=>this.setState({view:'pickup'}),
runSearch:()=>this.runSearch(),loading:s.loading,hasResults:!!(s.found&&s.found.length),noResults:!!(s.found&&!s.found.length),results:(s.found||[]).map(b=>({...deco(b),pick:()=>this.fill({...b,q:f.q})})),manual:()=>this.fill({q:f.q}),
formTitle:isNew?'פרטי הספר':'עריכת ספר',saveLabel:isNew?'פרסום הספר':'שמירת השינויים',save:()=>this.save(),hasPhoto:!!f.photo,noPhoto:!f.photo,shoot:()=>{set({photo:true});clear('photo')},
conds:Object.entries(this.COND).map(([k,label])=>({label,on:String(f.cond===k),pick:()=>{set({cond:k});clear('cond')}})),
placeText:f.moved?'נקודה שבחרת במפה':isNew?'המיקום הנוכחי שלך':'נקודת האיסוף השמורה',pinX:f.px+'%',pinY:f.py+'%',gps:()=>set({px:50,py:48,moved:false}),
place:e=>{const b=e.currentTarget.getBoundingClientRect();if(!e.clientX&&!e.clientY)return;set({px:(e.clientX-b.left)/b.width*100,py:(e.clientY-b.top)/b.height*100,moved:true})},
asking:s.del!==null,delText:s.del===null?'':'"'+s.rows[s.del].title+'" יוסר מהמפה ומהרשימה אצל כולם. אי אפשר לבטל את המחיקה.',keep:()=>this.setState({del:null}),
remove:()=>{this.setState(p=>({view:'mine',reqs:p.reqs.filter(q=>q.id!==p.rows[p.del].id),rows:p.rows.filter((_,i)=>i!==p.del),del:null}));this.say('הספר נמחק.')}}}`;

const PICKED = `{...this.FRESH,...this.catalog[0],photo:true,cond:'good',note:'נקרא פעם אחת'}`;
const ERRORS = `errs:{author:'יש להזין שם סופר/ת.',year:'שנה ב-4 ספרות.',photo:'צריך לצלם את העותק שלך.',cond:'יש לבחור את מצב הספר.'},err:'יש לתקן את 4 השדות המסומנים.'`;
module.exports = {
  views: showIf('isMine', mine(reqBanner), true) + showIf('isSearch', search) + showIf('isForm', form) + showIf('isPickup', pickup) + showIf('isReqs', requests), dialog,
  members, vals: 'valsBooks', state: `rows:this.books,filter:'all',open:null,del:null,hl:null,loading:false,found:null,reqs:[{n:1,id:'m1',who:'רון אביב',ok:false},{n:2,id:'m2',who:'שקד מזרחי',ok:true}]`,
  rows: [{ title: 'Give a book away', frames: [
    ['MyBooks', 'My books · UC6', `view:'mine'`],
    ['AddSearch', 'Add book: search · UC3', `view:'search',f:{...this.FRESH,q:'גן'},found:this.catalog`],
    ['AddForm', 'Add book: details · UC3', `view:'form',f:${PICKED}`],
    ['AddErrors', 'Add book: errors · UC3', `view:'form',f:{...this.FRESH,title:'הגן שמעבר לגשר'},${ERRORS}`, 1000],
    ['PickupPoint', 'Pickup point · UC3', `view:'pickup',f:${PICKED}`],
    ['DeleteBook', 'Delete book · UC6', `view:'mine',del:2`],
    ['Requests', 'Requests for my books · UC7', `view:'requests'`],
  ] }],
};
