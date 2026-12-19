import {number,percent,nameLines,extrema} from './model.js';
export const C={white:0xf4f6fa,muted:0x9ca7b7,card:0x151b23,heart:0xff657b,stress:0xcfadff,steps:0x7cdda6,food:0xffbd71,protein:0xa570f6,carbs:0x00b8ed,fat:0xffad43};
const text=(u,x,y,w,h,t,size=22,color=C.white,align='left')=>u.text(x,y,w,h,String(t),size,color,align);
function card(u,y,h){u.rect(36,y,408,h,C.card,22);}
function bar(u,x,y,w,value,target,color){const p=percent(value,target);u.rect(x,y,w,8,0x2b3340,4);if(p!==null&&p>0)u.rect(x,y,Math.max(1,Math.min(w,w*value/target)),8,color,4);}
function title(u,y,t,color,action){text(u,60,y+9,335,35,t,21,color);if(action)u.hit(36,y,408,172,action);}
function macroRings(u,y,values,goals){
 [['Carbs','carbs'],['Protein','protein'],['Fats','fat']].forEach(([label,key],i)=>{
  const x=60+i*124,value=values?values[key]:null,target=goals[key],p=percent(value,target),caption=p===null?'--':p+'%';
  text(u,x,y,112,24,label,20,C[key],'center');u.ring(x+14,y+26,84,value,target,C[key]);
  text(u,x+19,y+52,74,32,caption,caption.length>4?20:25,C.white,'center');
  text(u,x,y+112,112,24,number(value)+' / '+number(target)+' g',17,C.muted,'center');
 });
}
export function dashboard(u,m,actions){
 text(u,100,16,280,40,'HEALTH OVERVIEW',22,C.muted,'center');
 card(u,68,140);const hr=extrema(m.hrValues);
 text(u,60,78,300,30,'HEART RATE',20,C.heart);
 text(u,60,108,115,58,number(m.hr),52);text(u,175,129,65,28,'bpm',19,C.muted);
 text(u,60,170,190,28,'MIN '+number(hr.min)+'   MAX '+number(hr.max),18,C.muted);
 u.graph(254,111,153,58,m.hrValues,false,C.heart);text(u,254,173,50,23,'00',16,C.muted);text(u,335,173,73,23,m.time,16,C.muted,'right');u.hit(36,68,408,140,actions.heart);
 let y=220;card(u,y,172);text(u,60,y+9,335,34,'STRESS',21,C.stress);const stress=extrema(m.stressValues);
 text(u,60,y+43,125,65,number(m.stress),58);text(u,183,y+66,68,34,'/ 100',21,C.muted);text(u,60,y+111,185,29,'MIN '+number(stress.min)+'   MAX '+number(stress.max),18,C.muted);u.graph(252,y+49,155,70,m.stressValues,true,C.stress);text(u,252,y+121,60,24,'00',17,C.muted);text(u,340,y+121,70,24,m.time,17,C.muted,'right');u.hit(36,y,408,172,actions.stress);
 const intake=m.log?m.log.totalKcal:null,goal=m.goals.kcal;
 const remaining=typeof intake==='number'&&typeof goal==='number'&&goal>0?Math.round(goal-intake):null;
 y=404;card(u,y,176);text(u,60,y+5,350,28,'CALORIES',21,C.food);
 u.icon(92,y+38,28,28,'meal.png');u.icon(360,y+38,28,28,'flame.png');
 text(u,52,y+67,108,38,number(intake),31,0x00b7b0,'center');text(u,52,y+106,108,25,'Eaten',19,C.muted,'center');
 u.ring(198,y+38,84,intake,goal,0x00b7b0);
 text(u,205,y+64,70,32,number(remaining===null?null:Math.abs(remaining)),23,C.white,'center');
 text(u,177,y+121,126,24,remaining!==null&&remaining<0?'Over goal':'Remaining',18,C.muted,'center');
 text(u,324,y+67,104,38,number(m.activeBurn),31,0xff8543,'center');text(u,324,y+106,104,25,'Exercise',19,C.muted,'center');
 text(u,65,y+148,350,24,goal===null?'Zepp intake goal unavailable':'Intake goal: '+number(goal)+' kcal',17,C.muted,'center');u.hit(36,y,408,176,actions.food);
 y=592;card(u,y,208);text(u,60,y+6,350,30,'DAILY MACRO GOALS',21,C.food);
 macroRings(u,y+40,m.log?m.log.totals:null,m.goals);text(u,70,y+180,340,22,m.log&&Object.values(m.log.totals).some(v=>v===null)?'Incomplete nutrient data':'% of daily goals',16,C.muted,'center');u.hit(36,y,408,208,actions.food);
 y=812;card(u,y,172);text(u,60,y+9,340,32,'MOVEMENT',20,C.steps);
 text(u,60,y+43,250,51,number(m.steps),44,C.steps);text(u,310,y+52,100,35,percent(m.steps,m.stepGoal)===null?'--':percent(m.steps,m.stepGoal)+'%',27,C.steps,'right');
 text(u,60,y+94,350,29,'/ '+number(m.stepGoal)+' steps  ·  '+(m.distance===null?'--':(m.distance/1000).toFixed(2))+' km',20,C.muted);bar(u,60,y+131,350,m.steps,m.stepGoal,C.steps);
 text(u,80,y+143,320,26,'Active min  '+number(m.activeMinutes)+' / '+number(m.activeGoal),20,C.white);u.hit(36,y,408,172,actions.activity);
 y=996;card(u,y,172);title(u,y,'SLEEP',C.stress);const sleep=m.sleep,mins=sleep&&sleep.totalTime>0?sleep.totalTime:null;
 text(u,60,y+45,340,65,mins===null?'--':Math.floor(mins/60)+'h '+Math.floor(mins%60)+'m',52);text(u,60,y+112,340,30,mins===null?'No sleep data':'Sleep score  '+number(sleep.score)+' / 100',22,C.muted);text(u,80,y+143,300,27,mins===null?'Open Sleep':'Deep sleep  '+number(sleep.deepTime)+' min',18,C.muted);u.hit(36,y,408,172,actions.sleep);
 text(u,70,1196,340,53,m.status,18,C.muted,'center');u.button(140,1257,200,50,'Daily goals',actions.goals);u.rect(200,1342,80,1,0);
}
export function foodHeader(u,log){text(u,170,15,250,37,'TODAY’S FOOD',24);u.backButton(125,17,u.back);text(u,95,57,310,30,log?'Today · '+log.entries.length+(log.entries.length===1?' meal':' meals'):'Today’s food',20,C.muted,'center');}
function foodTotals(u,m){
 const intake=m.log?m.log.totalKcal:null,goal=m.goals.kcal,p=percent(intake,goal);
 const remaining=typeof intake==='number'&&typeof goal==='number'&&goal>0?Math.round(goal-intake):null;
 card(u,8,332);u.icon(56,14,152,152,'food-summary-rings/'+(p===null?0:Math.min(100,p))+'.png');
 text(u,66,53,132,48,number(intake),36,C.white,'center');text(u,63,97,138,28,'/ '+number(goal)+' kcal',20,C.muted,'center');
 [['food',intake,'Eaten'],['flame',remaining===null?null:Math.abs(remaining),remaining!==null&&remaining<0?'Over goal':'Remaining'],['exercise',m.activeBurn,'Exercise']].forEach(([icon,value,label],i)=>{
  const y=20+i*47;u.icon(232,y+2,30,30,'food-summary-'+icon+'.png');text(u,269,y,68,35,number(value),25,C.white,'center');text(u,340,y,104,35,label,18,C.muted);
 });
 u.rect(60,179,360,1,0x2b3340);macroRings(u,190,m.log?m.log.totals:null,m.goals);
}
export function foodList(u,m,actions){
 foodTotals(u,m);
 if(!m.log){text(u,80,386,320,130,m.loading?'Reading today’s food…':'Could not read today’s food.\nKeep Zepp and Health Bridge\nrunning on your phone.',22,C.muted,'center');return;}
 const list=m.log.entries,start=m.batch*5,visible=list.slice(start,start+5);
 let cursor=352;
 if(!list.length){text(u,80,380,320,74,'Nothing logged today',25,C.muted,'center');cursor=466;}
 visible.forEach((entry,i)=>{
  const y=cursor,names=nameLines(entry.name,25),nameHeight=names.length*30,height=264+nameHeight;card(u,y,height);
  names.forEach((name,j)=>text(u,64,y+10+j*30,350,30,name,25));
  text(u,64,y+12+nameHeight,230,24,entry.timeLabel,18,C.muted);text(u,320,y+12+nameHeight,90,24,(start+i+1)+' / '+list.length,18,C.muted,'right');
  text(u,64,y+38+nameHeight,250,38,number(entry.kcal)+' kcal',31,C.food);
  text(u,310,y+38+nameHeight,100,38,percent(entry.kcal,m.goals.kcal)===null?'--':percent(entry.kcal,m.goals.kcal)+'%',27,C.food,'right');bar(u,64,y+82+nameHeight,346,entry.kcal,m.goals.kcal,C.food);
  macroRings(u,y+98+nameHeight,entry,m.goals);text(u,80,y+236+nameHeight,320,22,'% of daily goals',16,C.muted,'center');
  cursor+=height+12;
 });
 const end=cursor+7;text(u,80,end,320,50,m.status,18,C.muted,'center');
 if(start>0)u.button(90,end+65,300,48,'Previous entries',actions.previous);
 if(start+5<list.length)u.button(90,end+125,300,48,'More entries',actions.next);
 u.rect(200,end+270,80,1,0);
}
