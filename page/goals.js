import {BasePage} from '../lib/zml-page';
import {back} from '@zos/router';
import {nativeUI,container,remove} from '../lib/ui';
import {openingSnapshot,loadOpening,beginOpening,navigateOpening,resumeOpening} from '../lib/state';
import {number} from '../lib/model';
Page(BasePage({
 build(){this.alive=true;this.snapshot=beginOpening(this,"page/goals");this.paint();loadOpening(this).then(()=>{if(this.alive)this.paint();});},
 paint(){if(!this.alive)return;if(!this.view){this.view=container();this.ui=nativeUI(this.view);}const u=this.ui,values=this.snapshot.goals;u.begin();u.text(135,25,270,40,'ZEPP DAILY GOALS',25,0xffbd71,'center');u.backButton(85,24,()=>this.goBack());Object.keys(values).forEach((key,i)=>{const y=88+i*70;u.text(90,y,300,29,key==='kcal'?'Calorie intake':key[0].toUpperCase()+key.slice(1),22,0x9ca7b7,'center');u.text(95,y+30,290,36,number(values[key])+(key==='kcal'?' kcal':' g'),27,0xf4f6fa,'center');});u.text(80,365,320,35,'Zepp targets at opening',18,0x9ca7b7,'center');u.button(145,410,190,45,'Done',()=>this.goBack());u.end();},
 goBack(){if(this.returnInside)navigateOpening(this,"page/index");back();},
 onPause(){this.wasPaused=true;},
 onResume(){if(this.alive){if(resumeOpening(this))loadOpening(this).then(()=>{if(this.alive)this.paint();});this.paint();}},
 onDestroy(){this.alive=false;remove(this.view);this.view=null;this.ui=null;}
}));
