# 陵间游

[在线试玩](https://qzc123-123.github.io/ming-tombs-camp/) · [连续操作录屏](docs/recordings/native-play.webm) · [重构与实测](docs/流畅度重构.md)

明十三陵主题的 PC 光标游园。神道、长陵、定陵处在同一张连续地图上，地图向外继续生成林木、道路与溪流。不设任务栏或固定引导气泡，器物可以直接摆弄，室内可随时进出。

这一版重写了输入、镜头、渲染、物理与动画。主画面由原创分层矢量部件绘制，不再加载上一版的生成图剪影。PixiJS 8.23.0 负责 GPU 场景图，Matter.js 0.20.0 以 120Hz 固定步长模拟；弹簧、关节、形变和部件状态由项目代码控制。图形支持双倍像素密度，钟、木、风、水与回声由 Web Audio 合成。

## 操作

移动鼠标直接操作光标。入园会尝试捕获鼠标，以相对位移自由漫游；浏览器拒绝捕获时使用系统光标，靠近边缘并移动鼠标可以带动镜头。WASD、方向键、滚轮和中键拖动画面也可漫游。Ctrl + 滚轮缩放，L 切换鼠标捕获，按住右键选择表情，2 键挥手，Esc 离开室内或合上手札。左下角的小书与 M 键可打开舆图、史料、收藏、装饰和声音设置。

按住可拖拽、拨动和抚摸；壶与水罐也能单击拿起，再次点击空地放下。持壶加热后可以向杯中倒茶，水罐可以持续浇花。松手时物件保留运动状态，球可以投掷，风扇和转盘有惯性。

## 内容

- 户外：五口编钟、风铎、风扇、猫、携壶与茶炉、杯盏、浇花、蹴鞠、绳球、跷板、转盘、寻纹、石兽、座椅、垂钓、泛舟、水门和跃水。
- 14 个室内空间：驿舍、窑间、茶灶、木作、鼓乐、藏书阁、小楼、船舫、百戏、拓纹、观星、持灯石廊、影戏和棋局。
- 十三陵史料条目及出处、17 枚图纹、收藏与随身装饰。守陵人使用本地史料检索，**没有接入在线大模型**。
- GitHub Pages 版本通过 PeerJS 公共信令与 WebRTC 同游。远端游标采用时间缓冲插值，共享钟声、花圃、部分器物动作及球的释放状态；房主离开后尝试接管。未验证大规模并发，部分室内玩法仍为各人独立状态。

游园布局、器物和娱乐活动经过创作性演绎。文物与历史条目保留馆方出处，场景不是实地测绘复原。未来 NFC 场馆入口尚未实现。

## 运行与验证

需要 Node.js 22.13+，无需安装前端依赖。

```sh
node scripts/dev.mjs
```

访问 `http://127.0.0.1:8188`。也可设置 `MING_PORT=8202`。直接打开 `dist/index.html` 可单人离线游玩。

预览启动后运行实机检查：

```sh
MING_QA_ORIGIN=http://127.0.0.1:8188 MING_QA_PAGE=/index.html node scripts/qa/native.cjs
MING_QA_ORIGIN=http://127.0.0.1:8188 MING_QA_PAGE=/index.html node scripts/qa/native-retina.cjs
MING_QA_ORIGIN=http://127.0.0.1:8188 MING_QA_PAGE=/index.html node scripts/qa/native-peer.cjs
MING_QA_ORIGIN=http://127.0.0.1:8188 MING_QA_PAGE=/index.html node scripts/qa/native-lock.cjs
```

检查使用本机 Chrome 和真实 GPU；可用 `MING_CHROME` 指定浏览器。鼠标捕获在本机自动化会话中被 Chrome 拒绝，该路径会明确标为未验证，不能当作通过。持续鼠标输入、拖拽、房间切换、窗口缩放、双倍像素密度与双浏览器数据通道另有实际检查。

`main` 推送后由 GitHub Actions 部署 `dist/`。上一版保留于 `dist/legacy.html`，旧验收脚本和旧生成图只作历史记录，不代表当前实现。

## 来源与许可

创意参照 [Neal Agarwal 的 Cursor Camp](https://neal.fun/cursor-camp/)。其动画作者对 Rive 绑定、状态机与实时输入的说明见[制作记录](https://contra.com/community/uCNmj33C-interactive-rive-animation-for-real-time-multiplayer)。本项目没有复用原作插画、Rive 文件或音乐，也不声称画面与全部体验已达到逐项 1:1。

PixiJS、Matter.js、PeerJS 采用 MIT 许可证，许可文本在 `dist/vendor/` 下随库提供。本轮游戏的图形代码在 `dist/native/art*.js` 和 `details.js`，交互在 `game.js`、`rooms.js` 和 `extras.js`。
