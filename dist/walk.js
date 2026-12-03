/* Axonometric cutaways of four fictional interpretation spaces in the camp. */
(() => {
  'use strict';
  const rooms = {
    timber: {
      name: '营造木作馆', subtitle: '木作', stamp: '榫卯相合',
      task: '把工匠的柱脚模型安稳地立起来。', done: '柱榫已经坐进础石，木柱立稳了。',
      steps: [0, 1, 2], items: [
        ['石础', 'stone', '先看看石窝', '石窝已清理，去取一段带榫的木柱。'],
        ['木柱', 'timber', '取带榫的柱脚', '柱脚落进石窝，再用木槌把模型轻轻敲紧。'],
        ['木槌', 'bench', '敲紧木榫', '柱脚模型装好了。'],
        ['纹样台', 'press', '去拓一张纹样', 'rub'],
        ['裕陵图册', 'folio', '读裕陵柱础', 'yuling']
      ], wall: '#dbc091', floor: '#c89053', grain: '#af7646', beam: '#9a4d35', sky: '#c6ded0'
    },
    drum: {
      name: '鼓乐厅', subtitle: '礼乐', stamp: '鼓声相答',
      task: '看鼓面的大小，依次击出“大鼓、小鼓、中鼓”三个音。', done: '低、高、中三声落稳，山亭有人接了你的鼓点。',
      steps: [0, 2, 1], items: [
        ['大鼓', 'bigDrum', '击大鼓', '咚——低音响起。接下来敲小鼓。'],
        ['中鼓', 'midDrum', '击中鼓', '中音收住，鼓句完整了。'],
        ['小鼓', 'smallDrum', '击小鼓', '嗒！高音已到，再补一个中音收尾。'],
        ['小钟架', 'bells', '去山亭奏钟', 'music'],
        ['昭陵图册', 'folio', '翻开礼仪手记', 'zhaoling']
      ], wall: '#e7bf91', floor: '#c27f52', grain: '#a96546', beam: '#994331', sky: '#ead2ad'
    },
    boat: {
      name: '船舫', subtitle: '水驿', stamp: '顺风离岸',
      task: '开船前先看风向，再升帆，最后执舵。', done: '帆面兜住了风，小船离开了码头。',
      steps: [0, 1, 2], items: [
        ['风向旗', 'pennant', '辨风向', '旗梢正向右飘。现在可以顺着风升帆。'],
        ['帆索', 'sail', '升起帆', '帆吃上了风，去船尾轻轻执舵。'],
        ['木舵', 'helm', '转舵', '舵板入水，水纹往船尾散开。'],
        ['泊舟处', 'skiff', '下水泛舟', 'slide'],
        ['庆陵水图', 'folio', '读庆陵水道', 'qingling']
      ], wall: '#b9c9ab', floor: '#ba9164', grain: '#9f7852', beam: '#755543', sky: '#a8d4cf'
    },
    library: {
      name: '藏书阁', subtitle: '书藏', stamp: '三卷归架',
      task: '三份陵寝图卷散落在案头。把较早的一卷先归架。', done: '长陵、景陵、定陵三卷已按营建先后归架。',
      steps: [1, 2, 0], items: [
        ['定陵卷', 'dingScroll', '收万历朝图卷', '定陵卷归架，三卷都有了位置。'],
        ['长陵卷', 'changScroll', '收永乐朝图卷', '长陵卷先归架。现在找宣德朝的景陵。'],
        ['景陵卷', 'jingScroll', '收宣德朝图卷', '景陵卷归架。还有一卷记着万历年间的地宫。'],
        ['观星筒', 'scope', '上阁观星', 'star'],
        ['长陵图册', 'folio', '读长陵营造', 'changling']
      ], wall: '#dbcb9e', floor: '#ab8b5c', grain: '#90704b', beam: '#75513b', sky: '#c5ceaa'
    }
  };

  const ink = '#544634';
  const P = (u, v, h=0) => [275 + .96*u-.87*v, 190 + .24*u+.27*v-.85*h];
  const points = ps => ps.map(p => p.join(',')).join(' ');
  const poly = (ps, fill, stroke=ink, w=1.7) => '<polygon points="'+points(ps)+'" fill="'+fill+'" stroke="'+stroke+'" stroke-width="'+w+'"/>';
  const path = (d, fill='none', stroke=ink, w=1.7) => '<path d="'+d+'" fill="'+fill+'" stroke="'+stroke+'" stroke-width="'+w+'"/>';
  const line = (ps, color, w=1.6) => '<polyline points="'+points(ps)+'" fill="none" stroke="'+color+'" stroke-width="'+w+'"/>';
  const ell = (x,y,rx,ry,fill,stroke='none',w=1.5) => '<ellipse cx="'+x+'" cy="'+y+'" rx="'+rx+'" ry="'+ry+'" fill="'+fill+'" stroke="'+stroke+'" stroke-width="'+w+'"/>';
  const box = (x,y,w,h,r,fill,stroke=ink) => '<rect x="'+x+'" y="'+y+'" width="'+w+'" height="'+h+'" rx="'+r+'" fill="'+fill+'" stroke="'+stroke+'" stroke-width="1.6"/>';
  const at = (x,y,art,k=1) => '<g transform="translate('+x+' '+y+') scale('+k+')">'+art+'</g>';
  const many = (n,fn) => Array.from({length:n},(_,i)=>fn(i)).join('');
  const patch = (u,v,h,a,b,col) => poly([P(u,v,h),P(u+a,v,h),P(u+a,v+b,h),P(u,v+b,h)],col,'none');
  const plank = (x,y,z,w,d,h,c1,c2,c3) => {
    const q=(u,v,h2)=>P(x+u,y+v,z+h2);
    return poly([q(0,d,0),q(w,d,0),q(w,d,h),q(0,d,h)],c2)+poly([q(w,0,0),q(w,d,0),q(w,d,h),q(w,0,h)],c3)+poly([q(0,0,h),q(w,0,h),q(w,d,h),q(0,d,h)],c1);
  };

  function scene(id,room) {
    const source=id==='boat'?'boat-room':'studio';
    return '<image href="art/rebuild/'+source+'.webp" x="0" y="0" width="650" height="360" preserveAspectRatio="none"/>';
  }
  function sprite(name,width) {
    const size=gardenSpriteSizes[name];
    if(!size)return '';
    const h=width*size[1]/size[0];
    return '<image href="art/rebuild/'+name+'.webp" x="'+(-width/2)+'" y="'+(-h)+'" width="'+width+'" height="'+h+'"/>';
  }

  const table = () => path('M-32-15v20l4 2 1-20m45-3 1 17 4-1 1-19m7-7 1 17 4-2 1-20','#96603b')+
    path('M-38-18L-17-29 36-21 15-9Z','#cf945a')+path('M-38-18l53 9v5l-52-9Z','#9a6844')+path('M15-9l21-12v5L15-4Z','#83573b');
  const scroll = (color, mark) => path('M-18-26l26 3 12 6-26 2-17-5Z','#f3dfad')+
    path('M-19-26q-6 0-5 4l16 6q-2-4 3-5Z',color)+
    path('M2-22l9 2m-13 0 7 2','none','#a3835e',1)+
    (mark?box(4,-20,4,2.4,.4,'#aa5844','none'):'');
  function itemArt(type,used){
    const picture={
      stone:['stone',50],timber:['timber',66],bench:['mallet',63],press:['rubbingdesk',90],
      folio:['book',65],dingScroll:['book',65],changScroll:['book',65],jingScroll:['book',65],
      bigDrum:['drum',78],midDrum:['drum',66],smallDrum:['drum',53],
      bells:['chimes',96],sail:['sail',72],skiff:['skiff',81],scope:['scope',78],
      pennant:['pennant',57],helm:['helm',61]
    }[type];
    if(!picture)return '';
    const era={dingScroll:'万历',changScroll:'永乐',jingScroll:'宣德'}[type];
    return sprite(...picture)+(era?'<text x="-4" y="-18" font-size="7" fill="#715d3e" transform="rotate(8)">'+era+'</text>':'');
  }

  const layouts={
    timber:[[59,150],[70,225],[175,62],[222,185],[55,60]],
    drum:[[69,159],[130,80],[194,111],[66,234],[218,196]],
    boat:[[45,90],[120,61],[228,126],[86,220],[222,211]],
    library:[[53,180],[64,67],[190,70],[60,267],[221,160]]
  };
  const clamp=(v,lo,hi)=>Math.min(Math.max(v,lo),hi);
  const storage=new Map();
  const motion=()=>!matchMedia('(prefers-reduced-motion: reduce)').matches;
  const svgNode=name=>document.createElementNS('http://www.w3.org/2000/svg',name);
  const guestBody=ell(2,3,9,3,'#574a384a')+
    path('M-7-22l2 23 6-5 4 9 5-2-4-9 8 0Z','#fff8e2','#453d32',1.7);
  const guestMarkup=()=>'<g class="walk-pointer">'+guestBody+'</g><text class="walk-emote" x="8" y="-27" hidden></text>';
  const exitPosition=[528,297];
  const exitArt=
    '<g transform="translate('+exitPosition.join(' ')+')" data-index="5" class="room-threshold" role="button" tabindex="0" aria-label="离开室内">'+
    '<ellipse cx="0" cy="3" rx="26" ry="14" fill="transparent"/><path d="M-15-1h30m-23-6 8 4 8-4" stroke="#fff0ad" stroke-width="2.5" fill="none"/>'+
    '<g class="walk-label">'+box(-28,8,56,16,5,'#f8ebc6','#6c573b')+'<text x="0" y="20" text-anchor="middle">离开</text></g></g>';
  const columnArt=sprite('column',30);
  const bookShelf=()=>'';
  function roomAtmosphere(id){
    if(id==='boat'){
      return '<g class="walk-water" pointer-events="none">'+many(10,i=>{
        const y=277+i*29%70,x=i*89%620+10;
        return path('M'+x+' '+y+'q14-4 29 0m7-1 8 1','none','#bce7d24d',2);
      })+'</g>';
    }
    const beamLight=poly([P(52,4,.5),P(148,4,.5),P(173,111,.5),P(94,128,.5)],'#f7d8933d','none')+
      poly([P(75,8,.6),P(80,8,.6),P(103,108,.6),P(97,109,.6)],'#f9e1a769','none')+
      poly([P(137,6,.6),P(143,6,.6),P(170,96,.6),P(162,98,.6)],'#fbe5a455','none');
    return '<g pointer-events="none">'+beamLight+
      '<g class="walk-dust">'+many(9,i=>ell(355+i*17%125,199+i*23%75,.65+i%3*.16,.65+i%3*.16,'#fff0b5'))+'</g></g>';
  }
  const volumeColors=['#af6248','#668c80','#92694f'];
  const shelfSlot=i=>[430+i*19,181];
  function open(id,container,api={}) {
    const r=rooms[id];
    if(!r) throw new Error('Unknown walk space: '+id);
    const locations=layouts[id].map(([u,v])=>P(u,v));
    if(api.immersive)locations.push(exitPosition);
    const partial=storage.get(id)||{step:0,played:new Set()};
    storage.set(id,partial);
    const shell=document.createElement('section');
    shell.className='walk-room';
    shell.innerHTML='<div class="walk-stage" tabindex="0" aria-label="'+r.name+'，方向键移动，E 键操作"><svg viewBox="0 0 650 360" role="group" aria-label="'+r.name+'室内游览"></svg><div class="walk-caption">'+r.subtitle+'</div></div>'+
      '<div class="walk-rail"><div class="walk-track" aria-label="任务进度"></div><span>点物件前往 · 方向键漫游</span></div><p class="walk-status" role="status"></p><div class="walk-tools"></div>';
    container.replaceChildren(shell);
    const stage=shell.querySelector('.walk-stage'), svg=shell.querySelector('svg'), rail=shell.querySelector('.walk-track'), status=shell.querySelector('.walk-status'), tools=shell.querySelector('.walk-tools');
    const illustration=(i)=>{
      const [name,type]=r.items[i];
      const [x,y]=locations[i];
      return '<g transform="translate('+x+' '+y+')" data-index="'+i+'" role="button" tabindex="0" aria-label="'+name+'，'+r.items[i][2]+'">'+ell(0,1,26,7,'#584e3936')+
        '<g class="walk-object">'+itemArt(type,partial.played.has(i))+'</g>'+box(-32,-45,64,56,5,'transparent','none')+
        '<g class="walk-label">'+box(-26,7,52,15,6,'#fcf4db','#827459')+'<text x="0" y="18" text-anchor="middle">'+name+'</text></g></g>';
    };
    if(api.immersive)svg.setAttribute('preserveAspectRatio','xMidYMid slice');
    const figure='<g class="walk-guest" pointer-events="none">'+guestMarkup()+'</g>';
    svg.innerHTML=scene(id,r)+roomAtmosphere(id)+(id==='library'?bookShelf():'')+
      '<g data-depth>'+r.items.map((_,i)=>illustration(i)).join('')+figure+'</g>'+
      (api.immersive?exitArt:'')+'<g class="walk-craft" pointer-events="none"></g>';
    const layer=svg.querySelector('[data-depth]'), guest=layer.querySelector('.walk-guest');
    const nodes=locations.map((_,i)=>svg.querySelector('[data-index="'+i+'"]'));
    const craft=svg.querySelector('.walk-craft');
    const peers=new Map(), bubbles=new Map();
    function putColumn(animate){
      if(craft.querySelector('.placed-column'))return;
      const [x,y]=locations[0];
      const part=svgNode('g');
      part.classList.add('placed-column');
      part.setAttribute('transform','translate('+(x-2)+' '+(y-12)+')');
      part.innerHTML='<g>'+columnArt+'</g>';
      craft.append(part);
      if(animate&&motion())part.firstChild.animate([
        {translate:'0 -54px',opacity:.35},{translate:'0 4px',offset:.79,opacity:1},{translate:'0 0'}
      ],{duration:480,easing:'cubic-bezier(.28,.1,.36,1)'});
    }
    function shelve(i,animate){
      const [x,y]=shelfSlot(i), from=locations[r.steps[i]];
      const volume=svgNode('g');
      volume.setAttribute('transform','translate('+x+' '+y+')');
      volume.innerHTML='<g>'+box(0,-5,15,8,2,volumeColors[i])+line([[2,0],[13,0]],'#ddbf83',1.2)+'</g>';
      craft.append(volume);
      if(animate&&motion())volume.firstChild.animate([
        {translate:(from[0]-x)+'px '+(from[1]-y-20)+'px',opacity:.55},
        {translate:(from[0]-x)*.55+'px '+(from[1]-y-43)+'px',offset:.42,opacity:1},
        {translate:'0 0'}
      ],{duration:570,easing:'ease-in-out'});
    }
    if(id==='timber'&&partial.step>=2)putColumn(false);
    if(id==='library')for(let i=0;i<partial.step;i++)shelve(i,false);
    function progress(){
      rail.innerHTML='<span class="walk-beads">'+many(3,i=>'<i class="'+(partial.step>i?'set':'')+'"></i>')+'</span><strong>'+(partial.step===3?r.stamp:partial.step+'/3')+'</strong>';
      rail.setAttribute('aria-label','任务进度 '+partial.step+'/3');
    }
    progress();
    status.textContent=partial.step===3?r.stamp+' · '+r.done:partial.step?r.items[r.steps[partial.step-1]][3]:r.task;
    tools.innerHTML=r.items.map(([name],i)=>'<button type="button" data-go="'+i+'">'+name+'</button>').join('')+
      (api.close?'<button type="button" data-exit>回营地</button>':'');
    const position={x:P(213,228)[0],y:P(213,228)[1]}, target={...position}, keys=new Set();
    let active=true, frame=0, prev=0, pending=-1, nearest=-1, orderKey='';
    function act(i){
      if(i===5){api.close?.();return;}
      const [,type,,value]=r.items[i];
      if(i===3) {api.goToy?.(value);return;}
      if(i===4) {api.goStudy?.(value);return;}
      const sound=id==='drum'?[150,265,380][i]:[270,360,490][i];
      api.sound?.(sound);
      const art=nodes[i].querySelector('.walk-object');
      if(art.animate&&!(window.matchMedia&&window.matchMedia('(prefers-reduced-motion: reduce)').matches)){
        art.animate([{transform:'translateY(0)'},{transform:'translateY(-4px)'},{transform:'translateY(0)'}],{duration:260});
      }
      if(partial.step===3){status.textContent=r.done;return;}
      const need=r.steps[partial.step];
      if(i!==need){status.textContent='先'+r.items[need][2]+'，再试这里。';return;}
      partial.played.add(i);partial.step++;
      art.innerHTML=itemArt(type,true);
      if(id==='timber'&&i===1)putColumn(true);
      if(id==='library')shelve(partial.step-1,true);
      if(id==='boat'&&i===1&&motion())art.animate([
        {scale:'1 .55'},{scale:'1 1.06',offset:.85},{scale:'1 1'}
      ],{duration:510,easing:'ease-out'});
      progress();status.textContent=partial.step===3?r.stamp+' · '+r.done:value;
      if(partial.step===3) api.finish?.(r.stamp,r.done);
    }
    function destination(i){
      const [x,y]=locations[i];target.x=x;target.y=y+13;pending=i;
    }
    function within(x,y){
      const dx=x-275,dy=y-190;
      return P(clamp((.27*dx+.87*dy)/.468,8,273),clamp((-.24*dx+.96*dy)/.468,8,273));
    }
    function world(e){
      const m=svg.getScreenCTM();
      if(!m)return null;
      const p=svg.createSVGPoint();p.x=e.clientX;p.y=e.clientY;
      const v=p.matrixTransform(m.inverse());return within(v.x,v.y);
    }
    function placeAvatar(el,x,y){
      el.setAttribute('transform','translate('+x.toFixed(2)+' '+y.toFixed(2)+')');
    }
    function setAvatarScale(){
      if(!api.immersive)return;
      const ratio=svg.getScreenCTM()?.a||1;
      svg.style.setProperty('--walk-avatar-scale',String(clamp(32/(27*ratio),.35,1)));
    }
    setAvatarScale();
    function render(){
      placeAvatar(guest,position.x,position.y);
      const order=locations.slice(0,r.items.length).map(([,y],i)=>[y,'prop'+i,nodes[i]]);
      order.push([position.y,'self',guest],...[...peers].map(([id,p])=>[p.y,id,p.el]));
      order.sort((a,b)=>a[0]-b[0]);
      const key=order.map(([,name])=>name).join('|');
      if(key!==orderKey){order.forEach(([,,node])=>layer.append(node));orderKey=key;}
      const dists=locations.map(([x,y])=>Math.hypot(x-position.x,y+10-position.y));
      const index=dists.indexOf(Math.min(...dists)), next=dists[index]<44?index:-1;
      if(next!==nearest){if(nearest>=0)nodes[nearest].classList.remove('walk-near');nearest=next;if(next>=0)nodes[next].classList.add('walk-near');}
    }
    function tick(t){
      if(!active)return;
      const dt=Math.min(.045,(t-(prev||t))/1000);prev=t;
      if(api.paused?.()){
        keys.clear();frame=requestAnimationFrame(tick);return;
      }
      const hx=Number(keys.has('ArrowRight')||keys.has('d'))-Number(keys.has('ArrowLeft')||keys.has('a'));
      const hy=Number(keys.has('ArrowDown')||keys.has('s'))-Number(keys.has('ArrowUp')||keys.has('w'));
      let changed=false;
      if(hx||hy){
        const norm=Math.hypot(hx,hy);
        [position.x,position.y]=within(position.x+hx*175*dt/norm,position.y+hy*175*dt/norm);
        target.x=position.x;target.y=position.y;pending=-1;changed=true;
      }else{
        const dx=target.x-position.x,dy=target.y-position.y,dist=Math.hypot(dx,dy);
        if(dist>0){const f=Math.min(1,dt*390/dist);position.x+=dx*f;position.y+=dy*f;changed=true;}
        if(pending>=0&&dist<4){const i=pending;pending=-1;act(i);if(!active)return;}
      }
      for(const peer of peers.values()){
        const f=1-Math.exp(-dt*13);
        peer.x+=(peer.tx-peer.x)*f;peer.y+=(peer.ty-peer.y)*f;
        placeAvatar(peer.el,peer.x,peer.y);
      }
      if(changed||peers.size)render();
      frame=requestAnimationFrame(tick);
    }
    render();frame=requestAnimationFrame(tick);
    const handlers=[];
    const on=(el,event,fn)=>{el.addEventListener(event,fn);handlers.push(()=>el.removeEventListener(event,fn));};
    on(svg,'pointermove',e=>{
      if(!api.immersive||api.paused?.()||pending>=0||e.pointerType==='touch')return;
      const hit=e.target.closest('[data-index]');
      const p=hit?locations[Number(hit.dataset.index)]:world(e);
      if(p){target.x=p[0];target.y=p[1]+(hit?10:0);}
    });
    on(svg,'pointerdown',e=>{
      if(e.button!==0)return;
      const hit=e.target.closest('[data-index]');
      stage.focus({preventScroll:true});e.preventDefault();
      if(hit){destination(Number(hit.dataset.index));return;}
      const p=world(e);if(p){[target.x,target.y]=p;pending=-1;}
    });
    on(svg,'click',e=>{
      // Native accessibility clicks do not always include a pointerdown.
      const hit=e.target.closest('[data-index]');if(hit&&e.detail===0)destination(Number(hit.dataset.index));
    });
    on(stage,'keydown',e=>{
      const k=e.key.length===1?e.key.toLowerCase():e.key;
      if(['ArrowUp','ArrowLeft','ArrowDown','ArrowRight','w','a','s','d'].includes(k)){keys.add(k);e.preventDefault();e.stopPropagation();}
      if(['Enter',' ','e'].includes(k)){
        const hit=e.target.closest('[data-index]');
        if(hit){destination(Number(hit.dataset.index));}
        else if(nearest>=0&&!e.repeat){act(nearest);}
        e.preventDefault();e.stopPropagation();
      }
    });
    on(window,'resize',setAvatarScale);
    on(window,'keyup',e=>keys.delete(e.key.length===1?e.key.toLowerCase():e.key));
    on(stage,'focusout',()=>keys.clear());
    on(window,'blur',()=>keys.clear());
    on(tools,'click',e=>{
      const b=e.target.closest('button');if(!b)return;
      if(b.hasAttribute('data-exit')){api.close?.();return;}
      destination(Number(b.dataset.go));stage.focus({preventScroll:true});
    });
    api.spatial?.({
      position:()=>({...position}),
      peers(players){
        const present=new Set();
        players.forEach(p=>{
          if(!Number.isFinite(p.rx)||!Number.isFinite(p.ry))return;
          present.add(p.id);
          const [x,y]=within(p.rx,p.ry);
          let peer=peers.get(p.id);
          if(!peer){
            const el=svgNode('g');
            el.classList.add('walk-guest','walk-peer');
            el.setAttribute('pointer-events','none');
            el.innerHTML=guestMarkup()+'<text class="walk-hat" x="0" y="-25"></text><text class="walk-name" x="8" y="13"></text>';
            el.querySelector('.walk-name').textContent=p.title;
            placeAvatar(el,x,y);
            peer={el,x,y};peers.set(p.id,peer);
          }
          peer.tx=x;peer.ty=y;
          peer.el.querySelector('.walk-hat').textContent=p.hat||'';
        });
        for(const [id,peer] of peers){
          if(present.has(id))continue;
          clearTimeout(bubbles.get(peer.el));bubbles.delete(peer.el);
          peer.el.remove();peers.delete(id);
        }
        render();
      },
      emote(value,id){
        const el=id?peers.get(id)?.el:guest;
        if(!el)return;
        const bubble=el.querySelector('.walk-emote');
        bubble.textContent=value;bubble.removeAttribute('hidden');
        clearTimeout(bubbles.get(el));
        bubbles.set(el,setTimeout(()=>{bubble.setAttribute('hidden','');bubbles.delete(el);},2100));
      }
    });
    return ()=>{
      active=false;cancelAnimationFrame(frame);handlers.forEach(off=>off());keys.clear();
      bubbles.forEach(clearTimeout);
    };
  }

  window.Walk={open};
})();
