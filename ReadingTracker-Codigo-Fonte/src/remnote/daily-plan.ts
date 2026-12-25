import type {RNPlugin} from '@remnote/plugin-sdk';
export const dailyKeys=(base:string)=>({scope:'reading-tracker:daily-scope:'+base,nav:'reading-tracker:daily-nav:'+base});
export async function showDailyPlan(plugin:RNPlugin) {
  await plugin.widget.openPopup('today-plan',{},false);
}
export async function openDailyDashboard(plugin:RNPlugin,view:'resume'|'agenda') {
  const base=await plugin.kb.getCurrentKnowledgeBaseData();
  const note=await plugin.rem.findByName(['Dashboard de Estudos'],null);
  if(!note||!await note.isDocument())throw new Error('Use o comando Abrir Dashboard de Estudos uma vez para criar a nota.');
  const {attachDashboard}=await import('./lesson-dashboard');
  await attachDashboard(plugin,note._id);
  await plugin.storage.setSession(dailyKeys(base._id).nav,{view,token:crypto.randomUUID()});
  await plugin.window.openRem(note);
  await plugin.widget.closePopup();
}
