function openRiverTrail(dump=false){
dumpActive=true;dx=dy=0;keys={};const W=480,H=dump?480*1280/720:4000;let V=dump?H:650;const riverPoleScale=dump?1:1.2,riverPoleWidth=50*riverPoleScale,riverPoleHeight=95*riverPoleScale;const _rtSceneId=dump?'river-dump':'river-trail',_rtLabel=dump?'River Rail Dump':'River Rail Trail';const dumpSpots=[{x:146.7,y:430,t:'water'},{x:153.3,y:520,t:'water'},{x:151.3,y:610,t:'water'},{x:145.3,y:700,t:'water'},{x:133.3,y:790,t:'water'},{x:250,y:167.3,t:'water'},{x:330,y:182.7,t:'water'},{x:300,y:300,t:'ground'},{x:380,y:330,t:'ground'},{x:250,y:420,t:'ground'},{x:340,y:450,t:'ground'},{x:420,y:420,t:'ground'},{x:220,y:520,t:'ground'},{x:320,y:540,t:'ground'},{x:410,y:540,t:'ground'},{x:200,y:620,t:'ground'},{x:300,y:640,t:'ground'},{x:400,y:640,t:'ground'},{x:200,y:720,t:'ground'},{x:310,y:730,t:'ground'},{x:420,y:720,t:'ground'},{x:210,y:810,t:'ground'},{x:320,y:820,t:'ground'},{x:420,y:810,t:'ground'}];const dumpLeft=[null,null,null,null,null,null,null,null,null,null,null,null,null,null,null,null,null,null,null,null,null,null,null,null,null,262.0,253.4,248.7,244.0,222.7,212.7,201.4,191.4,184.0,175.4,170.0,163.4,158.0,153.4,149.4,145.4,142.0,138.7,137.4,136.0,134.0,131.4,133.4,133.4,131.4,133.4,134.7,134.0,132.0,133.4,133.4,133.4,132.0,131.4,130.0,128.0,128.7,130.7,132.7,132.7,134.7,135.4,138.0,137.4,135.4,142.7,144.0,144.7,145.4,144.7,143.4,142.0,139.4,136.7,136.0,134.0,133.4,132.7,129.4,129.4,133.4,131.4,135.4,137.4,137.4,132.7,139.4,140.0,140.7,138.7,137.4,135.4,132.7,127.4,126.0,120.0,119.4,116.0,111.4,112.0,110.7,108.7,110.0,110.7,112.0,112.0,115.4,114.0,118.7,117.4,116.0,118.0,114.7,112.0,110.7,108.7,108.0,109.4,108.7,107.4,109.4,110.7,111.4,112.0,113.4,116.0,113.4,114.7,118.0,107.4,106.0,114.0,116.0,113.4,111.3,110.0,110.7,108.7,108.7,109.4,108.7,110.7,110.0,110.0,112.7,114.0,115.4,118.7,119.4,122.0,123.4,128.7,122.7,128.0,135.4],dumpRight=[null,null,null,null,null,null,null,null,null,null,null,null,null,null,null,null,null,null,null,null,null,null,null,null,null,258.7,269.3,287.3,308.7,328.0,338.0,357.3,366.0,381.3,409.3,413.3,419.3,479.3,479.3,479.3,479.3,479.3,479.3,479.3,479.3,479.3,479.3,479.3,479.3,479.3,479.3,479.3,479.3,479.3,479.3,479.3,479.3,479.3,479.3,479.3,479.3,479.3,479.3,479.3,479.3,479.3,479.3,479.3,479.3,479.3,479.3,479.3,479.3,479.3,479.3,479.3,479.3,479.3,479.3,479.3,479.3,479.3,479.3,479.3,479.3,479.3,479.3,479.3,479.3,479.3,479.3,479.3,479.3,479.3,479.3,479.3,479.3,479.3,479.3,479.3,479.3,479.3,479.3,479.3,479.3,479.3,479.3,479.3,479.3,479.3,479.3,479.3,479.3,479.3,479.3,479.3,479.3,479.3,479.3,479.3,479.3,479.3,479.3,479.3,479.3,479.3,479.3,479.3,479.3,479.3,479.3,479.3,479.3,479.3,479.3,479.3,479.3,479.3,479.3,479.3,479.3,479.3,479.3,479.3,479.3,479.3,479.3,479.3,479.3,479.3,479.3,479.3,479.3,479.3,479.3,479.3,479.3,479.3,479.3,479.3],dumpTop=[null,null,null,null,null,null,null,null,null,null,null,null,null,null,null,null,null,null,753.3,648.0,552.7,544.0,535.3,531.3,245.3,235.3,222.0,212.7,206.0,200.0,194.7,191.3,184.0,180.7,178.0,174.0,170.7,168.7,165.3,164.7,161.3,159.3,156.0,154.7,154.0,152.7,146.7,140.0,136.7,136.0,137.3,141.3,146.0,146.0,146.0,146.7,148.0,150.0,151.3,153.3,154.7,156.0,157.3,158.7,162.7,164.7,164.7,167.3,170.0,172.7,176.0,177.3,178.7,181.3,184.0,184.0,187.3,182.0,190.0,194.0,196.7,198.0,200.0,200.7,199.3,198.7,202.0,202.0,200.7,200.0],dumpStep=8*480/720;function dumpAt(arr,v){let idx=v/dumpStep,i=Math.floor(idx),fr=idx-i;i=Math.max(0,Math.min(arr.length-2,i));let a=arr[i],b=arr[i+1];if(a==null&&b==null)return null;if(a==null)return b;if(b==null)return a;return a+(b-a)*fr}const dumpLeftAt=y=>{let v=dumpAt(dumpLeft,y);return v==null?W:v},dumpRightAt=y=>{let v=dumpAt(dumpRight,y);return v==null?0:v},dumpTopAt=x=>{let v=dumpAt(dumpTop,x);return v==null?H:v};function dumpClamp(px,py){for(let k=0;k<4;k++){let top=dumpTopAt(px)+8;if(py<top)py=top;py=Math.min(H-18,py);let lo=dumpLeftAt(py)+12,hi=Math.min(W-12,dumpRightAt(py)-12);if(hi<lo)px=(lo+hi)/2;else px=Math.max(lo,Math.min(hi,px))}return [px,py]}function dumpNearShore(px,py){return px-dumpLeftAt(py)<90||(dumpRightAt(py)<W-6&&dumpRightAt(py)-px<90)||py-dumpTopAt(px)<90}const trailShore=[56.7, 60.0, 61.3, 56.7, 54.0, 54.7, 54.0, 54.0, 55.3, 57.3, 61.3, 63.3, 68.0, 70.0, 75.3, 88.7, 98.0, 113.3, 128.0, 136.0, 136.7, 120.0, 109.3, 91.3, 83.3, 74.0, 71.3, 70.7, 67.3, 62.0, 60.7, 60.7, 64.0, 70.7, 70.7, 72.0, 72.7, 74.7, 80.0, 82.0, 88.7, 94.0, 101.3, 105.3, 106.7, 108.0, 107.3, 106.7, 104.0, 98.0, 96.0, 93.3, 91.3, 84.0, 83.3, 88.0, 93.3, 98.0, 99.3, 100.7, 75.3, 104.7, 105.3, 106.0, 108.0, 109.3, 108.7, 108.0, 107.3, 110.0, 110.0, 104.0, 103.3, 101.3, 96.0, 96.7, 97.3, 98.7, 92.7, 88.0, 78.7, 73.3, 72.0, 72.0, 71.3, 70.0, 72.0, 76.7, 85.3, 88.7, 107.3, 134.0, 152.7, 154.0, 135.3, 120.0, 100.7, 84.0, 74.0, 68.7, 67.3, 66.7, 64.7, 66.0, 66.7, 66.7, 76.0, 73.3, 72.7, 82.0, 83.3, 84.0, 87.3, 100.0, 104.0, 103.3, 102.7, 104.0, 107.3, 110.0, 113.3, 108.0, 106.0, 99.3, 88.7, 84.7, 79.3, 73.3, 73.3, 74.7, 74.7, 74.7, 94.0, 101.3, 113.3, 119.3, 125.3, 129.3, 130.0, 130.0, 130.7, 129.3, 135.3, 136.0, 131.3, 126.7, 120.7, 120.0, 116.7, 68.7, 67.3, 68.7, 68.0, 68.0, 67.3, 68.0, 68.7, 73.3, 75.3, 72.7];const trailTileH=480*1280/720;function trailBank(y){let tile=Math.floor(y/trailTileH),local=y-tile*trailTileH,fy=local/trailTileH;if(((tile%2)+2)%2===1)fy=1-fy;let idx=fy*(trailShore.length-1),i=Math.floor(idx),f=idx-i,a=trailShore[Math.max(0,Math.min(trailShore.length-1,i))],b=trailShore[Math.max(0,Math.min(trailShore.length-1,i+1))];return a+(b-a)*f+26}const bank=y=>dump?dumpLeftAt(y):trailBank(y);
let st=dump?riverRailDumpState:riverState;if(dump&&st&&st.layout!==2&&st.layout!==3){st=null}if(!st){st={layout:dump?2:1,day,energy:100,sites:Array.from({length:dump?17:32},(_,i)=>({x:i%3===0?135:i%3===1?250:355,y:H-150-i*115+(dump?(i%4)*9:0),type:i%3===0?'water':i%3===1?'ground':'pole',depth:0,pending:null}))};if(dump){st.sites=Array.from({length:24},(_,i)=>{let y=200+(i%8)*78,water=i%4===0;return {x:water?bank(y)-32:Math.min(455,bank(y)+25+Math.floor(i/8)*48),y,type:water?'water':'ground',depth:0,pending:null}});riverRailDumpState=st;}else riverState=st;save()}let repairedPole=false;for(let p of st.sites)if(p.type==='pole'&&p.pending&&!isPoleInsulator(p.pending)){p.pending=replacementPoleInsulator();repairedPole=true}if(repairedPole)save();if(dump){if(st.sites.length!==dumpSpots.length){st.sites=dumpSpots.map(q=>({x:q.x,y:q.y,type:q.t,depth:0,pending:null}))}st.sites.forEach((p,i)=>{p.x=dumpSpots[i].x;p.y=dumpSpots[i].y;p.type=dumpSpots[i].t});if(st.layout!==3){st.layout=3;st.px=null;st.py=null}}if(!dump)for(let p of st.sites)if(p.type==='water')p.x=Math.max(28,bank(p.y)-38);for(let p of st.sites)if(p.type==='pole'){p.x=305;if(!dump){if(p.insulators==null){let k=st.sites.indexOf(p);p.insulators=1+(Math.floor(k/3)*3+1)%4}if(p.insulatorsLeft==null)p.insulatorsLeft=p.depth>=2?0:Math.max(0,p.insulators-(p.depth||0))}}if(st.day!==day){st.day=day;st.energy=100}let x=dump?300:260,y=H-60,ax=0,ay=0,alive=true,modal=false,action='',until=0,sessionFinds=[],notice=dump?'Search the abandoned ash and scrap piles.':'Head north along the river.',facing=1,climbStart=0,climbDown=0,climbPole=null;
let root=document.createElement('div');root.style.cssText='position:fixed;inset:0;z-index:110;background:#29251c;color:#f4dfb5;display:flex;flex-direction:column;touch-action:none';document.body.append(root);let head=document.createElement('div'),cv=document.createElement('canvas'),bar=document.createElement('div');head.style.cssText='padding:8px;font:bold 14px Georgia';cv.width=W;cv.height=V;const riverOriginalStyle=dump?'flex:1;min-height:0;width:auto;max-width:100%;aspect-ratio:'+W+' / '+H+';align-self:center;object-fit:contain':'width:100%;flex:1;min-height:0;object-fit:contain';cv.style.cssText=riverOriginalStyle;bar.style.cssText='display:flex;flex-wrap:wrap;align-items:center;justify-content:center;gap:5px;padding:8px';root.append(head,cv,bar);cv.dataset.bbPlayerScene=dump?'river-dump':'river-trail';let riverPhone=null;
function resizeRiverView(){
 const phone=window.innerWidth<=768;
 if(phone!==riverPhone){
  riverPhone=phone;
  cv.style.width=phone||!dump?'100%':'auto';
  cv.style.objectFit=phone?'fill':'contain';
  cv.style.alignSelf=phone||!dump?'':'center';
  cv.style.aspectRatio=phone||!dump?'':''+W+' / '+H;
 }
 const r=cv.getBoundingClientRect();
 const next=phone&&r.width>0&&r.height>0?Math.max(1,Math.min(Math.floor(H),Math.round(W*r.height/r.width))):(dump?H:650);
 if(next!==cv.height||V!==next){V=next;cv.height=next;}
}
resizeRiverView();
let ctx=cv.getContext('2d'),art={};let sceneZoom=dump?1.65:1;let zb=document.createElement('button');zb.className='dig-zoom';zb.innerHTML='<img src="ui-zoom.png" alt="Zoom">';zb.setAttribute('aria-pressed',String(sceneZoom>1));zb.onclick=()=>{sceneZoom=sceneZoom===1?1.65:1;zb.setAttribute('aria-pressed',String(sceneZoom>1))};bar.append(zb);
function draw(n,x,y,w,h){if(!art[n]){let im=new Image();art[n]=im;if(n.startsWith('rail-tree-')||n==='rail-bush')im.onload=()=>{let c=document.createElement('canvas');c.width=im.naturalWidth;c.height=im.naturalHeight;let g=c.getContext('2d');g.drawImage(im,0,0);let d=g.getImageData(0,0,c.width,c.height);for(let k=0;k<d.data.length;k+=4){let lo=Math.min(d.data[k],d.data[k+1],d.data[k+2]),hi=Math.max(d.data[k],d.data[k+1],d.data[k+2]);if(lo>185&&hi-lo<30)d.data[k+3]=0;else if(lo>160&&hi-lo<22)d.data[k+3]=Math.round(d.data[k+3]*(185-lo)/25)}g.putImageData(d,0,0);art[n]=c};if(/^rail-(walk|dig|rake|climb)-\d+$/.test(n)){im.onerror=()=>{im.onerror=null;im.src=n+'.png'};im.src=n+'.webp'}else im.src=n+'.png'}let im=art[n];if(im.tagName==='CANVAS'||im.complete&&im.naturalWidth)ctx.drawImage(im,x,y,w,h)}
function soft(n,x,y,w,h,alpha=1,rotate=false){let key='soft-'+n;if(!art[key]){let im=new Image();art[key]=im;im.onload=()=>{let c=document.createElement('canvas');c.width=c.height=128;let g=c.getContext('2d');g.drawImage(im,0,0,128,128);g.globalCompositeOperation='destination-in';for(let axis of [0,1]){let m=g.createLinearGradient(0,0,axis?0:128,axis?128:0);m.addColorStop(0,'transparent');m.addColorStop(.22,'black');m.addColorStop(.78,'black');m.addColorStop(1,'transparent');g.fillStyle=m;g.fillRect(0,0,128,128)}art[key]=c};im.src=n+'.png'}let c=art[key];if(c.tagName==='CANVAS'){ctx.save();ctx.globalAlpha=alpha;if(rotate){ctx.translate(x+w,y);ctx.rotate(Math.PI/2);ctx.drawImage(c,0,0,h,w)}else ctx.drawImage(c,x,y,w,h);ctx.restore()}}function btn(t,fn){let b=document.createElement('button');b.textContent=t;b.style.cssText='position:static;padding:9px;touch-action:manipulation';b.onclick=fn;bar.append(b);return b}
BBPlayer.enterScene(dump?'river-dump':'river-trail',{dark:()=>night()});BBControls.styleBar(bar);function stop(){ax=ay=0;joyCtrl&&joyCtrl.reset()}let joyCtrl=BBControls.createJoystick({onMove:(nx,ny)=>{ax=nx;ay=ny},onEnd:stop});bar.append(joyCtrl.el);
function spend(n){if(privyEnergy<n){notice='Out of energy — rest or eat to continue.';return false}privyEnergy-=n;save();return true}
function riverPoleInsulator(p){let distance=(H-p.y)/H,n=Math.random(),rare=.005+distance*.075,uncommon=.10+distance*.20,id=n<rare?'maydwell':n<rare+uncommon?'brookfield':'hemingray',a=definitions.find(q=>q[0]===id);return poleInsulatorFind()||{id:a[0],name:a[1],rarity:a[2],value:a[3],image:a[4],category:a[5],condition:'Mint',heightInches:itemHeights[id]||5}}
function find(p){if(!dump&&p.type==='pole'){return riverPoleTop(p)}return riverFind(p)}
function riverPoleTop(p){
 modal=true;stop();
 let box=document.createElement('div');root.append(box);
 const count=Math.max(1,Number(p.insulatorsLeft)||1);
 if(!Array.isArray(p.poleInsulators)||p.poleInsulators.filter(Boolean).length!==count){
  p.poleInsulators=[p.pending];
  while(p.poleInsulators.length<count)p.poleInsulators.push(riverPoleInsulator(p));
  p.poleRemoved=false;
 }
 // Keep the same pin positions; distribute the initial contents in a stable order.
 if(!p.poleInsulators.includes(p.pending))p.pending=p.poleInsulators.find(Boolean);
 p.poleInsulators=p.poleInsulators.map(item=>!item||isPoleInsulator(item)?item:replacementPoleInsulator());
 if(!p.poleInsulators.includes(p.pending))p.pending=p.poleInsulators.find(Boolean);
 let closed=false;
 function close(){
  if(closed)return;closed=true;panel.done();box.remove();modal=false;
  if(action==='climb'){climbDown=performance.now();until=climbDown+1400}
  save();
 }
 let index=p.poleInsulators.indexOf(p.pending);
 function finish(){
  if(closed)return;
  p.poleInsulators[index]=null;
  if(p.insulatorsLeft>0)p.insulatorsLeft--;
  p.pending=null;delete p.poleRemoved;
  close();
 }
 function decide(){
  p.poleRemoved=true;p.pending=p.poleInsulators[index];save();
  const item=p.pending;
  panel.decide(index,[
   ['Keep',()=>{
    if(recover(item)){sessionFinds.push(item);finish()}
    else swapFind(item,()=>{sessionFinds.push(item);finish()});
   }],
   ['Discard',()=>finish()]
  ]);
 }
 const panel=bbPoleTop(box,p.poleInsulators,(item,i)=>{index=i;decide()},close);
 if(p.poleRemoved)decide();
 save();
}
function riverFind(p){modal=true;stop();let box=document.createElement('div');box.style.cssText='position:absolute;inset:8%;z-index:2;background:#30271b;padding:12px;overflow:auto;touch-action:pan-y';root.append(box);function close(){box.remove();modal=false;if(action==='climb'){climbDown=performance.now();until=climbDown+1400}save()}box.append(itemCard(p.pending,[['Keep',()=>{if(recover(p.pending)){sessionFinds.push(p.pending);if(p.type==='pole'&&!dump&&p.insulatorsLeft>0)p.insulatorsLeft--;p.pending=null;close()}else swapFind(p.pending,()=>{sessionFinds.push(p.pending);if(p.type==='pole'&&!dump&&p.insulatorsLeft>0)p.insulatorsLeft--;p.pending=null;close()})}],['Discard',()=>{if(p.type==='pole'&&!dump&&p.insulatorsLeft>0)p.insulatorsLeft--;p.pending=null;close()}],['Back',close]]))}
function search(type){if(modal||performance.now()<until)return;let p=st.sites.filter(q=>q.type===type&&Math.hypot(q.x-x,q.y-y)<(type==='water'?115:85)).sort((a,b)=>Math.hypot(a.x-x,a.y-y)-Math.hypot(b.x-x,b.y-y))[0];if(!p){notice='Approach a '+(type==='water'?'shallow search patch':type==='pole'?'telegraph pole':'ground patch')+'.';return}if(p.pending){
 if(type!=='pole')return find(p);
 let side=x<p.x?-1:1;
 action='climb';climbPole=p;x=p.x;y=p.y;facing=side===-1?1:-1;
 climbStart=performance.now();climbDown=0;until=climbStart+1400;stop();
 notice='Climbing pole…';
 if(poleBird){try{poleBird.climb(p)}catch(e){console.warn('Pole bird could not take off:',e)}}
 setTimeout(()=>{if(!alive)return;if(p.pending)find(p);},1400);
 return;
}if(type==='water'&&!diveGear.waders){notice='Buy waders to search the shallows.';return}if(type==='ground'&&(!gear||shovelWear<=0)){notice=shovelBroken?shovelBrokenNote():'Shovel required.';return}if(type==='pole'&&!dump?(p.insulatorsLeft||0)<=0:p.depth>=(type==='pole'?2:6)){notice=type==='pole'?'This pole is picked clean.':'This spot is exhausted.';return}if(!spend(type==='pole'?8:5))return;if(type==='water')bbAudio.effect('wadeSplash');if(type==='ground'){bbAudio.effect('dig');let worn=shovelStage()===4;applyShovelWear('rail');if(worn&&p.halfDig!==1){p.halfDig=1;action='dig';until=performance.now()+950;stop();notice=gear?'Worn shovel — swipe again to dig deeper.':shovelBrokenNote();save();return}p.halfDig=0}p.depth++;action=type==='water'?'search':type==='pole'?'climb':'dig';until=performance.now()+(type==='pole'?1400:950);stop();notice=type==='water'?'Searching river sediment…':type==='pole'?'Climbing pole…':'Digging…';if(type==='water'&&!dump){x=p.x;y=p.y;facing=-1}if(type==='pole'){let side=x<p.x?-1:1;climbPole=p;x=p.x;y=p.y;facing=side===-1?1:-1;climbStart=performance.now();climbDown=0;if(poleBird){try{poleBird.climb(p)}catch(e){console.warn('Pole bird could not take off:',e)}}}if(type==='pole'){p.pending=riverPoleInsulator(p);if(!dump&&Array.isArray(p.poleInsulators)){const saved=p.poleInsulators.find(Boolean);if(saved)p.pending=saved}}else if((type==='water'&&p.depth===1)||Math.random()<.45+p.depth*.04)p.pending=(type==='ground'&&!dump?railDumpLoot(p.depth):rollItem(p.depth,type==='water'?'dive':'dig','river'));save();setTimeout(()=>{if(!alive)return;if(p.pending)find(p);else notice=type==='ground'&&shovelBroken?shovelBrokenNote():'Nothing yet. Try again.'},type==='pole'?1400:950)}
let targetType='water';let searchBtn=btn('Search river',()=>search(targetType));searchBtn.dataset.fixedIcon='1';searchBtn.classList.add('bb-icon');function updateAction(){let near=st.sites.filter(q=>Math.hypot(q.x-x,q.y-y)<(q.type==='water'?115:85)).sort((a,b)=>Math.hypot(a.x-x,a.y-y)-Math.hypot(b.x-x,b.y-y));let p=near[0];targetType=p?p.type:'water';let label=targetType==='pole'?'Climb':targetType==='ground'?'Dig':'Search river',icon=targetType==='pole'?'climb':targetType==='ground'?'dig':'search';if(searchBtn.textContent!==label)searchBtn.textContent=label;searchBtn.style.setProperty('--bb-icon','url(ui-'+icon+'.png)');searchBtn.title=label;searchBtn.setAttribute('aria-label',label)}updateAction();btn('Fish',()=>{if(modal||performance.now()<until)return;if(dump?!dumpNearShore(x,y):x>bank(y)+85){notice='Move closer to the river.';return}let missing=[['rod','rod'],['tackle','tackle box'],['bait','bait']].filter(([id])=>!diveGear[id]).map(q=>q[1]);if(missing.length){notice='Missing: '+missing.join(', ');return}if(!spend(3))return;diveGear.bait--;if(!dump)x=Math.min(x,bank(y)+15);facing=-1;action='fish';until=performance.now()+2500;stop();notice='Waiting for a bite…';save();setTimeout(()=>{if(!alive)return;if(Math.random()<(clock>=360&&clock<540||clock>=1020&&clock<1200?.85:clock>=540&&clock<1020?.30:.15)){if(foodFull()){notice='Food bag full. Released the trout.';save();return}bbAudio.effect('fishSplash');st.firstFish=true;provisions.fish=(provisions.fish||0)+1;notice='Caught a fish! Added to food bag.'}else notice='The fish got away.';save()},2500)});btn('Food',()=>{if(!modal&&performance.now()>=until){modal=true;stop();foodMenu(root,n=>{privyEnergy=Math.min(100,privyEnergy+n);save()});let p=root.lastElementChild;let ob=new MutationObserver(()=>{if(!p.isConnected){modal=false;ob.disconnect()}});ob.observe(root,{childList:true})}});let leaveRiver=()=>{alive=false;save();root.remove();dumpActive=false;dx=dy=0;keys={}};let walkExit=bbWalkExit(x,y,leaveRiver);bbBindEntryExit(cv,walkExit);bbMoveGameExit(btn('Leave',leaveRiver),cv);
const inShallows=()=>dump?diveGear.waders&&dumpNearShore(x,y)&&st.sites.some(q=>q.type==='water'&&Math.hypot(q.x-x,q.y-y)<32):x<bank(y);let wasWading=!!inShallows();let movingRiver=()=>Math.abs(ax)+Math.abs(ay)>.1,riverActionStart=0,riverPreviousActive=false,riverMoveTime=0,riverDirection='side',riverLastFrame=null,riverLastX=x,riverLastY=y;
if(diveGear.waders)for(const kind of ['wade','search','fish'])for(const d of ['side','front','back'])for(let i=1;i<=(kind==='fish'?6:4);i++)bbLoadFrame('rail-'+kind+'-'+d+'-'+i);
else for(const d of ['side','front','back'])for(let i=1;i<=4;i++)bbLoadFrame('rail-wade-'+d+'-'+i);
function riverWading(previous){
 if(dump&&!diveGear.waders)return false;
 if(!previous)return !!inShallows();
 if(!dump)return x<bank(y)+8;
 const near=px=>px-dumpLeftAt(y)<98||(dumpRightAt(y)<W-6&&dumpRightAt(y)-px<98)||y-dumpTopAt(px)<98;
 return near(x)&&st.sites.some(q=>q.type==='water'&&Math.hypot(q.x-x,q.y-y)<40);
}
function riverGroundSprite(p){
 const depth=Math.max(0,Math.floor(Number(p.depth)||0));
 if(!depth)return p.halfDig===1?'hole-1':'rail-spot-grass';
 const stages=['hole-1','hole-2','hole-3','hole-4','hole-5','rail-spot-dig'];
 return stages[Math.min(6,depth)-1];
}
const poleBird=dump?null:bbCreatePoleBird({
 poles:()=>st.sites.filter(p=>p.type==='pole').sort((a,b)=>b.y-a.y),
 player:{x,y},
 hasInsulators:p=>(p.insulatorsLeft||0)>0,
 scale:.85,
 ground:p=>({x:Math.min(W-20,p.x-30),y:p.y+18}),
 pole:p=>{const variant=1+Math.floor(p.y/115)%7;return {image:art['rail-pole-bare-'+variant],width:riverPoleWidth,height:riverPoleHeight,variant};}
});
let last=performance.now();function frame(t){if(!alive)return;if((!isOpen(activeVenue)||night()&&!hasLight())){alive=false;root.remove();dumpActive=false;save();msg='Site closed or flashlight exhausted — returned to truck.';return}let dt=Math.min(.05,(t-last)/1000);last=t;if(!modal&&t>=until){const walk=bbSceneWalkFactor(_rtSceneId,sceneZoom);if(dump){let c=dumpClamp(x+ax*125*walk*dt,y+ay*125*walk*dt);x=c[0];y=c[1];st.px=x;st.py=y}else{let ny=Math.max(30,Math.min(H-25,y+ay*125*walk*dt)),minX=bank(ny)-(diveGear.waders?80:0);x=Math.max(minX,Math.min(W-25,x+ax*(x<bank(y)?75:125)*walk*dt));y=ny;}if(Math.abs(ax)>.08)facing=ax<0?-1:1;if(walkExit(x,y,!!(ax||ay)))return}updateAction();searchBtn.disabled=modal||t<until;bbDimCooldown(searchBtn,performance.now()<until);dt=Math.max(0,dt);let wading=riverWading(wasWading);if(wading!==wasWading){bbAudio.effect('wadeSplash');wasWading=wading}resizeRiverView();let cam=Math.max(0,Math.min(H-V,y-V/2));ctx.fillStyle='#647343';ctx.fillRect(0,0,W,V);ctx.save();const cameraClimb=action==='climb'&&(t<until||modal);
const cameraRise=cameraClimb?(climbDown?Math.max(0,1-(t-climbDown)/1400):Math.min(1,Math.max(0,(t-climbStart)/1400)))*58*riverPoleScale:0;
const focusX=cameraClimb&&climbPole?climbPole.x:x,focusY=cameraClimb&&climbPole?climbPole.y-cameraRise:y;
let zx=Math.max(W/(2*sceneZoom),Math.min(W-W/(2*sceneZoom),focusX)),zy=Math.max(V/(2*sceneZoom),Math.min(V-V/(2*sceneZoom),focusY-cam));if(typeof BBSceneAnims!=='undefined'&&BBSceneAnims.viewOverride){let _vp=BBSceneAnims.viewOverride(_rtSceneId,zx,zy+cam,W/(2*sceneZoom),W-W/(2*sceneZoom),V/(2*sceneZoom),H-V/(2*sceneZoom));zx=_vp.x;cam=Math.max(0,Math.min(H-V,_vp.y-V/2));zy=_vp.y-cam;}ctx.translate(W/2,V/2);ctx.scale(sceneZoom,sceneZoom);ctx.translate(-zx,-zy);ctx.save();ctx.translate(0,-cam);if(dump){let im=art['river-dump-painted-v4'];if(!im){im=new Image();im.src='river-dump-painted-v4.jpg';art['river-dump-painted-v4']=im}if(im.complete&&im.naturalWidth)ctx.drawImage(im,0,0,W,H)}else{let im=art['river-trail-painted'];if(!im){im=new Image();im.src='river-trail-painted.jpg';art['river-trail-painted']=im}if(im.complete&&im.naturalWidth){let th=trailTileH,first=Math.floor((cam-th)/th);for(let n=first;n*th<cam+V+th;n++){let top=n*th;if(((n%2)+2)%2===1){ctx.save();ctx.translate(0,top+th);ctx.scale(1,-1);ctx.drawImage(im,0,0,W,th);ctx.restore()}else ctx.drawImage(im,0,top,W,th)}}}if(false){for(let a=Math.floor(cam/160)*160-160;a<cam+V+160;a+=160){let j=Math.floor(a/160),m=ctx.createRadialGradient(270,a+80,8,270,a+80,170);m.addColorStop(0,['#77834c','#53643c','#8a8655'][((j%3)+3)%3]);m.addColorStop(1,'#64734300');ctx.fillStyle=m;ctx.fillRect(150,a-80,330,320)}for(let a=Math.floor(cam/85)*85-170;a<cam+V+170;a+=85){let j=Math.floor(a/85);for(let b=130;b<W;b+=85)soft('rail-terrain-1',b+((j*37+b)%35+35)%35,a,165,155,.88);soft('rail-terrain-3',210+(j%3)*35,a,145,130,.35)}ctx.fillStyle='#827453';ctx.fillRect(340,cam,65,V);for(let a=Math.floor(cam/85)*85-85;a<cam+V+85;a+=85)soft('rail-terrain-2',307,a,130,165,.98,true);for(let a=Math.floor(cam/120)*120;a<cam+V+120;a+=120){let j=Math.floor(a/120);draw('river-water-2',0,a,165,122);ctx.save();ctx.translate(405,a);ctx.rotate(Math.PI/2);draw('rail-track-straight',0,0,120,65);ctx.restore();if(j%3===0)draw('river-prop-'+(1+j%5),35,a+25,45,40);if((dump?j%3!==1:j%2===0))draw('rail-tree-'+(1+j%3),410+(j*17)%20,a+15+(j*13)%45,65,90);if(j%3===1)draw('rail-bush',205,a+40,45,35)}for(let a=Math.floor(cam/85)*85-170;a<cam+V+170;a+=85){let j=Math.floor(a/85);soft('river-water-2',-40,a,220,170,.9);ctx.save();ctx.translate(205+Math.sin(j*1.7)*9,0);ctx.scale(-1,1);soft('river-edge-'+(1+((j%3)+3)%3),0,a,120,170,1);ctx.restore()}}for(let p of st.sites){if(p.y<cam-100||p.y>cam+V+100)continue;if(p.type==='pole'){let pv=1+Math.floor(p.y/115)%7;if(dump)draw('rail-pole-'+pv,p.x-25,p.y-95,50,95);else{draw('rail-pole-bare-'+pv,p.x-riverPoleWidth/2,p.y-riverPoleHeight,riverPoleWidth,riverPoleHeight);let left=p.insulatorsLeft==null?0:p.insulatorsLeft;let slots=left===1?[0.22]:left===2?[0.18,0.82]:left===3?[0.14,0.32,0.82]:left>=4?[0.12,0.30,0.70,0.88]:[];for(let sx of slots){let sm=ctx.imageSmoothingEnabled;ctx.imageSmoothingEnabled=false;draw('pole-insulator',p.x-riverPoleWidth/2+sx*riverPoleWidth-5*riverPoleScale,p.y-riverPoleHeight+2*riverPoleScale,10*riverPoleScale,15*riverPoleScale);ctx.imageSmoothingEnabled=sm}}}else if(p.type==='ground'){if(dump)soft(riverGroundSprite(p),p.x-21,p.y-15,42,30,.65);else draw(riverGroundSprite(p),p.x-24,p.y-14,48,28);}}let active=t<until||(modal&&action==='climb'),kind=active?action:wading?'wade':'walk',n=kind==='walk'?6:kind==='search'||kind==='dig'||kind==='climb'?5:4,fr=active||Math.abs(ax)+Math.abs(ay)>.1?1+Math.floor(t/150)%n:1;if(active&&!riverPreviousActive)riverActionStart=t;if(!active&&kind==='walk'&&!movingRiver()){riverLastX=x;riverLastY=y}riverPreviousActive=active;if(typeof BBSceneAnims!=='undefined')BBSceneAnims.draw(_rtSceneId,'behind',ctx,dt,{w:W,h:H,canvas:cv,label:_rtLabel});ctx.save();let rise=kind==='climb'?(climbDown?Math.max(0,1-(t-climbDown)/1400):Math.min(1,(t-climbStart)/1400))*58*riverPoleScale:0;if(kind==='climb'){const off=bbSceneClimbOffset(cv.dataset.bbPlayerScene);let cx=x,cy=y;if(climbPole){const pv=1+Math.floor(climbPole.y/115)%7;cx=bbPoleCenter(climbPole,art[(dump?'rail-pole-':'rail-pole-bare-')+pv],riverPoleWidth);cy=climbPole.y}ctx.translate(cx+off.x,cy-rise+off.y)}else ctx.translate(x,y-rise);ctx.scale(facing,1);if(kind==='climb')bbClimbDraw(ctx,t,67.2,true);
else{
 const moving=Math.abs(ax)+Math.abs(ay)>.1;
 if(moving){
  const horizontal=Math.abs(ax),vertical=Math.abs(ay);
  if(riverDirection==='side'){
   if(vertical>horizontal+.12)riverDirection=ay<0?'back':'front';
  }else if(horizontal>vertical+.12)riverDirection='side';
  else if(vertical>.1)riverDirection=ay<0?'back':'front';
 }
 const traveled=Math.hypot(x-riverLastX,y-riverLastY);
 if(!active&&!modal&&moving&&traveled>.001)riverMoveTime+=dt*1000;
 riverLastX=x;riverLastY=y;
 const d=!active||kind==='wade'||kind==='search'?(kind==='fish'?'side':riverDirection):(['dig','rake'].includes(kind)?'side':riverDirection);
 const direction=kind==='fish'?'side':d;
 const count=bbCalCounts[kind]||4;
 const seq=bbSeq(kind,count,direction);
 const actionClock=active?Math.max(0,t-(kind==='water'?0:riverActionStart)):riverMoveTime;
 const slot=active?1+Math.floor(actionClock/150)%seq.length:moving?1+Math.floor(riverMoveTime/150)%seq.length:1;
 const idx=seq[slot-1];
 if(kind==='walk'){
  const seqWalk=[1,2,3,4,5,6];
  const walkIndex=moving?seqWalk[Math.floor(riverMoveTime/150)%seqWalk.length]:1;
  bbWithPlayerReference(ctx,bbRiverWalkReference(),()=>bbScaledPlayerArt(ctx,0,0,()=>draw('rail-walk-'+walkIndex,-20,-48,40,48)));
 }else{
 const prefix=kind==='walk'||kind==='dig'||kind==='rake'?'rail-'+kind+'-'+(direction==='side'?'':direction+'-'):'rail-'+kind+'-'+direction+'-';
 let im=bbLoadFrame(bbImported(kind,idx)||prefix+Math.abs(idx));
 if(!im.complete||!im.naturalWidth){
  if(riverLastFrame&&riverLastFrame.kind===kind){
   const lastIm=riverLastFrame;
   bbWithPlayerReference(ctx,bbRiverWalkReference(),()=>bbCalDraw(ctx,lastIm.im,kind,-lastIm.w/2,-67.2,lastIm.w,67.2,lastIm.d,lastIm.slot,lastIm.flip));
   im=null;
  }else im=bbLoadFrame(prefix+'1');
 }
 if(im&&im.complete&&im.naturalWidth){
  const h=67.2,w=h*im.naturalWidth/im.naturalHeight;
  bbWithPlayerReference(ctx,bbRiverWalkReference(),()=>bbCalDraw(ctx,im,kind,-w/2,-h,w,h,direction,slot,idx<0));
  riverLastFrame={im,kind,w,d:direction,slot,flip:idx<0};
 }
}
}
ctx.restore();if(typeof BBSceneAnims!=='undefined')BBSceneAnims.draw(_rtSceneId,'front',ctx,dt,{w:W,h:H,canvas:cv,label:_rtLabel});if(poleBird)poleBird.draw(ctx,{x,y},!modal);ctx.restore();ctx.restore();shade(ctx,cv.width,cv.height,W/2+(x-zx)*sceneZoom,V/2+(y-cam-zy)*sceneZoom);paintDigMeters(head,privyEnergy,(dump?'River Rail Dump · ':'River Rail Trail · ')+(dump?'Ash dump':Math.floor((H-y)/10)+' m north')+' · Bag '+bagCount()+'/'+bag+' · Junk '+bagCount(true)+'/'+bagLimit(true)+' | '+notice,null,sessionFinds);requestAnimationFrame(frame)}requestAnimationFrame(frame)
}
function normalizeWoodJob(old={}){let paid=!!old.paid||!!old.reward;let fill=(key,n,max)=>Array.from({length:n},(_,i)=>paid?max:Math.max(0,Math.min(max,Number(old[key]?.[i])||0)));return {brush:fill('brush',28,2),tree:fill('tree',12,3),logs:fill('logs',12,3),finds:old.finds||{},paid,reward:!!old.reward,credited:paid?164:Math.max(0,Number(old.credited)||0),accepted:!!old.accepted,permission:paid||!!old.permission,tools:{...old.tools},...(old.shedDialog?{shedDialog:true}:{})}}
