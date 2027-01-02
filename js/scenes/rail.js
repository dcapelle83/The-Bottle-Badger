let railState=null,fieldRakeState=null,railGear=0,ropeOwned=false;
const railPrices=[25,60,120],railNames=['Hiking boots and rake','Heavy-duty boots and climbing kit','Premium boots and digging tools'];
function railShop(){menu('Rail equipment','Access: '+(railGear+1)+'/4 sections · Cash '+money(cash),[[railGear<3?railNames[railGear]+' '+money(railPrices[railGear]):'All equipment owned',()=>{if(railGear<3&&cash>=railPrices[railGear]){cash=cents(cash-(railPrices[railGear]));railGear++;save()}railShop()}],['Back',()=>visit('General Store')]])}
function isPoleInsulator(item){return !!item&&/insulator/i.test(item.name||'')&&!/lightning|rod|otis/i.test((item.id||'')+' '+(item.name||''))}function poleInsulatorFind(){let item=newClimbFind();return isPoleInsulator(item)?item:null}function replacementPoleInsulator(){let a=definitions.find(q=>q[0]==='hemingray');return {id:a[0],name:a[1],rarity:a[2],value:a[3],image:a[4],category:a[5],condition:'Mint',heightInches:itemHeights[a[0]]||5}}
function openRail(field=false){
shop.style.display='none';dumpActive=true;dx=dy=0;keys={};
const W=field?660:4000,H=480,limit=field?620:3975;
function loot(pole,section){if(field){let pool=definitions.filter(a=>a[0]!=='schroeder'&&/ink|bottle|flask|pipe|marble|button|coin|pottery|crock/i.test(a[1])&&['Common','Uncommon'].includes(a[2]));let a=pool[Math.floor(Math.random()*pool.length)];return {id:a[0],name:a[1],rarity:a[2],value:a[3],image:a[4],category:a[5],condition:'Good',heightInches:itemHeights[a[0]]||5}}if(!pole&&Math.random()<.22){let a=[['spike','Railroad spike',2],['pin','Telegraph pin',3]][Math.floor(Math.random()*2)];return {id:'rail-'+a[0],name:a[1],value:a[2],image:'rail-'+a[0]+'.png',category:'artifact',rarity:a[0]==='lantern'?'Uncommon':'Common',condition:'Good',heightInches:5}}if(!pole)return Math.random()<.75?railDumpLoot(section+1):rollItem(section+1);let extra=poleInsulatorFind();if(extra)return extra;let n=Math.random(),id=n<.12+section*.08?'maydwell':n<.45+section*.08?'brookfield':'hemingray',a=definitions.find(q=>q[0]===id);return {id:a[0],name:a[1],rarity:a[2],value:a[3],image:a[4],category:a[5],condition:'Mint',heightInches:itemHeights[a[0]]||5}}
const railPoleScale=1.2,railPoleWidth=70*railPoleScale,railPoleHeight=120*1.1*railPoleScale,railClimbRise=85*1.1*railPoleScale;
function rollRailLootCount(random=Math.random()){return random<.35?0:random<.70?1:random<.90?2:3}
function rollRailPoleCount(random=Math.random()){return random<.10?0:random<.50?1:random<.85?2:3}
function initializeRailGround(p,legacy=false){
 if(p.lootVersion===2&&Array.isArray(p.loot))return false;
 let count=rollRailLootCount();
 if(legacy&&((Number(p.depth)||0)>=6||(field&&p.raked)))count=0;
 const pending=p.pending?1:0;
 if(pending)count=Math.max(1,count);
 p.lootTotal=count;
 p.loot=Array.from({length:count-pending},()=>loot(false,Math.floor(p.x/1000)));
 p.lootVersion=2;
 return true;
}
if(field&&!fieldRakeState){fieldRakeState={sites:Array.from({length:24},(_,i)=>({x:110+i%6*90,y:130+Math.floor(i/6)*78,type:'ground',depth:0,raked:false,pending:null})),day,energy:100};save()}if(!field&&!railState){let sites=[];for(let q=0;q<4;q++)for(let j=0;j<5;j++){let x=q*1000+130+j*170;let nIns=rollRailPoleCount();sites.push({x,y:175,type:'pole',variant:1+j%7,insulatorsSet:true,items:Array.from({length:nIns},()=>loot(true,q))});sites.push({x:x+35,y:340+j%2*45,type:'ground',depth:0,raked:false,pending:null})}railState={sites,day,energy:100,x:65,y:310};save()}
let st=field?fieldRakeState:railState;if(!field){let changed=false;for(let p of st.sites)if(p.type==='pole'&&Array.isArray(p.items))p.items=p.items.map(item=>{if(!item||isPoleInsulator(item))return item;changed=true;return replacementPoleInsulator()});if(changed)save()}
let lootMigrated=false;
for(const p of st.sites){
 if(p.type==='ground'){if(initializeRailGround(p,true))lootMigrated=true}
 else if(p.type==='pole'){
  if(!Array.isArray(p.items)){p.items=[];lootMigrated=true}
  let kept=0;
  for(let i=0;i<p.items.length;i++)if(p.items[i]){kept++;if(kept>3){p.items[i]=null;lootMigrated=true}}
  if(p.lootVersion!==2){p.lootVersion=2;lootMigrated=true}
 }
}
if(lootMigrated)save();
if(st.day!==day){st.energy=100;st.day=day}let x=field?330:45,y=field?410:310,ax=0,ay=0,alive=true,modal=false,facing=1,climbing=null,pose='walk',until=0,sessionFinds=[],notice=field?'Rake crop debris gently. Leave the field as you found it.':'Explore abandoned railway. Approach a pole or ground patch.';
let root=document.createElement('div');root.style.cssText='position:fixed;inset:0;z-index:110;background:#29251c;color:#f4dfb5;display:flex;flex-direction:column;touch-action:none';root.classList.add('bb-rail-layout');document.body.append(root);let railStyle=document.createElement('style');railStyle.textContent='@media (orientation:landscape){.bb-rail-layout{display:grid!important;grid-template-columns:minmax(0,1fr) 160px;grid-template-rows:auto minmax(0,1fr)}.bb-rail-layout>div:first-child{grid-column:1/-1;max-height:30vh;overflow:auto}.bb-rail-layout>canvas{width:100%!important;height:100%!important;min-height:0}.bb-rail-layout>div:nth-child(3){align-content:center;overflow:auto;min-height:0}}';
let head=document.createElement('div'),cv=document.createElement('canvas'),bar=document.createElement('div');head.style.cssText='padding:8px;font: bold 14px Georgia';cv.width=600;cv.height=480;cv.style.cssText='width:100%;flex:1;min-height:0;object-fit:contain';bar.style.cssText='display:flex;flex-wrap:wrap;align-items:center;justify-content:center;gap:5px;padding:8px';railStyle.textContent+='@keyframes bbRailRise{0%{opacity:0;transform:translate(-50%,-50%) scale(.65)}15%{opacity:1;transform:translate(-50%,-75%) scale(1.1)}55%{opacity:1;transform:translate(-50%,-125%) scale(1)}100%{opacity:0;transform:translate(-50%,-165%) scale(1)}}@keyframes bbRailNote{0%,75%{opacity:1;transform:translate(-50%,-100%)}100%{opacity:0;transform:translate(-50%,-110%)}}.bb-rail-find{animation:bbRailRise 1.15s ease-out forwards}.bb-rail-note{animation:bbRailNote 1.5s ease-out forwards}';root.append(head,cv,bar,railStyle);cv.dataset.bbPlayerScene=field?'field':'rail';let ctx=cv.getContext('2d'),art={};
function railImage(n){if(!art[n]){let im=new Image();art[n]=im;if(/^rail-(walk|dig|rake|climb)-\d+$/.test(n)){im.onerror=()=>{im.onerror=null;im.src=n+'.png'};im.src=n+'.webp'}else im.src=n==='field-raking-map'?'field-raking-map.jpg':n+'.png'}return art[n]}const railBounds={};function draw(n,x,y,w,h){let im=railImage(n);if(!im.complete||!im.naturalWidth)return;if(/^rail-(walk|dig|rake|climb)-\d+$/.test(n)){let b=railBounds[n];if(!b){let c=document.createElement('canvas');c.width=im.naturalWidth;c.height=im.naturalHeight;let g=c.getContext('2d');g.drawImage(im,0,0);let d=g.getImageData(0,0,c.width,c.height).data,l=c.width,t=c.height,r=0,v=0;for(let j=0;j<c.height;j++)for(let i=0;i<c.width;i++)if(d[(j*c.width+i)*4+3]>32){l=Math.min(l,i);r=Math.max(r,i);t=Math.min(t,j);v=Math.max(v,j)}b=railBounds[n]=r>=l&&v>=t?[l,t,r-l+1,v-t+1]:[0,0,c.width,c.height]}if(n.startsWith('rail-climb-')){let scale=h/im.naturalHeight;let dw=im.naturalWidth*scale;ctx.drawImage(im,x+w/2-dw/2,y,dw,h)}else{let dw=h*b[2]/b[3];ctx.drawImage(im,...b,x+w/2-dw/2,y,dw,h)}}else ctx.drawImage(im,x,y,w,h)}for(const [p,k] of [['walk',6],['dig',4],['rake',4],['climb',5]])for(let i=1;i<=k;i++)railImage('rail-'+p+'-'+i);
function btn(t,fn){let b=document.createElement('button');b.textContent=t;b.style.cssText='position:static;padding:10px;touch-action:manipulation';b.onclick=fn;bar.append(b);return b}
BBPlayer.enterScene(field?'field':'rail',{dark:()=>night()});BBControls.styleBar(bar);function stop(){ax=ay=0;joyCtrl&&joyCtrl.reset()}let joyCtrl=BBControls.createJoystick({onMove:(nx,ny)=>{ax=nx;ay=ny},onEnd:stop});bar.append(joyCtrl.el);
function nearest(type){return st.sites.filter(p=>p.type===type&&p.x<limit&&Math.hypot(p.x-x,p.y-y)<70).sort((a,b)=>Math.hypot(a.x-x,a.y-y)-Math.hypot(b.x-x,b.y-y))[0]}
function spend(n){n=Math.max(1,n-railGear);if(privyEnergy<n){notice='Out of energy — rest or eat to continue.';return false}privyEnergy-=n;save();return true}
function popup(title,onClose){modal=true;stop();let p=document.createElement('div');p.style.cssText='position:absolute;inset:8%;background:#30271b;border:2px solid #b59662;padding:12px;overflow:auto;touch-action:pan-y;z-index:2';let h=document.createElement('h3');h.textContent=title;p.append(h);root.append(p);let close=()=>{p.remove();modal=false;if(onClose)onClose();save()};let b=document.createElement('button');b.textContent='Back';b.style.cssText='position:static;margin:6px';b.onclick=close;p.append(b);return [p,close]}
function find(p){let [box,close]=popup('Recovered find');box.append(itemCard(p.pending,[['Keep',()=>{if(recover(p.pending)){sessionFinds.push(p.pending);p.pending=null;close()}else swapFind(p.pending,()=>{sessionFinds.push(p.pending);p.pending=null;close()})}],['Discard',()=>{p.pending=null;close()}]]))}
if(!field)btn('Climb',()=>{if(modal||climbing||revealing)return;let p=nearest('pole');if(!p){deny('denied','Move closer to a pole.');return}if(!(ropeOwned||usedGear.rope)||!(gloves||usedGear.gloves)){deny('denied','You need rope and gloves to climb poles.');return}if(!p.items.some(Boolean)){deny('denied','This pole is empty.');return}if(!spend(8))return;let side=x<p.x?-1:1;stop();facing=side===-1?1:-1;x=bbPoleCenter(p,railImage('rail-pole-bare-'+p.variant),railPoleWidth);y=p.y;climbing={start:performance.now(),down:false,pole:p};if(poleBird){try{poleBird.climb(p)}catch(e){console.warn('Pole bird could not take off:',e)}}notice='Climbing pole…';setTimeout(()=>{if(!alive)return;let [box,close]=popup('Abandoned telegraph pole',()=>{climbing={start:performance.now(),down:true,pole:p};notice='Climbing down…'});let removed=false;
const done=i=>{if(removed)return;removed=true;panel.hide(i);p.items[i]=null;panel.done();close()};
const panel=bbPoleTop(box,p.items,(item,i)=>{
 if(removed||p.items[i]!==item)return;
 if(recover(item))done(i);
 else swapFind(item,()=>done(i));
},()=>{panel.done();close()});
},1400)});
let revealing=false,revealTimer=null;
let fieldRakeAction=null;
function fieldDebrisRemaining(p){return !p.raked||!!(p.pending)||!!(Array.isArray(p.loot)&&p.loot.length);}

const railOverlays=new Set();
function resizeRailView(){
 const r=cv.getBoundingClientRect();
 let w=600,h=H;
 if(window.innerWidth<=768&&r.width>0&&r.height>0){
  const aspect=r.width/r.height;
  if(aspect<600/H)w=Math.max(1,Math.round(H*aspect));
  else h=Math.max(1,Math.round(600/aspect));
 }
 const fit=window.innerWidth<=768?'fill':'contain';
 if(cv.style.objectFit!==fit)cv.style.objectFit=fit;
 if(cv.width!==w)cv.width=w;
 if(cv.height!==h)cv.height=h;
}
resizeRailView();
function railCamera(){
 const w=cv.width,h=cv.height;
 const clamp=(v,lo,hi)=>hi<lo?(lo+hi)/2:Math.max(lo,Math.min(hi,v));
 let centerX=clamp(x,w/2,W-w/2);
 let centerY=h===H?H/2:clamp(y,h/2,H-h/2);
 if(typeof BBSceneAnims!=='undefined'&&BBSceneAnims.viewOverride){
  const id=field?'field':'rail';
  if(w===600&&h===H){
   const original=Math.max(0,Math.min(W-600,x-300));
   centerX=BBSceneAnims.viewOverride(id,original+300,y,300,W-300,-1e9,1e9).x;
  }else{
   const v=BBSceneAnims.viewOverride(id,centerX,centerY,w/2,W-w/2,h===H?-1e9:h/2,h===H?1e9:H-h/2);
   centerX=v.x;
   if(h!==H)centerY=v.y;
  }
 }
 let viewY=centerY-h/2;
 if(!field&&climbing&&!(typeof BBSceneAnims!=='undefined'&&BBSceneAnims.isViewPanned&&BBSceneAnims.isViewPanned())){
  const progress=Math.min(1,Math.max(0,(performance.now()-climbing.start)/1400));
  const rise=climbing.down?1-progress:progress;
  const off=bbSceneClimbOffset('rail');
  const feet=(climbing.pole?climbing.pole.y:y)-rise*railClimbRise+off.y;
  const c=bbCal.climb||{};
  const k=(Number(c.scale)||1)*bbScenePlayerScale('rail');
  const headroom=67.2*k*.78-(Number(c.y)||0)+40;
  const needed=Math.min(viewY,feet-Math.min(headroom,h*.8));
  // Ease back to the normal camera near the end of the descent.
  viewY=viewY+(needed-viewY)*Math.min(1,rise*4);
 }
 return {x:centerX-w/2,y:viewY};
}
function railOverlay(el,wx,wy,duration){
 const rect=cv.getBoundingClientRect(),scale=Math.min(rect.width/cv.width,rect.height/cv.height)||1;
 let _railCam=railCamera(),cam=_railCam.x,camY=_railCam.y;
 el.style.position='fixed';
 el.style.left=Math.max(12,Math.min(window.innerWidth-12,rect.left+(rect.width-cv.width*scale)/2+(wx-cam)*scale))+'px';
 el.style.top=Math.max(60,Math.min(window.innerHeight-60,rect.top+(rect.height-cv.height*scale)/2+(wy-camY)*scale))+'px';
 el.style.pointerEvents='none';
 el.style.zIndex='120';
 root.append(el);railOverlays.add(el);
 const width=el.offsetWidth,half=width/2;
 if(width&&width+16<window.innerWidth)el.style.left=Math.max(half+8,Math.min(window.innerWidth-half-8,parseFloat(el.style.left)))+'px';
 setTimeout(()=>{el.remove();railOverlays.delete(el)},duration);
 return el;
}
function clearRailOverlays(){clearTimeout(revealTimer);for(const el of railOverlays)el.remove();railOverlays.clear()}
function deny(sound,text){
 notice=text;
 bbAudio.effect(sound,sound==='brush'?{duration:.28,volume:.55,rate:.8}:{});
 for(const el of [...railOverlays])if(el.classList.contains('bb-rail-note')){el.remove();railOverlays.delete(el)}
 const el=document.createElement('div');el.className='bb-rail-note';el.setAttribute('role','status');el.textContent=text;
 el.style.cssText='box-sizing:border-box;width:max-content;max-width:min(300px,80vw);padding:6px 10px;border:1px solid #b59662;border-radius:6px;background:#302b22f2;color:#f4dfb5;font:bold 14px Georgia;text-align:center';
 railOverlay(el,x,y-85,1500);
}
function revealRailItem(p,item){
 const el=document.createElement('div');el.className='bb-rail-find';
 el.style.cssText='width:64px;height:64px;display:flex;align-items:center;justify-content:center;filter:drop-shadow(0 0 5px #f4d58d) drop-shadow(0 3px 3px #21180f)';
 const im=document.createElement('img');im.src=item.image||'';im.alt=item.name||'Find';
 im.style.cssText='display:block;width:100%;height:100%;object-fit:contain';
 el.append(im);railOverlay(el,p.x,p.y-10,1150);
 findSound(item);
 notice='Found '+item.name+'.';
 stop();revealing=true;
 revealTimer=setTimeout(()=>{revealing=false;if(alive&&p.pending===item)find(p)},950);
}
function ground(dig){if(modal||climbing||revealing||performance.now()<until)return;
let p=nearest('ground');
if(!p){deny('denied','Move closer to a search patch.');return}
if(initializeRailGround(p))save();
if(p.pending){find(p);return}
if(dig&&(!gear||shovelWear<=0)){notice=gear?shovelBrokenNote():'Buy a shovel at the General Store.';return}
if(!p.loot.length&&((Number(p.depth)||0)>0||p.raked)){
 if(dig)deny('dry',p.depth?'This hole is already dug out. Nothing left.':'Nothing left to dig here.');
 else deny('brush',p.raked?(field?'Already raked. Nothing left here.':'Already raked. Nothing left here; try another search patch.'):'Already cleared. Nothing left to rake here.');
 return;
}
if(!spend(dig?7:4))return;if(dig){let worn=shovelStage()===4;applyShovelWear('rail');if(worn&&p.halfDig!==1){p.halfDig=1;notice=gear?'Worn shovel — swipe again to dig deeper.':shovelBrokenNote();pose='dig';until=performance.now()+Math.max(850,950/boost());save();return}p.halfDig=0}pose=dig?'dig':'rake';until=performance.now()+Math.max(850,950/boost());if(dig)p.depth++;else p.raked=true;
if(field&&!dig){
 fieldRakeAction={p,start:performance.now(),end:until};
 if(Math.abs(p.x-x)>2)facing=p.x<x?-1:1;

}
if(!dig)bbAudio.effect('brush',{duration:.4});if(p.loot.length){
 p.pending=excavationFind(p.loot.shift());
 revealRailItem(p,p.pending);
}else{
 if(dig)bbAudio.effect('dig',{duration:.4});
 notice=dig&&shovelBroken?shovelBrokenNote():dig?'You dug this hole. Nothing buried here.':'Raked the surface. Nothing here.';
}
save()}
btn('Food & drink',()=>{if(!modal&&!climbing){modal=true;stop();foodMenu(root,n=>{privyEnergy=Math.min(100,privyEnergy+n);save()});let p=root.lastElementChild;let observer=new MutationObserver(()=>{if(!p.isConnected){modal=false;observer.disconnect()}});observer.observe(root,{childList:true})}});const railRakeButton=btn('Rake',()=>ground(false)),railDigButton=!field?btn('Dig',()=>ground(true)):null;let leaveRail=()=>{alive=false;clearRailOverlays();st.x=x;st.y=y;save();root.remove();dumpActive=false;dx=dy=0;keys={}};let walkExit=bbWalkExit(x,y,leaveRail);bbBindEntryExit(cv,walkExit);bbMoveGameExit(btn('Leave',leaveRail),cv);
function railGroundSprite(p){
 const depth=Math.max(0,Number(p.depth)||0);
 if(!depth)return p.halfDig===1?'hole-1':p.raked?'rail-spot-raked':'rail-spot-grass';
 const remaining=Array.isArray(p.loot)?p.loot.length:0;
 if(!remaining||depth>=6)return 'rail-spot-dig';
 const total=Math.max(depth+remaining,Number(p.lootTotal)||0,depth+1);
 const progress=depth/total;
 if(progress<=1/3)return 'hole-2';
 if(progress<=2/3)return 'hole-4';
 return 'hole-5';
}
if(!field)for(const n of ['rail-spot-grass','rail-spot-raked','hole-1','hole-2','hole-4','hole-5','rail-spot-dig'])railImage(n);
const poleBird=field?null:bbCreatePoleBird({
 poles:()=>st.sites.filter(p=>p.type==='pole'),
 player:{x,y},
 hasInsulators:p=>Array.isArray(p.items)&&p.items.some(Boolean),
 scale:1,
 ground:p=>({x:p.x+30,y:p.y+20}),
 pole:p=>({image:railImage('rail-pole-bare-'+p.variant),width:railPoleWidth,height:railPoleHeight,variant:p.variant})
});
let last=performance.now();function frame(t){if(cv.isConnected)resizeRailView();if(!alive)return;if((!isOpen(activeVenue)||night()&&!hasLight())){alive=false;root.remove();dumpActive=false;save();msg='Site closed or flashlight exhausted — returned to truck.';return}let dt=Math.min(.05,(t-last)/1000);last=t;const railRect=cv.getBoundingClientRect();
const railPhoneScale=window.innerWidth<=768&&railRect.width>0&&railRect.height>0?Math.max(railRect.width/cv.width,railRect.height/cv.height)/Math.min(railRect.width/600,railRect.height/480):1;
const railWalk=bbSceneWalkFactor(field?'field':'rail',Math.min(1.65,Math.max(1,railPhoneScale)));if(!field&&usedGear.boots&&!railGear&&ax>0&&Math.floor((x+ax*125*railWalk*dt)/1000)>Math.floor(x/1000))wearUsed('boots');if(climbing&&climbing.down&&t-climbing.start>=1400){climbing=null;notice='Back on the ground.';if(!ropeOwned)wearUsed('rope');if(!gloves)wearUsed('gloves')}if(!modal&&!climbing&&(!field||t>=until)){if(!field&&ax>0&&x+ax*125*railWalk*dt>=limit&&railGear<3)notice=['Your feet are getting sore. You need hiking boots.','The terrain is too rough. You need heavy-duty boots and climbing gear.','You need premium boots and excavation gear to continue.'][railGear];x=Math.max(25,Math.min(limit,x+ax*125*railWalk*dt));y=Math.max(field?100:35,Math.min(field?425:H-25,y+ay*125*railWalk*dt));st.x=x;st.y=y;if(walkExit(x,y,!!(ax||ay)))return}bbDimCooldown(railRakeButton,performance.now()<until);bbDimCooldown(railDigButton,performance.now()<until);let _railCam=railCamera(),cam=_railCam.x,camY=_railCam.y;ctx.fillStyle='#647343';ctx.fillRect(0,0,cv.width,cv.height);ctx.save();ctx.translate(-cam,-camY);if(field){draw('field-raking-map',0,0,W,H)}else{let im=art['rail-picking-painted'];if(!im){im=new Image();im.src='rail-picking-painted.jpg';art['rail-picking-painted']=im}if(im.complete&&im.naturalWidth){let tw=1280*H/720,first=Math.floor((cam-tw)/tw);for(let n=first;n*tw<cam+cv.width+tw;n++){let left=n*tw;if(((n%2)+2)%2===1){ctx.save();ctx.translate(left+tw,0);ctx.scale(-1,1);ctx.drawImage(im,0,0,tw,H);ctx.restore()}else ctx.drawImage(im,left,0,tw,H)}}}if(!field&&camY<0){const im=art['rail-picking-painted'];if(im&&im.complete&&im.naturalWidth){const tw=1280*H/720,first=Math.floor((cam-tw)/tw);for(let n=first;n*tw<cam+cv.width+tw;n++){const left=n*tw;ctx.save();if(((n%2)+2)%2===1){ctx.translate(left+tw,0);ctx.scale(-1,-1)}else{ctx.translate(left,0);ctx.scale(1,-1)}ctx.drawImage(im,0,0,tw,H);ctx.restore()}}}for(let p of st.sites){if(p.x<cam-100||p.x>cam+cv.width+100)continue;if(p.type==='pole'){draw('rail-pole-bare-'+p.variant,p.x-railPoleWidth/2,p.y-railPoleHeight,railPoleWidth,railPoleHeight);let left=p.items.filter(Boolean).length;let slots=left===1?[0.22]:left===2?[0.18,0.82]:left===3?[0.14,0.32,0.82]:left>=4?[0.12,0.30,0.70,0.88]:[];let sm=ctx.imageSmoothingEnabled;ctx.imageSmoothingEnabled=false;for(let sx of slots){draw('pole-insulator',p.x-railPoleWidth/2+sx*railPoleWidth-7*railPoleScale,p.y-(120-3)*1.1*railPoleScale,14*railPoleScale,21*railPoleScale)}ctx.imageSmoothingEnabled=sm}else if(field){
 const active=fieldRakeAction&&fieldRakeAction.p===p&&t<fieldRakeAction.end;
 const progress=active?Math.max(0,Math.min(1,(t-fieldRakeAction.start)/(fieldRakeAction.end-fieldRakeAction.start))):1;
 if(fieldDebrisRemaining(p)||active){
  const remaining=(p.loot?.length||0)+(p.pending?1:0);
  const total=Math.max(1,Number(p.lootTotal)||1);
  let size=!p.raked?1:Math.max(.45,Math.sqrt(remaining/total));
  let alpha=1,shift=0;
  if(active){
   shift=Math.sin(progress*Math.PI*4)*5*(1-progress);
   if(!fieldDebrisRemaining(p)){size=Math.max(0,1-progress);alpha=1-progress;}
  }
  ctx.save();
  try{
   ctx.globalAlpha*=alpha;
   ctx.shadowColor='rgba(35,20,8,.85)';ctx.shadowBlur=3;ctx.shadowOffsetY=2;
   const w=56*size,h=28*size;
   if(w>0&&h>0)draw('barn-hay-loose',p.x-w/2+shift,p.y+4-h*.7,w,h);
   if(active){
    ctx.shadowBlur=0;ctx.shadowOffsetY=0;ctx.lineWidth=2;ctx.lineCap='round';
    for(let j=0;j<6;j++){
     const side=j%2?1:-1;
     const px=p.x+side*(4+progress*(12+j*2));
     const py=p.y-Math.sin(progress*Math.PI)*(5+j%3*4)+(j%3);
     ctx.globalAlpha=alpha*(1-progress);
     ctx.strokeStyle=j%3?'#e4c47b':'#f2dda4';
     ctx.beginPath();ctx.moveTo(px-2,py+1);ctx.lineTo(px+3,py-1);ctx.stroke();
    }
   }
  }finally{ctx.restore();}
 }
}else draw(railGroundSprite(p),p.x-32,p.y-20,64,40)}let action=t<until?pose:'walk',num=action==='walk'?6:4,fr=(Math.abs(ax)+Math.abs(ay)>0||t<until)?1+Math.floor(t/110)%num:1;if(!modal&&Math.abs(ax)>.08)facing=ax<0?-1:1;ctx.save();let rise=climbing?Math.min(1,Math.max(0,(t-climbing.start)/1400)):0;if(climbing&&climbing.down)rise=1-rise;ctx.restore();let _railSid=field?'field':'rail',_railW=field?600:4000,_railLbl=field?'Peter’s Field':'Rail Picking';if(typeof BBSceneAnims!=='undefined')BBSceneAnims.draw(_railSid,'behind',ctx,dt,{w:_railW,h:480,canvas:cv,label:_railLbl});ctx.save();if(climbing){const off=bbSceneClimbOffset(cv.dataset.bbPlayerScene),pole=climbing.pole;const climbX=pole?bbPoleCenter(pole,railImage('rail-pole-bare-'+pole.variant),railPoleWidth):x,climbY=pole?pole.y:y;ctx.translate(climbX+off.x,climbY-rise*railClimbRise+off.y)}else ctx.translate(x,y-rise*85);ctx.scale(facing,1);if(climbing)bbClimbDraw(ctx,t,67.2,true);else{
 const im=railImage('rail-'+action+'-'+fr);
 if(action==='walk'){
  bbWithPlayerReference(ctx,{visible:67.2,footY:0,centerX:0},()=>bbScaledPlayerArt(ctx,0,0,()=>draw('rail-'+action+'-'+fr,-26.6,-67.2,53.2,67.2)));
 }else if(im.complete&&im.naturalWidth){
  const railWalkRef=railImage('rail-walk-1'),railWalkBounds=railBounds['rail-walk-1'];
  let railCenterX=0;
  if(railWalkRef.complete&&railWalkRef.naturalWidth&&railWalkBounds){
   const b=railWalkBounds;
   railCenterX=(bbSpriteBounds(railWalkRef).center*railWalkRef.naturalWidth-b[0]-b[2]/2)*67.2/b[3];
  }
  bbWithPlayerReference(ctx,{visible:67.2,footY:0,centerX:railCenterX},()=>{
   const w=67.2*im.naturalWidth/im.naturalHeight;
   bbCalDraw(ctx,im,action,-w/2,-67.2,w,67.2,'side',fr,false);
  });
 }else bbScaledPlayerArt(ctx,0,0,()=>draw('rail-'+action+'-'+fr,-26.6,-67.2,53.2,67.2));
}ctx.restore();if(typeof BBSceneAnims!=='undefined')BBSceneAnims.draw(_railSid,'front',ctx,dt,{w:_railW,h:480,canvas:cv,label:_railLbl});if(poleBird)poleBird.draw(ctx,{x,y},!modal);ctx.restore();shade(ctx,cv.width,cv.height,x-cam,y-camY);paintDigMeters(head,privyEnergy,(field?'Peter’s Field':'Rail picking · Section '+(1+Math.floor(x/1000))+'/4')+' · Bag '+bagCount()+'/'+bag+' · Junk '+bagCount(true)+'/'+bagLimit(true)+' | '+notice,null,sessionFinds);requestAnimationFrame(frame)}requestAnimationFrame(frame)
}
