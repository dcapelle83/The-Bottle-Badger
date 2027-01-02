function bbCreatePoleBird(options){
 const frames={
  perch:'crow_01.png',peck:'crow_02.png',
  fly1:'crow_03.png',fly2:'crow_04.png',fly3:'crow_05.png'
 };
 if(typeof BBAnim!=='undefined'){
  BBAnim.register('pole-crow-ground',{frames:[frames.perch,frames.perch,frames.peck,frames.perch,frames.peck,frames.perch],fps:5,mode:'loop'});
  BBAnim.register('pole-crow-perch',{frames:[frames.perch],fps:1,mode:'loop'});
  BBAnim.register('pole-crow-fly',{frames:[frames.fly1,frames.fly2,frames.fly1,frames.fly3],fps:10,mode:'loop'});
  for(const n of ['pole-crow-ground','pole-crow-perch','pole-crow-fly'])BBAnim.preload(n);
 }
 const images={};
 for(const [k,src] of Object.entries(frames)){const im=new Image();im.src=src;images[k]=im;}

 const poles=options.poles();
 if(!poles.length)return null;
 const scale=options.scale||1;
 const height=24*scale;
 const candidates=poles.filter(p=>options.hasInsulators(p));
 const pool=candidates.length?candidates:poles;
 let home=pool[0],ground={x:home.x+32*scale,y:home.y+18*scale};
 for(const p of pool){
  const g=options.ground(p);
  if(Math.hypot(g.x-options.player.x,g.y-options.player.y)>120*scale){home=p;ground=g;break;}
 }
 const crossarm=[0,24/153,24/152,23/152,19/152,17/162,17/162,17/165];
 function perch(p){
  const info=options.pole(p);
  const center=bbPoleCenter(p,info.image,info.width);
  const frac=crossarm[info.variant]||.13;
  return {x:center,y:p.y-info.height+info.height*frac+1};
 }
 const b={state:'ground',x:ground.x,y:ground.y,pole:null,home:home,start:performance.now(),frame:'perch'};
 let lastPlayer={x:options.player.x,y:options.player.y};
 let from=null,awayStart=null;

 function nearest(list){
  return list.slice().sort((a,c)=>Math.hypot(a.x-b.x,a.y-b.y)-Math.hypot(c.x-b.x,c.y-b.y))[0];
 }
 function takeOff(now){
  if(b.state!=='ground')return;
  b.pole=nearest(poles);
  b.state='toPole';b.start=now;from={x:b.x,y:b.y};
 }
 function climb(p){
  if(!p||b.state==='away'||b.state==='gone')return;
  const nearby=nearest(poles);
  const samePole=(b.state==='perched'||b.state==='toPole')?b.pole===p:(b.pole===p||b.home===p||nearby===p);
  // Only the bird changes state. The scene owns the player's climbing action.
  if(samePole){
   b.pole=p;b.state='away';b.start=performance.now();from={x:b.x,y:b.y};awayStart=null;
  }
 }
 function drawBird(ctx,player,canMove=true){
  if(b.state==='gone')return;
  const now=performance.now();
  const moved=Math.hypot(player.x-lastPlayer.x,player.y-lastPlayer.y)>.05;
  lastPlayer={x:player.x,y:player.y};
  if(b.state==='ground'&&canMove&&moved&&Math.hypot(player.x-b.x,player.y-b.y)<=90*scale)takeOff(now);

  let frame='perch';
  const elapsed=now-b.start;
  if(b.state==='ground'){
   const phase=elapsed%1800;
   frame=(phase>=850&&phase<1100)||(phase>=1250&&phase<1500)?'peck':'perch';
  }else if(b.state==='toPole'){
   const q=Math.min(1,elapsed/1000);
   const e=q*q*(3-2*q),to=perch(b.pole);
   b.x=from.x+(to.x-from.x)*e;
   b.y=from.y+(to.y-from.y)*e-Math.sin(Math.PI*q)*22*scale;
   frame=['fly1','fly2','fly1','fly3'][Math.floor(elapsed/100)%4];
   if(q>=1){b.state='perched';b.start=now;frame='perch';}
  }else if(b.state==='perched'){
   const to=perch(b.pole);b.x=to.x;b.y=to.y;
  }else if(b.state==='away'){
   frame=['fly1','fly2','fly1','fly3'][Math.floor(elapsed/100)%4];
  }
  b.frame=frame;
  const im=images[frame];
  const flying=b.state==='toPole'||b.state==='away';
  const size=flying?52*scale:height;
  const w=im.complete&&im.naturalWidth?(flying?size:size*im.naturalWidth/im.naturalHeight):size;
  const h=im.complete&&im.naturalWidth?(flying?size*im.naturalHeight/im.naturalWidth:size):size;
  const ready=im.complete&&im.naturalWidth;

  if(b.state==='away'){
   const q=Math.min(1,elapsed/1200);
   if(!awayStart){
    const tr=ctx.getTransform();
    const screenX=tr.a*from.x+tr.c*from.y+tr.e;
    awayStart={direction:screenX>ctx.canvas.width*.65?-1:1};
   }
   const bx=from.x+q*65*scale*awayStart.direction;
   const by=from.y-q*(Math.max(120,from.y-(b.pole?b.pole.y-220:from.y-180)));
   const bob=Math.sin(elapsed/65)*2*scale;
   b.x=bx;b.y=by+bob;
   const tr=ctx.getTransform(),screenY=tr.b*bx+tr.d*b.y+tr.f;
   if(q>=1||screenY<0){b.state='gone';return;}
   if(ready){
    ctx.save();
    ctx.translate(b.x,b.y);
    if(awayStart.direction<0)ctx.scale(-1,1);
    ctx.drawImage(im,-w/2,-h,w,h);
    ctx.restore();
   }
   return;
  }
  if(!ready)return;
  ctx.save();
  if(b.state==='ground'){
   ctx.fillStyle='rgba(30,22,12,.22)';ctx.beginPath();
   ctx.ellipse(b.x,b.y,8*scale,2.5*scale,0,0,Math.PI*2);ctx.fill();
  }
  const flip=b.state==='toPole'&&b.pole&&b.pole.x<from.x;
  ctx.translate(b.x,b.y);
  if(flip)ctx.scale(-1,1);
  ctx.drawImage(im,-w/2,-h,w,h);
  ctx.restore();
 }
 function draw(ctx,player,canMove=true){
  if(b.state==='gone')return;
  ctx.save();
  try{drawBird(ctx,player,canMove);}
  catch(e){b.state='gone';console.warn('Pole bird stopped:',e);}
  finally{ctx.restore();}
 }
 return {state:b,draw,climb,perch};

}
