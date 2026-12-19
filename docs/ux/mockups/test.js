// node test.js  ->  plays the flows without a browser. Add one block per screen.
const screens = require('./screens'); let n = 0, bad = 0;
const ok = (c, m) => { n++; if (!c) { bad++; console.log('FAIL', m); } };
const load = file => {
  const c = new Function('class DCLogic{setState(u){const p=typeof u==="function"?u(this.state):u;this.state={...this.state,...p}}}\nclass Component extends DCLogic{' + screens.find(s => s.file === file).logic + '\n}\nreturn new Component()')();
  return { c, get v() { return c.renderVals(); }, type(k, value) { c.renderVals().on[k]({ target: { value } }); } };
};
const marked = s => Object.keys(s.v.bad).sort().join();
const titles = s => s.v.rows.map(r => r.title).join();
const tap = { clientX: 50, clientY: 50, currentTarget: { getBoundingClientRect: () => ({ left: 0, top: 0, width: 100, height: 100 }) } };

// Add a book (UC3)
let s = load('MyBooks.dc.html'); const count = s.v.rows.length;
s.v.add(); ok(s.v.isSearch && s.v.f.q === '', 'add opens an empty search');
s.v.runSearch(); ok(marked(s) === 'q' && !s.v.loading, 'empty search is refused');
s.type('q', 'הגן'); s.v.runSearch(); ok(s.v.loading, 'a loading indicator is shown');
s.c.finish(); ok(s.v.hasResults && s.v.results.length === 2, 'results: ' + s.v.results.length);
s.v.results[0].pick(); ok(s.v.isForm && s.v.f.author === 'רותם נחמני' && s.v.f.desc, 'a result fills the details'); s.v.fromForm();
s.type('q', 'אין ספר כזה'); s.v.runSearch(); s.c.finish(); ok(s.v.noResults, 'no result offers manual entry');
s.v.manual(); s.v.save(); ok(marked(s) === 'author,cond,photo,title,year', 'empty form marks every field: ' + marked(s));
s.type('title', 'ספר חדש'); ok(!s.v.bad.title, 'typing clears the mark');
s.type('author', 'נועם כהן'); s.type('year', '3020'); s.v.shoot(); s.v.conds[1].pick(); s.v.save(); ok(marked(s) === 'year', 'a future year is refused');
s.type('year', '2018'); s.v.toMap(); s.v.place(tap); s.v.toForm();
ok(s.v.f.title === 'ספר חדש' && s.v.placeText === 'נקודה שבחרת במפה', 'the map keeps the form and the new point');
s.v.save(); ok(s.v.isMine && s.v.rows.length === count + 1 && s.v.rows[0].title === 'ספר חדש' && s.v.rows[0].cls === 'hl' && s.v.rows[0].statusText === 'זמין', 'new book is first, highlighted and available');

// Edit and delete (UC6)
const before = titles(s); s.v.rows[2].edit(); s.type('note', 'עודכן'); s.v.save();
ok(titles(s) === before && s.v.rows[2].note === 'עודכן' && s.v.rows[2].statusText === 'שמור', 'edit keeps order and status');
s.v.rows[0].del(); s.v.keep(); ok(s.v.rows.length === count + 1, 'cancel keeps the book');
s.v.rows[0].del(); s.v.remove(); ok(s.v.rows.length === count && !s.v.asking, 'delete removes the book');
s.v.filters[3].pick(); s.v.rows[0].del(); s.v.remove(); ok(s.v.empty, 'an empty filter has an empty state');
s.v.showAll(); ok(s.v.rows.length === count - 1 && !titles(s).includes('האי של נגה'), 'delete in a filtered list removed the right book');
s = load('MyBooks.dc.html');
for (let i = 0; i < count; i++) { s.v.rows[i].edit(); s.v.save(); ok(s.v.isMine, 'sample book passes its own validation: ' + i); }

// Log in and sign up (UC1)
s = load('Main.dc.html'); s.v.login(); ok(marked(s) === 'email,pass', 'empty log in is refused');
s.type('email', 'unknown@example.com'); s.type('pass', '123456'); s.v.login(); ok(s.v.isLogin && s.v.err, 'wrong details show one message');
s.v.toSignup(); ok(s.v.isSignup && s.v.f.email === '' && !s.v.err, 'sign up opens empty');
s.type('name', 'נועם כהן'); s.type('email', 'noam@example.com'); s.type('pass', '123456'); s.type('pass2', '1234567'); s.v.signup(); ok(marked(s) === 'pass2', 'passwords must match');
s.type('pass2', '123456'); s.v.signup(); ok(s.v.isMapView && s.v.locAsk, 'after sign up the map asks for location');

// Map and list (UC4)
s.v.deny(); ok(s.v.locDenied && s.v.pins.length > 0, 'without location the map still works');
s.v.nav.list(); ok(s.v.near.every(b => b.distText === 'לא ידוע'), 'no distance without location');
s.v.nav.map(); s.v.allow(); s.v.nav.list();
const dist = () => s.c.shared().filter(b => s.v.near.some(x => x.id === b.id));
ok(s.v.near.length === 6 && s.v.near.every((b, i, a) => !i || a[i - 1].m <= b.m) && dist().every(b => b.status === 'available'), 'six nearest available books, in order');
s.v.loadMore(); s.c.setState({ busy: false, shown: 12 }); ok(s.v.near.length === 10, 'more books load');
s.v.distFilters[2].pick(); ok(s.v.near.length && s.v.near.every(b => b.m <= 500), 'distance filter');
s.type('find', 'אין כזה'); ok(s.v.noNear, 'empty result'); s.v.resetList(); ok(s.v.near.length, 'reset brings books back');

// Request a book (UC5, UC7)
s.v.near.find(b => !b.mine).open(); ok(s.v.isDetails && s.v.canAsk && !s.v.isOwn, 'details of another person offer a request, not edit');
s.v.request(); ok(s.v.asked && !s.v.canAsk, 'request is sent once'); s.v.unrequest(); ok(s.v.canAsk, 'request can be cancelled');
s.v.fromDetails(); ok(s.v.isList, 'back returns to the list');
s.c.shared().find(b => b.id === 'o4').open(); ok(s.v.taken && !s.v.canAsk, 'a reserved book cannot be requested');
s.c.shared().find(b => b.id === 'm1').open(); ok(s.v.isOwn && !s.v.canAsk, 'own book offers edit and delete'); s.v.editOwn(); ok(s.v.isForm && s.v.f.title === 'הנמל הישן', 'edit from details');

// Owner answers requests; the result reaches the map
s = load('Requests.dc.html'); const status = id => s.c.shared().find(b => b.id === id).status;
s.v.reqs[0].next(); ok(status('m1') === 'reserved' && s.v.reqs[0].statusText === 'שמור', 'approve reserves the book');
s.v.reqs[0].next(); ok(status('m1') === 'given' && s.v.reqs.length === 1, 'handing over marks it given');
s.v.reqs[0].drop(); ok(status('m2') === 'available' && s.v.noReq, 'cancelling frees the book');
s = load('Requests.dc.html'); s.v.nav.books(); s.v.rows[0].del(); s.v.remove(); s.v.toRequests(); ok(s.v.reqs.length === 1, 'deleting a book drops its request');

// A new book is shared with the map; profile (UC2, UC8)
s = load('AddForm.dc.html'); s.v.save(); s.v.nav.map(); ok(s.v.pins.some(p => p.label.startsWith('הגן שמעבר לגשר')), 'a new book is on the map');
s.v.nav.person(); s.v.toEditMe(); s.type('name', ''); s.v.saveMe(); ok(marked(s) === 'name', 'name is required');
s.type('name', 'דנה לוי'); s.v.saveMe(); ok(s.v.isProfile && s.v.meName === 'דנה לוי', 'profile is updated');
s.v.logout(); ok(s.v.isLogin && s.v.f.email === '', 'log out returns to an empty log in');
for (const x of screens) { try { load(x.file).v; ok(true); } catch (e) { ok(false, x.file + ': ' + e.message); } }

console.log(`${n} checks, ${bad} failed`); process.exit(bad ? 1 : 0);
