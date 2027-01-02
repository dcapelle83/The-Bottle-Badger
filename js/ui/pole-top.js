function bbPoleTop(box,items,onRemove,onBack){
 if(!document.getElementById('bb-pole-top-style')){
  const style=document.createElement('style');
  style.id='bb-pole-top-style';
  style.textContent=
  '.bb-pole-top{position:absolute!important;inset:auto 5px!important;top:50%!important;transform:translateY(-50%);width:auto!important;max-width:440px;margin:0 auto;height:auto!important;max-height:90%;box-sizing:border-box!important;padding:8px 9px 9px!important;background:#30271b!important;color:#f4dfb5;border:2px solid #b59662!important;border-radius:8px;box-shadow:0 5px 18px #0008;overflow:auto;touch-action:pan-y;z-index:3!important}'+
  '.bb-pole-head{display:flex;align-items:center;gap:8px;margin:0 0 5px}'+
  '.bb-pole-top .bb-pole-head h3{flex:1;min-width:0;margin:0!important;padding:0!important;font:bold 17px/1.2 Georgia,serif}'+
  '.bb-pole-top .bb-pole-back{position:static!important;inset:auto!important;flex:none;margin:0!important;width:44px!important;min-width:44px!important;height:44px!important;min-height:44px!important}'+
  '.bb-pole-crossarm{position:relative;width:100%;padding-top:64px;box-sizing:border-box}'+
  '.bb-pole-crossarm>.bb-pole-arm{display:block;width:100%;height:auto;image-rendering:pixelated;background:transparent!important;border:0!important;box-shadow:none!important}'+
  '.bb-pole-top .bb-pole-insulator{position:absolute!important;top:64px;right:auto!important;bottom:auto!important;width:48px!important;min-width:0!important;height:64px!important;min-height:0!important;transform:translate(-50%,-100%);margin:0!important;padding:0!important;border:0!important;border-radius:0!important;background:transparent!important;box-shadow:none!important;outline:none!important;display:flex!important;align-items:flex-end;justify-content:center;cursor:pointer;touch-action:manipulation;-webkit-tap-highlight-color:transparent;z-index:1}'+
  '.bb-pole-top .bb-pole-insulator canvas,.bb-pole-top .bb-pole-insulator img{display:block!important;position:static!important;margin:0!important;padding:0!important;max-width:56px;max-height:56px;object-fit:contain;object-position:center bottom;background:transparent!important;border:0!important;border-radius:0!important;box-shadow:none!important;pointer-events:none;filter:drop-shadow(0 1px 1px #0009)}'+
  '.bb-pole-top .bb-pole-insulator[aria-pressed="true"] canvas,.bb-pole-top .bb-pole-insulator[aria-pressed="true"] img,.bb-pole-top .bb-pole-insulator:focus-visible canvas{filter:drop-shadow(0 0 2px #fff1ad) drop-shadow(0 0 4px #ffd45c) drop-shadow(0 0 3px #ffd45c)}'+
  '.bb-pole-details{display:flex;align-items:center;gap:6px;margin-top:6px;min-height:36px}'+
  '.bb-pole-info{flex:1;min-width:0;white-space:nowrap;font:12px/1.25 Georgia,serif;overflow:hidden}'+
  '.bb-pole-details>*:not(.bb-pole-info){flex:none}'+
  '.bb-pole-top .bb-pole-remove{position:static!important;inset:auto!important;margin:0!important;width:44px!important;min-width:44px!important;height:44px!important;min-height:44px!important}'+
  '.bb-pole-top .bb-pole-remove:disabled{opacity:.35;cursor:default}'+
  '.bb-pole-top .bb-pole-action{position:static!important;inset:auto!important;margin:0!important;padding:4px!important;width:40px!important;min-width:40px!important;height:44px!important;min-height:44px!important}';
  document.head.append(style);
 }
 box.classList.add('bb-pole-top');
 box.replaceChildren();
 box.setAttribute('role','dialog');
 box.setAttribute('aria-label','Abandoned telegraph pole');

 const head=document.createElement('div');head.className='bb-pole-head';
 const back=document.createElement('button');
 back.type='button';back.textContent='Back';back.title='Back';back.setAttribute('aria-label','Back');
 back.className='bb-pole-back bb-icon';back.dataset.fixedIcon='1';
 back.style.setProperty('--bb-icon','url(ui-left.png)');
 const title=document.createElement('h3');title.textContent='Abandoned telegraph pole';
 head.append(back,title);

 const cross=document.createElement('div');cross.className='bb-pole-crossarm';
 const arm=document.createElement('img');arm.className='bb-pole-arm';arm.src='rail-crossarm-1.png';arm.alt='';arm.draggable=false;
 cross.append(arm);

 const details=document.createElement('div');details.className='bb-pole-details';
 const info=document.createElement('div');info.className='bb-pole-info';info.setAttribute('aria-live','polite');
 const remove=document.createElement('button');
 remove.type='button';remove.textContent='Remove insulator';remove.title='Remove insulator';
 remove.setAttribute('aria-label','Remove insulator');
 remove.className='bb-pole-remove bb-icon';remove.dataset.fixedIcon='1';
 remove.style.setProperty('--bb-icon','url(ui-bag.png)');
 details.append(info,remove);
 box.append(head,cross,details);

 const pins=[21.5,52,75,107.5,140].map(x=>x/169);
 const layouts={1:[2],2:[0,4],3:[0,2,4],4:[0,1,3,4],5:[0,1,2,3,4]};
 const positions=layouts[items.length]||(items.length>5?Array.from({length:items.length},(_,i)=>i%5):[]);
 let selected=-1,taken=-1,closed=false;
 const buttons=new Map();

 function fit(){
  info.style.fontSize='12px';
  let size=12;
  while(info.clientWidth>0&&info.scrollWidth>info.clientWidth+.5&&size>8){
   size-=.5;info.style.fontSize=size+'px';
  }
  // Keep every detail available even for unusually long names.
  info.style.whiteSpace='nowrap';
  info.style.overflow='hidden';
  if(info.scrollWidth>info.clientWidth+1){
   info.style.whiteSpace='normal';
   info.style.overflow='visible';
  }
 }
 function describe(item){
  info.textContent=item?item.name+(item.provenance?' · '+item.provenance:'')+' · '+shownRarity(item)+' · '+(item.condition||'Good')+' · '+money(item.value):'Tap an insulator to select it.';
  info.title=info.textContent;
  fit();
 }
 function blocked(){
  return closed||!box.isConnected||!!document.querySelector('[data-find="1"],#bb-dialog');
 }
 function take(){
  if(blocked()||selected<0||taken>=0||!items[selected])return;
  const i=selected;
  onRemove(items[i],i);
 }
 function renderImage(button,item){
  if(!item.image)return;
  const source=new Image();
  const fallback=()=>{
   const im=document.createElement('img');im.src=item.image;im.alt='';im.draggable=false;
   im.style.height='56px';im.style.width='auto';button.append(im);
  };
  source.onload=()=>{
   try{
    const w=source.naturalWidth,h=source.naturalHeight;
    const scale=Math.min(1,256/Math.max(w,h));
    const c=document.createElement('canvas');
    c.width=Math.max(1,Math.round(w*scale));c.height=Math.max(1,Math.round(h*scale));
    const g=c.getContext('2d',{willReadFrequently:true});
    g.drawImage(source,0,0,c.width,c.height);
    const d=g.getImageData(0,0,c.width,c.height).data;
    let l=c.width,t=c.height,r=-1,b=-1;
    for(let y=0;y<c.height;y++)for(let x=0;x<c.width;x++)if(d[(y*c.width+x)*4+3]>32){
     if(x<l)l=x;if(x>r)r=x;if(y<t)t=y;if(y>b)b=y;
    }
    if(r<l||b<t){fallback();return;}
    const cw=r-l+1,ch=b-t+1;
    const out=document.createElement('canvas');out.width=cw;out.height=ch;
    out.setAttribute('aria-hidden','true');
    out.getContext('2d').drawImage(c,l,t,cw,ch,0,0,cw,ch);
    const s=Math.min(56/cw,56/ch);
    out.style.width=(cw*s)+'px';out.style.height=(ch*s)+'px';
    button.append(out);
   }catch(e){fallback();}
  };
  source.onerror=fallback;
  source.src=item.image;
 }
 items.forEach((item,i)=>{
  if(!item)return;
  const b=document.createElement('button');
  b.type='button';b.className='bb-pole-insulator';b.dataset.fixedIcon='1';
  b.dataset.index=String(i);
  const pin=positions[i]??(i%5);b.dataset.pin=String(pin);
  b.style.left=(pins[pin]*100)+'%';
  b.title=item.name;b.setAttribute('aria-label',item.name);b.setAttribute('aria-pressed','false');
  renderImage(b,item);
  b.onclick=()=>{
   if(blocked()||taken>=0)return;
   selected=i;
   for(const [j,other] of buttons)other.setAttribute('aria-pressed',String(j===i));
   remove.disabled=false;
   describe(item);
  };
  buttons.set(i,b);cross.append(b);
 });
 // Seat each insulator on the pin holes near the upper middle of the wooden arm.
 const align=()=>{
  const armHeight=arm.getBoundingClientRect().height||cross.clientWidth*20/169;
  for(const b of buttons.values())b.style.top=(64+armHeight*4/20)+'px';
  fit();
 };
 remove.disabled=true;
 remove.onclick=take;
 back.onclick=()=>{if(!blocked())onBack();};
 describe(null);
 arm.addEventListener('load',align);
 const observer=new ResizeObserver(()=>{
  if(!box.isConnected){observer.disconnect();return;}
  align();
 });
 observer.observe(cross);
 requestAnimationFrame(align);

 return {
  hide(i){
   const b=buttons.get(i);
   if(b)b.hidden=true;
   if(b)b.style.setProperty('display','none','important');
   taken=i;
  },
  decide(i,actions){
   const b=buttons.get(i);
   if(b)b.style.setProperty('display','none','important');
   taken=i;
   remove.remove();
   for(const [label,fn] of actions){
    const a=document.createElement('button');a.type='button';
    a.className='bb-pole-action bb-icon';a.dataset.fixedIcon='1';
    a.textContent=label;a.title=label;a.setAttribute('aria-label',label);
    a.style.setProperty('--bb-icon','url(ui-'+(label==='Keep'?'confirm':'cancel')+'.png)');
    a.onclick=()=>{if(!closed&&box.isConnected)fn();};
    details.append(a);
   }
   selected=i;
   describe(items[i]);
  },
  done(){closed=true;observer.disconnect();}
 };
}
