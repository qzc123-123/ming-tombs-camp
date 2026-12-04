# 陵间游 · 留灯候归

[项目介绍与整体规划](https://qzc123-123.github.io/ming-tombs-camp/project/) · [早期Demo](https://qzc123-123.github.io/ming-tombs-camp/) · [操作录像](dist/media/lodge-demo.webm) · [离线Demo](dist/downloads/lodge-demo.zip)

当前正式入口是一段以明十三陵神道文化为灵感的PC互动短篇。驿舍与门前庭院连成一个小世界：天色将晚，守舍人未归，玩家收到一封托付，替晚归的人留一盏灯、一杯茶。

读信、抚猫发现灯纸、亲手糊灯、引火、提灯出门挂起，再温茶；准备顺序可交换。脚步声、杯中余茶、挪动的椅子与新回信完成故事。风扇、点心、抚猫、提壶、饮茶和小坐仍保留自由互动。没有任务栏或悬浮指引，线索来自信件。

点击“入舍”开始。默认系统光标直接操作；左键触碰与拖动，右键临时表情，Esc关闭书页或取消操作，L可选鼠标捕获。书页可切换声音。只面向PC，未制作手机交互。

## 技术与检查

PixiJS 8.23.0保留GPU场景，Matter.js 0.20.0提供物理基础，角色、尾爪、叶片、穗带与门等采用分层节点和实时网格。单场景的背景按视口完整覆盖，没有镜像补条。独立显示密度更新实际画布像素。

支持时使用浏览器原始指针事件；抓取点在输入事件中更新。为避免拖动物件额外等待一帧，单场景携带时每个动画帧最多增加两次受限绘制提交，避免高轮询率鼠标淹没GPU。声音由Web Audio合成，AI用于策划、代码与插画生产；**没有接入运行时大模型，没有实现NFC**。

实测条件和原始结果见[单场景验收](docs/acceptance/focus.json)。本机Apple M5 / Chrome / ANGLE Metal，在3840×2160连续拖壶窗口中记录了帧时间、输入到渲染提交和CPU成本；不包含显示扫描和硬件鼠标延迟，也不推断所有硬件。GitHub CI另外严格验证真实Pointer Lock下的单场景操作；软件绘制环境不作为性能证据。

运行需要Node.js 22.13+，无需安装前端依赖：

```sh
node scripts/dev.mjs
```

打开 `http://127.0.0.1:8188`。故事与交互检查：

```sh
MING_QA_ORIGIN=http://127.0.0.1:8188 node scripts/qa/focus.cjs
MING_QA_ORIGIN=http://127.0.0.1:8188 node scripts/qa/story.cjs
```

修改运行时文件后执行 `node scripts/version-assets.mjs` 更新资源版本。初筛文档与离线包由 `scripts/package-submission.py` 生成；需要Pillow。

## 范围与来源

当前是初筛小型故事原型，不是完整园区或决赛现场成品。核心故事、关键美术、主要玩法将按现场正式命题要求创作。连通地图、更多文化场景、AI角色和NFC为后续计划。早期自由地图与房间代码保留作研究记录，默认入口只加载本故事的专用插画，不加载早期无限世界图集，不作为本次完成证明。

交互创意参考[Neal Agarwal的Cursor Camp](https://neal.fun/cursor-camp/)，没有直接打包原作图片、Rive文件或音乐，也不声称已完成全部原作的1:1复刻。驿舍、守舍人及留灯情节均为虚构，不是古建筑或实地测绘复原，也不把温茶点灯当作明代礼制。文化书页引用[北京旅游网·神路](https://s.visitbeijing.com.cn/attraction/118373)。

[AI插画源图与提示词](art-source/README.md)；[器物控制](dist/native/focus.js)；[故事逻辑](dist/native/story.js)。PixiJS、Matter.js、PeerJS的MIT许可随 `dist/vendor/` 保留。
