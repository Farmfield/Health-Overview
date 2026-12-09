import {createWidget,deleteWidget,widget,align,prop,data_type} from '@zos/ui';
import {buckets} from './model';
export function nativeUI(parent){
 const graphSignatures=new Map(),records=new Map();let counts=new Map(),used=new Set();
 const make=(type,options)=>{
  const base=type+':'+options.x+':'+options.y,n=counts.get(base)||0;counts.set(base,n+1);const key=base+':'+n;used.add(key);
  const action=options.click_func,plain={...options};delete plain.click_func;
  const signature=JSON.stringify(plain);let record=records.get(key);
  if(!record){record={signature,action};const initial={...plain};if(action)initial.click_func=()=>record.action&&record.action();record.item=parent?parent.createWidget(type,initial):createWidget(type,initial);records.set(key,record);}
  else{record.action=action;if(record.signature!==signature){record.item.setProperty(prop.MORE,plain);record.signature=signature;}}
  return record.item;
 };
 return {
  begin(){counts=new Map();used=new Set();},
  end(){for(const [key,record] of records)if(!used.has(key)){deleteWidget(record.item);records.delete(key);}},
  text(x,y,w,h,text,size,color,a='left'){return make(widget.TEXT,{x,y,w,h,text,text_size:size,color,...(/[^\x00-\x7f]/.test(String(text))?{font:"fonts/NotoSans-Regular.ttf"}:{}),align_h:a==='right'?align.RIGHT:a==='center'?align.CENTER_H:align.LEFT,align_v:align.CENTER_V});},
  rect(x,y,w,h,color,radius=0){return make(widget.FILL_RECT,{x,y,w:Math.round(w),h,color,radius});},
  button(x,y,w,h,text,action,color=0x202c39,size=22){return make(widget.BUTTON,{x,y,w,h,text,text_size:size,color:0xf4f6fa,radius:16,normal_color:color,press_color:0x354151,click_func:action});},
  hit(x,y,w,h,action){return make(widget.BUTTON,{x,y,w,h,text:'',normal_src:'hit.png',press_src:'hit.png',click_func:action});},
  backButton(x,y,action){return make(widget.BUTTON,{x,y,w:48,h:44,text:'',normal_src:'back-arrow.png',press_src:'back-arrow.png',click_func:action});},
  icon(x,y,w,h,src){return make(widget.IMG,{x,y,w,h,src});},
  ring(x,y,size,value,target,color){
   // Static build-time images avoid device-dependent Canvas arc rendering.
   const valid=typeof value==='number'&&Number.isFinite(value)&&value>=0&&typeof target==='number'&&Number.isFinite(target)&&target>0;
   const level=valid?Math.max(0,Math.min(100,Math.round(value/target*100))):0;
   const palette=color.toString(16).padStart(6,'0');
   return make(widget.IMG,{x,y,w:size,h:size,src:'rings/'+palette+'-'+level+'.png'});
  },
  graph(x,y,w,h,values,bars,color){const canvas=make(widget.CANVAS,{x,y,w,h}),signature=JSON.stringify([values,bars,color]);if(graphSignatures.get(canvas)===signature)return;graphSignatures.set(canvas,signature);if(canvas.clear)canvas.clear({x:0,y:0,w,h});canvas.setPaint({color:0x29313c,line_width:1});canvas.drawLine({x1:0,y1:h-1,x2:w,y2:h-1});const points=buckets(values,Math.floor(w/4));const all=values.filter(v=>v!==null),lo=bars?0:Math.min(45,...all),hi=bars?100:Math.max(135,...all),height=v=>Math.round(h-3-(v-lo)/(hi-lo)*(h-6));canvas.setPaint({color,line_width:2});let previous=null;points.forEach((p,i)=>{if(!p){previous=null;return;}const xx=Math.round(i*(w-4)/Math.max(1,points.length-1))+1;if(bars)canvas.drawRect({x1:xx,y1:height(p.max),x2:Math.min(w,xx+3),y2:h-2,color});else{canvas.drawLine({x1:xx,y1:height(p.min),x2:xx,y2:height(p.max),color});if(previous&&!p.gap)canvas.drawLine({x1:previous.x,y1:previous.y,x2:xx,y2:height(p.min),color});previous=p.gap?null:{x:xx,y:height(p.max)};}});}
 };
}
export function container(y=0,h=480,pos=0){return createWidget(widget.VIEW_CONTAINER,{x:0,y,w:480,h,scroll_enable:1,pos_y:pos,modal:0,bounce:0});}
export function position(view){try{return view.getProperty(prop.POS_Y)||0;}catch(_){return 0;}}
export function remove(view){if(view)deleteWidget(view);}
export function restore(view,pos){if(pos)view.setProperty(prop.MORE,{pos_y:pos});}
