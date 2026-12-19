import test from 'node:test';import assert from 'node:assert/strict';
import {harness} from './harness.js';import {nutrition} from '../lib/model.js';import {dayKey} from '../lib/daily-energy.js';
const ready=()=>new Promise(r=>setImmediate(r));
const targets={kcal:2450,carbs:280,protein:160,fat:80};
function log(entries){return nutrition({totalKcal:entries.reduce((s,e)=>s+e.kcal,0),entries:entries.map(e=>({time:Date.now(),...e}))},dayKey());}
const textAt=(h,x,y)=>h.all().find(i=>i.type==='TEXT'&&i.p.x===x&&i.p.y===y)?.p.text;
test('food summary uses the whole day across pagination and samples exercise once',async()=>{
 const entries=Array.from({length:6},(_,i)=>({name:'Meal '+i,kcal:200,carbs:20,protein:10,fat:5}));
 const h=harness('food',{log:log(entries),goals:targets});h.page.build();await ready();
 assert.equal(textAt(h,66,53),'1200');assert.equal(textAt(h,269,67),'1250');assert.equal(textAt(h,269,114),'420');
 const labels=h.all().filter(i=>i.type==='TEXT').map(i=>i.p.text);for(const t of ['120 / 280 g','60 / 160 g','30 / 80 g'])assert.ok(labels.includes(t));
 assert.ok(h.all().filter(i=>i.type==='TEXT'&&/^Meal /.test(i.p.text)).every(i=>i.p.y>340));
 assert.equal(h.watchReads.calorie,1);const reads=h.requests.length;h.findButton('More entries').p.click_func();
 assert.equal(textAt(h,66,53),'1200');assert.ok(h.all().some(i=>i.p.text==='Meal 5'));assert.equal(h.watchReads.calorie,1);assert.equal(h.requests.length,reads);h.page.onDestroy();
});
test('food opened from overview reuses the active-calorie opening snapshot',async()=>{
 const globalData={},food=log([{name:'Meal',kcal:200,carbs:20,protein:10,fat:5}]);const overview=harness('index',{log:food,globalData});overview.page.build();await ready();overview.page.open('page/food');
 const h=harness('food',{log:food,globalData});h.page.build();await ready();assert.equal(h.requests.length,0);assert.equal(h.watchReads.calorie,undefined);assert.equal(textAt(h,269,114),'420');const before={...h.metrics};h.page.paint();assert.deepEqual(h.metrics,before);h.page.onDestroy();overview.page.onDestroy();
});
test('empty, missing, partial and over-goal daily totals stay distinct',async()=>{
 for(const [food,goals,eaten,remaining,label,frame] of [
 [log([]),targets,'0','2450','Remaining',0],
 [null,targets,'--','--','Remaining',0],
 [log([{name:'Meal',kcal:2600,carbs:null,protein:10,fat:5}]),targets,'2600','150','Over goal',100],
 [log([{name:'Meal',kcal:200,carbs:20,protein:10,fat:5}]),{...targets,kcal:null},'200','--','Remaining',0]
 ]){
 const h=harness('food',{log:food,goals});h.page.build();await ready();assert.equal(textAt(h,66,53),eaten);assert.equal(textAt(h,269,67),remaining);assert.equal(textAt(h,340,67),label);
 assert.ok(h.all().some(i=>i.type==='IMG'&&i.p.src==='food-summary-rings/'+frame+'.png'));
 if(food?.totals.carbs===null)assert.ok(h.all().some(i=>i.p.text==='-- / 280 g'));if(food?.entries.length===0)assert.ok(h.all().some(i=>i.p.text==='Nothing logged today'));h.page.onDestroy();
 }
});
