class ActivityStage {
  constructor(container,back,world) {
    this.container=container;
    this.back=back;
    this.world=world;
    this.stack=[];
    this.focusBefore=null;
  }
  get current(){return this.stack.at(-1);}
  push(kind,id,title,returnLabel,mount) {
    const previous=this.current;
    if(!previous){
      this.focusBefore=document.activeElement;
      this.world.inert=true;
      this.container.hidden=false;
    }else{
      previous.node.hidden=true;
    }
    const node=document.createElement('section');
    node.className='activity-space';
    node.dataset.kind=kind;
    node.setAttribute('aria-label',title);
    node.innerHTML='<div class="activity-picture"></div><p class="activity-entry" aria-hidden="true"></p>';
    node.querySelector('.activity-entry').textContent=title;
    const entry={key:kind+':'+id,node,returnLabel};
    this.stack.push(entry);
    this.container.append(node);
    this.update();
    try{
      entry.cleanup=mount(node.querySelector('.activity-picture'),entry);
    }catch(error){
      this.pop();
      throw error;
    }
    this.focus(entry);
  }
  update(){
    const entry=this.current;
    this.container.hidden=!entry;
    this.back.hidden=!entry;
    this.world.inert=!!entry;
    if(entry){
      this.container.dataset.kind=entry.node.dataset.kind;
      this.back.querySelector('span').textContent=entry.returnLabel;
    }else{
      delete this.container.dataset.kind;
    }
  }
  focus(entry){
    (entry.node.querySelector('.walk-stage,.lantern-stage,.folk-view canvas,.toy-view')||this.back).focus({preventScroll:true});
  }
  pop({restoreFocus=true}={}){
    const entry=this.stack.pop();
    if(!entry)return;
    entry.cleanup?.();
    entry.node.remove();
    const prior=this.current;
    if(prior)prior.node.hidden=false;
    this.update();
    if(restoreFocus){
      if(prior)this.focus(prior);
      else if(this.focusBefore?.isConnected)this.focusBefore.focus({preventScroll:true});
    }
    if(!prior)this.focusBefore=null;
  }
  clear(){
    this.stack.splice(0).reverse().forEach(entry=>{
      entry.cleanup?.();
      entry.node.remove();
    });
    this.focusBefore=null;
    this.update();
  }
}
