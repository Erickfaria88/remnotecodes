import {useState,useEffect} from 'react';
import {studyDay} from '../resume';
import {daysUntil,type Preparation} from '../exam-preparation';
import {catalog,sources} from '../fiscal-catalog';
import {names,points,shared,initial,install,capacity,limit,minutes,schedule,advance,type Entry,type Cycle} from '../fiscal';
import './fiscal.css';

const fmt=(n:number)=>Math.floor(n/60)+'h'+String(n%60).padStart(2,'0');
const label=(s:number)=>(s%14<7?'A':'B')+' · dia '+(s%7+1);
const stats=(rows:Entry[])=>{
 const right=rows.reduce((n,r)=>n+r.right,0),wrong=rows.reduce((n,r)=>n+r.wrong,0);
 return {right,wrong,n:right+wrong,rate:right+wrong?Math.round(100*right/(right+wrong)):null};
};
function Session({id,m,review,c,today,submit}:{id:number;m:number;review:boolean;c:Cycle;today:string;submit:(e:Entry)=>Promise<void>}){
 const prev=c.log.filter(x=>x.id===id).at(-1);
  const max=limit(c,today,id);
 const base=({26:2,27:5,28:5,29:2} as Record<number,number>)[id]??id;
 const j=id===26||id===27?1:id===28?2:id===8?5:0;
 const level=c.marks[base+'_'+j]??(catalog[base]?initial(base,j):'?');
 const focus:Record<string,string>={A:'Manutenção · questões e legislação atualizada',B:'Criar revisão a partir dos erros do TEC',C:'Diagnóstico, leitura seletiva e prática',D:'Concluir teoria e resolver questões',E:'Estudar a teoria desde o início','?':'Diagnosticar antes de avançar'};
 const [error,setError]=useState('');
 return <details><summary>{names[id]} · {m} min {review?' · Revisar 24h':''}</summary>
 <p>{id===25?'Treine Tributário e Aduaneira, de 20 a 30 linhas por resposta.':id===30?'Redação e situação-problema, até 20 linhas cada.':id===31?'Treine certo e errado e corrija as respostas.':focus[level]}</p>
 <p>{prev?'Retomar '+prev.pdf+' · pág. '+prev.to+' · '+prev.note:'Primeira passagem'} </p>
 <p>{review?'Recupere de memória, confira os erros e continue o PDF.':'Comece pelos graduados difíceis e pelas questões diagnósticas.'}</p>
 <form onSubmit={async e=>{
 e.preventDefault(); const form=e.currentTarget, f=new FormData(form);
 const n=(k:string)=>Number(f.get(k)), str=(k:string)=>String(f.get(k)||'').trim();
 if(n('to')&&n('from')>n('to'))return setError('Confira a página final.');
 if(studyDay()!==today)return setError('O dia mudou. Reabra o ciclo.');
 try{await submit({id,day:today,step:c.step,minutes:n('minutes'),from:n('from'),to:n('to'),pdf:str('pdf'),note:str('note'),review:f.has('review'),ceb:f.has('ceb'),right:n('right'),wrong:n('wrong'),cards:n('cards'),created:n('created')});form.reset();setError('');}
 catch{setError('Falha ao gravar. Confira o registro antes de tentar novamente.');}
 }}>
 <label>Estratégia · PDF / aula<input name="pdf" maxLength={500} defaultValue={prev?.pdf}/></label>
 <div className="fc-grid">{[['minutes','Minutos'],['from','Pág. inicial'],['to','Pág. final'],['right','TEC · acertos'],['wrong','TEC · erros'],['cards','Revisados'],['created','Criados']].map(([k,title])=><label key={k}>{title}<input type="number" name={k} required={k==='minutes'} min={k==='minutes'?1:0} max={k==='minutes'?max:99999} defaultValue={k==='minutes'?Math.min(m,max):k==='from'?prev?.to:undefined}/></label>)}</div>
 <label><input type="checkbox" name="ceb" defaultChecked={today>'2027-03-21'||id===21||id===24}/> Cebraspe · descontar erros</label>
 <label><input type="checkbox" name="review"/> Revisão de 24h feita</label>
 <label>Retomada e questões selecionadas<input name="note" maxLength={500} placeholder="Assunto, questão TEC ou link"/></label>
 {error&&<p role="alert">{error}</p>}<button disabled={!max}>Registrar sessão</button>
 </form></details>
}

export function FiscalPanel({prep,busy,save}:{prep:Preparation;busy:boolean;save:(p:Preparation)=>Promise<void>}){
 const [today,setToday]=useState(()=>studyDay());
 useEffect(()=>{const t=setInterval(()=>setToday(studyDay()),30000);return()=>clearInterval(t)},[]);
 const [tab,setTab]=useState('Hoje'),[idx,setIdx]=useState(0),[q,setQ]=useState(''),[ask,setAsk]=useState('');
 const c=prep.fiscal;
 if(!c)return <section className="rt-card"><h2>Receita Federal + ANPD</h2>
 <p>50 horas em duas semanas · 3h nos dias úteis e 5h no fim de semana. Prioridade para Auditor-Fiscal.</p>
 <p>Adiciona os dois editais e preenche as datas sem disponibilidade definida. Mantém aulas, outros concursos e cartões. Começa no dia correspondente da semana A.</p>
 <button disabled={busy} onClick={()=>void save(install(prep,today)).catch(()=>{})}>Ativar ciclo de 50h</button></section>;
 const write=(patch:Partial<Cycle>)=>save({...prep,fiscal:{...c,...patch}});
 const rows=schedule(c.step,today),done=minutes(c.log,today),cap=capacity(today);
 const current=c.log.filter(r=>r.step===c.step),week=c.log.filter(r=>r.day>=studyDay(-((new Date(today+'T12:00:00Z').getUTCDay()+6)%7)));
 const reviewIds=[...new Set(c.log.filter(r=>r.day===studyDay(-1)&&!r.review).map(r=>r.id))].filter(id=>!c.log.some(r=>r.id===id&&r.day===today&&r.review));
 const left=(id:number,m:number)=>Math.max(0,m-current.filter(r=>r.id===id).reduce((s,r)=>s+r.minutes,0));
 const pending=rows.some(x=>left(x.id,x.minutes)>0) && done<cap;
 const mark=(key:string,v:string)=>void write({marks:{...c.marks,[key]:v}}).catch(()=>{});
 const status=(i:number,j:number)=>c.marks[i+'_'+j]??initial(i,j);
 const coverage=(i:number)=>catalog[i].topics.filter((_,j)=>status(i,j)==='A').length/catalog[i].topics.length;
 const anpd=today>'2027-03-21';
 const topic=catalog[idx];
  const entry=(e:Entry)=>write({log:[...c.log,e]});
 const cut=anpd?'2027-04-18':'2027-03-21';
 const remaining=Object.entries(prep.availability).reduce((s,[date,m])=>s+(date>=today&&date<cut?Math.max(0,m-minutes(c.log,date)):0),0);
 const closed=c.closed===today;
 const total=(log:Entry[])=>log.reduce((n,r)=>n+r.minutes,0);
 const rfb=points.reduce((n,p,i)=>n+p*coverage(i),0)/220;
 const agency=catalog.slice(15).reduce((n,_,j)=>n+coverage(j+15)*(j<5?10:14),0)/120;
 return <section className="rt-card fc"><h2>{anpd?'ANPD · Dados e Regulação':'RFB + ANPD'}</h2>
 <p>{today>='2027-04-18'?'Ciclo encerrado':today==='2027-03-21'?'Prova da Receita':anpd?'Imersão ANPD':today>='2027-03-01'?'Reta final da Receita':'Ciclo integrado'} · {label(c.step)}</p>
 <div className="fc-grid">{[['Hoje',fmt(done)+' / '+fmt(cap)],['Semana',fmt(total(week))+' / 25h'],['RFB',daysUntil('2027-03-21',today)+' dias'],['ANPD',daysUntil('2027-04-18',today)+' dias']].map(([k,v])=><div key={k}><small>{k}</small><strong>{v}</strong></div>)}</div>
 <small>Disponibilidade até a prova · {fmt(remaining)}</small><progress max={cap} value={done}/>
 <fieldset disabled={busy}><div className="rt-actions">{['Hoje','Ciclo','Editais','Evolução'].map(t=><button key={t} aria-pressed={tab===t} onClick={()=>{setTab(t);setAsk('')}}>{t}</button>)}</div>
 {tab==='Hoje'&&<>
 <p>Registros manuais do ciclo. O cronômetro geral não soma tempo aqui. Priorize os graduados difíceis em Revisões, depois os erros do TEC. Reserve até {cap===300?45:30} min para cartões.</p>
 {closed?<p>Dia encerrado. Próximo bloco amanhã.</p>:rows.length>0&&<>
 {reviewIds.length>0&&<p>Revisão de ontem · {reviewIds.map(i=>names[i]).join(', ')}</p>}
 {[...rows,...reviewIds.filter(id=>!rows.some(x=>x.id===id)).map(id=>({id,minutes:10,review:true}))].map(x=>{
 const m=left(x.id,x.minutes);
 return m?<Session key={[today,c.step,x.id,m,done].join('-')} id={x.id} m={m} c={c} today={today} review={x.review||reviewIds.includes(x.id)} submit={entry}/>:<p key={x.id}>✓ {names[x.id]}</p>
 })}
 {current.length>0&&<details><summary>Registros deste bloco</summary>{current.map((r,i)=><p key={i}>{names[r.id]} · {r.minutes} min · {r.pdf} {r.to||''} · {r.note}</p>)}</details>}
 <p>Saldo de hoje · {fmt(cap-done)}. Os minutos de revisão entram no limite diário.</p>
 <button onClick={()=>{if(pending&&ask!=='close'){setAsk('close');return}void write({...advance(c,today)}).then(()=>setAsk('')).catch(()=>{})}}>{pending?(ask==='close'?'Confirmar avanço com pendências':'Encerrar com pendências'):'Encerrar dia e avançar'}</button>
 <p>Se não encerrar, o bloco continua na próxima visita.</p>
 </>}
 </>}
 {tab==='Ciclo'&&<>{Array.from({length:14},(_,i)=><details key={i} open={c.step%14===i}><summary>{label(i)} · {fmt(schedule(i,today).reduce((n,r)=>n+r.minutes,0))}</summary>
 {schedule(i,today).map(x=><p key={x.id}>{names[x.id]} · {x.minutes} min {x.review?'· revisão':''}</p>)}</details>)}
 <p>Em março, as horas exclusivas da ANPD passam para a Receita até a primeira prova. Depois dela o ciclo muda para a ANPD.</p></>}

 {tab==='Editais'&&<>
 <p>Material concluído · RFB {Math.round(rfb*100)}% · ANPD ≈ {Math.round(agency*100)}%. Ponderação por pontos, tópicos de mesmo peso na disciplina. ANPD usa divisão uniforme estimada dentro de cada bloco.</p>
 <label>Disciplina<select value={idx} onChange={e=>{setIdx(+e.target.value);setQ('')}}>{catalog.map((s,i)=><option key={i} value={i}>{i<15?'RFB':'ANPD'} · {s.name} · {Math.round(coverage(i)*100)}%</option>)}</select></label>
 <p>{idx<15?points[idx]+' pontos':idx<20?'P1 · 50 itens':'P2 · 70 itens'} · <a href={sources[Number(idx>=15)]+'#page='+topic.page} target="_blank" rel="noreferrer">Edital · p. {topic.page}</a></p>
 <p>Interseções parciais · {shared.filter(a=>a.includes(idx)).map(a=>names[a.find(x=>x!==idx)!]).join(', ')||'Estudo próprio'}</p>
 <p>A completo · B falta revisão · C recuperar · D parcial · E novo · ? avaliar. Subitens conferidos são independentes do nível de material.</p>
 <input placeholder="Filtrar assunto" value={q} onChange={e=>setQ(e.target.value)}/>
 {topic.topics.map(({label,refs},j)=>{
 const key=idx+'_'+j;
 if(!label.toLowerCase().includes(q.toLowerCase()))return null;
 return <article key={key}><label>{j+1}. {label}<select value={status(idx,j)} onChange={e=>mark(key,e.target.value)}>{['A','B','C','D','E','?'].map(x=><option key={x}>{x}</option>)}</select></label>
 {refs.length>0&&<details><summary>Conferidos no edital · {refs.filter(r=>c.marks[key+'_'+r]==='Y').length}/{refs.length}</summary>
 <div className="fc-grid">{refs.map(r=><label key={r}><input type="checkbox" checked={c.marks[key+'_'+r]==='Y'} onChange={e=>mark(key+'_'+r,e.target.checked?'Y':'-')}/> {r}</label>)}</div></details>}</article>
 })}
 <p>Use Concursos → Editar edital para vincular aulas do RemNote. Os números de subitens remetem ao PDF original.</p></>}
 {tab==='Evolução'&&<>
 <p>{fmt(total(c.log))} registradas · {c.log.reduce((n,r)=>n+r.cards,0)} revisados · {c.log.reduce((n,r)=>n+r.created,0)} criados</p>
 {[false,true].map(b=>{const s=stats(c.log.filter(r=>r.ceb===b));return <p key={String(b)}>{b?'Cebraspe':'FGV'} · {s.right}/{s.n} {b?' · saldo '+(s.right-s.wrong):''}</p>})}
 <h3>Prioridades por desempenho</h3>
 {names.map((name,id)=>{const log=c.log.filter(r=>r.id===id),s=stats(log);return {...s,name,id,log}}).filter(x=>x.log.length).sort((a,b)=>(a.rate??101)-(b.rate??101)).map(x=><details key={x.id}><summary>{x.name} · {fmt(total(x.log))} · {x.rate===null?'sem questões':x.rate+'%'} </summary>
 <p>{x.right}/{x.n} · {x.n<20?'Ampliar amostra':x.rate!<70?'Retomar teoria':x.rate!<85?'Corrigir lacunas':'Manutenção'}</p>
 {x.log.slice().reverse().map((r,j)=><p key={j}>{r.day} · {r.minutes} min · {r.pdf} {r.from}–{r.to} · {r.right}✓ {r.wrong}✗ · {r.note} {r.review?'· Revisão ✓':''}</p>)}</details>)}
 {c.log.length>0&&<button onClick={()=>{if(ask!=='undo')return setAsk('undo');void write({log:c.log.slice(0,-1)}).then(()=>setAsk('')).catch(()=>{})}}>{ask==='undo'?'Confirmar remoção do registro mais recente':'Desfazer último registro'}</button>}</>}
 </fieldset></section>
}



