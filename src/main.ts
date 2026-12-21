
// @ts-nocheck
// The legacy DOM-heavy UI is being moved incrementally; new domain and import modules are type-checked.
import { CATS, BASE_CATS, alpha, INC, SAVE, SPEND, PAL, ACCOUNT_GROUPS, accountGroup, incomeCategories, expenseCategories } from './domain/categories';
import { orderedAccounts, moveAccountOrder } from './domain/account-order';
import { parseDelimitedCsv, moneyControlDate, moneyControlCents, cleanMoneyControlLabel, moneyControlKey, parseMoneyControlCsv, emptyMoneyControlState, moneyControlImportPlan } from './import/money-control';
import './styles.css';
declare const __TEST__: boolean;
const incs = () => incomeCategories(S);
const expc = () => expenseCategories(S);
const fmt=c=>{const n=Math.abs(c)/100;return(c<0?'−':'')+'CHF '+n.toLocaleString('de-CH',{minimumFractionDigits:2,maximumFractionDigits:2})};
const cleanAmountEntry=v=>{const s=String(v).replace(/,/g,'.').replace(/[^\d.]/g,''),i=s.indexOf('.');return i<0?s.slice(0,7):s.slice(0,i).slice(0,7)+'.'+s.slice(i+1).replace(/\./g,'').slice(0,2)};
const fmtD=s=>s.slice(8)+'.'+s.slice(5,7)+'.'+s.slice(0,4);
const esc=s=>String(s==null?'':s).replace(/[&<>"]/g,c=>({'&':'&amp;','<':'&lt;','>':'&gt;','"':'&quot;'}[c]));
const uid=()=>Math.random().toString(36).slice(2,10);
const today=new Date(),iso=d=>d.getFullYear()+'-'+String(d.getMonth()+1).padStart(2,'0')+'-'+String(d.getDate()).padStart(2,'0');
const TODAY=iso(today),DAY=today.getDate(),DIM=new Date(today.getFullYear(),today.getMonth()+1,0).getDate();
let TXN=100,MONTH=TODAY.slice(0,7),PS,PE,PDAY=1,PLEN=30;
const ym=(off)=>{const d=new Date(today.getFullYear(),today.getMonth()+off,1);return iso(d).slice(0,7)};
function demo(){
 let s=7,rnd=()=>(s=(s*9301+49297)%233280)/233280;
 const A=[{id:'a1',name:'Privatkonto',type:'Konto',bal0:380000},{id:'a2',name:'Sparkonto',type:'Sparen',bal0:2200000},{id:'a3',name:'Anlagedepot',type:'Invest',bal0:3850000},{id:'a4',name:'Säule 3a',type:'Vorsorge',bal0:4100000},{id:'a5',name:'Wohneigentum',type:'Immobilie',bal0:52000000},{id:'a6',name:'Hypothek',type:'Hypothek',bal0:-38000000}];
 const T=[];const add=(d,amt,type,cat,desc,acc,to=undefined)=>T.push({id:uid(),date:d,amt,type,cat,desc,acc,to});
 [-1,0].forEach(o=>{const m=ym(o),last=o===0?DAY:31;const ok=d=>d<=last&&(o<0||d<=DAY);
  if(ok(25))add(m+'-25',1050000,'inc','Gehalt','Lohn Arbeitgeber','a1');
  if(ok(1))add(m+'-01',-185000,'exp','Wohnen','Hypothekarzins','a1');
  if(ok(3))add(m+'-03',-38000,'exp','Versicherung','Krankenkasse','a1');
  if(ok(5))add(m+'-05',-1990,'exp','Abos','Netflix','a1');
  if(ok(7))add(m+'-07',-8900,'exp','Abos','Handy & Internet','a1');
  if(ok(12))add(m+'-12',-5900,'exp','Freizeit','Fitnessabo','a1');
  if(ok(15))add(m+'-15',-1290,'exp','Abos','Spotify','a1');
  if(ok(10))add(m+'-10',-60000,'tr','','Sparen','a1','a2');
  for(let d=1;d<=Math.min(last,31);d++){if(o===0&&d>DAY)break;const p=n=>String(n).padStart(2,'0');
   if(rnd()<.45)add(m+'-'+p(d),-Math.round((2500+rnd()*9500)/5)*5,'exp','Essen',rnd()<.7?'Migros':'Coop','a1');
   if(rnd()<.18)add(m+'-'+p(d),-Math.round((3500+rnd()*6000)/5)*5,'exp','Essen','Restaurant','a1');
   if(rnd()<.22)add(m+'-'+p(d),-Math.round((1000+rnd()*7000)/5)*5,'exp','Transport',rnd()<.5?'SBB':'Tankstelle','a1');
   if(rnd()<.1)add(m+'-'+p(d),-Math.round((4000+rnd()*14000)/5)*5,'exp','Shopping','Online-Shop','a1');
   if(rnd()<.08)add(m+'-'+p(d),-Math.round((2500+rnd()*6000)/5)*5,'exp','Freizeit','Kino / Sport','a1');}});
 return{accounts:A,tx:T,budgets:{Essen:120000,Transport:40000,Shopping:50000,Freizeit:30000,Abos:15000},
  goals:[{id:'g1',name:'Notgroschen',target:2000000,cur:1200000,date:ym(12)+'-01',monthly:60000},{id:'g2',name:'Ferien Sommer',target:500000,cur:140000,date:ym(7)+'-01',monthly:30000}],
  bills:[{name:'Hypothekarzins',amt:185000,day:1,cat:'Wohnen'},{name:'Krankenkasse',amt:38000,day:3,cat:'Versicherung'},{name:'Netflix',amt:1990,day:5,cat:'Abos'},{name:'Handy & Internet',amt:8900,day:7,cat:'Abos'}],
  income:{amt:1050000,day:25},dismissed:[]}}
let S,view='home',txq='',txf='Alle';
try{S=JSON.parse(localStorage.getItem('bt1'))}catch(e){}
if(!S)S=demo();
let COL=null,sync='lokal',last={};
const chunks=()=>{const o={};S.tx.forEach(t=>{const k='tx-'+t.date.slice(0,4)+'-'+(+t.date.slice(5,7)<7?1:2);(o[k]=o[k]||[]).push(t)});return o};
const save=()=>{S.at=Date.now();try{localStorage.setItem('bt1',JSON.stringify(S))}catch(e){}if(COL){clearTimeout(save.h);save.h=setTimeout(push,600)}};
async function push(){try{const c=chunks(),meta={...S};delete meta.tx;
 for(const[k,a]of Object.entries(c)){const j=JSON.stringify(a);if(last[k]!==j){await COL.doc(k).set({json:j});last[k]=j}}
 for(const k of Object.keys(last))if(!c[k]){try{await COL.doc(k).delete()}catch(e){}delete last[k]}
 await COL.doc('meta').set({json:JSON.stringify(meta),at:S.at});sync='cloud'}catch(e){sync='fehler'}stat()}
const stat=()=>{const e=document.getElementById('sync');if(e)e.textContent=sync==='cloud'?'Gespeichert im Browser und in deiner privaten Cloud':sync==='fehler'?'Cloud-Speicherung fehlgeschlagen. Daten liegen nur im Browser. Exportiere ein Backup.':'Gespeichert nur im Browser. Exportiere regelm\u00e4ssig ein Backup.'};
(async()=>{try{navigator.storage&&navigator.storage.persist&&navigator.storage.persist()}catch(e){}
 try{const d=await window.claude.use('db'),u=await window.claude.use('user');if(!d||!u)return;
 COL=d.collection('data/users/'+await u.id());const m=await COL.doc('meta').get();
 if(m.exists&&m.data().at>(S.at||0)){const snap=await COL.get();let tx=[];snap.docs.forEach(x=>{if(x.id.startsWith('tx-')){const j=x.data().json;last[x.id]=j;tx=tx.concat(JSON.parse(j))}});
  S={...JSON.parse(m.data().json),tx};try{localStorage.setItem('bt1',JSON.stringify(S))}catch(e){}sync='cloud';render()}
 else if(!m.exists||m.data().at<(S.at||0))await push();else sync='cloud';
 stat()}catch(e){}})();
let BC=null,BK='';const bal=a=>{const k=S.tx.length+':'+S.accounts.length+':'+(S.at||0);if(!BC||BK!==k){BK=k;BC={};S.accounts.forEach(x=>BC[x.id]=x.bal0);S.tx.forEach(t=>{BC[t.acc]=(BC[t.acc]||0)+t.amt;if(t.type==='tr')BC[t.to]=(BC[t.to]||0)-t.amt})}return BC[a.id]!==undefined?BC[a.id]:a.bal0};
const liab=a=>['Hypothek','Kreditkarte','Darlehen','Rechnung'].includes(a.type);
const pad=n=>String(n).padStart(2,'0');
function pRange(k){const pd=S.pd||19,[y,m]=k.split('-').map(Number),n=new Date(y,m,1);return[k+'-'+pad(pd),n.getFullYear()+'-'+pad(n.getMonth()+1)+'-'+pad(pd)]}
function setPeriod(){const pd=S.pd||19;const d=new Date(today.getFullYear(),today.getMonth()-(today.getDate()<pd?1:0),1);MONTH=d.getFullYear()+'-'+pad(d.getMonth()+1);[PS,PE]=pRange(MONTH);PDAY=Math.round((new Date(TODAY)-new Date(PS))/864e5)+1;PLEN=Math.round((new Date(PE)-new Date(PS))/864e5)}
function plabel(k){const[a,b]=pRange(k),e=new Date(b);e.setUTCDate(e.getUTCDate()-1);return fmtD(a).slice(0,6)+'–'+fmtD(e.toISOString().slice(0,10))}
const occ=d=>{const pd=S.pd||19,[y,m]=MONTH.split('-').map(Number),t=d>=pd?new Date(y,m-1,1):new Date(y,m,1),dim=new Date(t.getFullYear(),t.getMonth()+1,0).getDate();return t.getFullYear()+'-'+pad(t.getMonth()+1)+'-'+pad(Math.min(d,dim))};
const bdue=b=>occ(b.day);
const mtx=m=>{const[a,b]=pRange(m);return S.tx.filter(t=>t.date>=a&&t.date<b)};
const ordered=()=>orderedAccounts(S.accounts,S.accountSort,S.order,alpha);
const isCard=a=>a.type==='Kreditkarte';
const sd=(y,m,a)=>{const st=a.stmt||{day:14},d=new Date(y,m,st.day);if(st.fri){const w=d.getDay();if(w===6)d.setDate(d.getDate()-1);else if(w===0)d.setDate(d.getDate()-2)}return iso(d)};
const lastStmt=a=>{let r=sd(today.getFullYear(),today.getMonth(),a);if(r>TODAY)r=sd(today.getFullYear(),today.getMonth()-1,a);return r};
const nextStmt=a=>{let r=sd(today.getFullYear(),today.getMonth(),a);if(r<TODAY)r=sd(today.getFullYear(),today.getMonth()+1,a);return r};
const balAt=(a,d)=>a.bal0+S.tx.reduce((s,t)=>t.date>d?s:s+(t.acc===a.id?t.amt:0)+(t.type==='tr'&&t.to===a.id?-t.amt:0),0);
const stAcc=()=>{let x=S.accounts.find(a=>a.sys==='stmt');if(!x){x={id:'a'+uid(),name:'Offene Kreditkartenrechnungen',type:'Rechnung',bal0:0,cats:[],sys:'stmt'};S.accounts.push(x)}return x};
const inc=m=>mtx(m).filter(t=>t.type==='inc').reduce((s,t)=>s+t.amt,0);
const exp=m=>mtx(m).filter(t=>t.type==='exp'||t.type==='ref').reduce((s,t)=>s-t.amt,0);
const byCat=m=>{const o={};mtx(m).filter(t=>t.type==='exp').forEach(t=>o[t.cat]=(o[t.cat]||0)-t.amt);return o};
const cash=()=>opNet();
const toast=(m,u)=>{const t=document.getElementById('toast');t.textContent=m;if(u){const b=document.createElement('button');b.className='chipb';b.style.marginLeft='10px';b.textContent='Rückgängig';b.onclick=()=>{t.hidden=true;u()};t.appendChild(b)}t.hidden=false;clearTimeout(toast.h);toast.h=setTimeout(()=>t.hidden=true,u?6000:2200)};
const ICON_PATHS={
 bank:'<path d="M3 10h18M5 10v9M9 10v9M15 10v9M19 10v9M3 20h18M12 3 3 8h18z"/>',
 cash:'<rect x="3" y="6" width="18" height="12" rx="2"/><circle cx="12" cy="12" r="3"/><path d="M6 9h.01M18 15h.01"/>',
 card:'<rect x="3" y="5" width="18" height="14" rx="2"/><path d="M3 10h18M7 15h4"/>',
 piggy:'<path d="M5 11a7 7 0 0 1 13-1h2v5h-2l-2 3h-3v-2h-4v2H7v-3a6 6 0 0 1-2-4Z"/><path d="M8 8 7 6M16 7l1-2M14 11h.01"/>',
 safe:'<rect x="4" y="4" width="16" height="16" rx="2"/><path d="M8 8h8v8H8zM17 11h.01M7 20v1M17 20v1"/>',
 chart:'<path d="M4 19V5M4 19h17M8 15l4-4 3 2 5-6"/>',
 shield:'<path d="M12 3 20 6v5c0 5-3.5 8-8 10-4.5-2-8-5-8-10V6z"/><path d="m9 12 2 2 4-4"/>',
 home:'<path d="m3 11 9-8 9 8M5 10v10h14V10M9 20v-6h6v6"/>',
 key:'<circle cx="8" cy="15" r="4"/><path d="m11 12 8-8 2 2-2 2 2 2-3 3-2-2-3 3"/>',
 wallet:'<rect x="3" y="6" width="18" height="14" rx="2"/><path d="M3 9h18M16 14h2"/>',
 receipt:'<path d="M6 3 8 5l2-2 2 2 2-2 2 2 2-2v18l-2-2-2 2-2-2-2 2-2-2-2 2zM9 9h6M9 13h6"/>',
 transfer:'<path d="M4 8h15l-4-4M20 16H5l4 4"/>',
 food:'<path d="M6 3v6M9 3v6M6 6h3M7.5 9v12M16 3v18M16 3c4 3 4 6 0 8"/>',
 transport:'<path d="m5 11 2-5h10l2 5M4 11h16v7H4zM7 18v2M17 18v2M7 14h.01M17 14h.01"/>',
 health:'<path d="M12 4v16M4 12h16"/>',
 shopping:'<path d="M5 8h14l-1 12H6zM9 8a3 3 0 0 1 6 0"/>',
 leisure:'<path d="m12 3 1.7 5.3L19 10l-5.3 1.7L12 17l-1.7-5.3L5 10l5.3-1.7zM19 16v5M16.5 18.5h5"/>',
 plane:'<path d="m3 11 18-7-7 18-3-8zM11 14l5-5"/>',
 music:'<path d="M9 18V5l11-2v13M9 8l11-2"/><circle cx="6" cy="18" r="3"/><circle cx="17" cy="16" r="3"/>',
 gift:'<path d="M4 10h16v11H4zM3 7h18v3H3zM12 7c-5 0-6-4-3-4 2 0 3 4 3 4Zm0 0c5 0 6-4 3-4-2 0-3 4-3 4ZM12 10v11"/>',
 refund:'<path d="M9 14 4 9l5-5M4 9h9a7 7 0 0 1 7 7v4"/>',
 dot:'<circle cx="12" cy="12" r="7"/>'
};
const ACCOUNT_ICONS={Konto:'bank',Bargeld:'cash',Kreditkarte:'card',Sparen:'piggy',Rücklage:'safe',Invest:'chart',Vorsorge:'shield',Immobilie:'home',Hypothek:'key',Rechnung:'receipt',Darlehen:'receipt','⇄':'transfer',KK:'card'};
const CATEGORY_ICONS={Lebensmittel:'food',Essen:'food',Wohnen:'home',Transport:'transport',Auto:'transport',Versicherung:'shield',Krankenkasse:'health',Gesundheit:'health',Kinder:'leisure',Shopping:'shopping',Freizeit:'leisure',Reisen:'plane',Abos:'music',Steuern:'receipt',Geschenke:'gift',Hochzeit:'gift',Gehalt:'wallet',Rückerstattung:'refund'};
const ico=(c,t)=>{const key=(t?ACCOUNT_ICONS[t]:CATEGORY_ICONS[c])||'dot',color=t?'#527b6b':(CATS[c]||'#7d8791');return`<span class="ico" style="background:${color}22;color:${color}" aria-hidden="true"><svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.7" stroke-linecap="round" stroke-linejoin="round">${ICON_PATHS[key]}</svg></span>`};
const pcol=p=>p>=100?'var(--bad)':p>=75?'var(--warn)':'var(--ok)';
const norm=s=>s.toLowerCase().replace(/[0-9.,]/g,'').trim();
function detect(){S.dismissed=S.dismissed||[];const from=iso(new Date(today.getFullYear(),today.getMonth()-6,1)),cur=TODAY.slice(0,7),g={};
 S.tx.filter(t=>t.type==='exp'&&t.date>=from&&t.date.slice(0,7)<cur).forEach(t=>{const k=norm(t.desc),m=t.date.slice(0,7),o=g[k]=g[k]||{n:0,ms:{},days:[]};o.n++;o.ms[m]=(o.ms[m]||0)-t.amt;o.days.push(+t.date.slice(8));o.name=t.desc;o.cat=t.cat});
 const out=[];Object.entries(g).forEach(([k,o])=>{if(S.dismissed.includes(k)||S.bills.some(b=>norm(b.name)===k))return;
  const v=Object.values(o.ms);if(v.length<4||o.n>v.length*3)return;const med=[...v].sort((a,b)=>a-b)[Math.floor(v.length/2)];if(med<500||v.some(x=>Math.abs(x-med)>med*.2))return;
  const d=[...o.days].sort((a,b)=>a-b);out.push({key:k,name:o.name,amt:med,cat:o.cat,day:d[Math.floor(d.length/2)],n:v.length})});return out}
const cardsCard=()=>{const C=S.accounts.filter(a=>isCard(a)&&!a.arch);return C.length?`<div class="card span2"><h2>Kreditkarten</h2>${C.map(a=>{const o=Math.max(0,-bal(a));return`<div class="row"><div><b>${a.name}</b><span class="mute sm" style="display:block">Abrechnung am ${fmtD(nextStmt(a))}</span></div><span><b>${fmt(o)}</b> <button class="chipb" data-co="${a.id}" ${o>0?'':'disabled'}>Abrechnen</button></span></div>`}).join('')}<div class="mute sm" style="margin-top:6px">Mit "Abrechnen" wird der offene Betrag der Karte auf null gestellt und als Rechnung unter Anstehende Zahlungen gebucht.</div></div>`:''};
function mgSort(done){let order=ordered().filter(a=>!a.arch).map(a=>a.id);
 const draw=()=>{sheet(`<h2>Reihenfolge der Konten</h2><div class="mute sm" style="margin-bottom:8px">Ziehe ein Konto am Griff an die gewünschte Stelle. Alternativ kannst du die Pfeile verwenden.</div><div class="sort-list" id="sort-list">${order.map((id,i)=>{const a=S.accounts.find(x=>x.id===id);return`<div class="row sort-item" data-sort-item="${esc(id)}"><span class="sort-handle" data-sort-handle="${esc(id)}" role="button" tabindex="0" aria-label="${esc(a.name)} verschieben" title="Ziehen zum Verschieben">⠿ ${esc(a.name)}</span><span><button class="chipb" data-up="${i}" aria-label="${esc(a.name)} nach oben" ${i?'':'disabled'}>▲</button> <button class="chipb" data-dn="${i}" aria-label="${esc(a.name)} nach unten" ${i<order.length-1?'':'disabled'}>▼</button></span></div>`}).join('')}</div><button class="btn" id="cl" style="margin-top:10px">Fertig</button>`);
 const m=document.getElementById('modal'),list=m.querySelector('#sort-list');m.querySelector('#cl').onclick=()=>{S.order=order;S.accountSort='manual';save();close();if(done)done();else render()};
 const finish=()=>{const items=[...list.querySelectorAll('[data-sort-item]')];order=items.map(item=>item.dataset.sortItem);items.forEach(item=>item.classList.remove('is-dragging'));dragged=null};
 let dragged=null;
 const place=(id,target,y)=>{const row=[...list.querySelectorAll('[data-sort-item]')].find(item=>item.dataset.sortItem===target);if(!row||id===target)return;const r=row.getBoundingClientRect(),after=y>r.top+r.height/2;const next=moveAccountOrder(order,id,target,after);if(next===order)return;order=next;const rows=new Map([...list.querySelectorAll('[data-sort-item]')].map(item=>[item.dataset.sortItem,item]));order.forEach(key=>list.appendChild(rows.get(key)))};
 m.querySelectorAll('[data-sort-handle]').forEach(handle=>{const id=handle.dataset.sortHandle,row=handle.closest('[data-sort-item]');handle.onpointerdown=e=>{if(e.button!==undefined&&e.button!==0)return;dragged=id;row.classList.add('is-dragging');handle.setPointerCapture(e.pointerId);e.preventDefault()};handle.onpointermove=e=>{if(dragged!==id)return;const target=document.elementFromPoint(e.clientX,e.clientY)?.closest('[data-sort-item]');if(target&&list.contains(target))place(id,target.dataset.sortItem,e.clientY)};handle.onpointerup=()=>{if(dragged===id)finish()};handle.onpointercancel=()=>{if(dragged===id){row.classList.remove('is-dragging');dragged=null}};handle.onkeydown=e=>{if(e.key==='ArrowUp'||e.key==='ArrowDown'){e.preventDefault();const i=order.indexOf(id),to=order[i+(e.key==='ArrowUp'?-1:1)];if(to){const next=moveAccountOrder(order,id,to,e.key==='ArrowDown');order=next;draw()}}}});
 const mv=(i,d)=>{[order[i],order[i+d]]=[order[i+d],order[i]];draw()};m.querySelectorAll('[data-up]').forEach(b=>b.onclick=()=>mv(+b.dataset.up,-1));m.querySelectorAll('[data-dn]').forEach(b=>b.onclick=()=>mv(+b.dataset.dn,1))};
 draw()}
function checkout(id,cut){const a=S.accounts.find(x=>x.id===id);cut=cut||lastStmt(a);const x=Math.max(0,-balAt(a,cut)),[y,mo,d]=cut.split('-').map(Number),due=iso(new Date(y,mo,d));
 sheet(`<h2>${a.name} abrechnen</h2><div class="mute sm">Stichtag (Buchungen bis und mit diesem Tag)</div><input class="f" id="cd" type="date" value="${cut}"><div class="big" style="font-size:30px;margin:6px 0">${fmt(x)}</div><div class="mute sm" style="margin-bottom:8px">wird auf null gestellt und als Rechnung gebucht. Buchungen nach dem Stichtag bleiben auf der Karte.</div><div class="mute sm">Fällig am</div><input class="f" id="dd" type="date" value="${due}"><button class="btn" id="ok">Abrechnen</button><button class="btn sec" id="cl">Abbrechen</button>`);
 const m=document.getElementById('modal');m.querySelector('#cd').onchange=e=>{if(e.target.value)checkout(id,e.target.value)};m.querySelector('#cl').onclick=close;
 m.querySelector('#ok').onclick=()=>{if(x<=0){toast('Keine offenen Ausgaben bis zu diesem Datum');return}const dv=m.querySelector('#dd').value||due,T=stAcc();
  S.tx.push({id:uid(),date:cut,amt:-x,type:'tr',cat:'',desc:'Kreditkartenabrechnung '+a.name,acc:T.id,to:a.id});S.stmts.push({id:uid(),card:a.id,amt:x,cut,due:dv,paid:false});save();close();render();toast('Abgerechnet: '+fmt(x))}}
const sugCard=()=>{const s=detect();return s.length?`<div class="card span2 warn"><h2>Wiederkehrende Zahlungen erkannt</h2>${s.map(x=>`<div class="row"><div class="l">${ico(x.cat)}<div><b>${esc(x.name)}</b><span class="mute sm">${fmt(x.amt)} monatlich, ${x.n} Monate, um den ${x.day}.</span></div></div><span><button class="chipb" data-rec="${esc(x.key)}">Übernehmen</button> <button class="chipb" data-ign="${esc(x.key)}">Nein</button></span></div>`).join('')}<div class="mute sm" style="margin-top:6px">Grund: gleiche Beschreibung, ähnlicher Betrag (±20%), wenige Buchungen pro Monat und in mindestens 4 der letzten 6 Monate. Du entscheidest.</div></div>`:''};
function forecast(){
 const isVar=t=>(t.type==='exp'||t.type==='ref')&&!S.bills.some(b=>b.name===t.desc);
 const varSoFar=mtx(MONTH).filter(isVar).reduce((s,t)=>s-t.amt,0);
 const pk=i=>{const[y,m]=MONTH.split('-').map(Number),d=new Date(y,m-1-i,1);return d.getFullYear()+'-'+pad(d.getMonth()+1)};
 const vals=[1,2,3,4,5,6].map(i=>mtx(pk(i)).filter(isVar).reduce((s,t)=>s-t.amt,0)).filter(v=>v>0).sort((a,b)=>a-b);
 const tv=vals.length>=4?vals.slice(1,-1):vals,med=tv.length>=2?tv.reduce((x,y)=>x+y,0)/tv.length:varSoFar/Math.max(PDAY,1)*PLEN,daily=med/30,remDays=Math.max(PLEN-PDAY,0);
 const bills=S.bills.filter(b=>bdue(b)>TODAY&&!mtx(MONTH).some(t=>t.desc===b.name)).reduce((s,b)=>s+b.amt,0);
 const incLeft=(!mtx(MONTH).some(t=>t.type==='inc')&&occ(S.income.day)>TODAY)?S.income.amt:0;
 const varLeft=Math.round(med*remDays/PLEN);
 return{end:cash()-bills-varLeft+incLeft,daily,remDays,bills,varLeft,incLeft,
  mo:S.income.amt-(S.bills.reduce((s,b)=>s+b.amt,0)+Math.round(med))};}
function donut(data){const tot=Object.values(data).reduce((a,b)=>a+b,0)||1;let off=0;const R=52,C=2*Math.PI*R;
 return`<svg viewBox="0 0 140 140" width="140" height="140" role="img" aria-label="Ausgaben nach Kategorie"><g transform="rotate(-90 70 70)">${Object.entries(data).sort((a,b)=>b[1]-a[1]).map(([k,v])=>{const l=v/tot*C,x=`<circle cx="70" cy="70" r="${R}" fill="none" stroke="${CATS[k]||'#888'}" stroke-width="18" stroke-dasharray="${l} ${C-l}" stroke-dashoffset="${-off}"/>`;off+=l;return x}).join('')}</g><text x="70" y="68" text-anchor="middle" fill="var(--mute)" font-size="10">Ausgaben brutto</text><text x="70" y="84" text-anchor="middle" fill="var(--ink)" font-size="13" font-weight="700">${fmt(tot)}</text></svg>`}
function txRow(t){const a=S.accounts.find(x=>x.id===t.acc),to=S.accounts.find(x=>x.id===t.to);
 const lbl=t.type==='tr'?`${a.name} → ${to.name}`:`${t.cat} · ${a?a.name:''}`;
 return`<div class="row" data-tx="${t.id}"><div class="l">${t.type==='tr'?ico('','⇄'):ico(t.cat)}<div><b>${esc(t.desc||t.cat)}${t.rc?' 📎':''}</b><span class="mute sm">${lbl} · ${fmtD(t.date)}</span></div></div><b class="${t.type==='inc'||t.type==='ref'?'pos':''}">${t.type==='tr'?fmt(Math.abs(t.amt)):fmt(t.amt)}</b></div>`}
function allowance(){const b=Object.entries(S.budgets);if(!b.length)return null;const sp=byCat(MONTH),rem=b.reduce((s,[k,v])=>s+Math.max(0,v-(sp[k]||0)),0),days=Math.max(PLEN-PDAY+1,1);return{perDay:Math.round(rem/days),rem,days}}
let _nw={k:'',v:[]};
function nwSeries(){const k=S.tx.length+':'+(S.at||0)+':'+TODAY+':'+(S.pd||19);if(_nw.k===k)return _nw.v;const[y,m]=MONTH.split('-').map(Number),v=[];for(let i=11;i>=0;i--){const d=new Date(y,m-1-i,1),key=d.getFullYear()+'-'+pad(d.getMonth()+1),[,b]=pRange(key),e=new Date(b);e.setUTCDate(e.getUTCDate()-1);const ed=i===0?TODAY:e.toISOString().slice(0,10);v.push(S.accounts.reduce((s,ac)=>s+balAt(ac,ed),0))}_nw={k,v};return v}
function spark(v){const w=120,h=36,mn=Math.min(...v),mx=Math.max(...v),X=i=>i/(v.length-1)*w,Y=x=>h-3-(x-mn)/(mx-mn||1)*(h-6);return`<svg viewBox="0 0 ${w} ${h}" width="120" height="36" role="img" aria-label="Vermögen der letzten 12 Perioden"><polyline fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round" points="${v.map((x,i)=>X(i).toFixed(1)+','+Y(x).toFixed(1)).join(' ')}"/></svg>`}
function insights(){const out=[],cur=byCat(MONTH),[y,m]=MONTH.split('-').map(Number),d=new Date(y,m-2,1),pk=d.getFullYear()+'-'+pad(d.getMonth()+1),cut=addDays(pRange(pk)[0],PDAY),prev={};
 mtx(pk).filter(t=>t.type==='exp'&&t.date<cut).forEach(t=>prev[t.cat]=(prev[t.cat]||0)-t.amt);
 const ch=Object.keys(cur).map(k=>({k,a:cur[k],b:prev[k]||0})).filter(x=>x.a>=5000&&x.b>=5000);
 ch.filter(x=>x.a>x.b*1.2).sort((x,y)=>y.a-y.b-(x.a-x.b)).slice(0,2).forEach(x=>out.push(`${x.k}: ${Math.round((x.a/x.b-1)*100)}% mehr als im gleichen Zeitraum der Vorperiode (${fmt(x.a)} statt ${fmt(x.b)})`));
 ch.filter(x=>x.a<x.b*.8).sort((x,y)=>(y.b-y.a)-(x.b-x.a)).slice(0,1).forEach(x=>out.push(`${x.k}: ${Math.round((1-x.a/x.b)*100)}% weniger als im gleichen Zeitraum der Vorperiode`));
 const subs=S.bills.reduce((s,b)=>s+b.amt,0);if(subs>0)out.push(`Wiederkehrende Zahlungen: ${fmt(subs)} pro Monat`);return out}
const reviewCount=()=>{const f=addDays(TODAY,-90);return S.tx.filter(t=>t.type==='exp'&&t.cat==='Sonstiges'&&t.date>=f).length};
function descList(){const c={};S.tx.slice(-1500).forEach(t=>{if(t.type==='exp'||t.type==='inc')c[t.desc]=(c[t.desc]||0)+1});return Object.keys(c).sort((a,b)=>c[b]-c[a]).slice(0,60)}
function recents(type){const seen=new Set(),o=[];for(const t of S.tx.slice(-500).reverse()){if(t.type!==type)continue;const k=norm(t.desc)+t.cat;if(seen.has(k))continue;seen.add(k);o.push(t);if(o.length>=5)break}return o}
function saveFile(name,data,type){return(async()=>{try{const d=window.claude&&await window.claude.use('downloads');if(d){await d.save({filename:name,data});toast('Datei gespeichert');return}}catch(e){}try{const a=document.createElement('a');a.href=URL.createObjectURL(new Blob([data],{type}));a.download=name;a.click();toast('Datei gespeichert')}catch(e){toast('Download nicht möglich')}})()}
function csvExport(){const nm=id=>(S.accounts.find(a=>a.id===id)||{name:''}).name,q=v=>'"'+String(v).replace(/"/g,'""')+'"';const rows=[['Datum','Konto','Typ','Kategorie','Beschreibung','Betrag CHF','Gegenkonto'].join(';')];
 [...S.tx].sort((a,b)=>a.date.localeCompare(b.date)).forEach(t=>rows.push([fmtD(t.date),q(nm(t.acc)),t.type,q(t.cat||''),q(t.desc||''),(t.amt/100).toFixed(2).replace('.',','),q(t.to?nm(t.to):'')].join(';')));
 saveFile('buchungen.csv','\ufeff'+rows.join('\r\n'),'text/csv')}
function applyMoneyControlImport(records,mode){
 if(mode==='replace'){S=emptyMoneyControlState();Object.keys(CATS).forEach(k=>delete CATS[k]);Object.assign(CATS,BASE_CATS)}
 ensure();const plan=moneyControlImportPlan(records,S,mode),ids=new Map(S.accounts.map(a=>[moneyControlKey(a.name),a.id]));
 for(const name of plan.accountNames){const key=moneyControlKey(name);if(!ids.has(key)){const id='a'+uid();S.accounts.push({id,name,type:'Konto',bal0:0,cats:[]});ids.set(key,id)}}
 for(const name of plan.categoryNames){if(!Object.prototype.hasOwnProperty.call(CATS,name)){const color=PAL[Object.keys(CATS).length%PAL.length];CATS[name]=color;S.cats[name]=color;S.deletedCats=(S.deletedCats||[]).filter(x=>x!==name)}else if(!Object.prototype.hasOwnProperty.call(BASE_CATS,name)&&!Object.prototype.hasOwnProperty.call(S.cats,name))S.cats[name]=CATS[name]}
 for(const name of plan.incomeCategoryNames)if(!S.incCats.includes(name))S.incCats.push(name);
 for(const r of plan.toAdd){const t={id:uid(),date:r.date,amt:r.amt,type:r.type,cat:r.cat,desc:r.desc,acc:ids.get(moneyControlKey(r.account))};if(r.type==='tr')t.to=ids.get(moneyControlKey(r.to));S.tx.push(t)}
 ensure();BC=null;BK='';save();return{imported:plan.toAdd.length,duplicates:plan.duplicates,accounts:plan.newAccounts.length,categories:plan.categoriesToCreate.length}
}
function showMoneyControlImportError(error){
 const details=(error.details||[]).map(x=>`<div class="row">${esc(x)}</div>`).join('');
 sheet(`<h2>CSV konnte nicht importiert werden</h2><div class="mute sm">${esc(error.message||'Datei konnte nicht verarbeitet werden.')}</div>${details}<button class="btn sec" id="mc-close">Schliessen</button>`);
 document.getElementById('mc-close').onclick=close
}
function showMoneyControlImportPreview(records){
 const merge=moneyControlImportPlan(records,S,'merge'),replace=moneyControlImportPlan(records,emptyMoneyControlState(),'replace');
 sheet(`<h2>MoneyControl-Import</h2><div class="row"><span>Buchungen in der Datei</span><b>${records.length}</b></div><div class="row"><span>Konten erkannt</span><b>${replace.accountNames.length}</b></div><div class="row"><span>Kategorien erkannt</span><b>${replace.categoryNames.length}</b></div><div class="row"><span>Duplikate beim Zusammenführen</span><b>${merge.duplicates}</b></div>
 <div class="al l1">Der Export enthält keine Kontotypen oder Anfangssalden. Neue Konten werden als «Konto» mit CHF 0.00 angelegt. Prüfe Kontotypen und Hauptkonto; gleiche danach die Salden mit «Saldo abgleichen» an den aktuellen Bankstand an.</div>${merge.missingAccounts?`<div class="al l1">${merge.missingAccounts} Buchung(en) ohne Konto werden «Nicht zugeordnet (MoneyControl)» zugewiesen.</div>`:''}${merge.missingCategories?`<div class="al l1">${merge.missingCategories} Buchung(en) ohne Kategorie erhalten «Sonstiges».</div>`:''}
 <button class="btn" id="mc-merge">Zusammenführen, vorhandene Daten behalten</button><button class="btn sec" id="mc-replace">Vorhandene Daten ersetzen</button><button class="btn sec" id="mc-cancel">Abbrechen</button>`);
 const m=document.getElementById('modal');m.querySelector('#mc-cancel').onclick=close;
 m.querySelector('#mc-merge').onclick=()=>{const result=applyMoneyControlImport(records,'merge');close();render();toast(`${result.imported} Buchungen importiert; ${result.duplicates} Duplikate übersprungen.`)};
 m.querySelector('#mc-replace').onclick=()=>{if(!confirm('Alle gespeicherten Finanzdaten und Prognoseeinstellungen werden ersetzt. Exportiere zuerst ein JSON-Backup. Fortfahren?'))return;const result=applyMoneyControlImport(records,'replace');close();render();toast(`${result.imported} Buchungen importiert.`)}
}
const IC={home:'<path d="M3 11l9-8 9 8"/><path d="M5 10v10h14V10"/>',tx:'<path d="M8 6h13M8 12h13M8 18h13M3 6h.01M3 12h.01M3 18h.01"/>',acc:'<rect x="3" y="6" width="18" height="14" rx="3"/><path d="M3 10h18M16 15h2"/>',bud:'<path d="M12 3v9h9"/><path d="M20 15a9 9 0 11-11-11"/>',goals:'<circle cx="12" cy="12" r="9"/><circle cx="12" cy="12" r="4"/>',more:'<circle cx="5" cy="12" r="1"/><circle cx="12" cy="12" r="1"/><circle cx="19" cy="12" r="1"/>'};
function home(){
 const ass=S.accounts.filter(a=>!liab(a)).reduce((s,a)=>s+bal(a),0),li=-S.accounts.filter(liab).reduce((s,a)=>s+bal(a),0),nw=ass-li;
 const I=inc(MONTH),E=exp(MONTH),sv=I-E,rate=I?Math.round(sv/I*100):0,F=forecast(),sp=byCat(MONTH);
 const bud=Object.entries(S.budgets).sort(([a],[b])=>alpha(a,b)),al=allowance(),AL=alerts(),ins=insights(),rev=reviewCount();
 const headerIds=[...new Set([S.main,...(S.homeAccounts||[])].filter(Boolean))],headerAccounts=headerIds.map(id=>S.accounts.find(a=>a.id===id)).filter(a=>a&&!a.arch&&!a.sys);
 const accountGroups=[['Zahlungskonten','Zahlungskonto'],['Sparkonten','Sparkonto'],['Weitere Konten','Weitere']].map(([title,group])=>{const A=ordered().filter(a=>!a.arch&&!a.sys&&accountGroup(a)===group);return`<div class="home-account-group"><div class="row" style="border:0;padding:0 0 4px"><h3>${title}</h3><b>${fmt(A.reduce((s,a)=>s+bal(a),0))}</b></div>${A.length?A.map(a=>`<div class="row" data-ad="${a.id}" style="cursor:pointer"><div class="l">${ico('',a.type)}<div><b>${esc(a.name)}</b><span class="mute sm">${a.type}</span></div></div><b class="${liab(a)?'neg':''}">${fmt(bal(a))}</b></div>`).join(''):'<div class="mute sm">Keine Konten</div>'}</div>`}).join('');
 const nextBills=S.bills.filter(b=>bdue(b)>=TODAY&&!mtx(MONTH).some(t=>t.desc===b.name)).sort((a,b)=>bdue(a).localeCompare(bdue(b))).slice(0,4),stRows=S.stmts.filter(x=>!x.paid).sort((a,b)=>a.due.localeCompare(b.due));
 const col=['var(--ok)','var(--warn)','var(--bad)'];
 return`<div class="hero"><div class="row" style="border:0;padding:0"><span class="lab">Verfügbar ohne Sparkonten</span><button class="chipb" data-nt="1" aria-label="Hinweise">🔔 ${unseen()}</button></div><div class="big">${fmt(opNet())}</div><div class="mute sm">Gesamtvermögen ${fmt(nw)}</div>
 <div class="hero-foot">${headerAccounts.map(a=>`<div class="chip2"><span>${esc(a.name)}</span><b>${fmt(bal(a))}</b></div>`).join('')}${al?`<div class="chip2"><span>Heute frei</span><b>${fmt(al.perDay)}</b></div>`:''}${spark(nwSeries())}</div></div>
 <div class="grid">
 ${AL.length?`<div class="card full"><h2>Hinweise</h2>${AL.slice(0,3).map(a=>`<div class="row" style="justify-content:flex-start;align-items:flex-start"><span style="color:${col[a.lvl]||col[0]};flex:none">●</span><span>${esc(a.txt)}</span></div>`).join('')}${AL.length>3?`<button class="chipb" data-nt="1" style="margin-top:8px">Alle ${AL.length} anzeigen</button>`:''}</div>`:''}
 <div class="card full"><h2>Periode ${plabel(MONTH)}</h2><div class="kpis"><div><span class="mute sm">Einnahmen</span><b class="pos">${fmt(I)}</b></div><div><span class="mute sm">Ausgaben</span><b>${fmt(E)}</b></div><div><span class="mute sm">Gespart</span><b class="${sv<0?'neg':''}">${fmt(sv)}</b></div><div><span class="mute sm">Sparquote</span><b>${rate}%</b></div></div><div class="mute sm" style="margin-top:10px">Transfers zwischen eigenen Konten zählen nicht als Ausgabe.</div></div>
 <div class="card span2"><div class="row" style="border:0;padding:0 0 4px"><h2 style="margin:0">Konten nach Gruppe</h2><span><button class="chipb" data-sort="1">${S.accountSort==='manual'?'Reihenfolge':'Individuell sortieren'}</button> <button class="chipb" data-go="acc">Details</button></span></div><div class="home-account-groups">${accountGroups}</div></div>
 <div class="card"><h2>Anstehende Zahlungen</h2>${stRows.map(x=>{const c=S.accounts.find(y=>y.id===x.card);return`<div class="row"><div class="l">${ico('','KK')}<div><b>${c?esc(c.name):'Karte'}</b><span class="mute sm">Abrechnung, fällig ${fmtD(x.due)}</span></div></div><span><b>${fmt(x.amt)}</b> <button class="chipb" data-sp="${x.id}">Bezahlt</button> <button class="chipb" data-us="${x.id}" aria-label="Abrechnung rückgängig">\u21b6</button></span></div>`}).join('')}${nextBills.length?nextBills.map(b=>`<div class="row"><div class="l">${ico(b.cat)}<div><b>${esc(b.name)}</b><span class="mute sm">fällig ${fmtD(bdue(b))}</span></div></div><b>${fmt(b.amt)}</b></div>`).join(''):(stRows.length?'':'<div class="mute">In dieser Periode sind keine Zahlungen mehr offen.</div>')}</div>
 ${ins.length?`<div class="card span2"><h2>Auffälligkeiten</h2>${ins.map(t=>`<div class="row" style="justify-content:flex-start"><span>${esc(t)}</span></div>`).join('')}</div>`:''}
 <div class="card"><h2>Budgets</h2>${bud.length?bud.slice(0,4).map(([k,v])=>{const s0=sp[k]||0,p=Math.round(s0/v*100);return`<div style="margin-bottom:12px"><div class="row" style="border:0;padding:0 0 5px"><span>${esc(k)}</span><span class="sm mute">${fmt(s0)} / ${fmt(v)}</span></div><div class="bar"><i style="width:${Math.min(p,100)}%;background:${pcol(p)}"></i></div></div>`}).join(''):'<div class="mute sm">Noch keine Budgets.</div>'}<button class="btn sec" data-go="bud">${bud.length?'Alle Budgets':'Budget anlegen'}</button></div>
 ${cardsCard()}
 <div class="card span2"><h2>Letzte Buchungen</h2>${[...S.tx].sort((a,b)=>b.date.localeCompare(a.date)).slice(0,6).map(txRow).join('')}<button class="btn sec" data-go="tx">Alle Buchungen</button></div>
 ${sugCard()}
 ${rev>=5?`<div class="card"><h2>Kategorien prüfen</h2><div class="sm">${rev} Ausgaben der letzten 90 Tage liegen in «Sonstiges». Ordne sie zu, dann werden Budgets und Berichte genauer.</div><button class="btn sec" data-rev="1">Jetzt prüfen</button></div>`:''}
 <div class="card ${F.end<100000?'warn':''}"><div class="row" style="border:0;padding:0 0 6px"><h2 style="margin:0">Prognose Periodenende</h2><button class="chipb" data-go="fc">Szenarien</button></div><div class="big" style="font-size:clamp(24px,6vw,30px)">${fmt(F.end)}</div>${F.end<100000?'<div class="neg sm" style="margin-top:6px"><b>Achtung:</b> Das Guthaben könnte unter CHF 1’000 fallen.</div>':''}<details><summary>Annahmen</summary><div class="mute sm" style="margin-top:6px">Verfügbar heute (ohne Sparkonten) ${fmt(cash())}. Noch ${F.remDays} Tage × Ø ${fmt(Math.round(F.daily))} variable Ausgaben (Durchschnitt der letzten 6 Perioden ohne Ausreisser), offene Kartenrechnungen bereits abgezogen, offene Fixkosten ${fmt(F.bills)}${F.incLeft?', Lohn '+fmt(F.incLeft):''}. Schätzung, keine Garantie.</div></details></div>
 <div class="card"><h2>Ausgaben nach Kategorie</h2><div style="display:flex;gap:14px;align-items:center;flex-wrap:wrap">${donut(sp)}<div class="sm" style="flex:1;min-width:130px">${Object.entries(sp).sort((a,b)=>b[1]-a[1]).slice(0,5).map(([k,v])=>`<div class="row" style="padding:4px 0;border:0"><span><i class="dot" style="background:${CATS[k]}"></i>${k}</span><b>${fmt(v)}</b></div>`).join('')}</div></div></div>
 <div class="card"><h2>Sparziele</h2>${S.goals.length?'':'<div class="mute sm">Noch keine Ziele. Lege sie im Tab Ziele an.</div>'}${S.goals.map(g=>{const p=Math.round(g.cur/g.target*100);return`<div style="margin-bottom:12px"><div class="row" style="border:0;padding:0 0 5px"><b>${esc(g.name)}</b><span class="sm mute">${p}%</span></div><div class="bar"><i style="width:${Math.min(p,100)}%;background:var(--acc)"></i></div></div>`}).join('')}</div>
 </div>`}

function txs(){
 let L=[...S.tx].sort((a,b)=>b.date.localeCompare(a.date));
 if(txf!=='Alle')L=L.filter(t=>txf==='Transfer'?t.type==='tr':t.cat===txf);
 if(txq)L=L.filter(t=>(t.desc+' '+t.cat+' '+(Math.abs(t.amt)/100).toFixed(2)).toLowerCase().includes(txq.toLowerCase()));
 const total=L.length;L=L.slice(0,TXN);const g={};L.forEach(t=>(g[t.date]=g[t.date]||[]).push(t));
 return`<h1>Transaktionen</h1><input class="f" id="q" placeholder="Suchen (Name, Kategorie, Betrag)" value="${esc(txq)}"><div class="tabs">${['Alle',...Object.keys(CATS).sort(alpha),'Transfer'].map(c=>`<button class="${c===txf?'on':''}" data-f="${c}">${c}</button>`).join('')}</div>
 ${Object.keys(g).length?Object.entries(g).map(([d,a])=>`<div class="card" style="margin-bottom:10px"><div class="mute sm">${fmtD(d)}</div>${a.map(txRow).join('')}</div>`).join(''):'<div class="card mute">Keine Buchungen gefunden. Tippe auf +, um eine zu erfassen.</div>'}${total>TXN?`<button class="btn sec" data-more="1">Mehr anzeigen (${total-TXN} weitere)</button>`:''}`}
function buds(){const sp=byCat(MONTH),tot=Object.values(S.budgets).reduce((a,b)=>a+b,0),ts=Object.keys(S.budgets).reduce((s,k)=>s+(sp[k]||0),0);
 return`<div class="row" style="border:0;padding:0"><h1>Budgets ${plabel(MONTH)}</h1><button class="chipb" data-nb="1">Hinzufügen</button></div><div class="card" style="margin-bottom:12px"><div class="big" style="font-size:28px">${fmt(tot-ts)}</div><div class="mute sm">noch frei von ${fmt(tot)} · ca. ${fmt(Math.round((tot-ts)/Math.max(PLEN-PDAY+1,1)))} pro Tag</div></div>
 <div class="grid">${Object.entries(S.budgets).sort(([a],[b])=>alpha(a,b)).map(([k,v])=>{const s=sp[k]||0,p=Math.round(s/v*100),proj=Math.round(s/Math.max(PDAY,1)*PLEN);return`<div class="card"><div class="row" style="border:0;padding:0 0 6px"><div class="l">${ico(k)}<b>${esc(k)}</b></div><b style="color:${pcol(p)}">${p}%</b></div><div class="bar"><i style="width:${Math.min(p,100)}%;background:${pcol(p)}"></i></div><div class="sm mute" style="margin-top:8px">${fmt(s)} von ${fmt(v)}. Bei gleichem Tempo ca. ${fmt(proj)} bis Periodenende${proj>v?`, also ${fmt(proj-v)} über Budget`:''}.</div><button class="btn sec" data-bud="${esc(k)}">Limit ändern</button></div>`}).join('')}</div>`}
function goals(){return`<div class="row" style="border:0;padding:0"><h1>Sparziele</h1><button class="chipb" data-ng="1">Neues Ziel</button></div>${S.goals.length?'':'<div class="card mute">Noch keine Sparziele. Lege dein erstes Ziel an.</div>'}<div class="grid">${S.goals.map(g=>{const rem=g.target-g.cur,p=Math.round(g.cur/g.target*100),mm=Math.max(1,(new Date(g.date)-today)/2629800000),need=Math.ceil(rem/mm),eta=g.monthly?Math.ceil(rem/g.monthly):null;
 return`<div class="card"><div class="row" style="border:0;padding:0"><h2>${g.name}</h2><span class="mute sm">bis ${fmtD(g.date)}</span></div><div class="big" style="font-size:26px">${fmt(g.cur)}</div><div class="mute sm">von ${fmt(g.target)} · ${p}%</div><div class="bar" style="margin:10px 0"><i style="width:${p}%;background:var(--acc)"></i></div><div class="sm mute">Noch ${fmt(rem)}. Nötig: ${fmt(need)} pro Monat bis zum Zieldatum.${eta?` Mit ${fmt(g.monthly)} pro Monat dauert es ca. ${eta} Monate.`:''}</div><button class="btn sec" data-gc="${g.id}">Einzahlung hinzufügen</button><button class="btn sec" data-eg="${g.id}">Ziel bearbeiten</button></div>`}).join('')}</div>`}
let ACC=null,ATXN=60;
function recAdj(a,target){const d=target-bal(a);return d?{id:uid(),date:TODAY,amt:d,type:'adj',cat:CATS.Sonstiges?'Sonstiges':'',desc:'Saldo-Abgleich',acc:a.id}:null}
function reconcile(id){const a=S.accounts.find(x=>x.id===id);if(!a)return;
 sheet(`<h2>Saldo abgleichen</h2><div class="mute sm" style="margin-bottom:8px">Gib den Kontostand ein, den dir deine Bank oder Karte heute zeigt (Schulden negativ). Die Differenz wird als Korrektur gebucht und zählt nicht als Einnahme oder Ausgabe.</div><div class="mute sm">Aktuell in der App: <b>${fmt(bal(a))}</b></div><input class="f" id="rbal" inputmode="decimal" placeholder="Kontostand laut Bank in CHF"><div class="mute sm" id="rd" style="margin-bottom:8px"></div><button class="btn" id="rs">Abgleichen</button><button class="btn sec" id="rz">Abbrechen</button>`);
 const m=document.getElementById('modal'),v=()=>{const x=parseFloat((m.querySelector('#rbal').value||'').replace(/'/g,'').replace(',','.'));return isNaN(x)?null:Math.round(x*100)};
 m.querySelector('#rbal').oninput=()=>{const t=v();m.querySelector('#rd').textContent=t===null?'':'Differenz: '+fmt(t-bal(a))};
 m.querySelector('#rz').onclick=close;
 m.querySelector('#rs').onclick=()=>{const t=v();if(t===null){toast('Bitte einen Betrag eingeben');return}const x=recAdj(a,t);if(!x){toast('Saldo stimmt bereits');close();return}S.tx.push(x);save();close();render();toast('Korrektur '+fmt(x.amt)+' gebucht',()=>{S.tx=S.tx.filter(y=>y.id!==x.id);save();render()})}}
function accD(){const a=S.accounts.find(x=>x.id===ACC);if(!a){view='home';return home()}
 const mine=t=>t.acc===a.id||(t.type==='tr'&&t.to===a.id),eff=t=>t.acc===a.id?t.amt:-t.amt,nm=id=>(S.accounts.find(x=>x.id===id)||{name:'?'}).name;
 let L=S.tx.filter(mine).sort((x,y)=>y.date.localeCompare(x.date));const P=mtx(MONTH).filter(mine);
 const inn=P.filter(t=>eff(t)>0).reduce((s,t)=>s+eff(t),0),out=P.filter(t=>eff(t)<0).reduce((s,t)=>s-eff(t),0),total=L.length;L=L.slice(0,ATXN);
 const g={};L.forEach(t=>(g[t.date]=g[t.date]||[]).push(t));
 const row=t=>{const e=eff(t),lbl=t.type==='tr'?(t.acc===a.id?'→ '+nm(t.to):'← '+nm(t.acc)):t.type==='adj'?'Korrektur':t.cat;return`<div class="row" data-tx="${t.id}"><div class="l">${t.type==='tr'?ico('','⇄'):ico(t.cat)}<div><b>${esc(t.desc||t.cat)}${t.rc?' 📎':''}</b><span class="mute sm">${lbl}</span></div></div><b class="${e>0?'pos':''}">${fmt(e)}</b></div>`};
 return`<div class="row" style="border:0;padding:0"><button class="chipb" data-go="acc">‹ Konten</button><span><button class="chipb" data-rc="${a.id}">Saldo abgleichen</button> <button class="chipb" data-ed="${a.id}">Bearbeiten</button></span></div><h1>${a.name} · ${a.type}</h1><div class="big ${liab(a)||bal(a)<0?'neg':''}">${fmt(bal(a))}</div>
 <div class="kpis"><div><span class="mute sm">Eingänge ${plabel(MONTH)}</span><b class="pos">${fmt(inn)}</b></div><div><span class="mute sm">Ausgänge ${plabel(MONTH)}</span><b>${fmt(out)}</b></div></div>
 <h2 style="margin:16px 0 8px">Buchungen</h2>${Object.keys(g).length?Object.entries(g).map(([d,arr])=>`<div class="card" style="margin-bottom:10px"><div class="mute sm">${fmtD(d)}</div>${arr.map(row).join('')}</div>`).join(''):'<div class="card mute">Auf diesem Konto gibt es noch keine Buchungen.</div>'}${total>ATXN?`<button class="btn sec" data-ml="1">Mehr anzeigen (${total-ATXN} weitere)</button>`:''}`}
function editGoal(src){const n=!src,g=src?{...src}:{id:'g'+uid(),name:'',target:0,cur:0,date:iso(new Date(today.getFullYear()+1,today.getMonth(),1)),monthly:0};
 sheet(`<h2>${n?'Neues Sparziel':'Sparziel bearbeiten'}</h2><input class="f" id="gn" placeholder="Name" value="${esc(g.name)}"><input class="f" id="gt" inputmode="decimal" placeholder="Zielbetrag in CHF" value="${g.target?g.target/100:''}"><input class="f" id="gc" inputmode="decimal" placeholder="Aktueller Stand in CHF" value="${g.cur/100}"><div class="mute sm">Zieldatum</div><input class="f" id="gd" type="date" value="${g.date}"><input class="f" id="gm" inputmode="decimal" placeholder="Monatlicher Beitrag in CHF" value="${g.monthly?g.monthly/100:''}"><button class="btn" id="gs">Speichern</button>${n?'':'<button class="btn sec" id="gx" style="color:var(--bad)">Ziel löschen</button>'}<button class="btn sec" id="gz">Abbrechen</button>`);
 const m=document.getElementById('modal'),c=id=>Math.round(parseFloat((m.querySelector(id).value||'0').replace(',','.'))*100)||0;
 m.querySelector('#gz').onclick=close;
 m.querySelector('#gs').onclick=()=>{g.name=m.querySelector('#gn').value.trim().replace(/[<>&"]/g,'');g.target=c('#gt');g.cur=c('#gc');g.date=m.querySelector('#gd').value||g.date;g.monthly=c('#gm');if(!g.name||g.target<=0){toast('Bitte Name und Zielbetrag angeben');return}if(n)S.goals.push(g);else Object.assign(src,g);save();close();render();toast('Sparziel gespeichert')};
 const gx=m.querySelector('#gx');if(gx)gx.onclick=()=>{if(confirm('Sparziel löschen?')){S.goals=S.goals.filter(x=>x.id!==src.id);save();close();render();toast('Sparziel gelöscht')}}}
function newBud(){const free=expc().filter(c=>!(c in S.budgets));let sel=free[0],val='';
 const draw=()=>{sheet(`<h2>Neues Budget pro Periode</h2>${free.length?`<div class="chips">${free.map(c=>`<button data-c="${c}" class="${c===sel?'on':''}">${c}</button>`).join('')}</div><input class="f" id="bv" inputmode="decimal" placeholder="Limit in CHF" value="${val}"><button class="btn" id="bs">Speichern</button>`:'<div class="mute">Für alle Kategorien gibt es schon ein Budget.</div>'}<button class="btn sec" id="bz">Schliessen</button>`);
  const m=document.getElementById('modal');m.querySelector('#bz').onclick=close;
  m.querySelectorAll('[data-c]').forEach(b=>b.onclick=()=>{val=m.querySelector('#bv').value;sel=b.dataset.c;draw()});
  const bs=m.querySelector('#bs');if(bs)bs.onclick=()=>{const v=Math.round(parseFloat(m.querySelector('#bv').value.replace(',','.'))*100);if(!(v>0)){toast('Bitte ein Limit eingeben');return}S.budgets[sel]=v;save();close();render();toast('Budget hinzugefügt')}};draw()}
function reports(){const[y,m]=MONTH.split('-').map(Number);let h='';for(let i=0;i<12;i++){const d=new Date(y,m-1-i,1),k=d.getFullYear()+'-'+pad(d.getMonth()+1),[a,b]=pRange(k),e=new Date(b);e.setUTCDate(e.getUTCDate()-1);const ed=i===0?TODAY:e.toISOString().slice(0,10),I=inc(k),E=exp(k),nw=S.accounts.reduce((s,ac)=>s+balAt(ac,ed),0);
 h+=`<div class="row"><div><b>${plabel(k)}</b><span class="mute sm" style="display:block">Ein ${fmt(I)} · Aus ${fmt(E)}</span></div><span class="r"><b class="${I-E>=0?'pos':'neg'}">${fmt(I-E)}</b><span class="mute sm" style="display:block">Vermögen ${fmt(nw)}</span></span></div>`}
 return`<div class="card" style="margin-bottom:12px">${h}<div class="mute sm" style="margin-top:6px">Ausgaben netto nach Rückerstattungen. Vermögen = alle Konten am Periodenende.</div></div>`}
let ASSETS=null;
const idbP=()=>new Promise((res,rej)=>{const r=indexedDB.open('bt-rc',1);r.onupgradeneeded=()=>r.result.createObjectStore('f');r.onsuccess=()=>res(r.result);r.onerror=()=>rej(r.error)});
const idbOp=async(m,k,v)=>{const d=await idbP();return new Promise((res,rej)=>{const t=d.transaction('f',m==='get'?'readonly':'readwrite'),o=t.objectStore('f'),q=m==='get'?o.get(k):m==='put'?o.put(v,k):o.delete(k);q.onsuccess=()=>res(q.result);q.onerror=()=>rej(q.error)})};
const LOCALA={upload:async b=>{const id='loc:'+uid();await idbOp('put',id,b);return{id}},delete:id=>idbOp('del',id)};
document.addEventListener('click',async e=>{const a=e.target.closest&&e.target.closest('[data-rv]');if(!a||!a.dataset.rv.startsWith('loc:'))return;e.preventDefault();try{const b=await idbOp('get',a.dataset.rv);if(b)window.open(URL.createObjectURL(b),'_blank')}catch(x){}});
async function shrink(f){if(!f.type.startsWith('image/'))return f;const u=URL.createObjectURL(f),im=await new Promise((r,j)=>{const i=new Image();i.onload=()=>r(i);i.onerror=j;i.src=u});const k=Math.min(1,1600/Math.max(im.width,im.height)),c=document.createElement('canvas');c.width=Math.round(im.width*k);c.height=Math.round(im.height*k);c.getContext('2d').drawImage(im,0,0,c.width,c.height);URL.revokeObjectURL(u);return await new Promise(r=>c.toBlob(r,'image/jpeg',.82))}
const addDays=(d,n)=>{const x=new Date(d);x.setUTCDate(x.getUTCDate()+n);return x.toISOString().slice(0,10)};
const seenSet=()=>{try{return JSON.parse(localStorage.getItem('bt_seen')||'[]')}catch(e){return[]}};
function alerts(){const A=[],N=S.notif,sp=byCat(MONTH);
 Object.entries(S.budgets).forEach(([k,v])=>{const p=(sp[k]||0)/v*100,t=[...N.thr].sort((a,b)=>b-a).find(x=>p>=x);if(t)A.push({key:'b'+MONTH+k+t,lvl:t>=100?2:t>=90?1:0,txt:`${k}: ${Math.round(p)}% des Budgets verbraucht (${fmt(sp[k]||0)} von ${fmt(v)})`})});
 if(N.bills)S.bills.forEach(b=>{const d=bdue(b);if(d>=TODAY&&d<=addDays(TODAY,3)&&!mtx(MONTH).some(t=>t.desc===b.name))A.push({key:'p'+d+b.name,lvl:0,txt:`${b.name}: ${fmt(b.amt)} fällig am ${fmtD(d)}`})});
 if(N.stmt){S.accounts.filter(a=>isCard(a)&&!a.arch).forEach(a=>{const d=nextStmt(a),o=-bal(a);if(d<=addDays(TODAY,3)&&o>0)A.push({key:'s'+d+a.id,lvl:0,txt:`${a.name}: Abrechnung am ${fmtD(d)}, offen ${fmt(o)}`})});S.stmts.filter(x=>!x.paid&&x.due<=addDays(TODAY,5)).forEach(x=>A.push({key:'d'+x.id,lvl:1,txt:`Kreditkartenrechnung ${fmt(x.amt)} fällig am ${fmtD(x.due)}`}))}
 if(N.deficit){const F=forecast();if(F.end<100000)A.push({key:'f'+MONTH,lvl:F.end<0?2:1,txt:`Prognose Periodenende: ${fmt(F.end)}. Das verfügbare Guthaben könnte knapp werden.`})}
 return A}
const unseen=()=>alerts().filter(a=>!seenSet().includes(a.key)).length;
function notifyBrowser(){if(!S.notif.browser||typeof Notification==='undefined'||Notification.permission!=='granted')return;let done;try{done=JSON.parse(localStorage.getItem('bt_nt')||'[]')}catch(e){done=[]}
 alerts().filter(a=>!done.includes(a.key)).slice(0,3).forEach(a=>{try{const r=navigator.serviceWorker&&navigator.serviceWorker.controller&&navigator.serviceWorker.ready;if(r)r.then(g=>g.showNotification('Budget Tracker',{body:a.txt,tag:a.key,icon:'icons/icon-192.png'}));else new Notification('Budget Tracker',{body:a.txt})}catch(e){}});localStorage.setItem('bt_nt',JSON.stringify([...new Set([...done,...alerts().map(a=>a.key)])]))}
function mgNotif(){const A=alerts(),N=S.notif,col=['var(--ok)','var(--warn)','var(--bad)'];
 try{localStorage.setItem('bt_seen',JSON.stringify([...new Set([...seenSet(),...A.map(a=>a.key)])]))}catch(e){}
 sheet(`<h2>Hinweise</h2>${A.length?A.map(a=>`<div class="al l${a.lvl}">${esc(a.txt)}</div>`).join(''):'<div class="mute">Aktuell gibt es keine Hinweise.</div>'}
 <h2 style="margin-top:14px">Einstellungen</h2><div class="mute sm">Budgetwarnung bei Verbrauch von</div><div class="chips">${[50,75,90,100].map(x=>`<button data-th="${x}" class="${N.thr.includes(x)?'on':''}">${x}%</button>`).join('')}</div>
 <div class="chips"><button data-tg="bills" class="${N.bills?'on':''}">Fällige Zahlungen</button><button data-tg="stmt" class="${N.stmt?'on':''}">Kreditkarten</button><button data-tg="deficit" class="${N.deficit?'on':''}">Prognosewarnung</button></div>
 <button class="btn sec" id="bn">${N.browser?'Browser-Mitteilungen: an':'Browser-Mitteilungen aktivieren'}</button>
 <div class="mute sm" style="margin-top:6px">Mitteilungen erscheinen, solange die App geöffnet ist. Echte Push-Nachrichten bei geschlossener App sind in dieser Umgebung nicht möglich.</div><button class="btn" id="cl" style="margin-top:10px">Schliessen</button>`);
 const m=document.getElementById('modal');m.querySelector('#cl').onclick=()=>{close();render()};
 m.querySelectorAll('[data-th]').forEach(b=>b.onclick=()=>{const x=+b.dataset.th;N.thr=N.thr.includes(x)?N.thr.filter(y=>y!==x):[...N.thr,x];save();mgNotif()});
 m.querySelectorAll('[data-tg]').forEach(b=>b.onclick=()=>{N[b.dataset.tg]=!N[b.dataset.tg];save();mgNotif()});
 m.querySelector('#bn').onclick=async()=>{try{if(typeof Notification==='undefined')throw 0;const r=await Notification.requestPermission();N.browser=r==='granted';save();toast(N.browser?'Mitteilungen aktiviert':'Mitteilungen nicht erlaubt')}catch(e){toast('Browser-Mitteilungen sind hier nicht verfügbar')}mgNotif()}}
function scnCalc(){const F=forecast(),fix=S.bills.reduce((s,b)=>s+b.amt,0),varM=Math.round(F.daily*30);
 const mk=c=>{const net=Math.round(S.income.amt*(1+c.inc/100)-(fix+varM)*(1+c.exp/100)-c.extra*100/12),at=n=>F.end+net*n;let first=null;for(let n=0;n<=60;n++)if(at(n)<0){first=n;break}return{net,at,first}};
 return{F,s:{cons:mk(S.scn.cons),exp:mk(S.scn.exp),opt:mk(S.scn.opt)}}}
function fcV(){const C=scnCalc(),K=['cons','exp','opt'],N={cons:'Konservativ',exp:'Erwartet',opt:'Optimistisch'},col={cons:'var(--bad)',exp:'var(--acc)',opt:'var(--ok)'},f0=c=>fmt(Math.round(c/100)*100*1).replace(/\.00$/,'');
 const ser=k=>Array.from({length:25},(_,n)=>C.s[k].at(n)),all=K.flatMap(ser),lo=Math.min(0,...all),hi=Math.max(0,...all),X=n=>10+n*(320/24),Y=v=>10+(hi-v)/((hi-lo)||1)*130;
 const mon=n=>{const[y,m]=PE.split('-').map(Number),d=new Date(y,m-1+n,1);return pad(d.getMonth()+1)+'.'+d.getFullYear()};
 const svg=`<svg viewBox="0 0 340 160" width="100%" role="img" aria-label="Szenarien"><line x1="10" x2="330" y1="${Y(0)}" y2="${Y(0)}" stroke="var(--line)" stroke-dasharray="4 3"/>${K.map(k=>`<polyline fill="none" stroke="${col[k]}" stroke-width="2.2" points="${ser(k).map((v,n)=>X(n)+','+Y(v)).join(' ')}"/>`).join('')}<text x="10" y="156" font-size="9" fill="var(--mute)">Periodenende</text><text x="330" y="156" font-size="9" fill="var(--mute)" text-anchor="end">+24 Monate</text></svg>`;
 const H=[[0,'Periodenende'],[3,'+3 Monate'],[6,'+6 Monate'],[12,'+12 Monate'],[24,'+24 Monate'],[60,'+5 Jahre']];
 const warn=K.filter(k=>C.s[k].first!==null).map(k=>`<div class="al l${k==='cons'?2:1}">${N[k]}: Das verfügbare Guthaben wird voraussichtlich ab ${mon(C.s[k].first)} negativ.</div>`).join('');
 return`<div class="row" style="border:0;padding:0"><button class="chipb" data-go="home">‹ Home</button><button class="chipb" data-scn="1">Annahmen ändern</button></div><h1>Prognose-Szenarien</h1>
 <div class="card" style="margin-bottom:12px">${svg}<div class="sm" style="display:flex;gap:12px;flex-wrap:wrap">${K.map(k=>`<span><i style="display:inline-block;width:10px;height:10px;border-radius:5px;background:${col[k]};margin-right:5px"></i>${N[k]}</span>`).join('')}</div></div>
 <div class="card" style="margin-bottom:12px"><h2>Verfügbar ohne Sparkonten</h2><div style="overflow-x:auto"><table style="width:100%;table-layout:fixed;border-collapse:collapse;font-size:clamp(10.5px,3vw,12px)"><colgroup><col style="width:28%"><col style="width:24%"><col style="width:24%"><col style="width:24%"></colgroup><tr class="mute"><td></td>${K.map(k=>`<td class="r">${N[k].slice(0,8)}.</td>`).join('')}</tr>${H.map(([n,l])=>`<tr style="border-top:1px solid var(--line)"><td style="padding:7px 0">${l}</td>${K.map(k=>`<td class="r" style="color:${C.s[k].at(n)<0?'var(--bad)':'inherit'}">${f0(C.s[k].at(n))}</td>`).join('')}</tr>`).join('')}<tr style="border-top:1px solid var(--line)"><td style="padding:7px 0"><b>Pro Monat</b></td>${K.map(k=>`<td class="r"><b>${f0(C.s[k].net)}</b></td>`).join('')}</tr></table></div></div>
 ${warn}<div class="card"><h2>Annahmen</h2><div class="sm mute">Ausgangswert: Prognose Periodenende ${fmt(C.F.end)}. Einnahmen ${fmt(S.income.amt)} pro Monat (Gehalt), Fixkosten ${fmt(S.bills.reduce((s,b)=>s+b.amt,0))}, variable Ausgaben ${fmt(Math.round(C.F.daily*30))} (Schnitt der letzten 6 Perioden ohne Ausreisser).</div>${K.map(k=>{const c=S.scn[k];return`<div class="row"><span>${N[k]}</span><span class="sm mute">Einnahmen ${c.inc>0?'+':''}${c.inc}%, Ausgaben ${c.exp>0?'+':''}${c.exp}%, einmalig ${c.extra} CHF/Jahr</span></div>`}).join('')}<div class="sm mute" style="margin-top:6px">Schätzungen, keine Garantie und keine Finanzberatung. Zinsen, Bonus und Steuern sind nicht modelliert.</div></div>`}
function editScn(){const N={cons:'Konservativ',exp:'Erwartet',opt:'Optimistisch'};
 sheet(`<h2>Annahmen der Szenarien</h2>${Object.keys(N).map(k=>`<div class="mute sm" style="margin-top:8px"><b>${N[k]}</b></div><div style="display:grid;grid-template-columns:1fr 1fr 1fr;gap:6px"><input class="f" id="i-${k}" inputmode="decimal" value="${S.scn[k].inc}" aria-label="Einnahmen Prozent"><input class="f" id="e-${k}" inputmode="decimal" value="${S.scn[k].exp}" aria-label="Ausgaben Prozent"><input class="f" id="x-${k}" inputmode="decimal" value="${S.scn[k].extra}" aria-label="Einmalige Kosten CHF pro Jahr"></div>`).join('')}<div class="mute sm">Reihenfolge: Einnahmen in %, Ausgaben in %, ungeplante Kosten in CHF pro Jahr.</div><button class="btn" id="ss" style="margin-top:10px">Speichern</button><button class="btn sec" id="sc">Abbrechen</button>`);
 const m=document.getElementById('modal'),v=id=>parseFloat((m.querySelector(id).value||'0').replace(',','.'))||0;m.querySelector('#sc').onclick=close;
 m.querySelector('#ss').onclick=()=>{Object.keys(N).forEach(k=>{S.scn[k]={inc:v('#i-'+k),exp:v('#e-'+k),extra:Math.max(0,v('#x-'+k))}});save();close();render();toast('Annahmen gespeichert')}}
function accts(){const grp=[['Zahlungskonten',a=>accountGroup(a)==='Zahlungskonto'],['Sparkonten',a=>accountGroup(a)==='Sparkonto'],['Anlagen & Vorsorge',a=>accountGroup(a)==='Weitere'&&['Invest','Vorsorge'].includes(a.type)],['Immobilien',a=>accountGroup(a)==='Weitere'&&a.type==='Immobilie'],['Kreditkarten & Schulden',a=>accountGroup(a)==='Weitere'&&liab(a)],['Weitere Konten',a=>accountGroup(a)==='Weitere']];
 const used=new Set(),tot=S.accounts.reduce((s,a)=>s+bal(a),0);
 return`<div class="row" style="border:0;padding:0"><h1>Alle Konten</h1><button class="chipb" data-mg="acc">Verwalten</button></div><div class="big">${fmt(tot)}</div><div class="mute sm" style="margin-bottom:12px">Nettovermögen über ${S.accounts.length} Konten</div><div class="grid">${grp.map(([n,f])=>{const L=ordered().filter(a=>!a.arch&&!(a.sys&&!bal(a))&&!used.has(a.id)&&f(a));L.forEach(a=>used.add(a.id));if(!L.length)return'';return`<div class="card"><div class="row" style="border:0;padding:0 0 4px"><h2 style="margin:0">${n}</h2><b>${fmt(L.reduce((s,a)=>s+bal(a),0))}</b></div>${L.map(a=>{const m=mtx(MONTH).filter(t=>t.acc===a.id),i=m.filter(t=>t.type==='inc').reduce((s,t)=>s+t.amt,0),e=m.filter(t=>t.type==='exp').reduce((s,t)=>s-t.amt,0);return`<div class="row" data-ad="${a.id}" style="cursor:pointer"><div class="l">${ico('',a.type)}<div><b>${a.name}</b><span class="mute sm">${a.type}${i||e?' · Monat +'+fmt(i)+' / −'+fmt(e):''}</span></div></div><b class="${liab(a)?'neg':''}">${fmt(bal(a))}</b></div>`}).join('')}</div>`}).join('')}</div>`}
async function instInit(){try{const d=await window.claude.use('desktop'),e=document.getElementById('inst');if(!d||!d.install||!e)return;const st=await d.install.state();
 if(st==='available'){e.innerHTML='<button class="btn sec" id="ins">Als Mac-App installieren</button>';document.getElementById('ins').onclick=()=>d.install.request()}
 else if(st==='installed'&&d.install.open){e.innerHTML='<button class="btn sec" id="ins">App öffnen</button>';document.getElementById('ins').onclick=()=>d.install.open()}}catch(e){}}
function more(){const F=forecast();return`<h3 class="sec">Verwalten</h3><div class="card" style="margin-bottom:12px"><button class="btn sec" style="margin:0" data-mg="acc">Konten verwalten</button><button class="btn sec" data-mg="cat">Kategorien verwalten</button><button class="btn sec" data-nt="1">Hinweise und Benachrichtigungen</button><button class="btn sec" data-go="fc">Prognose-Szenarien</button><button class="btn sec" data-pd="1">Buchungsperiode ab dem ${S.pd||19}.</button><button class="btn sec" data-lk="1">${localStorage.getItem('bt-pin')?'App-Sperre entfernen':'App-Sperre (PIN) einrichten'}</button><div id="inst"></div></div>
 <h3 class="sec">Wiederkehrende Zahlungen</h3><div class="card" style="margin-bottom:12px">${S.bills.map((b,i)=>`<div class="row"><div class="l">${ico(b.cat)}<div><b>${b.name}</b><span class="mute sm">monatlich um den ${b.day}.</span></div></div><span><b>${fmt(b.amt)}</b> <button class="chipb" data-rmb="${i}" aria-label="Entfernen">✕</button></span></div>`).join('')||'<div class="mute">Noch keine. Erkannte Zahlungen werden dir auf dem Home-Tab vorgeschlagen.</div>'}<div class="mute sm" style="margin-top:6px">Summe ${fmt(S.bills.reduce((s,b)=>s+b.amt,0))} pro Monat</div></div>
 <h3 class="sec">Prognose</h3><div class="card" style="margin-bottom:12px"><div class="sm mute">Erwarteter Überschuss pro Monat (Lohn minus Fixkosten und Ø variable Ausgaben): <b class="${F.mo<0?'neg':'pos'}">${fmt(F.mo)}</b></div>${[3,6,12,24,60].map(n=>`<div class="row"><span>In ${n} Monaten</span><b>${fmt(cash()+F.mo*n)}</b></div>`).join('')}<div class="sm mute">Erwartetes Szenario, lineare Hochrechnung der flüssigen Mittel ohne Zinsen. Schätzung, keine Anlageberatung.</div></div>
 <h3 class="sec">Berichte der letzten 12 Perioden</h3>${reports()}
 <h3 class="sec">Daten</h3><div class="card"><div class="sm mute" id="sync" style="margin-bottom:8px"></div><div class="sm mute" style="margin-bottom:8px">Offline: Buchungen werden zuerst auf diesem Gerät gespeichert und bei Verbindung synchronisiert. Als App-Symbol: in Safari Teilen, dann «Zum Home-Bildschirm».</div><button class="btn sec" id="exp" style="margin:0">JSON-Backup exportieren</button><button class="btn sec" id="expcsv">Buchungen als CSV exportieren</button><button class="btn sec" id="impmc">MoneyControl-CSV importieren</button><input type="file" id="mccsvf" accept=".csv,text/csv" hidden><button class="btn sec" id="imp">Backup wiederherstellen</button><input type="file" id="impf" accept=".json,application/json" hidden><button class="btn sec" id="theme">Darstellung wechseln</button><button class="btn sec" id="reset">Demo-Daten zurücksetzen</button></div>`}
const NAV=[['home','Home'],['tx','Buchungen'],['acc','Konten'],['bud','Budgets'],['goals','Ziele'],['more','Mehr']];
function ensure(){S.income=S.income||{amt:0,day:25};S.bills=S.bills||[];S.goals=S.goals||[];S.budgets=S.budgets||{};S.dismissed=S.dismissed||[];S.accounts=S.accounts||[];S.tx=S.tx||[];S.homeAccounts=Array.isArray(S.homeAccounts)?[...new Set(S.homeAccounts.filter(id=>S.accounts.some(a=>a.id===id&&!a.arch&&!a.sys)))]:[];S.deletedCats=Array.isArray(S.deletedCats)?S.deletedCats:[];for(const k in S.budgets)if(!(S.budgets[k]>0))delete S.budgets[k];S.notif=S.notif||{thr:[50,75,90,100],bills:true,stmt:true,deficit:true,browser:false};S.scn=S.scn||{cons:{inc:-10,exp:15,extra:2000},exp:{inc:0,exp:0,extra:0},opt:{inc:5,exp:-10,extra:0}};S.pd=S.pd||19;S.stmts=S.stmts||[];setPeriod();S.cats=S.cats||{};S.incCats=S.incCats||[];Object.keys(BASE_CATS).forEach(k=>{if(!S.deletedCats.includes(k))CATS[k]=BASE_CATS[k]});Object.assign(CATS,S.cats);S.deletedCats.forEach(k=>{if(BASE_CATS[k])delete CATS[k]});
 if(!S.main||!S.accounts.some(a=>a.id===S.main)){const m=S.accounts.find(a=>a.name==='Girokonto')||S.accounts.find(a=>a.type==='Konto');if(m)S.main=m.id}
 S.accounts.forEach(a=>{if(a.type==='Kreditkarte'&&a.stmt===undefined)a.stmt=a.name.toLowerCase().includes('amex')?{day:26}:{day:14,fri:true};if(a.cats===undefined){const c={};S.tx.forEach(t=>{if(t.acc===a.id&&t.type==='exp')c[t.cat]=(c[t.cat]||0)+1});const k=Object.keys(c).filter(x=>c[x]>=3);a.cats=k.length&&k.length<=6?k:[]}})}
const opNet=()=>S.accounts.filter(a=>!SAVE.includes(a.type)).reduce((s,a)=>s+bal(a),0);
function accFor(cat,type){const A=S.accounts.filter(a=>!a.arch&&!['Immobilie','Hypothek'].includes(a.type));if(type==='inc')return A.sort((x,y)=>(y.id===S.main)-(x.id===S.main));
 const has=a=>a.cats&&a.cats.length;return A.filter(a=>has(a)?a.cats.includes(cat):SPEND.includes(a.type)).sort((x,y)=>(y.id===S.main)-(x.id===S.main))}
function editAcc(src){const n=!src;let a=src?{...src,cats:[...(src.cats||[])]}:{id:'a'+uid(),name:'',type:'Konto',bal0:0,cats:[]};
 const types=[...new Set(['Konto','Bargeld','Kreditkarte','Sparen','Rücklage','Invest','Vorsorge','Immobilie','Hypothek','Weitere',...S.accounts.map(x=>x.type)])];let mainF=S.main===a.id,archF=!!a.arch,homeF=(S.homeAccounts||[]).includes(a.id);
 const draw=()=>{sheet(`<h2>${n?'Neues Konto':'Konto bearbeiten'}</h2><input class="f" id="an" placeholder="Name" value="${a.name}"><select class="f" id="at">${types.map(t=>`<option ${t===a.type?'selected':''}>${t}</option>`).join('')}<option value="__new">Neue Kontokategorie …</option></select>
 <label class="mute sm" for="ag" style="display:block">Kontogruppe</label><div class="mute sm" style="margin-bottom:6px">Für die Kontenübersicht. Automatisch: Konto, Bargeld und Kreditkarte als Zahlungskonto; Sparen und Rücklage als Sparkonto.</div><select class="f" id="ag"><option value="auto" ${ACCOUNT_GROUPS.includes(a.group)?'':'selected'}>Automatisch (${accountGroup(a)})</option>${ACCOUNT_GROUPS.map(g=>`<option value="${g}" ${a.group===g?'selected':''}>${g}</option>`).join('')}</select>
 <input class="f" id="ab" inputmode="decimal" placeholder="Anfangssaldo in CHF" value="${a.bal0/100}">
 ${a.type==='Kreditkarte'?`<div class="mute sm" style="margin-bottom:6px">Abrechnungstag der Karte</div><input class="f" id="sd" type="number" min="1" max="28" value="${(a.stmt||{day:14}).day}"><div class="chips"><button id="sf" class="${(a.stmt||{}).fri?'on':''}">Wochenende: Freitag davor</button></div>`:''}
 <div class="mute sm" style="margin-bottom:6px">Bei diesen Kategorien erscheint das Konto beim Erfassen einer Ausgabe. Leer: Standard nach Kontokategorie.</div>
 <div class="chips">${expc().map(c=>`<button data-c="${esc(c)}" class="${a.cats.includes(c)?'on':''}">${esc(c)}</button>`).join('')}</div>
 <div class="mute sm" style="margin-bottom:6px">Das Hauptkonto wird immer im Home-Header angezeigt. Weitere Konten kannst du hier einblenden.</div><div class="chips"><button id="ah" class="${homeF?'on':''}">Im Home-Header anzeigen</button></div>
 <div class="chips"><button id="am" class="${mainF?'on':''}">Hauptkonto</button><button id="aa" class="${archF?'on':''}">Archiviert</button></div>
 <button class="btn" id="as">Speichern</button>${!n&&!src.sys?'<button class="btn sec" id="da" style="color:var(--bad)">Konto löschen</button>':''}<button class="btn sec" id="ac">Abbrechen</button>`);
 const m=document.getElementById('modal'),sv=()=>{a.name=m.querySelector('#an').value;a.type=m.querySelector('#at').value;const ag=m.querySelector('#ag').value;if(ag==='auto')delete a.group;else a.group=ag;a.bal0=Math.round(parseFloat(m.querySelector('#ab').value.replace(',','.')||'0')*100)||0;const sdi=m.querySelector('#sd');if(sdi)a.stmt={day:Math.min(28,Math.max(1,+sdi.value||14)),fri:!!(a.stmt&&a.stmt.fri)}};
 m.querySelectorAll('[data-c]').forEach(b=>b.onclick=()=>{sv();const c=b.dataset.c;a.cats=a.cats.includes(c)?a.cats.filter(x=>x!==c):[...a.cats,c];draw()});
 m.querySelector('#at').onchange=e=>{const prev=a.type;if(e.target.value==='__new'){const v=(prompt('Name der neuen Kontokategorie')||'').trim().replace(/[<>&"]/g,'');sv();a.type=v||prev;if(v)types.push(v)}else sv();draw()};
 m.querySelector('#am').onclick=()=>{sv();mainF=!mainF;draw()};m.querySelector('#aa').onclick=()=>{sv();archF=!archF;draw()};m.querySelector('#ah').onclick=()=>{sv();homeF=!homeF;draw()};
 const sf=m.querySelector('#sf');if(sf)sf.onclick=()=>{sv();a.stmt={...a.stmt,fri:!a.stmt.fri};draw()};
 m.querySelector('#ac').onclick=close;
 const da=m.querySelector('#da');if(da)da.onclick=()=>deleteAccount(src.id);
 m.querySelector('#as').onclick=()=>{sv();a.name=a.name.trim().replace(/[<>&"]/g,'');if(!a.name){toast('Bitte einen Namen eingeben');return}
  if(S.accounts.some(x=>x.name===a.name&&x.id!==a.id)){toast('Dieses Konto gibt es schon');return}
  a.arch=archF;if(n)S.accounts.push(a);else Object.assign(src,a);if(mainF)S.main=a.id;else if(S.main===a.id)S.main=null;S.homeAccounts=(S.homeAccounts||[]).filter(id=>id!==a.id);if(homeF&&!archF)S.homeAccounts.push(a.id);
  ensure();save();close();render();toast(n?'Konto hinzugefügt':'Konto gespeichert')}};draw()}
function deleteAccount(id){const a=S.accounts.find(x=>x.id===id);if(!a||a.sys)return;
 if(S.tx.some(t=>t.acc===id||t.to===id)||(S.stmts||[]).some(x=>x.card===id)){toast('Konto hat Buchungen oder Abrechnungen. Bitte archiviere es statt es zu löschen.');return}
 if(bal(a)!==0){toast('Konto hat noch einen Saldo. Gleiche ihn zuerst aus oder archiviere das Konto.');return}
 if(!confirm(`Leeres Konto «${a.name}» endgültig löschen?`))return;
 S.accounts=S.accounts.filter(x=>x.id!==id);S.homeAccounts=(S.homeAccounts||[]).filter(x=>x!==id);S.order=(S.order||[]).filter(x=>x!==id);
 if(S.main===id){const next=S.accounts.find(x=>!x.arch&&x.type==='Konto')||S.accounts.find(x=>!x.arch&&!x.sys);S.main=next?next.id:null}
 save();close();render();toast('Konto gelöscht')}
function mgAcc(){sheet(`<div class="row" style="border:0;padding:0"><h2>Konten</h2></div><label class="mute sm" for="sortmode">Sortierung</label><div class="row sort-controls" style="border:0;padding:4px 0 10px"><select id="sortmode" aria-label="Konten sortieren"><option value="alpha" ${S.accountSort==='manual'?'':'selected'}>Alphabetisch</option><option value="manual" ${S.accountSort==='manual'?'selected':''}>Individuell</option></select><button class="chipb" id="sort" ${S.accountSort==='manual'?'':'disabled'}>Reihenfolge ändern</button></div>${ordered().map(a=>`<div class="row" data-ea="${a.id}"><div class="l">${ico('',a.type)}<div><b>${esc(a.name)}${a.id===S.main?' ★':''}</b><span class="mute sm">${esc(a.type)} · ${accountGroup(a)}${a.arch?' · archiviert':''}</span></div></div><b>${fmt(bal(a))}</b></div>`).join('')}<button class="btn" id="na" style="margin-top:10px">Neues Konto</button><button class="btn sec" id="cl">Schliessen</button>`);
 const m=document.getElementById('modal');m.querySelectorAll('[data-ea]').forEach(r=>r.onclick=()=>editAcc(S.accounts.find(a=>a.id===r.dataset.ea)));m.querySelector('#sortmode').onchange=e=>{if(e.target.value==='manual'&&S.accountSort!=='manual')S.order=ordered().map(a=>a.id);S.accountSort=e.target.value;save();mgAcc()};const sort=m.querySelector('#sort');if(sort)sort.onclick=()=>mgSort(mgAcc);m.querySelector('#na').onclick=()=>editAcc();m.querySelector('#cl').onclick=close}
function deleteCategory(c){if(S.tx.some(t=>t.cat===c)){toast('Kategorie wird noch in Buchungen verwendet und kann nicht gelöscht werden.');return}
 if(!confirm(`Kategorie «${c}» löschen? Budget und Kontoeinstellungen für diese Kategorie werden entfernt.`))return;
 if(BASE_CATS[c]&&!S.deletedCats.includes(c))S.deletedCats.push(c);
 delete S.cats[c];delete CATS[c];delete S.budgets[c];S.incCats=S.incCats.filter(x=>x!==c);if(txf===c)txf='Alle';
 S.accounts.forEach(a=>{a.cats=(a.cats||[]).filter(x=>x!==c)});S.bills.forEach(b=>{if(b.cat===c)b.cat=''});
 Object.keys(S.rules||{}).forEach(k=>{if(S.rules[k]===c)delete S.rules[k]});
 save();mgCat();toast('Kategorie gelöscht')}
function mgCat(){const inc=S.incCats||[];sheet(`<h2>Kategorien</h2>${Object.keys(CATS).sort(alpha).map(c=>`<div class="row"><div class="l">${ico(c)}<b>${esc(c)}</b><span class="mute sm">${['Gehalt',...inc].includes(c)?'Einnahme':c==='Rückerstattung'?'Rückerstattung':''}</span></div><button class="chipb" data-dc="${esc(c)}" aria-label="Kategorie ${esc(c)} löschen">✕</button></div>`).join('')}
 <input class="f" id="cn" placeholder="Neue Kategorie" style="margin-top:10px"><select id="ck"><option value="exp">Ausgabe</option><option value="inc">Einnahme</option></select><button class="btn" id="ca">Hinzufügen</button><button class="btn sec" id="cl">Schliessen</button>`);
 const m=document.getElementById('modal');m.querySelector('#cl').onclick=close;
 m.querySelector('#ca').onclick=()=>{const nm=m.querySelector('#cn').value.trim().replace(/[<>&"]/g,'');if(!nm){toast('Bitte einen Namen eingeben');return}if(CATS[nm]){toast('Diese Kategorie gibt es schon');return}
  S.deletedCats=S.deletedCats.filter(x=>x!==nm);S.cats[nm]=PAL[Object.keys(CATS).length%PAL.length];CATS[nm]=S.cats[nm];if(m.querySelector('#ck').value==='inc')S.incCats.push(nm);save();mgCat();toast('Kategorie hinzugefügt')};
 m.querySelectorAll('[data-dc]').forEach(b=>b.onclick=()=>deleteCategory(b.dataset.dc))}
const sha=async x=>[...new Uint8Array(await crypto.subtle.digest('SHA-256',new TextEncoder().encode(x)))].map(b=>b.toString(16).padStart(2,'0')).join('');
function lockUI(){const h=localStorage.getItem('bt-pin');if(!h||!window.crypto||!crypto.subtle||document.getElementById('lk'))return;const d=document.createElement('div');d.id='lk';d.style.cssText='position:fixed;inset:0;z-index:50;background:var(--bg);display:grid;place-items:center;padding:24px';
 d.innerHTML='<div style="width:100%;max-width:320px;text-align:center"><h2>Budget Tracker</h2><div class="mute sm" style="margin-bottom:12px">PIN eingeben</div><input class="f" id="lp" type="password" inputmode="numeric" autocomplete="off" style="text-align:center;letter-spacing:6px"><button class="btn" id="lo">Entsperren</button><div id="le" class="neg sm" style="margin-top:8px"></div></div>';document.body.appendChild(d);
 const go=async()=>{const[salt,hh]=h.split(':');if(await sha(salt+d.querySelector('#lp').value)===hh)d.remove();else{d.querySelector('#le').textContent='Falsche PIN';d.querySelector('#lp').value=''}};d.querySelector('#lo').onclick=go;d.querySelector('#lp').onkeydown=e=>{if(e.key==='Enter')go()};d.querySelector('#lp').focus()}
async function togglePin(){if(!(window.crypto&&crypto.subtle)){toast('Die PIN-Sperre braucht eine sichere Verbindung (https)');return}
 if(localStorage.getItem('bt-pin')){if(confirm('App-Sperre entfernen?')){localStorage.removeItem('bt-pin');render();toast('Sperre entfernt')}return}
 const p=prompt('Neue PIN (4 bis 8 Ziffern)');if(!p)return;if(!/^\d{4,8}$/.test(p)){toast('Bitte 4 bis 8 Ziffern eingeben');return}
 const salt=uid();localStorage.setItem('bt-pin',salt+':'+await sha(salt+p));render();toast('Sperre aktiv')}
let LKT=0;document.addEventListener('visibilitychange',()=>{if(document.hidden)LKT=Date.now();else if(LKT&&Date.now()-LKT>3e5)lockUI()});
function overflowDebug(){if(location.hash!=='#debug')return;const W=document.documentElement.clientWidth,o=[];document.querySelectorAll('#app *,nav,#fab').forEach(e=>{const r=e.getBoundingClientRect();if(r.right>W+1&&r.width>0)o.push((e.tagName+'.'+(e.className||'')).slice(0,30)+' '+Math.round(r.right))});toast('Breite '+W+': '+(o.slice(0,4).join(' | ')||'keine Überbreite'))}
function render(){ensure();try{notifyBrowser()}catch(e){}document.getElementById('nav').innerHTML=NAV.map(([k,l])=>`<button data-go="${k}" ${k===view?'aria-current="page"':''}><svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.8" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true">${IC[k]}</svg><span>${l}</span></button>`).join('');
 document.getElementById('app').innerHTML={home,tx:txs,acc:accts,ad:accD,fc:fcV,bud:buds,goals,more}[view]();stat();if(view==='more')instInit();setTimeout(overflowDebug,50);}
function sheet(h){const m=document.getElementById('modal');m.innerHTML=`<div class="sheet" id="sh"><div>${h}</div></div>`;m.querySelector('#sh').onclick=e=>{if(e.target.id==='sh')m.innerHTML=''}}
const close=()=>document.getElementById('modal').innerHTML='';
function quick(edit){
 let st=edit?{type:edit.type,v:String(Math.abs(edit.amt)/100),cat:edit.cat,acc:edit.acc,to:edit.to,desc:edit.desc,date:edit.date,rc:edit.rc}:{type:'exp',v:'',cat:CATS.Essen?'Essen':expc()[0]||'',acc:(view==='ad'&&ACC&&S.accounts.some(a=>a.id===ACC)?ACC:(S.main||S.accounts[0].id)),to:(S.accounts.find(a=>accountGroup(a)==='Sparkonto'&&!a.arch)||S.accounts[1]).id,desc:'',date:TODAY};
 const REC=edit?[]:recents('exp');
 const draw=()=>{const cats=st.type==='inc'?incs():expc(),own0=S.accounts.filter(a=>!a.arch&&!['Immobilie','Hypothek'].includes(a.type)),own=st.type==='tr'?own0:accFor(st.cat,st.type);
 if(edit&&!own.some(a=>a.id===edit.acc)){const x=S.accounts.find(a=>a.id===edit.acc);if(x)own.push(x)}if(st.type!=='tr'&&!own.some(a=>a.id===st.acc)&&own[0])st.acc=own[0].id;
 sheet(`<div class="seg">${[['exp','Ausgabe'],['inc','Einnahme'],['tr','Transfer']].map(([k,l])=>`<button data-t="${k}" class="${st.type===k?'on':''}">${l}</button>`).join('')}</div>
${!edit&&st.type==='exp'&&REC.length?`<div class="chips">${REC.map((r,i)=>`<button data-rc="${i}">${esc(r.desc)} · ${fmt(Math.abs(r.amt))}</button>`).join('')}</div>`:''}
 <div class="amount-entry"><input class="amount-input" id="amt" type="text" inputmode="decimal" maxlength="10" aria-label="Betrag in CHF" value="${esc(st.v||'0')}"><span class="currency mute">CHF</span></div>
 <div class="keys">${['1','2','3','4','5','6','7','8','9','.','0','⌫'].map(k=>`<button data-k="${k}" aria-label="${k}">${k}</button>`).join('')}</div>
 ${st.type!=='tr'?`<div class="chips">${cats.map(c=>`<button data-c="${c}" class="${st.cat===c?'on':''}">${c}</button>`).join('')}</div><input class="f" id="d" list="dl" autocomplete="off" placeholder="Beschreibung (optional)" value="${esc(st.desc)}"><datalist id="dl">${descList().map(x=>`<option value="${esc(x)}">`).join('')}</datalist>`:''}
 <select id="acc">${own.map(a=>`<option value="${a.id}" ${a.id===st.acc?'selected':''}>${st.type==='tr'?'Von: ':''}${a.name}</option>`).join('')}</select>
 ${st.type==='tr'?`<select id="to">${own.map(a=>`<option value="${a.id}" ${a.id===st.to?'selected':''}>Nach: ${a.name}</option>`).join('')}</select>`:''}
 ${ASSETS?`<div class="mute sm">Beleg</div>${st.rc?`<div class="row" style="border:0;padding:4px 0"><a href="${st.rc.startsWith('loc:')?'#':'/_blob/'+st.rc}" data-rv="${st.rc}" target="_blank" rel="noopener">Beleg ansehen</a><button class="chipb" id="rx">Entfernen</button></div>`:`<input class="f" id="rf" type="file" accept="image/*,application/pdf">`}`:''}
 <div class="mute sm">Datum</div><input class="f" id="dt" type="date" value="${st.date||TODAY}">
 <button class="btn" id="ok">${edit?'Änderungen speichern':'Speichern'}</button>${edit&&edit.type==='exp'?'<button class="btn sec" id="rec">Als monatlich wiederkehrend festlegen</button>':''}${edit?'<button class="btn sec" id="dup">Duplizieren (heute)</button>':''}${edit?'<button class="btn sec" id="del" style="color:var(--bad)">Buchung löschen</button>':''}`);
 const m=document.getElementById('modal'),q=x=>m.querySelector(x),snap=()=>{if(q('#d'))st.desc=q('#d').value;if(q('#acc'))st.acc=q('#acc').value;if(q('#to'))st.to=q('#to').value;if(q('#dt'))st.date=q('#dt').value||TODAY};
 const amount=q('#amt');amount.oninput=()=>{st.v=cleanAmountEntry(amount.value);if(amount.value!==st.v)amount.value=st.v};amount.onkeydown=e=>{if(e.key==='Enter'){e.preventDefault();q('#ok').click()}};
 const rf=q('#rf');if(rf)rf.onchange=async()=>{const f=rf.files[0];if(!f)return;snap();toast('Beleg wird hochgeladen …');try{const r=await ASSETS.upload(await shrink(f));st.rc=r.id;draw();toast('Beleg gespeichert')}catch(e){toast('Beleg konnte nicht hochgeladen werden')}};
 const rx=q('#rx');if(rx)rx.onclick=async()=>{snap();const id=st.rc;st.rc=null;try{await ASSETS.delete(id)}catch(e){}draw()};
 m.querySelectorAll('[data-rc]').forEach(b=>b.onclick=()=>{const r=REC[+b.dataset.rc];snap();st.cat=r.cat;st.desc=r.desc;st.v=String(Math.abs(r.amt)/100);if(S.accounts.some(a=>a.id===r.acc&&!a.arch))st.acc=r.acc;draw();toast('Vorlage übernommen')});
 const dI=q('#d');if(dI&&!edit)dI.onchange=()=>{snap();const r=(S.rules||{})[norm(st.desc)];if(r&&r!==st.cat&&CATS[r]){st.cat=r;draw();toast('Kategorie aus früherer Buchung übernommen')}};
 m.querySelectorAll('[data-t]').forEach(b=>b.onclick=()=>{snap();st.type=b.dataset.t;st.cat=st.type==='inc'?(CATS.Gehalt?'Gehalt':incs()[0]||''):(CATS.Essen?'Essen':expc()[0]||'');draw()});
 m.querySelectorAll('[data-c]').forEach(b=>b.onclick=()=>{snap();st.cat=b.dataset.c;draw()});
 m.querySelectorAll('[data-k]').forEach(b=>b.onclick=()=>{snap();const k=b.dataset.k;if(k==='⌫')st.v=st.v.slice(0,-1);else if(k==='.'){if(!st.v.includes('.'))st.v=(st.v||'0')+'.'}else if(!/\.\d\d$/.test(st.v)&&st.v.length<10)st.v=(st.v==='0'?'':st.v)+k;draw()});
 m.querySelector('#ok').onclick=()=>{const c=Math.round(parseFloat(st.v||'0')*100);if(!c){toast('Bitte einen Betrag eingeben');return}
  const acc=m.querySelector('#acc').value,to=(m.querySelector('#to')||{}).value,desc=(m.querySelector('#d')||{}).value||'';
  if(st.type==='tr'&&acc===to){toast('Wähle zwei verschiedene Konten');return}
  const t={id:edit?edit.id:uid(),date:(q('#dt').value||TODAY),amt:st.type==='exp'?-c:st.type==='inc'?c:-c,type:st.type,cat:st.type==='tr'?'':st.cat,desc:st.type==='tr'?'Transfer':(desc||st.cat),acc,to:st.type==='tr'?to:undefined,rc:st.rc||undefined};
  const nd=norm(t.desc);if(t.type!=='tr'&&t.desc&&t.desc!==t.cat){S.rules=S.rules||{};S.rules[nd]=t.cat}
  if(edit&&edit.cat!==t.cat&&t.type!=='tr'&&nd){const o=S.tx.filter(x=>x.id!==edit.id&&x.type===t.type&&norm(x.desc)===nd&&x.cat!==t.cat);if(o.length&&confirm(o.length+' weitere Buchungen «'+t.desc+'» ebenfalls nach «'+t.cat+'» verschieben?'))o.forEach(x=>x.cat=t.cat)}
  if(edit)S.tx=S.tx.map(x=>x.id===edit.id?t:x);else S.tx.push(t);save();close();render();toast(edit?'Gespeichert':'Buchung gespeichert')};
 {const dp=q('#dup');if(dp)dp.onclick=()=>{const c={...edit,id:uid(),date:TODAY};delete c.rc;S.tx.push(c);save();close();render();toast('Dupliziert, Datum heute')}}
 {const dd=q('#d');if(dd&&!edit)dd.onchange=()=>{const v=dd.value.trim();if(!v)return;const m0=[...S.tx].reverse().find(t=>t.type===st.type&&norm(t.desc)===norm(v));snap();if(m0&&st.type!=='tr'){st.cat=m0.cat;if(accFor(m0.cat,st.type).some(a=>a.id===m0.acc))st.acc=m0.acc;if(!st.v&&m0.amt)st.v=String(Math.abs(m0.amt)/100);draw();toast('Vorschlag übernommen: '+m0.cat)}}}
 const rc=m.querySelector('#rec');if(rc)rc.onclick=()=>{if(S.bills.some(b=>norm(b.name)===norm(edit.desc))){toast('Bereits wiederkehrend');return}S.bills.push({name:edit.desc,amt:-edit.amt,day:+edit.date.slice(8),cat:edit.cat});save();close();render();toast('Als wiederkehrend gespeichert')};
 const dl=m.querySelector('#del');if(dl)dl.onclick=()=>{{const gone=S.tx.find(x=>x.id===edit.id);S.tx=S.tx.filter(x=>x.id!==edit.id);save();close();render();toast('Buchung gelöscht',()=>{S.tx.push(gone);save();render()})}};};
 draw();}
document.addEventListener('click',e=>{const t=e.target.closest('[data-go],[data-f],[data-tx],[data-bud],[data-gc],[data-rec],[data-ign],[data-rmb],[data-mg],[data-sp],[data-co],[data-sort],[data-pd],[data-more],[data-ad],[data-ed],[data-ml],[data-us],[data-ng],[data-eg],[data-nb],[data-nt],[data-scn],[data-rc],[data-lk]');if(!t)return;
 if(t.dataset.nt){mgNotif();return}
 if(t.dataset.scn){editScn();return}
 if(t.dataset.us){const x=S.stmts.find(y=>y.id===t.dataset.us);if(x&&confirm('Abrechnung rückgängig machen? Der Betrag geht zurück auf die Karte.')){S.tx=S.tx.filter(y=>!(y.type==='tr'&&y.to===x.card&&y.date===x.cut&&y.amt===-x.amt&&(y.desc||'').startsWith('Kreditkartenabrechnung')));S.stmts=S.stmts.filter(y=>y.id!==x.id);save();render();toast('Rückgängig gemacht')}return}
 if(t.dataset.rc){reconcile(t.dataset.rc);return}
 if(t.dataset.lk!==undefined){togglePin();return}
 if(t.dataset.ng){editGoal();return}
 if(t.dataset.eg){editGoal(S.goals.find(g=>g.id===t.dataset.eg));return}
 if(t.dataset.nb){newBud();return}
 if(t.dataset.ad){ACC=t.dataset.ad;ATXN=60;view='ad';render();scrollTo(0,0)}
 else if(t.dataset.ed)editAcc(S.accounts.find(a=>a.id===t.dataset.ed));
 else if(t.dataset.ml){ATXN+=100;render()}
 else if(t.dataset.more){TXN+=150;render()}
 else if(t.dataset.sort)mgSort();
 else if(t.dataset.co)checkout(t.dataset.co);
 else if(t.dataset.sp){const x=S.stmts.find(y=>y.id===t.dataset.sp),m=S.accounts.find(a=>a.id===S.main);if(x&&m&&confirm('Rechnung über '+fmt(x.amt)+' vom Konto '+m.name+' bezahlen?')){S.tx.push({id:uid(),date:TODAY,amt:-x.amt,type:'tr',cat:'',desc:'Zahlung Kreditkartenrechnung',acc:m.id,to:stAcc().id});x.paid=true;save();render();toast('Bezahlt')}}
 else if(t.dataset.pd!==undefined){const v=+prompt('Buchungsperiode beginnt am Tag (1 bis 28)',S.pd||19);if(v>=1&&v<=28){S.pd=v;save();render();toast('Periode aktualisiert')}}
 else if(t.dataset.mg){t.dataset.mg==='acc'?mgAcc():mgCat()}
 else if(t.dataset.rec){const x=detect().find(y=>y.key===t.dataset.rec);if(x){S.bills.push({name:x.name,amt:x.amt,day:x.day,cat:x.cat});save();render();toast('Als wiederkehrend gespeichert')}}
 else if(t.dataset.ign){(S.dismissed=S.dismissed||[]).push(t.dataset.ign);save();render();toast('Vorschlag ignoriert')}
 else if(t.dataset.rmb!==undefined){if(confirm('Wiederkehrende Zahlung entfernen? Bisherige Buchungen bleiben erhalten.')){S.bills.splice(+t.dataset.rmb,1);save();render();toast('Entfernt')}}
 else if(t.dataset.go){view=t.dataset.go;render();scrollTo(0,0)}
 else if(t.dataset.f){txf=t.dataset.f;render()}
 else if(t.dataset.tx){const x=S.tx.find(y=>y.id===t.dataset.tx);if(x.type==='adj'||x.type==='ref'){if(confirm((x.type==='adj'?'Korrekturbuchung':'Rückerstattung')+' löschen? Bearbeiten ist hier nicht möglich.')){S.tx=S.tx.filter(y=>y.id!==x.id);save();render();toast('Gelöscht')}}else quick(x)}
 else if(t.dataset.bud){const k=t.dataset.bud,v=prompt('Neues Limit für '+k+' in CHF (0 = Budget entfernen)',S.budgets[k]/100);if(v!==null&&v!==''&&+v>=0){if(+v===0)delete S.budgets[k];else S.budgets[k]=Math.round(+v*100);save();render();toast('Budget aktualisiert')}}
 else if(t.dataset.gc){const g=S.goals.find(x=>x.id===t.dataset.gc),v=prompt('Einzahlung in CHF für '+g.name,'500');if(v!==null&&+v>0){g.cur+=Math.round(+v*100);save();render();toast('Einzahlung gespeichert')}}});
document.addEventListener('input',e=>{if(e.target.id==='q'){txq=e.target.value;const p=e.target.selectionStart;render();const q=document.getElementById('q');q.focus();q.setSelectionRange(p,p)}});
document.addEventListener('click',e=>{const id=e.target.id;
 if(id==='exp'){(async()=>{const data=JSON.stringify(S,null,1);try{const d=window.claude&&await window.claude.use('downloads');if(d){await d.save({filename:'budget-backup.json',data});toast('Backup gespeichert');return}}catch(e){}try{const a=document.createElement('a');a.href=URL.createObjectURL(new Blob([data],{type:'application/json'}));a.download='budget-backup.json';a.click();toast('Backup gespeichert')}catch(e){toast('Download nicht möglich')}})()}
 if(id==='expcsv')csvExport();
 if(id==='impmc')document.getElementById('mccsvf').click();
 if(id==='imp')document.getElementById('impf').click();
 if(id==='theme'){const r=document.documentElement,d=r.dataset.theme==='dark'||(!r.dataset.theme&&matchMedia('(prefers-color-scheme:dark)').matches);r.dataset.theme=d?'light':'dark'}
 if(id==='reset'&&confirm('ACHTUNG: Alle deine echten Daten werden durch Demo-Daten ersetzt. Hast du ein Backup exportiert?')){S=demo();save();render();toast('Demo-Daten zurückgesetzt')}});
document.addEventListener('change',e=>{
 if(e.target.id==='mccsvf'){const f=e.target.files[0];e.target.value='';if(!f)return;f.text().then(x=>{try{showMoneyControlImportPreview(parseMoneyControlCsv(x))}catch(err){showMoneyControlImportError(err)}}).catch(()=>showMoneyControlImportError(new Error('Datei konnte nicht gelesen werden.')));return}
 if(e.target.id!=='impf')return;const f=e.target.files[0];if(!f)return;f.text().then(x=>{const o=JSON.parse(x);if(!o.accounts||!o.tx)throw 0;if(confirm('Aktuelle Daten durch das Backup ersetzen?')){S=o;save();render();toast('Backup wiederhergestellt')}}).catch(()=>toast('Datei konnte nicht gelesen werden'))
});
document.getElementById('fab').onclick=()=>quick();
(async()=>{try{ASSETS=await window.claude.use('assets')}catch(e){}if(!ASSETS&&typeof indexedDB!=='undefined')ASSETS=LOCALA;render()})();
const onl=()=>{document.getElementById('offl').hidden=navigator.onLine!==false;if(navigator.onLine!==false&&COL&&sync==='fehler')push()};
if(window.addEventListener){window.addEventListener('online',onl);window.addEventListener('offline',onl);setInterval(()=>{if(COL&&sync==='fehler'&&navigator.onLine!==false)push()},60000)}
onl();
lockUI();render();

if ('serviceWorker' in navigator && location.protocol !== 'file:') addEventListener('load', () => navigator.serviceWorker.register('sw.js').catch(() => {}));
if (__TEST__) {
 const api = {
  get S(){return S}, set S(value){S=value}, get CATS(){return CATS}, get BASE_CATS(){return BASE_CATS},
  get view(){return view}, set view(value){view=value}, get txf(){return txf}, set txf(value){txf=value},
  get ACC(){return ACC}, set ACC(value){ACC=value}, get MONTH(){return MONTH}, set MONTH(value){MONTH=value},
  get TODAY(){return TODAY}, get PS(){return PS}, get PE(){return PE}, get BC(){return BC}, set BC(value){BC=value}, get BK(){return BK}, set BK(value){BK=value},
  ensure, render, inc, exp, pRange, setPeriod, sd, occ, bal, stAcc, scnCalc, alerts, addDays, fmt, pad, iso, ym,
  accountGroup, ordered, moveAccountOrder, ico, mgAcc, mgSort, editAcc, home, quick, cleanAmountEntry,
  mgCat, deleteCategory, recAdj, deleteAccount, parseMoneyControlCsv, moneyControlImportPlan, emptyMoneyControlState, applyMoneyControlImport,
  descList, mtx, forecast, moneyControlDate, moneyControlCents, parseDelimitedCsv
 };
 Object.defineProperties(globalThis, Object.getOwnPropertyDescriptors(api));
}
