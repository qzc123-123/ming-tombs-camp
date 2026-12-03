# 陵间游

[在线试玩](https://qzc123-123.github.io/ming-tombs-camp/) · [源码](https://github.com/qzc123-123/ming-tombs-camp)

以一枚光标自由游园。神道、长陵和定陵位于同一张连续地图上，往外走会继续遇到林木、池塘、石景与风铎。玩法围绕鼠标、物件、声音和同游展开，开放顺序，不设解锁路线。

移动鼠标漫游，也可用 WASD 或方向键。点击可操作物件，走近后按 E 也能操作。靠近窗边继续向外探索。左下角的小书打开手札，M 打开舆图，2 打招呼，L 锁定鼠标，Esc 离开室内或收起弹层。声音可在手札内关闭，设置与收藏保存在当前浏览器。

## 可玩物件

- 户外有蹴鞠、五口编钟、风铎、携壶与炉火、连续浇花、浮舟、水门、跃水、垂钓、座椅和日晒。
- 室内有转盘、绳球、跷板、风扇、猫、点心、沙漏、蒸汽、听音盘、木窗与配料。可随时进入和离开。
- 拓纹、观星、皮影、棋局、木作模型、鼓和图卷提供不同的直接操控方式。
- 两侧六类石兽可从任意一对开始观察。手札收录十三座陵寝的史料出处、考察记录、17 枚图纹与随身装饰。

场景是原创的历史题材数字游园。布局、器物和娱乐活动经过演绎，文物画用于说明，史料页面保留馆方来源。

## 本机运行

需要 Node.js 22.13 或更新版本，无需安装前端依赖。

```sh
node scripts/dev.mjs
```

访问 `http://127.0.0.1:8188`。指定端口可用 `MING_PORT=8202 node scripts/dev.mjs`。直接打开 `dist/index.html` 也可单人离线游玩。

GitHub Pages 使用 PeerJS 公共信令和 WebRTC 数据通道。房主浏览器保留当次房间状态，房主退出后其余玩家尝试接管。连接受双方网络对 WebRTC 的支持影响。本机 Node 服务另提供 SQLite 同游接口，局域网运行可设置 `MING_HOST=0.0.0.0`。

## 画面与声音

`dist/art/rebuild/` 包含 80 个 WebP 文件，包括独立建筑、石兽、植被、可动器物、室内底图、地面材质和实机舆图缩略图。原始生成图在 `assets/source/`，提示词在 [素材记录](docs/生成素材记录.json)。71 个独立小物件通过一张共享图集加载，减少首次入园的请求。浏览器以分块地形、独立物件排序和前景遮挡构成连续世界，画布支持双倍像素密度。钟、木、风、水与室内回声由 Web Audio 实时合成。

浏览器连接依赖 PeerJS 1.5.5，MIT 许可证保存在 `dist/vendor/peerjs.LICENSE`。

## 验证

[实现与实测记录](docs/重制与验收.md) · [实机截图](docs/screenshots/)

本机预览运行后，可用桌面 Chrome 执行以下验收。Chrome 路径可由 `MING_CHROME` 指定，站点地址可由 `MING_QA_ORIGIN` 指定。

```sh
node scripts/qa/pc.cjs
node scripts/qa/mechanics.cjs
node scripts/qa/rooms.cjs
node scripts/qa/vault.cjs
node scripts/qa/peer.cjs
```

`main` 分支推送后，GitHub Actions 将 `dist/` 部署到 GitHub Pages。
