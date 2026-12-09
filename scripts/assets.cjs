const fs=require('fs'),path=require('path'),sharp=require('sharp');
async function main(){for(const target of ['active-max','balance-2']){
 const dir=path.join(__dirname,'../assets',target);fs.mkdirSync(dir,{recursive:true});
 const fontDir=path.join(dir,'fonts');fs.mkdirSync(fontDir,{recursive:true});fs.copyFileSync(path.join(__dirname,'font/NotoSans-Regular.ttf'),path.join(fontDir,'NotoSans-Regular.ttf'));
 const ringDir=path.join(dir,'rings');fs.mkdirSync(ringDir,{recursive:true});
 for(const [palette,track] of [['00b8ed','#103d4f'],['a570f6','#352e51'],['ffad43','#493b2a'],['00b7b0','#123f40']]){
  for(let level=0;level<=100;level++){
   const color='#'+palette,cx=42,cy=42,r=33,angle=(-90+level*3.6)*Math.PI/180,ex=cx+Math.cos(angle)*r,ey=cy+Math.sin(angle)*r;
   let shape='<circle cx="42" cy="42" r="33" fill="none" stroke="'+track+'" stroke-width="8"/>';
   if(level===100)shape+='<circle cx="42" cy="42" r="33" fill="none" stroke="'+color+'" stroke-width="8"/>';
   else if(level>0)shape+='<path d="M42 9A33 33 0 '+(level>50?1:0)+' 1 '+ex+' '+ey+'" fill="none" stroke="'+color+'" stroke-width="8" stroke-linecap="round"/><circle cx="'+ex+'" cy="'+ey+'" r="5" fill="'+color+'"/><circle cx="'+ex+'" cy="'+ey+'" r="3" fill="#151b23"/>';
   await sharp(Buffer.from('<svg xmlns="http://www.w3.org/2000/svg" width="84" height="84"><rect width="84" height="84" fill="#151b23"/>'+shape+'</svg>')).png().toFile(path.join(ringDir,palette+'-'+level+'.png'));
  }
 }
 for(const [name,shape,color] of [
 ['meal','<path d="M5 2v10m4-10v10m4-10v10M5 9v4q4 5 8 0V9M9 17v9M24 2q-7 4-6 14h6m0-14v24"/>','#00b7b0'],
 ['flame','<path d="M15 2c1 8 9 10 8 17-1 10-19 10-19 0 0-5 5-9 5-12 3 2 3 5 3 5s4-5 3-10Z"/><path d="M14 16c-1 4-5 5-4 8s8 3 8-1c0-3-3-4-4-7Z"/>','#ff8543']])await sharp(Buffer.from('<svg xmlns="http://www.w3.org/2000/svg" width="28" height="28"><g fill="none" stroke="'+color+'" stroke-width="2" stroke-linecap="round" stroke-linejoin="round">'+shape+'</g></svg>')).png().toFile(path.join(dir,name+'.png'));
 await sharp(Buffer.from('<svg xmlns="http://www.w3.org/2000/svg" width="48" height="44"><path d="M29 10L17 22l12 12M18 22h23" fill="none" stroke="#c2ccd8" stroke-width="3" stroke-linecap="round" stroke-linejoin="round"/></svg>')).png().toFile(path.join(dir,'back-arrow.png'));
 await sharp({create:{width:408,height:350,channels:4,background:{r:255,g:255,b:255,alpha:1/255}}}).png().toFile(path.join(dir,'hit.png'));
 await sharp(Buffer.from('<svg xmlns="http://www.w3.org/2000/svg" width="248" height="248" viewBox="0 0 96 96"><rect width="96" height="96" rx="24" fill="#151b23"/><path d="M14 49h17l8-21 15 42 10-21h18" fill="none" stroke="#ff657b" stroke-width="6"/><rect x="22" y="78" width="52" height="4" rx="2" fill="#7cdda6"/></svg>')).png().toFile(path.join(dir,'icon.png'));
}console.log('Assets generated');}main();
