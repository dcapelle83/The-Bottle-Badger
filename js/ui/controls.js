function dressJoy(base,knobEl){if(!base||!knobEl)return;base.classList.add('joy-base');knobEl.classList.add('joy-knob');if(!base.dataset.joyReady){base.dataset.joyReady='1';base.dataset.joyBg=base.style.background||'';base.dataset.joyBorder=base.style.borderColor||'';base.dataset.joyOverflow=base.style.overflow||'';base.dataset.joyShadow=base.style.boxShadow||'';knobEl.dataset.joyW=knobEl.style.width||'';knobEl.dataset.joyH=knobEl.style.height||'';knobEl.dataset.joyL=knobEl.style.left||'';knobEl.dataset.joyT=knobEl.style.top||'';knobEl.dataset.joyBg=knobEl.style.background||'';knobEl.dataset.joyRadius=knobEl.style.borderRadius||'';knobEl.dataset.joyZ=knobEl.style.zIndex||''}let skin=joystickSkin||'default';base.classList.toggle('joy-skinned',skin!=='default');knobEl.classList.toggle('joy-skinned',skin!=='default');if(skin==='default'){base.style.background=base.dataset.joyBg;base.style.backgroundImage='';base.style.borderColor=base.dataset.joyBorder;base.style.overflow=base.dataset.joyOverflow;base.style.boxShadow=base.dataset.joyShadow;knobEl.style.background=knobEl.dataset.joyBg;knobEl.style.backgroundImage='';knobEl.style.width=knobEl.dataset.joyW;knobEl.style.height=knobEl.dataset.joyH;knobEl.style.left=knobEl.dataset.joyL;knobEl.style.top=knobEl.dataset.joyT;knobEl.style.borderRadius=knobEl.dataset.joyRadius;knobEl.style.zIndex=knobEl.dataset.joyZ;return}base.style.background='transparent';base.style.backgroundImage=BBAssets.url(skin+'-base.png');base.style.backgroundSize='contain';base.style.backgroundRepeat='no-repeat';base.style.backgroundPosition='center';base.style.borderColor='transparent';base.style.boxShadow='none';base.style.overflow='visible';knobEl.style.background='transparent';knobEl.style.backgroundImage=BBAssets.url(skin+'-knob.png');knobEl.style.backgroundSize='contain';knobEl.style.backgroundRepeat='no-repeat';knobEl.style.backgroundPosition='center';knobEl.style.borderRadius='0';knobEl.style.width='50%';knobEl.style.height='50%';knobEl.style.left='25%';knobEl.style.top='25%';knobEl.style.zIndex='2'}
function dressAllJoys(){dressJoy(joy,knob);for(let base of document.querySelectorAll('.joy-base')){let k=base.querySelector('.joy-knob');if(k)dressJoy(base,k)}}
function setJoystickSkin(skin){joystickSkin=['shifter','steampunk','wood','marble'].includes(skin)?skin:'default';save();dressAllJoys()}
function openJoyPicker(root){let old=root.querySelector('.joy-picker');if(old){old.remove();return}let shade=document.createElement('div');shade.className='joy-picker';shade.onclick=e=>{if(e.target===shade)shade.remove()};let panel=document.createElement('div');panel.className='joy-panel';panel.innerHTML='<h2>Joystick</h2>';let grid=document.createElement('div');grid.className='joy-grid';for(let [id,label] of [['shifter','SHIFTER KNOB'],['steampunk','STEAMPUNK'],['wood','POLISHED WOOD'],['marble','SWIRL MARBLE']]){let b=document.createElement('button');b.type='button';b.className='joy-choice'+(joystickSkin===id?' selected':'');b.innerHTML='<span class="joy-preview"><img class="joy-preview-base" src="'+id+'-base.png" alt=""><img class="joy-preview-knob" src="'+id+'-knob.png" alt=""></span><span>'+label+'</span>';b.onclick=()=>{setJoystickSkin(id);shade.remove()};grid.append(b)}panel.append(grid);shade.append(panel);root.append(shade)}
function mountDigMeters(host,withWatch){if(host.querySelector('.dig-hud'))return;host.textContent='';host.style.padding='0';let hud=document.createElement('div');hud.className='dig-hud';let row=document.createElement('div');row.className='dig-meters';if(withWatch){let watch=document.createElement('div');watch.className='dig-watch';watch.setAttribute('aria-label','Time remaining');watch.innerHTML='<img src="dig-watch.png" alt=""><i class="dig-hand-hour"></i><i class="dig-hand"></i>';row.append(watch)}let energy=document.createElement('div');energy.className='dig-energy';energy.innerHTML='<span>ENERGY</span><b><i></i></b>';energy.setAttribute('aria-label','Energy');let shovel=document.createElement('img');shovel.className='dig-shovel';shovel.alt='Shovel';row.append(energy,shovel);let sign=document.createElement('div');sign.className='dig-sign';let pill=document.createElement('div');pill.className='dig-pill';hud.append(row,sign,pill);host.append(hud)}
function packIconSrc(){let n=Number(bag);if(!Number.isFinite(n))n=6;if(n>=24)return 'pack-24.png';if(n>=18)return 'pack-18.png';if(n>=12)return 'pack-12.png';return 'pack-wood.png'}function refreshPackIcons(){let src=packIconSrc();for(let icon of document.querySelectorAll('.dig-pack-icon')){if(icon.getAttribute('src')!==src)icon.src=src}}function ensurePackBar(host){let root=host&&host.parentNode;if(!root)return null;let bar=root.querySelector(':scope > .dig-packbar');if(bar){refreshPackIcons();return bar;}bar=document.createElement('div');bar.className='dig-packbar';bar.innerHTML='<img class="dig-pack-icon" src="'+packIconSrc()+'" alt="Pack"><span>PACK</span><div class="dig-finds"></div>';let icon=bar.querySelector('.dig-pack-icon');icon.setAttribute('role','button');icon.setAttribute('aria-label','Toggle pack contents');icon.tabIndex=0;let toggle=()=>{let hidden=bar.classList.toggle('bb-pack-collapsed');icon.setAttribute('aria-expanded',String(!hidden))};icon.setAttribute('aria-expanded','true');icon.onclick=toggle;icon.onkeydown=e=>{if(e.key==='Enter'||e.key===' '){e.preventDefault();toggle()}};let stage=root.querySelector(':scope > .dig-stage')||root.querySelector(':scope > canvas');if(stage)stage.after(bar);else host.after(bar);return bar}
function paintDigMeters(host,energy,note,time,finds,indoorLight=false){
mountDigMeters(host,time!=null);
let hud=host.querySelector('.dig-hud');
if(!hud)return;
let lamp=host.querySelector('.bb-dig-light');if(flashlight&&(indoorLight||nightDigSite(activeVenue))){if(!lamp){lamp=document.createElement('button');lamp.className='bb-dig-light';lamp.dataset.fixedIcon='1';lamp.style.cssText='position:static!important;inset:auto!important;flex:none;display:flex;align-items:center;justify-content:center;gap:6px;margin:2px auto;padding:3px 8px;font:12px Georgia;color:#f4dfb5;background:#30271b;border:1px solid #b59662;border-radius:6px;';lamp.innerHTML='<img src="ui-flashlight.png" style="width:25px;height:20px;object-fit:contain"><span style="width:100px;height:16px;display:block;position:relative;background:url(ui-slider-track.png) center/100% 100% no-repeat"><i style="display:block;height:100%;background:url(ui-slider-fill.png) left center/100% 100% no-repeat"></i></span><span></span>';lamp.onclick=()=>{if((indoorLight||night())&&hasLight()){if(spareCells>0&&lightCharge<100){spareCells--;lightCharge=100;save()}}else toggleLight()};hud.append(lamp)}let f=lamp.querySelector('i');f.style.width=lightCharge+'%';f.style.opacity=lightCharge<=15?(Math.floor(performance.now()/350)%2?.45:1):1;f.style.filter=lightCharge<=15?'sepia(1) saturate(5) hue-rotate(320deg)':lightCharge<=30?'saturate(2)':'none';lamp.lastElementChild.style.color=lightCharge<=15?'#ff7770':lightCharge<=30?'#ffc05a':'#f4dfb5';lamp.lastElementChild.textContent=Math.ceil(lightCharge)+'% · '+spareCells+' spare · '+(lightOn?'ON':'OFF');lamp.title='Tap to toggle in daylight or replace batteries at night';}else if(lamp)lamp.remove();
let fill=hud.querySelector('.dig-energy i');
if(fill)fill.style.width=Math.max(0,Math.min(100,energy))+'%';
hud.querySelector('.dig-energy').setAttribute('aria-label','Energy '+Math.floor(energy)+' percent');
let img=hud.querySelector('.dig-shovel');
let src=shovelSprite();
if(img.getAttribute('src')!==src)img.src=src;
img.alt=shovelStage()?'Shovel wear stage '+shovelStage():'Broken shovel';
let left=time==null?1:Math.max(0,Math.min(1,time/90)),spent=1-left;
let hand=hud.querySelector('.dig-hand'),hour=hud.querySelector('.dig-hand-hour');
if(hand&&time!=null){hand.style.transform='rotate('+(360*spent)+'deg)';if(hour)hour.style.transform='rotate('+(30*spent)+'deg)';hand.parentNode.setAttribute('aria-label','Time remaining')}
let raw=note||'',cut=raw.indexOf(' | '),place=cut>=0?raw.slice(0,cut):raw,status=cut>=0?raw.slice(cut+3):'';
if(!status){let bits=raw.split(' · ');if(bits.length>1){status=bits.slice(1).join(' · ');place=bits[0]}}
let signName=(place.split(' · ')[0]||place).trim();
hud.querySelector('.dig-sign').textContent=signName;hud.querySelector('.dig-sign').classList.toggle('bb-critical',!status&&criticalNotice(signName));
let pill=hud.querySelector('.dig-pill');
let worn=/swipe again|worn shovel/i.test(status);
let broken=/broke|broken|shovel/i.test(status);
let pillText=status||'';
if(worn)pillText='SWIPE AGAIN TO DIG DEEPER';
else pillText=pillText.toUpperCase();
pill.textContent=pillText;
pill.style.display=pillText?'':'none';
pill.className='dig-pill'+(criticalNotice(status)?' bad':worn?' warn':broken?' bad':'');
let bar=ensurePackBar(host);
if(bar)fillFindIcons(bar.querySelector('.dig-finds'),bottles);
}
let riverDumpHoles={};

// Unified control system shared by all exploration and digging scenes.
window.BBControls = (function () {
  const JOY_SIZE = 92;
  const KNOB_SIZE = 36;
  const KNOB_OFFSET = (JOY_SIZE - KNOB_SIZE) / 2 - 2;
  const MAX_TRAVEL = 28;

  function createJoystick(opts) {
    const o = opts || {};
    const joy = document.createElement('div');
    joy.style.cssText =
      'width:' + JOY_SIZE + 'px;height:' + JOY_SIZE + 'px;flex:none;border-radius:50%;' +
      'background:#66533b;border:2px solid #b99a64;position:relative;touch-action:none;box-sizing:border-box';
    const knob = document.createElement('div');
    knob.style.cssText =
      'position:absolute;width:' + KNOB_SIZE + 'px;height:' + KNOB_SIZE + 'px;' +
      'left:' + KNOB_OFFSET + 'px;top:' + KNOB_OFFSET + 'px;border-radius:50%;' +
      'background:#c8a36a;pointer-events:none';
    joy.append(knob);
    if (typeof dressJoy === 'function') dressJoy(joy, knob);

    function handleMove(e) {
      const r = joy.getBoundingClientRect();
      const rawX = (e.clientX - r.left - r.width / 2) / MAX_TRAVEL;
      const rawY = (e.clientY - r.top - r.height / 2) / MAX_TRAVEL;
      const mag = Math.max(1, Math.hypot(rawX, rawY));
      const nx = rawX / mag;
      const ny = rawY / mag;
      knob.style.transform = 'translate(' + (nx * MAX_TRAVEL) + 'px,' + (ny * MAX_TRAVEL) + 'px)';
      if (o.onMove) o.onMove(nx, ny, e);
    }

    function handleEnd() {
      knob.style.transform = 'none';
      if (o.onEnd) o.onEnd();
    }

    joy.onpointerdown = e => { joy.setPointerCapture(e.pointerId); handleMove(e); };
    joy.onpointermove = e => { if (joy.hasPointerCapture(e.pointerId)) handleMove(e); };
    joy.onpointerup = joy.onpointercancel = joy.onlostpointercapture = handleEnd;

    return { el: joy, knob, reset: () => { knob.style.transform = 'none'; } };
  }

  function applyIcon(btn, label, iconKey) {
    btn.textContent = label;
    btn.setAttribute('aria-label', label);
    btn.title = label;
    const key = iconKey || (typeof bbIcons !== 'undefined' && bbIcons[String(label || '').toLowerCase()]);
    if (key) {
      btn.dataset.bbIcon = key;
      btn.classList.add('bb-icon');
      btn.style.setProperty('--bb-icon', 'url(../assets/ui/ui-' + key + '.png)');
    }
  }

  function createActionButton(opts) {
    const o = opts || {};
    const b = document.createElement('button');
    b.style.cssText = 'position:static;padding:10px';
    applyIcon(b, o.label || '', o.icon || '');
    if (o.onClick) b.onclick = o.onClick;
    if (o.parent) o.parent.append(b);
    return b;
  }

  function styleBar(bar) {
    bar.style.cssText = 'display:flex;justify-content:center;align-items:center;gap:10px;padding:8px;flex-wrap:wrap';
    return bar;
  }

  return {
    JOY_SIZE,
    KNOB_SIZE,
    createJoystick,
    createActionButton,
    setButtonAction: applyIcon,
    styleBar
  };
})();
