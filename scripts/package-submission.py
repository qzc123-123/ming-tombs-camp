# -*- coding: utf-8 -*-
"""Build the admission documents and a focused offline demo; never submit the form."""
from pathlib import Path
import base64
import html
import json
import shutil
import zipfile
from PIL import Image

ROOT=Path(__file__).resolve().parents[1]
PUBLIC=ROOT/'dist'/'submission'
DELIVERY=Path('/Users/qzc/南极/交付/陵间游-初筛资料包')
PUBLIC.mkdir(parents=True,exist_ok=True)
DELIVERY.mkdir(parents=True,exist_ok=True)
SITE='https://qzc123-123.github.io/ming-tombs-camp/'
FORM='https://dcn5fat59xet.feishu.cn/share/base/form/shrcnH8Vo651I5Lttgchwquqj8g'

intro='《陵间游》是一款以明十三陵文化为灵感的 PC 浏览器光标互动原型。本次初筛版本只呈现一处虚构的“神道驿舍”：玩家用鼠标直接拨动风扇、抚摸猫、牵动灯笼、选择点心、提壶倒茶、饮茶和翻阅文化书页。重点验证统一画风、自然跟手、连续动画与可重复的互动反馈。当前没有接入游戏内大模型，也未实现 NFC 场馆联动。'
team='本次参赛聚焦传统文化的互动表达，拟以明十三陵为文化背景，探索用鼠标直接触碰器物的浏览器游戏体验。当前先把一个场景的画面、动效和操作手感做细，通过 AI 辅助策划、编程与美术原型制作验证交互方向。现场将依据正式命题创作核心故事、美术与玩法，具体分工按实际成员配置。'
access='PC 浏览器打开 '+SITE+'，点击“入舍”即可试玩，无需安装或登录。左键按住可抚猫、拨风扇、牵动灯笼和提壶；把壶提到杯子右上方可倾倒，松手可以放下；点击杯子饮茶。点心可逐块点食，空盘再次点击补回。点击书本查看文化短页，Esc 关闭。离线包解压后打开 dist/index.html。无账号密码、无提取码。'
ai='使用 Codex 辅助策划、JavaScript 开发、调试与验收；使用 OpenAI 内置图像生成工具制作本项目的背景、分层角色、家具和茶具插画；声音由 Web Audio 程序合成，没有下载原作音乐。渲染/物理/同游依赖 PixiJS 8.23.0、Matter.js 0.20.0、PeerJS，MIT 许可随离线包保留。交互创意参考 Neal Agarwal 的 Cursor Camp，未直接打包其图片、Rive 文件或音乐。文化说明参考北京旅游网的十三陵神路介绍。当前 AI 用于生产辅助，游戏内没有在线大模型角色。生成提示词与源图记录保存在源码 art-source/ 中。'
fields=[
 (1,'参赛赛道',True,'AI游戏','可直接选择。'),
 (2,'团队名称',True,'陵间游','建议队名，可自行改名；单人也可用队名或本人姓名。'),
 (3,'联系人姓名',True,'【待填：真实姓名】','不能以 GitHub 昵称替代未经确认的真实姓名。'),
 (4,'联系手机号',True,'【待填：可接收赛事联系的手机号】','个人资料仅在私有材料中补充，不写进公共源码。'),
 (5,'联系邮箱',True,'【待填：备用联系邮箱】',''),
 (6,'学校／单位',True,'【待填：当前或毕业学校／单位／自由职业】','按实际身份填写。'),
 (7,'专业与年级（选填）',False,'【待填或留空：专业、年级／毕业年份】','不适用可留空。'),
 (8,'团队人数',True,'【待选：1人／2人／3人／4人】','包含联系人；尚未获得真实人数。'),
 (9,'团队成员信息',True,'【姓名】／【学校或单位，可选】／【主要分工】\n【其他成员按实际情况逐行填写】','必须包含联系人；单人只保留一行。'),
 (10,'团队简介',True,team,'以下是项目方向版，未虚构成员经历；提交前与实际团队情况核对。'),
 (11,'提交作品（选填）',False,SITE+'\n配套说明：'+SITE+'submission/','当前链接将在部署核验后作为正式交付链接。'),
 (12,'个人账户链接（选填）',False,'https://github.com/qzc123-123\n源码：https://github.com/qzc123-123/ming-tombs-camp','仅使用已经确认的 GitHub 账户；其他平台可留空。'),
 (13,'作品访问说明（选填）',False,access,''),
 (14,'作品简介与创作说明（选填）',False,intro+'\n\n这是一段范围集中的初筛交互原型，而非完整园区或决赛成品。茶舍与器物经过创作性演绎，不作为实地测绘或古建筑复原。后续将根据现场正式命题，创作核心故事、关键美术与主要玩法。',''),
 (15,'AI工具及素材来源（选填）',False,ai,''),
 (16,'个人信息处理确认',True,'【由本人阅读完整告知后确认】','表单包含个人信息用途、成员知情、保留时间和删除渠道说明；这里不代替本人作同意决定。'),
 (17,'初赛评审授权确认',True,'若提交上述作品：本人核对权利后选择“确认有权提交并同意仅用于初赛内部评审”。\n若不提交作品：选择“未提交作品”。','由本人阅读原表并确认；本资料包没有代为提交或授权。'),
 (18,'作品文件（选填）',False,'可上传“陵间游-单场景Demo.zip”、项目说明 PDF 或演示录像；也可只填作品链接。','原表规定单个附件不超过20MB；较大文件用链接。本资料包会记录实际文件大小。'),
 (19,'请扫码添加交流群第一时间获取信息',False,'在原报名表内扫码添加交流群。','这是表内提示，不是需要编写的项目文案。'),
 (20,'邀请码（没有不需要填写）',False,'留空','没有邀请码时无需填写。'),
]
light='''“轻量化 Demo”指把验证范围收拢到一段真正可玩的核心体验，不代表降低流畅度或美术质量。

本项目的准确定位：轻量化可玩原型（单场景精细演示）。
只有一个画布、一处神道驿舍、几组可反复摆弄的器物；打开浏览器即可游玩，不需要安装客户端或配置大模型密钥。

当前验证三个问题：
1. 玩家不用教程和任务栏，能否自然理解并摆弄器物；
2. 抓取、持续操作、松手和再次抓取是否连贯；
3. 明十三陵文化背景能否通过空间气质与书页资料进入体验。

已经实现：抚猫、风扇惯性、灯笼悬挂摆动、逐块点心咬口与补盘、提壶倾倒、茶滴落杯后增加水量、放下与再抓取、饮茶、短暂落座与文化书页。

核心循环示例：热壶 → 提起 → 靠近杯子倾倒 → 水滴落杯产生反馈 → 放下 → 饮茶 → 回炉与重复。
不是一次性动画：可以中途松手、反向操作、换一块点心、把壶放在别处，再次开始。

当前未实现：完整园区导览、无限地图作为正式体验、现场命题的完整故事与10–30分钟决赛内容、游戏内在线AI角色、NFC和线下场馆联动。
美术较精细，但内容规模仍是原型。浏览器端AI生成内容生产，与运行时AI角色是两件事，报名材料不混写。
'''
plan='''第一阶段｜初筛：把一个场景证明清楚
交付可运行版本、短演示、操作说明、文化主题说明及AI/素材清单。保持本次单场景范围，不增加经营、种田或大型任务系统。展示“直接操作—连续反馈—可重复体验”的核心价值。

第二阶段｜线下黑客松：以正式命题为准
海报要求核心故事、关键美术和主要玩法在命题公布后现场完成。已有原型作为能力展示和技术预研，不把它直接冒充决赛现场成品；哪些基础代码可复用，以主办方现场规则为准。
开赛初段确定文化资料和一项核心循环；随后集中完成一段有开始、发展、反馈及结束、约10–30分钟的体验；最后完成连续操作、异常打断、素材记录、演示和提交检查。具体时间按现场赛程安排，不在现阶段预设最终命题。
美术、叙事和机制围绕同一文化对象重作。AI导览或角色互动可作为现场命题合适时的增量，采用可追溯史料与明确的创作边界；核心手感优先。

第三阶段｜赛后：从一处好玩的场景逐步扩展
先复用经过验证的交互与美术规范，扩展神道、长陵、定陵等连通空间，再评估连续地图、更多同游状态与长期内容。扩展不以房间数量作为完成度。
若引入在线AI角色，增加史料检索、引用、内容审核、延迟预算与无网络回退，并以实际接入结果为准。

第四阶段｜未来文旅试点：现实与网络连接
在具备场馆合作条件后，为指定场馆配置NFC/二维码入口；触碰后进入对应数字场景，保留个人光标身份与游览记录，探索线上同游与线下空间的联动。先做一处场馆小规模验证，再推广。
NFC、现场硬件和场馆合作均为未来计划，本次没有实现，也不要求评审安装额外设备。
'''
operations='''陵间游 · 神道驿舍｜PC操作说明

在线试玩：'''+SITE+'''
离线试玩：解压“陵间游-单场景Demo.zip”，打开 dist/index.html。
建议使用桌面版 Chrome/Edge。当前实测为macOS Chrome；没有声称已覆盖所有系统与硬件。

点击“入舍”开始。画布中没有任务提示气泡或导航栏。
猫：左键按住并轻轻移动，松手后恢复休憩。
风扇：左键按住扇面拨动，反向移动可反拨，松手后惯性减速。
灯笼：按住灯身向一侧牵动，松手后围绕悬点摆动。
点心：点哪一块，就在那一块留下咬口；吃完后点空盘可补回。
茶壶：左键按住把手或壶身提起，移动到杯子右上方保持片刻可倾倒；水滴落杯后才增加茶量。松手放下，亦可单击拿起、再单击放下。
杯子：有茶时单击饮茶。
椅子：单击小坐，移动鼠标即可起身。
书本：单击翻开文化短页，Esc或关闭按钮返回画布；短页内可开关声音。
右键：按住选择表情，松手发出；不选择则取消。
Esc：关闭书页或取消当前操作；不会退出这一场景。
L：可选鼠标捕获；本场景默认使用系统指针直接操作。

单场景演示不以旧的自由地图或旧房间作为本次完成证明。
'''
script='''演示讲解稿（约45秒，可配合实际录像）

这是《陵间游》的初筛原型。我们先把范围收拢到一间以明十三陵为灵感的神道驿舍，验证自然的光标互动，而不是先堆很多场景。

玩家可以拨动风扇、抚猫、牵动灯笼，点哪块点心就吃哪块。提起茶壶后，倾倒、茶滴入杯、放下和饮茶是连续的一组动作；松手、反向、再次抓取都可以随时发生。

目前AI主要用于辅助策划、代码和分层插画制作，运行时没有在线大模型。文化书页保留史料出处，茶舍本身是创作性空间。

后续会在现场命题公布后完成相应的核心故事、美术和玩法，再逐步探索连通地图、AI导览和NFC场馆联动。
'''
notes='''报名信息核对

原始表单：'''+FORM+'''
核验日期：2026年12月4日（北京时间）。表单正文明确截止2026年12月4日23:59，作品选填；单个附件上限20MB。网上存在过期转载，以上以此次直接打开的原表为依据。
提交成功只表示收到资料，不表示入围。

本资料包没有代为提交报名，也没有代为同意个人信息与评审授权。
待你补充：联系人真实姓名、手机号、邮箱、学校/单位、团队人数、全部成员姓名与分工；专业/年级选填。
这些信息未被虚构，也没有写进公共GitHub仓库。

你提供的赛事海报注明：初筛建议可玩lo-fi原型；决赛的核心故事、关键美术、主要玩法应在现场命题公布后完成。当前Demo用于初筛展示，不等同决赛成品。
'''

for name,text in [('报名表逐项填写.txt','\n\n'.join(f'{n}. {title}'+('【必填】' if required else '【选填/提示】')+'\n'+value+('\n说明：'+note if note else '') for n,title,required,value,note in fields)),('轻量化Demo说明.txt',light),('未来计划.txt',plan),('操作说明.txt',operations),('演示讲解稿.txt',script),('AI工具与素材来源.txt',ai+'\n\n创意参考：https://neal.fun/cursor-camp/\n文化来源：https://s.visitbeijing.com.cn/attraction/118373\n分层插画：art-source/lodge-v2/，实际提示词：art-source/generation-prompts.json\nPixiJS：https://github.com/pixijs/pixijs\nMatter.js：https://github.com/liabru/matter-js\nPeerJS：https://github.com/peers/peerjs\n'),('个人资料与报名核对.txt',notes)]:
 (DELIVERY/name).write_text(text,encoding='utf-8')

for src,target in [('idle','场景全景.jpg'),('tea','提壶倒茶.jpg'),('cat','抚猫反馈.jpg')]:
 image=Image.open('/tmp/ming-focus-'+src+'.png').convert('RGB');image.thumbnail((1920,1200));image.save(DELIVERY/target,quality=92)
 if src=='idle':image.save(PUBLIC/'cover.jpg',quality=90)
image=Image.open(PUBLIC/'cover.jpg');buffer=__import__('io').BytesIO();image.save(buffer,format='JPEG',quality=88)
cover='data:image/jpeg;base64,'+base64.b64encode(buffer.getvalue()).decode()
report=json.loads((ROOT/'docs/acceptance/focus.json').read_text())
shutil.copy2(ROOT/'docs/acceptance/focus.json',DELIVERY/'实测验收记录.json')
field_html=''.join('<section class="field"><h3>'+str(n)+'. '+html.escape(title)+' <small>'+('必填' if required else '选填/提示')+'</small></h3><div class="answer">'+html.escape(value).replace('\n','<br>')+'</div>'+('<p class="note">'+html.escape(note)+'</p>' if note else '')+'</section>' for n,title,required,value,note in fields)
def paragraphs(t):return ''.join('<p>'+html.escape(p).replace('\n','<br>')+'</p>' for p in t.strip().split('\n\n'))
css='''*{box-sizing:border-box}body{margin:0;background:#edf0e9;color:#253a30;font:17px/1.85 -apple-system,BlinkMacSystemFont,"Songti SC",serif}main{max-width:1000px;margin:36px auto;background:#fffef9;padding:44px 58px;box-shadow:0 12px 50px #213d2712}header{border-bottom:2px solid #335d45;padding-bottom:25px}small,.note{color:#6e796d;font-size:14px}h1{font-size:40px;line-height:1.35;margin:12px 0}h2{font-size:27px;margin-top:38px;padding-bottom:8px;border-bottom:1px solid #d4dece;break-after:avoid}h3{font-size:18px;margin:0 0 8px}.lead{font-size:21px}img{display:block;width:100%;margin:24px 0;border-radius:6px}a{color:#285e47}nav{display:flex;gap:20px;flex-wrap:wrap}.field{margin:20px 0;padding:18px;background:#f3f5ed;break-inside:avoid}.answer{white-space:normal}.note{margin:8px 0 0}.facts{display:grid;grid-template-columns:repeat(3,1fr);gap:12px}.facts div{padding:16px;background:#eff4eb}.facts strong{display:block;font-size:25px}.source{border-left:3px solid #91a880;padding:8px 18px;background:#f4f5ed}footer{border-top:1px solid #ccd7c8;margin-top:35px;padding-top:15px;font-size:14px;color:#667364}video{width:100%;background:#253b31}button{font:inherit;padding:8px 16px;border:1px solid #99ab94;background:#fff;border-radius:4px;cursor:pointer}@media print{@page{size:A4;margin:17mm}body{background:white;font-size:11pt;line-height:1.7}main{margin:0;padding:0;box-shadow:none;max-width:none}header nav,.print,video{display:none}h1{font-size:28pt}h2{font-size:18pt}h3{font-size:12pt}small,.note{font-size:9pt}.field{padding:10px}.facts strong{font-size:16pt}img{max-height:145mm;object-fit:contain}footer{font-size:9pt}}'''
doc='<!doctype html><html lang="zh-CN"><meta charset="utf-8"><meta name="viewport" content="width=device-width,initial-scale=1"><title>陵间游｜初筛作品说明与报名材料</title><style>'+css+'</style><main><header><small>文脉新生 · AI游戏赛道 · 初筛原型 / 2026.12.04</small><h1>陵间游 · 神道驿舍</h1><p class="lead">先把一间驿舍，做成一段自然、细腻、可反复摆弄的体验。</p><nav><a href="'+SITE+'">在线试玩</a><a href="'+SITE+'media/lodge-demo.webm">实际操作录像</a><a href="'+SITE+'downloads/lodge-demo.zip">离线Demo</a><a href="'+FORM+'">原始报名表</a></nav></header><img src="'+cover+'" alt="单场景神道驿舍的实际游戏截图"><h2>项目说明</h2>'+paragraphs(intro)+'<div class="facts"><div><strong>1 个场景</strong>PC画布 · 器物直接互动</div><div><strong>'+format(report['frameMs']['p95'],'.1f')+' ms</strong>4K持续拖动帧间隔P95</div><div><strong>'+format(report['inputP95'],'.1f')+' ms</strong>输入到渲染提交P95</div></div><p class="note">实测为Apple M5 / Chrome / ANGLE Metal，实际画布3840×2160。该指标是输入事件到绘制命令提交，不等同屏幕实际响应；不含GPU执行、浏览器合成、显示扫描或硬件鼠标延迟，不推断其他设备。完整原始记录随资料包提供。</p><h2>什么叫轻量化Demo</h2>'+paragraphs(light)+'<h2>未来计划</h2>'+paragraphs(plan)+'<h2>操作与演示</h2>'+paragraphs(operations)+'<h3>演示讲解稿</h3>'+paragraphs(script)+'<h2>AI工具与素材来源</h2>'+paragraphs(ai)+'<p><a href="https://neal.fun/cursor-camp/">交互创意参考：Cursor Camp</a> · <a href="https://s.visitbeijing.com.cn/attraction/118373">文化资料：北京旅游网 · 神路</a> · <a href="https://github.com/qzc123-123/ming-tombs-camp">代码与资源记录</a></p><h2>报名表逐项填写</h2><p class="source">直接读取原始飞书表单核对，共20项。当前截止时间为2026年12月4日23:59，作品选填，单个附件上限20MB。姓名、联系方式、人数及成员信息保留待填；本人仍需阅读并确认授权选项。本材料没有代为报名。</p>'+field_html+'<footer>这是初筛资料与实际可玩原型，不是决赛现场成品。核心故事、关键美术与主要玩法按主办方现场命题要求重新创作。NFC、在线AI角色和完整园区仍为未来计划。</footer></main></html>'
(PUBLIC/'index.html').write_text(doc)
(DELIVERY/'项目说明与报名材料.html').write_text(doc)
(DELIVERY/'报名入口.url').write_text('[InternetShortcut]\nURL='+FORM+'\n')
(PUBLIC/'form-fields.json').write_text(json.dumps([{'number':n,'field':t,'required':r,'draft':v,'note':note}for n,t,r,v,note in fields],ensure_ascii=False,indent=2)+'\n')

# Runtime only: no unused world textures, private data, tooling or old demos.
runtime=['dist/index.html','dist/heritage.js','dist/soundscape.js','dist/page-room.js','dist/art/mark.svg','dist/vendor/peerjs.min.js','dist/vendor/peerjs.LICENSE']
runtime += [str(p.relative_to(ROOT))for p in (ROOT/'dist/native').iterdir()if p.is_file()and p.name!='world-art-data.js']
runtime += [str(p.relative_to(ROOT))for p in (ROOT/'dist/vendor/motion').iterdir()if p.is_file()]
zip_path=DELIVERY/'陵间游-单场景Demo.zip'
with zipfile.ZipFile(zip_path,'w',zipfile.ZIP_DEFLATED,compresslevel=9)as z:
 for name in runtime:z.write(ROOT/name,name)
 z.writestr('开始试玩.txt',operations)
downloads=ROOT/'dist/downloads';downloads.mkdir(exist_ok=True)
shutil.copy2(zip_path,downloads/'lodge-demo.zip')
if (ROOT/'dist/media/lodge-demo.webm').exists():shutil.copy2(ROOT/'dist/media/lodge-demo.webm',DELIVERY/'实际操作演示.webm')
print('Documents:',DELIVERY)
print('Runtime ZIP bytes:',zip_path.stat().st_size)
