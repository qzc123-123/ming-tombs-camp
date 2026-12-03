(() => {
  'use strict';
  const catalog = {
    rub: ['碑亭拓纹','按住纸面来回擦拭，让云纹从墨色中显现。','墨里观云'],
    ball: ['林间蹴鞠','轻点场地瞄准，蹴鞠会向点中的方向滚动。将它送入红门。','一鞠入门'],
    fish: ['桥下听鱼','抛下鱼线，盯住浮标。等它被拖入水里，立刻提竿。','静候一尾'],
    music: ['山亭编钟','由低到高试敲钟，再按提示奏出四个音。','一曲山音'],
    roast: ['松风煮茶','炉火在变旺。等指针进入青色区间，及时离炉。','松风一盏'],
    garden: ['柏下花圃','依次轻点三株花苗浇水，每株喝两次水就会开花。','满圃春色'],
    search: ['林地寻纹','移动罗盘寻找埋藏的纹样，越近金环越亮。靠近后点一下。','寻纹有方'],
    slide: ['溪流泛舟','左右拖动小舟，顺着绿旗间的水道漂行。到潭边时跃入水中。','一跃清潭'],
    star: ['镜中观星','拖动镜头寻找金色星芒。将它移入镜心，再按“留影”。','夜识星芒'],
    theater: ['灯下影戏','拖动燕子依次飞过三盏亮起的花灯，演完一折春归。','掌上一折'],
    game: ['亭中弈趣','你执朱子，山亭客执墨子。轮流落子，横、竖或斜线连三即胜。','亭中对弈']
  };
  Object.keys(catalog).forEach(id => {
    const [title,hint,badge] = catalog[id];
    catalog[id] = Object.freeze({title,hint,badge});
  });
  const W=560, H=285, ink='#534932';
  const g=(x,y,art,scale=1)=>`<g transform="translate(${x} ${y}) scale(${scale})">${art}</g>`;
  const path=(d,fill,stroke='none',w=2,extra='')=>`<path d="${d}" fill="${fill}" stroke="${stroke}" stroke-width="${w}" stroke-linejoin="round" stroke-linecap="round" ${extra}/>`;
  const ellipse=(x,y,rx,ry,fill,stroke='none',w=2)=>`<ellipse cx="${x}" cy="${y}" rx="${rx}" ry="${ry}" fill="${fill}" stroke="${stroke}" stroke-width="${w}"/>`;
  const rect=(x,y,w,h,fill,rx=0,stroke='none',sw=2)=>`<rect x="${x}" y="${y}" width="${w}" height="${h}" rx="${rx}" fill="${fill}" stroke="${stroke}" stroke-width="${sw}"/>`;
  const txt=(x,y,str,color,size=16,extra='')=>`<text x="${x}" y="${y}" text-anchor="middle" font-size="${size}" font-weight="700" fill="${color}" ${extra}>${str}</text>`;
  const wrap=(id,art)=>`<g data-part="${id}">${art}</g>`;
  const clickArt=(id,name,art)=>`<g data-action="${id}" role="button" tabindex="0" aria-label="${name}">${art}</g>`;
  const cloud=path('M0 12Q3 6 12 9Q16 -2 24 3Q30 -6 41 5Q51 4 52 12Z','#fff7d7');
  const sprig=path('M0 0q0 -9 -5 -13q6 2 6 9q2 -12 9 -14q-3 8 -7 14q5 -5 10 -5q-5 6 -13 9Z','#649750');
  const tuft=(x,y,s=1)=>g(x,y,sprig,s);
  const flower=(x,y,s,color)=>g(x,y,Array.from({length:5},(_,i)=>`<g transform="rotate(${i*72})">${ellipse(0,-5,3.4,5.2,color,ink,.8)}</g>`).join('')+ellipse(0,0,3.4,3.4,'#f2bd4b'),s);
  const img=(name,width,x=0,y=0,anchor=1)=>{
    const size=gardenSpriteSizes[name];if(!size)return '';
    const height=width*size[1]/size[0];
    return `<image href="art/rebuild/${name}.webp" x="${x-width/2}" y="${y-height*anchor}" width="${width}" height="${height}"/>`;
  };
  const tree=img('pine',108);
  const stones=(x,y,s)=>g(x,y,img('rocks',35),s);
  const ripple=(x,y,s)=>g(x,y,path('M-24 0q9 4 24 1q11 -2 21 0','none','#c8dbca',1),s);
  const sky='',grass='',wood='',lake=path('M-500 128Q100 92 210 143T415 139Q497 125 1060 105V785H-500Z','#83afa5')+Array.from({length:27},(_,i)=>ripple((i*73)%560,147+(i*29)%136,i%3*.14+.5)).join('')+g(25,129,tree,.89)+g(520,113,tree,.68);
  const cloudMark=path('M-48 12Q-22 13 -25 -1Q-25 -14 -8 -13Q-3 -33 16 -25Q30 -22 26 -8Q48 -12 47 5Q47 16 32 16H4Q-8 16 -8 6Q-8 -3 3 -3Q12 -4 12 4','none','#efddaa',3.2);
  const coin=(x,y,s)=>g(x,y,ellipse(0,0,19,19,'#dbaa42','#755331',2.3)+ellipse(0,0,14,14,'none','#f8d87e',2)+rect(-5,-5,10,10,'#886c43',.5,'#724f31',1.5),s);
  const clamp=(v,min,max)=>Math.max(min,Math.min(max,v));
  const dist=(a,b)=>Math.hypot(a.x-b.x,a.y-b.y);
  let activeReceiver=null;
  function play(id,container,api={}) {
    if(!catalog[id]) throw new Error('Unknown toy: '+id);
    const shell=document.createElement('section');
    shell.className='toy-shell';
    shell.innerHTML='<div class="toy-view"><svg viewBox="0 0 560 285" preserveAspectRatio="xMidYMid meet" aria-label="'+catalog[id].title+'互动区"></svg></div><div class="toy-info"><p role="status"></p><div class="toy-actions"></div></div>';
    container.replaceChildren(shell);
    const view=shell.querySelector('.toy-view'),svg=view.firstChild,info=shell.querySelector('.toy-info'),message=info.querySelector('p'),buttons=info.lastChild;
    view.tabIndex=0;
    const cleanup=[],frameJobs=[];
    let running=true,awarded=false,frame=0,prev=performance.now();
    const c={
      share(action, data={}){api.broadcast?.({kind:'toy',room:id,action,nonce:Math.random().toString(36).slice(2,11),...data});},
      listen(fn){const seen=new Set();const receiver=e=>{if(!e||e.kind!=='toy'||e.room!==id||typeof e.nonce!=='string'||seen.has(e.nonce))return;seen.add(e.nonce);if(seen.size>128)seen.delete(seen.values().next().value);fn(e);};activeReceiver=receiver;cleanup.push(()=>{if(activeReceiver===receiver)activeReceiver=null;});},
      view,svg,draw(markup){
        const source=['rub','roast','game','music','theater'].includes(id)?'studio':'ground';
        const background=id==='star'?'<rect class="toy-backdrop" fill="#283c53"/>':`<image class="toy-backdrop" href="art/rebuild/${source}.webp" preserveAspectRatio="xMidYMid slice"/>`;
        svg.innerHTML=background+markup;resizeView();
      },
      part(part){return svg.querySelector('[data-part="'+part+'"]');},
      say(str){message.textContent=str;},
      sound(hz){api.sound?.(hz);},
      finish(str){c.say(str);info.dataset.done='yes';if(!awarded){awarded=true;api.finish?.(catalog[id].badge,str);}},
      on(el,name,callback){el.addEventListener(name,callback);cleanup.push(()=>el.removeEventListener(name,callback));},
      actions(entries){buttons.replaceChildren();Object.entries(entries).forEach(([label,fn])=>{const b=document.createElement('button');b.type='button';b.textContent=label;b.onclick=fn;buttons.append(b);});},
      tick(fn){frameJobs.push(fn);},
      point(e){const r=view.getBoundingClientRect(),s=Math.min(r.width/W,r.height/H);return{x:clamp((e.clientX-r.left-(r.width-W*s)/2)/s,0,W),y:clamp((e.clientY-r.top-(r.height-H*s)/2)/s,0,H)};},
      pointer(fn){let down=false;for(const kind of ['down','move','up','cancel']){
        c.on(view,'pointer'+kind,e=>{if(e.isPrimary===false)return;if(kind==='down'){down=true;view.setPointerCapture(e.pointerId);}if(kind==='cancel')down=false;fn(kind,c.point(e),down);if(kind==='up')down=false;});}},
      taps(fn){c.on(svg,'click',e=>{const target=e.target.closest('[data-action]');if(target)fn(target.dataset.action);});
        c.on(svg,'keydown',e=>{const target=e.target.closest('[data-action]');if(target&&[' ','Enter'].includes(e.key)){e.preventDefault();e.stopPropagation();fn(target.dataset.action);}});}
    };
    const pointer=document.createElement('i');pointer.className='toy-cursor';pointer.innerHTML=cursorSvg;view.append(pointer);
    c.on(view,'pointermove',event=>{const r=view.getBoundingClientRect();pointer.style.left=event.clientX-r.left+'px';pointer.style.top=event.clientY-r.top+'px';pointer.hidden=false;});
    c.on(view,'pointerleave',()=>pointer.hidden=true);
    function resizeView(){
      const r=view.getBoundingClientRect(),s=Math.min(r.width/W,r.height/H)||1;
      const width=r.width/s,height=r.height/s,x=(W-width)/2,y=(H-height)/2;
      svg.setAttribute('viewBox',[x,y,width,height].join(' '));
      const bg=svg.querySelector('.toy-backdrop');
      if(bg)for(const [key,value] of Object.entries({x,y,width,height}))bg.setAttribute(key,value);
      view.querySelectorAll('canvas').forEach(canvas=>Object.assign(canvas.style,{width:W*s+'px',height:H*s+'px',left:(r.width-W*s)/2+'px',top:(r.height-H*s)/2+'px'}));
    }
    const observer=new ResizeObserver(resizeView);observer.observe(view);cleanup.push(()=>observer.disconnect());
    c.say(catalog[id].hint);
    modes[id](c);
    const animate=now=>{if(!running)return;const dt=Math.min(.045,(now-prev)/1000);prev=now;if(!api.paused?.())frameJobs.forEach(fn=>fn(dt,now/1000));frame=requestAnimationFrame(animate);};
    if(frameJobs.length)frame=requestAnimationFrame(animate);
    return ()=>{running=false;cancelAnimationFrame(frame);cleanup.forEach(fn=>fn());shell.remove();};
  }
  const modes={};
  modes.rub=c=>{
    c.draw(ellipse(280,258,209,16,'#3e352a33')+img('tablet',420,280,253));
    const canvas=document.createElement('canvas');canvas.width=W*2;canvas.height=H*2;c.view.append(canvas);canvas.style.pointerEvents='none';const r=c.view.getBoundingClientRect(),fit=Math.min(r.width/W,r.height/H);Object.assign(canvas.style,{width:W*fit+'px',height:H*fit+'px',left:(r.width-W*fit)/2+'px',top:(r.height-H*fit)/2+'px'});const ctx=canvas.getContext('2d');ctx.scale(2,2);ctx.fillStyle='#eddbad';ctx.fillRect(111,89,338,141);
    ctx.fillStyle='#b7996b';let seed=9027;for(let i=0;i<3900;i++){seed=(Math.imul(seed,1664525)+1013904223)>>>0;const x=112+seed/4294967296*336;seed=(Math.imul(seed,1664525)+1013904223)>>>0;const y=90+seed/4294967296*139;ctx.globalAlpha=.07+(i%4)*.035;ctx.fillRect(x,y,.65,.4);}ctx.globalAlpha=1;
    ctx.globalCompositeOperation='destination-out';ctx.lineWidth=42;ctx.lineCap='round';
    const marked=new Set();let last=null;
    function erase(p){if(last){ctx.beginPath();ctx.moveTo(last.x,last.y);ctx.lineTo(p.x,p.y);ctx.stroke();}ctx.beginPath();ctx.arc(p.x,p.y,21,0,Math.PI*2);ctx.fill();const steps=last?Math.max(1,Math.ceil(dist(p,last)/8)):1;for(let i=1;i<=steps;i++){const at=last?{x:last.x+(p.x-last.x)*i/steps,y:last.y+(p.y-last.y)*i/steps}:p;for(let y=0;y<6;y++)for(let x=0;x<15;x++)if(dist(at,{x:122+x*22,y:101+y*23})<24)marked.add(y*15+x);}
      last=p;if(marked.size>=61){ctx.clearRect(0,0,W,H);c.finish('拓纹已成，云头与云尾都印在了纸上。');}else c.say('云纹渐显 · 已拓 '+Math.min(99,Math.round(marked.size/61*100))+'%');}
    c.pointer((type,p,down)=>{if(type==='down')last=null;if(down&&type!=='up')erase(p);if(type==='up'||type==='cancel')last=null;});
    let col=0;c.actions({'横拓一行':()=>{last=null;for(let x=116;x<451;x+=10)erase({x,y:105+col%4*36});col++;}});
  };
  const gate=g(409,77,path('M-4 7L13 -8H105L121 7L112 13H1Z','#da9c4a',ink,2)+rect(6,13,8,53,'#b64e38',2,ink)+rect(101,13,8,53,'#b64e38',2,ink)+path('M14 14h86v48H14Z','#799b76',ink,1)+Array.from({length:6},(_,i)=>path(`M${14+i*16} 14l-1 46`,'none','#b4c895',1.5)).join('')+path('M16 26h83M16 38h83M16 50h83','none','#b4c895',1.5));
  const ballArt=img('leatherball',28,0,0,.5);
  modes.ball=c=>{
    c.draw(grass+g(64,130,tree,.85)+path('M31 247L95 150L536 126L520 230Z','none','#e5ddac',2)+gate+wrap('ball',ellipse(1,12,15,5,'#627f4788')+ballArt));
    let pos={x:103,y:216},vel={x:0,y:0},won=false,angle=0,visitor=false;
    const show=()=>c.part('ball').setAttribute('transform',`translate(${pos.x} ${pos.y}) rotate(${angle})`);
    function kick(target,remote=false){visitor=remote;if(won){pos={x:103,y:216};won=false;}const d=dist(pos,target)||1,speed=Math.min(600,Math.max(65,d*2.65));vel={x:(target.x-pos.x)/d*speed,y:(target.y-pos.y)/d*speed};if(!remote)c.share('kick',{x:Math.round(pos.x),y:Math.round(pos.y),tx:Math.round(target.x),ty:Math.round(target.y)});c.sound(131);c.say('蹴鞠正在滚动，随时可再次点地调整方向。');}
    c.listen(e=>{if(e.action!=='kick'||![e.x,e.y,e.tx,e.ty].every(Number.isFinite))return;won=false;pos={x:clamp(e.x,14,546),y:clamp(e.y,119,267)};kick({x:clamp(e.tx,0,W),y:clamp(e.ty,0,H)},true);});
    c.pointer((type,p)=>{if(type==='down')kick(p);});c.actions({'朝球门踢':()=>kick({x:465,y:113})});show();
    c.tick(dt=>{if(won)return;pos.x+=vel.x*dt;pos.y+=vel.y*dt;angle+=vel.x*dt*.3;vel.x*=Math.exp(-1.30*dt);vel.y*=Math.exp(-1.30*dt);if(pos.x<14||pos.x>546){pos.x=clamp(pos.x,14,546);vel.x*=-.58;}if(pos.y<119||pos.y>267){pos.y=clamp(pos.y,119,267);vel.y*=-.5;}show();if(pos.x>425&&pos.x<510&&pos.y<=143){won=true;c.sound(523);if(visitor)c.say('同行者的蹴鞠进门了！');else c.finish('进门！红门前的小球为你赢得一枚游印。');}});
  };
  modes.fish=c=>{
    const bob=ellipse(0,10,18,3,'none','#e0f1d5',1.5)+path('M0-15V12','none',ink,1.7)+ellipse(0,0,4,7,'#e0bb60',ink,1)+path('M-4-1h8q0 7-4 8q-4-1-4-8Z','#ca6043',ink,1);
    c.draw(lake+path('M0 226L54 209L139 217L179 245L154 258H0Z','#b9b57d',ink)+path('M22 234Q63 130 177 109','none',ink,6)+path('M22 232Q70 133 176 108','none','#d3a650',3)+wrap('line','')+wrap('bob',bob)+wrap('catch',''));
    let phase='idle',elapsed=0,bite=0;const float=c.part('bob'),line=c.part('line');float.style.display='none';
    function cast(){phase='wait';elapsed=0;bite=1.6+Math.random()*1.5;float.style.display='';c.part('catch').innerHTML='';c.say('浮标轻晃时先等等，沉下去再提竿。');c.actions({'提竿':reel});}
    function reel(){if(phase==='idle'||phase==='caught'){cast();return;}if(phase==='bite'){phase='caught';float.style.display='none';line.innerHTML=path('M177 109q31 37 61 28','none','#535d4a',1);c.part('catch').innerHTML=g(253,139,path('M-16 0q15 -24 36 0q-19 19 -36 0L-30 10l2-21Z','#e6ab57',ink,2)+ellipse(13,-2,2,2,ink)+path('M-7-6q7 6-1 12','none','#a46d36',1.5));c.sound(659);c.finish('银鳞跃起，原来桥影底下藏着一尾小鱼。');}else{phase='idle';float.style.display='none';line.innerHTML='';c.say('水面刚起涟漪，鱼还没咬稳。再抛一竿吧。');}c.actions({'再抛一竿':cast});}
    c.actions({'抛竿':cast});c.pointer(type=>{if(type==='down')reel();});c.tick((dt,t)=>{if(!['wait','bite'].includes(phase))return;elapsed+=dt;if(phase==='wait'&&elapsed>bite){phase='bite';c.sound(349);c.say('浮标沉下去了！现在提竿。');}if(elapsed>bite+2.2){phase='idle';float.style.display='none';line.innerHTML='';c.say('鱼游远了。换个时机再试一次。');c.actions({'再抛一竿':cast});return;}const y=phase==='bite'?212+Math.sin(t*12)*4:187+Math.sin(t*3)*2.6;float.setAttribute('transform',`translate(327 ${y})`);line.innerHTML=path(`M177 109Q226 193 327 ${y-14}`,'none','#566557',1);});
  };
  modes.music=c=>{
    const labels=['宫','商','角','徵','羽'],notes=[262,294,330,392,440],tune=[0,2,1,4];let step=0;
    const bell=(i)=>{const x=102+i*89,s=1-i*.07;return clickArt(String(i),labels[i]+'钟',g(x,87,wrap('bell'+i,path('M0-17V4','none',ink,4)+ellipse(0,9,8,10,'none','#a87e3d',3)+path('M-15 16Q-31 29-29 66L-39 89Q-20 103 0 93Q20 103 39 89L29 66Q31 29 15 16Z','#c5a34e',ink,2.6)+path('M-26 37Q0 49 26 37M-27 60Q0 71 27 60M-34 85Q-22 94 0 84Q22 94 34 85','none','#736c3b',3)+[-1,1].map(side=>[0,1,2].map(j=>ellipse(side*14,35+j*13,3.5,3.5,'#ebce75','#7b743b',1.5)).join('')).join('')+txt(0,60,labels[i],ink,16)),s)+g(x,218,rect(-18,-15,36,27,'#f6e6bd',8,ink,1.4)+txt(0,4,labels[i],ink,15)));};
    c.draw(grass+path('M0 238Q238 193 560 224V285H0Z','#c1ac7c')+rect(43,71,12,168,'#956148',3,ink)+rect(505,71,12,168,'#956148',3,ink)+path('M30 57Q65 76 96 60H464Q502 75 532 57L518 83H43Z','#ae6349',ink,3)+[0,1,2,3,4].map(bell).join(''));
    function note(i,remote=false){if(!remote)c.share('strike',{note:i});c.sound(notes[i]);const b=c.part('bell'+i);b.classList.remove('toy-hit');void b.getBoundingClientRect();b.classList.add('toy-hit');if(remote)return;if(step===tune.length){c.say('自由合奏 · '+labels[i]);return;}if(i===tune[step])step++;else step=i===tune[0]?1:0;if(step===4)c.finish('四钟相应，一句山音完整收在游册里。');else c.say('钟谱「宫 · 角 · 商 · 羽」　下一音：'+labels[tune[step]]+'。');}
    c.listen(e=>{if(e.action==='strike'&&Number.isInteger(e.note)&&e.note>=0&&e.note<5)note(e.note,true);});
    c.say('轻敲青铜钟，跟着钟谱演奏「宫 · 角 · 商 · 羽」。');c.taps(value=>note(Number(value)));
  };
  modes.roast=c=>{
    const pot=path('M-51-26q-6-37 18-49q27-15 48-2q21 11 20 38','none',ink,6)+path('M-49-33q-16 9-38-9q3 18 27 36l23 9Z','#97835b',ink,3)+path('M38-32q31-19 31 1q-3 16-31 23','none',ink,8)+path('M-46-35Q0-49 42-34Q56-7 30 6Q0 19-37 6Q-56-7-46-35Z','#927c53',ink,3)+ellipse(-1,-34,40,9,'#ae9463',ink)+ellipse(-1,-38,23,5,'#c3a475',ink)+ellipse(-1,-44,6,5,'#866744',ink);
    c.draw(sky+path('M0 146Q144 120 264 141T560 131V285H0Z','#a3b876')+g(59,130,tree,.72)+rect(0,194,560,91,'#b59565')+path('M0 202Q170 192 331 205T560 201','none','#c7aa7b',3)+g(267,207,ellipse(0,11,87,12,'#8c794f')+rect(-54,-7,110,16,'#786c56',5,ink)+path('M-48-9l8-47h82l10 47Z','#9d856c',ink,2)+path('M-24-10q-2-28 24-29q21 0 25 29Z','#5e513f',ink,2)+wrap('fire',`<g class="toy-flame">${path('M-18-9q-3-10 3-13q3 5 8-13q9 7 8 14q8-7 10-11q10 13 5 23Z','#e88b43','#815535',1.4)}${path('M-8-10q1-8 8-13q1 6 8 13Z','#f7ce61')}</g>`)+g(0,-62,pot))+g(91,187,path('M-12 -2Q-2 -17 13 -4Q9 9-13 3Z','#718c55',ink,1.5)+path('M21 -7Q29 -23 41 -17Q44 -6 21 -5Z','#85995a',ink,1.5))+wrap('meter',rect(134,243,288,16,'#e3c591',8,ink)+rect(304,244,54,14,'#679f76',3)+wrap('needle',path('M-5-9L5-9L0-1Z','#9e4739',ink,1.5))+txt(106,256,'温','#584e38',13)+txt(449,256,'沸','#584e38',13)));
    let elapsed=0,on=true,value=0;const pin=c.part('needle');function pour(){if(!on){on=true;elapsed=0;c.actions({'离炉沏茶':pour});return;}if(value>=.595&&value<=.78){on=false;c.sound(440);c.finish('茶汤微沸，松风落盏。你得到了恰好的一杯。');c.actions({'再煮一盏':pour});}else{elapsed=0;c.say(value<.595?'水还温着，等指针进入青色区间。':'火势已过，添水重新煮一壶。');}}
    c.actions({'离炉沏茶':pour});c.pointer(type=>{if(type==='down')pour();});c.tick(dt=>{if(!on)return;elapsed+=dt;value=(1-Math.cos(elapsed*1.15))/2;pin.setAttribute('transform',`translate(${134+288*value} 243)`);});
  };
  modes.garden=c=>{
    const xs=[148,280,411],levels=[0,0,0],cols=['#edafab','#edc66a','#da95b5'];function plant(i){const l=levels[i],h=18+l*18;return ellipse(0,12,50,10,'#7c7450')+path('M-46 5Q-41 -4-34-4Q-23-12-9-8Q7-16 23-7Q37-8 46 5Q11 18-46 5Z','#9c7950',ink,2)+path(`M0 4q6 -20 0 -${h+4}`,'none','#566a41',3.5)+path(`M1 -${h*.4}q-15 1-24-17q18 -2 24 17M3 -${h*.55}q14 -18 25-13q-4 15-25 13Z`,'#78a35d','#576b41',1.5)+(l===2?flower(0,-h,2.1,cols[i]):ellipse(0,-h-2,4+l*2,5+l*3,l===1?cols[i]:'#9cba6f',ink,1));}
    c.draw(grass+path('M33 134L486 131L544 243L33 256Z','#cfa471',ink,2)+path('M44 146L478 143L522 233L47 243Z','#ae8c61',ink,1)+[0,1,2].map(i=>clickArt(''+i,'给第'+(i+1)+'株浇水',g(xs[i],211,rect(-55,-96,110,123,'transparent')+wrap('plant'+i,plant(i))))).join('')+wrap('drops',''));
    let left=0,target=0;c.taps(v=>{const i=Number(v);if(levels[i]>=2){c.say('这株已经开花了，去照顾旁边的花苗吧。');return;}levels[i]++;target=i;left=.6;c.part('plant'+i).innerHTML=plant(i);c.sound(262+levels[i]*70+i*42);const sum=levels.reduce((a,b)=>a+b,0);if(sum===6)c.finish('花圃一齐盛开。三株不同颜色的花都收到了水。');else c.say((levels[i]===2?'一朵花开了。':'花苗长高了。')+'已浇 '+sum+' / 6 次。');});c.tick(dt=>{if(left<=0)return;left-=dt;const t=(.6-left)/.6;c.part('drops').innerHTML=left<=0?'':g(xs[target],140+48*t,[-1,0,1].map((v,i)=>g(v*8,i%2*9,path('M0-7Q-6 1-2 3Q4 5 4 1Z','#a6dfde','#529593',.8))).join(''));});
  };
  modes.search=c=>{
    const pos={x:280,y:175},target={x:82+Math.random()*389,y:161+Math.random()*75};let found=false;
    c.draw(grass+path('M0 207Q125 142 237 164Q390 192 560 135V227Q422 253 258 217Q149 184 0 266Z','#d7c18b')+g(47,137,tree,.85)+g(490,122,tree,.65)+g(537,129,tree,.9)+stones(71,239,1.5)+stones(379,192,.7)+tuft(476,225,.8)+wrap('prize','')+wrap('compass',ellipse(0,0,31,31,'#c3a158',ink,2.4)+ellipse(0,0,25,25,'#eaddab',ink,1.5)+path('M0-23v5M23 0h-5M0 23v-5M-23 0h5','none','#7d7957',1.7)+wrap('arrow',path('M0-18l5 17l-5 4l-5-4Z','#a84d41',ink,1)+path('M0 18l5-17l-5 4l-5-4Z','#809880',ink,1))+ellipse(0,0,3,3,'#e3bd63',ink,1)+wrap('halo','')));
    const update=()=>{const d=dist(pos,target),angle=Math.atan2(target.x-pos.x,-(target.y-pos.y))*180/Math.PI;c.part('compass').setAttribute('transform',`translate(${pos.x} ${pos.y})`);c.part('arrow').setAttribute('transform',`rotate(${angle})`);c.part('halo').innerHTML=d<85?ellipse(0,0,35,35,'none',d<39?'#fff2ac':'#dbbf75',d<39?4:2):'';return d;};update();
    function take(){if(found)return;const d=update();if(d<38){found=true;c.part('compass').style.opacity='.4';c.part('prize').innerHTML=coin(target.x,target.y,1.65);c.sound(698);c.finish('泥土边露出一枚方孔纹饰，已记入游册。');}else c.say(d<85?'金环出现了，再向针尖方向挪一点。':'顺着朱红针尖寻找，靠近时会出现金环。');}
    c.pointer((type,p)=>{if(found||type==='cancel')return;pos.x=p.x;pos.y=p.y;update();if(type==='up')take();});
    c.actions({'循针探寻':()=>{if(found)return;pos.x+=(target.x-pos.x)*.43;pos.y+=(target.y-pos.y)*.43;take();}});
  };
  modes.slide=c=>{
    const banks=path('M0 0H140Q175 46 123 93T119 181Q134 226 82 285H0Z','#aab18a',ink,2)+path('M560 0H426Q376 52 425 104T439 193Q397 253 470 285H560Z','#aeb794',ink,2);
    const boat='<g transform="rotate(58)">'+img('skiff',66,0,0,.5)+'</g>';
    c.draw(rect(0,0,W,H,'#83afa5')+banks+g(67,101,tree,.88)+g(488,127,tree,1.2)+g(513,237,tree,.65)+stones(132,208,1.3)+stones(409,145,1.1)+Array.from({length:13},(_,i)=>ripple(148+i*33%264,12+i*41%265,.65)).join('')+wrap('flags','')+wrap('boat',boat)+wrap('splash',''));
    const centers=[230,324,266],by=202;let bx=279,gx=0,gy=-8,stage='ready',score=0;const place=()=>c.part('boat').setAttribute('transform',`translate(${bx} ${by})`);place();
    function drawGate(){const flag=path('M0 6v-32','none','#786242',2.6)+path('M0-26l18 6l-18 8Z','#548c62',ink,1.4)+ellipse(0,8,5,3,'#c6a369',ink,1);c.part('flags').innerHTML=g(centers[gx]-54,gy,flag)+g(centers[gx]+54,gy,flag)+path(`M${centers[gx]-47} ${gy+5}h94`,'none','#d3ebc1',1,'stroke-dasharray="3 7"');}
    function start(){gx=0;gy=6;score=0;stage='float';c.part('splash').innerHTML='';c.part('boat').style.display='';c.say('将舟头对准两面绿旗之间，错过的水门可以重试。');c.actions({'靠左':()=>steer(-26),'靠右':()=>steer(26)});}
    function steer(n){bx=clamp(bx+n,123,426);place();}
    function jump(){if(stage!=='jump')return;stage='done';c.part('boat').style.display='none';c.part('splash').innerHTML=g(bx,by,ellipse(0,4,37,10,'none','#ebf2d4',3)+ellipse(0,5,52,15,'none','#b6dfc9',2)+path('M-27 1l-6-14l11 6l-3-18l12 15l6-21l9 17l9-22l1 23l17-12l-7 19Z','#c8ede1','#8ccbbe',1.5));c.sound(523);c.finish('穿过三道水门，轻舟到潭，一跃入水！');c.actions({'再漂一次':start});}
    c.actions({'放舟':start});c.pointer((type,p,down)=>{if(type==='down'&&stage==='ready'){start();return;}if(type==='down'&&stage==='jump'){jump();return;}if(down&&stage==='float'){bx=clamp(p.x,123,426);place();}});
    c.tick(dt=>{if(stage!=='float')return;gy+=dt*90;drawGate();if(gy<by)return;if(Math.abs(bx-centers[gx])<=54){gx++;score++;c.sound(262+gx*70);c.say('水门 '+score+' / 3，向下一面绿旗漂去。');}else{c.say('擦过了水门，调整位置再来。');}gy=-8;if(gx===3){stage='jump';c.part('flags').innerHTML='';c.say('水流放缓，前方就是清潭。');c.actions({'跃入清潭':jump});}});
  };
  const sparkle=(x,y,s,col)=>g(x,y,path('M0-9L2-2L9 0L2 2L0 9L-2 2L-9 0L-2-2Z',col),s);
  modes.star=c=>{
    const target={x:145+Math.random()*260,y:65+Math.random()*74},pos={x:280,y:150};
    const night=rect(0,0,W,H,'#283c53')+Array.from({length:83},(_,i)=>ellipse(12+(i*115.123)%538,9+(i*73.747)%206,.75+(i%3)*.35,.75+(i%3)*.35,i%4?'#e3d9b0':'#bed6db')).join('')+path('M0 245l64-60l35 16l53-61l34 24l25-17l71 65l40-26l31 13l57-61l25 23l41-7l84 66v65H0Z','#314e55')+path('M0 245q111-24 201 4t188-3q94-22 171-8v47H0Z','#263e43');
    c.draw(night+sparkle(target.x,target.y,1.1,'#ffe191')+g(50,273,tree,.75)+wrap('scope',ellipse(0,0,44,44,'#b6e7de25','#b29962',5)+ellipse(0,0,38,38,'none','#e4d9ab',1.3)+path('M-13 0h7M6 0h7M0-13v7M0 6v7','none','#f5edba',1.5)));
    const place=()=>c.part('scope').setAttribute('transform',`translate(${pos.x} ${pos.y})`);place();
    function capture(){if(dist(pos,target)<23){c.sound(784);c.finish('镜心的金芒清晰可辨，星图已收入游册。');}else c.say('镜心偏离金芒，向星光最亮处移动。');}
    c.pointer((type,p,down)=>{if(down){pos.x=p.x;pos.y=p.y;place();}if(type==='up')capture();});c.actions({'微调镜头':()=>{pos.x+=(target.x-pos.x)*.42;pos.y+=(target.y-pos.y)*.42;place();},'留影':capture});
  };
  const lantern=g(0,0,path('M0-23v9','none',ink,1.5)+ellipse(0,0,15,13,'#db9545',ink,1.7)+path('M-8-10q-6 10 0 21M8-10q5 12 0 21','none','#bb673a',1.6)+rect(-8,-14,16,3,'#bf9a50',1,ink,1)+rect(-7,11,14,3,'#ab8b44',1,ink,1)+path('M0 14v10','none','#b57a3f',2));
  modes.theater=c=>{
    const screen=rect(0,0,W,H,'#7c3d33')+rect(34,22,492,240,'#efd294',6,ink,3)+rect(45,32,470,218,'#edcc88',1,'#c29d60',2)+path('M45 207q49-20 86-6q91-56 144-22q45 21 87 8q81-32 153-13v76H45Z','#c2a36a')+path('M45 226q84-28 172-7t149-2q87-24 149-9v42H45Z','#ad895b')+[0,1,2,3].map(i=>path(`M${54+i*136} 32v17`,'none','#9d804f',1.6)).join('')+path('M0 0H560V22Q470 55 421 20Q336 54 278 20Q208 55 141 20Q73 57 0 23Z','#a94f3c',ink,2.5);
    const swallow=path('M-26 2Q-9-3 2-1Q-8-11-1-25Q7-11 18-8Q23-17 29-13Q32-11 32-8L40-6L31-4Q28 5 16 5Q5 13-5 9L-25 19L-15 7Z','#4e4538','#503f30',2)+path('M-4-20Q2-10 11-7','none','#c69d64',1.7)+ellipse(27,-10,1.1,1.1,'#f3d995');
    const marks=[{x:142,y:150},{x:278,y:95},{x:421,y:139}],pos={x:77,y:168};let index=0;
    c.draw(screen+wrap('lamps','')+wrap('sil',path('M2 5L-15 138','none','#71583e',1.8)+swallow));
    function draw(){c.part('lamps').innerHTML=marks.map((p,i)=>g(p.x,p.y,(i===index?ellipse(0,0,28,28,'#f8e2a8cc','#d8aa60',1.4):'')+`<g opacity="${i>index?.4:1}">${lantern}</g>`)).join('');c.part('sil').setAttribute('transform',`translate(${pos.x} ${pos.y})`);}
    function move(p){pos.x=clamp(p.x,47,512);pos.y=clamp(p.y,40,226);if(index<3&&dist(pos,marks[index])<30){index++;c.sound(280+index*90);if(index===3)c.finish('三灯亮起，燕子归巢。《春归》演完了。');else c.say('点亮了第 '+index+' 盏灯，向亮起的花灯飞去。');}draw();}
    c.pointer((type,p,down)=>{if(down)move(p);});c.actions({'牵动影杆':()=>{if(index<3){const target=marks[index];move({x:pos.x+(target.x-pos.x)*.53,y:pos.y+(target.y-pos.y)*.53});}}});draw();
  };
  modes.game=c=>{
    const wins=[[0,1,2],[3,4,5],[6,7,8],[0,3,6],[1,4,7],[2,5,8],[0,4,8],[2,4,6]],xy=i=>({x:201+(i%3)*79,y:64+Math.floor(i/3)*79});
    const board=wood+rect(140,12,280,261,'#c49664',14,ink,3)+rect(150,21,260,242,'#e1c18b',8,'#9c784c')+[0,1,2].map(i=>path(`M201 ${64+i*79}h158M${201+i*79} 64v158`,'none','#886d45',2)).join('')+path('M201 64l158 158M359 64L201 222','none','#aa895a',1.2)+g(72,87,ellipse(0,4,40,13,'#714c37',ink,2)+ellipse(0,0,39,10,'#b67d4f',ink,2)+[-1,0,1].map((a)=>ellipse(a*15,-3+(a%2)*2,8,4,'#b9553f',ink,1)).join(''))+g(493,196,ellipse(0,4,39,12,'#714c37',ink,2)+ellipse(0,0,37,10,'#b67d4f',ink,2)+[-1,0,1].map(a=>ellipse(a*14,-3,8,4,'#465244',ink,1)).join(''));
    let cells=[],ended=false,turn='red';
    const line=color=>wins.find(row=>row.every(i=>cells[i]===color));
    function render(){c.draw(board+cells.map((v,i)=>{const {x,y}=xy(i);const stone=v?ellipse(1,4,19,17,'#987849')+ellipse(0,0,19,17,v==='red'?'#bb6247':'#526053',ink,2)+ellipse(-4,-5,8,3,v==='red'?'#d18866':'#738170') : ellipse(0,0,4,4,'#806844');return clickArt(''+i,'第'+(Math.floor(i/3)+1)+'行第'+(i%3+1)+'列',g(x,y,rect(-29,-29,58,58,'transparent')+stone));}).join(''));}
    function start(){cells=Array(9).fill('');ended=false;turn='red';render();c.say(catalog.game.hint);c.actions({'重开棋局':start});}
    const free=()=>cells.map((v,i)=>v?-1:i).filter(i=>i>=0);
    function check(color){if(line(color)){ended=true;if(color==='red'){c.sound(587);c.finish('朱子三枚连成一线，你赢得了这盘棋。');}else c.say('墨子连成一线。重开棋局，再试试封住对手的两子。');}else if(!free().length){ended=true;c.finish('九子落定，双方和棋，同记一枚对弈游印。');}return ended;}
    function trial(color){return free().find(i=>{cells[i]=color;const win=line(color);cells[i]='';return !!win;});}
    let timer=0;c.taps(val=>{const i=+val;if(ended){start();return;}if(turn!=='red'||cells[i])return;cells[i]='red';c.sound(294);render();if(check('red'))return;turn='black';timer=.48;c.say('山亭客正在看棋。');});
    c.tick(dt=>{if(turn!=='black'||ended)return;timer-=dt;if(timer>0)return;const options=free(),i=trial('black')??trial('red')??options[Math.floor(Math.random()*options.length)];cells[i]='black';render();if(check('black'))return;turn='red';c.say('墨子已落，轮到你落朱子。');});start();
  };
  window.Toys=Object.freeze({catalog:Object.freeze(catalog),play,receive:event=>activeReceiver?.(event)});
})();
