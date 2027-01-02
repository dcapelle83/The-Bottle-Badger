// Per-shop display slots and shopkeeper placement.
// x/y are the top-left corner in percent of the scene. w/h are percent of the scene.
// NPC clip is the scene-y percent where the body is hidden by the counter (null = no clip).
const bbShopLayouts={
 'gas-station-interior':{
  npcs:[{id:'ray',src:'gas-station-attendant.png',x:67.2,y:31.5,w:7.4,h:31,clip:null,z:1}],
  slots:[
   {id:'shelf-mid-1',kind:'shelf',x:31.2,y:22.4,w:5.2,h:8.0,z:2},
   {id:'shelf-mid-2',kind:'shelf',x:39.4,y:22.2,w:5.4,h:8.2,z:2},
   {id:'shelf-low-1',kind:'shelf',x:47.2,y:28.2,w:5.0,h:8.2,z:2},
   {id:'shelf-low-2',kind:'shelf',x:54.0,y:28.4,w:4.8,h:8.0,z:2},
   {id:'counter-1',kind:'counter',x:31.0,y:43.2,w:3.2,h:7.0,z:3},
   {id:'counter-2',kind:'counter',x:49.5,y:43.4,w:3.0,h:6.6,z:3}
  ]
 },
 'general-store':{
  npcs:[{id:'clerk',src:'general-store-clerk-waist-idle.png',x:43,y:27,w:19,h:26,clip:null,z:1}],
  slots:[
   {id:'shovel-standard',kind:'shelf',match:'shovel.png',x:12,y:25,w:4,h:21.94,z:0},
   {id:'shovel-reinforced',kind:'shelf',match:'shovel-reinforced.png',x:7,y:23,w:4,h:21,z:0},
   {id:'shovel-forged',kind:'shelf',match:'shovel-forged.png',x:12,y:25,w:4,h:21.94,z:0},
   {id:'trowels',kind:'shelf',match:'store-trowels.png',x:2.61,y:44.15,w:5,h:6.54,z:0},
   {id:'axes',kind:'shelf',match:'store-axes.png',x:69.8,y:31.2,w:6.5,h:9.85,z:2},
   {id:'clippers',kind:'shelf',match:'store-clippers.png',x:40.65,y:31.2,w:6.5,h:9.85,z:2},
   {id:'saws',kind:'shelf',match:'store-saws.png',x:57.2,y:31.2,w:6.5,h:9.85,z:2},
   {id:'rake-fan',kind:'floor',match:'store-rake-fan-new.png',x:2,y:61.68,w:8,h:25,z:1},
   {id:'rake-metal',kind:'floor',match:'store-rake-metal-upgrade.png',x:11,y:59.19,w:8,h:25,z:0},
   {id:'gloves',kind:'shelf',match:'store-gloves.png',x:10.36,y:55.58,w:6,h:6.28,z:0},
   {id:'flashlight',kind:'counter',match:'store-flashlight.png',x:28.57,y:59.38,w:5,h:4.99,z:0},
   {id:'batteries',kind:'counter',match:'store-batteries.png',x:38,y:60,w:3.8,h:3.79,z:0},
   {id:'rope',kind:'floor',match:'store-rope.png',x:12.46,y:66.03,w:5.5,h:5.5,z:0},
   {id:'bag',kind:'shelf',match:'store-bag.png',x:15,y:25.63,w:5.5,h:11.92,z:0},
   {id:'lantern-kerosene',kind:'floor',match:'antique-kerosene-lantern.png',x:20.65,y:74.88,w:7,h:21.49,z:0},
   {id:'lantern-coldman',kind:'floor',match:'coldman-green-lantern.png',x:30.63,y:69.92,w:7,h:16,z:0},
   {id:'lamp-oil',kind:'counter',match:'lamp-oil-can.png',x:47.38,y:65.98,w:5,h:7,z:0},
   {id:'propane',kind:'counter',match:'propane-cylinder.png',x:51.85,y:58.17,w:5,h:6,z:0},
   {id:'food-chips',kind:'shelf',match:'food-chips.png',x:92.46,y:52.67,w:2.8,h:3.97,z:0},
   {id:'food-jerky',kind:'shelf',match:'food-jerky.png',x:58.32,y:66.78,w:2.8,h:5.0,z:0},
   {id:'food-candy',kind:'shelf',match:'food-candy.png',x:89.03,y:53.62,w:2.5,h:2.03,z:0},
   {id:'food-cola',kind:'shelf',match:'food-cola.png',x:40.59,y:47.61,w:2.8,h:7.13,z:0},
   {id:'food-coffee',kind:'shelf',match:'food-coffee-takeaway.png',x:79.55,y:47.66,w:2.8,h:5.49,z:0},
   {id:'food-thermos',kind:'shelf',match:'food-thermos-closed.png',x:76.58,y:46.48,w:2.8,h:7.40,z:0},
   {id:'food-lunch',kind:'shelf',match:'food-packed-lunch.png',x:91.29,y:40.74,w:3,h:7,z:0}
  ]
 },
 'thrift-shop-background.jpg':{
  npcs:[{id:'clerk',src:'thrift-clerk.png',x:70,y:27.5,w:11,h:18.5,clip:null,z:2}],
  slots:[]
 },
 'antique-shop-background.jpg':{
  npcs:[{id:'clerk',src:'antique-clerk-idle.png',x:36,y:29,w:15,h:24,clip:null,z:3}],
  slots:[]
 }
};

function bbShopEditMap(){
 try{return typeof developerMode!=='undefined'&&developerMode?JSON.parse(localStorage.getItem('bb-dev-scene-layout-v1')||'{}'):{}}catch(e){return {}}
}
function bbShopValue(scene,key,base){
 const mem=typeof window.bbDevSceneEdits==='function'?window.bbDevSceneEdits():null;
 const saved=(typeof developerMode!=='undefined'&&developerMode)?((mem||bbShopEditMap())[scene]||{})[key]:null;
 return {...base,...(saved||{})};
}
function bbShopSrcName(n){
 return (n.dataset.bbAsset||n.getAttribute('src')||'').split('/').pop().split('?')[0];
}
function bbApplyShopBox(n,v){
 if(v.x!=null)n.style.left=v.x+'%';
 if(v.y!=null)n.style.top=v.y+'%';
 if(v.w!=null)n.style.width=v.w+'%';
 if(v.h!=null)n.style.height=v.h+'%';
 if(v.z!=null)n.style.zIndex=String(v.z);
}
function bbClipNpc(n,clip){
 if(clip==null||clip===''){n.style.clipPath='';n.dataset.bbShopClip='';return;}
 const top=parseFloat(n.style.top)||0;
 const h=parseFloat(n.style.height)||0;
 n.dataset.bbShopClip=String(clip);
 if(!(h>0))return;
 const hidden=Math.max(0,Math.min(100,(top+h-Number(clip))/h*100));
 n.style.clipPath='inset(0 0 '+hidden.toFixed(2)+'% 0)';
}
function bbMarkShopNode(n,scene,key,kind){
 n.dataset.bbShopScene=scene;
 n.dataset.bbShopKey=key;
 n.dataset.bbShopKind=kind;
}
function bbPlaceGasStock(layer,foods,buy){
 const scene='gas-station-interior';
 const layout=bbShopLayouts[scene];
 const stock=foods.filter(a=>['coffee','chips','jerky','cola'].includes(a[0]));
 layout.slots.forEach((slot,i)=>{
  const item=stock[i];
  if(!item)return;
  const im=document.createElement('img');
  im.src=item[5]+'.png';
  im.dataset.bbAsset=item[5]+'.png';
  im.alt=item[1];
  im.setAttribute('role','button');
  im.setAttribute('aria-label',item[1]);
  const v=bbShopValue(scene,'slot:'+slot.id,slot);
  im.style.cssText='position:absolute;object-fit:contain;object-position:center bottom;cursor:pointer;filter:drop-shadow(1px 2px 2px #0006);';
  bbApplyShopBox(im,v);
  bbMarkShopNode(im,scene,'slot:'+slot.id,'slot');
  im.onclick=()=>buy(item[2],()=>{if(foodFull())return false;provisions[item[0]]=(provisions[item[0]]||0)+1});
  layer.append(im);
 });
}
function bbPlaceGasNpc(layer,talk){
 const scene='gas-station-interior';
 const npc=bbShopLayouts[scene].npcs[0];
 const v=bbShopValue(scene,'npc:'+npc.id,npc);
 const clerk=new Image();
 clerk.src=npc.src;
 clerk.alt='Ray';
 clerk.style.cssText='position:absolute;object-fit:contain;object-position:center bottom;pointer-events:none;';
 bbApplyShopBox(clerk,v);
 bbMarkShopNode(clerk,scene,'npc:'+npc.id,'npc');
 bbClipNpc(clerk,v.clip);
 layer.append(clerk);
 const hit=[...layer.children].find(b=>b.title==='Talk to Ray');
 if(hit){
  hit.style.left=clerk.style.left;
  hit.style.top=clerk.style.top;
  hit.style.width=clerk.style.width;
  const top=parseFloat(clerk.style.top)||0;
  const clip=v.clip==null?top+(parseFloat(clerk.style.height)||0):Number(v.clip);
  hit.style.height=Math.max(8,clip-top)+'%';
  hit.style.zIndex='4';
 }
}
function bbTagGeneralSlots(layer){
 const scene='general-store';
 const layout=bbShopLayouts[scene];
 const imgs=[...layer.children].filter(n=>n.tagName==='IMG');
 for(const npc of layout.npcs){
  const im=imgs.find(n=>bbShopSrcName(n)===npc.src&&!n.dataset.bbShopKey);
  if(!im)continue;
  bbMarkShopNode(im,scene,'npc:'+npc.id,'npc');
  const v=bbShopValue(scene,'npc:'+npc.id,{x:parseFloat(im.style.left),y:parseFloat(im.style.top),w:parseFloat(im.style.width),h:parseFloat(im.style.height)||null,clip:npc.clip,z:npc.z});
  bbApplyShopBox(im,v);
  bbClipNpc(im,v.clip);
 }
 for(const slot of layout.slots){
  const im=imgs.find(n=>!n.dataset.bbShopKey&&bbShopSrcName(n)===slot.match);
  if(!im)continue;
  bbMarkShopNode(im,scene,'slot:'+slot.id,'slot');
  const v=bbShopValue(scene,'slot:'+slot.id,slot);
  bbApplyShopBox(im,v);
 }
}
function bbTagShelfSlots(stage,scene,slots,stock){
 const layout=bbShopLayouts[scene]||(bbShopLayouts[scene]={npcs:[],slots:[]});
 if(!layout.slots.length){
  layout.slots=slots.map((q,i)=>({id:'slot-'+i,kind:q.table?'counter':q.curio?'shelf':'shelf',x:q.x,base:q.base,w:q.w||4,max:q.max||8,z:1}));
 }
 const imgs=[...stage.children].filter(n=>n.tagName==='IMG');
 for(const npc of layout.npcs||[]){
  const im=imgs.find(n=>bbShopSrcName(n).startsWith(npc.src.replace('.png',''))&&!n.dataset.bbShopKey);
  if(!im)continue;
  bbMarkShopNode(im,scene,'npc:'+npc.id,'npc');
  const v=bbShopValue(scene,'npc:'+npc.id,{x:parseFloat(im.style.left),y:parseFloat(im.style.top),w:parseFloat(im.style.width),h:parseFloat(im.style.height),clip:npc.clip,z:npc.z});
  bbApplyShopBox(im,v);
  bbClipNpc(im,v.clip);
 }
 for(const it of stock){
  if(it.slot==null||it.slot<0)continue;
  const slot=layout.slots[it.slot];
  if(!slot)continue;
  const im=imgs.find(n=>!n.dataset.bbShopKey&&bbShopSrcName(n)===(it.image||'').split('/').pop());
  if(!im)continue;
  bbMarkShopNode(im,scene,'slot:'+slot.id,'slot');
  const v=bbShopValue(scene,'slot:'+slot.id,null);
  if(v&&v.x!=null){
   const w=v.w!=null?v.w:parseFloat(im.style.width);
   const h=v.h!=null?v.h:parseFloat(im.style.height);
   im.style.left=v.x+'%';
   im.style.top=v.y+'%';
   if(v.w!=null)im.style.width=v.w+'%';
   if(v.h!=null)im.style.height=v.h+'%';
   if(v.z!=null)im.style.zIndex=String(v.z);
  }
 }
}
function bbRefreshShopLayout(el){
 if(!el)return;
 for(const n of el.querySelectorAll('[data-bb-shop-key]')){
  const scene=n.dataset.bbShopScene,key=n.dataset.bbShopKey;
  const v=bbShopValue(scene,key,{});
  if(v.x==null&&v.clip==null)continue;
  bbApplyShopBox(n,v);
  if(n.dataset.bbShopKind==='npc')bbClipNpc(n,v.clip??n.dataset.bbShopClip);
 }
}
