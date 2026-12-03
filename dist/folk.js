(() => {
  'use strict';
  const W = 760, H = 370, TAU = Math.PI * 2;
  const ink='#514233', wood='#ac6c39', pale='#f5dfad', red='#a84933', gold='#e0ac50', blue='#557f83';
  const choice = (id, label, x, y, width, height) => ({id,label,x,y,width,height});
  const rooms = {
    yard: {
      goal:'摆弄三种器械', total:3, award:'百戏游场', intro:'拍一下球，再试试转盘和跷板。球可以连续拍，也可以与同游者接力。',
      toys:[choice('volley','拍彩球',130,185,182,190),choice('tether','拨绳球',330,175,182,190),choice('rocker','压跷板',518,252,182,122),choice('wheel','推转盘',670,167,145,156)]
    },
    kiln: {
      goal:'看清两处工料，候沙、添水',total:4,award:'灯下识材',intro:'移动提灯找工料，点击照看。翻转沙漏，向热石添水，等沙流尽。',
      toys:[choice('tile','照琉璃瓦',161,215,137,134),choice('join','照榫卯',325,249,138,118),choice('hour','翻沙漏',477,160,106,152),choice('steam','舀水起雾',632,233,177,162)]
    },
    lodge: {
      goal:'体验四件驿舍小事',total:4,award:'驿舍小憩',intro:'点心可逐口品尝。点一下猫、摇灯或坐下，看看驿舍有什么变化。',
      toys:[choice('lamp','摇宫灯',189,97,115,157),choice('fan','转凉扇',531,135,112,132),choice('hat','试戴席帽',672,121,119,121),choice('cake','尝枣糕',181,249,156,121),choice('cat','抚狸奴',400,255,147,114),choice('seat','坐木椅',626,253,140,146)]
    },
    tower: {
      goal:'听到钟声，开启两处机关',total:3,award:'望楼听风',intro:'转动听音盘对准钟形刻度，唤松鼠，拉绳打开观景窗。',
      toys:[choice('dial','转听音盘',190,221,204,185),choice('squirrel','唤松鼠',403,242,138,133),choice('hatch','拉观景窗',599,153,176,228)]
    },
    pot: {
      goal:'调好一盏梅饮',total:4,award:'灶间梅饮',intro:'添柴，把乌梅与陈皮投入釜中。沿锅沿搅动或按搅拌键，再舀一盏。',
      toys:[choice('wood','添柴',115,265,171,124),choice('plum','下乌梅',184,145,142,118),choice('peel','加陈皮',590,145,146,125),choice('stir','搅拌',386,211,236,154),choice('serve','舀一盏',641,265,170,115)]
    }
  };
  let active=null;
  const clamp=(n,min,max)=>Math.max(min,Math.min(max,n));
  function path(c,p,fill,stroke=ink,w=2.4) {
    c.beginPath();p(c); if(fill){c.fillStyle=fill;c.fill()} if(stroke){c.strokeStyle=stroke;c.lineWidth=w;c.stroke()}
  }
  function poly(c,pts,fill,stroke=ink,w=2.4) {
    path(c,q=>{q.moveTo(...pts[0]);pts.slice(1).forEach(p=>q.lineTo(...p));q.closePath()},fill,stroke,w);
  }
  function line(c,pts,color=ink,w=2.5) {
    path(c,q=>{q.moveTo(...pts[0]);pts.slice(1).forEach(p=>q.lineTo(...p))},null,color,w);
  }
  function oval(c,x,y,rx,ry,fill,stroke=ink,w=2.4) {
    path(c,q=>q.ellipse(x,y,Math.max(.1,rx),Math.max(.1,ry),0,0,TAU),fill,stroke,w);
  }
  function box(c,x,y,w,h,fill,stroke=ink,r=4,lw=2.4){
    path(c,q=>q.roundRect(x,y,w,h,r),fill,stroke,lw);
  }
  function spot(c,x,y,rx,ry){oval(c,x+5,y+3,rx,ry,'#51442927',null)}
  function text(c,str,x,y,size,color,align='center'){
    c.save();c.textAlign=align;c.textBaseline='middle';c.fillStyle=color;c.font='650 '+size+'px system-ui,"PingFang SC",sans-serif';c.fillText(str,x,y);c.restore();
  }
  function at(c,x,y,ang,fn){c.save();c.translate(x,y);c.rotate(ang||0);fn();c.restore()}
  function hills(c,x,y,scale){
    at(c,x,y,0,()=>{c.scale(scale,scale);poly(c,[[-180,15],[-99,-16],[-75,-13],[-25,-49],[16,-36],[60,-58],[88,-24],[143,-31],[182,17]],'#8bac87',null);poly(c,[[-171,28],[-120,1],[-69,7],[-34,-17],[6,0],[55,-23],[94,-4],[168,-8],[185,29]],'#62846b',null)})
  }
  function landscape(c){
    box(c,0,0,W,H,'#c0e3d7',null,0);oval(c,589,45,26,26,'#f7dc91',null);
    hills(c,175,122,1.25);hills(c,520,119,1.55);hills(c,775,127,1.2);
    poly(c,[[0,122],[170,101],[345,132],[533,113],[760,126],[760,230],[0,230]],'#9ebd76',null);
  }
  function lattice(c,x,y,w,h){
    box(c,x,y,w,h,'#a46d42',ink,2);box(c,x+7,y+7,w-14,h-14,'#b9d6c8',ink,2,1.6);
    for(let i=1;i<4;i++)line(c,[[x+w*i/4,y+6],[x+w*i/4,y+h-5]],'#865c40',3);
    for(let j=1;j<3;j++)line(c,[[x+5,y+h*j/3],[x+w-5,y+h*j/3]],'#865c40',3);
  }
  function tree(c,x,y,s){
    at(c,x,y,0,()=>{c.scale(s,s);poly(c,[[-9,0],[-2,-76],[7,-75],[10,0]],'#8b6847','#5c6245',1.5);
      [[-20,-75,29,18],[-2,-99,28,19],[26,-78,25,17],[-8,-65,29,15]].forEach(([a,b,d,e])=>oval(c,a,b,d,e,'#528368','#537459',1.6));
      path(c,q=>{q.moveTo(-34,-77);q.quadraticCurveTo(-17,-89,-3,-78);q.moveTo(-10,-100);q.quadraticCurveTo(0,-108,14,-102)},null,'#79a379',2);});
  }
  function roomShell(c,id){
    landscape(c);
    if(id==='yard'){
      tree(c,50,159,.9);tree(c,764,159,1.2);tree(c,714,145,.55);
      poly(c,[[0,140],[310,151],[543,141],[760,150],[760,370],[0,370]],'#b6c77b',null);
      path(c,q=>{q.moveTo(-20,213);q.bezierCurveTo(155,167,390,181,535,160);q.bezierCurveTo(625,149,749,175,797,179);q.lineTo(804,285);q.bezierCurveTo(530,235,263,322,-20,322);q.closePath()},'#e8ce90',null);
      for(let i=0;i<62;i++){let x=(i*131)%756,y=157+(i*79)%204;line(c,[[x,y],[x+2,y-3],[x+3,y]],y>310?'#8daa63':'#c6b479',1.5)}
      for(let i=0;i<14;i++){let x=i*59-7;box(c,x,118,7,31,'#be945d','#8b764f',2,1.3)}
      line(c,[[0,130],[760,130]],'#9b8054',3);
    } else {
      box(c,0,0,W,207,id==='kiln'?'#a78b69':'#ece0b6',null,0);
      if(id==='tower'){
        box(c,65,38,590,123,'#badfd1','#896041',1);hills(c,244,122,1);hills(c,495,129,.94);tree(c,635,155,.77);
        for(const x of [63,351,660])box(c,x,30,11,142,wood,ink,1);
        box(c,48,151,629,17,wood,ink,3);box(c,43,167,640,8,'#c79757',ink,2);
      } else {
        for(const x of [37,263,502])lattice(c,x,53,133,87);
        box(c,0,165,760,16,'#b97948',ink,1);box(c,0,179,760,24,'#c8a06f',null,0);
      }
      poly(c,[[0,202],[760,202],[760,370],[0,370]],id==='kiln'?'#ba9a70':'#dac092',null);
      for(let i=0;i<6;i++)line(c,[[-4,209+i*33],[764,209+i*33]],'#a8895d',1.7);
      for(let i=0;i<20;i++){const y=210+(i%5)*33,x=((i*197)%725);line(c,[[x,y],[x-12,y+32]],'#b09066',1.4)}
      [0,222,706].forEach((x,i)=>{if(id==='tower'&&i===1)return;box(c,x,10,19,194,red,ink,2);box(c,x-4,191,28,18,'#888b75',ink,3)});
      box(c,0,0,760,25,'#714f3b',ink,1);box(c,0,20,760,9,'#b7784a',ink,1);
      for(let i=0;i<19;i++)box(c,i*42-4,28,24,7,'#9b6950',ink,1,1.2)
    }
  }
  function tag(c,x,y,s,hover){
    if(!hover)return;
    c.save();c.font='600 13px system-ui,"PingFang SC",sans-serif';let w=c.measureText(s).width+20;
    box(c,x-w/2,y-11,w,22,hover?'#fff1c3':'#faf2dcee','#998765',10,1.2);text(c,s,x,y+1,13,'#50452e');c.restore();
  }
  function sprig(c,x,y,s){
    at(c,x,y,0,()=>{c.scale(s,s);line(c,[[-9,13],[0,0],[7,-15]],'#67724b',2);oval(c,-4,0,6,3,'#728653','#67724b',1);oval(c,7,-7,5,3,'#9aa46a','#67724b',1)})
  }
  function stool(c,x,y,w){
    poly(c,[[x-w*.4,y],[x-w*.27,y],[x-w*.34,y+30],[x-w*.45,y+30]],wood);
    poly(c,[[x+w*.29,y],[x+w*.42,y],[x+w*.45,y+28],[x+w*.35,y+28]],wood);
    box(c,x-w/2,y-10,w,15,'#c58a53',ink,6);
  }
  function potShape(c,x,y,r,fill){
    path(c,q=>{q.moveTo(x-r,y);q.bezierCurveTo(x-r+5,y+r*.86,x+r-5,y+r*.86,x+r,y);q.closePath()},fill);
  }
  function cursor(c,x,y,fill){
    poly(c,[[x,y],[x+3,y+25],[x+10,y+18],[x+15,y+26],[x+20,y+23],[x+14,y+15],[x+24,y+14]],fill,ink,2);
  }
  function lantern(c,x,y,s,swing){
    at(c,x,y,swing,()=>{c.scale(s,s);line(c,[[0,-28],[0,-4]],ink,3);oval(c,0,21,30,27,'#ce6a42');for(const a of [-15,0,15])path(c,q=>{q.moveTo(a*.56,-4);q.quadraticCurveTo(a*1.75,22,a*.56,45)},null,'#9e503a',1.8);
      box(c,-16,-6,32,8,'#bd9845',ink,3);box(c,-16,43,32,8,'#bd9845',ink,3);line(c,[[0,51],[0,65]],'#a75838',3);
      poly(c,[[-4,65],[4,65],[7,77],[-7,77]],red);});
  }
  function ball(c,x,y,r,color){
    oval(c,x,y,r,r,color,ink,2.2);
    path(c,q=>{q.moveTo(x-r*.95,y-r*.17);q.quadraticCurveTo(x,y+r*.74,x+r*.95,y+r*.1);q.moveTo(x-r*.4,y-r*.92);q.quadraticCurveTo(x+r*.15,y,x-r*.42,y+r*.9)},null,'#f3ce83',2.4);
    oval(c,x-r*.34,y-r*.4,r*.17,r*.09,'#fff4c3',null);
  }
  function drawYard(c,s,t){
    spot(c,119,262,74,10);line(c,[[48,193],[202,188]],'#b19b69',2);
    [50,205].forEach(x=>{box(c,x-3,164,6,86,'#a76f48',ink,2);oval(c,x,166,5,5,gold)});
    for(let i=0;i<12;i++)line(c,[[52+i*13,181],[52+i*13,209]],'#9f916c',1.2);
    for(let i=0;i<4;i++)line(c,[[52,181+i*9],[204,181+i*9]],'#9f916c',1.2);
    spot(c,s.ball.x,263,Math.max(9,22-(263-s.ball.y)*.07),4);
    ball(c,s.ball.x,s.ball.y,17,'#c56448');
    spot(c,320,263,51,9);box(c,314,100,10,161,wood);oval(c,319,99,9,6,gold);
    const rx=323+54*Math.sin(s.rope),ry=105+83*Math.cos(s.rope);
    line(c,[[321,104],[rx,ry]],'#756c4a',2.7);ball(c,rx,ry,14,'#668f8a');
    spot(c,517,268,78,10);poly(c,[[492,269],[516,226],[542,269]],'#986f4d');oval(c,516,230,8,8,gold);
    at(c,516,230,s.tilt,()=>{box(c,-77,-7,154,12,'#c8874a',ink,4);[-60,55].forEach(x=>{line(c,[[x,0],[x,-17],[x+7,-17]],ink,3);box(c,x-11,-9,25,6,red,ink,2)});});
    spot(c,661,214,66,12);box(c,658,170,10,39,wood);
    oval(c,663,170,61,22,'#8b513e');oval(c,663,164,61,22,'#e7ae60');
    for(let j=0;j<6;j++){let a=s.wheel+j*TAU/6;line(c,[[663,164],[663+57*Math.cos(a),164+19*Math.sin(a)]],j%2?red:blue,6)}
    [-1,1].forEach(n=>{let a=s.wheel+n*1.25;let x=663+36*Math.cos(a),y=164+12*Math.sin(a);line(c,[[x,y],[x,y-25]],ink,3);oval(c,x,y-24,5,3,gold)});
    oval(c,663,162,8,4,'#f7dda0');
  }
  function drawKiln(c,s,t){
    spot(c,148,260,66,9);stool(c,151,230,100);
    for(let i=0;i<3;i++){
      const x=117+i*23,y=208-i*4;
      path(c,q=>{q.moveTo(x-8,y+9);q.quadraticCurveTo(x-4,y-10,x+7,y-10);q.lineTo(x+25,y-23);q.quadraticCurveTo(x+11,y-26,x+7,y-12);q.lineTo(x-8,y+9)},'#c3953e');
      path(c,q=>{q.moveTo(x-10,y+10);q.quadraticCurveTo(x,y-14,x+12,y+10);q.closePath()},'#e4b95b');
    }
    spot(c,311,280,67,10);
    poly(c,[[267,237],[286,226],[301,231],[301,217],[320,205],[345,218],[345,246],[318,263],[268,248]],'#ae7848');
    poly(c,[[267,237],[286,226],[301,231],[301,217],[320,205],[345,218],[321,231],[307,225],[307,240],[290,249]],'#ddab68');
    line(c,[[320,231],[320,258]],'#7d573d',2);
    stool(c,477,221,88);
    at(c,477,177,s.sandStart!==null?clamp((t-s.sandStart)/.6,0,1)*Math.PI:0,()=>{
      box(c,-26,-51,52,8,wood);box(c,-26,42,52,8,wood);
      [-22,22].forEach(x=>line(c,[[x,-44],[x,42]],'#966b3d',3));
      path(c,q=>{q.moveTo(-17,-42);q.quadraticCurveTo(-14,-20,-2,-1);q.quadraticCurveTo(-16,24,-17,41);q.lineTo(17,41);q.quadraticCurveTo(15,24,2,-1);q.quadraticCurveTo(14,-20,17,-42);q.closePath()},'#dbe3c8');
      const left=s.sandStart===null?1:clamp((t-s.sandStart)/4,0,1);
      poly(c,[[-14,38],[14,38],[0,38-30*left]],'#bf9453',null);
      poly(c,[[-12*(1-left),-33*(1-left)],[12*(1-left),-33*(1-left)],[0,-2]],'#bf9453',null);
      if(s.sandStart!==null&&left<1)line(c,[[0,-1],[0,34]],gold,1.6);
    });
    spot(c,630,270,73,11);potShape(c,632,221,55,'#8f7660');oval(c,632,221,54,15,'#594f42');
    [[604,218,13],[628,214,16],[651,217,15]].forEach(([x,y,r])=>oval(c,x,y,r,r*.73,'#73776a'));
    for(let j=0;j<6;j++){const age=(t*.58+j*.19)%1;const force=clamp(1-(t-s.steam)/4,0,1);if(force>.01){
      c.globalAlpha=(1-age)*force*.85;path(c,q=>{const x=607+j*9,y=207-age*73;q.moveTo(x,y+13);q.bezierCurveTo(x-12,y+4,x+12,y-6,x,y-15)},null,'#fff4d9',3.5);c.globalAlpha=1}}
    // A moving pool of lantern light reveals details while the rest of the workshop stays legible.
    const g=c.createRadialGradient(s.light.x,s.light.y,18,s.light.x,s.light.y,144);
    g.addColorStop(0,'rgba(72,52,26,0)');g.addColorStop(.6,'rgba(50,45,33,.10)');g.addColorStop(1,'rgba(38,43,39,.54)');box(c,0,0,760,370,g,null,0);
    lantern(c,s.light.x+30,s.light.y-39,.28,.06*Math.sin(t*2));
  }
  function cat(c,x,y,a){
    at(c,x,y,0,()=>{spot(c,0,23,46,6);
      path(c,q=>{q.moveTo(13,13);q.bezierCurveTo(49,29,55,-8,41,-10);q.bezierCurveTo(33,-9,39,4,31,6)},null,ink,11);
      path(c,q=>{q.moveTo(13,13);q.bezierCurveTo(49,29,55,-8,41,-10);q.bezierCurveTo(33,-9,39,4,31,6)},null,'#bc8c51',7);
      oval(c,2,9,28,15,'#bf9256');poly(c,[[-34,-10],[-35,-28],[-21,-20],[-8,-24],[-4,-8]],'#c4995f');
      oval(c,-20,-6,18,14,'#c4995f');line(c,[[-32,-7],[-28,-8],[-25,-7]],ink,a?2.2:1.8);line(c,[[-19,-7],[-16,-8],[-13,-7]],ink,1.7);oval(c,-23,-3,2,1.8,'#664935',null);line(c,[[1,-5],[4,2]],'#896544',2.5);line(c,[[8,-4],[11,2]],'#896544',2.5);
      if(a)text(c,'♡',9,-25-Math.sin(a*4)*3,21,'#ab553d');
    })
  }
  function drawLodge(c,s,t){
    lantern(c,184,54,s.hat?1.01:1,s.lampAmp*Math.sin((t-s.lampAt)*5)*Math.exp(-Math.max(0,t-s.lampAt)*.8));
    box(c,526,152,8,52,wood);oval(c,529,204,29,6,wood);
    at(c,530,136,s.fanAngle,()=>{for(let j=0;j<5;j++)at(c,0,0,j*TAU/5,()=>{path(c,q=>{q.moveTo(0,0);q.bezierCurveTo(-5,-20,8,-38,23,-34);q.quadraticCurveTo(28,-17,0,0)},'#b4bc8c');});oval(c,0,0,7,7,gold)});
    box(c,665,133,8,60,wood);box(c,647,190,42,6,wood);
    if(!s.hat){oval(c,669,120,39,8,'#ba9553');poly(c,[[635,119],[666,88],[675,87],[704,119]],'#ddb96e');line(c,[[655,111],[675,107]],'#bc994e',2)}
    spot(c,177,277,81,10);stool(c,176,246,126);oval(c,176,237,51,10,'#d8e4cd');
    for(let j=0;j<5-s.bites;j++){let x=148+(j%3)*27,y=225+Math.floor(j/3)*10;box(c,x-10,y-7,22,13,'#d29957',ink,4);oval(c,x+1,y-7,10,3,'#e8bc78');oval(c,x+1,y-7,2,1.4,red,null)}
    if(s.bites===5)sprig(c,176,235,.7);
    oval(c,394,272,57,13,'#b58652','#96754a',1.8);cat(c,393,248,t-s.catAt<2?t-s.catAt+.1:0);
    [600,643].forEach(x=>{box(c,x,185,7,84,wood);box(c,x+4,247,8,35,wood)});
    box(c,597,184,56,11,'#a66b42');box(c,603,198,46,11,'#c88e56');
    poly(c,[[600,235],[647,234],[655,248],[597,248]],'#cc925a');line(c,[[599,248],[597,281]],ink,5);line(c,[[651,248],[657,279]],ink,5);
    if(s.seated){cursor(c,616,212,'#faf5e7');if(s.hat){poly(c,[[608,216],[621,202],[638,216]],gold)}}
    else if(s.hat){cursor(c,678,144,'#fff7df');poly(c,[[671,146],[683,135],[699,146]],gold)}
  }
  function drawTower(c,s,t){
    spot(c,182,267,94,11);stool(c,183,244,164);
    box(c,126,151,112,83,'#bc824d',ink,10);box(c,134,157,96,66,'#e4c98e',ink,7);
    const marks=['风','雨','钟','鸟','水'];for(let j=0;j<5;j++){let a=-Math.PI+j*Math.PI/4;text(c,marks[j],182+38*Math.cos(a),206+32*Math.sin(a),13,j===2?red:ink)}
    let a=-Math.PI+s.dial*Math.PI/4;oval(c,182,206,15,15,'#966746');line(c,[[182,206],[182+23*Math.cos(a),206+23*Math.sin(a)]],red,4);oval(c,182,206,4,4,gold);
    spot(c,400,265,47,8);const hop=Math.max(0,1-(t-s.squirrelAt))*Math.abs(Math.sin((t-s.squirrelAt)*8))*23;
    at(c,405,243-hop,0,()=>{path(c,q=>{q.moveTo(12,5);q.bezierCurveTo(38,9,47,-17,35,-32);q.bezierCurveTo(19,-48,15,-25,27,-24);q.bezierCurveTo(39,-18,28,-11,12,-12);q.closePath()},'#bd8251');oval(c,0,1,22,13,'#b67c4e');poly(c,[[-27,-12],[-26,-30],[-15,-15]],'#b67c4e');oval(c,-20,-11,13,11,'#c38a59');oval(c,-25,-12,2.5,2.5,ink,null);oval(c,-8,10,12,4,'#cf9b65');});
    box(c,529,53,126,101,'#a5c9bc',ink,3);if(s.hatch){hills(c,590,143,.35);tree(c,632,151,.5)}
    const gap=clamp(s.hatchPos,0,1)*52;
    box(c,531,54,61-gap,96,'#b17c49',ink,2);box(c,591+gap,54,61-gap,96,'#c18b55',ink,2);
    if(gap<38){line(c,[[537,68],[580-gap,128]],'#93623e',3);line(c,[[599+gap,126],[645,68]],'#93623e',3)}
    line(c,[[659,48],[674,54],[674,184+s.hatchPos*15]],'#856640',3);oval(c,674,193+s.hatchPos*15,9,10,gold);
  }
  function fire(c,x,y,size,t){
    at(c,x,y,0,()=>{c.scale(size,size);path(c,q=>{q.moveTo(-20,5);q.quadraticCurveTo(-26,-8,-14,-23);q.quadraticCurveTo(-10,-13,-5,-17);q.lineTo(3,-39-3*Math.sin(5*t));q.quadraticCurveTo(5,-22,12,-20);q.lineTo(16,-29);q.quadraticCurveTo(39,5,11,11);q.closePath()},'#d7753c','#9e5c35',2);
      path(c,q=>{q.moveTo(-9,6);q.quadraticCurveTo(-11,-5,0,-16);q.quadraticCurveTo(1,-5,7,-8);q.quadraticCurveTo(16,8,0,8);q.closePath()},'#ffce61',null)});
  }
  function drawPot(c,s,t){
    spot(c,372,283,94,12);
    poly(c,[[303,252],[320,229],[424,229],[452,254],[440,275],[307,275]],'#938875');
    for(let i=0;i<4;i++){const x=331+i*23;line(c,[[x+7,244],[x,274]],'#685544',6)}
    fire(c,372,266,.5+s.wood*.18,t);
    potShape(c,378,180,77,'#697465');oval(c,378,180,78,23,'#596658',ink,3);
    oval(c,378,180,68,16,s.plum?s.peel?'#ab653f':'#855347':'#c7b17a','#7c694c',1.6);
    for(let i=0;i<3;i++){const a=s.spin+i*TAU/3;oval(c,378+42*Math.cos(a),180+8*Math.sin(a),5,2,s.peel?'#e6ab51':'#dcc89c',null)}
    [-1,1].forEach(n=>{path(c,q=>{q.moveTo(378+n*74,184);q.bezierCurveTo(378+n*108,160,378+n*107,204,378+n*72,201)},null,ink,6)});
    if(s.wood){for(let i=0;i<3;i++){let u=(t*.48+i*.33)%1;c.globalAlpha=1-u;path(c,q=>{let x=354+i*23+Math.sin(t+i)*3,y=161-u*36;q.moveTo(x,y);q.bezierCurveTo(x-6,y-8,x+6,y-11,x,y-17)},null,'#f8ebcb',2.7);c.globalAlpha=1}}
    for(let i=0;i<4;i++){const x=81+i*16,y=250-(i%2)*7;poly(c,[[x-9,y+12],[x+31,y-18],[x+44,y-12],[x+4,y+18]],wood);oval(c,x-2,y+14,8,5,'#d49f62')}
    stool(c,182,168,98);oval(c,183,153,39,10,'#b79d6d');for(let i=0;i<6;i++){let x=159+(i%3)*17,y=151-7*Math.floor(i/3);oval(c,x,y,9,6,'#744941');line(c,[[x,y-3],[x+2,y-7]],'#745d45',1.7)}
    stool(c,592,167,98);oval(c,591,152,39,10,'#c29962');for(let i=0;i<5;i++){const x=565+i*12;path(c,q=>{q.moveTo(x,150);q.quadraticCurveTo(x+7,129,x+15,145)},null,'#cb813d',5)}
    oval(c,631,272,50,9,'#aa8f65',null);potShape(c,629,244,32,'#c7d4c1');oval(c,629,244,32,8,s.served?'#a86c48':'#e5edda');line(c,[[620,251],[637,251]],blue,1.5);
    let a=-.45+.2*Math.sin(s.spin);at(c,395,179,a,()=>{line(c,[[0,0],[43,-57]],ink,7);line(c,[[0,0],[43,-57]],'#c18c58',4)});
  }
  const drawers={yard:drawYard,kiln:drawKiln,lodge:drawLodge,tower:drawTower,pot:drawPot};
  const messages={
    volley:'彩球飞起来了，落地前可以再拍一次。',tether:'绳球绕着立柱荡开。',rocker:'跷板压低了一端，再压另一端。',wheel:'转盘开始旋转。',
    tile:'灯光里能看见瓦件的弯曲截面。',join:'榫头插入卯眼，两件木料由此相接。',hour:'沙漏已经翻转，等细沙流过狭口。',steam:'水遇热石，白汽升起。',
    lamp:'宫灯随手势摇晃。',fan:'凉扇转了起来。',cat:'狸奴眯起眼睛，轻轻叫了一声。',squirrel:'松鼠竖起蓬松的尾巴。',
    stir:'搅动铜匙，乌梅与陈皮的颜色渐渐融开。',serve:'梅饮已经盛进青瓷盏。'
  };
  function makeState(){
    return {ball:{x:117,y:184,vx:0,vy:0},rope:0,ropeV:0,tilt:0,tiltV:0,wheel:0,wheelV:0,
      light:{x:170,y:192},sandStart:null,steam:-100,lampAt:-100,lampAmp:.4,fanAngle:0,fanV:0,bites:0,
      catAt:-100,seated:false,hat:false,dial:0,hatch:false,hatchPos:0,squirrelAt:-100,
      plum:false,peel:false,wood:0,turns:0,spin:0,served:false};
  }
  function play(id,container,hooks={}){
    const cfg=rooms[id];if(!cfg||!container)return ()=>{};
    if(active)active.cleanup();
    const root=document.createElement('section');root.className='folk-room';
    root.innerHTML='<div class="folk-view"><canvas role="img"></canvas></div><div class="folk-status"><span class="folk-say" aria-live="polite"></span><span class="folk-goal"></span></div><div class="folk-actions"></div>';
    container.append(root);
    const cv=root.querySelector('canvas'),c=cv.getContext('2d'),say=root.querySelector('.folk-say'),goal=root.querySelector('.folk-goal'),bar=root.querySelector('.folk-actions');
    cv.setAttribute('aria-label',cfg.intro);
    const state=makeState(),found=new Set(),seen=new Set(),buttons=new Map(),pending=new Set();
    let hover=null,frame=0,disposed=false,won=false,last=performance.now()/1000,pointer=null,down=null,stirOrigin=null,dragged=false,repeatNonce=0;
    const time=()=>performance.now()/1000;
    const sayIt=(str)=>{say.textContent=str};
    const ping=hz=>{if(typeof hooks.sound==='function')hooks.sound(hz)};
    function later(fn,ms){const timer=setTimeout(()=>{pending.delete(timer);if(!disposed)fn()},ms);pending.add(timer)}
    function updateCount(){goal.textContent=cfg.goal+' '+Math.min(found.size,cfg.total)+'/'+cfg.total}
    function grant(key){
      if(found.has(key))return;
      found.add(key);const btn=buttons.get(key);if(btn)btn.dataset.found='true';updateCount();
      if(found.size>=cfg.total&&!won){
        won=true;
        hooks.finish?.(cfg.award,'已完成「'+cfg.award+'」中的场景体验。');
        later(()=>sayIt('已完成「'+cfg.award+'」。'),720);
      }
    }
    function run(action,value,peer){
      if(!cfg.toys.some(b=>b.id===action))return;
      const s=state,t=time(),p=value||{};let lineText=messages[action]||'';
      if(id==='yard'){
        if(action==='volley'){s.ball.vx=(p.side||1)*112;s.ball.vy=-230;ping(411)}
        if(action==='tether'){s.ropeV=(p.side||1)*5.3;ping(336)}
        if(action==='rocker'){s.tiltV=(p.side||1)*2.5;ping(255)}
        if(action==='wheel'){s.wheelV=clamp(s.wheelV+(p.side||1)*4.6,-15,15);ping(480)}
        grant(action);
      }
      if(id==='kiln'){
        const prop=cfg.toys.find(toy=>toy.id===action);s.light={x:prop.x,y:prop.y};
        if(action==='hour'){if(s.sandStart===null||t-s.sandStart>4)s.sandStart=t;ping(530)}
        else {if(action==='steam'){s.steam=t;ping(207)}else ping(action==='join'?390:610);grant(action)}
      }
      if(id==='lodge'){
        switch(action){
          case 'cake':s.bites=(s.bites%5)+1;lineText='轻咬一口，盘中还剩 '+(5-s.bites)+' 块枣糕。';ping(526);break;
          case 'lamp':s.lampAt=t;s.lampAmp=(p.side||1)*.52;ping(571);break;
          case 'fan':s.fanV=12;ping(310);break;
          case 'cat':s.catAt=t;ping(760);later(()=>ping(610),110);break;
          case 'hat':s.hat=!s.hat;lineText=s.hat?'席帽戴在你的光标上。':'你把席帽挂回了木架。';ping(450);break;
          case 'seat':s.seated=!s.seated;lineText=s.seated?'你在木椅上歇脚。':'你离开了木椅。';ping(298);break;
        }
        grant(action);
      }
      if(id==='tower'){
        if(action==='dial'){
          s.dial=Number.isInteger(p.index)?clamp(p.index,0,4):(s.dial+1)%5;
          const labels=['山风','雨声','钟声','鸟语','水声'];lineText='听音盘转到「'+labels[s.dial]+'」。';
          ping([247,294,392,588,330][s.dial]);if(s.dial===2){later(()=>ping(784),120);grant(action)}
        }else if(action==='hatch'){s.hatch=!s.hatch;lineText=s.hatch?'木窗开启，山脊从窗缝间显出来。':'木窗缓缓合拢。';ping(277);grant(action)}
        else {s.squirrelAt=t;ping(880);grant(action)}
      }
      if(id==='pot'){
        if(action==='wood'){s.wood=Math.min(3,s.wood+1);lineText='炉下已添 '+s.wood+' 根柴。';ping(245);grant(action)}
        if(action==='plum'||action==='peel'){s[action]=true;s.served=false;lineText=action==='plum'?'投入乌梅，釜中的水逐渐泛红。':'投入陈皮，水面浮起橙色细条。';ping(action==='plum'?340:420);grant(action)}
        if(action==='stir'){s.spin+=1.7;if(s.plum&&s.peel&&s.wood){s.turns++;lineText=s.turns>=2?'梅饮已调匀，可以舀一盏。':'再搅一次就能出锅。'}else{lineText='先添柴，下乌梅、陈皮，再来搅拌。'}ping(435)}
        if(action==='serve'){
          if(s.wood&&s.plum&&s.peel&&s.turns>=2){s.served=true;ping(620);grant(action)}
          else {lineText='还差'+[!s.wood?'添柴':'',!s.plum?'乌梅':'',!s.peel?'陈皮':'',s.turns<2?'搅拌两次':''].filter(Boolean).join('、')+'。';ping(220)}
        }
      }
      if(lineText)sayIt((peer?'同游 · ':'')+lineText);
    }
    const session=Math.random().toString(36).slice(2);
    function local(action,value){
      const event={kind:'folk',room:id,action,value:value||{},nonce:session+'-'+(++repeatNonce)};
      seen.add(event.nonce);run(action,event.value,false);hooks.broadcast?.(event);
    }
    function receive(event){
      if(!event||event.kind!=='folk'||event.room!==id||typeof event.nonce!=='string'||seen.has(event.nonce))return;
      seen.add(event.nonce);if(seen.size>300)seen.delete(seen.values().next().value);
      run(event.action,event.value,true);
    }
    function pointerTo(e){
      const rect=cv.getBoundingClientRect();return {x:(e.clientX-rect.left)*W/rect.width,y:(e.clientY-rect.top)*H/rect.height};
    }
    function hit(p){
      return cfg.toys.find(k=>Math.abs(p.x-k.x)<k.width/2&&Math.abs(p.y-k.y)<k.height/2);
    }
    function actOn(toy,p){
      if(!toy)return;const side=p.x<toy.x?-1:1;
      if(id==='tower'&&toy.id==='dial'&&dragged){
        let angle=Math.atan2(Math.min(0,p.y-206),p.x-182);
        local(toy.id,{index:clamp(Math.round((angle+Math.PI)/(Math.PI/4)),0,4)});
      }else local(toy.id,{side});
    }
    cv.onpointerdown=e=>{
      if(pointer!==null)return;pointer=e.pointerId;cv.setPointerCapture(pointer);
      down=pointerTo(e);dragged=false;hover=hit(down)||null;stirOrigin=null;
      if(id==='kiln')state.light=down;
      if(id==='pot'&&hover?.id==='stir')stirOrigin=Math.atan2(down.y-182,down.x-378);
    };
    cv.onpointermove=e=>{
      const p=pointerTo(e);if(pointer!==null&&e.pointerId!==pointer)return;
      if(id==='kiln')state.light=p;hover=hit(p)||null;
      if(!down)return;if(Math.hypot(p.x-down.x,p.y-down.y)>7)dragged=true;
      if(id==='pot'&&stirOrigin!==null&&Math.hypot(p.x-378,p.y-182)<119){
        const angle=Math.atan2(p.y-182,p.x-378),delta=Math.atan2(Math.sin(angle-stirOrigin),Math.cos(angle-stirOrigin));
        if(Math.abs(delta)>1.1){stirOrigin=angle;local('stir',{})}
      }
    };
    cv.onpointerup=e=>{
      if(e.pointerId!==pointer||!down)return;let p=pointerTo(e);
      const toy=hit(down);if(toy&&(toy===hit(p)||(dragged&&['dial','volley','rocker','tether','wheel'].includes(toy.id))))actOn(toy,p);
      pointer=null;down=null;stirOrigin=null;
    };
    cv.onpointercancel=cv.onlostpointercapture=()=>{down=null;pointer=null;stirOrigin=null};
    cv.onpointerleave=()=>{if(pointer===null)hover=null};
    cfg.toys.forEach(toy=>{
      const button=document.createElement('button');button.type='button';button.textContent=toy.label;
      button.onclick=()=>local(toy.id,{});button.onfocus=()=>{hover=toy};button.onblur=()=>{hover=null};
      bar.append(button);buttons.set(toy.id,button);
    });
    function draw(now){
      if(disposed)return;
      let t=now/1000,dt=clamp(t-last,0,.035);last=t;
      if(hooks.paused?.()){frame=requestAnimationFrame(draw);return;}
      if(id==='yard'){
        const b=state.ball;b.vy+=395*dt;b.x+=b.vx*dt;b.y+=b.vy*dt;
        if(b.y>249){b.y=249;b.vy=Math.abs(b.vy)>18?-Math.abs(b.vy)*.47:0;b.vx*=.91}
        if(b.x<43||b.x>209){b.x=clamp(b.x,43,209);b.vx*=-.76}
        state.ropeV+=(-state.rope*12-state.ropeV*1.4)*dt;state.rope+=state.ropeV*dt;
        state.tiltV+=(-state.tilt*18-state.tiltV*2.1)*dt;state.tilt=clamp(state.tilt+state.tiltV*dt,-.36,.36);
        state.wheel+=state.wheelV*dt;state.wheelV*=Math.exp(-.83*dt);
      }else if(id==='lodge'){state.fanAngle+=state.fanV*dt;state.fanV*=Math.exp(-.85*dt)}
      else if(id==='tower'){state.hatchPos+=(Number(state.hatch)-state.hatchPos)*(1-Math.exp(-dt*7))}
      else if(id==='kiln'&&state.sandStart!==null&&t-state.sandStart>4&&!found.has('hour')){grant('hour');sayIt('细沙流尽，候时完成。')}
      const dpr=Math.min(3,window.devicePixelRatio||1),width=Math.max(1,Math.round(cv.clientWidth*dpr)),height=Math.max(1,Math.round(width*H/W));
      if(cv.width!==width||cv.height!==height){cv.width=width;cv.height=height}
      c.setTransform(width/W,0,0,height/H,0,0);c.lineJoin='round';c.lineCap='round';
      roomShell(c,id);drawers[id](c,state,t);
      cfg.toys.forEach(toy=>{
        // Keep small labels on the ground below each prop so the illustration stays readable.
        let y=clamp(toy.y+toy.height*.47,58,344);
        if(id==='yard')y=toy.id==='wheel'?224:295;
        if(id==='lodge'&&toy.id==='lamp')y=142;
        if(id==='pot'&&toy.id==='stir')y=297;
        tag(c,toy.x,y,toy.label,hover===toy);
      });
      frame=requestAnimationFrame(draw);
    }
    function cleanup(){
      if(disposed)return;disposed=true;cancelAnimationFrame(frame);pending.forEach(clearTimeout);root.remove();if(active?.cleanup===cleanup)active=null;
    }
    active={receive,cleanup};sayIt(cfg.intro);updateCount();frame=requestAnimationFrame(draw);return cleanup;
  }
  window.Folk={play,receive:event=>active?.receive(event)};
})();
