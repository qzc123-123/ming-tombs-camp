const notePositions=[[240,526],[274,525],[304,521],[333,517],[365,513]];
const noteNames=['宫','商','角','徵','羽'];
const noteHz=[262,294,330,392,440];
const melody=[0,2,1,4];
const brazierPosition={x:655,y:240};

const kettleDrawing='<svg viewBox="0 0 56 46" width="48" height="40" aria-hidden="true"><path d="M11 23q-5-5-9-3l5 10 8 4m24-13q15-6 15 6 0 8-12 9" fill="none" stroke="#5a4431" stroke-width="4" stroke-linecap="round"/><path d="M15 20q5-5 10-5h7q11 0 14 12l-3 12q-14 7-29-1-5-7 1-18Z" fill="#a46747" stroke="#523c2b" stroke-width="2.4"/><path d="M15 26q15 4 28 0m-24-9q1-6 5-6h10q4 1 5 6m-12-7q0-5 4-5" fill="none" stroke="#593d2b" stroke-width="2.6" stroke-linecap="round"/><path d="M18 32q3 3 9 3" fill="none" stroke="#d89c69" stroke-width="2" stroke-linecap="round"/></svg>';
const fireDrawing='<svg viewBox="0 0 86 82" width="84" height="80" aria-hidden="true"><ellipse cx="45" cy="69" rx="33" ry="8" fill="#51452a37"/><path d="m18 49 8 26 9-3 2-12m26-12-2 26-8-2-1-13" fill="#7a5438" stroke="#513925" stroke-width="2.4" stroke-linejoin="round"/><ellipse cx="44" cy="53" rx="31" ry="14" fill="#997659" stroke="#563a29" stroke-width="3"/><path d="M17 49h53l-6 12q-22 11-40-1Z" fill="#9d553e" stroke="#5c3e2b" stroke-width="2.5"/><ellipse cx="44" cy="48" rx="27" ry="10" fill="#4d3b30" stroke="#c08b52" stroke-width="2.5"/><g class="coal-fire"><path d="M24 48q-4-8 6-24 1 8 7 9 3-13 11-24-1 12 7 22 6-4 5-10 12 13 4 26-14 11-40 1Z" fill="#dc753f" stroke="#9a5131" stroke-width="2"/><path d="M34 47q-3-7 6-15 2 5 5 5l6-12q3 9 8 16-2 11-25 6Z" fill="#f3b557"/></g></svg>';
const chimeDrawing='<svg viewBox="0 0 30 53" width="30" height="51" aria-hidden="true"><path d="M15 1v11" stroke="#594635" stroke-width="2.4" stroke-linecap="round"/><path d="M10 11h10l1 8 4 8 1 17-8 6-7-1-7-5 1-17 4-8Z" fill="#6e925d" stroke="#3e4c33" stroke-width="2.3" stroke-linejoin="round"/><path d="M6 38q9 4 18 0M10 22h10m-5 3v8" fill="none" stroke="#c5b47c" stroke-width="1.9" stroke-linecap="round"/></svg>';

class AnimatedProps {
  constructor(tour){
    this.tour=tour;
    this.heat=0;this.progress=0;
    this.scene=tour.scene;
    if(this.scene==='sacred'){this.mountTea();this.mountWindBell();}
    if(this.scene==='chang'){
      this.mountChimes();
      this.courtyard=new CourtyardPlay(tour,this.button.bind(this));
    }
  }
  button(className,label,html,x,y){
    const button=document.createElement('button');
    button.type='button';button.className='animated-prop '+className;
    button.setAttribute('aria-label',label);
    button.innerHTML=html;pointPosition(button,x,y);objects.append(button);
    return button;
  }
  mountTea(){
    const {x,y}=brazierPosition;
    this.stove=this.button('scene-stove','松风茶炉',fireDrawing,x,y);
    this.carry=document.createElement('i');
    this.carry.className='carried-kettle';
    this.carry.innerHTML=kettleDrawing+'<span class="scene-steam"><i></i><i></i><i></i></span>';
    this.carry.hidden=true;this.carry.setAttribute('aria-hidden','true');
    effects.append(this.carry);
    // Keep one click target for the physical brazier. The tea-stall sign
    // also picks up the kettle, keeping the interaction discoverable.
    this.stove.onclick=()=>this.carry.hidden?this.pickUp():this.pour();
  }
  pickUp(){
    if(!this.carry||!this.carry.hidden)return;
    const {x,y}=brazierPosition;
    this.heat=0;
    this.x=this.tour.position.x+23;
    this.y=this.tour.position.y-25;
    this.carry.hidden=false;
    pointPosition(this.carry,this.x,this.y);
    this.tour.pulse(x,y);
    this.tour.propSound?.(330);
    this.tour.propMessage?.('提壶靠近炉火，水汽变白后点火炉收火');
  }
  pour(){
    if(this.heat<.75){
      this.tour.propMessage?.('水还温着，把壶靠近火苗一会儿');return;
    }
    if(this.heat>1.12){
      this.tour.propMessage?.('水汽太急，先把壶移开让它凉一点');return;
    }
    this.carry.hidden=true;
    this.tour.pulse(brazierPosition.x,brazierPosition.y);
    this.tour.propSound?.(523);
    this.tour.propFinish?.('toy:roast','松风一盏','茶汤沏好了');
    this.heat=0;
  }
  mountWindBell(){
    this.angle=0;this.velocity=0;this.lastChime=0;this.wasNear=false;this.windTime=0;
    const artwork='<svg viewBox="0 0 83 128" width="83" height="128" aria-hidden="true"><ellipse cx="39" cy="115" rx="28" ry="7" fill="#4c533035"/><path d="M15 112V17h11v96m-16 0h22v9H10zM22 23h54l-9-8H22Z" fill="#a76840" stroke="#63472a" stroke-width="2.5" stroke-linejoin="round"/><g class="wind-pendant"><path d="M56 24v30m0 13v17" stroke="#60462d" stroke-width="2.5"/><path d="M46 61q5-17 10-17t10 17q5 6 0 8H46q-6-2 0-8Z" fill="#d6a254" stroke="#6f4a2a" stroke-width="2"/><path d="M50 78q6 5 12 0l4 19-16 7Z" fill="#c76745" stroke="#8b4e31" stroke-width="2"/></g></svg>';
    this.windBell=this.button('wind-bell','拨一拨风铎',artwork,916,817);
    this.windPendant=this.windBell.querySelector('.wind-pendant');
    this.windBell.addEventListener('click',()=>{
      this.velocity+=7.6;this.tour.propCue?.('windBell',930,811);
    });
  }
  tickWind(dt){
    if(!this.windBell)return;
    this.windTime+=dt;
    const distance=Math.hypot(this.tour.position.x-930,this.tour.position.y-811);
    const approach=distance<48;
    if(approach&&!this.wasNear)this.velocity+=(this.tour.position.x<930?1:-1)*3.8;
    this.wasNear=approach;
    const previous=this.angle;
    this.velocity+=(-this.angle*13-this.velocity*1.45+Math.sin(this.windTime*2.6)*.14)*dt;
    this.angle+=this.velocity*dt;
    if(Math.sign(previous)!==Math.sign(this.angle)&&Math.abs(this.velocity)>.6&&this.windTime-this.lastChime>.35){
      this.lastChime=this.windTime;
      if(distance<190)this.tour.propCue?.('windBell',930,811,.36);
    }
    this.windPendant.setAttribute('transform','rotate('+this.angle*43+' 56 24)');
  }
  cancel(){
    this.courtyard?.drop();
    if(this.carry&&!this.carry.hidden){this.carry.hidden=true;this.heat=0;}
  }
  mountChimes(){
    this.bells=notePositions.map(([x,y],index)=>{
      const backing=document.createElement('i');
      backing.className='chime-backing';
      pointPosition(backing,x,y+12);
      objects.append(backing);
      const bell=this.button('scene-chime',noteNames[index]+'钟',chimeDrawing,x,y);
      bell.addEventListener('pointerdown',()=>{this.lastStrike=index;this.strike(index,true);});
      bell.addEventListener('pointerenter',event=>{
        if(event.buttons===1&&this.lastStrike!==index){this.lastStrike=index;this.strike(index,true);}
      });
      bell.addEventListener('click',event=>{if(event.detail===0)this.strike(index,true);});
      return bell;
    });
  }
  strike(index,local){
    const bell=this.bells?.[index];
    if(!bell)return;
    const [x,y]=notePositions[index];
    bell.getAnimations().forEach(animation=>animation.cancel());
    if(!matchMedia('(prefers-reduced-motion: reduce)').matches){
      bell.animate([
        {rotate:'-15deg'},{rotate:'10deg'},{rotate:'-6deg'},{rotate:'3deg'},{rotate:'0deg'}
      ],{duration:680,easing:'ease-out'});
    }
    this.tour.pulse(x,y+13);
    this.tour.propCue?.('chime',x,y,noteHz[index]);
    if(!local)return;
    this.tour.propShare?.({kind:'chime',note:index});
    this.progress=index===melody[this.progress]?this.progress+1:Number(index===melody[0]);
    if(this.progress===melody.length){
      this.tour.propFinish?.('toy:music','一曲山音','钟声在长陵回荡');
      this.progress=0;
    }
  }
  tick(dt){
    this.courtyard?.tick(dt);
    if(!matchMedia('(prefers-reduced-motion: reduce)').matches)this.tickWind(dt);
    if(!this.carry||this.carry.hidden)return;
    const {x,y}=this.tour.position;
    const follow=1-Math.exp(-dt*19);
    this.x=lerp(this.x,x+23,follow);this.y=lerp(this.y,y-28,follow);
    pointPosition(this.carry,this.x,this.y);
    const gap=Math.hypot(this.x-brazierPosition.x,this.y-(brazierPosition.y-27));
    this.carry.style.zIndex=gap<84?1610:Math.round(y)+6;
    const heating=gap<84;
    const rate=heating?Math.max(0,1-gap/84)*.77:-.31;
    this.heat=clamp(this.heat+rate*dt,0,1.48);
    this.carry.dataset.heat=this.heat>1.12?'hot':this.heat>=.75?'ready':this.heat>.38?'warm':'cold';
  }
}
