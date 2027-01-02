let privySites={},privyEnergy=100,privyDay=0,flashlight=false,barnState={};
const breweryMapArt=new Image();breweryMapArt.src='brewery-broken-wall.png';
function breweryIntro(){menu('Brewery Ruins','The remains of Badger Brothers Brewing Co. stand beside the creek. Watch your footing.',[['Explore ruins',()=>{shop.style.display='none';openBrewery()}]]);let im=document.createElement('img');im.src='brewery-intro.jpg';im.style.cssText='width:100%;max-height:55vh;object-fit:contain';shop.insertBefore(im,shop.children[2])}
function openBrewery(level=0,spawn=null,fromLevel=null){
dumpActive=true;dx=dy=0;keys={};let root=document.createElement('div');root.style.cssText='position:fixed;inset:0;z-index:110;background:#211c15;color:#f4dfb5;display:flex;flex-direction:column;touch-action:none';document.body.append(root);
let head=document.createElement('div'),stage=document.createElement('div'),cv=document.createElement('canvas'),bar=document.createElement('div');stage.style.cssText='flex:1;min-height:0;position:relative;overflow:hidden';cv.width=600;cv.height=480;cv.style.cssText='width:100%;height:100%;object-fit:contain;display:block';stage.append(cv);bar.style.cssText='display:flex;align-items:center;justify-content:center;flex-wrap:wrap;gap:8px;padding:8px';root.append(head,stage,bar);
cv.dataset.bbPlayerScene='brewery-'+level;let ctx=cv.getContext('2d'),art={},zoom=1,alive=true,last=0,ax=0,ay=0,dir='north',anim=null,note='Search the old debris.',dark=level>=2&&level!==6;
let names=['Main floor','Upper floor','Cellar','West storage','North storage','East storage','Rear yard','East hallway','Bottle room','Barrel room','Collapsed storeroom'];
let maps=['brewery-main-floor.jpg','brewery-main-floor.jpg','brewery-cellar.jpg','brewery-cellar-room-1.jpg','brewery-cellar-room-2.jpg','brewery-cellar-room-3.jpg','brewery-rear-yard.jpg','brewery-east-connected-map.jpg','brewery-bottle-room.jpg','brewery-barrel-room.jpg','brewery-collapsed-storeroom.jpg'];
let starts=[[100,430],[510,205],[295,390],[300,410],[300,410],[300,410],[270,420],[300,440],[555,240],[300,440],[45,240]], [x,y]=spawn||starts[level];
let zones=[
[[75,270,125,455],[55,225,165,275],[135,195,275,235],[145,205,210,245],[205,205,275,320],[205,245,535,320],[435,135,545,300],[275,130,500,165],[245,130,290,220]],
[[85,87,520,120],[470,110,540,265],[235,165,290,265],[85,255,535,290],[205,285,270,325],[320,115,500,155]],
[[255,210,320,420],[65,190,535,240],[65,145,135,220],[400,135,455,220],[510,165,550,240],[65,220,140,300],[325,220,535,250]],
[[245,350,350,450],[100,205,500,355],[210,160,280,220]],
[[255,350,345,460],[90,220,510,350],[225,185,375,240]],
[[255,345,345,460],[90,220,510,345],[110,165,175,230],[395,165,455,230]],
[[65,140,215,250],[115,210,220,345],[150,290,385,390],[170,350,310,465],[270,265,385,340],[300,245,390,345]],
[[260,100,340,465],[90,180,510,280]],
[[65,65,555,415],[530,205,585,275]],
[[65,65,535,425],[260,400,340,465]],
[[65,65,535,415],[15,205,85,275]]
][level];
let doors=[
[[510,190,1,'Climb upstairs'],[70,235,6,'Rear yard']],
[[505,180,0,'Climb downstairs']],
[[295,390,6,'Return outside'],[100,165,3,'West storage'],[425,155,4,'North storage'],[525,190,5,'East storage']],
[[300,410,2,'Return to cellar']],[[300,410,2,'Return to cellar']],[[300,410,2,'Return to cellar'],[140,195,8,'Bottle room'],[300,225,7,'East hallway'],[425,195,9,'Barrel room']],[[270,420,0,'Return to brewery'],[345,282,2,'Enter cellar']],[[300,440,5,'Return to east storage'],[500,230,10,'Collapsed storeroom']],[[555,240,5,'Return to east storage']],[[300,440,5,'Return to east storage']],[[45,240,7,'Return to hallway']]
][level];
let coords=[[[165,220],[250,285],[360,285],[480,245],[320,150],[100,250]],[[130,105],[320,105],[495,245],[250,260],[400,275]],[[120,215],[220,220],[350,225],[460,225]],[[155,245],[300,220],[430,280],[250,320]],[[150,260],[300,235],[440,275],[300,320]],[[150,245],[300,250],[440,275],[250,320]],[[125,165],[80,235],[185,335]],[],[[140,160],[250,280],[410,160]],[[140,160],[300,220],[440,300]],[[140,160],[290,260],[440,330]]][level];
let types=['brick-rubble','stone-rubble','timber-pile','industrial-debris','rotten-crate','broken-barrel'];
const roomTypes={8:['rotten-crate','rotten-crate','brick-rubble'],9:['broken-barrel','broken-barrel','rotten-crate'],10:['brick-rubble','timber-pile','stone-rubble']};let spots=coords.map(([x,y],i)=>({x,y,id:'brewery-'+level+'-'+i,type:(roomTypes[level]&&roomTypes[level][i])||types[(i+level)%types.length]}));
function draw(n,x,y,w,h){if(bbPlayerDraw(ctx,n,x,y,w,h))return;let im=art[n];if(!im){im=art[n]=new Image();im.src=n}if(im.complete&&im.naturalWidth)ctx.drawImage(im,x,y,w,h)}
function btn(t,f){let b=document.createElement('button');b.textContent=t;b.style.cssText='position:static;padding:10px';b.onclick=f;bar.append(b);return b}
BBPlayer.enterScene('brewery-'+level,{dark:()=>Boolean(dark),autoLight:Boolean(dark)});BBControls.styleBar(bar);let joyCtrl=BBControls.createJoystick({onMove:(nx,ny)=>{ax=nx;ay=ny},onEnd:()=>{ax=ay=0}});bar.append(joyCtrl.el);
let yardPits=[[140,190],[205,365],[355,325]];let pitNear=-1;function near(){return spots.filter(p=>!barnState[p.id]?.done&&(p.type==='gap'?Math.abs(p.x-x)<24&&Math.abs(p.y-y)<25:Math.hypot(p.x-x,p.y-y)<65)).sort((a,b)=>Math.hypot(a.x-x,a.y-y)-Math.hypot(b.x-x,b.y-y))[0]}
function door(){if(level===6&&x>=245&&x<=405&&y>=225&&y<=355)return doors[1];return doors.filter(d=>Math.hypot(d[0]-x,d[1]-y)<(level===6&&d[2]===2?95:level===0&&d[2]===1?85:65)).sort((a,b)=>Math.hypot(a[0]-x,a[1]-y)-Math.hypot(b[0]-x,b[1]-y))[0]}
function close(){alive=false;root.remove();save()}
function transition(d){if(anim||document.querySelector('[data-find]'))return;if(level===6&&d[2]===2&&!barnState['brewery-yard-clear']?.done){note='Clear the shrubs and saplings first.';return}if((d[2]>=2&&d[2]<=5||d[2]>=7)&&(level===0||level===6||level===2&&d[2]>2||level===5&&d[2]>=7||level===7&&d[2]>=8)&&(!flashlight||lightCharge<=0)){if(flashlight&&spareCells>0){spareCells--;lightCharge=100;lightOn=true;save()}else{note='A charged flashlight is required. Buy spare batteries.';return}}if((d[2]>=2&&d[2]<=5||d[2]>=7)&&(level===6||level===2&&d[2]>2||level===5&&d[2]>=7||level===7&&d[2]>=8))lightOn=true;let target=d[2],pos=target===7&&level===10?[470,230]:target===5&&level===8?[140,225]:target===5&&level===7?[300,255]:target===5&&level===9?[425,225]:target===2&&level>=3&&level<=5?[doorsForRoom(level)[0],doorsForRoom(level)[1]]:target===0&&level===1?[505,205]:target===0&&level===6?[85,260]:target===0?[100,410]:target===6&&level===2?[345,310]:null;close();openBrewery(target,pos,level)}
function doorsForRoom(l){return [[100,165],[425,155],[525,190]][l-3]}
function loot(){let special=Math.random();const stoneChance=level===10?.12:level===9?.08:.035;const tapChance=level===9?.22:level===10?.16:.075;if(special<stoneChance)return {id:'badger-brothers-stoneware-beer',name:'Badger Brothers stoneware beer',image:'badger-brothers-stoneware-beer.png',rarity:'Rare',value:45,category:'antique',condition:'Good',heightInches:9};if(special<tapChance)return {id:'badger-brothers-ball-tap',name:'Badger Brothers ball tap',image:'badger-brothers-ball-tap.png',rarity:'Uncommon',value:18,category:'antique',condition:'Good',heightInches:3};let roll=Math.random(),color=roll<(level===8?.015:level===10?.012:.005)?'cobalt':roll<(level===8?.18:level===10?.15:.10)?'green':roll<.52?'amber':'aqua',quart=Math.random()<(level===8?.38:.25),values={aqua:[5,12],amber:[10,20],green:[25,50],cobalt:[125,250]};if(Math.random()<(level===8?.10:.25))return null;if(Math.random()<(level===8?.06:.18))return randomScrap();return {id:'badger-brewery-'+(quart?'quart':'pint')+'-'+color,name:'Badger Brothers '+color+' blob-top '+(quart?'quart':'pint'),image:'badger-bros-blob-'+(quart?'top-':'')+color+'.png',rarity:color==='cobalt'?'Grail':color==='green'?'Rare':color==='amber'?'Uncommon':'Common',value:values[color][+quart],category:'antique',condition:'Good',heightInches:quart?11:8}}
function useDoor(d){if(anim||document.querySelector('[data-find]'))return;if(level===6&&d?.[2]===2&&!barnState['brewery-yard-clear']?.done){if(privyEnergy<4){note='Out of energy — rest or eat to continue.';return}let st=barnState['brewery-yard-clear']||(barnState['brewery-yard-clear']={count:0});privyEnergy-=4;bbAudio.effect('brush');const finishYard=()=>{st.count++;st.done=st.count>=3;note=st.done?'Cellar entrance cleared.':'Clear the remaining overgrowth.';anim=null;save()};anim={yardClear:true,start:performance.now(),bb:typeof BBAnim!=='undefined'?BBAnim.create('bushwhack',{flipX:dir==='west',onComplete:finishYard}):null};if(!anim.bb)finishYard();return}if(d)transition(d)}function act(){if(anim||document.querySelector('[data-find]'))return;let d=door();if(d&&!dark){useDoor(d);return}if(dark&&!hasLight()){note='Switch on a charged flashlight.';return}let p=near();if(!p){note='Walk closer to debris.';return}let st=barnState[p.id]||(barnState[p.id]={});if(!st.revealed&&privyEnergy<3){note='Out of energy — rest or eat to continue.';return}anim={p,start:performance.now()};bbAudio.effect('brush')}
function finish(p){let st=barnState[p.id];if(!st.revealed){privyEnergy-=3;st.revealed=true;st.item=loot();if(!st.item){st.done=true;note='Only broken debris.'}else note='Found '+st.item.name+' — collect find.';save();return}let item=st.item;if(!item)return;let done=()=>{st.done=true;delete st.item;note='Recovered '+item.name;save()};if(recover(item)){done();showFind(item)}else showFind(item,false,done)}
let roomDoors=[];let probePit=btn('Probe',()=>{if(pitNear<0)return;if(privyEnergy<2){note='Out of energy — rest or eat to continue.';return}privyEnergy-=2;bbAudio.effect('glass');close();openPrivy(false,false,false,pitNear)});probePit.style.display='none';let action=btn('Search',act),doorBtn=btn('Stairs',()=>{let d=level===6?doors[1]:door();if(d)useDoor(d)}),light=btn('Flashlight',()=>{if(!flashlight){note='Buy a flashlight at the General Store.';return}if(lightCharge<=0&&spareCells>0){spareCells--;lightCharge=100;lightOn=true;save();return}if(lightCharge<=0){note='No charged flashlight. Buy spare batteries.';return}lightOn=!lightOn;save()}),food=btn('Food & drink',()=>foodMenu(root,n=>{privyEnergy=Math.min(100,privyEnergy+n);save()}));let leaveToBreweryEntry=()=>{
 if(anim||document.querySelector('[data-find],#bb-dialog'))return;
 if(Array.isArray(fromLevel)&&fromLevel[0]==='pit'){
  close();openPrivy(false,false,false,fromLevel[1]);return;
 }
 let previous=Number.isInteger(fromLevel)?fromLevel:null;
 if(previous!==null){
  const d=doors.find(d=>d[2]===previous);
  if(d){transition(d);return;}
 }
 if(level){transition(doors[0]);return;}
 close();dumpActive=false;breweryIntro();
};
let walkExit=bbWalkExit(x,y,leaveToBreweryEntry);
bbBindEntryExit(cv,walkExit);
bbMoveGameExit(btn('Leave',()=>{if(anim||document.querySelector('[data-find]'))return;if(level){let d=level>=3?doors[0]:level===2?doors[0]:doors[0];transition(d)}else{close();dumpActive=false;breweryIntro()}}),cv);
let zb=document.createElement('button');zb.className='dig-zoom';zb.style.cssText='position:absolute;right:8px;top:8px;z-index:2';zb.innerHTML='<img src="ui-zoom.png" alt="Zoom">';zb.onclick=()=>{zoom=zoom===1?1.75:1;zb.style.boxShadow=zoom>1?'0 0 0 2px #e9bd62':''};stage.append(zb);
function walk(a,b){return zones.some(z=>a>=z[0]&&a<=z[2]&&b>=z[1]&&b<=z[3])}
function frame(t){if(!alive)return;try{let dt=Math.min(.05,(t-(last||t))/1000);last=t;if(!isOpen(activeVenue)){close();dumpActive=false;return}if(anim&&!anim.yardClear&&t-anim.start>=700){let p=anim.p;anim=null;finish(p)}if(!anim&&!document.querySelector('[data-find]')){let breweryWalk=bbSceneWalkFactor('brewery-'+level,zoom),nx=x+ax*120*breweryWalk*dt,ny=y+ay*120*breweryWalk*dt;if(walk(nx,y))x=nx;if(walk(x,ny))y=ny;if(ax||ay)dir=Math.abs(ax)>Math.abs(ay)?ax>0?'east':'west':ay>0?'south':'north';if(walkExit(x,y,!!(ax||ay)))return;}ctx.setTransform(1,0,0,1,0,0);ctx.fillStyle='#090806';ctx.fillRect(0,0,600,480);let cx=Math.max(0,Math.min(600-600/zoom,x-300/zoom)),cy=Math.max(0,Math.min(480-480/zoom,y-240/zoom));ctx.setTransform(zoom,0,0,zoom,-cx*zoom,-cy*zoom);draw(maps[level],0,0,600,480);if(level===1)draw('brewery-upper-floor.png',45,0,510,390);for(let p of spots)if(barnState[p.id]?.revealed)draw('brewery-searched-rubble.png',p.x-35,p.y-35,70,42);let objects=spots.map(p=>({y:p.y,paint:()=>{let st=barnState[p.id]||{};if(!st.revealed)draw('brewery-'+p.type+'.png',p.x-35,p.y-35,70,42);if(st.item&&!st.done)draw(st.item.image,p.x-10,p.y-30,20,30)}}));objects.push({y,paint:()=>{ctx.save();if(level===0&&x>=75&&x<=125&&y>=275&&y<=390){ctx.globalAlpha=Math.max(.15,Math.min(1,Math.abs(y-330)/55))}if(anim&&anim.bb){let bb=anim.bb;bb.update(dt);bbScaledPlayerArt(ctx,x,y,()=>bb.draw(ctx,x,y,0,67,{anchor:'bottom-center'}));}else draw('player-'+(anim?'brush':'idle')+'-'+dir+'.png',x-22,y-60,44,60);ctx.restore()}});if(level===6&&!barnState['brewery-yard-clear']?.done){let n=barnState['brewery-yard-clear']?.count||0;objects.push({y:290,paint:()=>{if(n<1)draw('privy-bush-1.png',295,205,95,90);if(n<2)draw('privy-tree-2.png',335,145,85,145);if(n<3)draw('privy-bush-2.png',345,220,80,70)}})}if(typeof BBSceneAnims!=='undefined')BBSceneAnims.draw('brewery-'+level,'behind',ctx,dt,{w:600,h:480,canvas:cv,label:'Brewery #' + level});objects.sort((a,b)=>a.y-b.y).forEach(o=>o.paint());if(typeof BBSceneAnims!=='undefined')BBSceneAnims.draw('brewery-'+level,'front',ctx,dt,{w:600,h:480,canvas:cv,label:'Brewery #' + level});if(dark||level===0){let lit=hasLight(),g=ctx.createRadialGradient(x,y-25,lit?25:0,x,y-25,lit?155:90);g.addColorStop(0,dark&&!lit?'rgba(0,0,0,.98)':'rgba(0,0,0,.03)');g.addColorStop(1,dark?'rgba(0,0,0,.98)':'rgba(0,0,0,.38)');ctx.fillStyle=g;ctx.fillRect(0,0,600,480)}if(dark&&hasLight()){for(let q of doors){if(Math.hypot(q[0]-x,q[1]-y)>135)continue;ctx.save();ctx.strokeStyle='#e9bd62';ctx.fillStyle='#ffe0a0';ctx.lineWidth=1.5;ctx.beginPath();ctx.arc(q[0],q[1],8,0,Math.PI*2);ctx.stroke();ctx.font='bold 11px Georgia';ctx.textAlign='center';ctx.shadowColor='#000';ctx.shadowBlur=4;ctx.fillText(q[3],q[0],q[1]-13);ctx.restore()}}pitNear=level===6?yardPits.findIndex(q=>Math.hypot(x-q[0],y-q[1])<25):-1;if(pitNear>=0){let id='brewery-soft-'+pitNear;if(!barnState[id]){barnState[id]={done:true};save()}note='The ground feels a little soft here and dips in.'}probePit.style.display=pitNear>=0?'':'none';let p=near(),d=door();for(let v of roomDoors)v.b.style.display=!anim&&Math.hypot(v.d[0]-x,v.d[1]-y)<90?'':'none';action.setAttribute('aria-label',d&&!dark?d[3]:anim?'Searching':p&&barnState[p.id]?.revealed?'Collect find':'Search');action.title=action.getAttribute('aria-label');if(pitNear<0&&d&&!dark&&!anim&&!note.startsWith('A charged')&&!note.startsWith('Too tired')){note=level===6&&d[2]===2&&!barnState['brewery-yard-clear']?.done?'Clear overgrowth ('+(barnState['brewery-yard-clear']?.count||0)+'/3)':d[3]+' — press search';}let icon=d&&!dark?(level===6&&d[2]===2&&!barnState['brewery-yard-clear']?.done?'ui-hedge-cutters.png':'ui-zoom.png'):p&&barnState[p.id]?.revealed?'ui-collection.png':'ui-search.png';if(action.dataset.breweryIcon!==icon){action.dataset.breweryIcon=icon;action.innerHTML='<img src="'+icon+'" alt="" style="width:48px;height:48px;object-fit:contain">';}action.disabled=!!anim;doorBtn.style.display=level===6||d?'':'none';if(dark&&d){doorBtn.style.border='1px solid #e9bd62';doorBtn.style.color='#ffe0a0'}doorBtn.style.padding='8px';doorBtn.style.fontSize='12px';let doorLabel=level===6?(!barnState['brewery-yard-clear']?.done?'Clear entrance ('+(barnState['brewery-yard-clear']?.count||0)+'/3)':'Enter cellar'):d?.[3];if(doorLabel&&doorBtn.textContent!==doorLabel)doorBtn.textContent=doorLabel;if(!light.querySelector('img'))light.innerHTML='<img src="ui-flashlight.png" alt="Flashlight" style="width:48px;height:48px;object-fit:contain">';light.style.boxShadow=hasLight()?'0 0 0 2px #e9bd62':'';paintDigMeters(head,privyEnergy,'Brewery — '+names[level]+' | '+note,null,bottles,dark);requestAnimationFrame(frame)}catch(e){note=e.message;head.textContent='Brewery error: '+e.message;console.error(e)}}requestAnimationFrame(frame)
}
const bbEntryExitCanvases=new WeakMap();
function bbWalkExit(x0,y0,leave){
 let armed=false,leaving=false;
 const entry={x:x0,y:y0};
 const check=(x,y,moving=true)=>{
  if(leaving)return false;
  const d=Math.hypot(x-entry.x,y-entry.y);
  if(d>45)armed=true;
  if(armed&&moving&&d<22&&!document.querySelector('[data-find],#bb-dialog')){
   armed=false;leaving=true;
   const canvas=check.canvas;
   leave();
   // A blocked transition can leave the player in the same scene.
   if(canvas&&canvas.isConnected){leaving=false;return false;}
   return true;
  }
  return false;
 };
 check.entry=entry;
 check.armed=()=>armed;
 check.enabled=()=>true;
 return check;
}
function bbBindEntryExit(canvas,check,enabled=null){
 check.canvas=canvas;
 if(enabled)check.enabled=enabled;
 bbEntryExitCanvases.set(canvas,check);
 canvas.dataset.bbEntryX=String(check.entry.x);
 canvas.dataset.bbEntryY=String(check.entry.y);
 return check;
}
function bbDrawEntryMarker(ctx,x,y,dir,world=null){
 const t=ctx.getTransform(),c=ctx.canvas;
 let edge=dir||'bottom',mxWorld=x,myWorld=y;
 if(world){
  const W=world.w,H=world.h;
  const dist={left:x/W,right:(W-x)/W,top:y/H,bottom:(H-y)/H};
  if(!dir){
   let best=Infinity;
   for(const [name,d] of Object.entries(dist)){if(d<best){best=d;edge=name;}}
  }
  const inset=20;
  mxWorld=Math.max(inset,Math.min(W-inset,x));
  myWorld=Math.max(inset,Math.min(H-inset,y));
  if(edge==='left')mxWorld=inset;
  else if(edge==='right')mxWorld=W-inset;
  else if(edge==='top')myWorld=inset;
  else myWorld=H-inset;
 }
 const pt=t.transformPoint(new DOMPoint(mxWorld,myWorld));
 if(!Number.isFinite(pt.x)||!Number.isFinite(pt.y)||pt.x<0||pt.y<0||pt.x>c.width||pt.y>c.height)return;
 const r=c.getBoundingClientRect();
 const css=r.width&&c.width?r.width/c.width:1;
 const k=1/Math.max(.01,css);
 const vector=edge==='left'?[-1,0]:edge==='right'?[1,0]:edge==='top'?[0,-1]:[0,1];
 const angle=Math.atan2(t.b*vector[0]+t.d*vector[1],t.a*vector[0]+t.c*vector[1]);
 const pulse=.62+.18*Math.sin(performance.now()/520);
 ctx.save();
 try{
  ctx.setTransform(k,0,0,k,pt.x,pt.y);
  ctx.rotate(angle);
  ctx.globalAlpha=pulse;
  ctx.lineCap='round';ctx.lineJoin='round';
  ctx.beginPath();ctx.moveTo(-7,-6);ctx.lineTo(5,0);ctx.lineTo(-7,6);
  ctx.strokeStyle='rgba(32,22,12,.55)';ctx.lineWidth=4.2;ctx.stroke();
  ctx.strokeStyle='rgba(255,236,196,.95)';ctx.lineWidth=2.2;ctx.stroke();
 }finally{ctx.restore();}
}
function bbDrawEntryExit(ctx,meta=null){
 if(!ctx||!ctx.canvas)return;
 const check=bbEntryExitCanvases.get(ctx.canvas);
 if(!check||!check.enabled())return;
 if(check.draw){check.draw(ctx);return;}
 let world=meta&&meta.w>0&&meta.h>0?{w:meta.w,h:meta.h}:null;
 const id=ctx.canvas.dataset.bbPlayerScene;
 if(id==='field')world={w:660,h:480};
 if(!world){
  const def=typeof bbPlayerScenes!=='undefined'?bbPlayerScenes[id]:null;
  world=def?{w:def.w,h:def.h}:{w:ctx.canvas.width,h:ctx.canvas.height};
 }
 bbDrawEntryMarker(ctx,check.entry.x,check.entry.y,undefined,world);
}
function bbMoveGameExit(button,canvas){let root=canvas.parentElement;while(root.parentElement&&root.parentElement!==document.body)root=root.parentElement;if(root===document.body)return button;let row=root.querySelector(':scope > .bb-exit-row');if(!row){row=document.createElement('div');row.className='bb-exit-row';row.style.cssText='display:flex;justify-content:flex-end;flex:none;padding:4px 12px 0;';root.prepend(row)}button.dataset.fixedIcon='1';button.classList.remove('bb-icon');button.classList.add('dig-zoom');button.setAttribute('aria-label','Leave');button.title='Leave';button.innerHTML='<img src="ui-exit.webp" alt="Leave">';button.style.cssText='position:static;width:52px;height:44px;padding:0;border:0;background:transparent;flex:none';row.append(button);return button}
