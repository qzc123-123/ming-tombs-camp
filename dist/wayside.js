// Coordinates follow the illustrated grass, path, and seats.
const waysideSpots={
  tea:{scene:'sacred',x:703,y:197},
  stage:{scene:'chang',x:1210,y:919},
  sun:{scene:'sacred',x:724,y:785}
};
const trailCourse=[
  {x:768,y:224,name:'茶棚路口'},
  {x:668,y:350,name:'石象之间'},
  {x:671,y:518,name:'石马之间'},
  {x:631,y:687,name:'石狮南侧'},
  {x:766,y:743,name:'花树旁'},
  {x:904,y:606,name:'东侧草径'},
  {x:881,y:441,name:'碑亭台阶外'},
  {x:768,y:224,name:'茶棚路口'}
];
const trailClock=ms=>{
  const tenths=Math.floor(ms/100);
  return String(Math.floor(tenths/600)).padStart(2,'0')+':'+
    String(Math.floor(tenths/10)%60).padStart(2,'0')+'.'+tenths%10;
};
const courseDistance=(a,b,gate)=>{
  const dx=b.x-a.x,dy=b.y-a.y,squared=dx*dx+dy*dy;
  if(!squared)return Math.hypot(a.x-gate.x,a.y-gate.y);
  const t=clamp(((gate.x-a.x)*dx+(gate.y-a.y)*dy)/squared,0,1);
  return Math.hypot(a.x+dx*t-gate.x,a.y+dy*t-gate.y);
};

class SacredTrail {
  constructor(tour){
    this.tour=tour;this.card=byId('trailCard');
    this.clock=this.card.querySelector('.trail-clock');
    this.best=this.card.querySelector('.trail-best');
    this.status=this.card.querySelector('.trail-hint');
    this.progress=this.card.querySelector('progress');
    this.action=this.card.querySelector('[data-cmd]');
    this.markers=[];
    this.state='idle';
  }
  begin(){
    this.clear();
    this.state='ready';this.index=0;this.elapsed=0;this.displayed='';
    this.startClear=!near(this.tour.position,trailCourse[0],36);
    this.progress.max=trailCourse.length-1;this.progress.value=0;
    this.action.textContent='退出';
    this.card.hidden=false;
    this.clock.textContent=trailClock(0);
    this.updateBest();
    this.status.textContent='经过茶棚路口的旗门开始计时。';
    this.mountFlags();
    this.syncFlags();
  }
  mountFlags(){
    const lane=document.createElementNS('http://www.w3.org/2000/svg','svg');
    lane.setAttribute('viewBox','0 0 1536 1024');
    lane.classList.add('trail-lane');
    const path='M768 224Q659 305 668 350Q631 423 671 518Q688 597 631 687Q651 752 766 743Q863 696 904 606Q929 511 881 441Q870 322 768 224Z';
    lane.innerHTML='<path class="trail-lane-edge" d="'+path+'"/><path class="trail-lane-steps" d="'+path+'"/>';
    effects.append(lane);this.lane=lane;
    this.markers=trailCourse.slice(0,-1).map(gate=>{
      const marker=document.createElement('i');
      marker.className='trail-flag';
      marker.innerHTML='<span class="trail-foot"></span><span class="trail-post"></span><span class="trail-cloth"></span>';
      pointPosition(marker,gate.x,gate.y);effects.append(marker);
      return marker;
    });
  }
  syncFlags(){
    const nextIndex=this.index%(trailCourse.length-1);
    this.markers.forEach((marker,index)=>{
      marker.dataset.state=index===nextIndex?'next':index<this.index?'past':'ahead';
      marker.dataset.finish=String(this.index===trailCourse.length-1&&index===0);
    });
  }
  updateBest(){
    const best=this.tour.trailBest?.();
    this.best.textContent=best?'最好 '+trailClock(best):'';
  }
  updateClock(){
    const label=trailClock(this.elapsed);
    if(label===this.displayed)return;
    this.displayed=label;this.clock.textContent=label;
  }
  step(dt,from,to){
    if(this.state==='running'){this.elapsed+=dt*1000;this.updateClock();}
    if(this.state==='ready'&&!this.startClear){
      this.startClear=!near(to,trailCourse[0],36);
      return;
    }
    if((this.state!=='ready'&&this.state!=='running')||(from.x===to.x&&from.y===to.y)||
      courseDistance(from,to,trailCourse[this.index])>36)return;
    const hit=trailCourse[this.index];
    this.tour.pulse(hit.x,hit.y);
    this.tour.propSound?.(346+this.index*46,.075,.32);
    this.index++;
    if(this.index===trailCourse.length){this.finish();return;}
    this.state='running';
    this.progress.value=this.index-1;
    this.status.textContent='下一旗门 · '+trailCourse[this.index].name;
    this.syncFlags();
  }
  finish(){
    this.state='finished';
    this.progress.value=this.progress.max;
    const elapsed=Math.max(1,Math.round(this.elapsed));
    const best=this.tour.trailFinish?.(elapsed);
    this.updateBest();this.updateClock();
    this.status.textContent=best?'跑完一圈，刷新了个人最好。':'跑完一圈。可以从茶棚路口再出发。';
    this.action.textContent='再走一圈';
    this.dropFlags();
  }
  dropFlags(){
    this.lane?.remove();this.lane=null;
    this.markers.forEach(marker=>marker.remove());this.markers=[];
  }
  clear(){
    this.state='idle';this.card.hidden=true;
    this.dropFlags();
  }
}

class Wayside {
  constructor(tour){
    this.tour=tour;
    this.trail=new SacredTrail(tour);
    this.rest=null;this.warmUntil=0;this.warmLevel=0;
  }
  mount(){
    this.stand();
    this.trail.clear();
    this.glow=null;
    if(this.tour.scene!=='sacred')return;
    const glow=document.createElement('i');
    glow.className='wayside-sunlit';glow.setAttribute('aria-hidden','true');
    pointPosition(glow,waysideSpots.sun.x,waysideSpots.sun.y);
    effects.append(glow);this.glow=glow;
  }
  sit(id){
    const spot=waysideSpots[id];
    if(!spot||spot.scene!==this.tour.scene)return;
    if(this.rest?.id===id){this.stand();return;}
    this.stand();
    this.tour.props?.cancel();
    this.tour.pointer=null;this.tour.keys.clear();
    const to={x:spot.x,y:spot.y-1};
    this.tour.target={...to};
    this.rest={id,from:{...this.tour.position},to,time:0,seen:false};
    this.glow?.classList.toggle('warming',id==='sun');
    this.setPose(this.tour.local,id,this.warmLevel);
    this.tour.propMessage?.(id==='sun'?'晒一会儿，游标会慢慢暖起来。':'按 E 或移开游标起身');
    this.tour.propCue?.('tap',spot.x,spot.y);
  }
  sitAt(spot){
    this.stand();this.tour.pointer=null;this.tour.props?.cancel();
    this.rest={id:'wild',from:{...this.tour.position},to:spot,time:0,seen:true};
    this.setPose(this.tour.local,'wild',this.warmLevel);
  }
  stand(){
    if(!this.rest)return false;
    if(this.rest.id==='sun'&&this.rest.seen)this.warmUntil=performance.now()+24000;
    this.rest=null;
    this.tour.target={...this.tour.position};
    this.glow?.classList.remove('warming');
    this.glow?.style.removeProperty('--sun-progress');
    this.setPose(this.tour.local,'',this.warmLevel);
    return true;
  }
  holds(point){return this.rest&&near(point,this.rest.to,57);}
  stepRest(dt){
    const rest=this.rest;
    rest.time+=dt;
    const progress=clamp(rest.time/.28,0,1);
    const ease=1-Math.pow(1-progress,3);
    this.tour.position.x=lerp(rest.from.x,rest.to.x,ease);
    this.tour.position.y=lerp(rest.from.y,rest.to.y,ease);
    if(rest.id==='sun'){
      this.glow?.style.setProperty('--sun-progress',Math.min(rest.time/4.2,1));
      if(rest.time<4.2||rest.seen)return;
      rest.seen=true;this.warmUntil=performance.now()+24000;
      this.tour.propFinish?.('sun:warmed','春晖入袖','起身后，暖色还会留一会儿');
    }else if(rest.time>=.38&&!rest.seen){
      rest.seen=true;
      this.tour.seatVisit?.(rest.id);
    }
  }
  stepWarm(now){
    const charging=this.rest?.id==='sun'?Math.min(this.rest.time/4.2,1):0;
    const fading=Math.min(1,Math.max(0,this.warmUntil-now)/12000);
    const level=Math.round(Math.max(charging,fading)*100);
    if(level===this.warmLevel)return;
    this.warmLevel=level;
    this.setPose(this.tour.local,this.rest?.id,level);
  }
  setPose(el,id,level){
    el.classList.toggle('wayside-seated',id==='tea'||id==='stage'||id==='wild');
    el.classList.toggle('wayside-basking',id==='sun');
    if(level>0){
      const t=clamp(level/100,0,1);
      el.style.setProperty('--tip','rgb(255 '+Math.round(251-51*t)+' '+Math.round(236-111*t)+')');
    }else el.style.removeProperty('--tip');
  }
}
