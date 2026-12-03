const gardenPots=[
  {x:1118,y:564,color:'#e3979b'},
  {x:1240,y:566,color:'#efbb5f'},
  {x:1355,y:563,color:'#c28fc6'}
];
const gardenLifetime=120000;
const screeningLength=17000;
const projectionCenter={x:1298,y:843};
const courtyardState={plants:[0,0,0].map(()=>({level:0,changed:0})),filmAt:0};
const lowMotion=()=>matchMedia('(prefers-reduced-motion: reduce)').matches;

const wateringCan='<svg viewBox="0 0 63 48" width="53" height="42" aria-hidden="true"><path d="M42 22q18-7 16 6-2 8-15 10M18 26 5 28l1 5 16 2" fill="none" stroke="#365545" stroke-width="4" stroke-linecap="round"/><path d="M8 26H2l1 12 7-3Z" fill="#e4b661" stroke="#4e5740" stroke-width="2.4"/><path d="M17 24q5-8 18-7 12 2 14 13l-5 13q-17 7-28-3Z" fill="#699475" stroke="#355943" stroke-width="2.6"/><path d="M22 20q2-10 10-10 7 0 11 9m-21 13q9 3 19 0" fill="none" stroke="#426a50" stroke-width="2.5" stroke-linecap="round"/><path d="M20 28q5-4 11-4" fill="none" stroke="#a6c097" stroke-width="2.8" stroke-linecap="round"/></svg>';

function seedling(color){
  return '<svg viewBox="0 0 76 94" width="67" height="82" aria-hidden="true">'+
    '<ellipse cx="40" cy="87" rx="29" ry="6" fill="#494f3444"/>'+
    '<g class="seed-shoot"><path d="M39 59q9-7 1-19-4-7-1-17" fill="none" stroke="#456b43" stroke-width="2.8" stroke-linecap="round"/>'+
    '<path d="M40 51q-12 1-18-11 12-4 18 11m2-8q3-11 15-11-3 10-15 11" fill="#82a05d" stroke="#4d7443" stroke-width="2" stroke-linejoin="round"/>'+
    '<g class="seed-bud"><path d="M33 25q-5-9 5-12 10-1 12 9-2 8-9 8-5 0-8-5Z" fill="'+color+'" stroke="#765344" stroke-width="1.8"/></g>'+
    '<g class="seed-blossom" stroke="#80564d" stroke-width="1.5"><path d="M38 18c-14 1-17-7-12-12 3-4 8-3 12 2 2-9 8-10 12-5 2 3 2 7-1 10 9-1 13 4 10 9-2 4-8 4-15 1-6 10-15 8-17 3-2-4 3-8 11-8Z" fill="'+color+'"/><circle cx="42" cy="17" r="5" fill="#f6d985"/></g></g>'+
    '<path d="M14 60h46l-6 24q-19 10-34-1Z" fill="#ba7656" stroke="#744832" stroke-width="2.6"/>'+
    '<path d="M21 68q18 9 35-1m-31 8q13 5 26 0" fill="none" stroke="#d99667" stroke-width="2.2"/>'+
    '<ellipse cx="37" cy="57" rx="25" ry="7" fill="#876644" stroke="#694631" stroke-width="2.4"/>'+
    '<ellipse class="seed-damp" cx="38" cy="56" rx="18" ry="4.2" fill="#665540"/>'+
    '<path d="M39 57v-10" fill="none" stroke="#527146" stroke-width="2.6" stroke-linecap="round"/>'+
    '</svg>';
}

const showChapters=[
  '一折 · 石础承重','二折 · 柱梁相承','三折 · 铺瓦合顶'
];
const projectionArt='<svg aria-hidden="true" viewBox="0 0 308 141" preserveAspectRatio="none"><defs><pattern id="stageCloth" width="5" height="5" patternUnits="userSpaceOnUse"><path d="M0 2.5h5m-2.5-2.5v5" stroke="#70573e" opacity=".10" stroke-width=".45"/></pattern></defs>'+
  '<rect width="308" height="141" fill="#eac987"/><ellipse cx="154" cy="69" rx="132" ry="70" fill="#ffe9a1"/><circle cx="238" cy="35" r="18" fill="#ce965a" opacity=".68"/>'+
  '<path d="M0 109q20-12 38-10 14-18 34-15 34-32 57 5 24-7 57 6 25-23 54-18 36-24 68 2v63H0Z" fill="#be9863"/>'+
  '<path d="M0 121q63-22 114-6 42 12 77-3 38-12 117 2v27H0Z" fill="#a98253"/>'+
  '<g class="projection-base" stroke="#795738" stroke-width="2.5" stroke-linejoin="round"><path d="M55 126l15-12h167l16 12v8H55Z" fill="#a48c67"/><path d="M66 115l13-11h153l13 11Z" fill="#d5b884"/></g>'+
  '<g class="projection-frames" stroke="#754832" stroke-width="2.5" stroke-linejoin="round"><path d="M87 104V66h8v38m24 0V66h8v38m23 0V66h8v38m23 0V66h8v38m24 0V66h8v38" fill="#ad684b"/><path d="M76 69h155v8H76zm8-7h140v6H84z" fill="#b87652"/><path d="M84 65l-7-10h24l-5 10m110 0-7-10h24l-5 10m-96 0-7-10h24l-5 10m27 0-7-10h24l-5 10" fill="#7d8c61"/></g>'+
  '<g class="projection-roof" stroke="#754832" stroke-width="2.5" stroke-linejoin="round"><path d="M51 55q32-13 58-43h82q25 30 67 43l-13 10H63Z" fill="#aa633d"/><path d="M56 54q31-10 54-42h81q27 32 61 42Z" fill="#d59f51"/><path d="M115 16q-13 23-32 38m51-38q-7 23-18 38m35-38v37m20-37q4 24 16 38m-1-38q14 24 34 38" fill="none" opacity=".55"/></g>'+
  '<rect width="308" height="141" fill="url(#stageCloth)"/></svg>';
const lanternDrawing='<svg viewBox="0 0 56 80" width="52" height="74" aria-hidden="true"><ellipse cx="28" cy="73" rx="25" ry="5" fill="#494b3144"/><path d="M23 69h10V43H23ZM15 74h26l-3-7H18Z" fill="#966646" stroke="#5d4836" stroke-width="2"/><path d="M10 16h36v35H10Z" fill="#b76b4e" stroke="#6f4735" stroke-width="2.5"/><path class="screen-flame" d="M16 19h24v27H16Z" fill="#eeb765" stroke="#775039" stroke-width="1.7"/><path d="M24 20v26m8-26v26M15 12h26l6 5H9Z" fill="none" stroke="#80533a" stroke-width="2.4"/><path d="M25 10V5h6v5" fill="none" stroke="#75513a" stroke-width="2.6" stroke-linecap="round"/></svg>';

class CourtyardPlay {
  constructor(tour,createButton){
    this.tour=tour;this.waterTool=false;this.viewTime=0;this.movie=0;this.frame=-1;
    this.control=0;
    this.pots=gardenPots.map((plant,index)=>{
      const el=createButton('garden-pot','浇第 '+(index+1)+' 盆花苗',seedling(plant.color),plant.x,plant.y);
      el.addEventListener('click',()=>this.water(index));
      this.bindPour(el,index);
      return el;
    });
    this.can=createButton('garden-can','提起浇花水壶',wateringCan,1048,567);
    this.can.addEventListener('click',()=>this.pick());
    this.tool=document.createElement('i');
    this.tool.className='garden-carried';this.tool.hidden=true;
    this.tool.setAttribute('aria-hidden','true');this.tool.innerHTML=wateringCan;
    effects.append(this.tool);
    this.screen=document.createElement('div');
    this.screen.className='courtyard-screen';this.screen.hidden=true;
    this.screen.innerHTML=projectionArt;
    this.beam=document.createElement('i');
    this.beam.className='courtyard-beam';this.beam.hidden=true;
    effects.append(this.beam,this.screen);
    this.projector=createButton('courtyard-lantern','点亮灯台，观看营造三折',lanternDrawing,1119,833);
    this.projector.addEventListener('click',()=>this.startFilm());
    this.subtitle=document.createElement('span');
    this.subtitle.className='courtyard-subtitle';this.subtitle.hidden=true;
    this.subtitle.setAttribute('role','status');pointPosition(this.subtitle,1295,882);
    objects.append(this.subtitle);
    this.renderPots();
  }
  bindPour(el,index){
    el.addEventListener('pointerdown',event=>{
      if(event.button!==0)return;
      el.setPointerCapture(event.pointerId);
      this.pour={el,index,elapsed:0,fired:false};
    });
    const release=()=>{
      if(this.pour?.el!==el)return;
      this.ignoreClick=this.pour.fired?index:-1;
      this.pour=null;
    };
    el.addEventListener('pointerup',release);
    el.addEventListener('pointercancel',release);
    el.addEventListener('lostpointercapture',release);
  }
  pick(){
    if(this.waterTool)return;
    this.waterTool=true;this.tool.hidden=false;this.can.classList.add('garden-in-hand');
    const {x,y}=this.tour.position;
    pointPosition(this.tool,x+26,y-13);
    this.tour.propSound?.(392,.1,.25);
    this.tour.propMessage?.('点花盆浇水，也可以按住连续浇水');
  }
  drop(){
    this.waterTool=false;this.tool.hidden=true;this.can.classList.remove('garden-in-hand');
    this.pour=null;
  }
  water(index,held=false){
    if(!held&&this.ignoreClick===index){this.ignoreClick=-1;return;}
    this.pick();
    const now=Date.now(), p=courtyardState.plants[index];
    if(p.level===3&&now-p.changed<gardenLifetime){
      if(!held)this.tour.propMessage?.('这盆已经开花了');
      this.checkGarden();
      return;
    }
    this.addWater(index,now);
    this.renderPots();
    this.splash(index,true);
    this.tour.propShare?.({kind:'water',plant:index,scene:'chang'});
    this.checkGarden();
  }
  addWater(index,now){
    const p=courtyardState.plants[index];
    p.level=Math.min(3,(now-p.changed<gardenLifetime?p.level:0)+1);
    p.changed=now;
  }
  renderPots(){
    const now=Date.now();
    this.pots.forEach((pot,i)=>{
      const p=courtyardState.plants[i], level=now-p.changed<gardenLifetime?p.level:0;
      if(pot.dataset.level===String(level))return;
      pot.dataset.level=level;
      pot.setAttribute('aria-label','第 '+(i+1)+' 盆，'+['花苗','抽叶','花苞','已开花'][level]);
    });
  }
  splash(index,local){
    const {x,y}=gardenPots[index];
    this.tour.propCue?.('pour',x,y);
    if(lowMotion())return;
    for(let i=0;i<6;i++){
      const drop=document.createElement('i');
      drop.className='garden-drop';
      pointPosition(drop,x-28+i*4,y-37-i*2);
      effects.append(drop);
      drop.animate([{translate:'0 -12px',opacity:.85},{translate:(6+i*3)+'px 30px',opacity:0}],
        {duration:320+i*20,delay:i*18,easing:'ease-in'}).finished.then(()=>drop.remove());
    }
    this.tour.pulse(x+2,y+6);
    if(local)this.tool.animate([{rotate:'0deg'},{rotate:'-26deg',offset:.48},{rotate:'0deg'}],{duration:360});
  }
  checkGarden(){
    if(!this.waterTool)return;
    if(this.pots.every(el=>el.dataset.level==='3')&&!this.gardenFinished){
      this.gardenFinished=true;
      if(this.pour?.fired)this.ignoreClick=this.pour.index;
      this.tour.propFinish?.('toy:garden','满圃春色','三盆都开花了');
      this.drop();
    }
  }
  remoteWater(index,confirmed){
    if(!this.pots[index])return;
    if(!confirmed){this.addWater(index,Date.now());this.renderPots();}
    this.splash(index,false);
    this.checkGarden();
  }
  startFilm(){
    if(Date.now()-courtyardState.filmAt<screeningLength)return;
    courtyardState.filmAt=Date.now();
    this.tour.propShare?.({kind:'film',scene:'chang'});
    this.tour.propSound?.(294,.11,.35);
    this.tour.propMessage?.('灯台亮了 · 营造三折');
  }
  remoteFilm(){
    if(Date.now()-courtyardState.filmAt>=screeningLength) courtyardState.filmAt=Date.now();
  }
  tick(dt){
    this.control+=dt;
    if(this.pour){
      this.pour.elapsed+=dt;
      if(this.pour.elapsed>.39){
        this.pour.elapsed=0;this.pour.fired=true;
        this.water(this.pour.index,true);
      }
    }
    if(this.waterTool){
      const {x,y}=this.tour.position;
      pointPosition(this.tool,x+26,y-13);
    }
    if(this.control>.33){this.control=0;this.renderPots();this.checkGarden();}
    this.drawFilm(dt);
  }
  drawFilm(dt){
    const now=Date.now(), elapsed=now-courtyardState.filmAt;
    const running=elapsed>=0&&elapsed<screeningLength;
    const audience=near(this.tour.position,projectionCenter,298);
    if(running){
      // A server acknowledgement can move the epoch by a few network frames.
      if(Math.abs(courtyardState.filmAt-this.movie)>1500){
        this.movie=courtyardState.filmAt;this.viewTime=0;
      }
      if(audience)this.viewTime+=dt;
    }else if(this.movie&&this.viewTime>=7){
      this.tour.propFinish?.('film:seen','营造三折');
      this.viewTime=0;
    }
    const frame=running?Math.min(2,Math.floor(elapsed/5300)):-1;
    if(frame!==this.frame){
      this.frame=frame;
      const switchedOn=this.screen.hidden&&frame>=0;
      this.screen.hidden=frame<0;
      this.beam.hidden=frame<0;
      this.screen.dataset.frame=frame;
      if(switchedOn&&!lowMotion()){
        this.screen.animate([{opacity:.2,filter:'brightness(1.23)'},{opacity:1,filter:'brightness(1)'}],
          {duration:480,easing:'ease-out'});
      }
      this.projector.classList.toggle('lit',running);
      if(frame>=0)this.subtitle.textContent=showChapters[frame];
      if(running&&audience)this.tour.propSound?.([262,329,392][frame],.05,.54);
    }
    this.subtitle.hidden=!running||!audience;
  }
}

function applyCourtyardSnapshot(snapshot,pending){
  if(!snapshot||!Array.isArray(snapshot.records)||!Number.isFinite(snapshot.now))return;
  const current=Date.now();
  const plants=[0,0,0].map(()=>({level:0,changed:0}));
  let filmAt=0;
  snapshot.records.forEach(({kind,slot,level,changed})=>{
    const timestamp=current-Math.max(0,snapshot.now-changed);
    if(kind==='plant'&&plants[slot])plants[slot]={level,changed:timestamp};
    if(kind==='film')filmAt=timestamp;
  });
  pending.forEach(({event,queued})=>{
    if(event.kind==='water'&&plants[event.plant]){
      const p=plants[event.plant];
      p.level=Math.min(3,p.level+1);p.changed=queued;
    }
    if(event.kind==='film'&&current-filmAt>=screeningLength)filmAt=queued;
  });
  courtyardState.plants=plants;
  courtyardState.filmAt=filmAt;
}
