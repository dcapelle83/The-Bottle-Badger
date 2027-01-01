(()=>{
 const queue=[];
 let active=null,seq=0,running=false;
 const style=document.createElement('style');
 style.textContent=`
 #bb-dialog{position:fixed;inset:0;z-index:2147483647;display:flex;align-items:center;justify-content:center;box-sizing:border-box;padding:16px;padding-top:max(16px,env(safe-area-inset-top));padding-bottom:max(16px,env(safe-area-inset-bottom));background:rgba(23,16,11,.8);touch-action:pan-y}
 #bb-dialog *{box-sizing:border-box}
 #bb-dialog .bb-dialog-box{width:min(100%,420px);max-height:85vh;max-height:85dvh;overflow:auto;background:#38291d;color:#f4dfb5;border:2px solid #b59662;border-radius:12px;padding:20px 16px 16px;box-shadow:0 8px 30px #0009;font-family:Georgia,serif;outline:none}
 #bb-dialog .bb-dialog-message{margin:0 0 18px;font-size:18px;line-height:1.4;white-space:pre-wrap;overflow-wrap:anywhere}
 #bb-dialog .bb-dialog-actions{display:flex;gap:10px}
 #bb-dialog button{position:static!important;inset:auto!important;display:block;flex:1;min-width:0;min-height:50px;margin:0!important;padding:12px 10px!important;border:1px solid #c4a36b!important;border-radius:7px!important;background:linear-gradient(#62462d,#38271a)!important;color:#f4dfb5!important;font:bold 17px/1.2 Georgia,serif;touch-action:manipulation;cursor:pointer;width:auto}
 #bb-dialog button.bb-dialog-ok{background:linear-gradient(#e2c58f,#c6a56f)!important;color:#302116!important}
 #bb-dialog button.bb-dialog-danger{background:linear-gradient(#984b35,#713321)!important;color:#fff1d0!important}
 #bb-dialog input,#bb-dialog textarea{display:block;width:100%;margin:0 0 16px;padding:10px;border:1px solid #b59662;border-radius:6px;background:#f4dfb5;color:#302116;font:16px/1.4 sans-serif;user-select:text;-webkit-user-select:text}
 #bb-dialog textarea{min-height:140px;max-height:40vh;resize:vertical}
 `;
 function mountStyle(){if(!style.isConnected)(document.head||document.documentElement).append(style)}

 function stopMovement(){
  try{if(typeof keys!=='undefined')for(const k of Object.keys(keys))keys[k]=false;}catch(e){}
  try{if(typeof dx!=='undefined')dx=0;if(typeof dy!=='undefined')dy=0;}catch(e){}
 }

 function next(){
  if(active||!queue.length)return;
  if(!document.body){document.addEventListener('DOMContentLoaded',next,{once:true});return}
  mountStyle();
  const d=queue.shift();
  const root=document.createElement('div');root.id='bb-dialog';root.dataset.find='1';
  const box=document.createElement('div');box.className='bb-dialog-box';box.tabIndex=-1;
  box.setAttribute('role',d.kind==='prompt'?'dialog':'alertdialog');
  box.setAttribute('aria-modal','true');
  const text=document.createElement('p');text.className='bb-dialog-message';text.id='bb-dialog-message-'+(++seq);
  text.textContent=d.msg==null?'':String(d.msg);
  box.setAttribute('aria-labelledby',text.id);box.append(text);
  let input=null;
  if(d.kind==='prompt'){
   const initial=d.initial==null?'':String(d.initial);
   input=document.createElement(initial.length>80||initial.includes(String.fromCharCode(10))?'textarea':'input');
   if(input.tagName==='INPUT')input.type='text';
   input.value=initial;input.setAttribute('aria-labelledby',text.id);box.append(input);
  }
  const actions=document.createElement('div');actions.className='bb-dialog-actions';
  const previous=document.activeElement;
  let done=false;
  function finish(accepted){
   if(done)return;done=true;
   const result=d.kind==='alert'?undefined:d.kind==='confirm'?accepted:accepted?input.value:null;
   root.remove();active=null;
   if(previous&&previous.isConnected&&typeof previous.focus==='function'){try{previous.focus({preventScroll:true})}catch(e){}}
   d.resolve(result);
   next();
  }
  function make(label,cls,accepted){
   const b=document.createElement('button');b.type='button';b.className=cls;b.textContent=label;
   b.addEventListener('click',e=>{e.stopPropagation();finish(accepted)});
   actions.append(b);return b;
  }
  if(d.kind!=='alert')make(d.opts.cancelText||'Cancel','bb-dialog-cancel',false);
  make(d.opts.okText||'OK','bb-dialog-ok'+(d.opts.danger?' bb-dialog-danger':''),true);
  box.append(actions);root.append(box);
  for(const type of ['pointerdown','pointerup','mousedown','mouseup','touchstart','touchend','click','dblclick','wheel']){
   root.addEventListener(type,e=>e.stopPropagation(),{passive:true});
  }
  active={root,box,d,finish};
  stopMovement();
  document.body.append(root);
  box.focus({preventScroll:true});
 }

 for(const type of ['keydown','keyup','keypress']){
  window.addEventListener(type,e=>{
   if(!active)return;
   e.stopImmediatePropagation();
   if(type==='keyup'){try{if(typeof keys!=='undefined')keys[e.key]=false}catch(err){}return}
   if(type!=='keydown')return;
   if(e.key==='Escape'){e.preventDefault();active.finish(active.d.kind==='alert');return}
   if(e.key==='Tab'){
    const items=[...active.box.querySelectorAll('input,textarea,button')];
    const first=items[0],last=items[items.length-1];
    if(e.shiftKey&&(document.activeElement===first||document.activeElement===active.box||!active.box.contains(document.activeElement))){e.preventDefault();last.focus()}
    else if(!e.shiftKey&&(document.activeElement===last||!active.box.contains(document.activeElement))){e.preventDefault();first.focus()}
    return;
   }
   if(e.key==='Enter'&&e.target.tagName==='INPUT'){e.preventDefault();active.finish(true)}
  },true);
 }
 function show(kind,msg,opts={},initial=''){
  return new Promise(resolve=>{queue.push({kind,msg,opts:opts||{},initial,resolve});next()});
 }
 window.bbDialog={
  confirm:(msg,opts={})=>show('confirm',msg,opts),
  alert:msg=>show('alert',msg),
  prompt:(msg,initial='')=>show('prompt',msg,{},initial),
  get isOpen(){return !!active||queue.length>0},
  run(fn,self){
   if(running)return Promise.resolve();
   running=true;
   let result;
   try{result=fn.call(self)}catch(e){running=false;return Promise.reject(e)}
   return Promise.resolve(result).finally(()=>{running=false});
  }
 };
})();
