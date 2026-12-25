import {catalog,sources} from './fiscal-catalog';
import type {Preparation, Exam} from './exam-preparation';
import {validStudyDay} from './resume';

export const names=[...catalog.map(x=>x.name),'Discursiva RFB','Estatística','Macroeconomia','Finanças Públicas','Raciocínio lógico','Discursiva ANPD','Simulado ANPD'];
names[5]='Microeconomia'; names[25]='Discursiva · Tributário / Aduaneira';
export const points=[10,6,6,8,8,6,6,10,24,20,24,20,24,24,24];
export const subject=(id:number)=>({26:2,27:5,28:5,29:2} as Record<number,number>)[id]??id;
export const shared=[[0,15],[4,18],[5,23],[7,22],[2,20],[7,21],[4,19],[5,17]];
export function initial(i:number,j:number){
 if(i===8&&j<5||i===5&&j===2||i===19&&j===1||i===23&&j===1)return 'A';
 if(i===20&&j>=3)return 'C';
 if(i===18&&j===10||i===15&&j===6)return '?';
 return catalog[i].status;
}
export interface Entry {
 step:number; day:string; id:number; minutes:number; from:number; to:number; pdf:string;
 cards:number; created:number; right:number; wrong:number; note:string; review:boolean; ceb:boolean;
}
export interface Cycle {
 step:number; closed:string; log:Entry[]; marks:Record<string,string>;
}
export function validCycle(c:Cycle){
 return !!c&&Number.isSafeInteger(c.step)&&c.step>=0&&(c.closed===''||validStudyDay(c.closed))&&
 Array.isArray(c.log)&&c.log.every(r=>r&&Number.isSafeInteger(r.step)&&r.step>=0&&validStudyDay(r.day)&&Number.isInteger(r.id)&&!!names[r.id]&&
 [r.minutes,r.from,r.to,r.cards,r.created,r.right,r.wrong].every(n=>Number.isSafeInteger(n)&&n>=0&&n<=99999)&&r.minutes<=90&&
 typeof r.ceb==='boolean'&&typeof r.review==='boolean'&&[r.pdf,r.note].every(x=>typeof x==='string'&&x.length<=500))&&
 !!c.marks&&typeof c.marks==='object'&&!Array.isArray(c.marks)&&Object.entries(c.marks).every(([k,v])=>/^\d+(_\d+)*(\.\d+)*$/.test(k)&&typeof v==='string'&&/^[ABCDE?Y-]$/.test(v));
}
export function install(p:Preparation,day:string):Preparation{
 if(p.fiscal)return p;
 const exams:Exam[]=[0,1].map(a=>({
 id:a?'anpd27':'rfb27',name:a?'ANPD · Cargo 1 · Dados e Regulação':'RFB · Auditor-Fiscal',board:a?'Cebraspe':'FGV',
 date:a?'2027-04-18':'2027-03-21',priority:a?2:5,active:true,penalty:a?1:0,
 notes:a?'P1 50 e P2 70. Mínimos líquidos 10, 21 e 36 no conjunto. Distribuição interna uniforme apenas para planejamento. Redação e caso até 20 linhas cada.':'Não zerar disciplinas. Discursivas de Tributário e Aduaneira, 20 a 30 linhas cada.',
 blocks:['Básicos','Específicos'].map((name,j)=>({id:'b'+j,name,minimumPercent:a?20+j*10:50})),
 subjects:catalog.flatMap((s,i)=>Number(i>=15)!==a?[]:[{
 id:'f'+i,name:s.name,questions:a?(i<20?10:14):points[i]/(i<8?1:2),weight:a||i<8?1:2,
 minimumQuestions:a?null:1,minimumPercent:a?null:100/(points[i]/(i<8?1:2)),block:'b'+Number(i>=(a?20:8)),
 topics:s.topics.map((t,j)=>({id:'f'+i+'_'+j,name:(j+1)+'. '+t.label,lessonIds:[],incidence:null,
 source:sources[a]+'#page='+s.page,priority:'essential' as const,estimatedMinutes:null}))
 }])
 }));
 const availability={...p.availability};
 for(let dt=new Date(day+'T12:00:00Z');dt.toISOString().slice(0,10)<='2027-04-18';dt.setUTCDate(dt.getUTCDate()+1)){
 const d=dt.toISOString().slice(0,10); availability[d]??=['2027-03-21','2027-04-18'].includes(d)?0:capacity(d);
 }
 return {...p,availability,exams:[...p.exams,...exams.filter(e=>!p.exams.some(x=>x.id===e.id))],
 fiscal:{step:initialStep(day),closed:'',marks:{},log:[]}};
}
export function initialStep(day:string){
 const weekday=(new Date(day+'T12:00:00Z').getUTCDay()+6)%7;
 return day==='2027-03-21'?0:weekday;
}
export function advance(c:Cycle,day:string){
 // Skip the exam Sunday. Start the four-week ANPD rotation on a Monday.
 return {...c,closed:day,step:day==='2027-03-20'?(Math.floor(c.step/14)+1)*14:c.step+1};
}
export const capacity=(day:string)=>[0,6].includes(new Date(day+'T12:00:00Z').getUTCDay())?300:180;
const pairs=[
 [[12,90],[7,60],[1,30]],[[14,90],[5,60],[0,30]],[[8,90],[10,60],[26,30]],
 [[13,90],[7,60],[1,30]],[[14,60],[27,60],[9,60]],[[12,60],[10,60],[29,30],[0,30]]
];
const extra=[[[24,60],[11,60]],[[21,60],[8,60]]];
const sunday=[[[25,90],[4,45],[3,45]],[[25,90],[6,45],[28,45]]];
const after=[
 [[19,90],[21,60],[15,30]],[[24,90],[22,60],[18,30]],[[20,90],[23,60],[16,30]],
 [[17,90],[19,60],[21,30]],[[22,90],[20,60],[15,30]],[[21,90],[24,60],[19,30]]
];
export function schedule(step:number,day:string){
 if(day==='2027-03-21'||day>='2027-04-18')return [];
 const post=day>'2027-03-21',final=day>='2027-03-01',w=Math.floor(step/7)%2,d=step%7;
 const base=d===6?(post?[[31,90],[16,45],[18,45]]:sunday[w]):(post?after:pairs)[w*3+Math.floor(d/2)];
 const bonus=post?[[30,60],[17,60]]:extra[w].map(([id,m])=>[final&&id>=15?(w?13:12):id,m]);
 return [...base,...(d>=5?bonus:[])].map(([id,minutes])=>({id,minutes,review:d===6?bonus.some(x=>x[0]===id):d%2===1&&base.some(x=>x[0]===id)}));
}
export function minutes(log:Entry[],day:string,id?:number){
 return log.reduce((s,r)=>s+(r.day===day&&(id===undefined||r.id===id)?r.minutes:0),0);
}
export function limit(c:Cycle,day:string,id:number){
 return Math.max(0,Math.min(90-minutes(c.log,day,id),capacity(day)-minutes(c.log,day)));
}


