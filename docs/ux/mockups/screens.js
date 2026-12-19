// The whole app is one component, so data is shared between screens. Each frame starts it in another state.
const { LOGIC, snackbar, phone } = require('./lib');
const areas = [require('./screens-account'), require('./screens-nearby'), require('./screens-mybooks')];
const body = h => phone(areas.map(a => a.views).join('') + snackbar + areas.map(a => a.dialog || '').join(''), h);
const logic = start => LOGIC + areas.map(a => a.members).join('\n') + `
state={view:'login',errs:{},err:'',msg:'',f:{...this.FRESH},${areas.map(a => a.state).join(',')},${start}}
renderVals(){const nav=v=>()=>this.go(v,{msg:''});return{...this.base(),on:this.form(['q','title','author','year','desc','note','email','pass','pass2','name','find']),
nav:{map:nav('map'),list:nav('list'),books:nav('mine'),person:nav('profile')},${areas.map(a => `...this.${a.vals}()`).join(',')}}}`;

const pages = [{ id: 'light', name: 'Light' }, { id: 'dark', name: 'Dark' }], notes = {}, screens = [];
pages.forEach(({ id }) => areas.flatMap(a => a.rows).forEach((row, r) => {
  const dark = id === 'dark', y = r * 1360;
  notes[id + r] = { x: 0, y: y - 240, text: row.title, kind: 'title1', maxW: 1900, page: id };
  row.frames.forEach(([file, title, start, h = 915], i) => screens.push({
    file: file + (dark ? 'Dark' : '') + '.dc.html', title: title + (dark ? ' · dark' : ''), page: id,
    x: i * 492, y, w: 412, h, dark, body: body(h), logic: logic(start) }));
}));
module.exports = Object.assign(screens, { pages, notes });
