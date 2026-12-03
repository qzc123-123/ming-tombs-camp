const scenes=new Set(['sacred','chang','ding']);
const emotes=new Set(['👋','👏','💚','✨','🏮','🎶']);
const places=new Set(['','screen','walk:timber','walk:drum','walk:boat','walk:library','walk:vault',
  'folk:yard','folk:kiln','folk:lodge','folk:tower','folk:pot',
  'toy:rub','toy:ball','toy:fish','toy:music','toy:roast','toy:garden','toy:search','toy:slide','toy:star','toy:theater','toy:game']);
const locationKey=value=>value===undefined||places.has(value);
const roomXY=position=>integer(position.rx,0,650)&&integer(position.ry,0,360);
const rideData=position=>position.scene==='sacred'&&position.ride==='float'&&integer(position.heading,-90,90);
const restScenes=new Map([['tea','sacred'],['sun','sacred'],['stage','chang']]);
const validRest=position=>!position.fx&&!position.ride&&restScenes.get(position.rest)===position.scene;
const gear=new Set(['','🌸','👒','🌿','🏮']);
const integer=(value,min,max)=>Number.isSafeInteger(value)&&value>=min&&value<=max;
const json=(data,status=200)=>Response.json(data,{status,headers:{'cache-control':'no-store'}});

function validEvent(event) {
  if(!event||!integer(event.n,1,1e9)||JSON.stringify(event).length>400)return false;
  if(event.kind==='emote')return emotes.has(event.text)&&scenes.has(event.scene)&&locationKey(event.fx);
  if(event.kind==='chime')return integer(event.note,0,4);
  if(event.kind==='bell')return scenes.has(event.scene);
  if(event.kind==='field')return integer(event.x,66,493)&&integer(event.y,669,961)&&
    integer(event.vx,-700,700)&&integer(event.vy,-700,700)&&integer(event.at,0,Number.MAX_SAFE_INTEGER);
  if(event.kind==='water')return integer(event.plant,0,2);
  if(event.kind==='film')return event.at===undefined||integer(event.at,0,Number.MAX_SAFE_INTEGER);
  return ['toy','folk'].includes(event.kind)&&/^[a-z]{3,12}$/.test(event.room)&&
    typeof event.action==='string'&&event.action.length<=30&&
    typeof event.nonce==='string'&&event.nonce.length<=64;
}
async function readPayload(request,maxBytes) {
  if(!request.body)return null;
  const reader=request.body.getReader(), decoder=new TextDecoder();
  let size=0, raw='';
  for(;;){
    const {done,value}=await reader.read();
    if(done)break;
    size+=value.length;
    if(size>maxBytes){await reader.cancel();return null;}
    raw+=decoder.decode(value,{stream:true});
  }
  try{return JSON.parse(raw+decoder.decode());}catch{return null;}
}
export async function roomRequest(request,db){
  if(request.method!=='POST')return json({error:'POST required'},405);
  if(request.headers.get('origin')&&request.headers.get('origin')!==new URL(request.url).origin)return json({error:'Use the game origin'},403);
  const p=await readPayload(request,6200);
  if(!p||typeof p.room!=='string'||!/^[a-z0-9-]{1,24}$/.test(p.room)||
    typeof p.id!=='string'||!/^[0-9a-f]{18}$/.test(p.id)||!scenes.has(p.scene)||
    !integer(p.x,-Number.MAX_SAFE_INTEGER,Number.MAX_SAFE_INTEGER)||!integer(p.y,-Number.MAX_SAFE_INTEGER,Number.MAX_SAFE_INTEGER)||!integer(p.since,0,Number.MAX_SAFE_INTEGER)||
    !gear.has(p.hat)||!locationKey(p.fx)||(p.ride!==undefined&&!rideData(p))||((p.rx!==undefined||p.ry!==undefined)&&!roomXY(p))||
    (p.rest!==undefined&&!validRest(p))||(p.warmth!==undefined&&!integer(p.warmth,0,100))||!Array.isArray(p.events)||p.events.length>8||!p.events.every(validEvent)){
    return json({error:'Invalid room update'},400);
  }
  if(!db)return json({error:'Room service unavailable'},503);
  const now=Date.now();
  const {id,room,scene,x,y,hat,since}=p;
  const player=JSON.stringify({id,scene,x,y,hat,fx:p.fx||'',rest:p.rest,warmth:p.warmth,
    ...(roomXY(p)?{rx:p.rx,ry:p.ry}:{}),...(rideData(p)?{ride:p.ride,heading:p.heading}:{})});
  const update=db.prepare('INSERT INTO room_player(room,id,seen,payload) VALUES(?,?,?,?) ON CONFLICT(room,id) DO UPDATE SET seen=excluded.seen, payload=excluded.payload').bind(room,id,now,player);
  const accepted=p.events.filter(event=>(event.scene??scene)==='chang'||(event.kind!=='water'&&event.kind!=='film'));
  const inserts=accepted.map(event=>db.prepare('INSERT OR IGNORE INTO room_event(room,player,number,created,payload) VALUES(?,?,?,?,?)')
    .bind(room,id,event.n,now,JSON.stringify({...event,sender:id})));
  const players=db.prepare('SELECT payload FROM room_player WHERE room=? AND seen>=? ORDER BY seen DESC LIMIT 50').bind(room,now-6000);
  const events=db.prepare('SELECT rowid,payload FROM room_event WHERE room=? AND rowid>? AND created>=? ORDER BY rowid LIMIT 128')
    .bind(room,since,now-(since?8000:1000));
  const courtyard=db.prepare('SELECT kind,slot,level,changed FROM room_scene_state WHERE room=? AND changed>?')
    .bind(room,now-120000);
  const cleanup=Math.random()<.025?[
    db.prepare('DELETE FROM room_player WHERE seen<?').bind(now-30000),
    db.prepare('DELETE FROM room_event WHERE created<?').bind(now-30000),
    db.prepare('DELETE FROM room_scene_state WHERE changed<?').bind(now-120000)
  ]:[];
  const result=await db.batch([update,...inserts,...cleanup,players,events,courtyard]);
  const [live,history,features]=result.slice(-3);
  return json({
    players:live.results.map(row=>JSON.parse(row.payload)),
    events:history.results.map(row=>JSON.parse(row.payload)).filter(event=>event.sender!==id),
    since:history.results.at(-1)?.rowid??since,
    courtyard:{now,records:features.results}
  });
}
