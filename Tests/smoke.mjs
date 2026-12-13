#!/usr/bin/env node
// Run with Node 20+ and a local Chrome / Chromium executable.
// No user profile, browser extension, server, automation package, or app data is used.
import {spawn} from 'node:child_process';
import fs from 'node:fs/promises';
import {existsSync} from 'node:fs';
import {dirname,resolve,join} from 'node:path';
import {fileURLToPath} from 'node:url';
import {createHash} from 'node:crypto';
import {once} from 'node:events';
import assert from 'node:assert/strict';

const qa = dirname(fileURLToPath(import.meta.url));
const input = resolve(process.argv[2] || [join(qa, '../Resources/index.html'), join(qa, '../dist/index.html')].find(existsSync) || 'Resources/index.html');
const engine = process.env.CHROME_BIN || '/Applications/Google Chrome.app/Contents/MacOS/Google Chrome';
if (!existsSync(engine)) throw new Error('Set CHROME_BIN to your Chrome or Chromium executable.');
const source = await fs.readFile(input, 'utf8');
if (!source.includes('window.CerberaNative')) throw new Error('Expected the standalone CERBERA editor HTML.');
const scratch = await fs.mkdtemp(join(qa,'.isolated-'));
const profile = join(scratch,'chrome');
const chrome = spawn(engine,[
  '--headless=new','--disable-gpu','--remote-debugging-pipe','--no-first-run',
  '--disable-background-networking','--disable-sync','--disable-extensions',
  '--disable-default-apps','--disable-breakpad','--disable-crash-reporter',
  '--disable-component-update','--disable-domain-reliability','--disable-client-side-phishing-detection',
  '--disable-features=OptimizationHints,MediaRouter,AutofillServerCommunication',
  '--disable-background-timer-throttling','--disable-renderer-backgrounding',
  '--host-resolver-rules=MAP * ~NOTFOUND','--disable-dev-shm-usage','--no-default-browser-check',
  '--window-size=1600,1050','--user-data-dir='+profile,'--disk-cache-dir='+join(scratch,'cache'),'about:blank'
], {cwd:scratch,env:{...process.env,HOME:scratch,TMPDIR:scratch,XDG_CONFIG_HOME:scratch,XDG_CACHE_HOME:scratch},
    stdio:['ignore','ignore','pipe','pipe','pipe']});
chrome.stderr.resume();
let id=0,buf='',runtimeErrors=0,networkRequests=0;
const calls=new Map();
chrome.stdio[4].setEncoding('utf8');
chrome.stdio[4].on('data',data=>{
  buf+=data;
  for(let ix;(ix=buf.indexOf('\0'))!==-1;){
    const packet=buf.slice(0,ix);buf=buf.slice(ix+1);
    if(!packet)continue;
    const message=JSON.parse(packet);
    if(message.method==='Runtime.exceptionThrown')++runtimeErrors;
    if(message.method==='Network.requestWillBeSent' && /^https?:/.test(message.params.request.url))++networkRequests;
    const call=calls.get(message.id);
    if(!call)continue;
    clearTimeout(call.timer);calls.delete(message.id);
    if(message.error)call.reject(new Error('Browser operation failed at '+call.method+' ('+message.error.code+')'));
    else call.resolve(message.result);
  }
});
function send(method,params={},sessionId) {
  return new Promise((resolve,reject)=>{
    const seq=++id;
    const timer=setTimeout(()=>{calls.delete(seq);reject(new Error('Browser timeout at '+method));},90_000);
    calls.set(seq,{resolve,reject,method,timer});
    chrome.stdio[3].write(JSON.stringify({id:seq,method,params,sessionId})+'\0');
  });
}
chrome.on('exit',()=>{
  for(const [seq,call] of calls){
    clearTimeout(call.timer);calls.delete(seq);call.reject(new Error('Isolated Chrome exited at '+call.method));
  }
});
function verifyFont(base64,variable) {
 const b=Buffer.from(base64,'base64'),u16=offset=>b.readUInt16BE(offset),u32=offset=>b.readUInt32BE(offset);
 assert.equal(u32(0),0x10000,'Invalid SFNT header');
 assert.equal(b.length%4,0);
 let sum=0;
 for(let i=0;i<b.length;i+=4)sum=(sum+u32(i))>>>0;
 assert.equal(sum,0xb1b0afba,'Bad file checksum');
 const tables={};
 for(let i=0;i<u16(4);i++){
   const h=12+16*i,tag=b.toString('ascii',h,h+4),start=u32(h+8),length=u32(h+12);
   assert(start+length<=b.length && start%4===0 && !(tag in tables),'Invalid table extent');
   let cs=0;
   for(let j=0;j<length;j+=4) if(tag!=='head'||j!==8) cs=(cs+u32(start+j))>>>0;
   assert.equal(cs,u32(h+4),'Bad checksum for SFNT table '+tag);
   tables[tag]={start,length};
 }
 for(const tag of ['cmap','head','glyf','loca','maxp','name','hmtx','hhea','OS/2','post'])assert(tables[tag],'Required table '+tag);
 for(const tag of ['fvar','gvar','MVAR','STAT'])assert.equal(!!tables[tag],variable,'Variation table mismatch '+tag);
 const count=u16(tables.maxp.start+4);
 assert(count>90,'Insufficient glyphs');
 const axes=[];
 if(variable){
   const f=tables.fvar.start;
   for(let i=0;i<u16(f+8);i++){
     const a=f+u16(f+4)+i*u16(f+10);
     axes.push([b.toString('ascii',a,a+4), ...[4,8,12].map(k=>b.readInt32BE(a+k)/65536)]);
   }
   assert.deepEqual(axes,[['wght',100,500,900],['wdth',65,100,155],['HGHT',350,700,1000]]);
   assert.equal(u16(tables.gvar.start+12),count);
 }
 const n=tables.name.start,strings=n+u16(n+4),records={};
 const utf=new TextDecoder('utf-16be',{fatal:true});
 for(let i=0;i<u16(n+2);i++){
    const r=n+6+12*i,id=u16(r+6),s=strings+u16(r+10),len=u16(r+8);
    assert.equal(u16(r),3,'Unexpected name record platform');
    assert(s+len<=n+tables.name.length && len%2===0);
    const value=utf.decode(b.subarray(s,s+len));
    if(/(?:@|https?:|\/Users\/|\\Users\\|[\x00-\x1f])/.test(value))throw new Error('Unapproved metadata in name record '+id);
    if(id in records && records[id]!==value)throw new Error('Inconsistent name record '+id);
    records[id]=value;
 }
 // Only identifiers produced by this fixture and known studio branding are allowed.
 const family=variable?'Cerbera Variable':'Cerbera',style='Regular';
 const prefix=variable?'CerberaVariable':'Cerbera',ps=prefix+'-'+style;
 const expected={0:'Original parametric letterforms created in CERBERA Type Studio.',1:family,2:style,3:'1.500;CERB;'+ps,4:family+' '+style,5:'Version 1.500',6:ps,16:family,17:style};
 if(variable){
   expected[25]=prefix;
   ['Weight','Width','Glyph height','Thin','Regular','Black','Condensed','Normal','Extended','Short','Standard','Tall'].forEach((value,i)=>expected[256+i]=value);
 }
 for(const [key,value] of Object.entries(expected))if(records[key]!==value)throw new Error('Unexpected text in name record '+key);
 for(const [key,value] of Object.entries(records)){
   if(Object.hasOwn(expected,key)) continue;
   if(['8','9'].includes(key) && /^(?:CERBERA(?: Type Studio)?|Type Studio|)$/i.test(value))continue;
   throw new Error('Unapproved author or metadata in name record '+key);
 }
 return {bytes:b.length,glyphs:count,tables:Object.keys(tables).length,nameRecords:Object.keys(records).length,axes,anonymous:true};
}
async function runEditor(){
 const check=(condition,step)=>{if(!condition)throw Error('CHECK '+step);};
 const el=id=>document.getElementById(id);
 const wait=ms=>new Promise(resolve=>setTimeout(resolve,ms));
 const poll=async (fn,step,limit=12000)=>{
   const deadline=performance.now()+limit;
   while(!fn()){if(performance.now()>deadline)throw Error('CHECK '+step);await wait(24);}
 };
 const messages=window.__qa;
 const studio=window.CerberaNative;
 check(studio && messages?.ready && !messages.ready.recoveryFailed,'editor-init');
 await poll(()=>el('stage')?.querySelector('svg path') && el('glyphGrid')?.children.length>10,'first-paint');
 check(el('controls').children.length>0 && el('brandSvg').querySelector('path').getAttribute('d').length>50,'controls');
 const first=studio.snapshot(),initial=JSON.parse(first);
 check(!el('sample').value.includes('undefined')&&el('sample').value===initial.sample,'initial-text');
 if(el('companionPanel').hidden)el('companionToggle').click();
 el('companionAll').click();
 const buttons=[...el('companionGrid').children];
 check(buttons.length===6 && !el('companionGrid').hidden,'pairing-grid');
 const expected=['IBM Plex Sans','Source Serif 4 Italic','Barlow Semi Condensed','Source Sans 3','Inter','IBM Plex Mono'];
 const loaded=[];
 for(const [i,button] of buttons.entries()){
   button.click();
   check(button.getAttribute('aria-pressed')==='true' && el('companionUse').textContent.startsWith(expected[i]),'pairing-face-'+i);
   check(el('companionWord').querySelector('path').getAttribute('d').length>40,'pairing-vector-'+i);
   for(const weight of ['400','500','600']){
     const select=el('companionWeight');
     select.value=weight;select.dispatchEvent(new Event('change'));
     const line=el('companionLine'),computed=getComputedStyle(line);
     check(line.textContent.trim().length>0 && !/undefined/.test(line.textContent),'pairing-text-'+i);
     check(computed.fontFamily.includes('Companion'+i) && computed.fontWeight===weight,'pairing-css-'+i);
     const matches=await document.fonts.load((i===1?'italic ':'')+weight+' 26px Companion'+i,'Typography');
     check(matches.length>0 && matches.every(f=>f.status==='loaded'),'font-load-'+i);
     check(line.getBoundingClientRect().width>0,'pairing-size-'+i);
     loaded.push([i,weight]);
   }
 }
 el('companionEdit').click();
 el('companionCopy').value='Temporary supporting text';
 el('companionCopy').dispatchEvent(new Event('input'));
 check(el('companionLine').textContent==='Temporary supporting text','pairing-change');
 check(studio.snapshot()===first,'pairing-isolation');
 const sample=el('sample');
 sample.value='VECTOR\nSample 123';
 sample.dispatchEvent(new Event('input',{bubbles:true}));
 sample.dispatchEvent(new Event('change',{bubbles:true}));
 studio.flush();
 const target=JSON.parse(studio.snapshot());
 check(target.sample===sample.value && target.sample!==initial.sample,'sample-edit');
 const saved=await studio.saveAs();
 check(saved && messages.project && messages.project.asNew && messages.project.filename.endsWith('.cerbera'),'save');
 const json=messages.project.json;
 check(studio.validate(json) && JSON.parse(json).settings.sample===target.sample && !json.includes('Temporary supporting text'),'serialization');
 check(!studio.validate('{"format":"cerbera-studio","version":999,"settings":{}}'),'reject-invalid');
 studio.newProject();check(JSON.parse(studio.snapshot()).sample===initial.sample,'new-project');
 await studio.open();
 check(messages.accepted && JSON.stringify(JSON.parse(studio.snapshot()))===JSON.stringify(target),'project-restore');
 check(el('sample').value===target.sample,'sample-restore');
 const stable=studio.snapshot();let rejected=false;
 try{studio.load('{"format":"other","version":1}');}catch{rejected=true;}
 check(rejected && studio.snapshot()===stable,'reject-without-loss');
 const v4=JSON.parse(json);v4.version=4;v4.settings.weight=50;
 studio.load(JSON.stringify(v4));await studio.save();
 check(JSON.parse(messages.project.json).version===4 && JSON.parse(messages.project.json).settings.weight===50,'v4-save');
 studio.newProject();studio.load(messages.project.json);check(JSON.parse(studio.snapshot()).weight===50,'v4-restore');
 studio.newProject();await wait(30);
 for(const format of ['static','variable']){
   studio.export();check(!el('exportModal').hidden,'export-modal');
   const option=document.querySelector('[data-format="'+format+'"]');
   option.click();check(option.getAttribute('aria-pressed')==='true','export-format');
   const before=messages.files.length;
   el('doExport').click();
   await poll(()=>!el('doExport').disabled && messages.files.length>before,'export-'+format,75000);
   const payload=messages.files.at(-1);
   check(payload.type==='font/ttf' && payload.filename.endsWith('.ttf') && payload.base64.length>100,'export-bytes');
   const bytes=Uint8Array.from(atob(payload.base64),c=>c.charCodeAt(0));
   const font=await new FontFace('Smoke'+format,bytes).load();
   check(font.status==='loaded','engine-font-parse-'+format);
 }
 const faces=[...document.fonts].filter(f=>f.family.startsWith('Companion'));
 check(faces.length===10 && faces.every(f=>f.status==='loaded'),'embedded-font-count');
 return {ui:true,pairingFamilies:buttons.length,pairingWeights:loaded.length,embeddedFontFiles:faces.length,projects:[JSON.parse(json).version,4],rejectedInvalid:true,autosave:messages.autosaves>0,exports:messages.files.map(f=>f.base64)};
}
try{
 const {browserContextId}=await send('Target.createBrowserContext',{disposeOnDetach:true});
 const {targetId}=await send('Target.createTarget',{url:'about:blank',browserContextId});
 const {sessionId}=await send('Target.attachToTarget',{targetId,flatten:true});
 const command=(name,parameters)=>send(name,parameters,sessionId);
 await command('Runtime.enable');await command('Page.enable');await command('Network.enable');
 await command('Network.emulateNetworkConditions',{offline:true,latency:0,downloadThroughput:0,uploadThroughput:0});
 await command('Network.setBlockedURLs',{urls:['http://*','https://*','ws://*','wss://*','file://*']});
 await command('Emulation.setDeviceMetricsOverride',{width:1600,height:1050,deviceScaleFactor:1,mobile:false});
 const {frameTree}=await command('Page.getFrameTree');
 const inject=`<meta http-equiv="Content-Security-Policy" content="default-src 'none'; script-src 'unsafe-inline'; style-src 'unsafe-inline'; font-src data: blob:; img-src data: blob:; connect-src 'none'; form-action 'none'; base-uri 'none'">
 <script>
 window.__qa={files:[],autosaves:0};
 window.webkit={messageHandlers:{cerbera:{postMessage:async msg=>{
 const q=window.__qa;
 switch(msg.action){
 case 'ready':q.ready=msg;return {};
 case 'autosave':q.autosaves++;return {};
 case 'saveProject':q.project=msg;return {saved:true};
 case 'openProject':return {json:q.project.json,token:'mock'};
 case 'acceptProject':q.accepted=true;return {};
 case 'export':q.files.push(msg);return {saved:true};
 case 'modal':return {};
 default:throw Error('Unknown editor bridge action');
 }
 }}}};
 </script>`;
 const html=source.replace(/<head>/i,'<head>'+inject);
 await command('Page.setDocumentContent',{frameId:frameTree.frame.id,html});
 const {result,exceptionDetails}=await command('Runtime.evaluate',{expression:'('+runEditor.toString()+')()',awaitPromise:true,returnByValue:true});
 if(exceptionDetails){
    const descr=exceptionDetails.exception?.description || exceptionDetails.text || '';
    const msg=descr.match(/CHECK [a-z0-9-]+/i)?.[0] || 'JavaScript runtime exception';
    throw new Error(msg+' at line '+(exceptionDetails.lineNumber||0)+' in isolated smoke test');
 }
 const {exports, ...detail}=result.value;
 assert(detail.autosave,'Expected editor autosave');
 const checks={htmlSHA256:createHash('sha256').update(source).digest('hex'),engine:'Headless Chromium',macBridge:'mock',offline:true,networkRequests,runtimeErrors,...detail,
   static:verifyFont(exports[0],false),variable:verifyFont(exports[1],true)};
 assert.equal(networkRequests,0);assert.equal(runtimeErrors,0);
 console.log(JSON.stringify(checks,null,2));
 await send('Target.disposeBrowserContext',{browserContextId});
} finally{
 if(chrome.exitCode===null){
  const done=once(chrome,'exit');
  await send('Browser.close').catch(()=>{});
  const kill=setTimeout(()=>chrome.kill('SIGKILL'),3000);
  await done;clearTimeout(kill);
 }
 await fs.rm(scratch,{recursive:true,force:true,maxRetries:3});
}
