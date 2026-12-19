import {Calorie} from '@zos/sensor';
import {amount} from '../lib/model';
import {BasePage} from '../lib/zml-page';
import {back} from '@zos/router';
import {onGesture,offGesture,GESTURE_RIGHT} from '@zos/interaction';
import {nativeUI,container,remove} from '../lib/ui';
import {foodHeader,foodList} from '../lib/layout';
import {openingSnapshot,loadOpening,openingStatus,beginOpening,navigateOpening,resumeOpening} from '../lib/state';
Page(BasePage({
 build(){this.alive=true;this.active=true;this.batch=0;this.snapshot=beginOpening(this,"page/food");this.readExercise();this.paint();this.bind();loadOpening(this).then(()=>{if(this.alive&&this.active)this.paint();});},
 readExercise(){const s=this.snapshot;if(s.watch)s.foodExercise=amount(s.watch.activeBurn);else if(s.foodExercise===undefined){try{s.foodExercise=amount(new Calorie().getCurrent());}catch(_){s.foodExercise=null;}}},
 bind(){if(this.bound)return;onGesture({callback:e=>{if(e!==GESTURE_RIGHT)return false;this.goBack();return true;}});this.bound=true;},
 paint(){if(!this.alive)return;if(!this.view){this.view=container(90,390);this.ui=nativeUI(this.view);this.header=container(0,90);this.headerUI=nativeUI(this.header);}const s=this.snapshot;if(!s.log||this.batch*5>=s.log.entries.length)this.batch=0;
  this.ui.begin();foodList(this.ui,{log:s.log,loading:s.loading,status:openingStatus(s),goals:s.goals,activeBurn:s.foodExercise,batch:this.batch},{next:()=>this.changeBatch(1),previous:()=>this.changeBatch(-1)});this.ui.end();
  this.headerUI.goals=s.goals;this.headerUI.back=()=>this.goBack();this.headerUI.begin();this.headerUI.rect(0,0,480,90,0);foodHeader(this.headerUI,s.log);this.headerUI.end();
 },
 goBack(){if(this.returnInside)navigateOpening(this,"page/index");back();},
 changeBatch(delta){this.batch=Math.max(0,this.batch+delta);remove(this.view);remove(this.header);this.view=null;this.header=null;this.paint();},
 onPause(){this.active=false;this.wasPaused=true;if(this.bound){offGesture();this.bound=false;}},
 onResume(){if(this.alive){this.active=true;this.bind();if(resumeOpening(this)){this.readExercise();loadOpening(this).then(()=>{if(this.alive&&this.active)this.paint();});}this.paint();}},
 onDestroy(){this.alive=false;if(this.bound)offGesture();remove(this.view);remove(this.header);this.view=null;this.header=null;this.ui=null;this.headerUI=null;}
}));
