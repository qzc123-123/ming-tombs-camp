/* The torch and the stone-door exhibit share a single spatial scene. */
const Lantern=(()=>{
  const lampStand={x:.22,y:.785};
  const modelSpot={x:.50,y:.735};
  const clues=[
    {id:'arch',x:.26,y:.245,name:'拱券接缝',note:'定陵由五座券顶殿室相连。券石沿弧线一块块合拢，荷载传向两侧墙体。'},
    {id:'knocker',x:.587,y:.558,name:'门上铺首',note:'定陵的前、中、后三室使用汉白玉石门。铺首是衔住门环的构件。'},
    {id:'brace',x:.73,y:.58,name:'自来石剖面',note:'石门闭合时，门后的石条向门扇倾斜，撑住石门。这块石条称为自来石。'}
  ];
  const pins=[...clues,{...modelSpot,id:'model',name:'石门演示模型'}];
  const directions=new Map([
    ['ArrowLeft',[-1,0]],['a',[-1,0]],['ArrowRight',[1,0]],['d',[1,0]],
    ['ArrowUp',[0,-1]],['w',[0,-1]],['ArrowDown',[0,1]],['s',[0,1]]
  ]);
  const symbols={
    arch:'<path d="M4 15v-2a8 8 0 0 1 16 0v2M8 12v-1a4 4 0 0 1 8 0v1M12 5v3M5 9l3 2m11-2-3 2"/>',
    knocker:'<path d="M6 9l2-5 4 2 4-2 2 5-4 3h-4z"/><circle cx="12" cy="15" r="4"/>',
    brace:'<path d="M5 5h4v14H5zM11 18l6-10 3 2-5 8m-12 2h18"/>',
    model:'<path d="M5 19V9a7 7 0 0 1 14 0v10m-14 0h14m-7-14v14m-5-6h2m6 0h2"/>'
  };
  const symbol=id=>'<svg viewBox="0 0 24 24" aria-hidden="true" fill="none" stroke="currentColor" stroke-width="1.5" stroke-linecap="round" stroke-linejoin="round">'+symbols[id]+'</svg>';
  const axis=(min,max,v)=>Math.max(min,Math.min(max,v));
  const distance=(a,b)=>Math.hypot((a.x-b.x)*1.5,a.y-b.y);
  const place=(el,p)=>{
    el.style.left=p.x*100+'%';
    el.style.top=p.y*100+'%';
  };
  const lampArt='<span class="lamp-ring"></span><span class="lamp-metal"></span><span class="lamp-window"></span>';

  function open(container,api){
    const stage=document.createElement('section');
    stage.className='lantern-stage';
    stage.tabIndex=0;
    stage.setAttribute('aria-label','持灯观察定陵石门展陈');
    stage.setAttribute('aria-describedby','lanternInstruction');
    stage.innerHTML=`
      <div class="lantern-scene">
        <img class="lantern-image lantern-base" src="art/lantern-vault.webp" alt="" draggable="false">
        <img class="lantern-image lantern-reveal" src="art/lantern-vault.webp" alt="" draggable="false">
        <div class="lantern-warmth" aria-hidden="true"></div>
        <div class="lantern-guests" aria-hidden="true"></div>
        <button type="button" class="lantern-take" aria-label="提起手灯">
          <span class="lamp-icon" aria-hidden="true">${lampArt}</span><span>提起手灯</span>
        </button>
        <div class="lantern-marker-layer">
          ${pins.map(({id,name})=>'<button type="button" class="lantern-pin" data-clue="'+id+'" aria-label="'+name+'" disabled>'+symbol(id)+'<span>'+name+'</span></button>').join('')}
        </div>
        <div class="lantern-carried" aria-hidden="true"><span class="lamp-icon">${lampArt}</span></div>
      </div>
      <div class="lantern-caption" id="lanternInstruction">
        <span class="lantern-count"></span>
        <p role="status"></p>
      </div>
      <section class="lantern-model" aria-label="石门演示模型" hidden>
        <div class="lantern-model-inner">
          <div class="lantern-model-heading"><h2>石门演示模型</h2><button type="button" class="lantern-model-close" aria-label="返回暗廊">×</button></div>
          <div class="lantern-diagram" role="img" aria-label="定陵石门侧剖面示意，门后的自来石随石门闭合而倾斜">
            <div class="lantern-floor"></div><div class="lantern-gate-slab"></div><div class="lantern-brace"></div>
            <span class="lantern-slab-label">门扇</span><span class="lantern-brace-label">自来石</span>
          </div>
          <p class="lantern-model-note" role="status">合上模型门，观察门后的石条。</p>
          <div class="lantern-model-actions"><button type="button" class="lantern-lever">合上模型门</button><a href="https://www.dpm.org.cn/court/system/236405.html" target="_blank" rel="noopener">故宫博物院 · 定陵</a></div>
        </div>
      </section>`;
    container.append(stage);
    const scene=stage.querySelector('.lantern-scene');
    const carried=stage.querySelector('.lantern-carried');
    const take=stage.querySelector('.lantern-take');
    const caption=stage.querySelector('.lantern-caption');
    const count=caption.querySelector('.lantern-count'), status=caption.querySelector('p');
    const model=stage.querySelector('.lantern-model');
    const diagram=model.querySelector('.lantern-diagram');
    const lever=model.querySelector('.lantern-lever');
    const modelNote=model.querySelector('.lantern-model-note');
    const guests=stage.querySelector('.lantern-guests');
    const buttons=[...stage.querySelectorAll('.lantern-pin')];
    const found=new Set(clues.filter(clue=>api.saved?.(clue.id)).map(clue=>clue.id));
    const peerNodes=new Map(), keys=new Set();
    const aim={...lampStand}, target={...aim};
    const lowMotion=matchMedia('(prefers-reduced-motion: reduce)');
    let holding=false, modelClosed=false, frame=0, previous=0;
    const eventScope=new AbortController();
    const on=(node,type,fn)=>node.addEventListener(type,fn,{signal:eventScope.signal});
    const allFound=()=>found.size===clues.length;
    const updateCount=()=>{count.textContent='观察 '+found.size+' / '+clues.length;};
    const guide=()=>allFound()?'把灯移到门槛处，打开石门模型。':'移动鼠标，或用方向键移灯。照到标记时点击或按 E。';
    const lit=pin=>holding&&distance(aim,pin)<.145&&(pin.id!=='model'||allFound());
    place(take,lampStand);
    buttons.forEach((button,i)=>{
      place(button,pins[i]);
      button.dataset.found=String(found.has(pins[i].id));
    });
    updateCount();
    status.textContent='提起手灯，沿定陵的石廊观察三处构件。';

    function render(){
      scene.style.setProperty('--lamp-x',aim.x*100+'%');
      scene.style.setProperty('--lamp-y',aim.y*100+'%');
      place(carried,aim);
      buttons.forEach((button,i)=>{
        const disabled=!lit(pins[i]);
        if(button.disabled!==disabled)button.disabled=disabled;
      });
    }
    function pickUp(){
      if(holding)return;
      holding=true;
      stage.classList.add('holding-lantern');
      take.hidden=true;
      status.textContent=guide();
      api.sound?.(294,.09,.48);
      render();
    }
    function showModel(){
      model.hidden=false;
      scene.inert=true;
      keys.clear();
      lever.focus({preventScroll:true});
    }
    function closeModel(){
      model.hidden=true;
      scene.inert=false;
      stage.focus({preventScroll:true});
    }
    function inspect(id){
      const pin=pins.find(p=>p.id===id);
      if(!pin||!lit(pin))return;
      if(id==='model'){showModel();return;}
      const fresh=!found.has(id);
      found.add(id);
      if(fresh)api.observe?.(id);
      updateCount();
      status.textContent=pin.note+(fresh&&allFound()?' 去门槛查看石门模型。':'');
      api.sound?.(fresh?440+found.size*58:392,.09,.55);
      const el=buttons[pins.indexOf(pin)];
      el.dataset.found='true';
      if(!lowMotion.matches){
        el.getAnimations().forEach(animation=>animation.cancel());
        el.animate([{scale:'.8'},{scale:'1.14',offset:.42},{scale:'1'}],{duration:345,easing:'ease-out'});
      }
      render();
    }
    function tick(now){
      const dt=Math.min(.056,(now-(previous||now))/1000);
      previous=now;
      const paused=api.paused?.()||!model.hidden;
      if(paused)keys.clear();
      if(holding&&!paused){
        for(const key of keys){
          const [dx,dy]=directions.get(key);
          target.x=axis(.035,.965,target.x+dx*.49*dt);
          target.y=axis(.14,.86,target.y+dy*.69*dt);
        }
        if(Math.abs(target.x-aim.x)+Math.abs(target.y-aim.y)>.00015){
          const blend=lowMotion.matches?1:1-Math.exp(-dt*19);
          aim.x+=(target.x-aim.x)*blend;
          aim.y+=(target.y-aim.y)*blend;
          render();
        }
      }
      frame=requestAnimationFrame(tick);
    }
    frame=requestAnimationFrame(tick);

    on(take,'click',()=>{
      stage.focus({preventScroll:true});
      pickUp();
    });
    on(stage,'pointermove',e=>{
      if(!holding||api.paused?.()||!model.hidden)return;
      const box=scene.getBoundingClientRect();
      target.x=axis(.035,.965,(e.clientX-box.left)/box.width);
      target.y=axis(.14,.86,(e.clientY-box.top)/box.height);
    });
    on(scene,'click',e=>{
      const button=e.target.closest('[data-clue]');
      if(!button||api.paused?.())return;
      stage.focus({preventScroll:true});
      inspect(button.dataset.clue);
    });
    on(stage,'keydown',e=>{
      if(!model.hidden){
        if(e.key==='Escape'){e.preventDefault();e.stopPropagation();closeModel();}
        return;
      }
      const k=e.key.length===1?e.key.toLowerCase():e.key;
      if(directions.has(k)){
        keys.add(k);e.preventDefault();e.stopPropagation();return;
      }
      if(k!=='e'&&k!=='Enter'&&k!==' ')return;
      if(e.target!==stage&&k!=='e')return;
      e.preventDefault();e.stopPropagation();
      if(e.repeat||api.paused?.())return;
      if(!holding){pickUp();return;}
      const nearest=pins.filter(lit).sort((a,b)=>distance(aim,a)-distance(aim,b))[0];
      if(nearest)inspect(nearest.id);
    });
    on(window,'keyup',e=>keys.delete(e.key.length===1?e.key.toLowerCase():e.key));
    on(window,'blur',()=>keys.clear());
    on(stage,'focusout',()=>keys.clear());
    on(model.querySelector('.lantern-model-close'),'click',closeModel);
    on(lever,'click',()=>{
      modelClosed=!modelClosed;
      diagram.classList.toggle('latched',modelClosed);
      lever.textContent=modelClosed?'重置模型':'合上模型门';
      modelNote.textContent=modelClosed?'门后的自来石倾斜顶住门扇。定陵石门背面的凸部用于承托这块石条。':'合上模型门，观察门后的石条。';
      api.sound?.(modelClosed?196:261.63,.16,.53);
      if(modelClosed)api.finish?.('持灯识券');
    });
    api.spatial?.({
      position:()=>holding?{x:aim.x*650,y:aim.y*360}:null,
      peers(players){
        const present=new Set();
        for(const p of players){
          if(!Number.isFinite(p.rx)||!Number.isFinite(p.ry))continue;
          present.add(p.id);
          let light=peerNodes.get(p.id);
          if(!light){
            light=document.createElement('div');
            light.className='lantern-guest';
            light.innerHTML='<i></i><small></small>';
            guests.append(light);peerNodes.set(p.id,light);
          }
          place(light,{x:p.rx/650,y:p.ry/360});
          light.querySelector('small').textContent=p.title;
        }
        for(const [id,light] of peerNodes){
          if(present.has(id))continue;
          light.remove();peerNodes.delete(id);
        }
      },
      emote(value,id){
        if(!id){api.notify?.(value);return;}
        const light=peerNodes.get(id);
        if(!light)return;
        light.querySelector('.lantern-emote')?.remove();
        const emote=document.createElement('span');
        emote.className='lantern-emote';emote.textContent=value;
        light.append(emote);
        if(lowMotion.matches){setTimeout(()=>emote.remove(),1550);return;}
        emote.animate([{opacity:1,translate:'0 0'},{opacity:0,translate:'0 -14px'}],1550).finished.then(()=>emote.remove());
      }
    });
    render();
    return ()=>{eventScope.abort();cancelAnimationFrame(frame);};
  }
  return {open};
})();
