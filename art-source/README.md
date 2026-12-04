> 当前正式入口仅加载 lodge-v2 四张源图；world-v2 为早期室外研究，默认不加载。

# 分层插画源资源

当前选择继续手绘卡通方向。用户给出的细腻旧场景只保留为备选；本轮没有切换回那套视觉。

九张选定图片由内置 `image_gen.imagegen` 生成，原图存放在此目录。实际提示词、透明背景参数及参考图摘要见 [generation-prompts.json](generation-prompts.json)。参照 Cursor Camp 制作人员公开视频里的线条、色块和透视，没有打包原作图片、Rive 文件或音乐。

| 源图 | 游戏中的用途 |
| --- | --- |
| `lodge-v2/background.png` | 驿舍墙、梁、窗、木地板与日光背景 |
| `lodge-v2/animation-parts.png` | 猫身体、头、耳、爪、尾；风扇外框与独立叶片；桌、盘与点心 |
| `lodge-v2/tea-parts.png` | 壶身、独立壶盖、茶炉；火焰与液体由实时几何驱动 |
| `lodge-v2/furniture-parts.png` | 灯身与独立穗带、椅、书、草席与杯 |
| `world-v2/pine-parts-v2.png` | 松树树干与独立树冠 |
| `world-v2/willow-plum-parts.png` | 柳、梅的树干与独立树冠 |
| `world-v2/stone-beasts.png` | 狮、獬豸、骆驼、象、麒麟与马 |
| `world-v2/pavilion-bridge.png` | 亭与石桥；透明柱间、门口与桥洞 |
| `world-v2/buildings.png` | 石坊、殿、作坊与门；空门洞配实时铰接门扇 |

第一版松树写实纹理过密，已舍弃。后一次松树重新排布为两个完整矩形单元，避免树冠进入树干帧。建筑和石兽采用实际透明间隔作为裁切边界，避免邻居屋檐或犄角进入帧。

`scripts/art/prepare-lodge.py` 与 `prepare-world.py` 仅提取矩形帧、无损 WebP 转换及封装，不改绘图内容。生成的内联数据让离线 `file://` 入口不依赖图片跨域请求。早期全地图版本共享九张纹理源；当前单场景只加载四张；尾、爪、穗带、树冠使用实时网格，叶片、头、耳及门扇各有局部支点。点心的咬口用几何遮罩。

重打包需要 Pillow：

```sh
python3 scripts/art/prepare-lodge.py
python3 scripts/art/prepare-world.py
node scripts/version-assets.mjs
```

图片分辨率与线条一致性仍须按实际画面审查，使用生成资源不代表已经达到原作美术标准。所有建筑、树木、动物与室内布置均为创作性表现，不能作为文物形制或实地平面的测绘资料。
