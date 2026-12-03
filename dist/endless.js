const atlasOrigins={sacred:{x:0,y:0},chang:{x:3072,y:-1536},ding:{x:6144,y:-512}};
const meadowSize=768;
const terrainSeed=(x,y,salt=0)=>{
  let n=Math.imul(x,374761393)^Math.imul(y,668265263)^Math.imul(salt+31,1274126177);
  n=Math.imul(n^(n>>>13),1274126177);
  return ((n^(n>>>16))>>>0)/4294967296;
};
const gardenFixtures={
  sacred:[
    ['paifang',690,1225,380,'landmark'],
    ['gate',1234,338,345,'travel:chang'],
    ['teahouse',604,228,250,'tea'],
    ['pavilion',1065,501,245,'toy:rub'],
    ['workshop',1152,1005,257,'folk:lodge'],
    ['rubbingdesk',1065,449,100,'toy:rub'],
    ['bench',703,224,75,'sit:tea'],
    ['bridge',1410,548,205,'walk:boat'],
    ['scope',431,455,72,'toy:search']
    ,['dial',823,198,53,'route']
  ],
  chang:[
    ['hall',795,375,535,'walk:timber'],
    ['workshop',221,454,252,'folk:kiln'],
    ['teahouse',1369,459,253,'folk:pot'],
    ['pavilion',300,561,244,'walk:drum'],
    ['pavilion',1298,889,342,'screen'],
    ['gate',1450,289,220,'travel:ding'],
    ['bench',1210,941,68,'sit:stage'],
    ['bench',1330,941,68,'sit:stage'],
    ['workbench',160,790,120,'folk:yard'],
    ['scroll',1329,430,68,'toy:game']
  ],
  ding:[
    ['hall',795,531,590,'walk:vault'],
    ['workshop',356,882,310,'walk:library'],
    ['crown',218,516,116,'crown'],
    ['scope',1208,749,123,'toy:star'],
    ['pavilion',1312,465,248,'folk:tower'],
    ['scroll',1052,472,78,'journal'],
    ['gate',1450,960,190,'travel:chang']
  ]
};

class EndlessLandscape {
  constructor(tour){
    this.tour=tour;this.tiles=new Map();this.activeObjects=[];this.tileKey='';
    this.canvas=document.createElement('canvas');this.canvas.className='endless-landscape';
    this.canvas.setAttribute('aria-hidden','true');stage.prepend(this.canvas);
    this.ctx=this.canvas.getContext('2d',{alpha:false});
    this.canopy=document.createElement('canvas');this.canopy.className='endless-canopy';
    this.canopy.setAttribute('aria-hidden','true');stage.append(this.canopy);
    this.foreground=this.canopy.getContext('2d');
    this.width=0;this.height=0;this.density=0;this.visibleObjects=[];
    this.landmarks=new Map(Object.entries(atlasOrigins));
    this.structures=Object.entries(gardenFixtures).flatMap(([scene,items])=>{
      const o=atlasOrigins[scene];
      return items.map(([sprite,x,y,width,action],i)=>({
        sprite,x:x+o.x,y:y+o.y,width,action,scene,kind:'fixture',id:scene+'-'+i
      }));
    });
  }
  origin(){return atlasOrigins[this.tour.scene];}
  globalPosition(){
    const o=this.origin();return {x:o.x+this.tour.position.x,y:o.y+this.tour.position.y};
  }
  resize(){
    const {w,h}=this.tour.screen(),d=Math.min(2,devicePixelRatio||1);
    if(this.width===w&&this.height===h&&this.density===d)return;
    this.width=w;this.height=h;this.density=d;
    for(const canvas of [this.canvas,this.canopy]){
      canvas.width=Math.round(w*d);canvas.height=Math.round(h*d);
      canvas.style.width=w+'px';canvas.style.height=h+'px';
    }
  }
  tile(cx,cy){
    const key=cx+','+cy;
    if(this.tiles.has(key)){
      const tile=this.tiles.get(key);this.tiles.delete(key);this.tiles.set(key,tile);return tile;
    }
    const tile=document.createElement('canvas');tile.width=meadowSize;tile.height=meadowSize;
    const c=tile.getContext('2d');
    c.fillStyle='#aeb598';c.fillRect(0,0,meadowSize,meadowSize);
    const texture=GardenArt.images.get('ground');
    if(texture){
      c.save();c.translate(cx%2?meadowSize:0,cy%2?meadowSize:0);c.scale(cx%2?-1:1,cy%2?-1:1);
      c.drawImage(texture,0,0,meadowSize,meadowSize);c.restore();
    }
    // Fine pigment variation is sampled in global coordinates across tile edges.
    if(!texture){
    const data=c.getImageData(0,0,meadowSize,meadowSize);
    for(let y=0;y<meadowSize;y++)for(let x=0;x<meadowSize;x++){
      const gx=cx*meadowSize+x,gy=cy*meadowSize+y;
      const grain=(terrainSeed(gx,gy,7)-.5)*6;
      const patch=Math.sin(gx/203)*Math.cos(gy/197)*3.5+Math.sin((gx+gy)/391)*2.3;
      const i=(y*meadowSize+x)*4;
      data.data[i]+=grain+patch;data.data[i+1]+=grain+patch;data.data[i+2]+=grain+patch;
    }
    c.putImageData(data,0,0);
    }
    for(let i=0;i<73;i++){
      const x=terrainSeed(cx,cy,i+33)*meadowSize,y=terrainSeed(cx,cy,i+371)*meadowSize;
      c.strokeStyle=i%3?'#7f92705e':'#d2cba27d';c.lineWidth=.8;c.lineCap='round';
      c.beginPath();c.moveTo(x-2,y);c.quadraticCurveTo(x,y-2,x-1,y-5);
      c.moveTo(x,y);c.quadraticCurveTo(x+1,y-2,x+4,y-3);c.stroke();
    }
    this.tiles.set(key,tile);
    if(this.tiles.size>30)this.tiles.delete(this.tiles.keys().next().value);
    return tile;
  }
  patchDistance(x,y){
    return Math.min(...Object.values(atlasOrigins).map(o=>Math.hypot(
      Math.max(o.x-x,0,x-o.x-1536),Math.max(o.y-y,0,y-o.y-1024))));
  }
  ornaments(cx,cy){
    const items=[];
    for(let i=0;i<20;i++){
      const x=cx*meadowSize+42+terrainSeed(cx,cy,i*3+74)*684;
      const y=cy*meadowSize+42+terrainSeed(cx,cy,i*3+99)*684;
      if(this.patchDistance(x,y)<42||Math.abs(this.roadY(x)-y)<90||Math.abs(x-this.riverX(y))<110)continue;
      const value=terrainSeed(cx,cy,i+812),type=value<.66?'tree':value<.83?'rocks':'ferns';
      const species=['scholar','pine','willow','plum'][Math.floor(terrainSeed(cx,cy,i+152)*4)];
      items.push({x,y,width:type==='tree'?165+terrainSeed(cx,cy,i+70)*120:type==='rocks'?65:95,
        kind:type,sprite:type==='tree'?species:type,id:cx+':'+cy+':'+i});
    }
    const x=cx*meadowSize+384,y=cy*meadowSize+384;
    if(this.patchDistance(x,y)>150&&Math.abs(this.roadY(x)-y)>110){
      const pond=terrainSeed(cx,cy,930)<.45;
      items.push({x,y,width:pond?240:74,kind:pond?'pond':'bell',sprite:'windbell',id:cx+':'+cy});
      if(!pond)items.push({x:x+106,y:y+45,width:102,kind:'fixture',sprite:'bench',action:'wildSit'});
    }
    return items;
  }
  roadY(x){return 470+Math.sin(x/1300)*620-Math.sin(x/4700)*730;}
  riverX(y){
    if(y>=331&&y<=860)return banksAt(y).center;
    return y<331?1460+Math.sin((y-331)/520)*125:1518+Math.sin((y-860)/570)*220;
  }
  path(c,points,width){
    c.lineJoin='round';c.lineCap='round';
    const curve=()=>{
      c.beginPath();c.moveTo(...points[0]);
      for(let i=1;i<points.length-1;i++){
        const p=points[i],next=points[i+1];
        c.quadraticCurveTo(...p,(p[0]+next[0])/2,(p[1]+next[1])/2);
      }
      c.lineTo(...points.at(-1));
    };
    for(const [extra,color] of [[16,'#82907115'],[10,'#82907125'],[5,'#a79f7d50'],[1,'#c5b99b'],[-4,'#d0c4a6'],[-13,'#d1c5a844']]){
      c.strokeStyle=color;c.lineWidth=width+extra;c.beginPath();
      curve();c.stroke();
    }
    const stone=GardenArt.images.get('path');
    if(stone){
      this.pathPattern??=c.createPattern(stone,'repeat');
      this.pathPattern.setTransform(new DOMMatrix().scale(.28));
      c.strokeStyle=this.pathPattern;c.lineWidth=width-3;curve();c.stroke();
    }
    // Small irregular mineral grains follow the road, with no repeating slab grid.
    c.fillStyle='#8d856540';
    for(let i=0;i<points.length-1;i++){
      const [x,y]=points[i],next=points[i+1];
      if(x<this.bounds.left-120||x>this.bounds.right+120||y<this.bounds.top-120||y>this.bounds.bottom+120)continue;
      for(let j=0;j<9;j++){
        const a=terrainSeed(Math.round(x),Math.round(y),j+50),b=terrainSeed(Math.round(x),Math.round(y),j+150);
        c.fillRect(x+(next[0]-x)*a+(b-.5)*width*.48,y+(next[1]-y)*a+(b-.5)*width*.35,1.5+a*1.7,.7+a*.5);
      }
    }
  }
  drawPaths(c,left,right){
    const main=[];
    for(let x=Math.floor(left/64)*64;x<=right+128;x+=64)main.push([x,this.roadY(x)]);
    this.path(c,main,76);
    this.path(c,[[690,1390],[690,1130],[688,867],[688,680],[687,517],[690,358],[756,211],[906,131],[1234,315]],97);
    this.path(c,[[805,204],[1300,-125],[1730,-402],[2270,-830],[2815,-1190],[3520,-1300],[3827,-1045]],88);
    this.path(c,[[3827,-1045],[4373,-1150],[4820,-1070],[5265,-615],[5733,-378],[6315,-117],[6900,167]],82);
    const chang=atlasOrigins.chang;
    this.path(c,[[chang.x+124,chang.y+982],[chang.x+660,chang.y+700],[chang.x+798,chang.y+360]],87);
    this.path(c,[[chang.x+221,chang.y+460],[chang.x+719,chang.y+565],[chang.x+1369,chang.y+462]],82);
    this.path(c,[[chang.x+719,chang.y+565],[chang.x+980,chang.y+742],[chang.x+1298,chang.y+905]],81);
    const ding=atlasOrigins.ding;
    this.path(c,[[ding.x+356,ding.y+915],[ding.x+780,ding.y+665],[ding.x+795,ding.y+526]],100);
    this.path(c,[[ding.x+217,ding.y+535],[ding.x+783,ding.y+659],[ding.x+1208,ding.y+760],[ding.x+1440,ding.y+965]],78);
  }
  drawRiver(c,top,bottom,now){
    const points=[];
    for(let y=Math.floor(top/48)*48-96;y<=bottom+96;y+=48)points.push([this.riverX(y),y]);
    c.lineCap='round';c.lineJoin='round';
    for(const [width,color] of [[112,'#8b9b7e'],[105,'#b8b899'],[91,'#6c9e98'],[72,'#83b1a7']]){
      c.strokeStyle=color;c.lineWidth=width;c.beginPath();
      points.forEach(([x,y],i)=>i?c.lineTo(x,y):c.moveTo(x,y));c.stroke();
    }
    c.lineWidth=1.5;c.strokeStyle='#c0dad080';
    for(let y=Math.floor(top/72)*72;y<bottom+72;y+=72){
      const x=this.riverX(y),shift=Math.sin(now/1700+y)*5;
      c.beginPath();c.moveTo(x-18+shift,y);c.quadraticCurveTo(x,y+5,x+22+shift,y-1);c.stroke();
    }
  }
  drawSprite(c,p,now){
    if(p.kind==='goal'){this.drawGoal(c,p);return;}
    const image=GardenArt.images.get(p.sprite);
    if(!image)return;
    const height=p.width*image.height/image.width;
    const sway=p.kind==='tree'&&!matchMedia('(prefers-reduced-motion:reduce)').matches?Math.sin(now/2300+p.x*.013)*.004:0;
    c.save();c.translate(p.x,p.y);c.rotate(sway);
    if(p.flip)c.scale(-1,1);
    if(p===this.hovered){c.shadowColor='#f3dfb455';c.shadowBlur=9;}
    if(p.ringUntil>now)c.rotate(Math.sin((p.ringUntil-now)/95)*.022);
    c.drawImage(image,-p.width/2,-height,p.width,height);
    c.restore();
    p.height=height;
  }
  drawGoal(c,p){
    c.save();c.translate(p.x,p.y);
    const wood=c.createLinearGradient(-60,0,60,0);wood.addColorStop(0,'#7e6748');wood.addColorStop(.4,'#b59967');wood.addColorStop(1,'#806446');
    c.lineCap='round';c.strokeStyle='#6e6247';c.lineWidth=11;
    c.beginPath();c.moveTo(-51,0);c.lineTo(-51,-127);c.lineTo(51,-127);c.lineTo(51,0);c.stroke();
    c.strokeStyle=wood;c.lineWidth=7;c.stroke();
    c.strokeStyle='#c5af79';c.lineWidth=1;
    for(const x of [-51,51])for(let i=0;i<6;i++){c.beginPath();c.moveTo(x-6,-125+i*2);c.lineTo(x+6,-125+i*2);c.stroke();}
    c.strokeStyle='#806d4c';c.lineWidth=2.3;c.beginPath();c.moveTo(0,-127);c.lineTo(0,-88);c.stroke();
    c.lineWidth=5;c.strokeStyle='#bc9e68';c.beginPath();c.ellipse(0,-60,29,27,0,0,Math.PI*2);c.stroke();
    c.lineWidth=1;c.strokeStyle='#77694788';c.beginPath();c.ellipse(0,-60,25,23,0,0,Math.PI*2);c.stroke();
    c.restore();p.height=135;
  }
  drawPond(c,p,now){
    c.save();c.translate(p.x,p.y);c.rotate(-.14);
    for(const [r,color] of [[1,'#919e7f'],[.965,'#c5c09b'],[.88,'#74a79f'],[.76,'#80aea3']]){
      c.fillStyle=color;c.beginPath();
      for(let i=0;i<=48;i++){
        const a=i/48*Math.PI*2,edge=1+Math.sin(a*3+p.x)*.075+Math.cos(a*5+p.y)*.035;
        const x=Math.cos(a)*p.width*.5*r*edge,y=Math.sin(a)*p.width*.265*r*edge;
        i?c.lineTo(x,y):c.moveTo(x,y);
      }
      c.closePath();c.fill();
    }
    c.lineWidth=1;c.strokeStyle='#c4ddd1';
    for(let i=0;i<5;i++){
      c.globalAlpha=.3+Math.sin(now/1200+i)*.17;c.beginPath();
      c.ellipse(-p.width*.31+i*p.width*.15,Math.sin(i*2)*15,12+Math.sin(now/1700+i)*3,2,0,0,Math.PI);c.stroke();
    }
    c.globalAlpha=1;
    if(p.rippleUntil>now){
      const t=1-(p.rippleUntil-now)/1000;c.globalAlpha=1-t;c.strokeStyle='#e1e8d4';c.lineWidth=1.4;
      c.beginPath();c.ellipse(p.rippleX||0,p.rippleY||0,9+t*43,3+t*14,0,0,Math.PI*2);c.stroke();
    }
    c.restore();
    for(let i=0;i<3;i++)this.drawSprite(c,{sprite:'ferns',x:p.x-p.width*.42+i*p.width*.37,y:p.y+p.width*.19,width:55},now);
  }
  coreGarden(){
    const items=[];
    const foliage={
      sacred:[['pine',180,330,240],['scholar',209,606,260],['plum',978,903,230],['willow',1508,700,230],
        ['scholar',143,1030,220],['pine',1110,65,230],['plum',817,142,188],['willow',1554,225,216],['rocks',269,530,91],
        ['ferns',911,951,124],['ferns',119,828,114],['ferns',1355,682,100],['rocks',1392,934,90]],
      chang:[['pine',79,278,230],['scholar',1474,292,250],['plum',522,473,174],['willow',596,790,220],
        ['plum',1106,990,220],['scholar',79,996,215],['ferns',938,596,110],['ferns',1470,729,117],['rocks',520,909,90]],
      ding:[['pine',115,252,260],['pine',1460,231,250],['plum',551,961,200],['scholar',1396,981,230],
        ['ferns',295,547,84],['rocks',1093,903,110],['ferns',528,629,104],['plum',1123,329,168]]
    };
    for(const [scene,rows] of Object.entries(foliage)){
      const o=atlasOrigins[scene];
      rows.forEach(([sprite,x,y,width],i)=>items.push({sprite,x:x+o.x,y:y+o.y,width,kind:['rocks','ferns'].includes(sprite)?sprite:'tree',id:scene+'-plant-'+i}));
    }
    if(typeof stonePairs!=='undefined'){
      stonePairs.forEach(pair=>pair.areas.forEach(([x,y,w,h],side)=>{
        items.push({sprite:pair.id,x:(x+w/2)*surveyScale,y:(y+h)*surveyScale,width:w*surveyScale,
          flip:side===1,kind:'statue',action:'observe:'+pair.id+':'+side,id:pair.id+'-'+side});
      }));
    }
    items.push({kind:'goal',x:atlasOrigins.chang.x+field.goalX,y:atlasOrigins.chang.y+field.goalY+60,width:120});
    return items;
  }
  draw(now){
    this.resize();
    const {x,y,scale}=this.tour.camera,o=this.origin(),c=this.ctx,d=this.density;
    const offsetX=x-o.x*scale,offsetY=y-o.y*scale;
    const left=-offsetX/scale,top=-offsetY/scale,right=left+this.width/scale,bottom=top+this.height/scale;
    this.bounds={left,top,right,bottom};
    const minX=Math.floor(left/meadowSize),maxX=Math.floor(right/meadowSize),minY=Math.floor(top/meadowSize),maxY=Math.floor(bottom/meadowSize);
    c.setTransform(d,0,0,d,0,0);c.fillStyle='#aeb598';c.fillRect(0,0,this.width,this.height);
    c.translate(offsetX,offsetY);c.scale(scale,scale);
    for(let cy=minY;cy<=maxY;cy++)for(let cx=minX;cx<=maxX;cx++)c.drawImage(this.tile(cx,cy),cx*meadowSize,cy*meadowSize);
    this.drawRiver(c,top,bottom,now);this.drawPaths(c,left,right);
    const key=[minX,maxX,minY,maxY].join(':');
    if(key!==this.tileKey){
      const old=new Map(this.activeObjects.map(p=>[p.id,p]));
      this.activeObjects=[];
      for(let cy=minY-1;cy<=maxY+1;cy++)for(let cx=minX-1;cx<=maxX+1;cx++){
        for(const p of this.ornaments(cx,cy))this.activeObjects.push((p.id&&old.get(p.id))||p);
      }
      this.tileKey=key;
    }
    this.coreObjects??=this.coreGarden();
    const all=[...this.activeObjects,...this.structures,...this.coreObjects].sort((a,b)=>a.y-b.y);
    this.visibleObjects=all.filter(p=>p.x>left-340&&p.x<right+340&&p.y>top-40&&p.y<bottom+400);
    for(const p of this.visibleObjects){
      if(p.kind==='pond')this.drawPond(c,p,now);else this.drawSprite(c,p,now);
    }
    const front=this.foreground,player=this.globalPosition(),peers=[player,...[...this.tour.remote.values()].map(p=>({x:p.x+o.x,y:p.y+o.y}))];
    front.setTransform(d,0,0,d,0,0);front.clearRect(0,0,this.width,this.height);
    front.translate(offsetX,offsetY);front.scale(scale,scale);
    for(const p of this.visibleObjects){
      if(!p.height||p.kind==='pond'||p.kind==='ferns'||p.sprite==='bridge')continue;
      if(peers.some(guest=>guest.y<p.y-7&&guest.y>p.y-p.height*.86&&Math.abs(guest.x-p.x)<p.width*.38)){
        this.drawSprite(front,p,now);
      }
    }
  }
  hit(local){
    const o=this.origin(),point={x:local.x+o.x,y:local.y+o.y};
    return [...this.visibleObjects].reverse().find(p=>{
      if(!p.action&&p.kind!=='pond'&&p.kind!=='bell')return false;
      if(p.kind==='pond')return Math.hypot((point.x-p.x)/2,point.y-p.y)<p.width*.24;
      if(Math.abs(point.x-p.x)>p.width*.5||point.y>p.y||point.y<p.y-(p.height||100))return false;
      if(!p.sprite)return true;
      this.alphaMasks??=new Map();
      let mask=this.alphaMasks.get(p.sprite);
      if(this.alphaMasks.has(p.sprite)&&mask===null)return true;
      if(!mask){
        const source=GardenArt.images.get(p.sprite);if(!source)return false;
        const canvas=document.createElement('canvas');canvas.width=96;canvas.height=96;
        const ctx=canvas.getContext('2d',{willReadFrequently:true});ctx.drawImage(source,0,0,96,96);
        try{mask=ctx.getImageData(0,0,96,96).data;this.alphaMasks.set(p.sprite,mask);}
        catch{this.alphaMasks.set(p.sprite,null);return true;}
      }
      let u=(point.x-p.x)/p.width+.5;if(p.flip)u=1-u;
      const v=(point.y-p.y)/(p.height||100)+1;
      return mask[(Math.min(95,Math.max(0,Math.floor(v*96)))*96+Math.min(95,Math.max(0,Math.floor(u*96))))*4+3]>38;
    });
  }
  hover(local){this.hovered=this.hit(local);}
  interact(local){
    const hit=this.hit(local),o=this.origin();
    if(!hit)return false;
    if(hit.action){
      this.tour.activate(hit.action,hit.x-o.x,hit.y-o.y-8);return true;
    }
    if(hit.kind==='pond'){
      hit.rippleUntil=performance.now()+1000;hit.rippleX=local.x+o.x-hit.x;hit.rippleY=local.y+o.y-hit.y;
      this.tour.propCue?.('ripple',local.x,local.y);return true;
    }
    hit.ringUntil=performance.now()+1400;
    this.tour.propCue?.('windBell',hit.x-o.x,hit.y-o.y);
    return true;
  }
  changeRegion(){
    const p=this.globalPosition();
    const distance=id=>{const o=atlasOrigins[id];return Math.hypot(p.x-o.x-768,p.y-o.y-512);};
    const closest=Object.keys(atlasOrigins).sort((a,b)=>distance(a)-distance(b))[0];
    if(closest!==this.tour.scene&&distance(closest)<1370)this.tour.rebase(closest);
  }
}
