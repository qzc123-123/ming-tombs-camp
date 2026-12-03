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
  const P = (u, v, h=0) => [325 + .95*(u-v), 132 + .367*(u+v)-.85*h];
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

  function backdrop(id, room) {
    const boat=id==='boat';
    const cloud=(x,y,k)=>at(x,y,path('M-39 4q1-6 13-5q2-11 13-8q12-17 25-3q13-5 17 6q13 0 15 7Z','#fcf3d4','none'),k);
    let art=box(-3,-3,656,368,0,room.sky,'none')+ell(576,43,20,20,'#fff3ca')+cloud(63,46,.9)+cloud(490,20,.6)+cloud(161,25,.5);
    art+=path('M0 113l44-35 17 5 51-39 43 40 25-12 40 27 38-46 15 8 29-29 48 45 16-7 37 21 43-42 29 25 45-18 53 38 36-29 37 26 23-14v90H0Z','#98b8a0','none');
    art+=path('M0 140q77-47 149-30t113 5q54-44 140-17t132 6q67-25 116-12v68H0Z','#749b80','none');
    art+=path('M0 145q64-32 127-12t139-4q67-28 134 1t118-6q70-24 132-1v239H0Z',boat?'#72b6b0':'#95b47d','none');
    if(boat) {
      art+=many(46,i=>at(8+i*67%641,141+i*37%210,path('M-10 2q8-3 17 0m4 1 4-1','none',i%3?'#a5d6c5':'#568f93',1.7)));
    } else {
      art+=many(80,i=>{const x=i*109%650,y=158+i*53%208;return at(x,y,path('M-3 0l-1-4 3 3 2-6 1 6 4-3','none',i%4?'#7b9c69':'#c6c88c',1.4),.8+i%3*.1);});
    }
    const pine=(x,y,s)=>at(x,y,path('M-5 1l3-43h3l4 43Z','#896c48')+path('M0-73l16 22-6-1 14 19-9-1 15 14q-29 11-58 0l15-16-8 2 14-18-7 2Z','#4f8165','#456d52')+path('M0-58q6 10 11 11m-20 11q8-2 12-10m0 17q12 7 21 5','none','#739d75',2),s);
    if(!boat) art+=pine(24,200,.93)+pine(56,171,.76)+pine(616,165,.78)+pine(635,185,.91);
    return art;
  }

  function scene(id, r) {
    const boat=id==='boat', lib=id==='library', side=280;
    const wpt=(axis,t,z)=>axis?P(t,0,z):P(0,t,z);
    const wall=(axis,start,end,lo,hi,color,edge=ink)=>poly([wpt(axis,start,lo),wpt(axis,end,lo),wpt(axis,end,hi),wpt(axis,start,hi)],color,edge);
    const beam=(axis,t,z,length,color,width)=>line([wpt(axis,t,z),wpt(axis,t+length,z)],color,width);
    const window=(axis,a,b,base,top)=>{
      let art=wall(axis,a,b,base,top,'#abccbd');
      const loc=(t,h)=>wpt(axis,a+(b-a)*t,base+(top-base)*h);
      art+=poly([loc(0,0),loc(0,.31),loc(.18,.56),loc(.32,.38),loc(.52,.76),loc(.7,.44),loc(.88,.56),loc(1,.48),loc(1,0)],'#80a88b','none');
      art+=poly([loc(0,0),loc(0,.17),loc(.22,.28),loc(.34,.2),loc(.63,.37),loc(1,.17),loc(1,0)],'#67947d','none');
      art+=many(5,i=>line([loc(i/4,0),loc(i/4,1)],r.beam,3))+many(2,i=>line([loc(0,.15+i*.68),loc(1,.15+i*.68)],r.beam,2));
      return art+beam(axis,a,base,b-a,'#704c37',5)+beam(axis,a,top,b-a,'#78513e',5);
    };
    let art=backdrop(id,r)+ell(327,245,252,87,boat?'#589b98':'#79986b');
    if(boat) {
      art+=poly([P(-28,-12,-2),P(267,-14,-4),P(300,18,-7),P(306,269,-5),P(287,308,-5),P(23,300,-4),P(-17,265,-6)],'#845942');
    }
    art+=plank(0,0,-10,side,side,10,r.floor,'#9a704b','#795e46');
    art+=many(14,i=>line([P(i*20,0),P(i*20,side)],r.grain,1.25))+many(14,i=>{
      const u=i*20; const v=30+(i*61)%219;
      return line([P(u,v),P(u+20,v)],r.grain,1.1)+line([P(u+5,v-9),P(u+7,v-20),P(u+5,v-25)],r.grain,.85);
    });
    for(const axis of [0,1]){
      if(!boat) art+=wall(axis,0,side,0,118,axis?r.wall:'#ceb38b');
      else art+=wall(axis,0,side,0,38,'#ae8054');
      art+=beam(axis,0,5,side,'#79513a',7);
      if(!boat){
        art+=beam(axis,0,32,side,r.beam,4);
        art+=window(axis,24,lib&&axis?115:150,45,95);
        if(lib&&axis){
          art+=wall(axis,133,259,22,100,'#886140');
          for(let row=0;row<3;row++){
            for(let i=0;i<11;i++){
              const t=137+i*10.7;
              art+=wall(axis,t,t+7.5,25+row*22,42+row*22-i%3*2,['#b6bd98','#d6ba7a','#aa6650','#8a9a91'][i%4]);
            }
            art+=beam(axis,133,24+row*22,127,'#6e503a',4);
          }
        }else{
          const a=173;
          art+=wall(axis,a,247,38,100,'#d1ae78','#876444')+wall(axis,a+4,243,42,95,'#eddbb4','#b89d72');
          const t=(x,z)=>wpt(axis,a+x,42+z);
          art+=poly([t(7,4),t(7,15),t(20,27),t(27,19),t(37,36),t(53,21),t(61,26),t(61,8)],axis?'#81a18a':'#9ca88b','none');
          art+=line([t(12,8),t(32,12),t(46,9)],'#8f9e7e');
          art+=wall(axis,a+53,a+58,46,52,'#ad6251','none');
        }
      }
      for(const t of [0,156,side]) {
        art+=line([wpt(axis,t,1),wpt(axis,t,boat?45:117)],'#654836',8)+line([wpt(axis,t,1),wpt(axis,t,boat?46:118)],r.beam,5);
      }
      art+=beam(axis,0,boat?40:113,side,'#674737',9)+beam(axis,0,boat?42:116,side,'#ac7852',4);
    }
    if(!boat) {
      art+=poly([P(-11,-10,125),P(-11,289,125),P(3,285,112),P(3,0,112)],'#5b7367')+poly([P(-11,-10,125),P(287,-10,125),P(286,4,112),P(2,4,112)],'#738775');
      art+=many(18,i=>line([P(-11,6+i*16,125),P(3,6+i*16,112)],'#8b9e83',1.5)+line([P(6+i*16,-10,125),P(6+i*16,4,112)],'#536f63',1.3));
    }else{
      // Coiled mooring rope and a short landing plank.
      art+=plank(256,249,-3,43,18,4,'#c69d69','#8b694b','#886140')+at(...P(235,249),ell(0,0,13,4,'none','#845c3e',2)+ell(1,-1,9,2.6,'none','#dec28a',2));
    }
    // Woven mat laid flat on the floor.
    if(!boat){
      art+=patch(86,72,.1,106,127,id==='drum'?'#a85c49':'#b59562')+patch(90,76,.2,98,119,id==='drum'?'#d6a56c':'#d0b87c')+patch(94,80,.3,90,111,id==='drum'?'#b06850':'#c4aa70');
      for(const v of [86,182]) art+=many(11,i=>line([P(100+i*7,v),P(104+i*7,v+4),P(108+i*7,v)],'#f0d5a0',1.4));
    }
    return art;
  }

  const table = () => path('M-32-15v20l4 2 1-20m45-3 1 17 4-1 1-19m7-7 1 17 4-2 1-20','#96603b')+
    path('M-38-18L-17-29 36-21 15-9Z','#cf945a')+path('M-38-18l53 9v5l-52-9Z','#9a6844')+path('M15-9l21-12v5L15-4Z','#83573b');
  const scroll = (color, mark) => path('M-18-26l26 3 12 6-26 2-17-5Z','#f3dfad')+
    path('M-19-26q-6 0-5 4l16 6q-2-4 3-5Z',color)+
    path('M2-22l9 2m-13 0 7 2','none','#a3835e',1)+
    (mark?box(4,-20,4,2.4,.4,'#aa5844','none'):'');
  function itemArt(type, used) {
    const glow=used?'#e4c267':'#d2ab74';
    if(type==='stone') return path('M-28-10l23-9 30 8-22 10Z','#b6b6a2')+path('M-28-10L3-1v7l-30-8Z','#959784')+path('M3-1l22-10v7L3 6Z','#7e8476')+
      ell(-2,-11,9,3.4,'#686f60','#848779')+(used?path('M-8-11l2-5 11 2-1 6Z','#bca37a'):'' );
    if(type==='timber') return [0,1,2].map((j)=>at(-14+j*12,1-j%2*6,path('M-18 1l34-23 10 4L-8 6Z','#c88b50')+path('M-8 6l34-24v6L-7 11Z','#a97147')+ell(-13,6,6,4,'#d8ad70','#85603f')+line([[0,-6],[17,-17]],'#dbad6a',1.4))).join('');
    if(type==='bench') return table()+at(0,-22,path('M-5 0l17-10 2 2L-2 3Z','#c3945a')+path('M-15-7l8-5 11 7-9 6Z','#97734e')+path('M-15-7l10 8v6l-10-8Z','#b8895b')+path('M-5 1l9-6v6l-9 6Z','#806040'));
    if(type==='press') return table()+scroll('#a58154')+at(12,-20,box(-8,-9,13,8,2,'#777c64')+ell(-2,-9,6,2,'#a9ad92'));
    if(type==='folio'||type.endsWith('Scroll')) {
      const col=({folio:'#668c80',dingScroll:'#92694f',changScroll:'#af6248',jingScroll:'#668c80'})[type];
      return table()+at(0,0,path('M-24-23l22-7 24 8-22 8Z',col)+path('M-22-22l21 6 20-6v3l-20 6-21-6Z','#ebd5a7')+path('M-18-24l13-3 5 2-13 3Z','#eddaae','none')+line([[4,-18],[21,-23]],'#e7ca97',1.2))+
        (used?at(11,-23,ell(0,0,4,2,'#bb5d41')):'');
    }
    if(type.endsWith('Drum')) {
      const factor=type==='bigDrum'?1.13:type==='midDrum'?.89:.67;
      return at(0,0,path('M-19 0l4-10h7l-3 11m20-7 3 6 5 1-2-11','#8d603c')+
        path('M-23-30q-4 13 3 23q18 12 38 0q8-13 3-25Z','#b35443')+
        ell(0,-30,23,12,'#e6c895')+ell(-1,-30,17,8.1,'none','#ba9365',1)+
        path('M-22-23q20 12 43-1M-20-9q19 11 38-1','none','#d7a561',2.5)+
        many(7,i=>ell(-18+i*6,-20+4*Math.sin(i*.52),1.1,1.3,'#edd3a1'))+
        path('M-12-38l19 12m5-13-17 12','none','#895936',2.3)+ell(7,-26,2,2,'#a16d42')+ell(-5,-27,2,2,'#a16d42'),factor);
    }
    if(type==='bells') return path('M-27 1l4-46h4l-2 44m40 2-2-46h4l4 46Z','#a46b44')+
      path('M-31-47q7-4 10-2q20 6 42 1l9 2-2 4q-28 3-58-1Z','#a96941')+
      many(4,i=>at(-14+i*10,-40,path('M0 0v5','none',ink,2)+path('M-2 4q-3 3-3 11l-3 7q5 4 14-1l-3-6-2-10Z',i%2?'#a89c68':'#c0a569'),.88-i*.06));
    if(type==='pennant') return path('M-4 0l3-54h3L2 1Z','#ac7b47')+
      '<g class="walk-pennant">'+path('M1-52q12-5 20 0q7 2 10-1l-5 8 4 4q-8 2-16-2q-7-3-13 0Z','#ce7051')+path('M5-50q9-3 15 1','none','#edbd70',2)+'</g>'+ell(0,1,8,2,'#946c46');
    if(type==='sail') return path('M-3-2l4-70 3 1-3 70Z','#987044')+path('M2-66L-21-8l22 5 23-10Z',used?'#f7e4b2':'#d9c29b')+
      path(used?'M1-64q12 32 23 51M1-50l17 19m-22-4 19 20m-24-6 12 8':'M2-61q-5 25-9 45l9 6 5-20-3-31','none','#af9368',1.3)+path('M-8 1h18','none','#785b40',4);
    if(type==='helm') return path('M-7 3l5-33 7-1-1 35Z','#9a6b43')+path('M-24-23l43-14 3 3-43 17Z','#bc8a54')+ell(0,-28,4,3,'#e0b476');
    if(type==='skiff') return path('M-35-7q31-8 66-9q-4 16-23 20Q-17 7-35-7Z','#a96e44')+path('M-35-7l16 3q26-1 50-12q-31 0-66 9Z','#dfae73')+
      path('M-22-6q21-5 42-7q-20 8-40 9Z','#796044')+path('M-5-8l4 4m6-6 4 4','none','#dfa978',2.7)+path('M-9-15l25 16 6 1-4-5-26-14Z','#c39558');
    if(type==='scope') return path('M1-21L-14 2m16-23 13 24m-13-24 1 20','none','#876544',3.4)+
      path('M-17-14l30-23 6 6-29 23Z','#c9a869')+path('M-12-17l4 6m15-21 5 6','none','#816f4d',2)+path('M10-37l5-4 9 9-5 4Z','#9e855c')+ell(20,-37,3,5,'#8cb9ac');
    return ell(0,0,8,3,glow);
  }

  const layouts={
    timber:[[59,150],[70,225],[175,62],[222,185],[55,60]],
    drum:[[69,159],[130,80],[194,111],[66,234],[218,196]],
    boat:[[45,90],[120,61],[228,126],[86,220],[222,211]],
    library:[[53,180],[64,67],[160,70],[95,238],[221,160]]
  };
  const clamp=(v,lo,hi)=>Math.min(Math.max(v,lo),hi);
  const storage=new Map();
  const motion=()=>!matchMedia('(prefers-reduced-motion: reduce)').matches;
  const svgNode=name=>document.createElementNS('http://www.w3.org/2000/svg',name);
  const guestBody=ell(2,3,9,3,'#574a384a')+
    path('M-7-22l2 23 6-5 4 9 5-2-4-9 8 0Z','#fff8e2','#453d32',1.7);
  const guestMarkup=()=>'<g class="walk-pointer">'+guestBody+'</g><text class="walk-emote" x="8" y="-27" hidden></text>';
  const exitPosition=P(254,249);
  const exitArt=plank(249,241,-3,35,27,4,'#caa474','#8b6949','#876441')+
    '<g transform="translate('+exitPosition.join(' ')+')" data-index="5" class="room-threshold" role="button" tabindex="0" aria-label="离开室内">'+
    '<ellipse cx="0" cy="3" rx="26" ry="14" fill="transparent"/><path d="M-15-1h30m-23-6 8 4 8-4" stroke="#fff0ad" stroke-width="2.5" fill="none"/>'+
    '<g class="walk-label">'+box(-28,8,56,16,5,'#f8ebc6','#6c573b')+'<text x="0" y="20" text-anchor="middle">离开</text></g></g>';
  const columnArt=path('M-7-2v-42h14v42l-7 3Z','#a57045')+
    ell(0,-44,7,3,'#d9ab6a')+path('M-1-40v32m5-33v28','none','#d7a66b',1.45);
  const bookShelf=()=>{
    const xy=P(14,87,35);
    return at(...xy,path('M-40 0v-24h78V0Z','#916943')+
      path('M-40-24l7-5h78l-7 5-2 24 9-5v-24','#c0925e')+
      path('M-32-17h63v11h-63Z','#724f37'));
  };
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
  const shelfSlot=i=>{
    const [x,y]=P(14,87,35);
    return [x-25+i*21,y-10];
  };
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
      return '<g transform="translate('+x+' '+y+')" data-index="'+i+'" role="button" tabindex="0" aria-label="'+name+'，'+r.items[i][2]+'"><title>'+r.items[i][2]+'</title>'+ell(0,1,26,7,'#584e3936')+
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
      const a=(x-325)/.95,b=(y-132)/.367;
      return P(clamp((a+b)/2,8,273),clamp((b-a)/2,8,273));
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
