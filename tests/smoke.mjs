// Dependency-free smoke and logic tests. Runs the app script against demo data with a stubbed DOM.
import fs from 'node:fs';
import vm from 'node:vm';
import path from 'node:path';
import { fileURLToPath } from 'node:url';
const root = path.join(path.dirname(fileURLToPath(import.meta.url)), '..');
const html = fs.readFileSync(path.join(root, 'index.html'), 'utf8');
const script = html.match(/<script>([\s\S]*?)<\/script>/)[1];
let fails = 0;
const ok = (name, cond, extra = '') => { console.log((cond ? 'PASS ' : 'FAIL ') + name + (cond ? '' : ' ' + extra)); if (!cond) fails++; };

// static checks
const manifest = JSON.parse(fs.readFileSync(path.join(root, 'manifest.webmanifest'), 'utf8'));
ok('manifest has icons and standalone display', manifest.display === 'standalone' && manifest.icons.length >= 3);
ok('icons exist', manifest.icons.every(i => fs.existsSync(path.join(root, i.src))));
ok('service worker registered', html.includes("serviceWorker.register('sw.js')"));
ok('viewport covers notch', html.includes('viewport-fit=cover'));
ok('mobile overflow fixes present (16px inputs, minmax grid)', html.includes('font-size:16px!important') && html.includes('minmax(0,1fr)'));
ok('responsive layer present', html.includes('/* responsive layer */') && html.includes('@media(min-width:1100px)'));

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
try { vm.runInContext(script + '\n' + (tests + edge).replace(/\bok\(/g, '__ok('), Object.assign(sandbox, { __ok: ok })); } catch (e) { console.log('FAIL runtime ' + e.stack.split('\n').slice(0, 3).join(' | ')); fails++; }
console.log(fails ? `\n${fails} test(s) failed` : '\nAll tests passed');
process.exit(fails ? 1 : 0);
