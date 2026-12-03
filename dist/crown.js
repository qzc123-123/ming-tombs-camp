const crownParts=[
  {
    id:'wings',label:'折角',x:28,y:50,
    detail:'冠后的两个折角单独编成，再插入冠身。折角的形状也是辨认翼善冠的一条线索。'
  },
  {
    id:'weave',label:'金丝',x:52,y:60,
    detail:'工匠用极细的金丝编出网状冠身。光能从网眼透过去，编织要同时顾及疏密与形状。'
  },
  {
    id:'ornament',label:'冠饰',x:47,y:38,
    detail:'实物后山饰有二龙戏珠。展柜画用简化的纹饰表示这个区域，可以打开故宫资料看局部图。'
  }
];
const crownCrop={x:42,y:125,w:175,h:144,imageWidth:800,imageHeight:533.333};
const crownSource='https://www.dpm.org.cn/Uploads/File/2020/04/15/u5e96e0b2c789d.pdf#page=15';
const crownExhibit='https://www.beijing.gov.cn/fuwu/bmfw/sy/jrts/202407/t20240710_3742034.html';

function showCrown(){
  open('artifact','<div class="overline">定陵出土 · 万历</div><h2>金翼善冠</h2>'+
    '<section class="crown-inspector">'+
      '<div class="crown-window" aria-label="金翼善冠的展柜插画">'+
        '<div class="crown-paint" role="img" aria-label="有金色冠饰和一对折角的冠"></div>'+
        crownParts.map((p,i)=>'<button type="button" class="crown-point" data-crown="'+p.id+'" style="left:'+p.x+'%;top:'+p.y+'%" aria-label="观察'+p.label+'">'+(i+1)+'</button>').join('')+
        '<div class="crown-lens" aria-hidden="true" hidden></div>'+
      '</div>'+
      '<div class="crown-notes">'+
        '<div class="crown-tools"><button class="btn" type="button" data-crown-lens aria-pressed="false">放大镜</button><span class="crown-count" aria-live="polite"></span></div>'+
        '<div class="crown-parts" aria-label="冠的细节">'+crownParts.map(p=>'<button class="btn" type="button" data-crown="'+p.id+'">'+p.label+'</button>').join('')+'</div>'+
        '<div class="record crown-detail" aria-live="polite"><b>先观察一处</b><p>点插画上的标记，也可以打开放大镜，移动鼠标看金丝。</p></div>'+
        '<a class="source" href="'+crownSource+'" target="_blank" rel="noopener">故宫博物院 · 金翼善冠局部图</a>'+
      '</div>'+
    '</section>'+
    actions(btn('study:dingling','考察地宫五室','btn primary'),
      '<a class="source" href="'+crownExhibit+'" target="_blank" rel="noopener">定陵博物馆展览资料</a>'),{wide:true});
  const root=content.querySelector('.crown-inspector');
  const windowScene=root.querySelector('.crown-window');
  const lens=root.querySelector('.crown-lens');
  const lensButton=root.querySelector('[data-crown-lens]');
  const count=root.querySelector('.crown-count');
  const detail=root.querySelector('.crown-detail');
  const seen=part=>profile.done.has('crown:'+part.id);
  let magnifying=false,selected=null;
  const update=()=>{
    const observed=crownParts.filter(seen).length;
    count.textContent=observed===crownParts.length?'灯下观冠 · 已入册':observed+' / '+crownParts.length;
    root.querySelectorAll('[data-crown]').forEach(el=>{
      const part=crownParts.find(p=>p.id===el.dataset.crown);
      el.classList.toggle('crown-seen',seen(part));
      el.classList.toggle('crown-selected',selected===part);
      el.setAttribute('aria-pressed',String(selected===part));
    });
  };
  const moveLens=point=>{
    if(!magnifying)return;
    const r=windowScene.getBoundingClientRect();
    const x=clamp(point.clientX-r.left,0,r.width),y=clamp(point.clientY-r.top,0,r.height);
    const scale=2.35*r.width/crownCrop.w;
    const focusX=crownCrop.x+x/r.width*crownCrop.w;
    const focusY=crownCrop.y+y/r.height*crownCrop.h;
    lens.hidden=false;
    lens.style.left=x+'px';lens.style.top=y+'px';
    lens.style.backgroundSize=(crownCrop.imageWidth*scale)+'px '+(crownCrop.imageHeight*scale)+'px';
    lens.style.backgroundPosition=(lens.clientWidth*.5-focusX*scale)+'px '+(lens.clientHeight*.5-focusY*scale)+'px';
  };
  lensButton.addEventListener('click',()=>{
    magnifying=!magnifying;
    lensButton.setAttribute('aria-pressed',String(magnifying));
    lens.hidden=true;
  });
  windowScene.addEventListener('pointermove',moveLens);
  windowScene.addEventListener('pointerleave',()=>{lens.hidden=true;});
  root.addEventListener('click',event=>{
    const button=event.target.closest('[data-crown]');
    if(!button)return;
    selected=crownParts.find(p=>p.id===button.dataset.crown);
    if(!selected)return;
    detail.querySelector('b').textContent=selected.label;
    detail.querySelector('p').textContent=selected.detail;
    if(!seen(selected)){
      profile.done.add('crown:'+selected.id);
      persist();
      tone(440,.07,.32);
    }
    if(crownParts.every(seen))unlock('crown:inspected','灯下观冠',false);
    update();
  });
  update();
}
