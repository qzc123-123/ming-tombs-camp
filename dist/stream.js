// Coordinates follow the visible water channel in the illustrated map.
const streamBanks=[
  [331,1460,11],[358,1470,10],[382,1487,10],[407,1500,18],[432,1470,32],
  [461,1452,24],[488,1400,14],[518,1368,12],[554,1364,21],[584,1345,29],
  [614,1318,36],[651,1324,42],[684,1351,40],[720,1406,43],[757,1454,34],
  [790,1490,27],[832,1519,10],[860,1518,10]
];
const streamGates=[
  {y:438,lane:-.48,label:'靠左'},
  {y:622,lane:.49,label:'靠右'},
  {y:753,lane:-.47,label:'靠左'}
];
const landingBank={x:1454,y:862};
const streamFrom=331, streamTo=846;
const streamArt='<svg aria-hidden="true" viewBox="0 0 72 92"><ellipse cx="36" cy="52" rx="16" ry="36" fill="#255b5355"/>'+
  '<path d="M36 6q16 11 17 38 3 24-17 43Q17 71 18 44q1-28 18-38Z" fill="#9f573c" stroke="#594330" stroke-width="3"/>'+
  '<path d="M36 10q12 13 12 35 1 25-12 36-13-14-13-36 0-22 13-35Z" fill="#e7ad62" stroke="#bd7644" stroke-width="2.2"/>'+
  '<path d="M26 36q10 5 20 0m-21 17q10 5 21 0M30 65q6 4 12 0" fill="none" stroke="#985f39" stroke-width="3" stroke-linecap="round"/>'+
  '<path d="m43 44 19 6m-2-4 8 4q3 2 0 4l-9-1Z" fill="#a1693e" stroke="#604a32" stroke-width="2" stroke-linecap="round"/></svg>';

function banksAt(y){
  for(let i=1;i<streamBanks.length;i++){
    const b=streamBanks[i];
    if(y>b[0])continue;
    const a=streamBanks[i-1], t=clamp((y-a[0])/(b[0]-a[0]),0,1);
    return {center:lerp(a[1],b[1],t),room:lerp(a[2],b[2],t)};
  }
  return {center:1518,room:10};
}
function underBridge(y){
  return y>462&&y<536;
}
function createRiverCraft(){
  const node=document.createElement('i');
  node.className='stream-craft';node.innerHTML=streamArt;
  node.setAttribute('aria-hidden','true');
  return node;
}
function makeStreamLanding(tour){
  const dock=document.createElement('button');
  dock.type='button';dock.className='animated-prop stream-launch';
  dock.setAttribute('aria-label','踏上小舟，开始顺流');dock.title='踏上小舟';
  dock.innerHTML=streamArt;pointPosition(dock,1461,346);
  dock.addEventListener('click',()=>tour.perform?.('float'));
  objects.append(dock);
  return dock;
}
class StreamRide{
  constructor(tour,onLand){
    this.tour=tour;this.onLand=onLand;
    this.mode='float';this.y=streamFrom;this.lane=0;this.targetLane=0;
    this.heading=0;this.boost=0;this.wakeTime=0;this.gateIndex=0;this.hits=0;
    this.craft=createRiverCraft();effects.append(this.craft);
    this.card=byId('streamCard');
    this.hint=this.card.querySelector('.stream-hint');this.score=this.card.querySelector('.stream-score');
    this.gates=streamGates.map(gate=>{
      const node=document.createElement('i');
      node.className='stream-gate';
      const {center,room}=banksAt(gate.y);
      pointPosition(node,center+room*gate.lane,gate.y);
      node.style.width=(Math.max(26,room*.81)+8)+'px';
      node.innerHTML='<span></span><span></span>';
      effects.append(node);
      return node;
    });
    this.card.hidden=false;
    this.tour.setPieces.dock.hidden=true;
    this.updateCard();
    this.place(0);
    this.tour.anchorToPlayer();
  }
  updateCard(message){
    const gate=streamGates[this.gateIndex];
    this.hint.textContent=message||(gate?'移动鼠标或按 A / D。下一道水门'+gate.label+'。':'顺流到湾口。');
    this.score.textContent=this.hits+' / '+streamGates.length+' 水门';
  }
  steer(clientX,lockedMovement){
    if(this.mode!=='float')return;
    const dx=Number.isFinite(lockedMovement)?lockedMovement:
      this.lastPointerX===undefined?0:clientX-this.lastPointerX;
    this.lastPointerX=clientX;
    this.targetLane=clamp(this.targetLane+dx/95,-1,1);
  }
  place(dt,height=0){
    const {center,room}=banksAt(this.y);
    this.x=clamp(center+this.lane*room,18,WORLD_W-13);
    const angle=-Math.atan2(banksAt(this.y+18).center-banksAt(this.y-8).center,26)*180/Math.PI;
    this.heading=dt?lerp(this.heading,angle,1-Math.exp(-dt*9)):angle;
    const shade=underBridge(this.y);
    this.craft.classList.toggle('stream-under-bridge',shade);
    this.craft.style.setProperty('--stream-heading',this.heading+'deg');
    this.craft.style.zIndex=Math.round(this.y)+4;
    pointPosition(this.craft,this.x,this.y);
    this.tour.local.classList.toggle('stream-under-bridge',shade);
    this.tour.position={x:this.x-3,y:this.y-15-height};
    this.tour.target={...this.tour.position};
  }
  action(){
    if(this.mode==='bank'){
      this.mode='jump';this.jumpTime=0;this.jumpFrom={x:this.x,y:this.y};
      this.craft.classList.add('stream-craft-left');
      this.updateCard('跃离小舟，落水后回到岸边。');
      this.tour.propCue?.('tap',this.x,this.y);
      return;
    }
    if(this.mode==='float'){
      this.boost=.55;
      this.makeWake(true);
      this.tour.propCue?.('paddle',this.x,this.y);
    }
  }
  step(dt){
    if(this.mode==='jump'){
      this.stepJump(dt);return;
    }
    if(this.mode==='exit'){
      this.stepExit(dt);return;
    }
    if(this.mode==='bank'){
      this.bankTime+=dt;
      if(this.bankTime>2.75)this.beginExit(false);
      return;
    }
    const left=this.tour.keys.has('a')||this.tour.keys.has('arrowleft');
    const right=this.tour.keys.has('d')||this.tour.keys.has('arrowright');
    if(left||right)this.targetLane=clamp(this.targetLane+(Number(right)-Number(left))*dt*2.55,-1,1);
    this.lane=lerp(this.lane,this.targetLane,1-Math.exp(-dt*8.5));
    this.boost=Math.max(0,this.boost-dt);
    this.y=Math.min(streamTo,this.y+(72+(this.boost?29:0))*dt);
    this.place(dt);
    this.follow(dt);
    this.checkGate();
    this.wakeTime+=dt;
    if(this.wakeTime>.13&&!underBridge(this.y)){
      this.wakeTime=0;this.makeWake(false);
    }
    if(this.y>=streamTo){
      this.mode='bank';this.bankTime=0;
      this.updateCard('前面是回水湾。空格或点击跃入水中，等一会儿也可上岸。');
      this.tour.propSound?.(523,.055,.36);
    }
  }
  follow(dt){
    const c=this.tour.camera,{w,h}=this.tour.screen();
    const blend=1-Math.exp(-dt*5.7);
    c.x=lerp(c.x,w*.67-this.x*c.scale,blend);
    c.y=lerp(c.y,h*.55-this.y*c.scale,blend);
    this.tour.constrain();
  }
  checkGate(){
    const gate=streamGates[this.gateIndex];
    if(!gate||this.y<gate.y)return;
    const hit=Math.abs(this.lane-gate.lane)<.42;
    this.gates[this.gateIndex].dataset.result=hit?'pass':'miss';
    this.gateIndex++;
    if(hit){
      this.hits++;
      this.tour.propSound?.(420+76*this.hits,.10,.48);
    }
    const next=streamGates[this.gateIndex];
    this.updateCard((hit?'穿过水门。':'擦过旗边。')+(next?'下一道'+next.label+'。':'前方是回水湾。'));
  }
  makeWake(strong){
    if(matchMedia('(prefers-reduced-motion: reduce)').matches||!Number.isFinite(this.x))return;
    const mark=document.createElement('i');
    mark.className='stream-wake'+(strong?' wide-wake':'');
    pointPosition(mark,this.x,this.y-18);
    mark.style.setProperty('--stream-heading',this.heading+'deg');
    effects.append(mark);
    setTimeout(()=>mark.remove(),690);
  }
  stepJump(dt){
    this.jumpTime+=dt;
    const t=clamp(this.jumpTime/.67,0,1);
    this.tour.position={
      x:lerp(this.jumpFrom.x,1493,t),
      y:lerp(this.jumpFrom.y-13,859,t)-Math.sin(t*Math.PI)*57
    };
    this.tour.target={...this.tour.position};
    if(t>=1){
      this.tour.pulse(1493,859);
      this.splashDown(1493,859);
      this.tour.propCue?.('splash',1493,859);
      this.beginExit(true);
    }
  }
  beginExit(jumped){
    this.mode='exit';this.exitTime=0;this.exitJumped=jumped;
    this.exitFrom={...this.tour.position};
    this.exitCameraX=this.tour.camera.x;
    this.craft.classList.add('stream-craft-left');
    this.updateCard('顺着缓坡回到岸边。');
  }
  stepExit(dt){
    this.exitTime+=dt;
    const p=clamp(this.exitTime/.34,0,1), t=p*p*(3-2*p);
    this.tour.position={x:lerp(this.exitFrom.x,landingBank.x,t),y:lerp(this.exitFrom.y,landingBank.y,t)};
    this.tour.target={...this.tour.position};
    const c=this.tour.camera,min=Math.min(0,this.tour.screen().w-WORLD_W*c.scale);
    c.x=lerp(this.exitCameraX,Math.max(min,this.exitCameraX),t);
    if(p===1)this.end(this.exitJumped);
  }
  splashDown(x,y){
    if(matchMedia('(prefers-reduced-motion: reduce)').matches)return;
    for(let i=0;i<10;i++){
      const drop=document.createElement('i');
      drop.className='stream-droplet';pointPosition(drop,x,y);
      const angle=Math.PI*2*i/10;
      drop.style.setProperty('--splash-x',Math.cos(angle)*(21+i%3*7)+'px');
      drop.style.setProperty('--splash-y',(Math.sin(angle)*22-4)+'px');
      effects.append(drop);
      setTimeout(()=>drop.remove(),440);
    }
  }
  dispose(){
    this.card.hidden=true;
    world.classList.remove('stream-active');
    this.tour.local.classList.remove('stream-under-bridge');
    this.craft.remove();this.gates.forEach(g=>g.remove());
    if(this.tour.setPieces.dock)this.tour.setPieces.dock.hidden=false;
  }
  end(jumped,manual=false){
    this.dispose();
    this.tour.motion=null;
    this.tour.keys.clear();
    this.tour.pointer=null;
    this.tour.position={...landingBank};this.tour.target={...landingBank};
    this.tour.anchorToPlayer();
    if(!manual)this.onLand?.({jumped,hits:this.hits});
    else this.tour.propMessage?.('已回到岸边');
  }
}

const shoreRod={x:1382,y:734};
const fishPool={x:1464,y:756};
class ShoreFishing{
  constructor(tour){
    this.tour=tour;this.phase='idle';this.elapsed=0;
    this.rod=document.createElement('button');
    this.rod.type='button';this.rod.className='animated-prop shore-rod';
    this.rod.setAttribute('aria-label','岸边钓竿');this.rod.title='岸边钓竿';
    this.rod.innerHTML='<svg viewBox="0 0 54 57" width="48" height="51" aria-hidden="true"><ellipse cx="22" cy="48" rx="20" ry="5" fill="#40542d40"/><path d="M7 44q15-10 16-20 1-10 18-21" fill="none" stroke="#5b4930" stroke-width="5" stroke-linecap="round"/><path d="M7 43q16-11 16-19 1-9 17-20" fill="none" stroke="#d4a55e" stroke-width="2.1" stroke-linecap="round"/><path d="M4 42 8 47l12-9" fill="#9d6943" stroke="#665033" stroke-width="2"/><path d="M40 5q8 12 6 24" fill="none" stroke="#756747" stroke-width="1.8"/><circle cx="46" cy="29" r="3" fill="#c96550" stroke="#774936" stroke-width="1.5"/></svg>';
    pointPosition(this.rod,shoreRod.x,shoreRod.y);
    this.rod.addEventListener('click',()=>this.action());
    objects.append(this.rod);
    const ns='http://www.w3.org/2000/svg';
    this.line=document.createElementNS(ns,'svg');
    this.line.setAttribute('class','shore-line');
    this.line.setAttribute('viewBox','0 0 '+WORLD_W+' '+WORLD_H);
    this.line.setAttribute('aria-hidden','true');
    this.line.innerHTML='<path fill="none" stroke="#e0ead58f" stroke-width="1.5" stroke-linecap="round"/>';
    this.linePath=this.line.querySelector('path');
    this.line.hidden=true;
    this.float=document.createElement('i');
    this.float.className='shore-bobber';this.float.hidden=true;
    effects.append(this.line,this.float);
  }
  action(){
    if(this.tour.motion||this.tour.paused?.())return;
    if(this.phase==='idle'){this.cast();return;}
    if(this.phase==='bite'){
      this.reel(true);return;
    }
    if(this.phase==='wait'){
      this.reel(false);
      this.tour.propMessage?.('浮标还在水面，等它沉下再提竿');
    }
  }
  cast(){
    this.phase='cast';this.elapsed=0;
    this.biteAt=1.55+Math.random()*.9;
    this.float.hidden=false;this.line.hidden=false;
    this.float.classList.remove('bobber-bite');
    this.draw(shoreRod.x+14,shoreRod.y-18);
    this.tour.propMessage?.('浮标沉下时，点岸边钓竿或按 E 提竿');
    this.tour.propCue?.('cast',shoreRod.x,shoreRod.y);
  }
  reel(caught){
    this.phase='reel';this.elapsed=0;this.caught=caught;
    this.from={x:this.x,y:this.y};
    this.float.classList.remove('bobber-bite');
    if(caught){
      this.fish=document.createElement('i');this.fish.className='shore-caught';
      this.fish.innerHTML='<svg viewBox="0 0 50 34" aria-hidden="true"><path d="M11 16Q23 3 35 12l10-5 1 15-10-4Q22 30 11 16Z" fill="#d5a95e" stroke="#765138" stroke-width="2.1"/><circle cx="19" cy="15" r="1.8" fill="#664433"/><path d="m27 11 4-7 6 7m-8 10 5 6" fill="none" stroke="#936643" stroke-width="2"/></svg>';
      effects.append(this.fish);
      this.tour.pulse(fishPool.x,fishPool.y);
      this.tour.propCue?.('ripple',fishPool.x,fishPool.y);
      this.tour.propSound?.(617,.13,.42);
    }
  }
  draw(x,y){
    this.x=x;this.y=y;
    const topX=shoreRod.x+16,topY=shoreRod.y-20;
    pointPosition(this.float,x,y);
    this.linePath.setAttribute('d','M'+topX+' '+topY+'Q'+(topX+x)*.5+' '+(Math.max(topY,y)+12)+' '+x+' '+y);
    if(this.fish)pointPosition(this.fish,x,y+5);
  }
  nearby(){
    if(!near(this.tour.position,shoreRod,135))return false;
    this.action();return true;
  }
  tick(dt){
    if(this.phase==='idle')return;
    this.elapsed+=dt;
    const sway=matchMedia('(prefers-reduced-motion: reduce)').matches?0:2;
    if(this.phase==='cast'){
      const t=clamp(this.elapsed/.48,0,1);
      this.draw(lerp(shoreRod.x+16,fishPool.x,t),lerp(shoreRod.y-20,fishPool.y,t)-Math.sin(t*Math.PI)*20);
      if(t===1){
        this.phase='wait';this.elapsed=0;
        this.tour.propCue?.('ripple',fishPool.x,fishPool.y,.7);
      }
      return;
    }
    if(this.phase==='wait'){
      this.draw(fishPool.x,fishPool.y+Math.sin(this.elapsed*7)*sway);
      if(this.elapsed>=this.biteAt){
        this.phase='bite';this.elapsed=0;
        this.float.classList.add('bobber-bite');
        this.tour.pulse(fishPool.x,fishPool.y);
        this.tour.propCue?.('bite',fishPool.x,fishPool.y);
        this.tour.propMessage?.('浮标沉下去了 · 提竿！');
      }
      return;
    }
    if(this.phase==='bite'){
      this.draw(fishPool.x+Math.sin(this.elapsed*17)*sway,fishPool.y+6);
      if(this.elapsed>1.75){
        this.reel(false);
        this.tour.propMessage?.('鱼从钩边游开了，还可以再抛一竿');
      }
      return;
    }
    const t=clamp(this.elapsed/.53,0,1);
    this.draw(lerp(this.from.x,shoreRod.x+8,t),lerp(this.from.y,shoreRod.y-5,t)-Math.sin(t*Math.PI)*32);
    if(t<1)return;
    this.phase='idle';this.float.hidden=true;this.line.hidden=true;
    this.fish?.remove();this.fish=null;
    if(this.caught)this.tour.propFinish?.('toy:fish','静候一尾','从涟漪里钓起了一尾鱼');
  }
}
