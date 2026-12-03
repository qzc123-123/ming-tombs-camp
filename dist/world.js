const sceneData = {
  sacred: {
    name:'神道营地', place:'昌平 · 长陵神道', start:[650,790],
    description:'石牌坊、石像生与碑亭',
    points:[
      ['stone',650,704,'石像生','leaf','stone'],
      ['rubbing',1065,441,'碑亭拓纹','stamp','toy:rub'],
      ['hall',1234,259,'前往长陵','door','travel:chang'],
      ['tea',610,219,'提壶煮茶','cup','tea'],
      ['roast',587,121,'煮茶练习','cup','toy:roast',true],
      ['boat',1375,583,'石桥船舫','fish','walk:boat'],
      ['fishing',1373,753,'岸边听鱼','fish','fish',true],
      ['current',1423,376,'顺水漂流','fish','float',true],
      ['rest',1152,885,'神道驿舍','door','folk:lodge'],
      ['bell',1230,794,'敲一声钟','bell','bell',true],
      ['hide',431,425,'罗盘寻纹','item','toy:search',true],
      ['board',333,824,'石牌坊','guide','landmark',true],
      ['bench',waysideSpots.tea.x,waysideSpots.tea.y,'茶摊小坐','cup','sit:tea',true],
      ['gift',949,762,'拾一朵海棠','item','gift',true],
      ['water',1473,675,'泛舟','fish','toy:slide',true],
      ['trail',823,198,'山道踏勘','map','route',true],
      ['sun',waysideSpots.sun.x,waysideSpots.sun.y,'春日晒暖','sun','sun',true]
    ],
    coins:[[674,880],[759,631],[815,275],[482,251],[1183,653],[1408,801],[334,533]],
    tasks:[['观察神道两侧的石兽','stone','step:stone'],['在碑亭拓一张纹样','rubbing','toy:rub'],['跨过山门去长陵','hall','visit:chang']]
  },
  chang: {
    name:'长陵工坊',place:'昌平 · 长陵',start:[755,658],
    description:'祾恩殿、营造木作与春日游乐',
    points:[
      ['timber',816,459,'祾恩殿','door','walk:timber'],
      ['kick',291,828,'林间蹴鞠','sun','field',true],
      ['practice',212,914,'蹴鞠练习','sun','toy:ball',true],
      ['music',286,560,'鼓乐厅','music','walk:drum'],
      ['shadow',1304,859,'灯下影戏','door','toy:theater'],
      ['show',1125,793,'点亮灯台','guide','screen',true],
      ['plants',1311,529,'柏下花圃','leaf','garden'],
      ['ding',1411,345,'定陵展厅','door','travel:ding'],
      ['sacred',185,198,'返回神道','map','travel:sacred'],
      ['play',160,748,'百戏场','sun','folk:yard',true],
      ['kiln',221,382,'营造窑间','item','folk:kiln',true],
      ['pot',1369,409,'茶灶配方','cup','folk:pot',true],
      ['seat',waysideSpots.stage.x,waysideSpots.stage.y,'戏台小坐','cup','sit:stage',true],
      ['chess',1329,399,'亭中弈趣','sun','toy:game',true]
    ],
    coins:[[411,891],[575,563],[487,339],[1023,547],[1448,580],[987,866]],
    tasks:[['看长陵的楠木大柱','timber','study:changling'],['踢一记好球','kick','toy:ball'],['让花圃开花','plants','toy:garden']]
  },
  ding: {
    name:'定陵展厅',place:'昌平 · 定陵',start:[759,672],
    description:'以定陵地宫为灵感绘制的数字展陈',
    points:[
      ['crown',218,486,'万历金冠','stamp','crown'],
      ['library',356,788,'藏书阁','guide','walk:library'],
      ['stars',1208,705,'镜中观星','sun','toy:star'],
      ['exit',770,511,'返回长陵','door','travel:chang'],
      ['telescope',1312,409,'望山小楼','door','folk:tower',true],
      ['vault',795,344,'石门暗廊','door','walk:vault'],
      ['choice',1052,444,'十三陵志','guide','journal',true]
    ],
    coins:[[606,777],[418,519],[1060,584],[1354,837]],
    tasks:[['解开定陵的考察题','crown','study:dingling'],['把一颗星收入星图','stars','toy:star'],['完成藏书阁修订','library','walk:library']]
  }
};

const byId = id => document.getElementById(id);
const stage = byId('stage');
const world = byId('world');
const objects = byId('objects');
const effects = byId('effects');
const actors = byId('actors');
const terrain = world.querySelector('.terrain');
const WORLD_W = 1536, WORLD_H = 1024;
const clamp = (v,lo,hi)=>Math.min(hi,Math.max(lo,v));
const lerp = (a,b,t)=>a+(b-a)*t;
const near = (a,b,d)=>Math.hypot(a.x-b.x,a.y-b.y)<d;
const pointPosition = (e,x,y)=>{e.style.left=x+'px';e.style.top=y+'px';};
const field={left:66,right:493,top:669,bottom:961,goalX:447,goalY:684,startX:295,startY:856};
// Polygons are traced in the art review's 800 × 533 coordinate system.
const foreground = {
  sacred:[
    [197,[[11,157],[42,162],[67,151],[89,158],[117,164],[142,183],[147,212],[123,223],[89,228],[57,239],[29,228],[15,207]]],
    [356,[[481,301],[484,286],[500,270],[519,263],[548,258],[552,241],[573,244],[590,266],[599,287],[584,318],[560,329],[511,324],[483,315]]],
    [435,[[427,380],[443,362],[463,360],[473,341],[495,337],[518,345],[534,361],[550,363],[566,382],[550,407],[529,405],[505,420],[477,411],[452,411],[430,400]]],
    [487,[[8,339],[29,322],[60,329],[65,308],[86,284],[109,297],[189,297],[207,283],[228,303],[221,321],[236,330],[255,324],[271,341],[258,376],[241,385],[188,374],[121,372],[99,381],[34,379],[12,373]]],
  ],
  chang:[
    [177,[[226,68],[244,77],[259,52],[288,46],[320,6],[331,0],[487,1],[509,43],[550,54],[568,51],[571,72],[556,85],[585,91],[593,107],[572,117],[536,124],[251,126],[226,111],[213,93]]],
    [346,[[263,289],[268,266],[286,248],[306,243],[330,253],[348,280],[349,324],[337,344],[317,351],[299,333],[281,344],[260,325]]],
    [471,[[568,337],[575,316],[599,322],[627,307],[666,317],[741,323],[763,301],[786,316],[798,332],[793,362],[774,377],[598,371],[579,366]]],
  ],
  ding:[
    [320,[[15,135],[25,128],[33,112],[63,119],[148,121],[183,107],[194,120],[219,127],[214,164],[201,173],[43,175],[20,155]]],
    [485,[[0,374],[36,364],[74,370],[98,376],[121,350],[159,371],[189,361],[225,347],[243,351],[256,363],[271,381],[278,429],[242,478],[0,478]]],
  ]
};
const cursorSvg = '<svg class="arrowhead" viewBox="0 0 29 35" aria-hidden="true"><path d="m3 2 22 14-10 2 4 10-5 2-4-10-6 7Z" fill="var(--tip,#fffbec)" stroke="#202f29" stroke-width="2.1" stroke-linejoin="round"/></svg>';

class TourWorld {
  constructor() {
    this.scene = 'sacred';
    this.zoom = 1.12;
    this.camera = {x:0,y:0,scale:1};
    this.position = {x:650,y:790};
    this.target = {...this.position};
    this.ready = false;
    this.keys = new Set();
    this.remote = new Map();
    this.ambient = new Map();
    this.points = [];
    this.items = [];
    this.wayside = new Wayside(this);
    this.kickReady = false;
    this.lastFrame = 0;
    this.tick = this.frame.bind(this);
    this.local = this.makeAvatar('你','#245b42');
    this.landscape = new EndlessLandscape(this);
    world.style.width = WORLD_W+'px';
    world.style.height = WORLD_H+'px';
    this.bind();
    this.render();
    requestAnimationFrame(this.tick);
  }
  makeAvatar(label,color) {
    const el = document.createElement('div');
    el.className = 'avatar';
    el.style.setProperty('--cursor',color);
    el.innerHTML = cursorSvg+'<span class="hat"></span><small></small><span class="speech" hidden></span>';
    el.querySelector('small').textContent=label;
    actors.append(el);
    return el;
  }
  setScene(id) {
    const scene = sceneData[id];
    if (!scene) return;
    this.scene = id;
    this.pendingInteraction=null;
    this.visited?.(id);
    this.position = {x:scene.start[0],y:scene.start[1]};
    this.target = {...this.position};
    this.pointer = null;
    this.motion?.dispose();
    this.motion = null;
    this.kickReady = false;
    this.anchorToPlayer();
    this.render();
    this.reveal();
  }
  screen() {
    return {w:stage.clientWidth,h:stage.clientHeight};
  }
  measure() {
    const {w,h} = this.screen();
    const magnification=w<600?Math.max(1,this.zoom-.12):this.zoom;
    this.camera.scale = Math.min(1.8,Math.max(w/WORLD_W,h/WORLD_H)*magnification);
  }
  constrain() {
    // Outdoor camera coordinates extend in every direction.
  }
  rebase(id){
    const old=atlasOrigins[this.scene],next=atlasOrigins[id];
    const dx=old.x-next.x,dy=old.y-next.y;
    this.position.x+=dx;this.position.y+=dy;
    this.target.x+=dx;this.target.y+=dy;
    if(this.pendingInteraction){this.pendingInteraction.x+=dx;this.pendingInteraction.y+=dy;}
    this.camera.x-=dx*this.camera.scale;this.camera.y-=dy*this.camera.scale;
    this.scene=id;this.kickReady=false;
    this.render();this.visited?.(id);
  }
  anchorToPlayer() {
    this.measure();
    const {w,h}=this.screen(), {scale}=this.camera;
    this.camera.x=w*.5-this.position.x*scale;
    this.camera.y=h*.63-this.position.y*scale;
    this.constrain();
  }
  setZoom(change) {
    const {w,h}=this.screen(), old=this.camera.scale;
    this.zoom=clamp(Math.round((this.zoom+change)*100)/100,1,1.65);
    this.measure();
    const scale=this.camera.scale;
    this.camera.x=w/2-(w/2-this.camera.x)*scale/old;
    this.camera.y=h/2-(h/2-this.camera.y)*scale/old;
    this.constrain();
    byId('zoomVal').textContent=Math.round(this.camera.scale/Math.max(w/WORLD_W,h/WORLD_H)*100)/100+'×';
    document.querySelector('[data-cmd="zoomOut"]').disabled=this.zoom<=1;
    document.querySelector('[data-cmd="zoomIn"]').disabled=this.zoom>=1.65;
  }
  render() {
    const s=sceneData[this.scene];
    terrain.removeAttribute('src');
    terrain.alt=s.description;
    this.renderForeground();
    byId('sceneName').textContent=s.name;
    byId('place').textContent=s.place;
    effects.replaceChildren();
    this.setPieces = this.createSetPieces();
    const scenery=this.scene==='sacred'
      ?[[926,727,'❋'],[545,489,'✧'],[1432,615,'water'],[1461,680,'water'],[1320,559,'water'],[867,611,'❋']]
      :this.scene==='chang'?[[1031,821,'water'],[1088,953,'water'],[549,676,'❋'],[1410,129,'✧']]
      :[[440,141,'✧'],[790,218,'✧'],[1111,142,'✧']];
    scenery.forEach(([x,y,kind],i)=>{
      const el=document.createElement('i');
      el.className=kind==='water'?'ripple':'orbit';
      el.textContent=kind==='water'?'':kind;
      el.style.animationDelay=(-i*.67)+'s';
      pointPosition(el,x,y);effects.append(el);
    });
    objects.replaceChildren();
    this.points=s.points.map(([id,x,y,name,glyph,action,hidden])=>{
      const el=document.createElement('button');
      el.type='button';el.className='poi'+(id==='stone'||id==='rubbing'||id==='timber'||id==='crown'?' feature':'')+(hidden?' subpoi':'');
      el.innerHTML=icon(glyph,16)+(hidden?'':'<span>'+name+'</span>');
      if(hidden)el.dataset.tip=name;
      el.setAttribute('aria-label',name);el.dataset.point=id;
      el.addEventListener('click',()=>this.activate(action,x,y));
      pointPosition(el,x,y);objects.append(el);
      return {id,x,y,el,hidden,action};
    });
    this.items=s.coins.map(([x,y],i)=>{
      const id=this.scene+'-'+i, el=document.createElement('button');
      el.type='button';el.className='trinket';el.title='拾取图纹';el.setAttribute('aria-label','拾取图纹 '+(i+1));
      el.addEventListener('click',()=>this.take({id,x,y,el}));
      pointPosition(el,x,y);el.hidden=this.has?.(id)??false;objects.append(el);
      return {id,x,y,el};
    });
    if(this.setPieces.ball)objects.append(this.setPieces.ball.el);
    if(this.scene==='sacred')this.setPieces.dock=makeStreamLanding(this);
    this.props=new AnimatedProps(this);
    byId('surveyCard').hidden=true;
    this.survey=this.scene==='sacred'?new SacredWaySurvey(this):null;
    this.fishing=this.scene==='sacred'?new ShoreFishing(this):null;
    this.wayside.mount();
    this.survey?.begin();
    this.changed?.();
  }
  reveal(){
    stage.querySelector('.scene-veil')?.remove();
    const veil=document.createElement('div');
    veil.className='scene-veil';veil.setAttribute('aria-hidden','true');
    stage.append(veil);
    setTimeout(()=>veil.remove(),400);
  }
  renderForeground() {
    world.querySelectorAll('.scenery-cover').forEach(layer=>layer.remove());
  }
  createSetPieces() {
    if(this.scene==='chang'){
      const mark=document.createElement('i');
      mark.className='field-ground';pointPosition(mark,field.startX,field.startY);
      const goal=document.createElement('i');
      goal.className='field-target';pointPosition(goal,field.goalX,field.goalY);
      effects.append(mark,goal);
      const el=document.createElement('button');
      el.type='button';el.className='field-ball';
      el.setAttribute('aria-label','拾起蹴鞠，准备踢球');
      el.innerHTML='<img src="art/rebuild/leatherball.webp" width="34" height="34" alt="">';
      const ball={el,x:field.startX,y:field.startY,vx:0,vy:0,angle:0,at:0,reset:0,local:false};
      pointPosition(el,ball.x,ball.y);
      el.addEventListener('click',()=>this.perform?.('field'));
      return {ball,goal};
    }
    if(this.scene!=='sacred')return {};
    const bell=document.createElement('b');
    bell.className='bell-halo';
    pointPosition(bell,1230,779);
    effects.append(bell);
    return {bell};
  }
  toll() {
    const bell=this.setPieces.bell;
    if(!bell)return;
    bell.getAnimations().forEach(animation=>animation.cancel());
    bell.animate([{scale:'.2',opacity:'.95'},{scale:'2.6',opacity:'0'}],650);
    this.pulse(1230,787);
  }
  launchFloat(onLand) {
    if(this.scene!=='sacred'||this.motion)return;
    this.wayside.stand();this.wayside.trail.clear();
    this.keys.clear();this.pointer=null;
    this.motion=new StreamRide(this,onLand);
    world.classList.add('stream-active');
  }
  aimBall() {
    const ball=this.setPieces.ball;
    if(!ball)return;
    if(!near(this.position,{x:ball.x,y:ball.y+22},45)){
      this.activate('field',ball.x,ball.y+9);return;
    }
    this.kickReady=true;
    ball.el.classList.add('aiming');
    this.setPieces.goal.classList.add('active');
    this.pointer=null;
    this.target={...this.position};
  }
  kickBall({x,y}) {
    const ball=this.setPieces.ball;
    if(!this.kickReady||!ball)return false;
    this.kickReady=false;
    ball.el.classList.remove('aiming');
    this.setPieces.goal.classList.remove('active');
    const dx=x-ball.x,dy=y-ball.y,length=Math.hypot(dx,dy);
    if(length<14)return true;
    const speed=clamp(310+length*.95,370,700);
    const kick={kind:'field',x:Math.round(ball.x),y:Math.round(ball.y),
      vx:Math.round(dx/length*speed),vy:Math.round(dy/length*speed),at:Date.now()};
    this.applyKick(kick,true);
    this.onKick?.(kick);
    return true;
  }
  applyKick(kick,local=false) {
    const ball=this.setPieces.ball;
    if(!ball||kick.at<ball.at||Date.now()-kick.at>6500)return;
    ball.at=kick.at;
    ball.x=clamp(kick.x,field.left,field.right);
    ball.y=clamp(kick.y,field.top,field.bottom);
    ball.vx=kick.vx;ball.vy=kick.vy;
    ball.el.hidden=false;
    ball.local=local;ball.reset=0;
    this.propCue?.('tap',ball.x,ball.y);
  }
  rollBall(dt,now) {
    const ball=this.setPieces.ball;
    if(!ball)return;
    if(ball.reset&&now>=ball.reset){
      ball.x=field.startX;ball.y=field.startY;ball.reset=0;ball.el.hidden=false;pointPosition(ball.el,ball.x,ball.y);
    }
    if(ball.reset||Math.hypot(ball.vx,ball.vy)<4)return;
    ball.x+=ball.vx*dt;ball.y+=ball.vy*dt;
    if(Math.hypot(ball.x-field.goalX,ball.y-field.goalY)<29){
      ball.el.hidden=true;ball.reset=now+650;
      ball.vx=0;ball.vy=0;
      this.pulse(field.goalX,field.goalY);
      this.onGoal?.(ball.local);
      return;
    }
    if(ball.x<field.left||ball.x>field.right){ball.x=clamp(ball.x,field.left,field.right);ball.vx*=-.55;}
    if(ball.y<field.top||ball.y>field.bottom){ball.y=clamp(ball.y,field.top,field.bottom);ball.vy*=-.55;}
    const drag=Math.exp(-1.75*dt);
    ball.vx*=drag;ball.vy*=drag;
    ball.angle+=ball.vx*dt*3;
    ball.el.style.setProperty('--spin',ball.angle+'deg');
    pointPosition(ball.el,ball.x,ball.y);
  }
  take(item) {
    if (!this.ready||item.el.hidden) return;
    item.el.hidden=true;
    this.collect?.(item.id);
    this.pulse(item.x,item.y);
    if(matchMedia('(prefers-reduced-motion: reduce)').matches)return;
    for(let i=0;i<8;i++){
      const spark=document.createElement('i');
      const angle=i*Math.PI/4, radius=i%2?24:34;
      spark.className='pickup-spark';pointPosition(spark,item.x,item.y);effects.append(spark);
      spark.animate([{opacity:1,transform:'translate(0,0) rotate(0deg)'},
        {opacity:0,transform:'translate('+Math.cos(angle)*radius+'px,'+Math.sin(angle)*radius+'px) rotate(130deg)'}],
        {duration:360,easing:'ease-out'}).finished.then(()=>spark.remove());
    }
  }
  pulse(x,y){
    const el=document.createElement('i');
    el.className='landing';pointPosition(el,x,y);effects.append(el);
    setTimeout(()=>el.remove(),600);
  }
  activate(action,x,y) {
    if(!this.ready||this.motion)return;
    const seated=this.wayside.rest?.id;
    if(seated&&(action==='sit:'+seated||(action==='sun'&&seated==='sun'))){this.wayside.stand();return;}
    this.wayside.stand();
    this.pointer=null;
    this.target={x,y:y+13};
    this.pendingInteraction={action,x,y:y+13};
    if(near(this.position,this.target,30))this.completeInteraction();
  }
  completeInteraction(){
    const pending=this.pendingInteraction;
    if(!pending)return;
    this.pendingInteraction=null;
    this.pulse(pending.x,pending.y);
    this.perform?.(pending.action);
  }
  walkTo(id){
    const destination=sceneData[id],origin=atlasOrigins[this.scene],other=atlasOrigins[id];
    if(!destination)return;
    this.pointer=null;
    this.target={x:other.x-origin.x+destination.start[0],y:other.y-origin.y+destination.start[1]};
    this.pendingInteraction={...this.target,action:'arrive'};
  }
  focusPoint(id) {
    const point=this.points.find(p=>p.id===id);
    if (!point)return;
    this.wayside.stand();
    this.activate(point.action,point.x,point.y);
  }
  toWorld(event) {
    const box=stage.getBoundingClientRect();
    return {
      x:(event.clientX-box.left-this.camera.x)/this.camera.scale,
      y:(event.clientY-box.top-this.camera.y)/this.camera.scale
    };
  }
  async capturePointer(){
    if(document.pointerLockElement===stage){document.exitPointerLock();return;}
    try{
      if(!stage.requestPointerLock)throw new Error('Pointer lock unavailable');
      await stage.requestPointerLock();
      this.propMessage?.('鼠标已锁定，Esc 释放');
    }catch{this.propMessage?.('浏览器未允许锁定，仍可正常用鼠标漫游');}
  }
  bind() {
    document.addEventListener('pointerlockchange',()=>{
      this.pointer=null;
      const active=document.pointerLockElement===stage;
      const {x,y,scale}=this.camera, box=stage.getBoundingClientRect();
      this.virtualPointer=active?{x:box.left+x+this.position.x*scale,y:box.top+y+this.position.y*scale}:null;
    });
    window.addEventListener('resize',()=>this.anchorToPlayer());
    window.addEventListener('blur',()=>{this.keys.clear();this.pointer=null;});
    stage.addEventListener('pointermove',event=>{
      if(!this.ready||this.paused?.())return;
      if(this.motion){
        if(event.pointerType!=='touch')this.motion.steer(event.clientX,this.virtualPointer?event.movementX:undefined);
        return;
      }
      if(event.pointerType==='touch'){
        if(!this.drag||this.drag.id!==event.pointerId)return;
        const dx=event.clientX-this.drag.x,dy=event.clientY-this.drag.y;
        if(Math.hypot(event.clientX-this.drag.originX,event.clientY-this.drag.originY)>6)this.drag.moved=true;
        if(this.drag.moved){this.camera.x+=dx;this.camera.y+=dy;this.constrain();}
        Object.assign(this.drag,{x:event.clientX,y:event.clientY});
        return;
      }
      let hit=event.target, clientX=event.clientX, clientY=event.clientY;
      if(this.virtualPointer){
        const {left,top,right,bottom}=stage.getBoundingClientRect();
        clientX=clamp(this.virtualPointer.x+event.movementX,left+1,right-1);
        clientY=clamp(this.virtualPointer.y+event.movementY,top+1,bottom-1);
        this.virtualPointer={x:clientX,y:clientY};
        hit=document.elementFromPoint(clientX,clientY)||stage;
      }
      this.pointer=hit.closest('#campMenu, #emotes, #surveyCard, #trailCard, .camp-toggle')?null:{x:clientX,y:clientY,clientX,clientY};
      if(this.pointer){
        const target=this.toWorld(this.pointer);
        this.landscape.hover(target);
        if(this.pendingInteraction&&Math.hypot(event.movementX,event.movementY)>4)this.pendingInteraction=null;
        if(this.wayside.holds(target))return;
        this.wayside.stand();this.target=target;
      }
    });
    stage.addEventListener('pointerleave',()=>{this.pointer=null;});
    stage.addEventListener('pointerdown',event=>{
      if(this.motion){
        if(event.button===0&&!event.target.closest('#streamCard,#campMenu,.camp-toggle'))this.motion.action();
        return;
      }
      if(this.virtualPointer&&event.button===0){
        const {x:clientX,y:clientY}=this.virtualPointer;
        const action=document.elementFromPoint(clientX,clientY)?.closest('button');
        if(action){action.click();return;}
        this.target=this.toWorld({clientX,clientY});
        if(!this.landscape.interact(this.target)&&!this.kickBall(this.target))this.pulse(this.target.x,this.target.y);
        return;
      }
      if(!this.ready||this.motion||event.target.closest('button,#campMenu,#emotes'))return;
      if(event.pointerType==='touch'){
        this.drag={id:event.pointerId,x:event.clientX,y:event.clientY,originX:event.clientX,originY:event.clientY,moved:false};
        stage.setPointerCapture(event.pointerId);
      }else{
        this.wayside.stand();
        this.target=this.toWorld(event);
        if(!this.landscape.interact(this.target)&&!this.kickBall(this.target))this.pulse(this.target.x,this.target.y);
      }
    });
    const touchEnd=event=>{
      if(this.drag?.id!==event.pointerId)return;
      if(!this.drag.moved&&event.type==='pointerup'){
        this.target=this.toWorld(event);
        if(!this.kickBall(this.target))this.pulse(this.target.x,this.target.y);
      }
      this.drag=null;
    };
    stage.addEventListener('pointerup',touchEnd);
    stage.addEventListener('pointercancel',touchEnd);
    stage.addEventListener('wheel',event=>{
      if(!this.ready||this.paused?.()||event.target.closest('#campMenu'))return;
      event.preventDefault();
      if(event.ctrlKey){this.setZoom(event.deltaY<0?.1:-.1);return;}
      this.camera.x-=event.deltaX;this.camera.y-=event.deltaY;this.constrain();
    },{passive:false});
    window.addEventListener('keydown',event=>{
      if(!this.ready||this.paused?.()||event.target.matches('input,textarea')||event.metaKey||event.ctrlKey)return;
      const key=event.key.toLowerCase();
      if(['w','a','s','d','arrowleft','arrowright','arrowup','arrowdown'].includes(key)){
        this.pendingInteraction=null;
        this.wayside.stand();
        this.pointer=null;this.keys.add(key);event.preventDefault();
      }
      if(this.motion){
        if((key===' '||key==='e'||key==='enter')&&!event.repeat&&!event.target.closest('button')){
          event.preventDefault();this.motion.action();
        }
        return;
      }
      if(key==='e'&&!event.repeat){
        if(this.wayside.stand())return;
        if(this.landscape.interact(this.position))return;
        if(this.survey?.nearby()||this.fishing?.nearby())return;
        if(this.kickReady){this.kickBall({x:field.goalX,y:field.goalY});return;}
        const p=this.points.filter(p=>near(this.position,p,125)).sort((a,b)=>Math.hypot(this.position.x-a.x,this.position.y-a.y)-Math.hypot(this.position.x-b.x,this.position.y-b.y))[0];
        if(p)this.activate(p.action,p.x,p.y);
      }
    });
    window.addEventListener('keyup',event=>this.keys.delete(event.key.toLowerCase()));
    document.addEventListener('visibilitychange',()=>{this.keys.clear();this.drag=null;});
  }
  emote(value,el=this.local) {
    const bubble=el.querySelector('.speech');
    bubble.textContent=value;bubble.hidden=false;
    clearTimeout(bubble.hideTimer);
    bubble.hideTimer=setTimeout(()=>bubble.hidden=true,2400);
  }
  showPlayers(players) {
    const others=players.filter(p=>p.scene===this.scene);
    for(const [id,entry] of this.remote){
      if(!others.some(p=>p.id===id)){entry.el.remove();this.remote.delete(id);}
    }
    others.forEach(p=>{
      let entry=this.remote.get(p.id);
      if(!entry){
        const colors=['#406756','#734330','#475e7a','#765336'];
        entry={el:this.makeAvatar(p.title,colors[p.id.charCodeAt(0)%colors.length]),x:p.x,y:p.y};
        this.remote.set(p.id,entry);
      }
      entry.tx=p.x;entry.ty=p.y;
      entry.riding=p.ride==='float';
      if(entry.riding){
        if(!entry.craft){
          entry.craft=createRiverCraft();
          entry.craft.className='stream-peer-boat';entry.el.prepend(entry.craft);
        }
        entry.craft.style.setProperty('--stream-heading',(p.heading||0)+'deg');
      }else if(entry.craft){
        entry.craft.remove();entry.craft=null;
      }
      entry.el.querySelector('.hat').textContent=p.hat;
      entry.el.querySelector('small').textContent=p.title;
      this.wayside.setPose(entry.el,p.rest,p.warmth);
    });
  }
  decorate(hat) {
    this.local.querySelector('.hat').textContent=hat;
  }
  frame(now) {
    const dt=Math.min(.04,(now-this.lastFrame)/1000||.016);
    this.lastFrame=now;
    if(this.ready&&!this.paused?.()){
      if(this.motion)this.motion.step(dt);
      else if(this.wayside.rest)this.wayside.stepRest(dt);
      else{
        const trail=this.wayside.trail;
        const from=trail.state==='ready'||trail.state==='running'?{...this.position}:null;
        this.move(dt);
        if(from)trail.step(dt,from,this.position);
      }
    }
    if(this.ready)this.wayside.stepWarm(now);
    this.rollBall(dt,now);
    if(!this.paused?.()){
      this.props?.tick(dt);
      if(!this.motion)this.fishing?.tick(dt);
    }
    this.local.hidden=!this.ready;
    pointPosition(this.local,this.position.x,this.position.y);
    this.local.style.zIndex=Math.max(1,Math.round(this.position.y)+5);
    for(const r of this.remote.values()){
      r.x=lerp(r.x,r.tx,Math.min(1,dt*11));r.y=lerp(r.y,r.ty,Math.min(1,dt*11));
      pointPosition(r.el,r.x,r.y);
      r.el.style.zIndex=Math.max(1,Math.round(r.y)+5);
      r.el.classList.toggle('stream-under-bridge',r.riding&&underBridge(r.y+15));
    }
    const {x,y,scale}=this.camera;
    world.style.transform='translate('+x+'px,'+y+'px) scale('+scale+')';
    const indoors=!byId('activityViewport').hidden;
    this.landscape.canopy.hidden=indoors;
    if(!indoors)this.landscape.draw(now);
    if(this.ready)this.onAudioFrame?.(now);
    requestAnimationFrame(this.tick);
  }
  move(dt) {
    const {w,h}=this.screen(), c=this.camera, pos=this.position;
    const pressed=(letter,arrow)=>Number(this.keys.has(letter)||this.keys.has(arrow));
    const vx=pressed('d','arrowright')-pressed('a','arrowleft');
    const vy=pressed('s','arrowdown')-pressed('w','arrowup');
    if(vx||vy){
      this.target={x:pos.x+vx*360*dt,y:pos.y+vy*360*dt};
      pos.x=this.target.x;pos.y=this.target.y;
      const px=pos.x*c.scale+c.x,py=pos.y*c.scale+c.y;
      if(px<96||px>w-96)c.x-=vx*360*c.scale*dt;
      if(py<95||py>h-100)c.y-=vy*360*c.scale*dt;
      this.constrain();
    }else{
      if(this.pointer&&!this.pendingInteraction){
        const x=this.pointer.x,y=this.pointer.y-stage.getBoundingClientRect().top;
        const edge=58;
        const pan=(p,max)=>p<edge?(edge-p)/edge:p>max-edge?-(p-max+edge)/edge:0;
        c.x+=pan(x,w)*400*dt;c.y+=pan(y,h)*400*dt;
        this.constrain();
        this.target=this.toWorld(this.pointer);
      }
      const dx=this.target.x-pos.x,dy=this.target.y-pos.y;
      const rate=this.pendingInteraction?.action==='arrive'?520:1450;
      const speed=Math.min(1,dt*rate/(Math.hypot(dx,dy)||1));
      pos.x+=dx*speed;pos.y+=dy*speed;
      if(this.pendingInteraction){
        c.x=lerp(c.x,w*.5-pos.x*c.scale,Math.min(1,dt*5));
        c.y=lerp(c.y,h*.63-pos.y*c.scale,Math.min(1,dt*5));
        if(near(pos,this.target,22))this.completeInteraction();
      }
    }
    this.points.forEach(p=>p.el.classList.toggle('near',near(pos,p,145)));
    this.items.forEach(item=>{if(!item.el.hidden&&near(pos,item,16))this.take(item);});
    this.landscape.changeRegion();
  }
}
