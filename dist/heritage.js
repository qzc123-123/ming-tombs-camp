/* 游记中的考察提示为本作创作；史实链接随每一条目提供。 */
(() => {
  'use strict';

  const museum = id => 'https://www.dpm.org.cn/court/system/' + id + '.html';
  const landscape = 'https://www.dpm.org.cn/building/talk/251315.html';
  const survey = 'https://wwj.beijing.gov.cn/bjww/resource/cms/article/bjww_362762/11149382/2021111616122610392.pdf#page=47';
  const carvings = 'https://www.beijing.gov.cn/fuwu/bmfw/sy/jrts/202512/t20251221_4354344.html';

  const stations = [
    {
      id: 'changling', name: '长陵', emperor: '明成祖朱棣', era: '永乐',
      title: '殿中的楠木林', clue: '把目光从金色屋顶移到檐下。托起这座大殿的，原来是一整片木柱。',
      story: '长陵祾恩殿横向有九间，纵深五间。殿里的大柱分别取自整根楠木。想象从两根柱子之间走过，你穿过的这一格，就是古建筑里的一“间”。',
      question: '给长陵祾恩殿的柱子填写材料，应该选哪一种？',
      choices: ['汉白玉', '楠木', '青砖'], answer: 1,
      explanation: '殿内的整材楠木大柱共同支撑屋顶。', source: museum(236400)
    },
    {
      id: 'xianling', name: '献陵', emperor: '明仁宗朱高炽', era: '洪熙',
      title: '只留下云纹', clue: '御路石上，卷起又舒展的是云。把这一笔记住，到景陵时再比一比。',
      story: '献陵的御路以云纹装饰。隔着一代人的时间，到宣宗的景陵，御路石上已出现两条龙。两座陵之间的变化，低头就能读到。',
      question: '你要给献陵的御路纹样摹本写哪一条注记？',
      choices: ['双龙之间有宝珠', '枝头结着寿桃', '云纹铺陈在石面上'], answer: 2,
      explanation: '献陵御路用云纹，景陵御路用二龙戏珠纹。', source: carvings
    },
    {
      id: 'jingling', name: '景陵', emperor: '明宣宗朱瞻基', era: '宣德',
      title: '台基上的双龙', clue: '石雕上，两条龙同时转过头。顺着它们的目光，寻找画面的中心。',
      story: '景陵祾恩殿留下台基、柱础和御路石雕。循着础石可以大致读出木柱曾站在哪里，察看御路上的二龙戏珠，又能想象当年的装饰。',
      question: '景陵大殿的木柱已不在，哪样东西能帮你找出柱位？',
      choices: ['台基上的柱础石', '屋顶的瓦当', '御路上的宝珠'], answer: 0,
      explanation: '木柱曾经落在柱础上，因此成排的柱础保留了殿内柱位的线索。', source: carvings
    },
    {
      id: 'yuling', name: '裕陵', emperor: '明英宗朱祁镇', era: '正统、天顺',
      title: '藏在柱脚下的榫', clue: '看看柱础中央的小窝。如果你是一位木匠，会把柱脚做成什么样子？',
      story: '裕陵祾恩殿的础石在中央留有石窝。木柱底端凸出的榫嵌入其中，木与石就能在交接处稳稳相扣。',
      question: '础石中间的凹窝，原来容纳什么？',
      choices: ['排雨水的瓦管', '木柱底端的榫', '门扇上的铜钉'], answer: 1,
      explanation: '柱脚的榫嵌进石窝，起到固定柱子的作用。', source: museum(236414)
    },
    {
      id: 'maoling', name: '茂陵', emperor: '明宪宗朱见深', era: '成化',
      title: '照壁两边的踏道', clue: '一堵琉璃照壁挡在面前，抬头看看它的两旁。',
      story: '聚宝山下的茂陵在琉璃照壁两侧各设一道踏步，通往墓冢。对照献陵等较早的陵寝，就能看出这处走法的变化。',
      question: '在茂陵的平面图上，通向墓冢的两道踏步应画在哪里？',
      choices: ['石桥两端', '祾恩门前', '琉璃照壁两侧'], answer: 2,
      explanation: '左右两条踏道分列于照壁旁。', source: museum(236413)
    },
    {
      id: 'tailing', name: '泰陵', emperor: '明孝宗朱祐樘', era: '弘治',
      title: '以山辨方位', clue: '把茂陵当作地标，在它的西边寻找笔架山。',
      story: '茂陵靠聚宝山，泰陵靠笔架山。从一座山脚转向另一座，陵名就换了。旧时绘陵图的人也要先辨认这些山形。',
      question: '把写着“泰陵”的签条放在哪座山下？',
      choices: ['笔架山', '聚宝山', '石门山'], answer: 0,
      explanation: '明孝宗的泰陵位于笔架山南麓。', source: landscape
    },
    {
      id: 'kangling', name: '康陵', emperor: '明武宗朱厚照', era: '正德',
      title: '从一座桥读出岔路', clue: '在泰陵的五孔桥南停一停。要去康陵，得沿分出的支路走。',
      story: '康陵神道从泰陵五孔桥以南分出，向西南延伸。将两陵与道路连在图上，原来看似各自独立的陵园，在路上早就牵在了一起。',
      question: '从泰陵五孔桥南的岔口向哪个方向描线，能通向康陵？',
      choices: ['东北', '西南', '正东'], answer: 1,
      explanation: '康陵神道在此向西南分出。', source: survey
    },
    {
      id: 'yongling', name: '永陵', emperor: '明世宗朱厚熜', era: '嘉靖',
      title: '数一数进了几重院', clue: '从陵门走向后方的宝城，用手指在图上数过一层又一层院落。',
      story: '嘉靖帝在世时便营建永陵。陵宫参照长陵的布局，前面是三进方院，后面是宝城。这里的“进”说的是从前到后一层层展开的院落。',
      question: '修复永陵示意图时，宝城前应补出几进方院？',
      choices: ['一进', '两进', '三进'], answer: 2,
      explanation: '永陵前部有三进院落，其整体格局参照长陵。', source: museum(236421)
    },
    {
      id: 'zhaoling', name: '昭陵', emperor: '明穆宗朱载垕', era: '隆庆',
      title: '祭礼背后的厨房', clue: '大殿之外也有忙碌的地方。备办祭礼需要厨房，还需要储藏物品的屋子。',
      story: '昭陵地面建筑中有神厨、神库和宰牲亭。礼仪开始之前，准备和储存祭品的人也在陵园里各司其职。',
      question: '一份要备办的祭品，最应交到哪处？',
      choices: ['神厨', '明楼', '碑亭'], answer: 0,
      explanation: '神厨承担备办祭品等事务，神库用于储藏。',
      source: 'https://wwj.beijing.gov.cn/bjww/362679/362680/482911/10871994/2020101014363863044.pdf#page=2'
    },
    {
      id: 'dingling', name: '定陵', emperor: '明神宗朱翊钧', era: '万历',
      title: '用五张纸拼出地宫', clue: '把三张纸顺次摆在中轴线上，再给左右各留一张。',
      story: '1956年，定陵地宫开始试掘。考古记录呈现了五座殿室的布局，可以分为前、中、后三室及左、右两室。按这五个方位摆一摆，就能记下它的结构。',
      question: '前、中、后三室已经标好，地宫图上还缺哪两室？',
      choices: ['钟室与鼓室', '左室与右室', '前室与后室'], answer: 1,
      explanation: '定陵地宫共有五室，除中轴线上的三室，还有左、右两室。', source: museum(236405)
    },
    {
      id: 'qingling', name: '庆陵', emperor: '明光宗朱常洛', era: '泰昌',
      title: '找回消失的水流', clue: '沿水沟走到墙边，水忽然不见了。听一听，它还在地下流。',
      story: '庆陵宝城两侧的水经涵洞穿过宫墙，在明楼前的地下汇合。再往前流，水又出现在露天的明沟里，经过石桥汇入河道。',
      question: '给庆陵画排水图，哪条线最接近水的走法？',
      choices: ['从宝城一直流进大殿', '在宫墙前止住', '先经地下涵洞，再入明沟'], answer: 2,
      explanation: '涵洞与明沟接力，顺着地势把水引出陵园。', source: museum(236427)
    },
    {
      id: 'deling', name: '德陵', emperor: '明熹宗朱由校', era: '天启',
      title: '屋顶的一处水痕', clue: '修缮记录上有一处渗水痕。先找出雨从哪片瓦穿过。',
      story: '德陵明楼修缮要先记录破损的瓦件和渗漏位置，再决定局部揭瓦还是查补。留下还能使用的老构件，是今天守护陵寝的一项具体工作。',
      question: '德陵明楼发现局部漏雨，修缮调查的第一步是什么？',
      choices: ['记录渗漏点、核查瓦件', '把整面屋顶换新', '封住院内排水沟'], answer: 0,
      explanation: '先查明漏水原因和损坏范围，才能决定最小范围的修补。',
      source: 'https://wwj.beijing.gov.cn/bjww/362679/362680/482911/744066067/index.html'
    },
    {
      id: 'siling', name: '思陵', emperor: '崇祯帝朱由检', era: '崇祯',
      title: '不会凋落的果子', clue: '石榴、佛手、橘、柿、桃。仔细看，每份果子都有自己的石盘。',
      story: '思陵碑亭以北有两组石供。一组是香炉、烛台、花瓶，另一组雕成五种供果的模样。工匠把果实连同承托它们的盘座一起刻在石头里。',
      question: '哪一种细节属于思陵这组特别的石供？',
      choices: ['整排石骆驼', '带盘座的石雕寿桃', '铜铸的木柱'], answer: 1,
      explanation: '思陵的供果形石雕有石榴、佛手、橘、柿和寿桃五种。', source: museum(236404)
    }
  ];

  const sources = [
    { title: '故宫博物院 · 明十三陵', url: museum(236402) },
    { title: '故宫博物院 · 宫廷世系', url: 'https://www.dpm.org.cn/court/lineages.html' },
    { title: '北京文物局 · 明十三陵', url: 'https://wwj.beijing.gov.cn/bjww/362771/362778/364356/index.html' },
    { title: '联合国教科文组织 · 明清皇家陵寝', url: 'https://whc.unesco.org/en/list/1004/' }
  ];

  function ask(stationId, freeText = '') {
    const query = String(freeText).trim();
    const named = stations.find(s => [s.name, s.emperor, s.emperor.slice(s.emperor.indexOf('朱')), ...s.era.split('、')].some(term => query.includes(term)));
    const station = named || stations.find(s => s.id === stationId || s.name === stationId);
    if (/开放|门票|预约|票价|营业|几点|公交/.test(query)) {
      return '游戏中的十三站都可以探索。实地出行前，请在“明十三陵景区”官方渠道核对当天的开放范围、时段和预约安排。';
    }
    if (/神道|神路|石像生/.test(query) && !named && !/线路|路线/.test(query)) {
      return '长陵神道是多条陵道的主干。碑亭以北有三十六尊石像生，二十四尊石兽与十二尊人物分列道路两旁。石兽有狮、獬豸、骆驼、象、麒麟和马。';
    }
    if (/世界遗产|世遗/.test(query)) {
      return '北京的明十三陵于2003年作为“明清皇家陵寝”的扩展项目列入《世界遗产名录》。';
    }
    if (/哪十三|哪13|有哪|哪些陵/.test(query) && !named) return stations.map(s => s.name).join('、') + '。';
    if (/几座|多少座|哪儿|在哪|位置|为什么叫十三陵/.test(query) && !named && !station) {
      return '北京昌平天寿山南麓有十三座明代帝陵。十三陵从永乐年间的长陵开始营建，延续到清初的思陵。';
    }
    if (!station) return '可以告诉我陵名或年号，例如“万历的陵有什么特点”，也可以问问神道两侧的石像生。';
    if (/线索|提示|观察|怎么找|看什么/.test(query)) return station.clue;
    if (/出处|资料|来源/.test(query)) return station.source;
    if (/谁|哪位|年号|皇帝|叫什么/.test(query)) {
      return station.name + '安葬的皇帝是' + station.emperor + '，年号' + station.era + '。' + station.explanation;
    }
    return station.story;
  }

  window.Heritage = { stations, sources, ask };
})();
