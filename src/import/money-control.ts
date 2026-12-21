import { BASE_CATS, CATS, INC } from '../domain/categories';

export interface MoneyControlRecord {
 date: string;
 type: 'exp' | 'inc' | 'tr';
 amt: number;
 category: string;
 account: string;
 to: string;
 note: string;
 missingAccount: boolean;
 missingCategory: boolean;
}

export interface MoneyControlRow {
 date: string;
 type: MoneyControlRecord['type'];
 amt: number;
 cat: string;
 desc: string;
 account: string;
 to: string;
}

export interface MoneyControlState {
 accounts?: Array<{id: string; name: string}>;
 tx?: Array<{date: string; type: string; amt: number; cat: string; desc: string; acc: string; to?: string}>;
 cats?: Record<string, string>;
 incCats?: string[];
}

export interface MoneyControlImportPlan {
 rows: MoneyControlRow[];
 toAdd: MoneyControlRow[];
 duplicates: number;
 accountNames: string[];
 newAccounts: string[];
 categoryNames: string[];
 categoriesToCreate: string[];
 incomeCategoryNames: string[];
 missingAccounts: number;
 missingCategories: number;
}

const pad = (value: number): string => String(value).padStart(2, '0');

export function parseDelimitedCsv(text: string,delimiter=';'){
 const rows=[];let row=[],field='',quoted=false;
 for(let i=0;i<text.length;i++){const c=text[i];
  if(quoted){if(c==='"'&&text[i+1]==='"'){field+='"';i++}else if(c==='"')quoted=false;else field+=c;continue}
  if(c==='"'&&!field){quoted=true;continue}
  if(c===delimiter){row.push(field);field='';continue}
  if(c==='\r'||c==='\n'){if(c==='\r'&&text[i+1]==='\n')i++;row.push(field);rows.push(row);row=[];field='';continue}
  field+=c
 }
 if(quoted)throw new Error('CSV enthält ein nicht geschlossenes Anführungszeichen.');
 if(field||row.length){row.push(field);rows.push(row)}
 return rows
}
export function moneyControlDate(value: string){
 const m=String(value).trim().match(/^(\d{1,2})[./-](\d{1,2})[./-](\d{2}|\d{4})$/);if(!m)throw new Error('Datum muss im Format TT.MM.JJ sein');
 const day=+m[1],month=+m[2],rawYear=+m[3],year=m[3].length===2?(rawYear>=70?1900+rawYear:2000+rawYear):rawYear,d=new Date(Date.UTC(year,month-1,day));
 if(d.getUTCFullYear()!==year||d.getUTCMonth()!==month-1||d.getUTCDate()!==day)throw new Error('Datum ist ungültig');
 return year+'-'+pad(month)+'-'+pad(day)
}
export function moneyControlCents(value: string){
 let s=String(value).trim().normalize('NFKC').replace(/[\s\u00a0\u202f'’]/g,'');const sign=s[0]==='-'?-1:1;
 if(s[0]==='-'||s[0]==='+')s=s.slice(1);
 const sep=Math.max(s.lastIndexOf('.'),s.lastIndexOf(',')),whole=sep<0?s:s.slice(0,sep).replace(/[.,]/g,''),fraction=sep<0?'':s.slice(sep+1).replace(/[.,]/g,'');
 if(!/^\d+$/.test(whole)||!(/^\d{1,2}$/.test(fraction)||fraction===''))throw new Error('Betrag ist ungültig');
 const cents=Number(whole)*100+Number((fraction||'').padEnd(2,'0'));if(!Number.isSafeInteger(cents))throw new Error('Betrag ist zu gross');
 return sign*cents
}
export function cleanMoneyControlLabel(value: unknown){return String(value||'').normalize('NFKC').trim().replace(/[<>&"]/g,'')}
export function moneyControlKey(value: unknown){return String(value||'').normalize('NFKC').trim().toLocaleLowerCase('de-CH')}
export function parseMoneyControlCsv(text: string): MoneyControlRecord[]{
 const table=parseDelimitedCsv(String(text).replace(/^\uFEFF/,''));if(!table.length)throw new Error('CSV-Datei ist leer.');
 const headers=table.shift().map(x=>x.trim()),index=new Map();
 headers.forEach((h,i)=>{if(index.has(h))throw new Error('CSV enthält doppelte Spaltennamen.');index.set(h,i)});
 const required=['Datum','Typ','Betrag','Währung','Konto','Gegenkonto'],missing=required.filter(x=>!index.has(x));
 if(missing.length)throw new Error('Kein unterstützter MoneyControl-Export. Fehlende Spalten: '+missing.join(', '));
 const kinds={ausgaben:'exp',einnahmen:'inc',umbuchung:'tr'},records=[],errors=[];
 for(let i=0;i<table.length;i++){
  const cells=table[i],rowNo=i+2;if(cells.every(x=>!x.trim()))continue;
  if(cells.length!==headers.length){errors.push(`Zeile ${rowNo}: ${cells.length} statt ${headers.length} Spalten.`);continue}
  const value=name=>(cells[index.get(name)]||'').trim(),rawType=value('Typ').toLocaleLowerCase('de-CH'),type=kinds[rawType],reasons=[];
  if(!type)reasons.push('unbekannter Typ');
  let date,amount;
  try{date=moneyControlDate(value('Datum'))}catch(e){reasons.push('ungültiges Datum')}
  try{amount=moneyControlCents(value('Betrag'))}catch(e){reasons.push('ungültiger Betrag')}
  if(value('Währung').toUpperCase()!=='CHF')reasons.push('nur CHF wird unterstützt');
  if(amount===0)reasons.push('Betrag darf nicht null sein');
  let category=cleanMoneyControlLabel(value('Kategorie')),account=cleanMoneyControlLabel(value('Konto')),counter=cleanMoneyControlLabel(value('Gegenkonto'));
  const missingAccount=!account,missingCategory=!category;
  if(!account)account='Nicht zugeordnet (MoneyControl)';
  if(type==='tr'&&!counter)reasons.push('Umbuchung benötigt ein Gegenkonto');
  if(type==='tr'&&counter&&moneyControlKey(account)===moneyControlKey(counter))reasons.push('Umbuchung hat dasselbe Quell- und Gegenkonto');
  if(type!=='tr'&&!category)category='Sonstiges';
  if(category&&['__proto__','prototype','constructor'].includes(category.toLocaleLowerCase('de-CH')))reasons.push('ungültiger Kategoriename');
  if(reasons.length){errors.push(`Zeile ${rowNo}: ${reasons.join(', ')}.`);continue}
  records.push({date,type,amt:type==='inc'?Math.abs(amount):-Math.abs(amount),category:type==='tr'?'':category,account,to:type==='tr'?counter:'',note:index.has('Notiz')?value('Notiz'): '',missingAccount,missingCategory})
 }
 if(errors.length){const e=Object.assign(new Error(`CSV enthält ${errors.length} ungültige Zeile(n). Es wurde nichts importiert.`),{details:errors.slice(0,8)});throw e}
 if(!records.length)throw new Error('CSV enthält keine Buchungen zum Importieren.');
 return records
}
export function emptyMoneyControlState(){return{accounts:[],tx:[],budgets:{},goals:[],bills:[],income:{amt:0,day:25},dismissed:[],cats:{},incCats:[],pd:19,stmts:[]}}
export function moneyControlImportPlan(records: MoneyControlRecord[],state: MoneyControlState,mode: 'merge'|'replace'='merge'): MoneyControlImportPlan {
 const categorySource=mode==='replace'?BASE_CATS:CATS,categoryPool=new Set([...Object.keys(categorySource),...Object.keys(state.cats||{})]),incomePool=new Set([...INC,...(state.incCats||[])]),expensePool=new Set(Object.keys(categorySource).filter(k=>!['Gehalt','Rückerstattung',...(state.incCats||[])].includes(k)));
 const kindsByCategory=new Map();records.forEach(r=>{if(r.category){if(!kindsByCategory.has(r.category))kindsByCategory.set(r.category,new Set());kindsByCategory.get(r.category).add(r.type)}});
 const reserved=new Set([...categoryPool].map(moneyControlKey)),knownCategories=new Map([...categoryPool].map(x=>[moneyControlKey(x),x])),categoryMap=new Map(),newCategoryName=(name,kind)=>{const base=`${name} (${kind})`,key=moneyControlKey(base);if(knownCategories.has(key))return knownCategories.get(key);let next=base,n=2;while(reserved.has(moneyControlKey(next)))next=`${base} ${n++}`;reserved.add(moneyControlKey(next));knownCategories.set(moneyControlKey(next),next);return next};
 for(const [name,kinds] of kindsByCategory){
  let exp=name,inc=name;const hasExp=kinds.has('exp'),hasInc=kinds.has('inc'),isExp=expensePool.has(name),isInc=incomePool.has(name);
  if(hasExp&&hasInc){if(isExp&&!isInc)inc=newCategoryName(name,'Einnahme');else if(isInc&&!isExp)exp=newCategoryName(name,'Ausgabe');else if(!isExp&&!isInc){exp=newCategoryName(name,'Ausgabe');inc=newCategoryName(name,'Einnahme')}}
  else if(hasInc&&isExp&&!isInc)inc=newCategoryName(name,'Einnahme');
  else if(hasExp&&isInc&&!isExp)exp=newCategoryName(name,'Ausgabe');
  else if(hasExp&&!isExp&&categoryPool.has(name))exp=newCategoryName(name,'Ausgabe');
  categoryMap.set('exp\u001f'+name,exp);categoryMap.set('inc\u001f'+name,inc)
 }
 const existingNames=new Map((state.accounts||[]).map(a=>[moneyControlKey(a.name),a.name])),accountNames=new Map(),resolveAccount=name=>{const key=moneyControlKey(name);if(existingNames.has(key))return existingNames.get(key);if(!accountNames.has(key))accountNames.set(key,name);return accountNames.get(key)};
 const rows=records.map(r=>{const category=r.type==='tr'?'':categoryMap.get(r.type+'\u001f'+r.category)||r.category,account=resolveAccount(r.account),to=r.type==='tr'?resolveAccount(r.to):'',desc=r.note|| (r.type==='tr'?'Transfer':category);return{date:r.date,type:r.type,amt:r.amt,cat:category,desc,account,to}});
 const accountNamesList=[...new Set(rows.flatMap(r=>r.to?[r.account,r.to]:[r.account]))],categoryNames=[...new Set(rows.map(r=>r.cat).filter(Boolean))],currentCats=new Set([...Object.keys(categorySource),...Object.keys(state.cats||{})]),categoriesToCreate=categoryNames.filter(x=>!currentCats.has(x)),incomeCategoryNames=[...new Set(rows.filter(r=>r.type==='inc').map(r=>r.cat).filter(x=>x&&!INC.includes(x)))];
 const accountId=new Map((state.accounts||[]).map(a=>[a.id,a.name])),fingerprint=(t,account,to)=>JSON.stringify([t.date,t.type,t.amt,moneyControlKey(t.cat),moneyControlKey(t.desc),moneyControlKey(account),moneyControlKey(to)]);
 const counts=new Map();if(mode==='merge')(state.tx||[]).forEach(t=>{const key=fingerprint(t,accountId.get(t.acc)||'',accountId.get(t.to)||'');counts.set(key,(counts.get(key)||0)+1)});
 let duplicates=0;const toAdd=[];for(const r of rows){const key=fingerprint(r,r.account,r.to),count=counts.get(key)||0;if(mode==='merge'&&count){counts.set(key,count-1);duplicates++}else toAdd.push(r)}
 return{rows,toAdd,duplicates,accountNames:accountNamesList,newAccounts:accountNamesList.filter(x=>!existingNames.has(moneyControlKey(x))),categoryNames,categoriesToCreate,incomeCategoryNames,missingAccounts:records.filter(r=>r.missingAccount).length,missingCategories:records.filter(r=>r.missingCategory&&r.type!=='tr').length}
}
