import test from 'node:test';
import assert from 'node:assert/strict';
import {nutrition,goals,DEFAULT_GOALS,currentNutrition,percent,samples,extrema,buckets,nameLines,zeppGoals} from '../lib/model.js';
import {readGoals} from '../app-side/read-goals.js';
import {dayKey} from '../lib/daily-energy.js';
import {readNutrition} from '../app-side/read-nutrition.js';
const now=Date.now(),date=dayKey(now);
const meal=(extras={})=>({time:now,name:'Meal',kcal:480,protein:25,carbs:59,fat:16,...extras});
test('nutrition totals and per-entry bars use actual nutrients and consistent goals',()=>{const r=nutrition({totalKcal:960,entries:[meal(),meal()]},date);assert.deepEqual(r.totals,{protein:50,carbs:118,fat:32});assert.equal(percent(r.entries[0].kcal,2200),22);assert.equal(percent(r.entries[0].protein,150),17);});
test('partial coverage is unavailable, real zero and genuinely empty days remain zero',()=>{const r=nutrition({totalKcal:960,entries:[meal(),meal({protein:null,carbs:undefined,fat:0})]},date);assert.deepEqual(r.totals,{protein:null,carbs:null,fat:16});assert.deepEqual(r.coverage,{protein:1,carbs:1,fat:2,kcal:2});assert.deepEqual(nutrition({totalKcal:0,entries:[]},date).totals,{protein:0,carbs:0,fat:0});assert.equal(percent(null,150),null);assert.equal(nutrition({totalKcal:0,entries:[meal({kcal:null})]},date).totalKcal,null);});
test('malformed reads and wrong day cannot become healthy-looking zero totals',()=>{for(const r of [null,{error:'permission'}, {entries:[],totalKcal:null},{entries:[meal({time:now-86400000})],totalKcal:480},{entries:[],date:'2000-01-01',totalKcal:0}])assert.throws(()=>nutrition(r,date));assert.equal(currentNutrition({date:'2000-01-01',status:'ready'}),null);});
test('nutrient strings, negatives and infinities are missing, not valid health values',()=>{const r=nutrition({totalKcal:480,entries:[meal({protein:'25',carbs:-1,fat:Infinity})]},date);assert.deepEqual(r.totals,{protein:null,carbs:null,fat:null});});
test('invalid preferences cannot yield divide by zero or arbitrary goals',()=>{assert.deepEqual(goals({kcal:0,protein:NaN,carbs:-1,fat:'70'}),DEFAULT_GOALS);assert.equal(goals({kcal:2500}).kcal,2500);assert.equal(percent(3000,2200),136);});
test('invalid sensor readings do not enter extrema or bridge chart gaps',()=>{const s=samples([0,52,255,null,NaN,126,68],'heart');assert.deepEqual(extrema(s),{min:52,max:126});assert.deepEqual(samples([{stress:20},{stress:0},{stress:101}],'stress'),[20,null,null]);assert.deepEqual(buckets([52,null,126,68],2)[0],{min:52,max:52,gap:true});assert.deepEqual(buckets([52,126,68,70],2)[0],{min:52,max:126});});
test('names stay bounded for combined meals and long unbroken words',()=>{for(const name of ['x'.repeat(100),'Chicken and rice with vegetables and avocado and berries and yoghurt'])assert.ok(nameLines(name).every(x=>x.length<=26));});
test('bridge nutrition is authenticated GET only; HTTP failures and missing permissions stay unavailable',async()=>{const calls=[];const args={port:99,token:'test-only',request:async o=>{calls.push(o);return{status:200,body:{totalKcal:480,entries:[meal()]}};}};assert.equal((await readNutrition(args)).status,'ready');assert.equal(calls[0].method,'GET');assert.ok(calls[0].url.endsWith('/nutrition/today'));assert.equal(calls[0].headers.Authorization,'Bearer test-only');for(const status of [401,404,500])assert.equal((await readNutrition({...args,request:async()=>({status,body:{totalKcal:0,entries:[]}})})).status,'unavailable');});

test('Zepp Food Log is the intake-goal source, including its exercise adjustment and macro targets',()=>{
 const raw={dailyGoal:{calories:2673,protein:164,carbs:301,fat:79},dailyExerciseCalories:273,isIncludeExerciseCalories:true};
 for(const value of [raw,JSON.stringify(raw),{data:raw}]){const result=zeppGoals(value,date,now);assert.deepEqual(result.values,{kcal:2673,protein:164,carbs:301,fat:79});assert.equal(result.includesExercise,true);}
 assert.deepEqual(goals(),{kcal:null,protein:null,carbs:null,fat:null});
});
test('missing native goal never substitutes 2200 or the activity calorie-burning target',async()=>{
 for(const raw of [null,{}, {code:0},{dailyGoal:{calories:0}},{dailyGoal:{calories:'2450'}},{activityGoal:500}])assert.throws(()=>zeppGoals(raw));
 assert.equal((await readGoals(async()=>({code:0}))).status,'unavailable');
 const result=await readGoals(async()=>({dailyGoal:{calories:2450,protein:0,carbs:260}}));
 assert.deepEqual(result.values,{kcal:2450,protein:null,carbs:260,fat:null});
});
