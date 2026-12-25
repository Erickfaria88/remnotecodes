import {test} from 'node:test';
import {strict as assert} from 'node:assert';
import {emptyPreparation,parsePreparation} from '../src/exam-preparation';
import {install,limit,schedule,capacity,initial,type Entry} from '../src/fiscal';
import {createRepository} from '../src/remnote/storage';
import {catalog} from '../src/fiscal-catalog';
const day='2026-12-28';
const p=install(emptyPreparation(),day);
const row:Entry={day,step:0,id:12,minutes:60,from:3,to:10,pdf:'Aula 03',note:'IR',cards:4,created:1,review:false,ceb:false,right:5,wrong:2};
test('edital preservado, dois concursos sem duplicação e pontos',()=>{
 assert.deepEqual(parsePreparation(p),p);
 assert.equal(install(p,day),p);
 assert.deepEqual(p.exams.map(e=>e.subjects.reduce((n,s)=>n+s.questions*s.weight,0)),[220,120]);
 assert.deepEqual(p.exams.map(e=>e.subjects.length),[15,10]);
 assert.equal(initial(19,1),'A');assert.equal(initial(5,2),'A');
 assert.equal(initial(8,6),'C');
 assert.ok(catalog.every(s=>s.topics.length));
});
test('50 horas, pares, troca de fase e dias de prova',()=>{
 for(const start of ['2026-12-28','2027-03-01','2027-03-22']){
 let total=0,exclusive=0;
 for(let i=0;i<14;i++){
 const date=new Date(Date.parse(start)+i*86400000).toISOString().slice(0,10);
 const rows=schedule(i,date),sum=rows.reduce((n,s)=>n+s.minutes,0);
 assert.equal(sum,capacity(date));total+=sum;
 assert.equal(new Set(rows.map(x=>x.id)).size,rows.length);
 for(const x of rows){
 if(x.id===21||x.id===24)exclusive+=x.minutes;
 if(x.review)assert.ok(schedule(i-1,date).some(y=>y.id===x.id));
 assert.ok(x.minutes<=90);
 }
 }
 assert.equal(total,3000);
 if(start===day)assert.equal(exclusive,240);
 if(start==='2027-03-01')assert.equal(exclusive,0);
 }
 for(const d of ['2027-03-21','2027-04-18'])assert.deepEqual(schedule(0,d),[]);
});
test('limites acumulados e validação',()=>{
 const c={...p.fiscal!,log:[row]};
 assert.equal(limit(c,day,12),30);
 assert.equal(limit({...c,log:[row,{...row,id:1,minutes:90}]},day,7),30);
 assert.throws(()=>parsePreparation({...p,fiscal:{...c,log:[{...row,minutes:91}]}}));
});
test('backup sincronizado conserva ciclo e disponibilidade',async()=>{
 let value:unknown;
 const repo=createRepository({getSynced:async<T>()=>value as T,setSynced:async(_,v)=>{value=v}},'base');
 const prep=install({...emptyPreparation(),availability:{[day]:120}},day);
 prep.fiscal!.log.push(row);prep.fiscal!.marks['0_0_1.2']='Y';
 await repo.savePreparation(prep);
 assert.deepEqual((await repo.load()).preparation,prep);assert.equal(prep.availability[day],120);
});
import {advance} from '../src/fiscal';
test('95 horas entre provas e reinício na segunda-feira',()=>{
 const next=advance({...p.fiscal!,step:89},'2027-03-20');
 assert.equal(next.step%14,0);
 assert.equal(Object.entries(p.availability).filter(([day])=>day>'2027-03-21').reduce((n,[,m])=>n+m,0),95*60);
});
