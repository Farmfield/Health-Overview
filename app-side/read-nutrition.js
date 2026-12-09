import {nutrition} from '../lib/model.js';
import {dayKey} from '../lib/daily-energy.js';
export async function readNutrition({request,port,token}){
 const date=dayKey();let timer;
 try{
  const response=await Promise.race([request({url:'http://127.0.0.1:'+port+'/nutrition/today',method:'GET',headers:{Authorization:'Bearer '+token}}),new Promise((_,reject)=>{timer=setTimeout(()=>reject(Error('timeout')),40000);})]);
  if(response.status!==200)throw Error('Bridge unavailable');
  const report=nutrition(typeof response.body==='string'?JSON.parse(response.body):response.body,date);
  if(date!==dayKey())throw Error('Day changed');return report;
 }catch(_){return {status:'unavailable',date};}finally{clearTimeout(timer);}
}
export async function readEnergy({request,port,token}){
 const date=dayKey();let timer;try{
  const response=await Promise.race([request({url:'http://127.0.0.1:'+port+'/energy/today',method:'GET',headers:{Authorization:'Bearer '+token}}),new Promise((_,reject)=>{timer=setTimeout(()=>reject(Error('timeout')),40000);})]);
  if(response.status!==200)throw Error('Unavailable');const raw=typeof response.body==='string'?JSON.parse(response.body):response.body;
  if(dayKey()!==date||!raw||raw.status!=='ready'||raw.date!==date||typeof raw.burnKcal!=='number'||!Number.isFinite(raw.burnKcal)||raw.burnKcal<0)throw Error('Unavailable');
  return {status:'ready',date,burnKcal:raw.burnKcal,asOf:Date.now()};
 }catch(_){return {status:'unavailable',date};}finally{clearTimeout(timer);}
}
