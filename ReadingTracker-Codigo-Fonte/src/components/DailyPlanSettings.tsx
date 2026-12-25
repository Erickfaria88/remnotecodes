import {useState} from 'react';
import {usePlugin} from '@remnote/plugin-sdk';
import {showDailyPlan} from '../remnote/daily-plan';
export function DailyPlanSettings() {
 const plugin=usePlugin();
 const [error,setError]=useState('');
 return <section><h3>Plano de hoje</h3>
  <p>Abra o plano quando quiser. Ele usa os últimos filtros deste painel.</p>
  <button type="button" onClick={()=>{setError('');void showDailyPlan(plugin).catch(e=>setError(String(e)))}}>Abrir Plano de hoje</button>
  {error&&<p role="alert">{error}</p>}</section>;
}
