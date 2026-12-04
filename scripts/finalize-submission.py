# -*- coding: utf-8 -*-
"""Finalize local, reviewable submission assets without sending an application."""
from pathlib import Path
import json
import shutil
import zipfile

ROOT=Path(__file__).resolve().parents[1]
DELIVERY=Path('/Users/qzc/南极/交付/陵间游-初筛资料包')
offline=Path('/tmp/ming-focus-offline-report.json')
if offline.exists():
    shutil.copy2(offline,ROOT/'docs/acceptance/focus-offline.json')
    shutil.copy2(offline,DELIVERY/'离线验收记录.json')
methods='''本轮验收一个PC画布中的“留灯候归”短篇，包含相连的驿舍与门前庭院。

故事闭环：读信、抚猫发现灯纸、错放后恢复、糊灯、炉边引火、带灯出门、挂钩对齐、挂灯无茶不结束、实际倒茶、归来反馈、回信和完成后继续游玩。猫耳根需与头部保持共同父节点并在近景检查贴合。

真实浏览器鼠标事件验证：逐块点食、咬口遮罩、抚猫中断与重触、风扇反拨和惯性、灯笼抓取释放、提壶抓取点、物理茶滴、落杯后增量、停止倾倒后的水尾、自由放置、再次抓取、饮茶、落座、文化书页、Esc、滚轮和显示密度。

显示检查：1920×1080 DPR2、1440×900 DPR1.25、2560×1080 DPR1、1100×750 DPR3。背景覆盖视口，无镜像补条。

性能：Apple M5、Chrome、ANGLE Metal，预热后的3840×2160连续提壶拖动窗口。输入事件到绘制命令提交，不包含GPU执行、浏览器合成、显示扫描与硬件延迟，不能等同屏幕实际响应时间。主循环与额外受限提交的CPU成本分别记录。

离线检查使用交付ZIP解压后的file://入口，验证可启动、发现灯纸、糊灯、引火、带灯往返、挂灯、实际倒茶和回信的完整故事。软件渲染CI另检查真实Pointer Lock下的单场景操作，不用作帧率证明。

没有声称覆盖所有操作系统、低配GPU、高刷新显示或大规模联机。游戏内在线大模型、NFC和完整园区属于未来计划。
'''
(DELIVERY/'验收方法与范围.txt').write_text(methods)
(DELIVERY/'先读我.txt').write_text('''陵间游 · 初筛配套资料

1. 项目一页纸.pdf：适合快速介绍。
主题：留灯候归——替晚归的人留一盏灯、一杯茶。
2. 项目说明与报名材料.pdf / html：完整说明、轻量化定位、未来计划与20项字段草稿。
3. 报名表逐项填写.txt：可复制的填写文案。个人真实资料和授权确认仍需本人核对。
4. 陵间游-单场景Demo.zip：解压后打开dist/index.html，无需服务器。
5. 实际操作演示.webm：PC浏览器可观看；不是剪辑出来的虚构界面。
6. 操作说明、演示讲解稿、AI工具与素材来源、未来计划、验收记录：配套参考。

正式试玩：https://qzc123-123.github.io/ming-tombs-camp/
配套材料：https://qzc123-123.github.io/ming-tombs-camp/submission/
报名表：https://dcn5fat59xet.feishu.cn/share/base/form/shrcnH8Vo651I5Lttgchwquqj8g

原表当前写明2026年12月4日23:59截止；作品选填，单个附件不超过20MB。当前作品为初筛原型，决赛核心故事、关键美术和主要玩法须按主办方现场命题要求创作。
没有代为提交、没有代替本人同意授权，也没有虚构姓名、联系方式或团队成员。
''')
files=[{'name':p.name,'bytes':p.stat().st_size}for p in DELIVERY.iterdir()if p.is_file()and p.name!='文件清单.json']
(DELIVERY/'文件清单.json').write_text(json.dumps(files,ensure_ascii=False,indent=2)+'\n')
archive=DELIVERY.parent/'陵间游-初筛完整资料包.zip'
with zipfile.ZipFile(archive,'w',zipfile.ZIP_DEFLATED,compresslevel=9)as z:
    for p in sorted(DELIVERY.iterdir()):
        if p.is_file():z.write(p,DELIVERY.name+'/'+p.name)
print('Delivery ZIP:',archive.stat().st_size,'bytes')
print('Individual attachments under 20MB:',all(p.stat().st_size<20_000_000 for p in DELIVERY.iterdir()if p.is_file()))
