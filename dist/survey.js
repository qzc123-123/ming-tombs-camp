// The hit areas follow four pairs in the original game illustration.
// Historical species and arrangement are described in the linked notes.
const stonePairs=[
  {id:'lion',name:'石狮',clue:'找一对鬃毛卷曲、前爪踏着石座的石兽。',sense:'卷鬃、宽口与稳稳撑在石座上的前爪',areas:[[250,304,58,66],[366,303,72,68]]},
  {id:'horse',name:'石马',clue:'找一对身形高挑、鬃毛顺着长颈落下的石兽。',sense:'修长的颈和细长的四肢',areas:[[231,250,77,58],[377,250,78,58]]},
  {id:'camel',name:'石骆驼',clue:'数一数，哪一对石兽背上各有两个突起？',sense:'两个驼峰勾出石骆驼的轮廓',areas:[[238,202,70,55],[376,201,75,56]]},
  {id:'elephant',name:'石象',clue:'最后找一对耳朵宽大、鼻尖卷起的石兽。',sense:'宽耳和卷鼻在远处也容易分辨',areas:[[242,144,78,59],[368,144,83,61]]}
];
const surveyScale=WORLD_W/800;

class SacredWaySurvey {
  constructor(tour){
    this.tour=tour;
    this.card=byId('surveyCard');this.prompt=this.card.querySelector('.survey-prompt');
    this.count=this.card.querySelector('.survey-count');this.dots=this.card.querySelector('.survey-dots');
    this.selection=null;this.current=-1;this.active=false;this.found=new Set();
    this.targets=stonePairs.flatMap((pair,index)=>pair.areas.map((area,side)=>{
      const [left,top,width,height]=area.map(n=>n*surveyScale);
      const el=document.createElement('button');
      el.type='button';el.className='survey-target';
      el.style.left=left+'px';el.style.top=top+'px';el.style.width=width+'px';el.style.height=height+'px';
      el.setAttribute('aria-label',(side?'道右':'道左')+'，第 '+(index+1)+' 组石兽');
      el.hidden=true;el.dataset.pair=pair.id;el.dataset.side=String(side);
      objects.append(el);
      const target={el,pair,index,side,x:left+width/2,y:top+height*.74};
      el.addEventListener('click',()=>this.select(target));
      return target;
    }));
  }
  begin(replay=false){
    if(this.active){
      this.updateCard();return;
    }
    this.active=true;this.replay=replay;this.selection=null;
    this.found=new Set(replay?[]:stonePairs.filter(pair=>this.tour.surveyHas?.(pair.id)).map(pair=>pair.id));
    if(this.found.size===stonePairs.length){
      this.finish();return;
    }
    this.current=stonePairs.findIndex(pair=>!this.found.has(pair.id));
    this.targets.forEach(t=>{t.el.hidden=false;});
    this.updateCard();
    this.tour.propSound?.(349,.075,.32);
  }
  stop(){
    this.active=false;this.selection=null;
    this.targets.forEach(t=>{t.el.hidden=true; t.el.classList.remove('survey-selected');});
    this.card.hidden=true;
  }
  updateCard(message){
    const pair=stonePairs[this.current];
    if(!pair)return;
    this.card.hidden=false;
    this.prompt.textContent=message||(this.selection?'再点神道另一侧相对的石兽。':pair.clue);
    this.count.textContent=this.found.size+' / '+stonePairs.length;
    this.dots.innerHTML=stonePairs.map(p=>'<i'+(this.found.has(p.id)?' class="survey-done"':'')+'></i>').join('');
    this.targets.forEach(t=>{
      t.el.classList.toggle('survey-selected',this.selection===t);
      t.el.classList.toggle('survey-recorded',this.found.has(t.pair.id));
    });
  }
  select(target){
    if(!this.active||this.tour.paused?.())return;
    if(this.found.has(target.pair.id)){
      this.tour.propSound?.(330,.04,.3);return;
    }
    if(this.selection&&this.selection.pair.id!==target.pair.id)this.selection=null;
    if(!this.selection){
      this.selection=target;this.updateCard();
      this.tour.pulse(target.x,target.y);this.tour.propSound?.(392,.09,.4);
      return;
    }
    if(this.selection===target){
      this.updateCard('第一尊已记下。沿着路向对面看看。');
      return;
    }
    const pair=target.pair;
    const a=this.selection;
    this.selection=null;this.found.add(pair.id);
    if(!this.replay)this.tour.surveyRemember?.(pair.id);
    this.drawConnection(a,target);
    this.tour.pulse(a.x,a.y);this.tour.pulse(target.x,target.y);
    this.tour.propSound?.(523,.105,.54);
    this.current=stonePairs.findIndex(p=>!this.found.has(p.id));
    if(this.current<0){this.finish();return;}
    this.updateCard(pair.name+'成对入册。'+stonePairs[this.current].clue);
  }
  drawConnection(a,b){
    if(matchMedia('(prefers-reduced-motion: reduce)').matches)return;
    const ns='http://www.w3.org/2000/svg';
    const overlay=document.createElementNS(ns,'svg');
    overlay.setAttribute('class','survey-arc');
    overlay.setAttribute('viewBox','0 0 '+WORLD_W+' '+WORLD_H);
    overlay.setAttribute('aria-hidden','true');
    const path=document.createElementNS(ns,'path');
    const center=(a.x+b.x)*.5, height=Math.max(a.y,b.y)+30;
    path.setAttribute('d','M'+a.x+' '+a.y+'Q'+center+' '+height+' '+b.x+' '+b.y);
    path.setAttribute('pathLength','1');overlay.append(path);
    effects.append(overlay);
    setTimeout(()=>overlay.remove(),1250);
  }
  nearby(){
    if(!this.active)return false;
    const {x,y}=this.tour.position, distance=t=>Math.hypot(t.x-x,t.y-y);
    const found=this.targets.filter(t=>distance(t)<72).sort((a,b)=>distance(a)-distance(b))[0];
    if(!found)return false;
    this.select(found);return true;
  }
  finish(){
    this.stop();
    if(!this.replay)this.tour.propFinish?.('step:stone','石兽守望','四对石兽已记入手札');
    else this.tour.propMessage?.('又找到四对石兽 · 石像生手札可随时翻看');
  }
}
