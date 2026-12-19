import test from 'node:test';import assert from 'node:assert/strict';
import {harness} from './harness.js';import {nutrition} from '../lib/model.js';import {dayKey} from '../lib/daily-energy.js';
const now=Date.now(),date=dayKey(now),targets={kcal:2400,carbs:200,protein:150,fat:70};
const log=entry=>nutrition({totalKcal:entry.kcal??0,entries:[{name:'Lunch',time:now,...entry}]},date);
const ready=()=>new Promise(r=>setImmediate(r));
const ringCanvases=h=>h.all().filter(i=>i.type==='IMG'&&i.p.src.startsWith('rings/')&&!i.p.src.includes('00b7b0'));

test('overview and entry rings use the daily gram goals, not meal shares',async()=>{
 const food=log({kcal:500,carbs:50,protein:30,fat:14});
 for(const name of ['index','food']){const h=harness(name,{log:food,goals:targets});h.page.build();await ready();const rings=ringCanvases(h);assert.equal(rings.length,name==='food'?6:3);const expected=['rings/00b8ed-25.png','rings/a570f6-20.png','rings/ffad43-20.png'];assert.deepEqual(rings.map(r=>r.p.src),name==='food'?[...expected,...expected]:expected);const labels=h.all().filter(i=>i.type==='TEXT').map(i=>i.p.text);for(const label of ['50 / 200 g','30 / 150 g','14 / 70 g','25%','20%'])assert.ok(labels.includes(label),label);h.page.onDestroy();}
});
test('zero, missing and over-goal readings are distinct; overflow fills the ring without hiding its percentage',async()=>{
 const h=harness('index',{log:log({kcal:500,carbs:0,protein:null,fat:140}),goals:targets});h.page.build();await ready();const rings=ringCanvases(h);assert.deepEqual(rings.map(r=>r.p.src),['rings/00b8ed-0.png','rings/a570f6-0.png','rings/ffad43-100.png']);const labels=h.all().filter(i=>i.type==='TEXT').map(i=>i.p.text);assert.ok(labels.includes('0%'));assert.ok(labels.includes('--'));assert.ok(labels.includes('200%'));assert.ok(labels.includes('-- / 150 g'));for(const r of rings)assert.ok(!r.p.src.includes('NaN'));h.page.onDestroy();
});
test('macro card is shorter and resumes reuse rings without additional native drawing',async()=>{
 const h=harness('index',{log:log({kcal:500,carbs:50,protein:30,fat:14}),goals:targets});h.page.build();await ready();const card=h.all().find(i=>i.type==='BUTTON'&&i.p.y===592);assert.equal(card.p.h,208);const drawings=h.metrics.drawn,created=h.metrics.created;h.page.onPause();h.page.globalData.healthNextRoute="page/index";h.page.onResume();assert.equal(h.metrics.drawn,drawings);assert.equal(h.metrics.created,created);h.page.onDestroy();
});

 test('Swedish food names retain their Unicode text and use the bundled Latin font',async()=>{
 const food=nutrition({totalKcal:290,entries:[{name:'Tv\u00e5 \u00e4gg med sm\u00f6r',time:now,kcal:290,carbs:5.6,protein:17.7,fat:14}]},date);
 const h=harness('food',{log:food,goals:targets});h.page.build();await ready();
 const title=h.all().find(i=>i.type==='TEXT'&&i.p.text==='Tv\u00e5 \u00e4gg med sm\u00f6r');assert.ok(title);assert.equal(title.p.font,'fonts/NotoSans-Regular.ttf');h.page.onDestroy();
 });
