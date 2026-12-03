const notePositions=[[247,512],[277,510],[305,508],[333,506],[359,504]];
const noteNames=['宫','商','角','徵','羽'];
const noteHz=[262,294,330,392,440];
const melody=[0,2,1,4];
const brazierPosition={x:655,y:240};

const kettleDrawing='<img src="art/rebuild/kettle.webp" width="48" height="50" alt="">';
const fireDrawing='<img src="art/rebuild/brazier.webp" width="68" height="72" alt=""><i class="native-embers"></i>';
const chimeDrawing=index=>'<img src="art/rebuild/bell'+index+'.webp" width="29" height="60" alt="">';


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
    const artwork='<svg viewBox="0 0 257 398" width="78" height="121" aria-hidden="true"><defs><clipPath id="windFrame"><path d="M0 0H257V73H146V310H257V398H0Z"/></clipPath><clipPath id="windTongue"><path d="M146 72H257V310H146Z"/></clipPath></defs><image href="art/rebuild/windbell.webp" width="257" height="398" clip-path="url(#windFrame)"/><g class="wind-pendant"><image href="art/rebuild/windbell.webp" width="257" height="398" clip-path="url(#windTongue)"/></g></svg>';
    this.windBell=this.button('wind-bell','拨一拨风铎',artwork,1230,813);
    this.windPendant=this.windBell.querySelector('.wind-pendant');
    this.windBell.addEventListener('click',()=>{
      this.velocity+=3.8;this.tour.propCue?.('windBell',1230,813);
    });
  }
  tickWind(dt){
    if(!this.windBell)return;
    this.windTime+=dt;
    const distance=Math.hypot(this.tour.position.x-1230,this.tour.position.y-813);
    const approach=distance<48;
    if(approach&&!this.wasNear)this.velocity+=(this.tour.position.x<1230?1:-1)*2.2;
    this.wasNear=approach;
    const previous=this.angle;
    this.velocity+=(-this.angle*13-this.velocity*1.45+Math.sin(this.windTime*2.6)*.14)*dt;
    this.angle+=this.velocity*dt;
    if(Math.sign(previous)!==Math.sign(this.angle)&&Math.abs(this.velocity)>.6&&this.windTime-this.lastChime>.35){
      this.lastChime=this.windTime;
      if(distance<190)this.tour.propCue?.('windBell',1230,813,.36);
    }
    this.windPendant.setAttribute('transform','rotate('+this.angle*35+' 186 73)');
  }
  cancel(){
    this.courtyard?.drop();
    if(this.carry&&!this.carry.hidden){this.carry.hidden=true;this.heat=0;}
  }
  mountChimes(){
    const frame=document.createElement('i');frame.className='scene-chime-frame';
    frame.innerHTML='<svg viewBox="0 0 423 289" aria-hidden="true"><defs><clipPath id="chimeFrame"><rect width="423" height="58"/><rect x="0" y="50" width="78" height="239"/><rect x="345" y="50" width="78" height="239"/></clipPath></defs><image href="art/rebuild/chimes.webp" width="423" height="289" clip-path="url(#chimeFrame)"/></svg>';
    pointPosition(frame,300,584);objects.append(frame);
    this.bells=notePositions.map(([x,y],index)=>{
      const backing=document.createElement('i');
      backing.className='chime-backing';
      pointPosition(backing,x,y+12);
      objects.append(backing);
      const bell=this.button('scene-chime',noteNames[index]+'钟',chimeDrawing(index),x,y);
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
