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
  function art(c,name,x,y,width,angle=0,anchor=1){
    const image=GardenArt.images.get(name);if(!image)return;
    const height=width*image.height/image.width;
    c.save();c.translate(x,y);c.rotate(angle);c.drawImage(image,-width/2,-height*anchor,width,height);c.restore();
  }
  function roomShell(c,id,b){
    const bg=GardenArt.images.get('studio');
    if(id!=='yard'&&bg){
      const scale=Math.max(b.w/bg.width,b.h/bg.height),w=bg.width*scale,h=bg.height*scale;
      c.drawImage(bg,b.x+(b.w-w)/2,b.y+(b.h-h)/2,w,h);return;
    }
    c.fillStyle='#aeb598';c.fillRect(b.x,b.y,b.w,b.h);
    const ground=GardenArt.images.get('ground');
    if(ground){const pattern=c.createPattern(ground,'repeat');pattern.setTransform(new DOMMatrix().scale(.36));c.fillStyle=pattern;c.fillRect(b.x,b.y,b.w,b.h);}
    art(c,'scholar',32,150,205);art(c,'pine',730,152,200);
    art(c,'ferns',90,310,115);art(c,'rocks',735,325,78);
    c.strokeStyle='#cfc2a0';c.lineWidth=66;c.lineCap='round';
    c.beginPath();c.moveTo(b.x-20,298);c.bezierCurveTo(130,275,360,345,b.x+b.w+20,294);c.stroke();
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
    spot(c,s.ball.x,263,Math.max(9,22-(263-s.ball.y)*.07),4);
    art(c,'leatherball',s.ball.x,s.ball.y,34,0,.5);
    art(c,'tetherpost',319,269,94);
    const rx=323+54*Math.sin(s.rope),ry=105+83*Math.cos(s.rope);
    line(c,[[321,104],[rx,ry]],'#756c4a',1.5);art(c,'leatherball',rx,ry,27,0,.5);
    art(c,'seesawbase',493,299,108);
    art(c,'seesawplank',516,232,173,s.tilt,.56);
    art(c,'wheelstand',663,214,36);
    c.save();c.translate(663,166);c.scale(1,.40);art(c,'turntable',0,0,129,s.wheel,.5);c.restore();
  }
  function drawKiln(c,s,t){
    art(c,'rubbingdesk',151,268,133);art(c,'stone',311,280,127);
    art(c,'hourglass',477,241,73,s.sandStart!==null?Math.min(1,(t-s.sandStart)/.6)*Math.PI:0,.5);
    if(s.sandStart!==null&&t-s.sandStart<4){
      const amount=Math.max(0,1-(t-s.sandStart)/4);
      c.globalAlpha=.6;poly(c,[[464,238],[490,238],[477,238-amount*23]],'#d5ac5e',null);line(c,[[477,220],[477,236]],'#d7b566',.7);c.globalAlpha=1;
    }
    art(c,'cauldron',632,280,139);
    for(let j=0;j<6;j++){const age=(t*.58+j*.19)%1,force=clamp(1-(t-s.steam)/4,0,1);if(force>.01){
      c.globalAlpha=(1-age)*force*.7;path(c,q=>{const x=607+j*9,y=207-age*73;q.moveTo(x,y+13);q.bezierCurveTo(x-12,y+4,x+12,y-6,x,y-15)},null,'#fff4d9',2.7);c.globalAlpha=1}}
    const g=c.createRadialGradient(s.light.x,s.light.y,18,s.light.x,s.light.y,190);
    g.addColorStop(0,'rgba(72,52,26,0)');g.addColorStop(.6,'rgba(50,45,33,.10)');g.addColorStop(1,'rgba(27,34,28,.62)');box(c,-500,-500,1800,1400,g,null,0);
    art(c,'lanterns',s.light.x+22,s.light.y-22,39,.04*Math.sin(t*2));
  }
  function drawLodge(c,s,t){
    const swing=s.lampAmp*Math.sin((t-s.lampAt)*5)*Math.exp(-Math.max(0,t-s.lampAt)*.8);
    art(c,'lanterns',184,139,87,swing,.1);
    art(c,'fanframe',530,204,104);
    art(c,'fanrotor',530,145,79,s.fanAngle,.5);
    art(c,'chair',669,198,78);
    if(!s.hat)art(c,'strawhat',669,120,61);
    art(c,'table',176,284,144);
    c.save();c.beginPath();c.rect(123,204,108*(5-s.bites)/5,60);c.clip();art(c,'cake',176,247,100);c.restore();
    if(s.bites===5)art(c,'plumdish',176,246,86);
    const breathing=1+Math.sin(t*1.6)*.008;
    c.save();c.translate(393,276);c.scale(breathing,1);art(c,'cat',0,0,142);c.restore();
    if(t-s.catAt<2){c.globalAlpha=Math.max(0,1-(t-s.catAt)/2);text(c,'♡',405,196-(t-s.catAt)*13,22,'#b77258');c.globalAlpha=1;}
    art(c,'chair',626,284,94);
    if(s.seated)cursor(c,616,212,'#faf5e7');
    if(s.hat){const x=s.seated?620:678,y=s.seated?214:144;poly(c,[[x-12,y],[x,y-13],[x+14,y]],'#d2b67d','#866d46',1);}
  }
  function drawTower(c,s,t){
    art(c,'listeningbox',182,270,158);
    const a=-Math.PI+s.dial*Math.PI/4;
    line(c,[[182,206],[182+23*Math.cos(a),206+23*Math.sin(a)]],'#8a4e37',2.2);oval(c,182,206,3,3,'#d4b37a',null);
    const hop=Math.max(0,1-(t-s.squirrelAt))*Math.abs(Math.sin((t-s.squirrelAt)*8))*23;
    art(c,'squirrel',405,267-hop,101);
    // The two carved shutters slide away from their shared centre.
    const gap=clamp(s.hatchPos,0,1)*52;
    c.save();c.beginPath();c.rect(531,54,121,96);c.clip();
    c.fillStyle='#96b1a1';c.fillRect(531,54,121,96);art(c,'pine',638,154,101);
    const wood=c.createLinearGradient(531,0,652,0);wood.addColorStop(0,'#9f744e');wood.addColorStop(.55,'#bc9468');wood.addColorStop(1,'#8f6848');
    box(c,531-gap,54,60,96,wood,'#67543c',1,1);box(c,591+gap,54,61,96,wood,'#67543c',1,1);
    for(let j=0;j<7;j++){line(c,[[537+j*7-gap,60],[537+j*7-gap,142]],'#d0ac754c',.6);line(c,[[598+j*7+gap,60],[598+j*7+gap,142]],'#d0ac754c',.6);}c.restore();
    line(c,[[659,48],[674,54],[674,184+s.hatchPos*15]],'#856640',1.8);oval(c,674,193+s.hatchPos*15,6,8,'#c1a365','#736444',1);
  }
  function fire(c,x,y,size,t){
    at(c,x,y,0,()=>{c.scale(size,size);path(c,q=>{q.moveTo(-20,5);q.quadraticCurveTo(-26,-8,-14,-23);q.quadraticCurveTo(-10,-13,-5,-17);q.lineTo(3,-39-3*Math.sin(5*t));q.quadraticCurveTo(5,-22,12,-20);q.lineTo(16,-29);q.quadraticCurveTo(39,5,11,11);q.closePath()},'#d7753c','#9e5c35',2);
      path(c,q=>{q.moveTo(-9,6);q.quadraticCurveTo(-11,-5,0,-16);q.quadraticCurveTo(1,-5,7,-8);q.quadraticCurveTo(16,8,0,8);q.closePath()},'#ffce61',null)});
  }
  function drawPot(c,s,t){
    art(c,'cauldron',378,285,199);
    if(s.wood)fire(c,378,269,.25+s.wood*.065,t);
    oval(c,378,126,68,17,s.plum?s.peel?'#935d3fd9':'#6e463cd9':'#c2ad7bc9',null);
    for(let i=0;i<3;i++){const a=s.spin+i*TAU/3;oval(c,378+42*Math.cos(a),126+8*Math.sin(a),5,2,s.peel?'#dfaf65':'#cdbb91',null)}
    if(s.wood)for(let i=0;i<3;i++){const u=(t*.48+i*.33)%1;c.globalAlpha=(1-u)*.6;path(c,q=>{let x=354+i*23+Math.sin(t+i)*3,y=152-u*36;q.moveTo(x,y);q.bezierCurveTo(x-6,y-8,x+6,y-11,x,y-17)},null,'#f8ebcb',1.7);c.globalAlpha=1;}
    art(c,'timber',115,290,123);art(c,'table',184,264,145);art(c,'table',590,264,145);art(c,'plumdish',184,210,104);art(c,'peeldish',590,210,104);
    c.globalAlpha=s.served?1:.66;art(c,'teacup',629,283,75);c.globalAlpha=1;
    at(c,395,126,-.45+.2*Math.sin(s.spin),()=>{line(c,[[0,0],[43,-57]],'#644c34',4);line(c,[[0,0],[43,-57]],'#bc9666',2);});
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
    cv.tabIndex=0;
    let cursorPosition={x:W/2,y:H*.67};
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
      const r=cv.getBoundingClientRect(),scale=Math.min(r.width/W,r.height/H);return {x:(e.clientX-r.left-(r.width-W*scale)/2)/scale,y:(e.clientY-r.top-(r.height-H*scale)/2)/scale};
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
      cursorPosition=p;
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
      const dpr=Math.min(2,window.devicePixelRatio||1),width=Math.max(1,Math.round(cv.clientWidth*dpr)),height=Math.max(1,Math.round(cv.clientHeight*dpr));
      if(cv.width!==width||cv.height!==height){cv.width=width;cv.height=height}
      const scale=Math.min(width/W,height/H),ox=(width-W*scale)/2,oy=(height-H*scale)/2;
      c.setTransform(scale,0,0,scale,ox,oy);c.lineJoin='round';c.lineCap='round';
      roomShell(c,id,{x:-ox/scale,y:-oy/scale,w:width/scale,h:height/scale});drawers[id](c,state,t);
      c.save();c.translate(cursorPosition.x,cursorPosition.y);c.scale(dpr/scale,dpr/scale);cursor(c,0,0,'#fffbed');c.restore();
      if(pointer!==null&&down){c.globalAlpha=.6;oval(c,down.x,down.y,4,2,'#f1dfb8',null);c.globalAlpha=1;}
      frame=requestAnimationFrame(draw);
    }
    function cleanup(){
      if(disposed)return;disposed=true;cancelAnimationFrame(frame);pending.forEach(clearTimeout);root.remove();if(active?.cleanup===cleanup)active=null;
    }
    active={receive,cleanup};sayIt(cfg.intro);updateCount();frame=requestAnimationFrame(draw);return cleanup;
  }
  window.Folk={play,receive:event=>active?.receive(event)};
})();
