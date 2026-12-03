// GitHub Pages rooms use browser-to-browser data channels.
class PageRoom {
  constructor(room,local,show,receive,applyState,options={}){
    this.room=room;this.local=local;this.show=show;this.receive=receive;this.applyState=applyState;
    this.connections=new Map();this.players=new Map();this.seen=new Map();this.records=new Map();
    this.events=[];this.stopped=false;this.generation=0;this.retry=null;
    let hash=2166136261;
    for(const c of location.host+'/'+room)hash=Math.imul(hash^c.charCodeAt(0),16777619);
    this.roomId='lingjianyou-'+(hash>>>0).toString(36);
    this.connect();
    this.timer=setInterval(()=>this.pulse(),Math.max(33,options.interval||250));
    window.addEventListener('pagehide',()=>this.close(),{once:true});
  }
  connect(){
    if(this.stopped||typeof Peer==='undefined')return;
    const generation=++this.generation;
    this.host=false;this.server=null;
    this.lastPacket=0;
    this.peer?.destroy();this.connections.clear();this.players.clear();
    const peer=new Peer(this.roomId,{debug:0});
    this.peer=peer;
    peer.on('open',()=>{if(generation!==this.generation)return;this.host=true;this.pulse();});
    peer.on('connection',connection=>this.attach(connection,generation));
    peer.on('error',error=>{
      if(generation!==this.generation||this.stopped)return;
      this.lastError=error.type;
      if(error.type==='unavailable-id'){this.join(generation);return;}
      this.reconnect();
    });
    peer.on('disconnected',()=>{if(generation===this.generation)this.reconnect();});
  }
  join(){
    const generation=++this.generation;
    this.peer.destroy();
    const peer=new Peer({debug:0});this.peer=peer;
    peer.on('open',()=>{
      if(generation!==this.generation)return;
      const connection=peer.connect(this.roomId,{reliable:true,serialization:'json'});
      this.server=connection;this.attach(connection,generation);
    });
    peer.on('error',error=>{if(generation===this.generation){this.lastError=error.type;this.reconnect();}});
    peer.on('disconnected',()=>{if(generation===this.generation)this.reconnect();});
  }
  attach(connection,generation){
    if(this.connections.size>=40){connection.close();return;}
    this.connections.set(connection.peer,connection);
    connection.on('open',()=>{if(generation===this.generation){this.lastPacket=Date.now();this.pulse();}});
    connection.on('data',packet=>{
      if(generation!==this.generation||!packet||packet.room!==this.room)return;
      if(this.host){
        if(!this.validPlayer(packet.player))return;
        this.players.set(packet.player.id,{player:packet.player,at:Date.now()});
        this.accept(packet.events,packet.player.id);
      }else if(connection===this.server&&Array.isArray(packet.players)){
        this.lastPacket=Date.now();
        const players=packet.players.filter(p=>this.validPlayer(p)).slice(0,40);
        this.show(players,true);
        this.accept(packet.events);
        if(Array.isArray(packet.records)){
          const records=packet.records.slice(0,4);
          this.records=new Map(records.filter(r=>r&&['plant','film'].includes(r.kind)).map(r=>[r.kind==='plant'?'plant:'+r.slot:'film',r]));
          this.applyState({now:Date.now(),records});
        }
      }
    });
    connection.on('close',()=>{
      this.connections.delete(connection.peer);
      if(connection===this.server&&generation===this.generation)this.reconnect();
    });
    connection.on('error',()=>connection.close());
  }
  validPlayer(p){
    return p&&/^[a-f0-9]{18}$/.test(p.id)&&['sacred','chang','ding'].includes(p.scene)&&
      Number.isFinite(p.x)&&Number.isFinite(p.y)&&typeof p.fx==='string'&&p.fx.length<35;
  }
  accept(events,sender){
    if(!Array.isArray(events))return;
    for(const event of events.slice(0,16)){
      if(!event||!Number.isSafeInteger(event.n)||typeof event.kind!=='string')continue;
      const id=sender||event.sender;
      if(typeof id!=='string')continue;
      const key=id+':'+event.n;
      if(this.seen.has(key))continue;
      this.seen.set(key,Date.now());
      const next={...event,sender:id};
      this.receive(next);
      if(!this.host)continue;
      this.events.push({event:next,at:Date.now()});
      if(event.kind==='water'&&Number.isInteger(event.plant)&&event.plant>=0&&event.plant<3){
        const key='plant:'+event.plant,old=this.records.get(key),now=Date.now();
        this.records.set(key,{kind:'plant',slot:event.plant,level:Math.min(3,old&&now-old.changed<120000?old.level+1:1),changed:now});
      }
      if(event.kind==='film'){
        const old=this.records.get('film'),now=Date.now();
        if(!old||now-old.changed>=17000)this.records.set('film',{kind:'film',slot:0,level:1,changed:now});
      }
    }
  }
  send(events=[]){
    if(this.stopped)return;
    if(this.host){
      this.accept(events,this.local().id);this.pulse();return;
    }
    if(this.server?.open)this.server.send({room:this.room,player:this.local(),events});
  }
  pulse(){
    if(this.stopped)return;
    if(!this.host){
      if(this.lastPacket&&Date.now()-this.lastPacket>5000)this.reconnect();
      this.send();return;
    }
    const now=Date.now(),me=this.local();
    this.players.set(me.id,{player:me,at:now});
    for(const [id,p] of this.players)if(now-p.at>4500)this.players.delete(id);
    for(const [id,time] of this.seen)if(now-time>15000)this.seen.delete(id);
    this.events=this.events.filter(e=>now-e.at<1600);
    const players=[...this.players.values()].map(p=>p.player);
    this.show(players,true);
    const packet={room:this.room,players,events:this.events.map(e=>e.event),records:[...this.records.values()]};
    this.applyState({now,records:packet.records});
    for(const connection of this.connections.values())if(connection.open)connection.send(packet);
  }
  reconnect(){
    if(this.stopped||this.retry)return;
    this.show([this.local()],false);
    this.retry=setTimeout(()=>{this.retry=null;this.connect();},1500+Math.random()*1500);
  }
  close(){
    this.stopped=true;this.generation++;clearTimeout(this.retry);clearInterval(this.timer);this.peer?.destroy();
  }
}
