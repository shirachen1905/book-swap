// Log in, sign up, profile and edit profile (UC1, UC2, UC8).
const { c, T, S, icon, showIf, field, topBar, summary, navBar, scroll, muted } = require('./lib');

const logo = `<div style="display:flex;flex-direction:column;align-items:center;gap:8px;padding:56px 0 16px;text-align:center"><span style="display:flex;align-items:center;justify-content:center;width:72px;height:72px;border-radius:16px;background:${c('primary')};color:${c('onPrimary')}">${icon('books', 40)}</span><h1 style="margin:0;${T.headlineSmall}">Book Swap</h1><p style="margin:0;${T.bodyLarge};${muted}">ספרים עוברים בין שכנים</p></div>`;
const email = field('אימייל', 'email', 'name@example.com', 'inputmode="email" autocomplete="off"');
const login = `<main style="${scroll}gap:16px">${logo}${email}${field('סיסמה', 'pass', 'לפחות 6 תווים', 'autocomplete="off"', 'password')}${summary}<button type="button" onClick="{{ login }}" style="${S.filled};flex:none">התחברות</button><button type="button" class="s" onClick="{{ toSignup }}" style="${S.text};flex:none">אין לך חשבון? הרשמה</button></main>`;
const signup = topBar('הרשמה', 'toLogin') + `<main style="${scroll}gap:16px">${field('שם מלא', 'name', 'השם שיוצג לשכנים')}${email}${field('סיסמה', 'pass', 'לפחות 6 תווים', 'autocomplete="off"', 'password')}${field('אימות סיסמה', 'pass2', 'אותה סיסמה שוב', 'autocomplete="off"', 'password')}${summary}<button type="button" onClick="{{ signup }}" style="${S.filled};flex:none">יצירת חשבון</button><button type="button" class="s" onClick="{{ toLogin }}" style="${S.text};flex:none">כבר יש לך חשבון? התחברות</button></main>`;

const avatar = (letter, cls, size) => `<span aria-hidden="true" class="av ${cls}" style="width:${size}px;height:${size}px;font-size:${Math.round(size / 2.4)}px">${letter}</span>`;
const stat = (n, label) => `<div style="flex:1 1 0;display:flex;flex-direction:column;align-items:center;gap:4px;padding:12px 4px;border-radius:12px;background:${c('surfaceContainerLow')}"><span style="${T.titleLarge};color:${c('primary')}">{{ ${n} }}</span><span style="${T.labelMedium};${muted}">${label}</span></div>`;
const profile = topBar('פרופיל') + `<main style="${scroll}gap:16px"><div style="display:flex;flex-direction:column;align-items:center;gap:8px;padding:16px 0">${avatar('{{ meLetter }}', '{{ meCls }}', 96)}<h2 style="margin:0;${T.headlineSmall}">{{ meName }}</h2><span dir="ltr" style="${muted}">{{ meMail }}</span></div><div style="display:flex;gap:8px">${stat('nAvailable', 'זמינים')}${stat('nReserved', 'שמורים')}${stat('nGiven', 'נמסרו')}</div><button type="button" onClick="{{ toEditMe }}" style="${S.filled};flex:none">${icon('edit', 20)}עריכת הפרופיל</button><button type="button" class="s" onClick="{{ logout }}" style="${S.outlined};flex:none">${icon('exit', 20)}התנתקות</button></main>` + navBar('פרופיל');
const editMe = topBar('עריכת הפרופיל', 'toProfile') + `<main style="${scroll}gap:16px"><div style="display:flex;flex-direction:column;align-items:center;gap:8px;padding:16px 0">${avatar('{{ meLetter }}', '{{ draftCls }}', 96)}<button type="button" class="s" onClick="{{ swapPhoto }}" style="${S.text}">${icon('camera', 20)}החלפת התמונה</button></div>${field('שם מלא', 'name', 'השם שיוצג לשכנים')}${summary}<div style="display:flex;gap:8px"><button type="button" onClick="{{ saveMe }}" style="${S.filled};flex:1">שמירת השינויים</button><button type="button" class="s" onClick="{{ toProfile }}" style="${S.outlined}">ביטול</button></div></main>`;

const members = String.raw`
mail(v){return /^[^\s@]+@[^\s@]+\.[^\s@]{2,}$/.test((v||'').trim())?'':'יש להזין אימייל כמו name@example.com.'}
passed(v){return (v||'').length>=6?'':'הסיסמה צריכה לפחות 6 תווים.'}
enter(me,msg){this.go('map',{me,loc:'ask',f:{...this.FRESH}});this.say(msg)}
login(){const f=this.state.f;if(this.fail({email:this.mail(f.email),pass:this.passed(f.pass)}))return;
if(f.email.trim()==='unknown@example.com')return this.setState({err:'האימייל או הסיסמה לא נכונים. אפשר לנסות שוב.'});
this.enter({...this.state.me,mail:f.email.trim()},'טוב לראות אותך שוב.')}
signup(){const f=this.state.f;if(this.fail({name:this.text(f.name,'יש להזין שם.'),email:this.mail(f.email),pass:this.passed(f.pass),pass2:f.pass2&&f.pass2===f.pass?'':'הסיסמאות לא זהות.'}))return;
this.enter({name:f.name.trim(),mail:f.email.trim(),cls:'b'},'החשבון נוצר.')}
saveMe(){const s=this.state;if(this.fail({name:this.text(s.f.name,'יש להזין שם.')}))return;this.go('profile',{me:{...s.me,name:s.f.name.trim(),cls:s.draft}});this.say('הפרופיל עודכן.')}
valsAccount(){const s=this.state,count=k=>String(s.rows.filter(r=>r.status===k).length),clean=v=>()=>this.go(v,{msg:'',f:{...this.FRESH}});
return{isLogin:s.view==='login',isSignup:s.view==='signup',isProfile:s.view==='profile',isEditMe:s.view==='editMe',
login:()=>this.login(),signup:()=>this.signup(),toLogin:clean('login'),toSignup:clean('signup'),logout:()=>{this.go('login',{f:{...this.FRESH}});this.say('התנתקת מהחשבון.')},
meName:s.me.name,meMail:s.me.mail,meLetter:s.me.name[0],meCls:s.me.cls,draftCls:s.draft,nAvailable:count('available'),nReserved:count('reserved'),nGiven:count('given'),
toProfile:()=>this.go('profile'),toEditMe:()=>this.go('editMe',{msg:'',draft:s.me.cls,f:{...this.FRESH,name:s.me.name}}),swapPhoto:()=>this.setState({draft:s.draft==='a'?'b':s.draft==='b'?'d':'a'}),saveMe:()=>this.saveMe()}}`;

module.exports = {
  views: showIf('isLogin', login) + showIf('isSignup', signup) + showIf('isProfile', profile) + showIf('isEditMe', editMe),
  members, vals: 'valsAccount', state: `me:{name:'דנה פרץ',mail:'dana@example.com',cls:'b'},draft:'b'`,
  rows: [{ title: 'Account', frames: [
    ['Main', 'Log in · UC1', `view:'login'`],
    ['LogInError', 'Log in: wrong details · UC1', `view:'login',f:{...this.FRESH,email:'unknown@example.com',pass:'123456'},err:'האימייל או הסיסמה לא נכונים. אפשר לנסות שוב.'`],
    ['SignUp', 'Sign up · UC1', `view:'signup'`],
    ['Profile', 'Profile and log out · UC2, UC8', `view:'profile'`],
    ['EditProfile', 'Edit profile · UC2', `view:'editMe',f:{...this.FRESH,name:'דנה פרץ'}`],
  ] }],
};
