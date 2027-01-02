// Brewery Privy Yard: two hidden privies shared by every entry from the Rear Yard.
let bbBreweryYardReturn=[270,390];
const bbBreweryPrivyDefaults=[[3,3],[7,6]];
function bbBreweryLayout(){
 try{
  const base=(typeof bbSceneDefaults!=='undefined'&&bbSceneDefaults['brewery-privy-yard'])||{};
  if(typeof window.bbDevSceneEdits==='function'&&typeof developerMode!=='undefined'&&developerMode)
   return {...base,...(window.bbDevSceneEdits()?.['brewery-privy-yard']||{})};
  return {...base};
 }catch(e){return {};}
}
function bbBreweryPrivyPosition(i,layout=bbBreweryLayout()){
 const d=bbBreweryPrivyDefaults[i],v=layout['Brewery privy '+(i+1)];
 if(!v||!Number.isFinite(Number(v.x))||!Number.isFinite(Number(v.y))||v.x==null||v.y==null)return [...d];
 return [Math.max(1,Math.min(8,Math.round(Number(v.x)/10))),Math.max(1,Math.min(8,Math.round(Number(v.y)/10)))];
}
function bbMigrateBreweryPrivies(){
 if(!privySites||typeof privySites!=='object'||Array.isArray(privySites))privySites={};
 for(let i=0;i<2;i++){
  const id='brewery-privy-'+i,site=privySites[id];
  if(site&&typeof site==='object'&&site.breweryYardVersion===1)continue;
  if(!site)continue;
  if(typeof site!=='object'||Array.isArray(site)){delete privySites[id];continue;}
  const cells=[site.cells,...(Array.isArray(site.layers)?site.layers:[])];
  const dug=Number(site.recovered)>0||cells.some(c=>c&&typeof c==='object'&&Object.keys(c).length>0)||!!site.halfDig;
  // The old Rear Yard opened excavation immediately. Untouched pits must now be found by probing.
  if(!dug){site.found=false;site.marks={};}
  if(!site.marks||typeof site.marks!=='object'||Array.isArray(site.marks))site.marks={};
  if(!Number.isFinite(site.seed)||site.seed<=0)site.seed=1+Math.floor(Math.random()*2147483646);
  site.recovered=Math.max(0,Number(site.recovered)||0);
  site.breweryYardVersion=1;
 }
}
function bbBreweryItem(id,fallback){
 const d=typeof definitions!=='undefined'?definitions.find(a=>a[0]===id):null;
 if(d)return {id:d[0],name:d[1],rarity:d[2],value:d[3],image:d[4],category:d[5]||'antique',condition:'Good',heightInches:itemHeights[d[0]]||5};
 return {...fallback,id,condition:'Good',category:'antique'};
}
function bbBreweryPrivyLoot(depth,rng=Math.random){
 const pick=a=>a[Math.floor(rng()*a.length)];
 const n=rng();
 if(n<.35)return bbBreweryItem(pick(['pabst-milwaukee-pint','pabst-milwaukee-quart','peter-hand','forster-amber','hamm-appleton-amber','binzel-amber-beer']));
 if(n<.60){
  const c=pick(['amber','aqua','amber','green','aqua']);
  const quarter=rng()<.35;
  return {id:'badger-brewery-'+(quarter?'quart':'pint')+'-'+c,name:'Badger Brothers '+c+' blob-top '+(quarter?'quart':'pint'),image:'badger-bros-blob-'+(quarter?'top-':'')+c+'.png',rarity:c==='green'?'Uncommon':'Common',value:(quarter?14:8)+(c==='green'?6:0),category:'antique',condition:'Good',heightInches:quarter?11:8};
 }
 if(n<.75)return pick([
  ()=>bbBreweryItem('badger-brothers-stoneware-beer',{name:'Badger Brothers stoneware beer',image:'badger-brothers-stoneware-beer.png',rarity:'Rare',value:45,heightInches:9}),
  ()=>bbBreweryItem('badger-wholesale-stoneware-jug'),
  ()=>bbBreweryItem('kummerow-merge-fond-du-lac-stoneware')
 ])();
 if(n<.90)return {id:'badger-brewery-stoneware-crock',name:'Old brewery stoneware crock',image:'assets/furniture/furn-decor-crock.png',rarity:'Uncommon',value:20,category:'antique',condition:'Good',heightInches:10};
 return {id:'badger-brothers-brewery-token',name:'Badger Brothers Brewery token',image:'assets/ui/ui-coins.png',rarity:'Uncommon',value:10,category:'antique',condition:'Good',heightInches:1};
}

function openPrivy(old=false,fromBarn=false,river=false,breweryPit=null,shed=false,oddYard=false){
shop.style.display='none';dumpActive=true;dx=dy=0;keys={};BBPlayer.enterScene(old?'old-farm':'privy',{dark:()=>night()});
if(privyDay!==day){privyDay=day}
if(breweryPit!==null)bbMigrateBreweryPrivies();let ids=oddYard?['oddjobs-yard-privy','oddjobs-yard-privy-2','oddjobs-yard-privy-3']:shed?['oddjobs-shed-privy']:breweryPit!==null?['brewery-privy-0','brewery-privy-1']:river?['river-privy-1','river-privy-2','river-privy-3']:old?['old-1','old-2','old-3']:['yard-1','yard-2','yard-3'];function init(siteId){let site=privySites[siteId];
if(!site){let seed=Math.floor(Math.random()*2147483646)+1;site=privySites[siteId]={seed,px:3+Math.floor(Math.random()*5),py:2+Math.floor(Math.random()*5),width:3+Math.floor(Math.random()*3),depth:6+Math.floor(Math.random()*5),marks:{},found:false,cells:{},recovered:0};if(siteId==='brewery-privy-0'||siteId==='brewery-privy-1')site.breweryYardVersion=1;}return site}let sites=ids.map(init);let site=sites[0];let positions=oddYard?[[2+site.seed%2,5+site.seed%3],[2,3],[7,6]]:shed?[[4+site.seed%2,4+site.seed%3]]:river?sites.map((v,i)=>[2+i*3,3+v.seed%5]):old?[[2,4],[7,5],[4,7]]:breweryPit!==null?sites.map((v,i)=>bbBreweryPrivyPosition(i)):[[site.px,site.py]];if(!oddYard&&!shed&&!old&&!river&&breweryPit===null){let a=positions[0];positions.push([a[0]<5?8:2,a[1]<5?7:3]);positions.push([8,8]);if(positions.slice(0,2).some(p=>Math.hypot(p[0]-8,p[1]-8)<2))positions[2]=[6,8]}sites.forEach((v,i)=>{v.px=positions[i][0];v.py=positions[i][1];v.layers=Array.from({length:3},(_,j)=>v.layers?.[j]||(j===0?v.cells:null)||{});v.marks=v.marks||{}});
site.layers=Array.from({length:3},(_,i)=>{let v=site.layers?.[i]||(i===0?site.cells:null);return v&&typeof v==='object'&&!Array.isArray(v)?v:{}});site.marks=site.marks||{};if(oddYard){sites.forEach(v=>{v.width=3;v.depth=4});let first=sites[0].seed%3;let second=(first+1+Math.floor(sites[0].seed/3)%2)%3;for(let [idx,color] of [[first,'teal'],[second,['amber','purple','cobalt'][Math.floor(sites[0].seed/9)%3]]]){let v=sites[idx],a=newCollectibleMap['ejr-badger-hutchinson-'+color];if(a&&!v.ejrPlaced){let keys=['1,2','0,2','2,2','1,3','0,3','2,3'];let slot=keys.flatMap(k=>[1,2,0].map(l=>[l,k])).find(([l,k])=>!v.layers[l][k]);if(slot){let [l,k]=slot;v.ejrTarget={l,k,id:a.id};v.ejrPlaced=true}}}}site.width=Math.max(3,Math.min(5,Number(site.width)||4));site.depth=Math.max(oddYard?4:6,Math.min(10,Number(site.depth)||8));let layer=0, digX=250,digY=150;site.cells=site.layers[0];let rng=site.seed,sessionFinds=[];function rand(){rng=(rng*16807)%2147483647;return rng/2147483647}
let tiles=Array.from({length:100},()=>(old?[0,0,0,0,1,4]:[0,0,0,1,2,4])[Math.floor(rand()*6)]),props=[{n:'shed-'+(1+Math.floor(rand()*3)),x:50+rand()*70,y:85,w:110,h:95},{n:'tree-'+(1+Math.floor(rand()*4)),x:420+rand()*45,y:100,w:125,h:120},{n:'tree-'+(1+Math.floor(rand()*4)),x:50+rand()*55,y:350,w:105,h:105},{n:'bush-2',x:470,y:380,w:65,h:55},{n:'barrel',x:155,y:85,w:30,h:38}];
if(oddYard)props=[{n:'shed-2',x:250,y:95,w:120,h:90},{n:'tree-2',x:450,y:110,w:85,h:110},{n:'bush-1',x:55,y:390,w:65,h:50}];if(shed)props=[{asset:'barn-scrap-pile',x:145,y:285,w:60,h:38},{asset:'privy-rubble',x:site.px*50+25,y:site.py*50+25,w:65,h:40},{asset:'brewery-timber-pile',x:350,y:355,w:70,h:42},{asset:'brewery-brick-rubble',x:325,y:210,w:48,h:30}];if(old)props=[{asset:'old-farm-barn',x:105,y:150,w:185,h:155},{n:'shed-2',x:355,y:155,w:95,h:82},{n:'tree-1',x:28,y:105,w:88,h:115},{n:'tree-2',x:465,y:115,w:112,h:135},{n:'tree-3',x:480,y:260,w:95,h:120},{n:'tree-4',x:35,y:405,w:100,h:120},{n:'bush-2',x:38,y:280,w:65,h:48},{n:'bush-1',x:465,y:420,w:72,h:52},{n:'bush-2',x:405,y:490,w:85,h:55},{n:'bush-1',x:90,y:480,w:70,h:48},{n:'bush-2',x:300,y:65,w:65,h:45},{n:'barrel',x:402,y:155,w:30,h:38},{asset:'rail-log',x:180,y:120,w:45,h:22},{asset:'rail-rocks',x:310,y:90,w:30,h:20}];let root=document.createElement('div');root.style.cssText='position:fixed;inset:0;z-index:105;background:#29251c;color:#f4dfb5;display:flex;flex-direction:column;touch-action:none';document.body.append(root);
let status=document.createElement('div');status.style.cssText='padding:8px;text-align:center;font:bold 15px Georgia';root.append(status);
let cv=document.createElement('canvas');cv.width=500;cv.height=500;cv.style.cssText='width:100%;flex:1;min-height:0;object-fit:contain;touch-action:none';root.append(cv);const farmPlayerScene=oddYard?'odd-jobs-privy':shed?'old-farm-shed':breweryPit!==null?'brewery-privy':river?'river-privy':old?'old-farm':'privy';cv.dataset.bbPlayerScene=farmPlayerScene;let ctx=cv.getContext('2d'),assets={};
for(let n of ['excavation-background',...Array.from({length:7},(_,i)=>'excavation-fill-'+i),...Array.from({length:7},(_,i)=>'excavation-rim-'+i),...Array.from({length:5},(_,i)=>'excavation-chunk-'+i),...Array.from({length:4},(_,i)=>'excavation-dig-east-'+i),...Array.from({length:6},(_,i)=>'excavation-hole-'+i),...Array.from({length:6},(_,i)=>'hole-'+(i+1)),...Array.from({length:11},(_,i)=>'privy-terrain-'+i),...Array.from({length:4},(_,i)=>'privy-soil-'+i),...props.map(p=>p.asset||'privy-'+p.n),...['rail-terrain-1','rail-terrain-2','rail-terrain-3'],...['hard','soft','glass','pit'].map(n=>'privy-marker-'+n),...['north','south','east','west'].flatMap(d=>['player-idle-'+d,'player-walk-'+d,'privy-probe-'+d])]){let im=new Image();im.src=n==='old-farm-barn'?'assets/extracted/old-farm-barn-inline.png':n==='excavation-background'?(shed?'shed-dig-pit.jpg':'excavation-background.jpg'):n+'.png';assets[n]=im}if(shed){let im=new Image();im.src='shed-dig-floor.jpg';assets.shedFloor=im}
function img(n,x,y,w,h){if(bbPlayerDraw(ctx,n,x,y,w,h))return;let im=assets[n];if(im?.complete&&im.naturalWidth)ctx.drawImage(im,x,y,w,h)}
let softCache={};function soft(n,x,y,w,h,alpha=1){let im=assets[n];if(!im?.complete||!im.naturalWidth)return;if(!softCache[n]){let c=document.createElement('canvas');c.width=c.height=128;let g=c.getContext('2d');g.drawImage(im,0,0,128,128);g.globalCompositeOperation='destination-in';for(let axis of [0,1]){let m=g.createLinearGradient(0,0,axis?0:128,axis?128:0);m.addColorStop(0,'transparent');m.addColorStop(.22,'black');m.addColorStop(.78,'black');m.addColorStop(1,'transparent');g.fillStyle=m;g.fillRect(0,0,128,128)}softCache[n]=c}ctx.save();ctx.globalAlpha=alpha;ctx.drawImage(softCache[n],x,y,w,h);ctx.restore()}let controls=document.createElement('div');controls.style.cssText='display:flex;flex-wrap:wrap;justify-content:center;align-items:center;gap:5px;padding:6px';root.append(controls);
function button(label,fn){let b=document.createElement('button');b.style.cssText='position:static;padding:10px;margin:2px;touch-action:none';b.textContent=label;b.onclick=fn;controls.append(b);return b}
let x=fromBarn?155:250,y=shed?425:fromBarn?180:440,dir='north',vx=0,vy=0,probeUntil=0,mode='yard',tool='shovel',note=shed?'Look around the old shed.':'Probe the yard to locate buried fill.',alive=true,selected=null,hit=null;
let joyCtrl=BBControls.createJoystick({onMove:(nx,ny)=>{vx=nx;vy=ny},onEnd:()=>{vx=vy=0}});BBControls.styleBar(controls);controls.append(joyCtrl.el);
function spend(n){if(privyEnergy<n){note='Out of energy — rest or eat to continue.';return false}privyEnergy-=n;return true}
function probe(){if((shed&&!site.glassHint&&!site.found)||mode!=='yard'||performance.now()<probeUntil||!spend(2))return;vx=vy=0;if(typeof knob!=='undefined'&&knob?.style)knob.style.transform='none';let c=Math.floor(x/50),r=Math.floor(y/50),key=c+','+r;site=sites.reduce((a,b)=>Math.hypot(c-a.px,r-a.py)<=Math.hypot(c-b.px,r-b.py)?a:b);layer=0;site.cells=site.layers[0];let d=Math.hypot(c-site.px,r-site.py),result=d<1?'pit':d<1.6?'glass':d<2.3?'soft':'hard';bbAudio.effect(result==='pit'?'glass':result==='glass'||result==='soft'?'crunch':'dry');site.marks[key]=result;if(result==='pit'){site.found=true;note='Pit located! Excavation unlocked.'}else note={hard:'Hard ground — no pit.',soft:'Soft fill — keep probing nearby.',glass:'Glass crunch — promising fill.'}[result];probeUntil=performance.now()+Math.max(850,920/boost());bbDimCooldown(probeBtn,true);save();refresh()}
const shedSpots=[{x:120,y:165,name:'old shelves'},{x:390,y:165,name:'stacked crates'},{x:145,y:285,name:'scrap pile'},{x:350,y:355,name:'timber pile'},{x:325,y:210,name:'brick rubble'},{x:405,y:385,name:'barrel'},{x:95,y:390,name:'wooden crate'}];site.searched=site.searched||{};if(shed&&site.signFound)site.searched[0]=true;function shedTarget(){return shedSpots.map((p,i)=>({...p,i,d:Math.hypot(x-p.x,y-p.y)})).filter(p=>!site.searched[p.i]&&p.d<65).sort((a,b)=>a.d-b.d)[0]}let searchShed=button('Search',()=>{if(!shed||mode!=='yard'||document.querySelector('[data-find]'))return;let p=shedTarget();if(!p)return;let it=site.pendingSearch?.[p.i];if(!it){if(p.i===0&&!site.signFound){let a=newCollectibleMap['badger-drug-store-sign'];if(!a)return;it={id:a.id,name:a.name,image:a.image,value:a.value,rarity:'Rare',condition:'Good',category:'antique',heightInches:a.height}}else if([2,4,6].includes(p.i))it=rollItem(1,'dry');else{site.searched[p.i]=true;note='Nothing of interest in the '+p.name+'.';save();return}site.pendingSearch=site.pendingSearch||{};site.pendingSearch[p.i]=it;save()}let finish=()=>{site.searched[p.i]=true;delete site.pendingSearch[p.i];if(it.id==='badger-drug-store-sign')site.signFound=true;note='Found '+it.name;save();refresh()};if(!recover(it)){swapFind(it,()=>{finish();showFind(it)},()=>{note='Find left in place.'});return}finish();showFind(it)});let probeBtn=button('Probe',probe),digBtn=button('Excavate',()=>{if(site.found){mode='dig';note='Dig from the surface downward.';refresh()}}),backBtn=button(shed?'Back to shed':'Back to yard',()=>{mode='yard';refresh()}),foodBtn=button('Food & drink',()=>foodMenu(root,n=>{privyEnergy=Math.min(100,privyEnergy+n);save()})),leave=button('Leave site',exitPrivy);function exitPrivy(){if(!alive)return;alive=false;root.remove();dumpActive=false;vx=vy=dx=dy=0;keys={};try{save()}catch(e){console.error('Privy exit save',e)}if(oddYard)oddJobsIntro();else if(shed)openWoodJob();else if(breweryPit!==null)openBrewery(6,[...bbBreweryYardReturn]);else if(!old&&!river)farmstand()}let walkExitPrivy=()=>{
 if(fromBarn){
  if(!alive)return;
  alive=false;root.remove();dumpActive=false;vx=vy=dx=dy=0;keys={};save();openBarn();return;
 }
 exitPrivy();
};
let walkExit=bbWalkExit(x,y,walkExitPrivy);bbBindEntryExit(cv,walkExit,()=>mode==='yard');bbMoveGameExit(leave,cv);leave.style.pointerEvents='auto';leave.style.touchAction='manipulation';leave.addEventListener('click',exitPrivy);let yardExitArmed=false;
function fineStage(){for(let l=0;l<3;l++)for(let c=0;c<site.width;c++)for(let r=0;r<site.depth-1;r++)if(!site.layers[l][c+','+r]?.done)return false;return true}function target(){let best=null,fine=fineStage();for(let c=0;c<site.width;c++)for(let r=0;r<site.depth;r++)for(let l=0;l<3;l++){if(fine?r!==site.depth-1:r===site.depth-1)continue;let k=c+','+r,v=site.layers[l][k];if(v?.done)continue;if(l&& !site.layers[l-1][k]?.done)continue;if(r&&!site.layers[l][c+','+(r-1)]?.done)continue;let q=project(c,r,l),d=Math.hypot(q.x-digX,q.y-digY);if(!best||(v?.item?0:1)<best.priority||((v?.item?0:1)===best.priority&&d<best.d))best={c,r,l,d,priority:v?.item?0:1,...q}}return best}
function project(c,r,l){let w=330/site.width,h=280/site.depth;return {x:85+(c+.5)*w-12,y:195+(r+.5)*h,w,h}}
let equipped=false;const hasBarnLight=()=>flashlight&&lightCharge>0; const atBarn=()=>old&&mode==='yard'&&x>=105&&x<=205&&y>=95&&y<=190;let lightBtn=button('Equip flashlight',()=>{if(atBarn()&&hasBarnLight()){equipped=true;lightOn=true;save();note='Flashlight equipped.'}});lightBtn.style.display='none';let enterBarn=button('Enter barn',()=>{if(hasLight()){equipped=true;try{openBarn();alive=false;root.remove();save()}catch(err){note='Barn entry error: '+err.message;console.error(err)}}});enterBarn.style.display='none';let actionBtn=button('Dig',()=>{});function doDig(){if(mode!=='dig'||performance.now()<nextPrivyDig)return;tool=fineStage()?'trowel':'shovel';if(tool==='trowel'&&!trowelOwned){note='Bulk excavation complete. Buy a trowel at the General Store to search the bottom.';return}let q=target();if(!q){note='Pit fully excavated.';return}layer=q.l;site.cells=site.layers[layer];if(!site.cells[q.c+','+q.r]?.item&&privyEnergy<(tool==='shovel'?5:3)){note='Out of energy — rest or eat to continue.';return}if(q.d>105){digX=q.x;digY=Math.max(125,q.y-20)}excavate(q.c,q.r)}for(let b of [actionBtn,probeBtn,digBtn]){b.style.setProperty('width','68px','important');b.style.setProperty('height','68px','important')}for(let b of [backBtn,leave]){b.style.setProperty('width','44px','important');b.style.setProperty('height','44px','important')}function privyIcon(b,src,label){if(b.dataset.privyIcon===src)return;b.dataset.privyIcon=src;b.title=label;b.setAttribute('aria-label',label);let im=document.createElement('img');im.src=src;im.alt=label;im.style.cssText='display:block;width:42px;height:42px;max-width:100%;max-height:100%;object-fit:contain;pointer-events:none';b.style.setProperty('width','54px','important');b.style.setProperty('height','54px','important');b.style.flex='0 0 54px';b.replaceChildren(im);b.style.padding='0';b.style.background='transparent';b.style.border='0'}privyIcon(enterBarn,'ui-leave.png','Enter barn');privyIcon(searchShed,'ui-search.png','Search shed');privyIcon(probeBtn,'ui-probe.png','Probe');privyIcon(digBtn,'ui-dig.png','Excavate');privyIcon(foodBtn,'ui-food.png','Food & drink');privyIcon(backBtn,'ui-left.png',shed?'Back to shed':'Back to yard');actionBtn.style.touchAction='manipulation';actionBtn.onclick=e=>{e.stopPropagation();try{doDig()}catch(err){note='Dig error: '+err.message;console.error(err)}};
function refresh(){searchShed.style.display=shed&&mode==='yard'&&shedTarget()?'':'none';joy.style.display='';probeBtn.style.display=mode==='yard'&&(!shed||site.glassHint||site.found)?'':'none';actionBtn.style.display=mode==='dig'?'':'none';digBtn.style.display=mode==='yard'&&site.found?'':'none';backBtn.style.display=mode==='dig'?'':'none';vx=vy=0}
let nextPrivyDig=0;function excavate(c,r){if(performance.now()<nextPrivyDig)return;if(mode!=='dig'||c<0||c>=site.width||r<0||r>=site.depth)return;let k=c+','+r,v=site.cells[k];if(layer>0&&!site.layers[layer-1][k]?.done){note='Remove the fill in front first.';return}if(r>0&&!site.cells[c+','+(r-1)]?.done){note='Remove the soil above first.';return}if(v?.done)return;if(v?.item){if(!shed&&!oddYard)v.item=excavationFind(v.item);let finish=()=>{if(shed&&v.shedGrail)woodJob.reward=true;v.done=true;site.recovered++;sessionFinds.push(v.item);note='Recovered '+v.item.name;if(shed)showFind(v.item);else findSound(v.item);save()};if(!recover(v.item)){note='Bag full — choose an item to swap.';if(!document.querySelector('[data-find]'))swapFind(v.item,finish,()=>{v.done=true;delete v.item;note='Find left behind — continue digging.';save()});return}finish();return}if(tool==='shovel'&&shovelBroken){note=shovelBrokenNote();return}if(performance.now()<nextPrivyDig)return;if(!spend(tool==='shovel'?5:3))return;nextPrivyDig=performance.now()+850;bbDimCooldown(actionBtn,true);bbAudio.effect('dig');if(tool==='shovel'&&gear){let worn=shovelStage()===4;applyShovelWear('privy');if(worn&&site.halfDig!==k){site.halfDig=k;note=gear?'Worn shovel — swipe again to dig deeper.':shovelBrokenNote();save();return}site.halfDig=''}hit={c,r,l:layer,t:performance.now()};v=site.cells[k]={done:false};if(oddYard&&site.ejrTarget?.l===layer&&site.ejrTarget.k===k&&newCollectibleMap[site.ejrTarget.id]){let a=newCollectibleMap[site.ejrTarget.id];v.item={id:a.id,name:a.name,image:a.image,value:a.value,rarity:a.rarity===10?'Legendary':'Rare',condition:'Good',category:'antique',heightInches:a.height};note='Find exposed! Press the bottle button to recover.'}else if(shed&&!woodJob.reward&&layer===2&&r===site.depth-1&&c===Math.floor(site.width/2)&&Object.values(newCollectibleMap).some(a=>a.rarity===10&&a.dig&&collectibleEligible(a,'dig'))){let pool=Object.values(newCollectibleMap).filter(a=>a.rarity===10&&a.dig&&collectibleEligible(a,'dig'));let a=newCollectibleMap[collectibleChoice(pool.map(x=>[x.id]))[0]];v.item={id:a.id,name:a.name,image:a.image,value:a.value,rarity:'Legendary',condition:'Good',category:'antique',heightInches:a.height};v.shedGrail=true;note='Find exposed! Press the bottle button to recover.'}else if((!old&&!river&&site===sites[2]&&layer===0&&r<3)||Math.random()<(r===site.depth-1?.48:.065+r*.012)){v.item=breweryPit!==null?bbBreweryPrivyLoot(r+1):rollItem(r+1,'dig','privy');if(tool==='shovel'&&Math.random()<.3){v.item.condition='Damaged';v.item.value=Math.max(1,Math.round(v.item.value*.4))}bbAudio.effect('findCommon');note='Find exposed! Press the bottle button to recover.'}else{v.done=true;note='Soil removed.'}if(tool==='shovel'&&shovelBroken)note=shovelBrokenNote();save()}
cv.onclick=e=>{if(!old||mode!=='yard')return;let r=bbSceneCanvasRect(cv),xx=(e.clientX-r.left)*cv.width/r.width,yy=(e.clientY-r.top)*cv.height/r.height;if(xx>=105&&xx<=205&&yy>=65&&yy<=155){enterBarn.onclick()}};
let breweryEditor=null;
if(breweryPit!==null){
 mode='yard';
 note='Probe the yard to locate two hidden privies.';
 for(let i=0;i<sites.length;i++){
  const v=sites[i],key=v.px+','+v.py;
  if(v.breweryPosition&&v.breweryPosition!==key)v.marks={};
  v.breweryPosition=key;
 }
 if(typeof developerMode!=='undefined'&&developerMode){
  breweryEditor=document.createElement('div');
  breweryEditor.dataset.bbScene='brewery-privy-yard';
  breweryEditor.style.cssText='position:fixed;pointer-events:none;z-index:2;visibility:hidden;';
  for(let i=0;i<2;i++){
   const im=document.createElement('img');
   im.src='privy-marker-pit.png';im.dataset.bbAsset='privy-marker-pit.png';
   im.dataset.bbLayoutKey='Brewery privy '+(i+1);
   im.alt='Brewery privy '+(i+1);
   const pos=bbBreweryPrivyDefaults[i];
   im.style.cssText='position:absolute;left:'+pos[0]*10+'%;top:'+pos[1]*10+'%;width:10%;height:10%;object-fit:contain;pointer-events:none;background:rgba(255,211,107,.35);outline:2px dashed #ffd36b;';
   breweryEditor.append(im);
   const label=document.createElement('span');
   label.textContent=String(i+1);
   label.style.cssText='position:absolute;pointer-events:none;color:#fff;background:#30271b;font:bold 12px Georgia;padding:0 4px;border-radius:3px;';
   label.dataset.bbMarkerLabel=String(i);
   breweryEditor.append(label);
  }
  root.append(breweryEditor);
 }
}
function syncBreweryYard(){
 if(breweryPit===null)return;
 const layout=bbBreweryLayout();
 sites.forEach((v,i)=>{
  const [px,py]=bbBreweryPrivyPosition(i,layout),key=px+','+py;
  if(v.px!==px||v.py!==py){v.px=px;v.py=py;v.marks={};}
  v.breweryPosition=key;
 });
 if(breweryEditor){
  breweryEditor.dataset.bbScene=mode==='yard'?'brewery-privy-yard':'';
  const editing=breweryEditor.dataset.bbEditing==='1';
  breweryEditor.style.visibility=editing&&mode==='yard'?'visible':'hidden';
  if(!breweryEditor.style.transform){
   const r=bbSceneCanvasRect(cv);
   Object.assign(breweryEditor.style,{left:r.left+'px',top:r.top+'px',width:r.width+'px',height:r.height+'px'});
  }
  const images=[...breweryEditor.querySelectorAll('img')];
  breweryEditor.querySelectorAll('[data-bb-marker-label]').forEach((label,i)=>{
   label.style.left=images[i].style.left;label.style.top=images[i].style.top;
  });
 }
}
refresh();let last=performance.now();function frame(t){if(!alive)return;if(!isOpen(activeVenue)){alive=false;root.remove();dumpActive=false;save();msg='Site closed — returned to truck.';return}if(mode==='yard')syncBreweryYard();let dt=Math.min(.05,(t-last)/1000);last=t;const playerScene=mode==='dig'?(shed?'shed-dig':old?'old-farm-dig':'privy-dig'):farmPlayerScene;if(cv.dataset.bbPlayerScene!==playerScene)cv.dataset.bbPlayerScene=playerScene;ctx.fillStyle='#30251a';ctx.fillRect(0,0,500,500);if(mode==='yard'){if(t>=probeUntil&&(vx||vy)){dir=Math.abs(vx)>Math.abs(vy)?vx>0?'east':'west':vy>0?'south':'north';let nx=Math.max(shed?95:20,Math.min(shed?405:480,x+vx*110*bbSceneWalkFactor(farmPlayerScene)*dt)),ny=Math.max(shed?165:20,Math.min(shed?435:480,y+vy*110*bbSceneWalkFactor(farmPlayerScene)*dt));if(!props.some(p=>!(old&&p.asset==='old-farm-barn'&&nx>=105&&nx<=205)&&Math.abs(nx-p.x)<p.w*.25&&Math.abs(ny-p.y)<18)){x=nx;y=ny}if(!shed&&!fromBarn){if(y<395||Math.abs(x-250)>55)yardExitArmed=true;if(y>=465&&Math.abs(x-250)<45&&vy>0&&(yardExitArmed||y>=475)){exitPrivy();return}}if(walkExit(x,y,!!(vx||vy)))return}if(shed)img('shedFloor',0,0,500,500);else for(let i=0;i<100;i++)img('privy-terrain-'+tiles[i],i%10*50,Math.floor(i/10)*50,51,51); for(let pit of sites){for(let [k,v] of Object.entries(pit.marks)){let [c,r]=k.split(',').map(Number);if(!(pit.found&&Object.keys(pit.layers[0]).length&&Math.hypot(c-pit.px,r-pit.py)<2.3))img('privy-marker-'+v,c*50+12,r*50+12,26,26)}if(pit.found&&Object.keys(pit.layers[0]).length){let opened=Object.keys(pit.layers[0]).filter(k=>k.endsWith(',0')).length,deep=Math.max(0,...Object.keys(pit.layers[0]).map(k=>Number(k.split(',')[1]))),w=35+opened*15,h=38+opened*8;img(shed?'hole-'+Math.min(6,deep+1):'excavation-hole-'+Math.min(5,deep+1),pit.px*50+25-w/2,pit.py*50+25-h/2,w,h)}}if(old){ctx.save();ctx.fillStyle='rgba(35,29,15,.16)';for(let p of props){ctx.beginPath();ctx.ellipse(p.x,p.y-3,p.w*.34,Math.max(5,p.w*.09),0,0,Math.PI*2);ctx.fill()}ctx.restore()}let objects=props.filter(p=>!(shed&&p.asset==='privy-rubble'&&site.found)).map(p=>({...p,asset:p.asset||'privy-'+p.n}));objects.push({x,y,w:45,h:62,asset:t<probeUntil?'bb-probe':'player-'+((vx||vy)?'walk':'idle')+'-'+dir});let _farmSid=shed?'old-farm-shed':old?'old-farm':'privy-yard',_farmLbl=shed?'Old Farm Shed':old?'Old Farm':'Privy Yard';if(typeof BBSceneAnims!=='undefined')BBSceneAnims.draw(_farmSid,'behind',ctx,dt,{w:500,h:500,canvas:cv,label:_farmLbl});objects.sort((a,b)=>a.y-b.y);for(let p of objects){if(p.asset==='bb-probe')bbWorkDraw(ctx,'probe',x,y,69.44,1-(probeUntil-t)/Math.max(850,920/boost()),dir==='west');else img(p.asset,p.x-p.w/2,p.y-p.h,p.w,p.h)}if(typeof BBSceneAnims!=='undefined')BBSceneAnims.draw(_farmSid,'front',ctx,dt,{w:500,h:500,canvas:cv,label:_farmLbl});}else{
digX=Math.max(45,Math.min(455,digX+vx*115*bbSceneWalkFactor(playerScene)*dt));digY=Math.max(125,Math.min(480,digY+vy*115*bbSceneWalkFactor(playerScene)*dt));
if(vx||vy)dir=Math.abs(vx)>Math.abs(vy)?vx>0?'east':'west':vy>0?'south':'north';
img('excavation-background',0,0,500,165);
ctx.fillStyle='#352418';ctx.fillRect(0,165,500,335);
for(let r=0;r<site.depth;r++){let h=335/site.depth;img('excavation-fill-'+r%4,0,165+r*h,500,h+1)}
ctx.fillStyle='rgba(12,7,3,.63)';ctx.fillRect(60,165,380,335);
function polygon(q,c,r,l){let {x,y,w,h}=q;let z=Math.sin(c*17+r*43+l*31+site.seed%97)*.09*h;ctx.beginPath();ctx.moveTo(x-w/2,y-h/2);ctx.lineTo(x-w*.18,y-h/2+z);ctx.lineTo(x+w*.2,y-h/2-z);ctx.lineTo(x+w/2,y-h/2);ctx.lineTo(x+w/2,y+h/2);ctx.lineTo(x+w*.1,y+h/2-z);ctx.lineTo(x-w*.25,y+h/2+z);ctx.lineTo(x-w/2,y+h/2);ctx.closePath()}
for(let r=0;r<site.depth;r++)for(let c=0;c<site.width;c++){let k=c+','+r,l=site.layers.findIndex(cells=>!cells[k]?.done);if(l<0)continue;let v=site.layers[l][k];let q=project(c,r,0),{x,y,w,h}=q;ctx.save();polygon(q,c,r,l);ctx.clip();ctx.fillStyle='#795033';ctx.fillRect(x-w/2,y-h/2,w,h);img(r===0?'excavation-rim-'+c%7:'excavation-fill-'+r%4,x-w/2,y-h/2,w,h);ctx.fillStyle='rgba(12,7,3,'+([0,.42,.72][l])+')';ctx.fillRect(x-w/2,y-h/2,w,h);if(v?.item){let n=v.item.image;if(n){if(!assets[n]){let im=new Image();im.src=n;assets[n]=im}let im=assets[n];if(im.complete&&im.naturalWidth){let ih=h*.9,iw=Math.min(w*.75,ih*im.naturalWidth/im.naturalHeight);ctx.drawImage(im,x-iw/2,y-ih/2,iw,ih)}}else img('excavation-chunk-1',x-10,y-10,20,20)}ctx.restore();if(!r||site.layers[l][c+','+(r-1)]?.done){ctx.strokeStyle='#bd915b';ctx.lineWidth=2;ctx.beginPath();ctx.moveTo(x-w/2,y-h/2);ctx.lineTo(x-w*.18,y-h/2+3);ctx.lineTo(x+w*.2,y-h/2-2);ctx.lineTo(x+w/2,y-h/2);ctx.stroke()}}
let q=target();actionBtn.textContent=q&&site.layers[q.l][q.c+','+q.r]?.item?'Recover':privyEnergy<(tool==='shovel'?5:3)?'Too tired — rest':'Dig';if(q){polygon(q,q.c,q.r,q.l);ctx.strokeStyle='#f3cc78';ctx.lineWidth=2;ctx.stroke()}
if(hit&&t-hit.t<650){let age=(t-hit.t)/650,q=project(hit.c,hit.r,hit.l);bbPlayerDraw(ctx,'player-'+(tool==='trowel'?'trowel':'dig')+'-'+dir,digX-22,digY-55,44,55);for(let k=0;k<5;k++)img('excavation-chunk-'+k,q.x+Math.cos(k*1.3)*age*55,q.y-Math.sin(k*1.3)*age*35-age*25,12,12)}else img('player-'+(vx||vy?'walk':'idle')+'-'+dir,digX-22,digY-55,44,55);
ctx.fillStyle='#f4dfb5';ctx.font='12px Georgia';for(let r=0;r<=site.depth;r+=2)ctx.fillText(r+' ft',5,195+r*280/site.depth);bbUpdateSceneZoom(cv,cv.dataset.bbPlayerScene)}

if(mode==='yard'){if(shed)searchShed.style.display=shedTarget()?'':'none';if(shed&&!site.glassHint&&Math.hypot(x-(site.px*50+25),y-(site.py*50+25))<55){site.glassHint=true;note='There is a clink of glass underfoot. Might want to use Grandpa’s probe.';bbAudio.effect('glass');save();refresh()}let near=sites.find(v=>v.found&&Math.hypot(x-(v.px*50+25),y-(v.py*50+25))<65);if(near){site=near;layer=0;site.cells=site.layers[0]}digBtn.style.display=near?'':'none'}if(mode==='dig'){let next=fineStage()?'Trowel':'Dig';let q=target(),label=q&&site.layers[q.l][q.c+','+q.r]?.item?'Recover':next;if(shed)privyIcon(actionBtn,label==='Recover'?'ui-bag.png':label==='Trowel'?'ui-trowel.png':'ui-dig.png',label);else if(actionBtn.textContent!==label)actionBtn.textContent=label;tool=next==='Trowel'?'trowel':'shovel';}
if(breweryEditor)syncBreweryYard();bbDimCooldown(actionBtn,mode==='dig'&&performance.now()<nextPrivyDig);bbDimCooldown(probeBtn,mode==='yard'&&performance.now()<probeUntil);equipped=hasLight();lightBtn.style.display=atBarn()&&hasBarnLight()&&!equipped?'':'none';enterBarn.style.display=atBarn()&&equipped?'':'none';let barnNote=atBarn()?(equipped?'Flashlight equipped. Enter the barn.':hasBarnLight()?'Equip your flashlight to enter.':'A charged flashlight is required. Buy one at the General Store.'):'';let done=site.layers.reduce((n,cells)=>n+Object.values(cells).filter(v=>v?.done).length,0);paintDigMeters(status,privyEnergy,(oddYard?'Odd Jobs Yard':shed?(site.found?'Shed Privy':'Old Shed'):breweryPit!==null?(mode==='dig'?'Brewery Privy '+(sites.indexOf(site)+1):'Brewery — Privy Yard'):river?'Badger River Privy':old?'Old Farm':'Farm Dig')+(shed&&!site.found?'':' · '+sites.filter(v=>v.found).length+'/'+sites.length+' pits located')+' · Day '+day+' · Bag '+bagCount()+'/'+bag+' · Junk '+bagCount(true)+'/'+bagLimit(true)+(mode==='dig'?' · '+done+'/'+site.width*site.depth*3+' excavated':'')+' | '+(barnNote||note),null,sessionFinds);if(mode==='dig'&&done===site.width*site.depth*3)paintDigMeters(status,privyEnergy,'Privy fully excavated | Recovered '+site.recovered+' finds.',null,sessionFinds);requestAnimationFrame(frame)}requestAnimationFrame(frame);save()
}
