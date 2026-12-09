import test from 'node:test';import assert from 'node:assert/strict';
import {harness} from './harness.js';import {nutrition} from '../lib/model.js';import {dayKey} from '../lib/daily-energy.js';
const ready=()=>new Promise(r=>setImmediate(r));
test('calorie card uses native intake goal minus eaten without adding exercise twice',async()=>{
 for(const [kcal,goal,expected,label,frame] of [[504,1942,'1438','Remaining',26],[2100,1942,'158','Over goal',100],[0,1942,'1942','Remaining',0],[504,null,'--','Remaining',0]]){
 const log=nutrition({totalKcal:kcal,entries:[{name:'Meal',time:Date.now(),kcal,carbs:10,protein:10,fat:10}]},dayKey());
 const h=harness('index',{log,goals:{kcal:goal,carbs:146,protein:170,fat:76}});h.page.build();await ready();h.page.snapshot.energy={burnKcal:2500};h.page.paint();
 const items=h.all(),centre=items.find(i=>i.type==='TEXT'&&i.p.x===205&&i.p.y===468);assert.equal(centre.p.text,expected);assert.ok(items.some(i=>i.p.text===label));assert.ok(items.some(i=>i.type==='IMG'&&i.p.src==='rings/00b7b0-'+frame+'.png'&&i.p.w===84&&i.p.h===84));
 assert.equal(items.find(i=>i.type==='TEXT'&&i.p.x===324&&i.p.y===471).p.text,'420');const hit=items.find(i=>i.type==='BUTTON'&&i.p.y===404);hit.p.click_func();assert.equal(h.calls.at(-1).url,'page/food');h.page.onDestroy();
 }
});
