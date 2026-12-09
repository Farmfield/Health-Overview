import {BaseSideService} from '../lib/zml-side';
import {HELPER_PORT,HELPER_TOKEN} from './helper-config';
import {readNutrition,readEnergy} from './read-nutrition';
import {readGoals} from './read-goals';
AppSideService(BaseSideService({async onRequest(request,respond){
 const nativeGoals=()=>readGoals(()=>dataSource.create('FoodLog').read({type:'READ_FOOD_LOG_DATA'}));
 if(request.method==='overview.snapshot'){
  const args={request:options=>fetch(options),port:HELPER_PORT,token:HELPER_TOKEN};
  const [food,goalReport,energy]=await Promise.all([readNutrition(args),nativeGoals(),readEnergy(args)]);
  return respond(null,{food,goalReport,energy});
 }
 if(request.method==='nutrition.goals')return respond(null,await nativeGoals());
 const readers={'nutrition.today':readNutrition,'energy.today':readEnergy};
 if(!readers[request.method])return respond(null,{status:'unavailable'});
 respond(null,await readers[request.method]({request:options=>fetch(options),port:HELPER_PORT,token:HELPER_TOKEN}));
}}));
