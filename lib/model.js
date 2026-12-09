import {dayKey} from './daily-energy.js';
export const DEFAULT_GOALS={kcal:null,protein:null,carbs:null,fat:null};
export function goals(raw){const result={};for(const key of Object.keys(DEFAULT_GOALS)){const v=raw&&raw[key];result[key]=typeof v==='number'&&Number.isFinite(v)&&v>0?Math.round(v):null;}return result;}
export function zeppGoals(raw,date=dayKey(),now=Date.now()){
 const parsed=typeof raw==='string'?JSON.parse(raw):raw;
 const info=parsed&&parsed.data?parsed.data:parsed;
 if(!info||info.code===0||!info.dailyGoal)throw Error('Zepp nutrition goals unavailable');
 const values=goals({kcal:info.dailyGoal.calories,protein:info.dailyGoal.protein,carbs:info.dailyGoal.carbs,fat:info.dailyGoal.fat});
 if(values.kcal===null)throw Error('Zepp calorie goal unavailable');
 return {status:'ready',date,asOf:now,values,includesExercise:info.isIncludeExerciseCalories===true};
}
export const amount=v=>typeof v==='number'&&Number.isFinite(v)&&v>=0?v:null;
export const number=v=>amount(v)===null?'--':String(Math.round(v*10)/10);
export const percent=(v,target)=>amount(v)===null||!(target>0)?null:Math.round(v/target*100);
export function nutrition(raw,date=dayKey(),now=Date.now()){
 if(!raw||raw.error||raw.status==='rejected'||raw.date&&raw.date!==date||!Array.isArray(raw.entries)||amount(raw.totalKcal)===null)throw Error('Nutrition unavailable');
 const entries=raw.entries.map(e=>{
  if(!e||!Number.isFinite(e.time)||dayKey(e.time)!==date)throw Error('Nutrition day mismatch');
  const d=new Date(e.time);
  return {name:typeof e.name==='string'&&e.name.trim()?e.name.trim():'Food entry',time:e.time,timeLabel:String(d.getHours()).padStart(2,'0')+':'+String(d.getMinutes()).padStart(2,'0'),kcal:amount(e.kcal),protein:amount(e.protein),carbs:amount(e.carbs),fat:amount(e.fat)};
 }).sort((a,b)=>a.time-b.time);
 const totals={},coverage={};for(const key of ['protein','carbs','fat']){coverage[key]=entries.filter(e=>e[key]!==null).length;totals[key]=coverage[key]===entries.length?entries.reduce((s,e)=>s+e[key],0):null;}
 coverage.kcal=entries.filter(e=>e.kcal!==null).length;
 return {status:'ready',date,asOf:now,totalKcal:coverage.kcal===entries.length?raw.totalKcal:null,entries,totals,coverage};
}
export function currentNutrition(raw,date=dayKey()){return raw&&raw.status==='ready'&&raw.date===date?raw:null;}
export function samples(raw,type){
 if(!Array.isArray(raw))return [];
 return raw.map(v=>{const n=typeof v==='object'&&v!==null?(type==='stress'?v.stress:v.hr_value):v;return typeof n==='number'&&Number.isFinite(n)&&n>0&&n<=(type==='stress'?100:250)?n:null;});
}
export function extrema(raw){let min=null,max=null;for(const n of raw){if(n===null)continue;min=min===null?n:Math.min(min,n);max=max===null?n:Math.max(max,n);}return {min,max};}
// Min/max envelope preserves short peaks and explicit gaps, at most two points per pixel column.
export function buckets(values,width=64){const result=[];if(!values.length)return result;const n=Math.min(width,values.length);for(let i=0;i<n;i++){const start=Math.floor(i*values.length/n),end=Math.floor((i+1)*values.length/n),chunk=values.slice(start,end),valid=chunk.filter(v=>v!==null);result.push(!valid.length?null:valid.length===chunk.length?extrema(valid):{...extrema(valid),gap:true});}return result;}
export function nameLines(name,max=26){const words=String(name).replace(/\s+/g,' ').trim().split(' '),lines=[''];for(let word of words){let i=lines.length-1;if(lines[i]&&(lines[i]+' '+word).length>max){if(lines.length===2){lines[1]=lines[1].slice(0,max-1)+'…';break;}lines.push(word);}else lines[i]+=(lines[i]?' ':'')+word;}return lines.map(x=>x.length>max?x.slice(0,max-1)+'…':x);}
