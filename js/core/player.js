// Unified player state, equipment, and scene-aware flashlight controller.
window.BBPlayer = (function () {
  let currentScene = { id: 'map', dark: () => (typeof night === 'function' ? night() : false) };

  function isDarkScene() {
    if (!currentScene) return false;
    return typeof currentScene.dark === 'function' ? Boolean(currentScene.dark()) : Boolean(currentScene.dark);
  }

  function enterScene(id, opts) {
    const o = opts || {};
    currentScene = { id: id || 'scene', dark: o.dark !== undefined ? o.dark : false };
    if (!isDarkScene()) {
      if (typeof lightOn !== 'undefined' && lightOn) {
        lightOn = false;
      }
    } else if (o.autoLight && typeof flashlight !== 'undefined' && flashlight && typeof lightCharge !== 'undefined' && lightCharge > 0) {
      lightOn = true;
    }
    return currentScene;
  }

  function leaveScene(id) {
    if (!id || (currentScene && currentScene.id === id)) {
      currentScene = { id: 'map', dark: () => (typeof night === 'function' ? night() : false) };
      if (!isDarkScene() && typeof lightOn !== 'undefined' && lightOn) {
        lightOn = false;
      }
    }
  }

  function isFlashlightActive() {
    return isDarkScene() && typeof hasLight === 'function' && hasLight();
  }

  return {
    enterScene,
    leaveScene,
    isDarkScene,
    isFlashlightActive,
    get scene() { return currentScene; }
  };
})();

function bbPlayerDraw(ctx,n,x,y,w,h){let m=/^player-(idle|walk|brush|dig|trowel)-(north|south|east|west)(?:\.png)?$/.exec(n);if(!m)return false;let [,pose,dir]=m;let p=pose==='brush'?'trowel':pose,lit=(pose==='idle'||pose==='walk')&&BBPlayer.isFlashlightActive();if(lit)p='flashlight';let side=dir==='east'||dir==='west',d=side?'side':dir==='north'?'back':'front',base=p==='idle'?'walk':p,count=p==='idle'?1:p==='walk'?6:p==='dig'?5:4,sd=p==='trowel'?'side':d,seq=bbSeq(p,count,sd),slot=pose==='idle'?1:1+Math.floor(performance.now()/140)%seq.length,idx=seq[slot-1],prefix='rail-'+base+'-'+(sd==='side'&&!lit?'':sd+'-'),im=bbLoadFrame(bbImported(p,idx)||prefix+Math.abs(idx));if(!im.complete||!im.naturalWidth){im=bbLoadFrame(prefix+'1');idx=1;slot=1}if(!im.complete||!im.naturalWidth)return true;ctx.save();ctx.translate(x+w/2,y+h);if(dir==='west')ctx.scale(-1,1);let hh=h*1.12,ww=hh*im.naturalWidth/im.naturalHeight;bbWithPlayerReference(ctx,h*1.12,()=>bbCalDraw(ctx,im,p,-ww/2,-hh,ww,hh,sd,slot,idx<0),(lit||p==='trowel'?d:sd));ctx.restore();return true}
function bbClimbDraw(ctx,t,h=67.2,centerClimb=false){let seq=bbSeq('climb',5,'side'),slot=1+Math.floor(t/140)%seq.length,idx=seq[slot-1],im=bbLoadFrame(bbImported('climb',idx)||'rail-climb-'+Math.abs(idx));if(!im.complete||!im.naturalWidth){im=bbLoadFrame('rail-climb-1');slot=1;idx=1}if(!im.complete||!im.naturalWidth)return;let w=h*im.naturalWidth/im.naturalHeight;bbCalDraw(ctx,im,'climb',-w/2,-h,w,h,'side',slot,idx<0,centerClimb)}
for(let i=1;i<=5;i++)bbLoadFrame('rail-climb-'+i);
function bbWorkDraw(ctx,pose,x,y,h,progress,flip=false){let n=pose==='rake'?5:8,seq=bbSeq(pose,n,'side'),slot=Math.min(seq.length,Math.max(1,1+Math.floor(progress*seq.length))),idx=seq[slot-1],im=bbLoadFrame(bbImported(pose,idx)||'rail-'+pose+'-'+Math.abs(idx));if(!im.complete||!im.naturalWidth)im=bbLoadFrame('rail-'+pose+'-1');if(!im.complete||!im.naturalWidth)return;let w=h*im.naturalWidth/im.naturalHeight;bbCalDraw(ctx,im,pose,x-w/2,y-h,w,h,'side',slot,flip!==(idx<0))}
for(const p of ['probe','axe','saw','prune','rake'])for(let i=1;i<=(p==='rake'?5:8);i++)bbLoadFrame('rail-'+p+'-'+i);
