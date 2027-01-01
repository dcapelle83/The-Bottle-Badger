const bbSceneZoomViews=new WeakMap();

function bbTrackScenePlayer(ctx,x,y){
 const c=ctx.canvas;
 if(!c||!c.dataset||!c.dataset.bbPlayerScene||c.dataset.bbCalibrationPreview)return;
 const t=ctx.getTransform();
 const pt=t.transformPoint(new DOMPoint(x,y));
 let v=bbSceneZoomViews.get(c);
 if(!v){v={active:false,player:null};bbSceneZoomViews.set(c,v);}
 v.player={x:pt.x,y:pt.y};
}

function bbUpdateSceneZoom(c,sceneId){
 if(!c||!c.dataset||!c.dataset.bbPlayerScene||c.dataset.bbCalibrationPreview)return;
 if(['river-trail','river-dump','rail','field'].includes(sceneId))return;
 let v=bbSceneZoomViews.get(c);
 if(!v){v={active:false,player:null};bbSceneZoomViews.set(c,v);}
 const r=c.getBoundingClientRect();
 if(!r.width||!r.height)return;
 const need=window.innerWidth<=768&&r.width/r.height>c.width/c.height+0.01;
 if(!need){
  if(v.active){
   c.style.objectFit=v.fit;
   c.style.objectPosition=v.position;
   v.active=false;
  }
  return;
 }
 if(!v.active){
  v.fit=c.style.objectFit;
  v.position=c.style.objectPosition;
  v.active=true;
 }
 const scale=r.width/c.width;
 const overflow=c.height*scale-r.height;
 const focus=sceneId.startsWith('dive-')?c.height/2:v.player?Math.max(0,Math.min(c.height,v.player.y-30)):c.height/2;
 const offset=Math.max(0,Math.min(overflow,focus*scale-r.height/2));
 const pos='50% '+(overflow>0?offset/overflow*100:50).toFixed(3)+'%';
 if(c.style.objectFit!=='cover')c.style.objectFit='cover';
 if(c.style.objectPosition!==pos)c.style.objectPosition=pos;
}

function bbSceneCanvasRect(c){
 if(typeof BBSceneAnims!=='undefined'&&BBSceneAnims.canvasRect)return BBSceneAnims.canvasRect(c);
 const r=c.getBoundingClientRect(),scale=Math.min(r.width/c.width,r.height/c.height);
 return {left:r.left+(r.width-c.width*scale)/2,top:r.top+(r.height-c.height*scale)/2,width:c.width*scale,height:c.height*scale};
}
