import fs from 'node:fs';
import vm from 'node:vm';
import {dashboard,foodHeader,foodList} from '../lib/layout.js';
import * as model from '../lib/model.js';
import {dayKey} from '../lib/daily-energy.js';
export function harness(file='index',options={}){
 const roots=[],calls=[],requests=[],watchReads={heart:0,history:0},metrics={created:0,updated:0,deleted:0,drawn:0},storage=new Map();let page,gesture,goalValues=model.goals(options.goals||{kcal:2450,protein:160,carbs:280,fat:80}),cache=options.log||null;
 const prop={POS_Y:'pos_y',MORE:'more'},widget=Object.fromEntries(['TEXT','BUTTON','FILL_RECT','CANVAS','IMG','VIEW_CONTAINER','TEXT_IMG','IMG_CLICK'].map(k=>[k,k]));
 class Item{
  constructor(type,p,parent){metrics.created++;if(!Number.isFinite(p.w)||!Number.isFinite(p.h))throw Error('Missing native bounds');this.type=type;this.p={...p};this.parent=parent;this.children=[];this.strokes=[];}
  createWidget(t,p){const item=new Item(t,p,this);this.children.push(item);return item;}
  getProperty(k){return this.p[k];}setProperty(k,v){metrics.updated++;if(k==='more')Object.assign(this.p,v);else this.p[k]=v;}
  clear(){this.strokes=[];}setPaint(p){this.paint={...p};}drawLine(p){metrics.drawn++;this.strokes.push({kind:'line',...this.paint,...p});}drawRect(p){metrics.drawn++;this.strokes.push({kind:'rect',...this.paint,...p});}
 }
 const createWidget=(t,p)=>{const item=new Item(t,p,null);roots.push(item);return item;};
 const deleteWidget=item=>{metrics.deleted++;const list=item.parent?item.parent.children:roots;const i=list.indexOf(item);if(i>=0)list.splice(i,1);};
 const s={data_type:{BIO_CHARGE:63},createWidget,deleteWidget,widget,align:{LEFT:'left',RIGHT:'right',CENTER_H:'center',CENTER_V:'middle'},prop,...model,console,Date,Math,setTimeout,clearTimeout,setInterval:()=>1,clearInterval(){},...options.globals};
 const uiSource=fs.readFileSync(new URL('../lib/ui.js',import.meta.url),'utf8').replace(/^import .*;\r?\n/gm,'').replace(/export /g,'');vm.createContext(s);vm.runInContext(uiSource,s);
 s.LocalStorage=class{getItem(k){return storage.get(k);}setItem(k,v){storage.set(k,v);}};const stateSource=fs.readFileSync(new URL('../lib/state.js',import.meta.url),'utf8').replace(/^import .*;\r?\n/gm,'').replace(/export /g,'');vm.runInContext(stateSource,s);
 const sensors={FatBurning:class{getCurrent(){return 24;}getTarget(){return 30;}},Calorie:class{getCurrent(){watchReads.calorie=(watchReads.calorie||0)+1;return 420;}},HeartRate:class{getLast(){watchReads.heart++;return 68;}getToday(){watchReads.history++;return [58,56,52,55,57,62,0,68,73,64,70,89,126,96,76,80,74,68];}},Stress:class{getCurrent(){return {value:24,time:Date.now()/1000};}getToday(){return [18,16,12,16,20,24,0,30,36,26,44,64,50,42,30,34,26,24];}},Step:class{getCurrent(){return 7420;}getTarget(){return 10000;}},Distance:class{getCurrent(){return 5310;}},Sleep:class{getInfo(){return {totalTime:456,deepTime:92,score:86};}}};
 Object.assign(s,sensors,{dashboard,foodHeader,foodList,dayKey,getGoals:()=>goalValues,saveGoals:r=>{if(r&&r.status==='ready')goalValues=model.goals(r.values);},cachedLog:()=>cache,syncStatus:(log,loading,error)=>loading?'Refreshing nutrition…':log?(error?'Offline · cached':'Synced just now'):'Nutrition needs your phone',refreshGoals:async()=>{},refreshLog:async p=>{p.loading=true;p.paint();const result=await p.request({method:'nutrition.today'});if(p.alive&&result.status==='ready')p.log=result;p.loading=false;if(p.alive)p.paint();},bindRefresh(){},push:o=>calls.push({kind:'push',...o}),back:()=>calls.push({kind:'back'}),launchApp:o=>calls.push({kind:'launch',...o}),SYSTEM_APP_HR:1,SYSTEM_APP_PRESSURE:2,SYSTEM_APP_STATUS:3,SYSTEM_APP_SLEEP:4,SYSTEM_APP_READINESS:5,onGesture:o=>{gesture=o.callback;},offGesture:()=>{gesture=null;},GESTURE_RIGHT:1,BasePage:p=>p,Page:p=>{page=p;}});
 const source=fs.readFileSync(new URL('../page/'+file+'.js',import.meta.url),'utf8').replace(/^import .*;\r?\n/gm,'');vm.runInContext(source,s);page.globalData=options.globalData||{};page.request=async({method})=>{requests.push(method);return method==='overview.snapshot'?{food:cache||{status:'unavailable'},goalReport:{status:'ready',date:dayKey(),values:goalValues},hrv:{status:'unavailable'},energy:{status:'unavailable'}}:method==='nutrition.goals'?{status:'ready',date:dayKey(),values:goalValues}:cache||{status:'unavailable'};};
 const all=()=>{const result=[];const walk=i=>{result.push(i);i.children.forEach(walk);};roots.forEach(walk);return result;};
 return {page,roots,calls,requests,metrics,watchReads,all,s,storage,gesture:()=>gesture,setCache:v=>{cache=v;},findButton:text=>all().find(i=>i.type==='BUTTON'&&i.p.text===text)};
}
