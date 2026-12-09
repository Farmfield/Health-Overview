import {LocalStorage} from '@zos/storage';
import {goals,currentNutrition} from './model';
import {dayKey} from './daily-energy';
const storage=new LocalStorage();
export function getGoals(){try{const cached=storage.getItem('zeppNutritionGoals');return cached&&cached.date===dayKey()&&cached.status==='ready'?goals(cached.values):goals();}catch(_){return goals();}}
export function saveGoals(report){if(report&&report.date===dayKey()&&report.status==='ready')storage.setItem('zeppNutritionGoals',{...report,values:goals(report.values)});}
export function cachedLog(){try{return currentNutrition(storage.getItem('nutrition'));}catch(_){return null;}}
export function saveLog(log){if(currentNutrition(log))storage.setItem('nutrition',log);}
export function openingSnapshot(page){
 const globalData=page.globalData||(page.globalData={});
 if(!globalData.healthOpening)globalData.healthOpening={log:cachedLog(),goals:getGoals(),watch:null,energy:null,loading:true,error:false,promise:null};
 return globalData.healthOpening;
}
// Only explicit in-app navigation carries an opening snapshot into another page.
export function beginOpening(page,route){
 const g=page.globalData||(page.globalData={});
 page.returnInside=g.healthNextRoute===route;g.healthNextRoute=null;page.healthRoute=route;
 if(!page.returnInside)g.healthOpening=null;
 return openingSnapshot(page);
}
export function navigateOpening(page,route){page.globalData.healthNextRoute=route;}
export function resumeOpening(page){
 if(!page.wasPaused)return false;page.wasPaused=false;
 const g=page.globalData;
 if(g.healthNextRoute===page.healthRoute){g.healthNextRoute=null;return false;}
 g.healthNextRoute=null;g.healthOpening=null;page.snapshot=openingSnapshot(page);return true;
}
export function loadOpening(page){
 const snapshot=openingSnapshot(page);
 if(!snapshot.promise)snapshot.promise=(async()=>{
  try{
   const result=await page.request({method:'overview.snapshot'},{timeout:50000});
   if(page.globalData.healthOpening!==snapshot)return snapshot;
   saveGoals(result&&result.goalReport);snapshot.goals=getGoals();
   snapshot.log=currentNutrition(result&&result.food)||snapshot.log;
   snapshot.error=!currentNutrition(result&&result.food);
   if(currentNutrition(result&&result.food))saveLog(result.food);
   if(result&&result.energy&&result.energy.status==='ready')snapshot.energy=result.energy;
  }catch(_){snapshot.error=true;}finally{snapshot.loading=false;}
  return snapshot;
 })();
 return snapshot.promise;
}
export function openingStatus(snapshot){return snapshot.loading?'Reading opening snapshot...':snapshot.error?'Opening snapshot / phone unavailable':'Opening snapshot';}
