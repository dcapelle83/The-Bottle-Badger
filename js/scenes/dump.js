function openDump(rail=false,river=false,quarry=false){let siteKey=activeVenue|| (river?'river':rail?'rail':quarry?'quarry':'dump');let daily=dumpDaily[siteKey];if(!daily||daily.day!==day)daily=dumpDaily[siteKey]={day,time:90};if(daily.time<=0){msg='This dig is finished for today. Return tomorrow.';shop.style.display='none';return;}shop.style.display='none';dx=dy=0;keys={};let overlay=document.createElement('div');overlay.style.cssText='position:fixed;inset:0;background:#29251c;z-index:100;display:flex;flex-direction:column;color:#f4dfb5;touch-action:none';document.body.append(overlay);dumpActive=true;let status=document.createElement('div');status.style.cssText='padding:0;font: bold 14px Georgia';overlay.append(status);let cv=document.createElement('canvas');cv.width=550;cv.height=500;cv.style.cssText='width:100%;height:100%;object-fit:contain';let stage=document.createElement('div');stage.className='dig-stage';overlay.append(stage);stage.append(cv);cv.dataset.bbPlayerScene=quarry?'quarry-dig':river?'old-town-dump':rail?'rail-dump':'dump';let ctx=cv.getContext('2d'),assets={};for(let n of ['dump-map','quarry-dig-map','poison-ivy','ragweed','rail-track-straight','rail-ties','rail-rocks','rail-wheel','rail-axle','rail-barrel','rail-log','rail-tree-1','rail-tree-2','quarry-rock-2','quarry-rock-4','quarry-rock-5','quarry-wall-1','quarry-wall-3',...Array.from({length:6},(_,i)=>'hole-'+(i+1)),]){let im=new Image();im.src=n==='quarry-dig-map'?'quarry-dig-map.jpg':n+'.png';assets[n]=im}let x=270,y=410,dir='north',itch=0,time=daily.time,last=performance.now(),swing=0,dumpDigCooldown=0,holes=new Map(river?Object.entries(riverDumpHoles):[]),found=0,sessionFinds=[],notice=quarry?'Explore the quarry spoil and dig.':rail?'Explore the old railroad ash dump.':'Explore the dump and dig.',ended=false,moveX=0,moveY=0;let hazards=[{x:110,y:240,n:'poison-ivy'},{x:420,y:300,n:'ragweed'},{x:310,y:110,n:'poison-ivy'}];if(river)hazards=[{x:150,y:190,n:'poison-ivy'},{x:390,y:320,n:'ragweed'},{x:340,y:120,n:'poison-ivy'}];let zoomRow=document.createElement('div');zoomRow.className='dig-zoom-row';overlay.append(zoomRow);let zoomBtn=document.createElement('button');zoomBtn.type='button';zoomBtn.className='dig-zoom';zoomBtn.setAttribute('aria-label','Zoom');zoomBtn.innerHTML='<img src="ui-zoom.png" alt="">';let zoomed=false;zoomBtn.onclick=()=>{zoomed=!zoomed;stage.classList.toggle('zoomed',zoomed);zoomBtn.style.boxShadow=zoomed?'0 0 0 2px #e9bd62':''};zoomRow.append(zoomBtn);function placeDigZoom(){let btns=[...controls.querySelectorAll('button')];if(btns.length<3)return;let a=btns[0].getBoundingClientRect(),b=btns[btns.length-1].getBoundingClientRect(),row=zoomRow.getBoundingClientRect();zoomRow.style.justifyContent='flex-start';zoomRow.style.paddingLeft=Math.max(0,(a.left+b.right)/2-row.left-zoomBtn.offsetWidth/2)+'px'}requestAnimationFrame(()=>{placeDigZoom();setTimeout(placeDigZoom,80)});let controls=document.createElement('div');controls.style.cssText='display:flex;flex-wrap:wrap;justify-content:center;align-items:center;gap:5px;padding:8px';overlay.append(controls);function btn(label,fn){let b=document.createElement('button');b.style.cssText='position:static;padding:12px;touch-action:none';b.textContent=label;b.onclick=fn;controls.append(b);return b}BBPlayer.enterScene('dump',{dark:()=>night()});let joyCtrl=BBControls.createJoystick({onMove:(nx,ny)=>{moveX=nx;moveY=ny},onEnd:()=>{moveX=moveY=0}});BBControls.styleBar(controls);controls.append(joyCtrl.el);function target(){let vx=dir==='east'?1:dir==='west'?-1:0,vy=dir==='south'?1:dir==='north'?-1:0;return [Math.max(2,Math.min(11,Math.round((x+vx*28)/40))),Math.max(2,Math.min(10,Math.round((y+vy*28)/40)))]}let halfDig='';function digSite(){return quarry?'quarry':rail?'rail':'dump'}let pendingDumpFind=null,pendingDumpCell=null,pendingDumpArt=null;function digHere(){if(ended||dumpGrab||swing>0||performance.now()<dumpDigCooldown||document.querySelector('[data-find]'))return;if(!gear||shovelWear<=0){notice=shovelBrokenNote();return}let [a,b]=target(),k=a+','+b,v=holes.get(k)||0;if(!quarry&&(a<4||a>10||b<4||b>9)){notice='Dig in the open central ground.';return;}if(rail&&b<=3){notice='Dig away from the tracks.';return}if(v>=6){notice='Maximum depth. Move to another spot.';return}let cost=(5+v)*[0,1,.9,.8][shovelTier];if(privyEnergy<cost){notice='Out of energy — rest or eat to continue.';return}privyEnergy-=cost;bbAudio.effect('dig');swing=Math.max(.45,.55/boost());dumpDigCooldown=performance.now()+850;let worn=shovelStage()===4;applyShovelWear(digSite());if(worn&&halfDig!==k){halfDig=k;notice=gear?'Worn shovel — swipe again to dig deeper.':shovelBrokenNote();return}halfDig='';holes.set(k,v+1);if(river){riverDumpHoles[k]=v+1;save()}notice='Depth: '+(v+1)+' ft';if((rail&&found===0&&holes.size+v>=3)||Math.random()<(rail?(found===0?.65:.32+v*.055):.16+v*.035)){let pool=[{name:'Clear soda bottle',value:5},{name:'Glass insulator',value:8},{name:'Amber medicine bottle',value:7},{name:'Aqua Hutchinson soda',value:18}];let item={...pool[Math.floor(Math.random()*pool.length)],condition:'Good',rarity:v>=3?'Uncommon':'Common'};item=rail?railDumpLoot(v+1):rollItem(v+1,'dig',quarry?'quarry':river?'river':'');pendingDumpFind=excavationFind(item);pendingDumpCell=[a,b];pendingDumpArt=new Image();if(pendingDumpFind.image)pendingDumpArt.src=pendingDumpFind.image;}}const oldTownDump=!!river&&!rail&&!quarry;
const dumpGrabFrames=oldTownDump?[1,2,3,4].map(i=>bbLoadFrame('rail-search-side-'+i)):[];
let dumpGrab=null;
function renderDumpGrab(g,px,py,facing,frame){
 const im=dumpGrabFrames[frame-1];
 if(!im||!im.complete||!im.naturalWidth)return false;
 g.save();
 try{
  g.translate(px,py+23);
  if(facing==='west')g.scale(-1,1);
  const h=58*1.12,w=h*im.naturalWidth/im.naturalHeight;
  bbWithPlayerReference(g,h,()=>bbCalDraw(g,im,'search',-w/2,-h,w,h,'side',frame,false),'side');
 }finally{g.restore();}
 return true;
}
function dumpGrabOffset(){
 const im=dumpGrabFrames[3];
 if(!im||!im.complete||!im.naturalWidth)return null;
 const c=document.createElement('canvas');c.width=1;c.height=1;
 c.dataset.bbPlayerScene=cv.dataset.bbPlayerScene;
 const g=c.getContext('2d');
 let hand=null;
 g.drawImage=function(image,...a){
  if(image!==im||a.length!==4)return;
  const p=this.getTransform().transformPoint(new DOMPoint(a[0]+a[2]*70.5/im.naturalWidth,a[1]+a[3]*100.5/im.naturalHeight));
  hand={x:p.x,y:p.y};
 };
 renderDumpGrab(g,0,0,'east',4);
 return hand;
}
function placeDumpGrab(){
 if(!dumpGrab)return;
 const hand=dumpGrabOffset();
 if(!hand)return false;
 const {ix,iy}=dumpGrab;
 const preferred=ix<x?'west':ix>x?'east':dir==='west'?'west':'east';
 const choices=[preferred,preferred==='east'?'west':'east'].map(facing=>{
  const px=ix-(facing==='west'?-hand.x:hand.x);
  const py=iy-hand.y;
  const outside=Math.max(0,65-px,px-485)+Math.max(0,65-py,py-435);
  return {facing,px,py,outside};
 });
 const best=choices[0].outside===0?choices[0]:choices[1].outside<choices[0].outside?choices[1]:choices[0];
 dir=best.facing;x=best.px;y=best.py;
 return true;
}
function startDumpGrab(ix,iy,complete){
 if(dumpGrab||ended)return;
 moveX=moveY=0;joyCtrl&&joyCtrl.reset();
 dumpGrab={ix,iy,start:performance.now(),duration:850,complete};
 placeDumpGrab();
 notice='Picking up find…';
 retrieveBtn.style.display='none';
}
function retrieveDump(){
 if(!pendingDumpFind||swing>0||dumpGrab||document.querySelector('[data-find]'))return;
 if(oldTownDump&&pendingDumpCell){
  startDumpGrab(pendingDumpCell[0]*40,pendingDumpCell[1]*40,finishRetrieveDump);
  return;
 }
 finishRetrieveDump();
}
function finishRetrieveDump(){if(!pendingDumpFind||swing>0||document.querySelector('[data-find]'))return;let item=pendingDumpFind;pendingDumpFind=null;pendingDumpCell=null;pendingDumpArt=null;retrieveBtn.style.display='none';if(recover(item)){found++;sessionFinds.push(item);notice='Found: '+item.name;showFind(item)}else showFind(item,false,()=>{found++;sessionFinds.push(item);notice='Found: '+item.name})}let surfaceSign=river&&activeVenue==='Old Town Dump'&&!journalNotes.some(n=>n.id==='shell-sign-recovered')&&!catalog['shells-gasoline-antique-sign'];let signArt=new Image();if(surfaceSign)signArt.src='shells-gasoline-antique-sign.png';let signBtn=btn('Recover sign',()=>{
 if(dumpGrab)return;
 if(oldTownDump&&surfaceSign&&Math.hypot(x-335,y-350)<=65&&!document.querySelector('[data-find]')){
  startDumpGrab(335,350,finishDumpSign);return;
 }
 finishDumpSign();
});
function finishDumpSign(){if(!surfaceSign||Math.hypot(x-335,y-350)>(oldTownDump?100:65)||document.querySelector('[data-find]'))return;let item={id:'shells-gasoline-antique-sign',name:"Shell's Gasoline sign",image:'shells-gasoline-antique-sign.png',rarity:'Rare',value:30,category:'advertising',condition:'Good',heightInches:12};let done=()=>{surfaceSign=false;learnNote('shell-sign-recovered','Recovered the Shell’s Gasoline sign at the Old Town Dump.');save()};if(recover(item)){done();showFind(item)}else showFind(item,false,done)}signBtn.style.display='none';let retrieveBtn=btn('Recover',retrieveDump);retrieveBtn.style.display='none';const dumpDigButton=btn('Dig down',()=>{if(pendingDumpFind)return;digHere()});btn('Food & drink',()=>foodMenu(overlay,n=>privyEnergy=Math.min(100,privyEnergy+n)));function leaveDump(){ended=true;dumpActive=false;overlay.remove();save()}let walkExit=bbWalkExit(x,y,leaveDump);if(oldTownDump){const disabledExit=(x,y,moving)=>false;Object.assign(disabledExit,walkExit);walkExit=disabledExit;}else{bbBindEntryExit(cv,walkExit);walkExit.draw=()=>{};}bbMoveGameExit(btn('Leave',leaveDump),cv);function image(n,a,b,w,h){if(bbPlayerDraw(ctx,n,a,b,w,h))return;let im=assets[n];if(im&&im.complete&&im.naturalWidth)ctx.drawImage(im,a,b,w,h)}function loop(t){if(ended)return;if((!isOpen(activeVenue)||night()&&!hasLight())){ended=true;overlay.remove();dumpActive=false;save();msg='Site closed or flashlight exhausted — returned to truck.';return}let dt=Math.min(.05,(t-last)/1000);last=t;if(document.querySelector('[data-find]')){requestAnimationFrame(loop);return}time-=dt;daily.time=Math.max(0,time);itch=Math.max(0,itch-dt);swing=Math.max(0,swing-dt);bbDimCooldown(dumpDigButton,swing>0||performance.now()<dumpDigCooldown);if(dumpGrab){
 const elapsed=performance.now()-dumpGrab.start;
 placeDumpGrab();
 if(elapsed>=dumpGrab.duration){
  const done=dumpGrab.complete;dumpGrab=null;
  // Keep the player within the normal walking area after the animation.
  x=Math.max(65,Math.min(485,x));y=Math.max(65,Math.min(435,y));
  done();
 }
}
if(swing===0&&pendingDumpFind&&!dumpGrab){retrieveBtn.style.display='';notice='Find exposed — retrieve it.'}else retrieveBtn.style.display='none';if(swing===0&&!pendingDumpFind&&!dumpGrab){let nx=x+moveX*95*bbSceneWalkFactor(cv.dataset.bbPlayerScene)*dt,ny=y+moveY*95*bbSceneWalkFactor(cv.dataset.bbPlayerScene)*dt;x=Math.max(65,Math.min(485,nx));y=Math.max(65,Math.min(435,ny));if(walkExit(x,y,!!(moveX||moveY)))return;if(Math.abs(moveX)+Math.abs(moveY)>.1)dir=Math.abs(moveX)>Math.abs(moveY)?moveX>0?'east':'west':moveY>0?'south':'north'}ctx.fillStyle='#725339';ctx.fillRect(0,0,550,500);if(quarry){image('quarry-dig-map',0,0,550,500);for(let q of [['quarry-wall-1',-8,4,128,68],['quarry-wall-3',428,0,130,78],['quarry-rock-4',10,404,56,40],['quarry-rock-5',478,412,50,36],['quarry-rock-2',236,10,68,30]])image(...q)}else if(rail){ctx.save();ctx.filter='saturate(.48) sepia(.52) brightness(.82)';image('dump-map',0,0,550,500);ctx.restore();ctx.fillStyle='rgba(65,43,30,.17)';ctx.fillRect(0,0,550,500);for(let a=0;a<550;a+=110)image('rail-track-straight',a,36,110,48);for(let q of [['rail-ties',40,115,85,40],['rail-rocks',380,155,55,35],['rail-wheel',460,290,45,45],['rail-axle',90,390,65,35],['rail-barrel',430,100,38,45],['rail-log',240,420,70,35]])image(...q)}else image('dump-map',0,0,550,500);if(river){image('rail-tree-1',0,0,85,100);image('rail-tree-2',465,0,85,105);image('rail-tree-1',0,390,65,110)}if(!quarry)for(let h of hazards)image(h.n,h.x-20,h.y-20,40,40);for(let [k,v] of holes){let [a,b]=k.split(',').map(Number);image('hole-'+v,a*40-20,b*40-20,40,40)}if(pendingDumpFind&&pendingDumpCell&&swing===0){let [fx,fy]=pendingDumpCell;ctx.save();ctx.fillStyle='#eac77b';ctx.beginPath();ctx.arc(fx*40,fy*40,15,0,Math.PI*2);ctx.globalAlpha=.35;ctx.fill();ctx.restore();if(pendingDumpArt?.complete&&pendingDumpArt.naturalWidth){let scale=34/Math.max(pendingDumpArt.naturalWidth,pendingDumpArt.naturalHeight),w=pendingDumpArt.naturalWidth*scale,h=pendingDumpArt.naturalHeight*scale;ctx.drawImage(pendingDumpArt,fx*40-w/2,fy*40-h/2,w,h)}}if(surfaceSign&&signArt.complete&&signArt.naturalWidth)ctx.drawImage(signArt,310,330,50,30);signBtn.style.display=surfaceSign&&!dumpGrab&&Math.hypot(x-335,y-350)<=65?'':'none';let [a,b]=target();ctx.strokeStyle='#eac77b';ctx.lineWidth=2;ctx.strokeRect(a*40-20,b*40-20,40,40);let _dumpSid=quarry?'quarry-dig':river?'old-town-dump':rail?'rail-dump':'dump',_dumpLbl=quarry?'Quarry Dig':river?'Old Town Dump':rail?'Railroad Dump':'Dump Dig';if(typeof BBSceneAnims!=='undefined')BBSceneAnims.draw(_dumpSid,'behind',ctx,dt,{w:550,h:500,canvas:cv,label:_dumpLbl});let drewDumpGrab=false;
if(dumpGrab){
 const progress=(performance.now()-dumpGrab.start)/dumpGrab.duration;
 const frame=progress<.12?1:progress<.24?2:progress<.36?3:progress<.86?4:3;
 drewDumpGrab=renderDumpGrab(ctx,x,y,dir,frame);
}
if(!drewDumpGrab)image('player-'+(swing>0?'dig':Math.abs(moveX)+Math.abs(moveY)>.1?'walk':'idle')+'-'+dir,x-22,y-35,44,58);if(typeof BBSceneAnims!=='undefined')BBSceneAnims.draw(_dumpSid,'front',ctx,dt,{w:550,h:500,canvas:cv,label:_dumpLbl});if(!oldTownDump)bbDrawEntryMarker(ctx,walkExit.entry.x+65,walkExit.entry.y,'bottom',{w:550,h:500});shade(ctx,cv.width,cv.height,x,y);paintDigMeters(status,privyEnergy,(quarry?'Quarry Dig':river?'Old Town Dump':rail?'Railroad Dump':'Dump Dig')+' | '+(gear?notice:shovelBrokenNote()),time,sessionFinds);if((time<=0||privyEnergy<=0)&&!pendingDumpFind){ended=true;if(time<=0)daily.time=0;save();paintDigMeters(status,privyEnergy,(privyEnergy<=0?'Session complete | Out of energy — rest or eat to continue.':'Session complete | Tap Leave.'),Math.max(0,time),sessionFinds);return}requestAnimationFrame(loop)}requestAnimationFrame(loop)}
