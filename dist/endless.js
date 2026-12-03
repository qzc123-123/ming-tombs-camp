const atlasOrigins={sacred:{x:0,y:0},chang:{x:3072,y:-1536},ding:{x:6144,y:-512}};
const meadowSize=768;
const terrainSeed=(x,y,salt=0)=>{
  let n=Math.imul(x,374761393)^Math.imul(y,668265263)^Math.imul(salt+31,1274126177);
  n=Math.imul(n^(n>>>13),1274126177);
  return ((n^(n>>>16))>>>0)/4294967296;
};

class EndlessLandscape {
  constructor(tour){
    this.tour=tour;this.tiles=new Map();this.landmarks=new Map();this.activeObjects=[];
    this.canvas=document.createElement('canvas');this.canvas.className='endless-landscape';
    this.canvas.setAttribute('aria-hidden','true');stage.prepend(this.canvas);
    this.ctx=this.canvas.getContext('2d',{alpha:false});
    this.canopy=document.createElement('canvas');this.canopy.className='endless-canopy';
    this.canopy.setAttribute('aria-hidden','true');stage.append(this.canopy);
    this.foreground=this.canopy.getContext('2d');
    this.width=0;this.height=0;this.density=0;this.tileKey='';
    for(const [id,origin] of Object.entries(atlasOrigins)){
      const img=new Image();img.src='art/'+id+'.webp';
      img.onload=()=>{
        const layer=document.createElement('canvas');layer.width=1536;layer.height=1024;
        const c=layer.getContext('2d');c.drawImage(img,0,0);
        c.globalCompositeOperation='destination-out';
        const fade=60;
        const gradients=[
          [0,0,fade,0,0,0,fade,1024],[1536,0,1536-fade,0,1536-fade,0,fade,1024],
          [0,0,0,fade,0,0,1536,fade],[0,1024,0,1024-fade,0,1024-fade,1536,fade]
        ];
        for(const [x1,y1,x2,y2,x,y,w,h] of gradients){
          const g=c.createLinearGradient(x1,y1,x2,y2);g.addColorStop(0,'#000');g.addColorStop(1,'transparent');
          c.fillStyle=g;c.fillRect(x,y,w,h);
        }
        this.landmarks.set(id,{layer,...origin});
      };
    }
  }
  origin(){return atlasOrigins[this.tour.scene];}
  globalPosition(){
    const o=this.origin();return {x:o.x+this.tour.position.x,y:o.y+this.tour.position.y};
  }
  resize(){
    const {w,h}=this.tour.screen(),d=Math.min(2,devicePixelRatio||1);
    if(this.width===w&&this.height===h&&this.density===d)return;
    this.width=w;this.height=h;this.density=d;
    this.canvas.width=Math.round(w*d);this.canvas.height=Math.round(h*d);
    this.canvas.style.width=w+'px';this.canvas.style.height=h+'px';
    this.canopy.width=this.canvas.width;this.canopy.height=this.canvas.height;
    this.canopy.style.width=w+'px';this.canopy.style.height=h+'px';
  }
  tile(cx,cy){
    const key=cx+','+cy;
    if(this.tiles.has(key)){
      const value=this.tiles.get(key);this.tiles.delete(key);this.tiles.set(key,value);return value;
    }
    const tile=document.createElement('canvas');tile.width=meadowSize;tile.height=meadowSize;
    const c=tile.getContext('2d');
    c.fillStyle='#afc367';c.fillRect(0,0,meadowSize,meadowSize);
    for(let i=0;i<36;i++){
      const x=140+terrainSeed(cx,cy,i*3)*(meadowSize-280),y=140+terrainSeed(cx,cy,i*3+1)*(meadowSize-280);
      c.fillStyle=i%3?'#a9bf62':'#b7c96e';
      c.beginPath();c.ellipse(x,y,26+terrainSeed(cx,cy,i+92)*56,9+terrainSeed(cx,cy,i+71)*23,terrainSeed(cx,cy,i+19)*2,0,Math.PI*2);c.fill();
    }
    for(let i=0;i<135;i++){
      const x=terrainSeed(cx,cy,i+300)*meadowSize,y=terrainSeed(cx,cy,i+601)*meadowSize;
      c.strokeStyle=i%6?'#91aa52':'#d7d88a';c.lineWidth=1.8;c.lineCap='round';
      c.beginPath();c.moveTo(x-3,y);c.lineTo(x-4,y-4);c.lineTo(x,y-1);c.lineTo(x+1,y-5);c.stroke();
    }
    this.tiles.set(key,tile);
    if(this.tiles.size>36)this.tiles.delete(this.tiles.keys().next().value);
    return tile;
  }
  patchDistance(x,y){
    return Math.min(...Object.values(atlasOrigins).map(o=>Math.hypot(
      Math.max(o.x-x,0,x-o.x-1536),Math.max(o.y-y,0,y-o.y-1024))));
  }
  ornaments(cx,cy){
    const items=[];
    for(let i=0;i<15;i++){
      const x=cx*meadowSize+80+terrainSeed(cx,cy,i*3+74)*608;
      const y=cy*meadowSize+80+terrainSeed(cx,cy,i*3+99)*608;
      if(this.patchDistance(x,y)<75||Math.abs(this.roadY(x)-y)<78)continue;
      const r=terrainSeed(cx,cy,i+812);
      items.push({x,y,scale:.73+terrainSeed(cx,cy,i+70)*.6,kind:r<.63?'tree':r<.82?'rock':'flower',pink:i%7===0});
    }
    const x=cx*meadowSize+384,y=cy*meadowSize+384;
    if(this.patchDistance(x,y)>190){
      items.push({x,y,scale:1,kind:terrainSeed(cx,cy,930)>.52?'bell':'pond',id:cx+':'+cy});
    }
    return items;
  }
  roadY(x){return 470+Math.sin(x/1300)*620-Math.sin(x/4700)*730;}
  drawPath(c,left,right){
    c.lineCap='round';c.lineJoin='round';
    const paint=(width,color)=>{
      c.beginPath();
      for(let x=Math.floor(left/90)*90;x<=right+180;x+=90){
        const y=this.roadY(x);if(x===Math.floor(left/90)*90)c.moveTo(x,y);else c.lineTo(x,y);
      }
      c.strokeStyle=color;c.lineWidth=width;c.stroke();
    };
    paint(84,'#8f9b53');paint(78,'#dfbb75');paint(69,'#f1cd87');
  }
  drawTree(c,p){
    c.save();c.translate(p.x,p.y);c.scale(p.scale,p.scale);
    c.fillStyle='#637e4238';c.beginPath();c.ellipse(13,8,53,14,0,0,Math.PI*2);c.fill();
    c.lineJoin='round';c.lineWidth=3;c.strokeStyle='#615236';c.fillStyle='#93623c';
    c.beginPath();c.moveTo(-10,2);c.lineTo(-6,-51);c.lineTo(7,-57);c.lineTo(9,-3);c.lineTo(17,3);c.closePath();c.fill();c.stroke();
    const colors=p.pink?['#d99b88','#f1b3a2','#f6c4ae']:['#527d48','#6e954c','#89a858'];
    const lobes=[[-24,-51,29],[-40,-76,24],[-8,-89,32],[25,-80,28],[38,-56,24],[2,-51,33]];
    c.fillStyle=colors[0];c.strokeStyle=p.pink?'#8f6048':'#49663b';c.lineWidth=3.3;
    const canopy=new Path2D('M-32-30C-56-29-68-47-53-62C-71-79-53-102-33-96C-31-121 1-127 13-107C38-121 58-100 47-84C72-75 66-49 48-46C50-26 26-20 15-27C1-12-23-15-32-30Z');
    c.fill(canopy);c.stroke(canopy);
    c.save();c.clip(canopy);c.fillStyle=colors[1];
    for(const [x,y,r] of lobes.slice(0,4)){c.beginPath();c.arc(x,y-7,r-3,0,Math.PI*2);c.fill();}
    c.restore();
    c.fillStyle=colors[2];c.beginPath();c.ellipse(-15,-98,17,9,-.3,0,Math.PI*2);c.fill();
    c.restore();
  }
  drawRock(c,p){
    c.save();c.translate(p.x,p.y);c.scale(p.scale,p.scale);
    c.strokeStyle='#75694a';c.lineWidth=2.3;c.lineJoin='round';c.fillStyle='#bab395';
    c.beginPath();c.moveTo(-27,3);c.lineTo(-24,-14);c.quadraticCurveTo(-18,-31,-6,-23);c.quadraticCurveTo(7,-35,17,-15);c.lineTo(28,2);c.quadraticCurveTo(6,12,-27,3);c.fill();c.stroke();
    c.fillStyle='#d4cdb0';c.beginPath();c.moveTo(-24,-9);c.lineTo(-13,-22);c.lineTo(-4,-18);c.lineTo(-7,-6);c.closePath();c.fill();
    c.strokeStyle='#8d866b';c.beginPath();c.moveTo(6,-21);c.lineTo(0,-12);c.lineTo(7,-7);c.stroke();c.restore();
  }
  drawFlower(c,p){
    c.save();c.translate(p.x,p.y);c.strokeStyle='#70883d';c.lineWidth=2;
    c.beginPath();c.moveTo(0,0);c.quadraticCurveTo(-2,-9,1,-13);c.stroke();
    c.fillStyle=p.pink?'#d99387':'#efe2a5';
    for(let j=0;j<5;j++){const a=j*Math.PI*.4;c.beginPath();c.arc(Math.sin(a)*5,-14+Math.cos(a)*5,4.5,0,Math.PI*2);c.fill();}
    c.fillStyle='#bc9144';c.beginPath();c.arc(0,-14,2.8,0,Math.PI*2);c.fill();c.restore();
  }
  drawPond(c,p,now){
    c.save();c.translate(p.x,p.y);
    c.lineWidth=4;c.strokeStyle='#718850';c.fillStyle='#d5c785';
    c.beginPath();c.ellipse(0,0,126,67,-.15,0,Math.PI*2);c.fill();c.stroke();
    c.fillStyle='#66aca0';c.beginPath();c.ellipse(0,-2,113,57,-.15,0,Math.PI*2);c.fill();
    c.strokeStyle='#acd9c2';c.lineWidth=2;
    for(let i=0;i<5;i++){
      const x=-74+i*33,y=Math.sin(i*2)*19;c.globalAlpha=.45+Math.sin(now/1100+i)*.22;
      c.beginPath();c.ellipse(x,y,13+Math.sin(now/1800+i)*5,3,0,0,Math.PI);c.stroke();
    }
    c.globalAlpha=1;
    if(p.rippleUntil>now){
      const t=1-(p.rippleUntil-now)/1000;
      c.globalAlpha=1-t;c.strokeStyle='#e5f4cb';c.lineWidth=2;
      c.beginPath();c.ellipse(p.rippleX||0,p.rippleY||0,9+t*39,3+t*12,0,0,Math.PI*2);c.stroke();c.globalAlpha=1;
    }
    c.fillStyle='#a9c968';c.beginPath();c.ellipse(-48,13,13,6,-.15,0,Math.PI*1.8);c.lineTo(-48,13);c.fill();
    c.restore();
  }
  drawBell(c,p,now){
    c.save();c.translate(p.x,p.y);
    c.fillStyle='#60753b35';c.beginPath();c.ellipse(8,7,35,10,0,0,Math.PI*2);c.fill();
    c.strokeStyle='#694930';c.lineWidth=6;c.lineCap='round';
    c.beginPath();c.moveTo(-25,0);c.lineTo(-25,-89);c.lineTo(26,-89);c.stroke();
    c.strokeStyle='#bb8650';c.lineWidth=3;c.beginPath();c.moveTo(-26,0);c.lineTo(-26,-90);c.lineTo(26,-90);c.stroke();
    const swing=p.ringUntil>now?Math.sin((p.ringUntil-now)/80)*(p.ringUntil-now)/150:Math.sin(now/1400+p.x)*1.1;
    c.translate(15,-88);c.rotate(swing*Math.PI/180);
    c.strokeStyle='#594b34';c.lineWidth=2;c.beginPath();c.moveTo(0,0);c.lineTo(0,19);c.stroke();
    c.fillStyle='#c9a45e';c.beginPath();c.moveTo(-9,30);c.quadraticCurveTo(-8,14,0,18);c.quadraticCurveTo(8,14,9,30);c.lineTo(13,37);c.quadraticCurveTo(0,43,-13,37);c.closePath();c.fill();c.stroke();
    c.fillStyle='#be6a47';c.fillRect(-3,43,7,17);c.restore();
  }
  draw(now){
    this.resize();
    const {x,y,scale}=this.tour.camera,o=this.origin(),c=this.ctx,d=this.density;
    const offsetX=x-o.x*scale,offsetY=y-o.y*scale;
    const left=-offsetX/scale,top=-offsetY/scale,right=left+this.width/scale,bottom=top+this.height/scale;
    const minX=Math.floor(left/meadowSize),maxX=Math.floor(right/meadowSize),minY=Math.floor(top/meadowSize),maxY=Math.floor(bottom/meadowSize);
    c.setTransform(d,0,0,d,0,0);c.fillStyle='#afc367';c.fillRect(0,0,this.width,this.height);
    c.translate(offsetX,offsetY);c.scale(scale,scale);
    for(let cy=minY;cy<=maxY;cy++)for(let cx=minX;cx<=maxX;cx++)c.drawImage(this.tile(cx,cy),cx*meadowSize,cy*meadowSize);
    this.drawPath(c,left,right);
    // Paths between the three destination paintings share the global plane.
    c.strokeStyle='#eeca87';c.lineWidth=66;c.beginPath();c.moveTo(800,180);c.bezierCurveTo(1720,-500,2310,-760,3520,-1300);c.bezierCurveTo(4510,-1700,5250,-310,6900,160);c.stroke();
    for(const landmark of this.landmarks.values()){
      if(landmark.x>right||landmark.x+1536<left||landmark.y>bottom||landmark.y+1024<top)continue;
      c.drawImage(landmark.layer,landmark.x,landmark.y);
    }
    const key=[minX,maxX,minY,maxY].join(':');
    if(key!==this.tileKey){
      const old=new Map(this.activeObjects.map(p=>[p.id,p]));
      this.activeObjects=[];
      for(let cy=minY-1;cy<=maxY+1;cy++)for(let cx=minX-1;cx<=maxX+1;cx++){
        for(const p of this.ornaments(cx,cy))this.activeObjects.push((p.id&&old.get(p.id))||p);
      }
      this.tileKey=key;
    }
    this.activeObjects.sort((a,b)=>a.y-b.y);
    for(const p of this.activeObjects){
      if(p.x<left-160||p.x>right+160||p.y<top-160||p.y>bottom+160)continue;
      if(p.kind==='tree')this.drawTree(c,p);
      else if(p.kind==='rock')this.drawRock(c,p);
      else if(p.kind==='flower')this.drawFlower(c,p);
      else if(p.kind==='pond')this.drawPond(c,p,now);
      else this.drawBell(c,p,now);
    }
    const front=this.foreground,player=this.globalPosition();
    front.setTransform(d,0,0,d,0,0);front.clearRect(0,0,this.width,this.height);
    if(!byId('activityViewport').hidden)return;
    front.translate(offsetX,offsetY);front.scale(scale,scale);
    for(const p of this.activeObjects){
      if(p.kind==='tree'&&player.y<p.y&&player.y>p.y-140*p.scale&&Math.abs(player.x-p.x)<76*p.scale)this.drawTree(front,p);
    }
  }
  interact(local){
    const o=this.origin(),global={x:local.x+o.x,y:local.y+o.y};
    const pond=this.activeObjects.find(p=>p.kind==='pond'&&Math.hypot((global.x-p.x)/2,global.y-p.y)<55);
    if(pond){
      pond.rippleUntil=performance.now()+1000;pond.rippleX=global.x-pond.x;pond.rippleY=global.y-pond.y;
      this.tour.propCue?.('ripple',local.x,local.y);return true;
    }
    const hit=this.activeObjects.find(p=>p.kind==='bell'&&Math.hypot(global.x-p.x,global.y-(p.y-40))<62);
    if(!hit)return false;
    hit.ringUntil=performance.now()+1400;
    this.tour.propCue?.('windBell',hit.x-o.x,hit.y-o.y);
    this.tour.pulse(hit.x-o.x,hit.y-o.y);
    return true;
  }
  changeRegion(){
    const p=this.globalPosition();
    const distance=id=>{
      const o=atlasOrigins[id];
      return Math.hypot(p.x-o.x-768,p.y-o.y-512);
    };
    const closest=Object.keys(atlasOrigins).sort((a,b)=>distance(a)-distance(b))[0];
    if(closest===this.tour.scene||distance(closest)>1370)return;
    this.tour.rebase(closest);
  }
}
