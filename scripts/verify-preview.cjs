const fs=require('node:fs'),path=require('node:path'),os=require('node:os'),axios=require('axios'),Zip=require('jszip'),{execFileSync}=require('node:child_process');
(async()=>{
 const payload=JSON.parse(fs.readFileSync('preview-payload.json','utf8')),u=new URL(payload.url);if(/^\d+\.\d+\.\d+\.\d+$/.test(u.hostname)){console.log('Local Wi-Fi preview; hosted verification is not applicable.');return;}
 const account=JSON.parse(fs.readFileSync(path.join(os.homedir(),'.zepp/userData_cache/userfile.txt'),'utf8'));
 const report={generatedAt:payload.generatedAt,version:payload.version,checkedAt:new Date().toISOString(),results:[]};
 for(const source of [9572608,9572609,9572611,9568512,9568513,9568515]){
  const target=new URL('https://'+u.host+u.pathname+u.search);target.searchParams.set('userid',account.userid);target.searchParams.set('deviceSource',source);
  let r;try{r=await axios.get(target.toString(),{headers:{apptoken:account.apptoken},responseType:'arraybuffer',timeout:30000,validateStatus:()=>true});}catch(_){report.results.push({deviceSource:source,status:'network-error'});continue;}
  const bytes=Buffer.from(r.data),entry={deviceSource:source,status:r.status,bytes:bytes.length};
  if(r.status===200&&bytes[0]===0x50&&bytes[1]===0x4b){const outer=await Zip.loadAsync(bytes),device=await Zip.loadAsync(await outer.file('device.zip').async('nodebuffer'));entry.version=JSON.parse(await device.file('app.json').async('string')).app.version.name;fs.writeFileSync('downloaded-preview-'+source+'.zip',bytes);execFileSync(process.execPath,['scripts/verify-package.cjs',path.resolve('downloaded-preview-'+source+'.zip')],{stdio:'pipe'});entry.verified=true;}
  report.results.push(entry);console.log(JSON.stringify(entry));
 }
 fs.writeFileSync('preview-verification.json',JSON.stringify(report,null,2));
 if(!report.results.filter(r=>r.deviceSource>=9572608).every(r=>r.verified))process.exitCode=2;
})().catch(()=>{console.error('Hosted preview verification failed; credentials were not logged.');process.exitCode=1;});
