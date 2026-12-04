# 陵间游 · 神道驿舍

[在线试玩](https://qzc123-123.github.io/ming-tombs-camp/) · [初筛配套材料](https://qzc123-123.github.io/ming-tombs-camp/submission/) · [操作录像](dist/media/lodge-demo.webm) · [离线Demo](dist/downloads/lodge-demo.zip)

当前正式入口只呈现一个PC画布：以明十三陵文化为灵感创作的神道驿舍。初筛先验证自然的器物互动与统一美术，不以地图、房间或功能数量衡量完成度。

玩家可以抚猫、拨动风扇、牵动灯笼、逐块吃点心、提壶倒茶、放下再抓取、饮茶、短暂落座与翻阅文化短页。点心可重置，茶量在水滴实际落杯后增长，停止倾倒后已经飞出的水滴仍继续落下。没有任务栏或固定玩法提示。

点击“入舍”开始。默认系统光标直接操作；左键触碰与拖动，右键临时表情，Esc关闭书页或取消操作，L可选鼠标捕获。书页可切换声音。只面向PC，未制作手机交互。

## 技术与检查

PixiJS 8.23.0保留GPU场景，Matter.js 0.20.0提供物理基础，角色、尾爪、叶片、穗带与门等采用分层节点和实时网格。单场景的背景按视口完整覆盖，没有镜像补条。独立显示密度更新实际画布像素。

支持时使用浏览器原始指针事件；抓取点在输入事件中更新。为避免拖动物件额外等待一帧，单场景携带时每个动画帧最多增加两次受限绘制提交，避免高轮询率鼠标淹没GPU。声音由Web Audio合成，AI用于策划、代码与插画生产；**没有接入运行时大模型，没有实现NFC**。

实测条件和原始结果见[单场景验收](docs/acceptance/focus.json)。本机Apple M5 / Chrome / ANGLE Metal，在3840×2160连续拖壶窗口中记录了帧时间、输入到渲染提交和CPU成本；不包含显示扫描和硬件鼠标延迟，也不推断所有硬件。GitHub CI另外严格验证真实Pointer Lock下的单场景操作；软件绘制环境不作为性能证据。

运行需要Node.js 22.13+，无需安装前端依赖：

```sh
node scripts/dev.mjs
```

打开 `http://127.0.0.1:8188`。单场景自动检查：

```sh
MING_QA_ORIGIN=http://127.0.0.1:8188 node scripts/qa/focus.cjs
```

修改运行时文件后执行 `node scripts/version-assets.mjs` 更新资源版本。初筛文档与离线包由 `scripts/package-submission.py` 生成；需要Pillow。

## 范围与来源

当前是初筛单场景精细原型，不是完整园区或决赛现场成品。核心故事、关键美术、主要玩法将按现场正式命题要求创作。连通地图、更多文化场景、AI角色和NFC为后续计划。早期自由地图与房间代码保留作研究记录，默认入口不加载室外图集，不作为本次完成证明。

交互创意参考[Neal Agarwal的Cursor Camp](https://neal.fun/cursor-camp/)，没有直接打包原作图片、Rive文件或音乐，也不声称已完成全部原作的1:1复刻。驿舍是创作性空间，不是古建筑或实地测绘复原。文化书页引用[北京旅游网·神路](https://s.visitbeijing.com.cn/attraction/118373)。

[AI插画源图与提示词](art-source/README.md)；[当前单场景控制](dist/native/focus.js)。PixiJS、Matter.js、PeerJS的MIT许可随 `dist/vendor/` 保留。
