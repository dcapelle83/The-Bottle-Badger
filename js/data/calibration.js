const bbCalKey='bb-character-calibration-v1';const bbCalDefaults={"walk":{"scale":1.15,"sequences":{"side":[1,2,4,6],"front":[3,3,2,4],"back":[1,-1,2,6]}},"idle":{"scale":1.08},"dig":{"sequences":{"side":[1,2,3,4]},"scale":1.04},"rake":{"scale":1.09,"sequences":{"side":[1,2,3,4]}},"trowel":{"scale":1.03},"climb":{"scale":1.61,"sequences":{"side":[1,3,2],"back":[1,2,3]}},"wade":{"scale":1},"fish":{"scale":1,"sequences":{"side":[1,2,3,4,5,6],"front":[1,2,3,4],"back":[1,2,3,4]}},"search":{"scale":1},"flashlight":{"scale":1.05},"lantern":{"scale":1.07},"probe":{"scale":1.41}};function bbCalMerge(a,b){let c={...a};for(let [k,v] of Object.entries(b||{}))c[k]=v&&typeof v==='object'&&!Array.isArray(v)?bbCalMerge(c[k]||{},v):v;return c}let bbCal=bbCalMerge({},bbCalDefaults);try{bbCal=bbCalMerge(bbCal,JSON.parse(localStorage.getItem(bbCalKey)||'{}'));if(!localStorage.getItem('bb-cal-fish-back-v3')){bbCal.fish=bbCalMerge(bbCal.fish,bbCalDefaults.fish);bbCal.walk.sequences.back=bbCalDefaults.walk.sequences.back.slice();localStorage.setItem(bbCalKey,JSON.stringify(bbCal));localStorage.setItem('bb-cal-fish-back-v3','1')}if(!localStorage.getItem('bb-cal-fish-search-v5')){bbCal.fish=JSON.parse(JSON.stringify(bbCalDefaults.fish));bbCal.wade=JSON.parse(JSON.stringify(bbCalDefaults.wade));bbCal.search=JSON.parse(JSON.stringify(bbCalDefaults.search));localStorage.setItem(bbCalKey,JSON.stringify(bbCal));localStorage.setItem('bb-cal-fish-search-v5','1')}if(!localStorage.getItem('bb-cal-probe-v4')){bbCal.probe={...bbCal.probe,scale:1.41};localStorage.setItem(bbCalKey,JSON.stringify(bbCal));localStorage.setItem('bb-cal-probe-v4','1')}}catch(e){}
function bbSeq(p,n,d='side'){let a=bbCal[p]?.sequences?.[d];return Array.isArray(a)&&a.length?a.filter(v=>Number.isInteger(v)&&v!==0&&(Math.abs(v)<=n||!!bbCal[p]?.imports?.[Math.abs(v)])).length?a.filter(v=>Number.isInteger(v)&&v!==0&&(Math.abs(v)<=n||!!bbCal[p]?.imports?.[Math.abs(v)])):Array.from({length:n},(_,i)=>i+1):Array.from({length:n},(_,i)=>i+1)}function bbImported(p,i){return bbCal[p]?.imports?.[Math.abs(i)]}function bbFrame(p,n,i,d='side'){let a=bbSeq(p,n,d);return a[((i-1)%a.length+a.length)%a.length]}function bbCalPose(n){return n.replace(/^rail-/,'').replace(/^player-/,'').replace(/-(north|south|east|west|front|back|side|left).*$/,'').replace(/-\d+$/,'').replace(/\.png$/,'')}
// Per-scene character sizes. Values multiply the original character size in that scene.
// Saved overrides live in bbCal.scenes, so Character Calibration saves and exports them together.
const bbPlayerScenes={};
function bbAddPlayerScenes(group,rows){for(const [id,name,bg,w=600,h=480,base=60] of rows)bbPlayerScenes[id]={id,group,name,bg,w,h,base}}
bbAddPlayerScenes('Old Farm and barn',[
 ['old-farm','Old Farm — Yard','@old-farm',500,500,62],
 ['barn','Old Farm — Barn','@barn',600,480,60],
 ['barn-loft','Old Farm — Hayloft','@barn-loft',600,480,60],
 ['barn-ledge','Old Farm — Barn Exterior Ledge','barn_exterior_ledge.jpg',600,480,60],
 ['barn-roof','Old Farm — Barn Roof','barn_roof.jpg',600,480,60],
 ['old-farm-shed','Old Farm — Shed','shed-dig-floor.jpg',500,500,62],
 ['old-farm-dig','Old Farm — Privy Excavation','@excavation',500,500,55],
 ['shed-dig','Old Farm — Shed Excavation','@shed-dig',500,500,55],
 ['privy','Farm Dig — Privy','@privy',500,500,62],
 ['river-privy','Badger River — Privy','@privy',500,500,62],
 ['brewery-privy','Brewery — Privy Yard','@privy',500,500,62],
 ['odd-jobs-privy','Odd Jobs — Privy Yard','@privy',500,500,62],
 ['privy-dig','Privy Excavation','@excavation',500,500,55]
]);
bbAddPlayerScenes('Trails and dig sites',[
 ['river-trail','River trail','river-trail-painted.jpg',480,650,60],
 ['river-dump','River dump','river-dump-painted-v4.jpg',480,853,60],
 ['rail','Rail picking','rail-picking-painted.jpg',600,480,60],
 ['field','Peter’s field','field-raking-map.jpg',600,480,60],
 ['dump','Dump Dig','dump-map.png',550,500,58],
 ['rail-dump','Railroad Dump','dump-map.png',550,500,58],
 ['old-town-dump','Old Town Dump','dump-map.png',550,500,58],
 ['quarry-dig','Quarry Dig','quarry-dig-map.jpg',550,500,58],
 ['wood-job','Odd Jobs — Yard','odd-jobs-background.jpg',500,500,48],
 ['wood-job-inside','Odd Jobs — Interior','@wood-inside',500,500,48],
 ['dive-river','River Dive (hands)','quarry-floor-2.png',480,600,60],
 ['dive-lake','Lake Dive (hands)','quarry-floor-1.png',480,600,60],
 ['dive-quarry','Quarry Dive (hands)','quarry-floor-3.png',480,600,60]
]);
bbAddPlayerScenes('Brewery',[
 ['Main floor','brewery-main-floor.jpg'],['Upper floor','brewery-main-floor.jpg'],['Cellar','brewery-cellar.jpg'],['West storage','brewery-cellar-room-1.jpg'],['North storage','brewery-cellar-room-2.jpg'],['East storage','brewery-cellar-room-3.jpg'],['Rear yard','brewery-rear-yard.jpg'],['East hallway','brewery-east-connected-map.jpg'],['Bottle room','brewery-bottle-room.jpg'],['Barrel room','brewery-barrel-room.jpg'],['Collapsed storeroom','brewery-collapsed-storeroom.jpg']
].map(([name,bg],i)=>['brewery-'+i,'Brewery — '+name,bg,600,480,60]));
const bbPlayerSceneDefaults={"barn":1.95,"barn-loft":1.7,"old-farm-shed":1.5,"wood-job-inside":1.7,"brewery-10":1.4,"brewery-8":1.2,"brewery-6":1.2,"brewery-5":1.4,"brewery-4":1.4,"brewery-3":1.4,"brewery-2":1.1,"brewery-1":1.1,"quarry-dig":1.2,"old-town-dump":1.6,"field":1.2,"rail":1.2,"river-dump":1.2,"privy-dig":1.7,"brewery-7":1.4,"river-trail":1,"brewery-privy":1.2};
function bbDefaultPlayerSceneScale(id){return bbPlayerSceneDefaults[id]||1}
function bbScenePlayerScale(id){const v=Number(bbCal.scenes?.[id]?.scale);return Number.isFinite(v)&&v>0?v:bbDefaultPlayerSceneScale(id)}
function bbCanvasPlayerScale(ctx){const id=ctx.canvas?.dataset?.bbPlayerScene;return id&&bbPlayerScenes[id]?bbScenePlayerScale(id):1}
function bbCurrentPlayerCanvas(){return [...document.querySelectorAll('canvas[data-bb-player-scene]')].filter(c=>!c.hasAttribute('data-bb-calibration-preview')&&c.getClientRects().length>0).at(-1)||null}
function bbScaledPlayerArt(ctx,x,y,fn){const k=bbCanvasPlayerScale(ctx);if(k===1)return fn();ctx.save();try{ctx.translate(x,y);ctx.scale(k,k);ctx.translate(-x,-y);return fn()}finally{ctx.restore()}}
function bbCalibrationExport(){const scenes={...(bbCal.scenes||{})};for(const id of Object.keys(bbPlayerScenes))scenes[id]={...(scenes[id]||{}),scale:bbScenePlayerScale(id),climbOffset:bbSceneClimbOffset(id)};return {...bbCal,scenes}}

const bbArtCenters=new WeakMap();
function bbArtCenter(im,pole=false){
 if(bbArtCenters.has(im))return bbArtCenters.get(im);
 const w=im.naturalWidth||im.width,h=im.naturalHeight||im.height;
 if(!w||!h)return .5;
 let center=.5;
 try{
  const c=document.createElement('canvas');c.width=w;c.height=h;
  const g=c.getContext('2d',{willReadFrequently:true});g.drawImage(im,0,0);
  const d=g.getImageData(0,0,w,h).data;
  if(pole){
   const values=[];
   for(let y=Math.floor(h*.45);y<Math.floor(h*.85);y++){
    let l=-1,r=-1;
    for(let x=Math.floor(w*.3);x<Math.ceil(w*.7);x++)if(d[(y*w+x)*4+3]>100){if(l<0)l=x;r=x}
    if(l>=0)values.push((l+r+1)/2/w);
   }
   values.sort((a,b)=>a-b);
   if(values.length)center=values[Math.floor(values.length/2)];
  }else{
   let l=w,r=-1;
   for(let y=0;y<h;y++)for(let x=0;x<w;x++)if(d[(y*w+x)*4+3]>32){if(x<l)l=x;if(x>r)r=x}
   if(r>=l)center=(l+r+1)/2/w;
  }
 }catch(e){center=.5}
 bbArtCenters.set(im,center);
 return center;
}
function bbPoleCenter(p,im,width){
 if(!im)return p.x;
 if(im.tagName!=='CANVAS'&&(!im.complete||!im.naturalWidth))return p.x;
 return p.x-width/2+width*bbArtCenter(im,true);
}
function bbSceneClimbOffset(id){
 const o=bbCal.scenes?.[id]?.climbOffset||{};
 return {x:Number.isFinite(Number(o.x))?Number(o.x):0,y:Number.isFinite(Number(o.y))?Number(o.y):0};
}
function bbCalDraw(ctx,im,n,x,y,w,h,d='side',slot=0,flip=false,centerClimb=false){let pose=bbCalPose(n),c=bbCal[pose]||{},a=c.frames?.[d]?.[slot]||{},k=(Number(c.scale)||1)*(Number(a.scale)||1),ox=(Number(c.x)||0)+(Number(a.x)||0),oy=(Number(c.y)||0)+(Number(a.y)||0);if(typeof bbTrackScenePlayer==='function')bbTrackScenePlayer(ctx,x+w/2,y+h);ctx.save();ctx.translate(x+w/2+ox,y+h+oy);if(flip)ctx.scale(-1,1);k*=bbCanvasPlayerScale(ctx);const shift=centerClimb?(.5-bbArtCenter(im))*w*k:0;ctx.drawImage(im,-w*k/2+shift,-h*k,w*k,h*k);ctx.restore()}
function bbShowCalibrationExport(){
 document.getElementById('bb-cal-export')?.remove();
 const text=JSON.stringify(bbCalibrationExport(),null,2);
 const overlay=document.createElement('div');overlay.id='bb-cal-export';
 overlay.setAttribute('role','dialog');overlay.setAttribute('aria-modal','true');overlay.setAttribute('aria-label','Export character calibration');
 overlay.style.cssText='position:fixed;inset:0;z-index:100000;background:#000a;display:flex;align-items:center;justify-content:center;padding:12px;box-sizing:border-box;touch-action:pan-y';
 const box=document.createElement('div');
 box.style.cssText='width:100%;max-width:560px;max-height:100%;overflow:auto;box-sizing:border-box;background:#21180f;color:#f4dfb5;border:1px solid #b59662;border-radius:8px;padding:12px;display:flex;flex-direction:column;gap:8px';
 const heading=document.createElement('h3');heading.textContent='Export character calibration';heading.style.margin='0';
 const message=document.createElement('div');message.setAttribute('role','status');message.style.cssText='font-size:14px';
 message.textContent='Copy this JSON and paste it into your chat, or download it as a file.';
 const ta=document.createElement('textarea');ta.id='bb-cal-export-text';ta.readOnly=true;ta.value=text;ta.spellcheck=false;
 ta.setAttribute('aria-label','Character calibration JSON');
 ta.style.cssText='box-sizing:border-box;width:100%;height:45vh;min-height:160px;position:static;background:#fff;color:#111;font:16px monospace;padding:8px;user-select:text;-webkit-user-select:text;touch-action:pan-y;resize:vertical';
 function add(parent,label,fn){
   const b=document.createElement('button');b.type='button';b.textContent=label;b.dataset.fixedIcon='1';
   b.style.cssText='position:static;padding:11px 10px;touch-action:manipulation';b.onclick=fn;parent.append(b);return b;
 }
 function selectAll(){ta.focus({preventScroll:true});ta.select();ta.setSelectionRange(0,ta.value.length)}
 const actions=document.createElement('div');actions.style.cssText='display:flex;flex-wrap:wrap;gap:6px';
 add(actions,'Copy to clipboard',async()=>{
   let copied=false;
   try{if(navigator.clipboard&&navigator.clipboard.writeText){await navigator.clipboard.writeText(text);copied=true}}catch(e){}
   if(!copied){selectAll();try{copied=document.execCommand('copy')}catch(e){}}
   message.textContent=copied?'Calibration copied. Paste it into your chat.':'Automatic copy is unavailable here. The text is selected; touch and hold it to copy.';
   if(!copied)selectAll();
 });
 add(actions,'Select all',selectAll);
 add(actions,'Download JSON file',()=>{
   try{
     const a=document.createElement('a'),url=URL.createObjectURL(new Blob([text],{type:'application/json'}));
     a.href=url;a.download='bottle-badger-character-calibration.json';
     document.body.append(a);a.click();a.remove();
     setTimeout(()=>URL.revokeObjectURL(url),60000);
   }catch(e){message.textContent='Download is unavailable here. Copy the text instead.'}
 });
 add(actions,'Close export',()=>overlay.remove());
 box.append(heading,actions,message,ta);overlay.append(box);document.body.append(overlay);
}
function bbCalibrationPanel(initialScene){if(!developerMode)return;let root=document.createElement('div');root.style.cssText='position:fixed;inset:0;z-index:9999;background:#21180f;color:#f4dfb5;display:flex;flex-direction:column;padding:12px;gap:8px;overflow:auto;touch-action:pan-y';document.body.append(root);let title=document.createElement('h3');title.textContent='Character calibration';root.append(title);let select=document.createElement('select'),dir=document.createElement('select');let counts={walk:6,idle:1,dig:5,rake:5,trowel:4,climb:5,wade:4,fish:6,search:4,flashlight:4,lantern:4,probe:8,axe:8,saw:8,prune:8};for(let k of Object.keys(counts))select.add(new Option(k,k));for(let k of ['side','front','back'])dir.add(new Option(k,k));root.id='bb-character-calibration';
let scene=document.createElement('select');scene.id='bb-cal-scene';scene.setAttribute('aria-label','Scene');scene.style.cssText='width:100%;padding:8px;font-size:16px;position:static';
let groups={};
for(let def of Object.values(bbPlayerScenes)){if(!groups[def.group]){groups[def.group]=document.createElement('optgroup');groups[def.group].label=def.group;scene.append(groups[def.group])}groups[def.group].append(new Option(def.name,def.id))}
const currentScene=typeof initialScene==='string'&&bbPlayerScenes[initialScene]?initialScene:bbCurrentPlayerCanvas()?.dataset.bbPlayerScene;
scene.value=currentScene&&bbPlayerScenes[currentScene]?currentScene:'river-trail';
let sceneBox=document.createElement('div');sceneBox.style.cssText='display:flex;flex-direction:column;gap:5px;flex:none;padding:8px;border:1px solid #a88;border-radius:6px';
let sceneTitle=document.createElement('label');sceneTitle.htmlFor='bb-cal-scene';sceneTitle.textContent='Scene';
let sizeLabel=document.createElement('label');sizeLabel.htmlFor='bb-cal-scene-size';
let sizeValue=document.createElement('span');sizeLabel.append(document.createTextNode('Character size in this scene '),sizeValue);
let sizeRow=document.createElement('div');sizeRow.style.cssText='display:flex;align-items:center;gap:8px';
let sizeInput=document.createElement('input');sizeInput.type='range';sizeInput.id='bb-cal-scene-size';sizeInput.min='.4';sizeInput.max='3';sizeInput.step='.05';sizeInput.style.cssText='flex:1;min-width:0;width:100%;position:static';
function sizeButton(text,label,fn){let b=document.createElement('button');b.type='button';b.textContent=text;b.title=label;b.setAttribute('aria-label',label);b.dataset.fixedIcon='1';b.style.cssText='position:static;padding:8px 10px;min-width:40px';b.onclick=fn;return b}
function syncScene(){let id=scene.value,k=bbScenePlayerScale(id);sizeInput.value=k;sizeValue.textContent=Math.round(k*100)+'%'+(k===bbDefaultPlayerSceneScale(id)?' (default)':'');if(typeof syncClimb==='function')syncClimb();}
function setSceneSize(k){k=Math.round(Math.max(.4,Math.min(3,k))*100)/100;(bbCal.scenes||={})[scene.value]={...(bbCal.scenes?.[scene.value]||{}),scale:k};syncScene()}
sizeInput.oninput=()=>setSceneSize(Number(sizeInput.value));
sizeRow.append(sizeButton('−','Make character smaller',()=>setSceneSize(bbScenePlayerScale(scene.value)-.1)),sizeInput,sizeButton('+','Make character larger',()=>setSceneSize(bbScenePlayerScale(scene.value)+.1)),sizeButton('Reset','Reset this scene to its default size',()=>{if(bbCal.scenes?.[scene.value]){delete bbCal.scenes[scene.value].scale;if(!Object.keys(bbCal.scenes[scene.value]).length)delete bbCal.scenes[scene.value]}syncScene()}));
let sceneHint=document.createElement('div');sceneHint.style.cssText='font-size:12px';sceneHint.textContent='Changes every animation in the selected scene. Tap Save to keep changes.';
sceneBox.append(sceneTitle,scene,sizeLabel,sizeRow,sceneHint);title.after(sceneBox);
let climbBox=document.createElement('div');climbBox.id='bb-cal-climb-offset';climbBox.style.cssText='display:flex;flex-direction:column;gap:5px;border-top:1px solid #665;padding-top:6px';
let climbTitle=document.createElement('div');climbTitle.textContent='Climb offset in this scene';
climbBox.append(climbTitle);
let climbValues={};
for(const axis of ['x','y']){
 let line=document.createElement('div');line.style.cssText='display:flex;align-items:center;gap:6px';
 let value=document.createElement('span');value.id='bb-cal-climb-'+axis;value.style.cssText='width:68px;flex:none';
 climbValues[axis]=value;
 let minus=sizeButton(axis==='x'?'← Left':'↑ Up',axis==='x'?'Move climb left':'Move climb up',()=>nudgeClimb(axis,-2));
 let plus=sizeButton(axis==='x'?'Right →':'↓ Down',axis==='x'?'Move climb right':'Move climb down',()=>nudgeClimb(axis,2));
 for(const b of [minus,plus])b.style.cssText+=';flex:1;padding:9px 6px;touch-action:manipulation';
 line.append(value,minus,plus);climbBox.append(line);
}
function syncClimb(){
 const o=bbSceneClimbOffset(scene.value);
 climbValues.x.textContent='X: '+o.x;
 climbValues.y.textContent='Y: '+o.y;
}
function writeClimb(o){
 const scenes=bbCal.scenes||={};
 scenes[scene.value]={...(scenes[scene.value]||{}),climbOffset:{x:o.x,y:o.y}};
 syncClimb();
 if(typeof sync==='function'){
   if(select.value!=='climb')select.value='climb';
   sync();
 }
}
function nudgeClimb(axis,delta){
 const o=bbSceneClimbOffset(scene.value);
 o[axis]=Math.max(-120,Math.min(120,o[axis]+delta));
 writeClimb(o);
}
climbBox.append(sizeButton('Reset climb offset','Reset climb offset in this scene',()=>writeClimb({x:0,y:0})));
sceneHint.before(climbBox);
syncClimb();

let animTitle=document.createElement('div');animTitle.textContent='Animation adjustments (all scenes)';animTitle.style.cssText='flex:none';
root.append(animTitle,select,dir);
scene.onchange=syncScene;syncScene();
let backgrounds=new Map();let cv=document.createElement('canvas');cv.width=480;cv.height=240;cv.style.cssText='width:100%;height:auto;max-height:38vh;aspect-ratio:2/1;object-fit:contain;background:#626b48';cv.id='bb-cal-preview';cv.dataset.bbCalibrationPreview='1';cv.style.flex='none';sceneBox.after(cv);let ctx=cv.getContext('2d'),playing=true,frame=1,alive=true;let controls={};function field(key,min,max,step,def){let label=document.createElement('label'),input=document.createElement('input');input.type='range';input.min=min;input.max=max;input.step=step;input.value=def;input.style.width='100%';let val=document.createElement('span');label.append(document.createTextNode(key+' '),val,input);root.append(label);controls[key]={input,val,def};input.oninput=()=>{let c=bbCal[select.value]||={};c[key]=Number(input.value);val.textContent=input.value}}field('scale',.4,2,.01,1);field('x',-80,80,1,0);field('y',-80,80,1,0);function sync(){for(let [k,v] of Object.entries(controls)){v.input.value=bbCal[select.value]?.[k]??v.def;v.val.textContent=v.input.value}frame=1}select.onchange=sync;dir.onchange=sync;sync();let row=document.createElement('div');row.style.cssText='display:flex;flex-wrap:wrap;gap:6px';root.append(row);function button(t,fn){let b=document.createElement('button');b.textContent=t;b.style.cssText='position:static;padding:9px';b.onclick=fn;row.append(b);return b}let status=document.createElement('span');root.append(status);button('Play / pause',()=>playing=!playing);button('Previous',()=>{playing=false;frame=Math.max(1,frame-1)});button('Next',()=>{playing=false;frame=frame%bbSeq(select.value,counts[select.value],dir.value).length+1});function editSeq(fn){playing=false;let p=select.value,d=dir.value,a=bbSeq(p,counts[p],d).slice();fn(a);if(!a.length)return;let c=bbCal[p]||={};(c.sequences||={})[d]=a;frame=Math.max(1,Math.min(frame,a.length))}button('Remove frame',()=>editSeq(a=>{if(a.length>1)a.splice(frame-1,1)}));button('Duplicate frame',()=>editSeq(a=>a.splice(frame,0,a[frame-1])));let importInput=document.createElement('input');importInput.type='file';importInput.accept='image/*';importInput.style.cssText='display:block;width:100%;position:static';let importLabel=document.createElement('label');importLabel.textContent='Import frame from Files or Photos';importLabel.append(importInput);root.insertBefore(importLabel,row);importInput.onchange=()=>{playing=false;let file=importInput.files?.[0];if(!file)return;let p=select.value,d=dir.value,at=frame,reader=new FileReader();status.textContent='Reading '+file.name+'…';reader.onerror=()=>status.textContent='Could not read image. Try a PNG from Files.';reader.onload=()=>{let im=new Image();im.onerror=()=>status.textContent='Image format could not be decoded. Try PNG or WebP.';im.onload=()=>{try{let cv=document.createElement('canvas'),k=Math.min(1,512/Math.max(im.naturalWidth,im.naturalHeight));cv.width=Math.max(1,Math.round(im.naturalWidth*k));cv.height=Math.max(1,Math.round(im.naturalHeight*k));cv.getContext('2d').drawImage(im,0,0,cv.width,cv.height);let data=cv.toDataURL('image/png'),c=bbCal[p]||={},imports=c.imports||={},id=Math.max(100,...Object.keys(imports).map(Number))+1;imports[id]=data;let a=bbSeq(p,counts[p],d).slice();at=Math.min(at,a.length);a.splice(at,0,id);(c.sequences||={})[d]=a;if(select.value===p&&dir.value===d){playing=false;frame=at+1}status.textContent='Imported '+file.name+' · frame '+(at+1)+' of '+a.length+'. Save or export.';importInput.value=''}catch(e){status.textContent='Import failed: '+e.message}};im.src=reader.result};reader.readAsDataURL(file)};button('Import frame',()=>{playing=false;importInput.click()});button('Add mirrored frame',()=>editSeq(a=>a.splice(frame,0,-a[frame-1])));button('Adjust this frame',()=>{playing=false;let p=select.value,d=dir.value,c=bbCal[p]||={},a=((c.frames||={})[d]||={})[frame]||={};let panel=document.createElement('div');panel.style.cssText='padding:8px;border:1px solid #a88;display:grid;gap:6px';root.insertBefore(panel,row);for(let [key,min,max,step,def] of [['scale',.4,2,.01,1],['x',-80,80,1,0],['y',-80,80,1,0]]){let l=document.createElement('label'),v=document.createElement('span'),inp=document.createElement('input');inp.type='range';inp.min=min;inp.max=max;inp.step=step;inp.value=a[key]??def;inp.style.width='100%';v.textContent=inp.value;l.append('Frame '+frame+' '+key+' ',v,inp);panel.append(l);inp.oninput=()=>{a[key]=Number(inp.value);v.textContent=inp.value}}let done=document.createElement('button');done.textContent='Done adjusting frame';done.onclick=()=>panel.remove();panel.append(done)});button('Move earlier',()=>editSeq(a=>{if(frame>1){[a[frame-2],a[frame-1]]=[a[frame-1],a[frame-2]];frame--}}));button('Move later',()=>editSeq(a=>{if(frame<a.length){[a[frame],a[frame-1]]=[a[frame-1],a[frame]];frame++}}));button('Restore frames',()=>{let c=bbCal[select.value];if(c?.sequences)delete c.sequences[dir.value];frame=1});button('Reset action',()=>{delete bbCal[select.value];sync()});let saveCalibration=button('Save',()=>{try{localStorage.setItem(bbCalKey,JSON.stringify(bbCal));status.textContent='Calibration saved on this device.'}catch(e){status.textContent='Device storage full. Export JSON to preserve your frames.'}});button('Export JSON',()=>bbShowCalibrationExport());let quickSave=sizeButton('Save','Save character calibration',()=>saveCalibration.click());sceneHint.after(quickSave);quickSave.style.width='100%';button('Close',()=>{alive=false;document.getElementById('bb-cal-export')?.remove();root.remove()});function tick(t){if(!alive)return;let pose=select.value,d=dir.value,n=counts[pose],seq=bbSeq(pose,n,d);if(playing)frame=1+Math.floor(t/150)%seq.length;frame=Math.min(frame,seq.length);let base=pose==='idle'?'walk':pose, directional=['walk','dig','wade','fish','search','flashlight','lantern'].includes(base),suffix=directional&&(d!=='side'||['wade','fish','search','flashlight','lantern'].includes(base))?d+'-':'',key=bbImported(pose,seq[frame-1])||'rail-'+base+'-'+suffix+Math.abs(seq[frame-1]);let im=bbPlayerFrames.get(key);if(!im){im=new Image();im.src=bbFrameSrc(key);bbPlayerFrames.set(key,im)}cv.dataset.bbPlayerScene=scene.value;
ctx.fillStyle='#626b48';ctx.fillRect(0,0,480,240);
const def=bbPlayerScenes[scene.value];
function previewImage(src,x,y,w,h){let bg=backgrounds.get(src);if(!bg){bg=new Image();bg.src=src;backgrounds.set(src,bg)}if(bg.complete&&bg.naturalWidth)ctx.drawImage(bg,x,y,w,h)}
const previewScale=Math.max(480/def.w,240/def.h);
ctx.save();ctx.beginPath();ctx.rect(0,0,480,240);ctx.clip();
const previewTop=['@barn','@barn-loft','@wood-inside','shed-dig-floor.jpg','barn_roof.jpg','barn_exterior_ledge.jpg'].includes(def.bg)?0:(240-def.h*previewScale)/2;
ctx.translate((480-def.w*previewScale)/2,previewTop);ctx.scale(previewScale,previewScale);
if(def.bg.startsWith('@')){
 ctx.fillStyle=def.bg.includes('excavation')||def.bg==='@shed-dig'?'#352418':'#5b4930';ctx.fillRect(0,0,def.w,def.h);
 if(def.bg==='@barn'||def.bg==='@barn-loft'){
  const loft=def.bg==='@barn-loft';
  for(let i=0;i<4;i++)for(let j=0;j<3;j++)previewImage('barn-floor.png',i*150,100+j*127,150,128);
  for(let i=0;i<4;i++)previewImage('barn-wall-panel.png',i*150,0,150,120);
  previewImage('barn-wall-window.png',240,0,120,110);
  previewImage('barn-barrel.png',loft?425:205,loft?35:85,loft?50:55,loft?85:70);
  if(!loft){previewImage('barn-shelf.png',30,55,105,90);previewImage('barn-ladder.png',530,35,45,125);previewImage('barn-milk-case-full.png',345,75,90,65)}
  previewImage('barn-hay-large.png',35,245,96,55);previewImage('barn-hay-large.png',430,245,96,55);
 }else if(def.bg==='@wood-inside'){
  previewImage('barn-floor.png',0,0,500,500);previewImage('barn-wall-panel.png',0,0,500,100);previewImage('barn-shelf.png',190,65,120,115);previewImage('barn-crate-wood.png',65,110,70,65);previewImage('barn-barrel.png',400,80,55,85);
 }else if(def.bg==='@excavation'||def.bg==='@shed-dig'){
  previewImage(def.bg==='@shed-dig'?'shed-dig-pit.jpg':'excavation-background.jpg',0,0,500,165);
  for(let r=0;r<7;r++)previewImage('excavation-fill-'+r%4+'.png',0,165+r*335/7,500,335/7+1);
 }else{
  for(let i=0;i<100;i++)previewImage('privy-terrain-'+(def.bg==='@old-farm'?(i%11===0?1:0):(i%3))+'.png',i%10*50,Math.floor(i/10)*50,51,51);
  if(def.bg==='@old-farm'){previewImage('assets/extracted/old-farm-barn-inline.png',12.5,72.5,185,155);previewImage('privy-shed-2.png',307.5,114,95,82)}
  else{previewImage('privy-shed-2.png',50,37.5,110,95);previewImage('privy-tree-1.png',357.5,40,125,120)}
  previewImage('privy-barrel.png',227,150,30,38);
 }
}else if(scene.value==='barn-ledge'){ctx.save();ctx.translate(def.w,0);ctx.scale(-1,1);previewImage(def.bg,0,0,def.w,def.h);ctx.restore()}
else previewImage(def.bg,0,0,def.w,def.h);
ctx.restore();
let ref=bbPlayerFrames.get('rail-walk-1');if(!ref){ref=new Image();ref.src='rail-walk-1.webp';bbPlayerFrames.set('rail-walk-1',ref)}const previewHeight=def.base*1.12*previewScale;if(ref.complete&&ref.naturalWidth){let h=previewHeight*bbDefaultPlayerSceneScale(scene.value),w=h*ref.naturalWidth/ref.naturalHeight;ctx.drawImage(ref,120-w/2,180-h,w,h)}ctx.fillStyle='rgba(25,17,10,.78)';ctx.fillRect(40,188,400,20);ctx.fillRect(4,5,472,24);ctx.fillStyle='#fff';ctx.font='12px sans-serif';ctx.fillText('Default size for this scene',55,202);ctx.fillText('Adjustable animation',280,202);ctx.strokeStyle='#f4dfb5';ctx.beginPath();ctx.moveTo(45,180);ctx.lineTo(435,180);ctx.moveTo(330,170);ctx.lineTo(330,190);ctx.stroke();if(im.complete&&im.naturalWidth){let h=previewHeight,w=h*im.naturalWidth/im.naturalHeight;const off=pose==='climb'?bbSceneClimbOffset(scene.value):{x:0,y:0};ctx.save();ctx.translate(off.x*previewScale,off.y*previewScale);bbCalDraw(ctx,im,pose,330-w/2,180-h,w,h,d,frame,seq[frame-1]<0,pose==='climb'&&['rail','river-trail','river-dump'].includes(scene.value));ctx.restore()}ctx.fillStyle='#fff';ctx.font='14px sans-serif';ctx.fillText((key.startsWith('data:')?'Imported frame':key)+' · '+frame+'/'+seq.length,12,22);requestAnimationFrame(tick)}requestAnimationFrame(tick)}
function bbFrameSrc(key){return key.startsWith('data:')||/\.(png|webp|jpe?g|gif)$/i.test(key)?key:key+'.webp'};const bbPlayerFrames=new Map(),bbLastWalk=new WeakMap();function bbLoadFrame(key){let im=bbPlayerFrames.get(key);if(!im){im=new Image();im.src=bbFrameSrc(key);bbPlayerFrames.set(key,im)}return im}for(const d of ['','front-','back-'])for(let i=1;i<=6;i++)bbLoadFrame('rail-walk-'+d+i);for(const d of ['','front-','back-'])for(let i=1;i<=5;i++)bbLoadFrame('rail-dig-'+d+i);for(let i=1;i<=4;i++)bbLoadFrame('rail-trowel-'+i);
for(const d of ['front','back','side'])for(let i=1;i<=4;i++)bbLoadFrame('rail-flashlight-'+d+'-'+i);
