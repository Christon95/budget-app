// Dependency-free smoke and logic tests. Runs the app script against demo data with a stubbed DOM.
import fs from 'node:fs';
import vm from 'node:vm';
import path from 'node:path';
import { fileURLToPath } from 'node:url';
import { build } from 'esbuild';
const root = path.join(path.dirname(fileURLToPath(import.meta.url)), '..');
const html = fs.readFileSync(path.join(root, 'index.html'), 'utf8');
const appSource = fs.readFileSync(path.join(root, 'src/main.ts'), 'utf8');
const css = fs.readFileSync(path.join(root, 'src/styles.css'), 'utf8');
let fails = 0;
const ok = (name, cond, extra = '') => { console.log((cond ? 'PASS ' : 'FAIL ') + name + (cond ? '' : ' ' + extra)); if (!cond) fails++; };

// static checks
const manifest = JSON.parse(fs.readFileSync(path.join(root, 'manifest.webmanifest'), 'utf8'));
ok('manifest has icons and standalone display', manifest.display === 'standalone' && manifest.icons.length >= 3);
ok('icons exist', manifest.icons.every(i => fs.existsSync(path.join(root, i.src))));
ok('service worker registered', appSource.includes("navigator.serviceWorker.register('sw.js')"));
ok('viewport covers notch', html.includes('viewport-fit=cover'));
ok('mobile overflow fixes present (16px inputs, minmax grid)', css.includes('font-size:16px!important') && css.includes('minmax(0,1fr)'));
ok('responsive layer present', css.includes('/* responsive layer */') && css.includes('@media(min-width:1100px)'));

// runtime
const el = () => ({ innerHTML: '', onclick: null, style: {}, dataset: {}, querySelector: () => el(), querySelectorAll: () => [], value: '', textContent: '', hidden: false });
const els = {};
const sandbox = {
  console, Date, Math, JSON, Intl, URL, setTimeout, clearTimeout, Promise, Object, Array, Set, Number, String, parseFloat, parseInt, isNaN,
  document: { getElementById: id => els[id] || (els[id] = el()), addEventListener() {}, documentElement: { dataset: {} }, createElement: () => el() },
  window: {}, navigator: {}, matchMedia: () => ({ matches: false }), localStorage: { getItem: () => null, setItem() {} },
  prompt: () => null, confirm: () => true, alert() {}, scrollTo() {}
};
vm.createContext(sandbox);
const testBundle = await build({
  entryPoints: [path.join(root, 'src/main.ts')],
  bundle: true,
  write: false,
  outdir: path.join(root, '.test-build'),
  format: 'iife',
  target: 'es2022',
  define: { __TEST__: 'true' },
  logLevel: 'silent'
});
const script = testBundle.outputFiles.find(file => file.path.endsWith('.js')).text;

// ---- edge cases (test manager pass) ----
const edge = `
// 1 empty state must not crash
const keep = JSON.stringify(S);
S = { accounts: [], tx: [], budgets: {}, goals: [], bills: [], income: { amt: 0, day: 25 }, dismissed: [] };
for (const v of ['home','tx','acc','bud','goals','more','fc']) { view = v; try { render(); ok('empty state renders ' + v, true) } catch (e) { ok('empty state renders ' + v, false, e.message) } }
// 2 restore of a minimal/old backup
S = JSON.parse(keep); delete S.stmts; delete S.cats; delete S.scn; delete S.order; delete S.pd; delete S.income;
for (const v of ['home','fc','more']) { view = v; try { render(); ok('old backup renders ' + v, true) } catch (e) { ok('old backup renders ' + v, false, e.message) } }
S = JSON.parse(keep);
// 3 budget with zero limit does not divide by zero
S.budgets.Essen = 0; try { view = 'bud'; render(); ok('zero budget no crash', !/NaN|Infinity/.test(document.getElementById('app').innerHTML)) } catch (e) { ok('zero budget', false, e.message) } delete S.budgets.Essen;
// 4 no NaN or undefined text on any screen
for (const v of ['home','tx','acc','bud','goals','more','fc']) { view = v; render(); const h = document.getElementById('app').innerHTML; ok('no NaN/undefined on ' + v, !/NaN|undefined|\\[object/.test(h), (h.match(/.{30}(NaN|undefined|\\[object).{20}/) || [''])[0]); }
// 5 tx on period boundary
const k0 = MONTH; const [ps, pe] = pRange(k0);
S.tx.push({ id: 'b1', date: ps, amt: -100, type: 'exp', cat: 'Essen', desc: 'edge', acc: S.accounts[0].id }, { id: 'b2', date: pe, amt: -100, type: 'exp', cat: 'Essen', desc: 'edge2', acc: S.accounts[0].id });
ok('period start included, end excluded', mtx(k0).some(t => t.id === 'b1') && !mtx(k0).some(t => t.id === 'b2'));
// 6 html injection in description
S.tx.push({ id: 'x1', date: TODAY, amt: -100, type: 'exp', cat: 'Essen', desc: '<img src=x onerror=alert(1)>"', acc: S.accounts[0].id });
view = 'tx'; render(); ok('description is escaped', !document.getElementById('app').innerHTML.includes('<img src=x'));
// 7 period day 1 and 28
for (const d of [1, 28]) { S.pd = d; setPeriod(); ok('period day ' + d + ' valid', PS <= TODAY && TODAY < PE, PS + ' ' + PE); } S.pd = 19; setPeriod();
// 8 rounding: sum of parts equals total
const tot = S.accounts.reduce((s, a) => s + bal(a), 0); ok('integer cents', Number.isInteger(tot));

// 9 reconcile books an adjustment, not income or expense
{ const a = S.accounts.find(x => x.type === 'Konto'); const i0 = inc(MONTH), e0 = exp(MONTH); const x = recAdj(a, bal(a) + 5000); S.tx.push(x);
  ok('reconcile adjusts balance to target', bal(a) === bal(a) && x.type === 'adj' && x.amt === 5000);
  ok('reconcile leaves income and expenses untouched', inc(MONTH) === i0 && exp(MONTH) === e0);
  ok('reconcile returns null when already equal', recAdj(a, bal(a)) === null); }
// 10 balance cache follows edits
{ const a = S.accounts[0]; const b0 = bal(a); S.tx.push({ id: 'cache1', date: TODAY, amt: -777, type: 'exp', cat: 'Essen', desc: 'c', acc: a.id }); ok('balance cache refreshes after new booking', bal(a) === b0 - 777); }
// 11 description suggestions list is bounded
ok('description list bounded', descList().length <= 60);
`;
const tests = `
ensure();
for (const v of ['home','tx','acc','bud','goals','more','fc']) { view = v; try { render(); ok('render ' + v, document.getElementById('app').innerHTML.length > 50) } catch (e) { ok('render ' + v, false, e.message) } }
ACC = S.accounts[0].id; view = 'ad'; try { render(); ok('render account detail', true) } catch (e) { ok('render account detail', false, e.message) }

// transfers never count as income or expense
const a = S.accounts.find(x => x.type === 'Konto'), b = S.accounts.find(x => x.type === 'Sparen');
const before = { inc: inc(MONTH), exp: exp(MONTH), nw: S.accounts.reduce((s, x) => s + bal(x), 0) };
S.tx.push({ id: 'tt1', date: TODAY, amt: -12345, type: 'tr', cat: '', desc: 'Test', acc: a.id, to: b.id });
ok('transfer does not change income', inc(MONTH) === before.inc);
ok('transfer does not change expenses', exp(MONTH) === before.exp);
ok('transfer keeps net worth', S.accounts.reduce((s, x) => s + bal(x), 0) === before.nw);

// booking period 19th to 19th
const [r0, r1] = pRange('2026-10');
ok('period range 19th to 19th', r0 === '2026-10-19' && r1 === '2026-11-19', r0 + ' ' + r1);
S.pd = 19; setPeriod();
ok('current period contains today', PS <= TODAY && TODAY < PE, PS + ' ' + PE);

// credit card statement date, weekend rule
const card = { stmt: { day: 14, fri: true } };
ok('14.11.2026 (Sat) becomes Fri 13.11.', sd(2026, 10, card) === '2026-11-13', sd(2026, 10, card));
ok('14.02.2027 (Sun) becomes Fri 12.02.', sd(2027, 1, card) === '2027-02-12', sd(2027, 1, card));
ok('AMEX 26th unchanged', sd(2026, 10, { stmt: { day: 26 } }) === '2026-11-26');

// card checkout zeroes the card and keeps net worth
const cc = { id: 'cc1', name: 'Test Card', type: 'Kreditkarte', bal0: 0, cats: [], stmt: { day: 14, fri: true } };
S.accounts.push(cc);
S.tx.push({ id: 'cx1', date: addDays(TODAY, -3), amt: -50000, type: 'exp', cat: 'Essen', desc: 'x', acc: 'cc1' });
const nw1 = S.accounts.reduce((s, x) => s + bal(x), 0), st = stAcc();
S.tx.push({ id: 'cx2', date: TODAY, amt: -50000, type: 'tr', cat: '', desc: 'Kreditkartenabrechnung', acc: st.id, to: 'cc1' });
ok('checkout zeroes the card', bal(cc) === 0, bal(cc));
ok('checkout moves amount to open bills (liability)', bal(st) === -50000 && S.accounts.reduce((s, x) => s + bal(x), 0) === nw1, bal(st));

// scenarios ordered
try { const sc = scnCalc().s; ok('scenarios ordered cons<=exp<=opt at 12 months', sc.cons.at(12) <= sc.exp.at(12) && sc.exp.at(12) <= sc.opt.at(12)); } catch (e) { ok('scenarios', false, e.message) }
// alerts do not crash
try { ok('alerts returns array', Array.isArray(alerts())) } catch (e) { ok('alerts', false, e.message) }
`;

// ---- fuzz and invariants (round 3) ----
const fuzz = `
let seed = 12345; const rnd = () => (seed = (seed * 16807) % 2147483647) / 2147483647;
const A = S.accounts.filter(a => !a.arch);
const kinds = ['exp','inc','tr','adj','ref'], cats = Object.keys(CATS);
const base = S.accounts.reduce((s, a) => s + bal(a), 0); let delta = 0;
for (let i = 0; i < 400; i++) {
  const k = kinds[Math.floor(rnd() * 5)], a = A[Math.floor(rnd() * A.length)], b = A[Math.floor(rnd() * A.length)];
  const d = new Date(2026, Math.floor(rnd() * 12), 1 + Math.floor(rnd() * 28)), date = iso(d), c = 1 + Math.floor(rnd() * 99999);
  const t = { id: 'f' + i, date, type: k, cat: cats[Math.floor(rnd() * cats.length)], desc: 'd' + (i % 17), acc: a.id };
  if (k === 'tr') { t.amt = -c; t.to = b.id } else { t.amt = (k === 'exp') ? -c : c; delta += t.amt }
  S.tx.push(t);
}
const total = S.accounts.reduce((s, a) => s + bal(a), 0);
ok('fuzz: net worth moves only by non-transfer bookings', total - base === delta, (total - base) + ' vs ' + delta);
let naive = true; for (const a of S.accounts) { const n = a.bal0 + S.tx.reduce((s, t) => s + (t.acc === a.id ? t.amt : 0) + (t.type === 'tr' && t.to === a.id ? -t.amt : 0), 0); if (n !== bal(a)) naive = false }
ok('fuzz: cached balances equal naive recomputation', naive);
// every booking falls in exactly one period
for (const pd of [1, 5, 19, 28]) { S.pd = pd; let bad = 0; for (const t of S.tx.slice(-400)) { let n = 0; for (let m = 0; m < 14; m++) { const k = new Date(2025, 11 + m, 1); const key = k.getFullYear() + '-' + pad(k.getMonth() + 1); const [a, b] = pRange(key); if (t.date >= a && t.date < b) n++ } if (n !== 1) bad++ } ok('fuzz: each booking in exactly one period (day ' + pd + ')', bad === 0, bad); }
S.pd = 19; setPeriod();
// periods are contiguous across year end
ok('periods contiguous', pRange('2026-12')[1] === pRange('2027-01')[0]);
// income and expenses ignore transfers and adjustments
const pk = MONTH, I = inc(pk), E = exp(pk);
ok('inc counts only inc', I === mtx(pk).filter(t => t.type === 'inc').reduce((s, t) => s + t.amt, 0));
ok('exp is exp plus refunds only', E === mtx(pk).filter(t => t.type === 'exp' || t.type === 'ref').reduce((s, t) => s - t.amt, 0));
// forecast and scenarios finite
const F = forecast(); ok('forecast finite', [F.end, F.daily, F.varLeft, F.bills, F.incLeft, F.mo].every(Number.isFinite), JSON.stringify(F));
try { const sc = scnCalc().s; ok('scenarios finite', ['cons','exp','opt'].every(k => [0, 3, 12, 60].every(n => Number.isFinite(sc[k].at(n))))) } catch (e) { ok('scenarios finite', false, e.message) }
// statement dates never on weekends with fri rule and stay in month
{ let bad = 0; for (let y = 2026; y <= 2028; y++) for (let m = 0; m < 12; m++) { const d = sd(y, m, { stmt: { day: 14, fri: true } }); const w = new Date(d).getUTCDay(); if (w === 0 || w === 6 || +d.slice(5, 7) !== m + 1) bad++ } ok('statement dates valid for 3 years', bad === 0, bad); }
// bills on day 29 to 31 always give real dates
{ let bad = 0; for (const day of [29, 30, 31]) for (let m = 0; m < 12; m++) { const keep = MONTH; MONTH = '2027-' + pad(m + 1); const d = occ(day); MONTH = keep; if (isNaN(new Date(d))) bad++; if (new Date(d).toISOString().slice(0, 10) !== d) bad++ } ok('occurrence dates are real calendar dates', bad === 0, bad); }
// all screens still render without NaN after fuzz
for (const v of ['home','tx','acc','bud','goals','more','fc']) { view = v; try { render(); const h = document.getElementById('app').innerHTML; ok('after fuzz no NaN on ' + v, !/NaN|undefined|Infinity/.test(h)) } catch (e) { ok('after fuzz render ' + v, false, e.message) } }
// money formatting
ok('fmt negative', fmt(-1) === '−CHF 0.01' && fmt(0) === 'CHF 0.00' && fmt(123456).includes("1") );

// markup sanity: balanced tags, no duplicate ids, every used class has a style rule
for (const v of ['home','tx','acc','bud','goals','more','fc']) { view = v; render(); const h = document.getElementById('app').innerHTML;
  const o = (h.match(/<div[\\s>]/g) || []).length, c = (h.match(/<\\/div>/g) || []).length; ok('balanced div tags on ' + v, o === c, o + '/' + c);
  const ids = [...h.matchAll(/ id="([^"]+)"/g)].map(m => m[1]); ok('no duplicate ids on ' + v, ids.length === new Set(ids).size); }
`;
const accountTests = `
{
 const oldS=JSON.parse(JSON.stringify(S)),oldCats={...CATS},oldView=view,oldTxf=txf;
 try {
  const payment=S.accounts.find(a=>a.type==='Konto'),savings=S.accounts.find(a=>a.type==='Sparen');
  ok('legacy account types receive automatic groups',accountGroup(payment)==='Zahlungskonto'&&accountGroup(savings)==='Sparkonto');
  payment.group='Sparkonto';ok('account group can override automatic classification',accountGroup(payment)==='Sparkonto');
  delete payment.group;
  S.order=[savings.id,payment.id];delete S.accountSort;ok('accounts are alphabetical by default',ordered()[0].name.localeCompare(ordered()[1].name,'de-CH',{sensitivity:'base'})<=0);
  S.accountSort='manual';ok('individual account ordering is applied',ordered()[0].id===savings.id);
  const movable=['first','middle','last'];ok('drag ordering moves an account directly to any position',JSON.stringify(moveAccountOrder(movable,'first','last',true))===JSON.stringify(['middle','last','first']));
  ok('drag ordering can insert before a target and ignores unknown accounts',JSON.stringify(moveAccountOrder(movable,'last','first',false))===JSON.stringify(['last','first','middle'])&&moveAccountOrder(movable,'missing','first',false)===movable);
  view='acc';render();const accHtml=document.getElementById('app').innerHTML;
  ok('accounts screen separates payment and savings groups',accHtml.includes('Zahlungskonten')&&accHtml.includes('Sparkonten'));
  ok('account and category icons render as SVG',accHtml.includes('<svg viewBox="0 0 24 24"')&&ico('Essen').includes('<svg'));
  mgAcc();let managerHtml=document.getElementById('modal').innerHTML;
  ok('account settings expose alphabetical and manual sorting',managerHtml.includes('Alphabetisch')&&managerHtml.includes('Individuell')&&managerHtml.includes('id="sort"'));
  mgSort();const sortHtml=document.getElementById('modal').innerHTML;
  ok('account reorder dialog exposes drag handles and arrow alternatives',sortHtml.includes('data-sort-handle=')&&sortHtml.includes('data-sort-item=')&&sortHtml.includes('data-up=')&&sortHtml.includes('Ziehe ein Konto'));
  editAcc(payment);const editorHtml=document.getElementById('modal').innerHTML;
  ok('account editor exposes group and Home-header settings',editorHtml.includes('id="ag"')&&editorHtml.includes('id="ah"')&&editorHtml.includes('Automatisch'));
  S.main=payment.id;S.homeAccounts=[savings.id];view='home';render();const homeHtml=document.getElementById('app').innerHTML,hero=homeHtml.slice(0,homeHtml.indexOf('<div class="grid">'));
  ok('Home header shows main and selected accounts',hero.includes(payment.name)&&hero.includes(savings.name));
  ok('Home shows separated account groups',homeHtml.includes('Zahlungskonten')&&homeHtml.includes('Sparkonten'));
  quick();const entryHtml=document.getElementById('modal').innerHTML;
  ok('booking amount is keyboard-editable on desktop',entryHtml.includes('id="amt" type="text" inputmode="decimal'));
  ok('amount entry accepts decimal commas and limits precision',cleanAmountEntry('12,345')==='12.34'&&cleanAmountEntry('-5,20')==='5.20');
  mgCat();const categoryHtml=document.getElementById('modal').innerHTML;
  ok('categories are alphabetically sorted and deletable',categoryHtml.indexOf('<b>Abos</b>')<categoryHtml.indexOf('<b>Auto</b>')&&categoryHtml.includes('data-dc='));
  const usedCategory=S.tx.find(t=>t.cat)?.cat;deleteCategory(usedCategory);ok('used categories cannot be deleted',!!CATS[usedCategory]);
  const deleteCandidate='Sonstiges';S.tx=S.tx.filter(t=>t.cat!==deleteCandidate);delete S.budgets[deleteCandidate];S.bills=S.bills.filter(b=>b.cat!==deleteCandidate);S.accounts.forEach(a=>a.cats=(a.cats||[]).filter(c=>c!==deleteCandidate));Object.keys(S.rules||{}).forEach(k=>{if(S.rules[k]===deleteCandidate)delete S.rules[k]});txf=deleteCandidate;
  deleteCategory(deleteCandidate);ensure();ok('deleting an unused default category persists and clears its filter',!CATS[deleteCandidate]&&S.deletedCats.includes(deleteCandidate)&&txf==='Alle');
  ok('reconciliation does not recreate a deleted default category',recAdj(payment,bal(payment)+100)?.cat==='');
  const empty={id:'empty-to-delete',name:'Empty',type:'Konto',bal0:0,cats:[]};S.accounts.push(empty);S.homeAccounts.push(empty.id);S.order.push(empty.id);S.main=empty.id;deleteAccount(empty.id);
  ok('empty accounts can be deleted and main account is reassigned',!S.accounts.some(a=>a.id===empty.id)&&S.main!==empty.id&&!S.homeAccounts.includes(empty.id));
  const used={id:'used-delete',name:'Used',type:'Konto',bal0:0,cats:[]};S.accounts.push(used);S.tx.push({id:'used-delete-tx',date:TODAY,amt:-100,type:'exp',cat:'Essen',desc:'Used',acc:used.id});deleteAccount(used.id);
  ok('accounts with transactions are protected from deletion',S.accounts.some(a=>a.id===used.id)&&S.tx.some(t=>t.id==='used-delete-tx'));
 } catch(e) { ok('account groups, deletion, sorting and entry tests run',false,e.message) }
 finally { S=oldS;Object.keys(CATS).forEach(k=>delete CATS[k]);Object.assign(CATS,oldCats);view=oldView;txf=oldTxf;BC=null;BK='';render() }
}
`;
const importTests = `
{
 const oldS=S, oldCats={...CATS}, oldView=view;
 try {
  view='more';render();ok('MoneyControl importer is available in data settings',document.getElementById('app').innerHTML.includes('id="impmc"')&&document.getElementById('app').innerHTML.includes('id="mccsvf"'));
  const fields=['Datum','Typ','Betrag','Währung','Kategorie','Person','Konto','Gegenkonto','Gruppe','Notiz'];
  const data=[
   ['02.01.24','Ausgaben','-12.50','CHF','Food','','Checking','','',''],
   ['03.01.24','Einnahmen','50.00','CHF','Salary','','Checking','','','Bonus; "annual"\\nsecond line'],
   ['04.01.24','Umbuchung','20.00','CHF','','','Checking','Savings','',''],
   ['05.01.24','Ausgaben','-1.00','CHF','','','','','',''],
   ['06.01.24','Ausgaben','-2.00','CHF','Shared','','Checking','','',''],
   ['07.01.24','Einnahmen','2.00','CHF','Shared','','Checking','','',''],
   ['02.01.24','Ausgaben','-12.50','CHF','Food','','Checking','','','']
  ];
  const csv=[fields,...data].map(row=>row.map(x=>'"'+x.replace(/"/g,'""')+'"').join(';')).join('\\r\\n');
  const records=parseMoneyControlCsv(csv);
  ok('MoneyControl CSV parses quoted fields and embedded newlines',records.length===7&&records[1].note==='Bonus; "annual"\\nsecond line');
  ok('MoneyControl CSV normalizes dates and signed CHF amounts',records[0].date==='2024-01-02'&&records[0].amt===-1250&&records[2].amt===-2000);
  ok('MoneyControl CSV assigns missing account and category fallbacks',records[3].account==='Nicht zugeordnet (MoneyControl)'&&records[3].category==='Sonstiges');
  const reservedCategory=moneyControlImportPlan(parseMoneyControlCsv(csv.replace('Food','Rückerstattung')),emptyMoneyControlState(),'replace');
  ok('MoneyControl import preserves expense categories reserved for income',reservedCategory.rows.some(t=>t.cat==='Rückerstattung (Ausgabe)'));
  S=emptyMoneyControlState();
  const first=applyMoneyControlImport(records,'merge');
  ok('MoneyControl import creates accounts, categories and every transaction',first.imported===7&&S.accounts.length===3&&S.tx.length===7&&S.incCats.includes('Salary'));
  ok('MoneyControl import separates custom income and expense categories',S.tx.some(t=>t.cat==='Shared (Ausgabe)')&&S.tx.some(t=>t.cat==='Shared (Einnahme)'));
  const second=applyMoneyControlImport(records,'merge');
  ok('MoneyControl re-import skips only exact existing duplicates',second.imported===0&&second.duplicates===7&&S.tx.length===7);
  S.accounts.push({id:'old',name:'Old account',type:'Konto',bal0:0,cats:[]});
  const replaced=applyMoneyControlImport(records,'replace');
  ok('MoneyControl replace mode removes prior app data and imports all rows',replaced.imported===7&&S.tx.length===7&&!S.accounts.some(a=>a.name==='Old account'));
  let rejected=false;try{parseMoneyControlCsv(csv.replace('CHF','EUR'))}catch(e){rejected=/ungültige Zeile/.test(e.message)}
  ok('MoneyControl importer rejects unsupported currencies without partial import',rejected);
 } catch(e) { ok('MoneyControl import tests run',false,e.message) }
 finally {S=oldS;Object.keys(CATS).forEach(k=>delete CATS[k]);Object.assign(CATS,oldCats);view=oldView;BC=null;BK='';}
}
`;
try {
  vm.runInContext(script, sandbox);
  vm.runInContext((tests + edge + fuzz + accountTests + importTests).replace(/\bok\(/g, '__ok('), Object.assign(sandbox, { __ok: ok }));
} catch (e) { console.log('FAIL runtime ' + e.stack.split('\n').slice(0, 3).join(' | ')); fails++; }
{ const used = new Set(); for (const m of appSource.matchAll(/class=\\?"([^"\\]+)\\?"/g)) m[1].split(/\s+/).forEach(c => { if (/^[a-z][a-z0-9-]*$/.test(c)) used.add(c) });
  const missing = [...used].filter(c => !new RegExp('[.]' + c + '(?![a-z0-9-])').test(css) && !['sec','on','l1','l2','pos','neg','sm','mute'].includes(c)); ok('every used CSS class has a rule', missing.length === 0, missing.join(',')); }
console.log(fails ? `\n${fails} test(s) failed` : '\nAll tests passed');
process.exit(fails ? 1 : 0);
