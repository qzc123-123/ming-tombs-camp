// Original procedural sound. Physical effects are spatialized in game units.
const soundPalette={
  soft:{ratios:[1,2.012,3.95],levels:[1,.16,.04],tails:[1,.65,.39]},
  bell:{ratios:[1,1.48,2.17,2.93,4.12],levels:[.7,.26,.19,.12,.055],tails:[1,.88,.71,.42,.28]},
  wood:{ratios:[1,2.73,4.15],levels:[.66,.26,.09],tails:[1,.47,.32]},
  flute:{ratios:[1,2,3],levels:[.81,.23,.055],tails:[1,.84,.74]}
};
const sceneMotifs={
  sacred:[294,392,440,523.25],
  chang:[329.63,392,440,587.33]
};
const noiseHits={
  ripple:[1120,490,.14,.10],splash:[2460,490,.46,.23],
  paddle:[1340,304,.22,.14],cast:[1800,790,.17,.083],
  bite:[740,419,.12,.09],pour:[1800,720,.27,.12]
};
const audioLimit=(n,min,max)=>Math.min(max,Math.max(min,n));

class GameSoundscape{
  constructor({riverBank}={}){
    this.riverBank=riverBank||((y)=>typeof banksAt==='function'?banksAt(y).center:900);
    this.enabled=false;
    this.listener={x:650,y:790};
    this.room='';
    this.scene='sacred';
    this.nextMix=0;
    this.nextMotif=Infinity;
    this.layers={};
    document.addEventListener('visibilitychange',()=>this.applyMute());
  }
  init(){
    if(this.context)return;
    const Context=window.AudioContext||window.webkitAudioContext;
    if(!Context)return;
    this.context=new Context({latencyHint:'interactive'});
    const ctx=this.context;
    this.master=ctx.createGain();this.master.gain.value=0;
    const limiter=ctx.createDynamicsCompressor();
    limiter.threshold.value=-18;limiter.knee.value=14;limiter.ratio.value=2.6;
    this.master.connect(limiter).connect(ctx.destination);
    this.dry=ctx.createGain();this.dry.connect(this.master);
    this.echo=ctx.createConvolver();this.echo.buffer=this.roomImpulse();
    this.echoGain=ctx.createGain();this.echoGain.gain.value=0;
    this.echo.connect(this.echoGain).connect(this.dry);
    this.noise=this.noiseBuffer();
    this.layers.water=this.bed(1320,.67);
    this.layers.wind=this.bed(530,.54);
    this.layers.room=this.bed(170,.62);
  }
  noiseBuffer(){
    const ctx=this.context, length=Math.round(ctx.sampleRate*5.35);
    const buffer=ctx.createBuffer(1,length,ctx.sampleRate), points=buffer.getChannelData(0);
    let seed=20261203, pink=0;
    for(let i=0;i<length;i++){
      seed=(Math.imul(seed,1664525)+1013904223)>>>0;
      const white=seed/2147483648-1;
      pink=pink*.89+white*.11;
      points[i]=white*.44+pink*.63;
    }
    // Short matching crossfade at the loop seam.
    const edge=Math.round(ctx.sampleRate*.09);
    for(let i=0;i<edge;i++){
      const t=i/edge;
      points[length-edge+i]=points[length-edge+i]*(1-t)+points[i]*t;
    }
    return buffer;
  }
  roomImpulse(){
    const ctx=this.context, length=Math.round(ctx.sampleRate*.72);
    const impulse=ctx.createBuffer(2,length,ctx.sampleRate);
    let seed=10640517;
    for(let ch=0;ch<2;ch++){
      const data=impulse.getChannelData(ch);
      for(let i=0;i<length;i++){
        seed=(Math.imul(seed,1103515245)+12345)>>>0;
        const t=i/length;
        data[i]=(seed/2147483648-1)*Math.pow(1-t,2.9)*.09;
      }
      data[Math.round(ctx.sampleRate*(ch ? .081 : .057))]=.16;
      data[Math.round(ctx.sampleRate*(ch ? .124 : .142))]=.08;
    }
    return impulse;
  }
  bed(frequency,quality){
    const ctx=this.context, source=ctx.createBufferSource(), filter=ctx.createBiquadFilter();
    source.buffer=this.noise;source.loop=true;
    source.loopStart=.09;
    filter.type='bandpass';filter.frequency.value=frequency;filter.Q.value=quality;
    const gain=ctx.createGain();gain.gain.value=0;
    const pan=ctx.createStereoPanner?ctx.createStereoPanner():ctx.createGain();
    source.connect(filter).connect(gain).connect(pan).connect(this.dry);
    source.start();
    return {filter,gain,pan};
  }
  enable(value){
    this.enabled=value;
    if(value&&!this.context){
      try{this.init();}catch(error){console.warn('Audio output unavailable',error);}
    }
    this.applyMute();
  }
  applyMute(){
    const ctx=this.context;
    if(!ctx||!this.master)return;
    const audible=this.enabled&&!document.hidden;
    clearTimeout(this.sleepTimer);
    this.master.gain.setTargetAtTime(audible ? .69 : 0,ctx.currentTime,.025);
    if(audible){
      if(ctx.state==='suspended')ctx.resume().catch(()=>{});
      this.nextMix=0;
      if(!Number.isFinite(this.nextMotif))this.nextMotif=ctx.currentTime+7.1;
    }else{
      this.sleepTimer=setTimeout(()=>{
        if((!this.enabled||document.hidden)&&ctx.state==='running')ctx.suspend().catch(()=>{});
      },155);
    }
  }
  spatial(x,y){
    const dx=x-this.listener.x, dy=y-this.listener.y;
    const distance=Math.hypot(dx,dy);
    return {
      pan:audioLimit(dx/480,-.88,.88),
      volume:1/(1+Math.pow(distance/235,1.65))
    };
  }
  mix(time,state){
    if(!this.context||!this.enabled||document.hidden||time<this.nextMix)return;
    this.nextMix=time+120;
    if(!this.layers.water)return;
    this.listener=state.position;
    this.scene=state.scene;this.room=state.room;
    const ctx=this.context, now=ctx.currentTime;
    const indoor=!!state.room;
    const stone=state.scene==='ding'||state.room==='walk:library';
    const boatRoom=state.room==='walk:boat';
    const shelter=state.panel ? .34 : indoor ? .69 : 1;
    let channel;
    if(state.scene==='sacred'){
      const y=audioLimit(this.listener.y,330,860);
      channel={x:this.riverBank(y),y};
    }else if(state.scene==='chang'){
      channel={x:audioLimit(this.listener.x,155,1184),y:637};
    }
    const shore=channel?this.spatial(channel.x,channel.y):{pan:0,volume:0};
    const w=boatRoom ? .115 : indoor ? 0 : shore.volume*.19*(state.boat?1.13:1);
    this.updateLayer(this.layers.water,w*shelter,state.bridge?555:state.boat?1570:1290,boatRoom?0:shore.pan);
    const trees=this.spatial(state.scene==='chang'?480:397,state.scene==='chang'?483:395);
    this.updateLayer(this.layers.wind,stone||indoor?0:(.018+.037*trees.volume)*shelter,590,trees.pan*.57);
    const enclosure=stone ? .038 : indoor&&!boatRoom ? .022 : 0;
    this.updateLayer(this.layers.room,enclosure*shelter,stone?133:210,0);
    this.echoGain.gain.setTargetAtTime(stone ? .23 : indoor ? .12 : .035,now,.23);
    if(now>=this.nextMotif){
      this.nextMotif=now+18.6;
      if(!indoor&&!state.panel&&!state.boat&&!stone)this.playMotif(state.scene);
    }
  }
  updateLayer(layer,gain,frequency,pan){
    const now=this.context.currentTime;
    layer.gain.gain.setTargetAtTime(gain,now,.23);
    layer.filter.frequency.setTargetAtTime(frequency,now,.26);
    layer.pan.pan?.setTargetAtTime(pan,now,.21);
  }
  outputAt(x,y){
    const ctx=this.context, direct=ctx.createGain(), panner=ctx.createStereoPanner?ctx.createStereoPanner():ctx.createGain();
    const spatial=Number.isFinite(x)&&Number.isFinite(y)?this.spatial(x,y):{pan:0,volume:1};
    if(panner.pan)panner.pan.value=spatial.pan;
    direct.gain.value=spatial.volume;
    direct.connect(panner);panner.connect(this.dry);panner.connect(this.echo);
    return {direct,finish(){direct.disconnect();panner.disconnect();}};
  }
  canPlay(){
    return this.enabled&&!document.hidden&&this.context?.state==='running';
  }
  note(frequency,level=.13,duration=.45,{x,y,voice='soft',delay=0}={}){
    if(!this.canPlay()||!Number.isFinite(frequency))return;
    const ctx=this.context, start=ctx.currentTime+Math.max(0,delay);
    const out=this.outputAt(x,y), palette=soundPalette[voice]||soundPalette.soft;
    const attack=voice==='flute' ? .065 : voice==='bell' ? .007 : .013;
    let active=palette.ratios.length;
    const length=audioLimit(duration,.08,2.8), volume=audioLimit(level,.001,.42);
    palette.ratios.forEach((ratio,i)=>{
      const osc=ctx.createOscillator(), amp=ctx.createGain();
      osc.frequency.value=frequency*ratio;
      if(voice==='flute')osc.detune.value=i%2?2.7:-1.2;
      amp.gain.setValueAtTime(.0001,start);
      amp.gain.exponentialRampToValueAtTime(Math.max(.0002,volume*palette.levels[i]),start+attack);
      amp.gain.exponentialRampToValueAtTime(.0001,start+length*palette.tails[i]+attack);
      osc.connect(amp).connect(out.direct);
      osc.onended=()=>{osc.disconnect();amp.disconnect();if(--active===0)out.finish();};
      osc.start(start);osc.stop(start+length*palette.tails[i]+attack+.02);
    });
  }
  playMotif(scene){
    const notes=sceneMotifs[scene]||sceneMotifs.sacred;
    const anchor=scene==='chang'?{x:1110,y:677}:{x:600,y:278};
    [0,1,3,2,1].forEach((index,i)=>this.note(notes[index],.032,i===3?1.42:.94,{
      ...anchor,voice:'flute',delay:[0,.48,1.06,1.84,2.85][i]
    }));
  }
  noiseHit(type,x,y,strength){
    const p=noiseHits[type];
    if(!p||!this.canPlay())return;
    const ctx=this.context, start=ctx.currentTime, source=ctx.createBufferSource();
    const filter=ctx.createBiquadFilter(), level=ctx.createGain(), out=this.outputAt(x,y);
    const [high,low,time,peak]=p;
    source.buffer=this.noise;
    filter.type='bandpass';filter.Q.value=.57;
    filter.frequency.setValueAtTime(high,start);
    filter.frequency.exponentialRampToValueAtTime(low,start+time);
    level.gain.setValueAtTime(.0001,start);
    level.gain.exponentialRampToValueAtTime(peak*audioLimit(strength,.08,1.6),start+.017);
    level.gain.exponentialRampToValueAtTime(.0001,start+time);
    source.connect(filter).connect(level).connect(out.direct);
    source.onended=()=>{source.disconnect();filter.disconnect();level.disconnect();out.finish();};
    source.start(start,.5+Math.random()*3);source.stop(start+time+.021);
  }
  cue(type,x,y,value=1){
    if(type==='chime'){this.note(value,.25,1.42,{x,y,voice:'bell'});return;}
    if(type==='windBell'){this.note(659,.13*value,.82,{x,y,voice:'bell'});return;}
    if(type==='gong'){this.note(value,.29,2.3,{x,y,voice:'bell'});return;}
    if(type==='tap'){this.note(165,.14,.28,{x,y,voice:'wood'});return;}
    this.noiseHit(type,x,y,value);
  }
}
