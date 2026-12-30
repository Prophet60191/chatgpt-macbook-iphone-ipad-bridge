// Guarded single-app root-to-existing-folder operation. No personal labels are stored here.
const ELEMENT='element-6066-11e4-a52e-4f735466cecf';
export function validateMovePlan(plan) {
 if(!plan||typeof plan.appLabel!=='string'||typeof plan.destinationFolderLabel!=='string'||
    !plan.appLabel.trim()||!plan.destinationFolderLabel.trim()||plan.appLabel===plan.destinationFolderLabel)
    throw new Error('Configure one explicitly approved source app and distinct destination folder.');
 const destinationHoldMs=plan.destinationHoldMs??4500;
 if(![200,500,1000,4500].includes(destinationHoldMs))throw new Error('Use a verified hold option: 200, 500, 1000, or 4500 ms.');
 return {appLabel:plan.appLabel,destinationFolderLabel:plan.destinationFolderLabel,destinationHoldMs};
}
export function folderDropActions(source,destination,destinationHoldMs=4500) {
 if(![200,500,1000,4500].includes(destinationHoldMs))throw new Error('Unsupported destination hold.');
 if(typeof source!=='string'||typeof destination!=='string'||!source||!destination||source===destination)
    throw new Error('Distinct checked source and destination element references are required.');
 const origin=id=>({[ELEMENT]:id});
 return {actions:[{type:'pointer',id:'finger',parameters:{pointerType:'touch'},actions:[
  {type:'pointerMove',duration:0,origin:origin(source),x:0,y:0},
  {type:'pointerDown',button:0},
  {type:'pause',duration:1000},
  {type:'pointerMove',duration:400,origin:origin(destination),x:0,y:0},
  {type:'pause',duration:destinationHoldMs},
  {type:'pointerUp',button:0}
 ]}]};
}

export async function moveAppIntoFolder({req,session,shot,delay,plan}) {
 const {appLabel,destinationFolderLabel,destinationHoldMs}=validateMovePlan(plan);
 const path='/session/'+session;
 const execute=(script,args=[])=>req('POST',path+'/execute/sync',{script,args});
 const foreground=async()=>{if((await execute('mobile: activeAppInfo')).bundleId!=='com.apple.springboard')throw new Error('Unexpected foreground; no further layout input sent.');};
 const attr=(id,field)=>req('GET',path+'/element/'+id+'/attribute/'+field);
 const elements=(using,value)=>req('POST',path+'/elements',{using,value});
 const select=async(label,folder)=>{
  const found=[];
  for(const match of await elements('accessibility id',label)){
   const id=match[ELEMENT];if(!id)continue;
   const name=await attr(id,'name'),type=await attr(id,'type'),value=await attr(id,'value');
   const count=typeof value==='string'?value.match(/^(\d+) apps?(?:,|$)/):null;
   if(name===label&&type==='XCUIElementTypeIcon'&&Boolean(count)===folder&&await req('GET',path+'/element/'+id+'/displayed'))found.push({id,count:count?Number(count[1]):null});
  }
  return found;
 };
 const unique=async(label,folder)=>{const rows=await select(label,folder);if(rows.length!==1)throw new Error('Expected one exact visible icon of the requested type; no blind action.');return rows[0];};
 const home=async()=>{await foreground();await execute('mobile: pressButton',[{name:'home'}]);await delay(650);};
 await home();
 const initialFolder=await unique(destinationFolderLabel,true);
 await unique(appLabel,false);
 // Deliberately restrict this first reusable version to a single-page destination.
 if(initialFolder.count<1||initialFolder.count>=16)throw new Error('Destination is empty or may fill multiple pages; this pilot is restricted to one page.');
 try {
  await execute('mobile: touchAndHold',[{elementId:initialFolder.id,duration:1.3}]);await delay(600);
  const edit=await elements('accessibility id','com.apple.springboardhome.application-shortcut-item.rearrange-icons');
  if(edit.length!==1||!edit[0][ELEMENT]||await attr(edit[0][ELEMENT],'label')!=='Edit Home Screen')throw new Error('Expected exact native edit action; no drag sent.');
  await req('POST',path+'/element/'+edit[0][ELEMENT]+'/click',{});await delay(700);
  await foreground();
  const [source,destination]=[await unique(appLabel,false),await unique(destinationFolderLabel,true)];
  if(destination.count!==initialFolder.count)throw new Error('Folder count changed before drag; stop.');
  await shot('move-before-drag');
  await req('POST',path+'/actions',folderDropActions(source.id,destination.id,destinationHoldMs));
  await delay(650);await shot('move-after-drag');
  await home();await home();
  if((await select(appLabel,false)).length!==0)throw new Error('App remains visible on Home Screen; insertion not verified.');
  const target=await unique(destinationFolderLabel,true);
  if(target.count!==initialFolder.count+1)throw new Error('Destination app count did not increase by one; inspect layout.');
  await req('POST',path+'/element/'+target.id+'/click',{});await delay(500);await foreground();
  const fields=await elements('class name','XCUIElementTypeTextField');const titles=[];
  for(const f of fields){const id=f[ELEMENT];if(id&&await attr(id,'value')===destinationFolderLabel&&await req('GET',path+'/element/'+id+'/displayed'))titles.push(id);}
  if(titles.length!==1||(await select(appLabel,false)).length!==1)throw new Error('App not verified inside the intended open folder.');
  await shot('move-verified');console.log('Verified existing app inside exact destination folder, including count and root absence.');
 } finally {
  // Never click an unexpected app or dialog. Home action only within verified SpringBoard.
  try{await home();await home();}catch{console.warn('Could not safely restore Home Screen; inspect owner device.');}
 }
}

// A bounded, owner-reviewed element-relative extraction gesture. Geometry depends on
// the current icon placement and display; never assume this offset fits another device.
export function folderExtractionActions(source,offset) {
 if(typeof source!=='string'||!source||!offset||![offset.x,offset.y].every(Number.isInteger)||
    (offset.x===0&&offset.y===0)||Math.abs(offset.x)>500||Math.abs(offset.y)>500)
    throw new Error('A checked element and bounded, nonzero owner-reviewed offset are required.');
 const origin={[ELEMENT]:source};
 return {actions:[{type:'pointer',id:'finger',parameters:{pointerType:'touch'},actions:[
  {type:'pointerMove',duration:0,origin,x:0,y:0},
  {type:'pointerDown',button:0},{type:'pause',duration:1000},
  {type:'pointerMove',duration:500,origin,x:offset.x,y:offset.y},
  {type:'pause',duration:2500},{type:'pointerUp',button:0}
 ]}]};
}

export function validateExtractionPlan(plan) {
 if(!plan||typeof plan.appLabel!=='string'||!plan.appLabel.trim()||
    typeof plan.sourceFolderLabel!=='string'||!plan.sourceFolderLabel.trim()||
    plan.appLabel===plan.sourceFolderLabel||!Array.isArray(plan.offsets)||plan.offsets.length<1||plan.offsets.length>2)
    throw new Error('Specify the exact app, source folder and one or two owner-reviewed offsets.');
 for(const offset of plan.offsets)folderExtractionActions('validation-only',offset);
 return {appLabel:plan.appLabel,sourceFolderLabel:plan.sourceFolderLabel,offsets:plan.offsets.map(({x,y})=>({x,y}))};
}

export async function extractAppFromFolder({req,session,shot,delay,plan}) {
 const {appLabel,sourceFolderLabel,offsets}=validateExtractionPlan(plan);
 const path='/session/'+session;
 const execute=(script,args=[])=>req('POST',path+'/execute/sync',{script,args});
 const foreground=async()=>{if((await execute('mobile: activeAppInfo')).bundleId!=='com.apple.springboard')throw new Error('Unexpected foreground; no further layout input sent.');};
 const attr=(id,field)=>req('GET',path+'/element/'+id+'/attribute/'+field);
 const elements=(using,value)=>req('POST',path+'/elements',{using,value});
 const visible=id=>req('GET',path+'/element/'+id+'/displayed');
 const click=id=>req('POST',path+'/element/'+id+'/click',{});
 const select=async(label,folder)=>{
  const found=[];
  for(const match of await elements('accessibility id',label)){
   const id=match[ELEMENT];if(!id)continue;
   const name=await attr(id,'name'),type=await attr(id,'type'),value=await attr(id,'value');
   const count=typeof value==='string'?value.match(/^(\d+) apps?(?:,|$)/):null;
   if(name===label&&type==='XCUIElementTypeIcon'&&Boolean(count)===folder&&await visible(id))found.push({id,count:count?Number(count[1]):null});
  }return found;
 };
 const unique=async(label,folder)=>{const rows=await select(label,folder);if(rows.length!==1)throw new Error('Expected one exact visible icon.');return rows[0];};
 const sourceTitle=async()=>{
  const fields=await elements('class name','XCUIElementTypeTextField');let n=0;
  for(const f of fields){const id=f[ELEMENT];if(id&&await attr(id,'value')===sourceFolderLabel&&await visible(id))n++;}
  return n===1;
 };
 const home=async()=>{await foreground();await execute('mobile: pressButton',[{name:'home'}]);await delay(650);};
 await home();await home();
 const initial=await unique(sourceFolderLabel,true);
 if(initial.count<2||initial.count>16)throw new Error('Do not empty a folder or assume multi-page geometry.');
 if((await select(appLabel,false)).length!==0)throw new Error('App is already visible at root; no extraction.');
 try {
  await execute('mobile: touchAndHold',[{elementId:initial.id,duration:1.3}]);await delay(600);
  const edit=await elements('accessibility id','com.apple.springboardhome.application-shortcut-item.rearrange-icons');
  if(edit.length!==1||!edit[0][ELEMENT]||await attr(edit[0][ELEMENT],'label')!=='Edit Home Screen')throw new Error('Expected exact edit action.');
  await click(edit[0][ELEMENT]);await delay(700);await foreground();
  await click((await unique(sourceFolderLabel,true)).id);await delay(700);await foreground();
  for(const [i,offset] of offsets.entries()){
   if(!await sourceTitle())throw new Error('Expected source folder title.');
   // Require visible edit-mode controls; do not ever tap them.
   const controls=await elements('accessibility id','DeleteButton');
   let editing=false;for(const el of controls){if(el[ELEMENT]&&await visible(el[ELEMENT])){editing=true;break;}}
   if(!editing)throw new Error('Edit mode not verified; no drag.');
   const app=await unique(appLabel,false);await shot('extract-before-'+(i+1));
   await req('POST',path+'/actions',folderExtractionActions(app.id,offset));await delay(650);await foreground();await shot('extract-after-'+(i+1));
   if(await sourceTitle()){
    // A reorder within the same folder is not an extraction. Reacquire the exact app
    // before any separately reviewed second gesture; never blindly reuse or guess.
    await unique(appLabel,false);continue;
   }
   await home();await home();
   const source=await unique(sourceFolderLabel,true);
   if(source.count!==initial.count-1||(await select(appLabel,false)).length!==1)throw new Error('Source count or root app not verified; inspect layout.');
   await shot('extract-verified');console.log('Verified source folder retained, count decreased by one, app visible at root.');
   return;
  }
  throw new Error('App remains in source folder; extraction not verified. Inspect before any further attempt.');
 } finally {
  try{await home();await home();}catch{console.warn('Could not safely restore Home Screen; inspect owner device.');}
 }
}
