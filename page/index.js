import {BasePage} from '../lib/zml-page';
import {HeartRate,Stress,Step,Distance,Sleep,FatBurning,Calorie} from '@zos/sensor';
import {push,launchApp,SYSTEM_APP_HR,SYSTEM_APP_PRESSURE,SYSTEM_APP_STATUS,SYSTEM_APP_SLEEP} from '@zos/router';
import {nativeUI,container,position,remove} from '../lib/ui';
import {dashboard} from '../lib/layout';
import {amount,samples} from '../lib/model';
import {openingSnapshot,loadOpening,openingStatus,beginOpening,navigateOpening,resumeOpening} from '../lib/state';
const safe=fn=>{try{return fn();}catch(_){return null;}};
Page(BasePage({
 build(){this.alive=true;this.active=true;this.snapshot=beginOpening(this,"page/index");if(!this.snapshot.watch)this.snapshot.watch=this.readWatch();this.paint();loadOpening(this).then(()=>{if(this.alive&&this.active)this.paint();});},
 readWatch(){
  const hr=safe(()=>new HeartRate()),stress=safe(()=>new Stress()),step=safe(()=>new Step()),distance=safe(()=>new Distance()),sleep=safe(()=>new Sleep()),active=safe(()=>new FatBurning()),calorie=safe(()=>new Calorie()),d=new Date();
  const heart=amount(safe(()=>hr.getLast())),pressure=amount(safe(()=>stress.getCurrent().value));
  return {hr:heart>0&&heart<=250?heart:null,stress:pressure>0&&pressure<=100?pressure:null,hrValues:samples(safe(()=>hr.getToday()),'heart'),stressValues:samples(safe(()=>stress.getToday()),'stress'),steps:amount(safe(()=>step.getCurrent())),stepGoal:amount(safe(()=>step.getTarget())),distance:amount(safe(()=>distance.getCurrent())),sleep:safe(()=>sleep.getInfo()),activeMinutes:amount(safe(()=>active.getCurrent())),activeGoal:amount(safe(()=>active.getTarget())),activeBurn:amount(safe(()=>calorie.getCurrent())),time:String(d.getHours()).padStart(2,'0')+':'+String(d.getMinutes()).padStart(2,'0')};
 },
 paint(){if(!this.alive)return;if(!this.view){this.view=container();this.ui=nativeUI(this.view);}const s=this.snapshot,model={...s.watch,log:s.log,goals:s.goals,burn:s.energy?amount(s.energy.burnKcal):null,status:this.notice||openingStatus(s)};
  this.ui.begin();dashboard(this.ui,model,{heart:()=>this.openNative(SYSTEM_APP_HR),stress:()=>this.openNative(SYSTEM_APP_PRESSURE),sleep:()=>this.openNative(SYSTEM_APP_SLEEP),activity:()=>this.openNative(SYSTEM_APP_STATUS),food:()=>this.open('page/food'),goals:()=>this.open('page/goals')});this.ui.end();
 },
 open(url){navigateOpening(this,url);push({url});},
 openNative(appId){try{launchApp({appId,native:true});}catch(_){this.notice='App unavailable';this.paint();}},
 onPause(){this.active=false;this.wasPaused=true;},
 onResume(){if(this.alive){this.active=true;if(resumeOpening(this)){this.snapshot.watch=this.readWatch();loadOpening(this).then(()=>{if(this.alive&&this.active)this.paint();});}this.paint();}},
 onDestroy(){this.alive=false;remove(this.view);this.view=null;this.ui=null;}
}));
