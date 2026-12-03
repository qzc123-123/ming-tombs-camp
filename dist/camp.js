const dialog=byId('panel'), content=byId('content'), menu=byId('campMenu'), menuToggle=byId('menuToggle');
const stationMap=new Map(Heritage.stations.map(station=>[station.id,station]));
const bagKey='cursor-atlas-progress-v1';
const hats={
  petal:{label:'海棠簪',glyph:'🌸',price:0},
  straw:{label:'竹笠',glyph:'👒',price:5},
  leaf:{label:'松枝冠',glyph:'🌿',price:5},
  lantern:{label:'琉璃小灯',glyph:'🏮',price:5}
};
const expressions=['👋','👏','💚','✨','🏮','🎶'];
const folkNames={yard:'神道百戏场',kiln:'营造窑间',lodge:'神道驿舍',tower:'望山小楼',pot:'茶灶配方'};
const walkNames={timber:'祾恩殿 · 营造木作馆',drum:'鼓乐厅',boat:'石桥船舫',library:'藏书阁',vault:'定陵 · 石门暗廊'};
const safeText=value=>String(value).replace(/[&<>"']/g, ch=>({'&':'&amp;','<':'&lt;','>':'&gt;','"':'&quot;',"'":'&#39;'}[ch]));
const btn=(cmd,label,cls='btn')=>'<button type="button" class="'+cls+'" data-cmd="'+cmd+'">'+label+'</button>';
const actions=(...items)=>'<div class="actions">'+items.join('')+'</div>';

function restore() {
  try{return JSON.parse(localStorage.getItem(bagKey))||{};}catch{return {};}
}
const stored=restore();
const profile={
  coins:new Set(stored.coins||[]), owned:new Set(stored.owned||[]),
  done:new Set(stored.done||[]), badges:new Set(stored.badges||[]),
  worn:Object.hasOwn(hats,stored.worn)?stored.worn:'',
  sound:stored.sound!==false,
  trailBest:Number.isSafeInteger(stored.trailBest)&&stored.trailBest>0?stored.trailBest:0
};
const persist=()=>{try{localStorage.setItem(bagKey,JSON.stringify({
  coins:[...profile.coins],owned:[...profile.owned],done:[...profile.done],
  badges:[...profile.badges],worn:profile.worn,sound:profile.sound,trailBest:profile.trailBest
}));}catch{}};
const balance=()=>profile.coins.size-[...profile.owned].reduce((sum,id)=>sum+(hats[id]?.price||0),0);
let noticeTimer, openCmd, guideStation='';

const tour=new TourWorld();
const soundscape=new GameSoundscape();
const activities=new ActivityStage(byId('activityViewport'),byId('activityBack'),world);
const currentSpace=()=>activities.current?.key||'';
const stopWorldInput=()=>{
  if(document.pointerLockElement===stage)document.exitPointerLock();
  tour.pointer=null;tour.keys.clear();
};
tour.paused=()=>dialog.open||!menu.hidden||!!activities.current;
tour.changed=refresh;
tour.visited=id=>unlock('visit:'+id);
tour.seatVisit=id=>{
  unlock('sit:'+id);
  if(profile.done.has('sit:tea')&&profile.done.has('sit:stage'))unlock('sit:both','两亭小坐');
};
tour.trailBest=()=>profile.trailBest;
tour.trailFinish=elapsed=>{
  const improved=!profile.trailBest||elapsed<profile.trailBest;
  if(improved)profile.trailBest=elapsed;
  unlock('route:all','山道踏勘',false);
  return improved;
};
tour.has=id=>profile.coins.has(id);
tour.collect=id=>{
  if(profile.coins.has(id))return;
  profile.coins.add(id);persist();tone(784);
  ping('拾得图纹 · '+profile.coins.size+' / 17');
  if(profile.coins.size===17)unlock('collect:all','图纹全录','17 枚图纹已全部入册。');
};
tour.perform=perform;
tour.surveyHas=id=>profile.done.has('stone:'+id);
tour.surveyRemember=id=>{profile.done.add('stone:'+id);persist();};
tour.anchorToPlayer();tour.setZoom(0);

function ping(message) {
  const notice=byId('notice');
  notice.textContent=message;
}
function unlock(id,badge,feedback) {
  const was=profile.done.has(id);
  profile.done.add(id);
  if(badge)profile.badges.add(badge);
  const tripDone=Object.values(sceneData).every(s=>s.tasks.every(task=>profile.done.has(task[2])));
  if(tripDone&&!profile.done.has('trip:all')){
    profile.done.add('trip:all');profile.badges.add('三景游历');
    setTimeout(()=>ping('三景游历完成 · 在舆图回看足迹'),1100);
  }
  persist();refresh();
  if(badge&&!was){
    tone(523);setTimeout(()=>tone(659),130);
    if(feedback!==false)ping(badge+' · '+(feedback||'新游印入册'));
  }
}
function tone(...args){soundscape.note(...args);}

function refresh() {
  const scene=sceneData[tour.scene], tasks=scene.tasks;
  const remaining=tasks.find(task=>!profile.done.has(task[2]));
  const count=tasks.filter(task=>profile.done.has(task[2])).length;
  byId('taskCount').textContent=count+' / '+tasks.length;
  document.querySelector('.meter i').style.width=(100*count/tasks.length)+'%';
  byId('quest').innerHTML=icon(remaining?'pin':'check',15)+(remaining?remaining[0]:'已收齐本地游印');
  tour.decorate(hats[profile.worn]?.glyph||'');
  const sound=document.querySelector('[data-cmd="sound"]');
  sound.innerHTML=icon(profile.sound?'sound':'mute',17);
  sound.setAttribute('aria-label',profile.sound?'关闭声音':'开启声音');
}
function dismiss() {
  if(openCmd==='welcome')return;
  if(!dialog.open){backActivity();return;}
  dialog.close();
}
dialog.addEventListener('cancel',event=>{event.preventDefault();dismiss();});
dialog.addEventListener('close',()=>{
  if(dialog.open)return;
  openCmd='';
  if(activities.current)activities.focus(activities.current);
});
function open(type,html,{wide=false,welcome=false}={}) {
  openCmd=type;
  setMenu(false);
  stopWorldInput();byId('emotes').hidden=true;
  dialog.className=(wide?'wide ':'')+(welcome?'welcome':'');
  content.innerHTML=html;
  if(!dialog.open)dialog.showModal();
  dialog.scrollTop=0;
  const first=content.querySelector('[autofocus]');
  if(first)first.focus({preventScroll:true});
  else if(!welcome)dialog.querySelector('.close').focus({preventScroll:true});
}
function enter() {
  if(tour.ready)return;
  tour.ready=true;soundscape.enable(profile.sound);unlock('visit:sacred');
  tour.setScene('sacred');openCmd='';dialog.close();
  startSync();
}
function welcome() {
  open('welcome','<div class="quiet-entry"><span>明十三陵</span><h2>陵间游</h2>'+btn('enter','入园','btn primary')+'</div>',{welcome:true});
  const enterButton=content.querySelector('[data-cmd="enter"]');
  enterButton.disabled=true;
  GardenArt.ready.then(()=>{tour.landscape.tiles.clear();enterButton.disabled=false;}).catch(()=>{
    enterButton.disabled=false;enterButton.textContent='重新载入';enterButton.onclick=()=>location.reload();
  });
}
function visit(id) {
  if(!sceneData[id])return;
  if(dialog.open)dismiss();
  activities.clear();
  tour.pointer=null;
  tour.setScene(id);
  ping(sceneData[id].name);
}
function mapPanel() {
  const cards=Object.entries(sceneData).map(([id,s])=>
    btn('scene:'+id,'<img src="art/rebuild/'+id+'-view.webp" alt=""><b>'+s.name+'</b><span>'+s.description+'</span>','card scene-card'+(tour.scene===id?' done':''))).join('');
  open('map','<h2>游览舆图</h2><p>选一处抵达，也可以沿场内路标走到下一站。</p><div class="grids">'+cards+'</div>'+
    '<h3>游历记录</h3><p>'+Object.values(sceneData).map(s=>s.name+' '+s.tasks.filter(task=>profile.done.has(task[2])).length+' / '+s.tasks.length).join(' · ')+'</p><h3>同游</h3><p>房间 '+safeText(room)+'。打开同一条链接，游标、表情和部分道具会同步。</p><div class="roomline">'+
    btn('share','复制邀请链接')+btn('private','创建同游房间')+'</div><p id="shareState" role="status"></p>',{wide:true});
}
function journal() {
  const count=Heritage.stations.filter(s=>profile.done.has('study:'+s.id)).length;
  const cards=Heritage.stations.map(s=>{
    const done=profile.done.has('study:'+s.id);
    return btn('study:'+s.id,'<b>'+s.name+(done?' · 已考察':'')+'</b><span>'+s.emperor+' · '+s.era+'</span>','card'+(done?' done':''));
  }).join('');
  open('journal','<h2>十三陵志</h2><p>按即位先后收录 13 座陵寝。已完成 '+count+' / 13 则考察。</p><div class="grids">'+cards+
  '</div><div class="badge-grid">'+Heritage.sources.map(s=>'<a class="source" href="'+s.url+'" target="_blank" rel="noopener">'+s.title+'</a>').join('')+'</div>',{wide:true});
}
function study(id) {
  const s=stationMap.get(id);
  if(!s){journal();return;}
  guideStation=id;
  const done=profile.done.has('study:'+id);
  open('study','<div class="overline">'+s.name+' · '+s.emperor+' · '+s.era+'</div><h2>'+s.title+'</h2>'+
    '<div class="record"><b>观察线索</b><p>'+s.clue+'</p></div><p>'+s.story+'</p>'+
    '<h3>'+s.question+'</h3>'+s.choices.map((text,i)=>btn('answer:'+id+':'+i,text,'answer'+(done&&s.answer===i?' right':''))).join('')+
    '<div id="answerResult" class="toyresult" role="status">'+(done?s.explanation:'')+'</div>'+
    actions(btn('journal','返回十三陵志'),'<a class="source" href="'+s.source+'" target="_blank" rel="noopener">查看这条史料的原始出处</a>'));
}
function answer(id,index) {
  const s=stationMap.get(id);
  if(!s)return;
  const correct=index===s.answer;
  content.querySelectorAll('.answer').forEach((el,i)=>{
    el.classList.toggle('right',correct&&i===index);
    el.classList.toggle('wrong',!correct&&i===index);
  });
  byId('answerResult').textContent=correct?s.explanation+' 已记入十三陵志。':'再读一遍上方观察线索，然后换个答案。';
  if(correct){
    unlock('study:'+id,s.name+'考察印');
    if(Heritage.stations.every(entry=>profile.done.has('study:'+entry.id)))unlock('study:all','十三陵全志');
  }
}
function bag() {
  const badges=[...profile.badges].map(label=>'<span class="badge">'+safeText(label)+'</span>').join('');
  const market=Object.entries(hats).filter(([,hat])=>hat.price||profile.owned.has('petal')).map(([id,hat])=>{
    const owned=profile.owned.has(id), worn=profile.worn===id;
    const label=owned?(worn?'已佩戴 · 取下':'已收藏 · 佩戴'):hat.price+' 图纹换取';
    return btn((owned?'wear:':'buy:')+id,hat.glyph+' <b>'+hat.label+'</b><span>'+label+'</span>','card'+(worn?' done':''));
  }).join('');
  open('bag','<h2>我的行囊</h2><p class="coins">'+icon('item',18)+'图纹已发现 '+profile.coins.size+' / 17 · 可用 '+balance()+'</p>'+
  (profile.trailBest?'<p>山道踏勘 · 最好 '+trailClock(profile.trailBest)+'</p>':'')+
  '<h3>换装</h3><div class="grids">'+market+'</div><h3>游印 · '+profile.badges.size+'</h3>'+
  (badges?'<div class="badge-grid">'+badges+'</div>':'<p>完成一次考察或场内游戏就能带回一枚游印。</p>'));
}
function equip(id,purchase) {
  const hat=hats[id];
  if(!hat)return;
  if(purchase&&!profile.owned.has(id)){
    if(balance()<hat.price){ping('再到场景里找几枚图纹');document.querySelector('#content .coins').textContent='可用 '+balance()+' 枚，还差 '+(hat.price-balance())+' 枚';return;}
    profile.owned.add(id);profile.worn=id;
  }else if(profile.owned.has(id))profile.worn=profile.worn===id?'':id;
  persist();refresh();bag();
}
function guide() {
  open('guide','<div class="overline">史料导览 · 离线</div><h2>问守陵人</h2>'+
    '<p>输入陵名、年号，或问“神道上有哪些石兽”。要找下一项任务，可以问“怎么走”。</p>'+
    '<form class="guide-input" id="askForm"><input id="question" name="question" maxlength="140" required placeholder="万历的陵有什么特点？" aria-label="向守陵人提问"><button class="btn primary">请教</button></form>'+
    actions(btn('ask:stone','神道上的石兽'),btn('ask:ding','万历的陵'),btn('quest','带我看下一处'))+
    '<div class="record" id="guideReply" aria-live="polite">可查阅 13 座陵寝的史料，也可以询问当前地图上的游览路线。</div>'+
    '<a class="source" href="https://www.dpm.org.cn/court/system/236402.html" target="_blank" rel="noopener">故宫博物院 · 明十三陵</a>');
  byId('askForm').addEventListener('submit',event=>{
    event.preventDefault();reply(byId('question').value);
  });
}
function reply(question) {
  const s=sceneData[tour.scene];
  const next=s.tasks.find(x=>!profile.done.has(x[2]));
  const result=/怎么走|下一|任务|路线/.test(question)
    ?next?'你在'+s.name+'。眼下可以先'+next[0]+'。打开左下角手札，点击探索提示即可过去。':'这处的三项探索已完成。打开游览舆图继续走。'
    :Heritage.ask(guideStation,question);
  const node=byId('guideReply');node.textContent=result;
  if(/^https:\/\//.test(result)){
    const link=document.createElement('a');link.href=result;link.target='_blank';link.rel='noopener';link.textContent='阅读该站的原始资料';
    node.replaceChildren(link);
  }
}
function historic(type) {
  const facts={
    stone:['神道上的石像生','两侧相对','数字场景展示了石狮、石马、石骆驼、石象、石麒麟与石獬豸。每种石兽有两对，一对站立，另一对坐或卧。二十四尊石兽之后，另有十二尊石人。','https://www.dpm.org.cn/court/system/236400.html'],
    landmark:['石牌坊','神道的入口标志','明十三陵石牌坊为六柱五间的石构建筑。游戏中将几处建筑和石像生放在同一张地图里，便于边走边看。','https://www.dpm.org.cn/court/system/236400.html']
  }[type];
  open('story','<div class="overline">'+facts[1]+'</div><h2>'+facts[0]+'</h2><p>'+facts[2]+'</p>'+
    actions(btn('close','继续游览','btn primary'),
    type==='stone'&&profile.done.has('step:stone')?btn('stoneReplay','再看石像生'):'',
    '<a href="'+facts[3]+'" class="source" target="_blank" rel="noopener">查看史料</a>'));
}
function play(kind,id) {
  const title=kind==='toy'?Toys.catalog[id]?.title:kind==='folk'?folkNames[id]:walkNames[id];
  if(!title||activities.current?.key===kind+':'+id)return;
  if(dialog.open)dismiss();
  byId('notice').classList.remove('show');
  setMenu(false);stopWorldInput();
  byId('emotes').hidden=true;
  const parent=activities.current;
  const parentName=parent?.node.getAttribute('aria-label')||sceneData[tour.scene].name;
  activities.push(kind,id,title,'返回'+parentName,(container,entry)=>{
    const hooks={
      finish(label){unlock(kind+':'+id,label,false);},
      sound:tone,
      broadcast:queueEvent,
      goToy:toy=>play('toy',toy),
      goStudy:study,
      close:backActivity,
      immersive:true,
      paused:()=>dialog.open||!menu.hidden||activities.current!==entry,
      spatial:interfaceForRoom=>{entry.spatial=interfaceForRoom;}
    };
    if(kind==='toy')return Toys.play(id,container,hooks);
    if(kind==='folk')return Folk.play(id,container,hooks);
    if(id==='vault')return Lantern.open(container,{
      ...hooks,notify:ping,
      saved:part=>profile.done.has('lantern:'+part),
      observe:part=>unlock('lantern:'+part)
    });
    return Walk.open(id,container,hooks);
  });
}
function backActivity() {
  if(!activities.current)return;
  stopWorldInput();
  activities.pop();
  if(!activities.current){
    tour.target={...tour.position};
    tour.reveal();
  }
}
function setMenu(show){
  menu.hidden=!show;
  menuToggle.setAttribute('aria-expanded',String(show));
  menuToggle.setAttribute('aria-label',show?'关闭游览手札':'打开游览手札');
  if(show){if(document.pointerLockElement===stage)document.exitPointerLock();tour.pointer=null;tour.keys.clear();byId('emotes').hidden=true;}
}
function perform(command) {
  if(!tour.ready)return;
  const [name,id,value]=command.split(':');
  if(name==='scene'){visit(id);return;}
  if(name==='travel'){tour.walkTo(id);return;}
  if(name==='arrive')return;
  if(name==='observe'){
    const target=tour.survey?.targets.find(t=>t.pair.id===id&&t.side===Number(value));
    if(target)tour.survey.select(target);
    return;
  }
  if(name==='wildSit'){
    tour.wayside.sitAt({...tour.position});
    return;
  }
  if(name==='toy'||name==='folk'||name==='walk'){play(name,id);return;}
  if(name==='study'){study(id);return;}
  if(name==='crown'){showCrown();return;}
  if(name==='answer'){answer(id,Number(value));return;}
  if(name==='stone'){
    if(profile.done.has('step:stone'))historic('stone');
    else {byId('notice').classList.remove('show');tour.survey?.begin();}
    return;
  }
  if(name==='stoneBook'){historic('stone');return;}
  if(name==='stoneReplay'){dismiss();tour.survey?.begin(true);return;}
  if(name==='landmark'){historic(name);return;}
  if(name==='sit'||name==='sun'){tour.wayside.sit(name==='sun'?'sun':id);return;}
  if(name==='tea'){tour.props?.pickUp();return;}
  if(name==='field'){
    tour.aimBall();ping('点场地瞄准，或按 E 向球门踢');return;
  }
  if(name==='bell'){ringBell();queueEvent({kind:'bell',scene:tour.scene});return;}
  if(name==='float'){
    byId('notice').classList.remove('show');
    tour.launchFloat(({jumped,hits})=>{
      unlock('river:float','随溪行','已从回水湾上岸');
      if(jumped&&hits===streamGates.length)unlock('toy:slide','一跃清潭','三道水门都过了');
    });
    return;
  }
  if(name==='endFloat'){tour.motion?.end(false,true);return;}
  if(name==='fish'){tour.fishing?.action();return;}
  if(name==='screen'){tour.props?.courtyard?.startFilm();return;}
  if(name==='garden'){tour.props?.courtyard?.pick();return;}
  if(name==='gift'){
    profile.owned.add('petal');profile.worn='petal';unlock('gift:petal');ping('戴上了海棠簪');return;
  }
  if(name==='route'){
    if(tour.scene==='sacred'&&['idle','finished'].includes(tour.wayside.trail.state)){
      byId('notice').classList.remove('show');tour.wayside.trail.begin();
    }
    return;
  }
  if(name==='trailAction'){
    const trail=tour.wayside.trail;
    if(trail.state==='finished')trail.begin();else trail.clear();
    return;
  }
  if(name==='buy'||name==='wear'){equip(id,name==='buy');return;}
  if(name==='menu'){setMenu(menu.hidden);return;}
  if(name==='lock'){if(activities.current)return;setMenu(false);tour.capturePointer();return;}
  if(name==='close'){dismiss();return;}
  if(name==='backActivity'){backActivity();return;}
  if(name==='map'){mapPanel();return;}
  if(name==='journal'){journal();return;}
  if(name==='bag'){bag();return;}
  if(name==='guide'){guide();return;}
  if(name==='ask'){reply(id==='stone'?'神道有哪些石兽？':'万历的陵有什么特点？');return;}
  if(name==='move'){setMenu(false);byId('emotes').hidden=true;tour.wayside.stand();tour.props?.cancel();return;}
  if(name==='quest'){
    setMenu(false);
    const next=sceneData[tour.scene].tasks.find(task=>!profile.done.has(task[2]));
    if(next){
      if(dialog.open)dismiss();
      activities.clear();
      if(next[2]==='study:changling'){study('changling');return;}
      tour.focusPoint(next[1]);
    }else mapPanel();
    return;
  }
  if(name==='zoomIn'||name==='zoomOut'){tour.setZoom(name==='zoomIn'?.15:-.15);return;}
  if(name==='sound'){
    profile.sound=!profile.sound;persist();soundscape.enable(profile.sound);refresh();
    if(profile.sound)tone(523);return;
  }
  if(name==='emote'){
    setMenu(false);const choices=byId('emotes');choices.hidden=!choices.hidden;return;
  }
  if(name==='say'){
    const text=expressions[+id];if(!text)return;
    const space=currentSpace();
    if(activities.current?.spatial)activities.current.spatial.emote(text);
    else if(!space)tour.emote(text);
    else ping(text);
    byId('emotes').hidden=true;queueEvent({kind:'emote',text,scene:tour.scene,fx:space});return;
  }
  if(name==='share'){share();return;}
  if(name==='private'){
    const url=new URL(location.href);url.searchParams.set('room',randomId().slice(0,8));
    location.assign(url);return;
  }
  if(name==='help')open('help','<h2>游玩指南</h2><ul class="keyhint"><li>移动鼠标，或按方向键和 WASD 漫游。按住鼠标查看可拖动物件。</li><li>点击地标开始活动。靠近地标后也可以按 E。</li><li>找散在地图上的 17 枚图纹。拾取后可在行囊里换装。</li><li>按 M 看舆图，按 2 打招呼。室内按 Esc 返回，户外按 Esc 展开手札。按 L 可锁定鼠标，Esc 释放。在同一房间里，其他游标也能看见你的表情。</li></ul><h3>游历手札</h3><p>十三陵志的史料附出处。工坊游戏、室内陈设和路线为数字场景创作。</p>');
}
document.addEventListener('click',event=>{
  const cmd=event.target.closest('[data-cmd]')?.dataset.cmd;
  if(!cmd&&!menu.hidden&&!event.target.closest('#campMenu'))setMenu(false);
  if(cmd==='enter')enter();
  else if(cmd==='previewHelp')byId('welcomeHelp').hidden=false;
  else if(cmd)perform(cmd);
});
window.addEventListener('keydown',event=>{
  if(event.repeat||event.ctrlKey||event.metaKey)return;
  if(dialog.open){
    if(event.key==='Escape'){event.preventDefault();dismiss();}
    return;
  }
  if(event.key==='Escape'){
    if(document.pointerLockElement===stage)return;
    if(!menu.hidden){setMenu(false);return;}
    if(tour.motion){tour.motion.end(false,true);return;}
    if(activities.current){backActivity();return;}
    if(tour.wayside.stand())return;
    if(tour.wayside.trail.state!=='idle'){tour.wayside.trail.clear();return;}
  }
  const cmd={escape:'menu',l:'lock',m:'map','1':'move','2':'emote','3':'bag','4':'guide'}[event.key.toLowerCase()];
  if(cmd)perform(cmd);
});
byId('emotes').innerHTML=expressions.map((text,i)=>btn('say:'+i,text,'')).join('');
refresh();

const roomParam=new URL(location.href).searchParams.get('room')||'garden';
const room=/^[a-z0-9-]{1,24}$/.test(roomParam)?roomParam:'garden';
const randomId=()=>Array.from(crypto.getRandomValues(new Uint8Array(9)),n=>n.toString(16).padStart(2,'0')).join('');
const playerId=randomId();
const localChannel='BroadcastChannel' in window?new BroadcastChannel('cursor-atlas-'+room):null;
const nearbyTabs=new Map(), seenEvents=new Map();
const eventBuffer=[];
let sequence=0, network=false, since=0, started=false, lastOnline='';
let exchangeTimer, exchangeBusy=false, pageRoom;
const online=byId('online');
function snapshot(){
  const fx=currentSpace(), local=activities.current?.spatial?.position(), ride=tour.motion;
  const {rest,warmLevel}=tour.wayside;
  return {id:playerId,room,scene:tour.scene,x:Math.round(tour.position.x),y:Math.round(tour.position.y),
    hat:hats[profile.worn]?.glyph||'',fx,
    ...(local?{rx:Math.round(local.x),ry:Math.round(local.y)}:{}),
    ...(!fx&&rest?{rest:rest.id}:{}),...(warmLevel?{warmth:warmLevel}:{}),
    ...(ride&&(ride.mode==='float'||ride.mode==='bank')?{ride:'float',heading:Math.round(ride.heading)}:{})};
}
function queueEvent(data) {
  const event={...data,n:++sequence};
  if(pageRoom){pageRoom.send([event]);return;}
  localChannel?.postMessage({player:snapshot(),events:[event]});
  eventBuffer.push({event,queued:Date.now()});
  if(eventBuffer.length>16)eventBuffer.shift();
  if(started&&network&&!exchangeBusy){clearTimeout(exchangeTimer);exchange();}
}
function receiveEvent(event) {
  if(event.sender===playerId)return;
  const key=event.sender+':'+event.n;
  if(seenEvents.has(key))return;
  seenEvents.set(key,Date.now());
  const space=currentSpace();
  if(event.kind==='emote'&&(!space||event.scene===tour.scene)&&(event.fx||'')===space&&expressions.includes(event.text)){
    if(activities.current?.spatial)activities.current.spatial.emote(event.text,event.sender);
    else if(!space){
      const who=tour.remote.get(event.sender);
      if(who)tour.emote(event.text,who.el);
    }else ping(event.text);
  }
  if(event.kind==='bell'&&event.scene===tour.scene)ringBell();
  if(event.kind==='field'&&tour.scene==='chang')tour.applyKick(event);
  if(event.kind==='chime'&&tour.scene==='chang')tour.props?.strike(event.note,false);
  if(tour.scene==='chang'){
    if(event.kind==='film'&&!network)tour.props?.courtyard?.remoteFilm();
    if(event.kind==='water')tour.props?.courtyard?.remoteWater(event.plant,network);
  }
  if(event.kind==='toy'&&space==='toy:'+event.room)Toys.receive?.(event);
  if(event.kind==='folk'&&space==='folk:'+event.room)Folk.receive?.(event);
}
function showPresence(players,isOnline){
  const space=currentSpace();
  const active=players.filter(p=>p.id!==playerId&&(p.fx||'')===space&&(!space||p.scene===tour.scene));
  const origin=atlasOrigins[tour.scene];
  const peers=active.map(p=>{
    const other=atlasOrigins[p.scene];
    return {...p,scene:tour.scene,x:p.x+other.x-origin.x,y:p.y+other.y-origin.y,
      title:'同游者 '+p.id.slice(0,3).toUpperCase()};
  });
  tour.showPlayers(space?[]:peers);
  activities.current?.spatial?.peers(peers);
  const status=isOnline?(space?'同室 ':'同图 ')+(active.length+1)+' 人':active.length?'本机同游 '+(active.length+1)+' 人':'本地游览';
  if(status===lastOnline)return;
  online.querySelector('span').textContent=status;
  online.title=isOnline?'同游房间 '+room:'网络连接不可用，可继续单人游览';
  lastOnline=status;
}
if(localChannel)localChannel.onmessage=event=>{
  const {player,events}=event.data||{};
  if(!tour.ready||!player||player.id===playerId||player.room!==room)return;
  nearbyTabs.set(player.id,{...player,time:Date.now()});
  if(!network)showPresence([...nearbyTabs.values()],false);
  events?.forEach(e=>receiveEvent({...e,sender:player.id}));
};
async function exchange() {
  exchangeBusy=true;
  const player=snapshot(), now=Date.now();
  localChannel?.postMessage({player});
  for(const [id,tab] of nearbyTabs)if(now-tab.time>4500)nearbyTabs.delete(id);
  for(const [id,time] of seenEvents)if(now-time>20000)seenEvents.delete(id);
  while(eventBuffer.length&&now-eventBuffer[0].queued>7000)eventBuffer.shift();
  const events=eventBuffer.slice(0,8).map(entry=>entry.event), lastSent=events.at(-1)?.n||0;
  try{
    const response=await fetch('api/room',{method:'POST',headers:{'Content-Type':'application/json'},
      body:JSON.stringify({...player,events,since}),signal:AbortSignal.timeout(3300),cache:'no-store'});
    if(!response.ok)throw new Error('Room service unavailable');
    const data=await response.json();
    if(!Array.isArray(data.players)||!Array.isArray(data.events))throw new Error('Unexpected room response');
    network=true;since=data.since;
    showPresence(data.players,true);
    while(eventBuffer.length&&eventBuffer[0].event.n<=lastSent)eventBuffer.shift();
    applyCourtyardSnapshot(data.courtyard,eventBuffer);
    data.events.forEach(receiveEvent);
  }catch{
    network=false;showPresence([...nearbyTabs.values()],false);
  }finally{
    exchangeBusy=false;
    exchangeTimer=setTimeout(exchange,document.hidden?2500:network?(eventBuffer.length?75:360):1500);
  }
}
function startSync(){
  if(started)return;
  started=true;
  if(location.protocol==='file:'){showPresence([],false);return;}
  if(location.hostname.endsWith('.github.io')||new URLSearchParams(location.search).has('rtc')){
    pageRoom=new PageRoom(room,snapshot,showPresence,receiveEvent,
      state=>applyCourtyardSnapshot(state,[]));
    return;
  }
  exchange();
}
async function share(){
  const url=new URL(location.href);url.searchParams.set('room',room);
  const state=byId('shareState');
  try{await navigator.clipboard.writeText(url.href);state.textContent='已复制同游链接。';}
  catch{
    const input=document.createElement('input');
    input.className='session-room';input.value=url.href;input.readOnly=true;input.setAttribute('aria-label','同游链接');
    state.replaceChildren(input);input.focus();input.select();
  }
}
tour.propSound=tone;
tour.propCue=(...args)=>{
  soundscape.listener=tour.position;
  soundscape.cue(...args);
};
tour.onAudioFrame=now=>{
  if(!soundscape.enabled)return;
  const ride=tour.motion;
  soundscape.mix(now,{position:tour.position,scene:tour.scene,room:currentSpace(),
    panel:dialog.open||!menu.hidden,boat:!!ride,bridge:!!ride&&underBridge(ride.y)});
};
tour.propMessage=ping;
tour.propFinish=unlock;
tour.propShare=queueEvent;
tour.onKick=queueEvent;
tour.onGoal=local=>{
  tone(587,.16,.8);
  if(local)unlock('toy:ball','一鞠入门','在长陵草场完成射门');
  else ping('同游者踢进了一球');
};
function ringBell(){tour.toll();tour.propCue('gong',1230,779,247);}
welcome();
