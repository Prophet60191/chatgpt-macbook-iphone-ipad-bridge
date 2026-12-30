import { execFileSync, spawn } from 'node:child_process';
import { X509Certificate } from 'node:crypto';
import { mkdirSync, openSync, closeSync, writeFileSync } from 'node:fs';
import { resolve } from 'node:path';
import { setTimeout as delay } from 'node:timers/promises';
import net from 'node:net';
import { physicalDevice, deviceJSON } from './pilot.mjs';
import { loadConfig } from './config.mjs';
import { moveAppIntoFolder, validateMovePlan, extractAppFromFolder, validateExtractionPlan } from './folder-move.mjs';

const BASE='http://127.0.0.1:4727';
const WDA_PORT=48100;
const folderTest=process.argv[2]==='--owner-confirmed-folder-test';
const inventoryTest=process.argv[2]==='--owner-confirmed-layout-inventory';
const moveTest=process.argv[2]==='--owner-confirmed-move-app';
const extractTest=process.argv[2]==='--owner-confirmed-extract-app';
const registrationTest=process.argv[2]==='--owner-confirmed-register-iphone-runner';
const provisionTest=process.argv[2]==='--owner-confirmed-provision-runner'||registrationTest;
if (process.argv.length !== 3 || !['--owner-confirmed-home-screen','--owner-confirmed-folder-test','--owner-confirmed-layout-inventory','--owner-confirmed-move-app','--owner-confirmed-extract-app','--owner-confirmed-provision-runner','--owner-confirmed-register-iphone-runner'].includes(process.argv[2])) throw new Error('Requires owner confirmation for the exact Home Screen test.');
const config=loadConfig();
if(registrationTest&&config.deviceType!=='iPhone')throw new Error('This explicit registration mode is limited to a separate owner-approved iPhone config.');
if(moveTest)validateMovePlan(config.movePlan);
if(extractTest)validateExtractionPlan(config.extractionPlan);
const folderLabel=config.folderTestLabel;
if(folderTest && (typeof folderLabel!=='string'||!folderLabel.trim()))throw new Error('Confirm a specific harmless folder in local configuration.');
const targets=config.inventoryFolderLabels;
if(inventoryTest && (!Array.isArray(targets)||targets.length<1||targets.length>30||!targets.every(v=>typeof v==='string'&&v.trim())||new Set(targets).size!==targets.length))throw new Error('Provide a unique list of specifically approved folder labels in local config.');
const d=physicalDevice(config);
if(provisionTest&&d.connectionProperties?.transportType!=='wired')throw new Error('Initial signed runner setup requires the owner-confirmed wired device.');
if (d.connectionProperties?.tunnelState!=='connected' || d.deviceProperties?.developerModeStatus!=='enabled') throw new Error('The pinned physical device must be connected and Developer Mode enabled.');
if(config.deviceType==='iPhone'){const lock=deviceJSON(['device','info','lockState','--device',d.identifier]);const display=deviceJSON(['device','info','displays','--device',d.identifier]).displays?.find(v=>v.primary);if(lock.passcodeRequired!==false||lock.unlockedSinceBoot!==true||!['on','activeOn'].includes(display?.backlightState))throw new Error('Unlock the physical iPhone and keep its display awake on Home Screen. Quit iPhone Mirroring before beginning.');}
const valid=execFileSync('security',['find-identity','-v','-p','codesigning'],{encoding:'utf8'});
const certs=(execFileSync('security',['find-certificate','-a','-c','Apple Development','-p'],{encoding:'utf8'}).match(/-----BEGIN CERTIFICATE-----[\s\S]+?-----END CERTIFICATE-----/g)||[]).map(p=>new X509Certificate(p)).filter(c=>valid.includes(c.fingerprint.replaceAll(':','')));
if(certs.length!==1) throw new Error('Exactly one usable development certificate required; choose in Xcode.');
const team=certs[0].subject.match(/\bOU=([A-Z0-9]{10})\b/)?.[1];
if(!team) throw new Error('Could not identify development team; use Xcode signing setup.');
for(const port of [4727,WDA_PORT]) {await new Promise((res,rej)=>{const s=net.createServer();s.once('error',()=>rej(new Error(`Local port ${port} is occupied; no process was disturbed.`)));s.listen({host:'127.0.0.1',port,exclusive:true},()=>s.close(res));});}
const dir=config.stateDir;mkdirSync(dir,{mode:0o700,recursive:true});
const fd=openSync(resolve(dir,`appium-${new Date().toISOString().replaceAll(':','-')}.log`),'wx',0o600);
const server=spawn('./node_modules/.bin/appium',['--address','127.0.0.1','--port','4727','--base-path','/','--log-level','info'],{stdio:['ignore',fd,fd]});closeSync(fd);
let session;
const RUNNER_ID=config.wdaBundleId+'.xctrunner';
async function stopDedicatedRunner() {
 const apps=deviceJSON(['device','info','apps','--device',d.identifier,'--bundle-id',RUNNER_ID]).apps??[];
 if(apps.length===0){console.log('No dedicated runner installed or running.');return;}
 if (apps.length!==1 || !apps[0].url) throw new Error('Cannot verify dedicated runner app path; check manually.');
 const prefix=apps[0].url.replace(/\/$/,'')+'/';
 const rows=()=>deviceJSON(['device','info','processes','--device',d.identifier]).runningProcesses??[];
 const matches=rows().filter(r=>r.executable?.startsWith(prefix) && r.executable.endsWith('/WebDriverAgentRunner-Runner'));
 if(matches.length>1)throw new Error('Ambiguous test-runner process list; stop manually.');
 if(matches.length===1)execFileSync('xcrun',['devicectl','device','process','terminate','--device',d.identifier,'--pid',String(matches[0].processIdentifier),'--wait','--wait-timeout','5'],{stdio:'ignore',timeout:15000});
 for(let attempt=0;attempt<6;attempt++){
  if(!rows().some(r=>r.executable?.startsWith(prefix) && r.executable.endsWith('/WebDriverAgentRunner-Runner'))){console.log('Verified dedicated device runner stopped.');return;}
  await delay(1000);
 }
 throw new Error('Runner still active after bounded recheck; investigate before another session.');
}
async function req(method,path,body,timeout=30000){const r=await fetch(BASE+path,{method,headers:{'Content-Type':'application/json'},body:body?JSON.stringify(body):undefined,signal:AbortSignal.timeout(timeout)});const j=await r.json();if(!r.ok||j.value?.error)throw new Error(`${path}: ${j.value?.error??'HTTP '+r.status}; inspect private pilot log.`);return j.value;}
try {
 let ready=false;for(let i=0;i<20;i++){try{ready=(await req('GET','/status',undefined,1000)).ready;if(ready)break;}catch{}await delay(500);}if(!ready)throw new Error('Local Appium failed to start.');
 const result=await req('POST','/session',{capabilities:{alwaysMatch:{platformName:'iOS','appium:automationName':'XCUITest','appium:udid':d.hardwareProperties.udid,'appium:platformVersion':d.deviceProperties.osVersionNumber,'appium:deviceName':d.hardwareProperties.marketingName,'appium:noReset':true,'appium:fullReset':false,'appium:autoAcceptAlerts':false,'appium:autoDismissAlerts':false,'appium:disableAutomaticScreenshots':true,'appium:forceAppLaunch':false,'appium:shouldTerminateApp':false,'appium:xcodeOrgId':team,'appium:xcodeSigningId':'Apple Development','appium:updatedWDABundleId':config.wdaBundleId,'appium:derivedDataPath':resolve(dir,'wda-build'),'appium:usePrebuiltWDA':!provisionTest,'appium:wdaLocalPort':WDA_PORT,'appium:wdaRemotePort':WDA_PORT,'appium:wdaStartupRetries':1,'appium:wdaLaunchTimeout':provisionTest?180000:90000,'appium:newCommandTimeout':60,'appium:allowProvisioningDeviceRegistration':registrationTest,'appium:showXcodeLog':true},firstMatch:[{}]}},provisionTest?360000:180000);
 session=result.sessionId;if(!session)throw new Error('No Appium session ID.');
 // No taps, swipes or launch actions. Confirm foreground before image capture.
 const active=await req('POST',`/session/${session}/execute/sync`,{script:'mobile: activeAppInfo',args:[]});
 if(active.bundleId!=='com.apple.springboard')throw new Error('Foreground is not Home Screen; stopped without capturing.');
 const stamp=new Date().toISOString().replaceAll(':','-');
 async function shot(label){
  const data=Buffer.from(await req('GET',`/session/${session}/screenshot`),'base64');
  if(!data.subarray(0,8).equals(Buffer.from([137,80,78,71,13,10,26,10])))throw new Error('Expected PNG data; no screenshot saved.');
  writeFileSync(resolve(dir,`${label}-${stamp}.png`),data,{mode:0o600,flag:'wx'});
  console.log(label,'screenshot verified:',data.readUInt32BE(16),'×',data.readUInt32BE(20));
 }
 const findFolder=()=>req('POST',`/session/${session}/elements`,{using:'accessibility id',value:folderLabel});
 await shot('home-before');
 if(moveTest)await moveAppIntoFolder({req,session,shot,delay,plan:config.movePlan});
 if(extractTest)await extractAppFromFolder({req,session,shot,delay,plan:config.extractionPlan});
 if(inventoryTest){
  const report={transport:d.connectionProperties.transportType,home:[],folders:[]};
  const snapshot=async()=>{const xml=await req('GET',`/session/${session}/source`);
   const parsed=execFileSync('python3',['-c',`import xml.etree.ElementTree as E,json,sys
root=E.fromstring(sys.stdin.read()); out=[]
for el in root.iter():
 t=el.tag.split('}')[-1]; a=el.attrib
 if ('Icon' in t or 'PageIndicator' in t or t.endswith('Folder') or t.endswith('TextField')) and a.get('visible','true')=='true':
  item={'type':t}; item.update({k:a[k] for k in ['name','label','value','x','y','width','height'] if k in a});out.append(item)
print(json.dumps(out))`],{input:xml,encoding:'utf8',maxBuffer:300000});return JSON.parse(parsed);};
  report.home=await snapshot();
  for(const [i,label] of targets.entries()){
   const info={folder:label,pages:[],verifiedClosed:false};report.folders.push(info);
   const matches=await req('POST',`/session/${session}/elements`,{using:'accessibility id',value:label});
   const candidates=[];
   for(const match of matches){const id=match['element-6066-11e4-a52e-4f735466cecf'];if(!id)continue;const name=await req('GET',`/session/${session}/element/${id}/attribute/name`);const type=await req('GET',`/session/${session}/element/${id}/attribute/type`);const value=await req('GET',`/session/${session}/element/${id}/attribute/value`);if(name===label&&type==='XCUIElementTypeIcon'&&typeof value==='string'&&/^\d+ apps?(?:,|$)/.test(value))candidates.push(id);}
   if(candidates.length!==1){info.error='Expected one verified folder icon; no tap sent.';continue;}
   const el=candidates[0];
   await req('POST',`/session/${session}/element/${el}/click`,{});
   try{await delay(650);const now=await req('POST',`/session/${session}/execute/sync`,{script:'mobile: activeAppInfo',args:[]});if(now.bundleId!=='com.apple.springboard')throw new Error('Unexpected app foreground; stop layout inventory.');
    let page=await snapshot();
    if(!page.some(e=>e.type.endsWith('TextField')&&e.value===label))throw new Error('Folder title mismatch; stop.');
    info.pages.push(page);await shot('layout-folder-'+(i+1)+'-page-1');
    const pageInfo=(items)=>items.find(e=>e.type.endsWith('PageIndicator'))?.value?.match(/Page (\d+) of (\d+)/);
    let indicator=pageInfo(page);
    for(let n=2;indicator && n<=Number(indicator[2])&&n<=10;n++){
     await req('POST',`/session/${session}/execute/sync`,{script:'mobile: swipe',args:[{direction:'left'}]});await delay(750);page=await snapshot();indicator=pageInfo(page);
     if(!page.some(e=>e.type.endsWith('TextField')&&e.value===label)||!indicator||Number(indicator[1])!==n){info.error='Folder page transition failed verification; stopped pagination.';break;}
     info.pages.push(page);await shot('layout-folder-'+(i+1)+'-page-'+n);
    }
   }finally{const current=await req('POST',`/session/${session}/execute/sync`,{script:'mobile: activeAppInfo',args:[]});if(current.bundleId==='com.apple.springboard'){await req('POST',`/session/${session}/execute/sync`,{script:'mobile: pressButton',args:[{name:'home'}]});await delay(650);info.verifiedClosed=true;}}
  }
  await shot('layout-home-after');writeFileSync(resolve(dir,`layout-inventory-${stamp}.json`),JSON.stringify(report,null,2),{mode:0o600,flag:'wx'});console.log('Folder inventory recorded in owner-only external state; attempted',report.folders.length,'folders.');
 }
 if(folderTest){
  const matches=await findFolder();
  if(matches.length!==1)throw new Error(`Expected one exact approved folder; found ${matches.length}. No tap sent.`);
  const key='element-6066-11e4-a52e-4f735466cecf';const element=matches[0][key];
  if(!element)throw new Error('Folder element lacks a valid ID.');
  const label=await req('GET',`/session/${session}/element/${element}/attribute/label`);
  const name=await req('GET',`/session/${session}/element/${element}/attribute/name`);
  const rect=await req('GET',`/session/${session}/element/${element}/rect`);
  if(![label,name].includes(folderLabel) || !rect || rect.x<0 || rect.y<0 || rect.width<=0 || rect.height<=0)throw new Error('Exact visible folder not confirmed.');
  let clicked=false;
  try {
   await req('POST',`/session/${session}/element/${element}/click`,{});clicked=true;
   await delay(1000);
   const now=await req('POST',`/session/${session}/execute/sync`,{script:'mobile: activeAppInfo',args:[]});if(now.bundleId!=='com.apple.springboard')throw new Error('Unexpected foreground app; stop without capture.');
   await shot('folder-open');
  } finally {
   if(clicked){const now=await req('POST',`/session/${session}/execute/sync`,{script:'mobile: activeAppInfo',args:[]});if(now.bundleId==='com.apple.springboard'){await req('POST',`/session/${session}/execute/sync`,{script:'mobile: pressButton',args:[{name:'home'}]});await delay(1000);await shot('home-after');}else console.warn('Folder did not remain in SpringBoard; no further input sent.');}
  }
  console.log('Folder tap and return completed; visually inspect before/open/after.');
 }

} finally {
 if(session){try{await req('DELETE',`/session/${session}`,undefined,15000);}catch{console.warn('Session end could not be verified; inspect local pilot state.');}}
 server.kill('SIGTERM');await Promise.race([new Promise(res=>server.once('exit',res)),delay(5000)]);if(server.exitCode===null&&server.signalCode===null){server.kill('SIGKILL');await new Promise(res=>server.once('exit',res));}
 await stopDedicatedRunner();
}
