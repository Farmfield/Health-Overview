const fs=require('fs'),path=require('path'),sharp=require('sharp'),ot=require('opentype.js');
async function main(){
const {harness}=await import('../tests/harness.js'),{nutrition}=await import('../lib/model.js'),{dayKey}=await import('../lib/daily-energy.js');
const font=ot.parse(fs.readFileSync('C:/Windows/Fonts/bahnschrift.ttf').buffer),out=path.resolve('preview');fs.mkdirSync(out,{recursive:true});
const color=n=>'#'+Number(n||0).toString(16).padStart(6,'0');
function text(s,x,y,size,fill,align='left',w=0){const gs=Array.from(s,c=>font.charToGlyph(c)),scale=size/font.unitsPerEm,width=gs.reduce((a,g)=>a+g.advanceWidth*scale,0);let xx=x+(align==='center'?(w-width)/2:align==='right'?w-width:0);return gs.map(g=>{const d=g.getPath(xx,y,size).toPathData(2);xx+=g.advanceWidth*scale;return `<path d="${d}" fill="${fill}"/>`;}).join('');}
function render(h,filename,offset=0){
 let xml='<defs><clipPath id="round"><circle cx="240" cy="240" r="240"/></clipPath></defs><g clip-path="url(#round)"><rect width="480" height="480" fill="black"/>';
 function item(i){const p=i.p;if(i.type==='VIEW_CONTAINER'){xml+=`<svg x="${p.x}" y="${p.y}" width="${p.w}" height="${p.h}" viewBox="0 0 ${p.w} ${p.h}" overflow="hidden"><g transform="translate(0 ${p.y===0&&p.h===480?-offset:p.pos_y||0})">`;i.children.forEach(item);xml+='</g></svg>';return;}
 if(i.type==='FILL_RECT')xml+=`<rect x="${p.x}" y="${p.y}" width="${p.w}" height="${p.h}" rx="${p.radius||0}" fill="${color(p.color)}"/>`;
 if(i.type==='TEXT'){const lines=p.text.split('\n'),total=lines.length*p.text_size*1.1;lines.forEach((s,j)=>{xml+=text(s,p.x,p.y+(p.h-total)/2+p.text_size*.85+j*p.text_size*1.1,p.text_size,color(p.color),p.align_h,p.w);});}
 if(i.type==='BUTTON'&&!p.normal_src){xml+=`<rect x="${p.x}" y="${p.y}" width="${p.w}" height="${p.h}" rx="${p.radius||0}" fill="${color(p.normal_color)}"/>`;xml+=text(p.text,p.x,p.y+p.h/2+p.text_size*.34,p.text_size,color(p.color),'center',p.w);}
 if(i.type==='BUTTON'&&p.normal_src==='back-arrow.png')xml+=`<path d="M${p.x+29} ${p.y+10}l-12 12 12 12m-11-12h23" fill="none" stroke="#c2ccd8" stroke-width="3" stroke-linecap="round" stroke-linejoin="round"/>`;
 if(i.type==='IMG'&&(p.src.startsWith('food-summary')||p.src.startsWith('rings/')||['meal.png','flame.png'].includes(p.src)))xml+=`<image x="${p.x}" y="${p.y}" width="${p.w}" height="${p.h}" href="data:image/png;base64,${fs.readFileSync(path.join('assets/balance-2',p.src)).toString('base64')}"/>`;
 if(i.type==='TEXT_IMG'){xml+=`<rect x="${p.x+8}" y="${p.y}" width="87" height="52" fill="#151b23"/>`;xml+=text('72',p.x,p.y+43,46,'#7cdda6','right',95);}
 if(i.type==='CANVAS'){xml+=`<g transform="translate(${p.x} ${p.y})">`;for(const s of i.strokes){
  if(s.kind==='line')xml+=`<path d="M${s.x1} ${s.y1}L${s.x2} ${s.y2}" fill="none" stroke="${color(s.color)}" stroke-width="${s.line_width||1}"/>`;
  else if(s.kind==='rect')xml+=`<rect x="${s.x1}" y="${s.y1}" width="${s.x2-s.x1}" height="${s.y2-s.y1}" fill="${color(s.color)}"/>`;
  else if(s.kind==='circle-stroke'||s.kind==='circle-fill')xml+=`<circle cx="${s.center_x}" cy="${s.center_y}" r="${s.radius}" fill="${s.kind==='circle-fill'?color(s.color):'none'}" stroke="${s.kind==='circle-stroke'?color(s.color):'none'}" stroke-width="${s.line_width||1}"/>`;
  else if(s.kind==='arc'){const a=s.start_angle*Math.PI/180,b=s.end_angle*Math.PI/180;xml+=`<path d="M${s.center_x+Math.cos(a)*s.radius_x} ${s.center_y+Math.sin(a)*s.radius_y}A${s.radius_x} ${s.radius_y} 0 ${s.end_angle-s.start_angle>180?1:0} 1 ${s.center_x+Math.cos(b)*s.radius_x} ${s.center_y+Math.sin(b)*s.radius_y}" fill="none" stroke="${color(s.color)}" stroke-width="${s.line_width||1}"/>`;}
 }xml+='</g>';}

 }
 h.roots.forEach(item);xml+='</g>';const svg=`<svg xmlns="http://www.w3.org/2000/svg" width="480" height="480">${xml}</svg>`;fs.writeFileSync(path.join(out,filename+'.svg'),svg);return sharp(Buffer.from(svg)).png().toFile(path.join(out,filename+'.png'));
}
const now=Date.now(),log=nutrition({totalKcal:1680,entries:[{time:now,name:'Yoghurt, oats & berries',kcal:480,protein:25,carbs:59,fat:16},{time:now,name:'Chicken, rice & avocado',kcal:780,protein:50,carbs:73,fat:32},{time:now,name:'Sandwich & protein milk',kcal:420,protein:30,carbs:48,fat:12}]},dayKey(now));
const h=harness('index',{log});h.page.build();await new Promise(r=>setTimeout(r,150));h.page.snapshot.energy={date:dayKey(now),burnKcal:2040};h.page.paint();
await render(h,'overview-vitals');await render(h,'overview-movement',780);await render(h,'overview-recovery',964);await render(h,'overview-macros',645);await render(h,'overview-calories',420);h.page.onDestroy();
const f=harness('food',{log});f.page.build();await new Promise(r=>setImmediate(r));await render(f,'food-log');f.page.view.p.pos_y=-330;await render(f,'food-log-second');f.page.onDestroy();
const g=harness('goals');g.page.build();await render(g,'goals');g.page.onDestroy();console.log('Rendered seven screens from the actual native widget adapter using sample data.');
}main();
