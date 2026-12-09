import test from 'node:test';import assert from 'node:assert/strict';import fs from 'node:fs';import vm from 'node:vm';
import {goals,currentNutrition} from '../lib/model.js';import {dayKey} from '../lib/daily-energy.js';
test('legacy local targets are ignored; only same-day native Zepp targets are used',()=>{
 const map=new Map([['goals',{kcal:2200,protein:150,carbs:250,fat:70}]]),context={goals,currentNutrition,dayKey,Date,LocalStorage:class{getItem(k){return map.get(k);}setItem(k,v){map.set(k,v);}}};
 vm.createContext(context);const source=fs.readFileSync(new URL('../lib/state.js',import.meta.url),'utf8').replace(/^import .*;\r?\n/gm,'').replace(/export /g,'');vm.runInContext(source,context);
 assert.equal(context.getGoals().kcal,null);
 context.saveGoals({status:'ready',date:dayKey(),values:{kcal:2673,protein:160,carbs:280,fat:80}});assert.equal(context.getGoals().kcal,2673);
 context.saveGoals({status:'unavailable',date:dayKey()});assert.equal(context.getGoals().kcal,2673);
 assert.equal(context.getGoals().protein,160);
 map.set('zeppNutritionGoals',{status:'ready',date:'2000-01-01',values:{kcal:2673}});assert.equal(context.getGoals().kcal,null);
});
