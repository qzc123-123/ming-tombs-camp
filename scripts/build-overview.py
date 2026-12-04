# -*- coding: utf-8 -*-
"""Build a reproducible one-page project introduction from the verified screenshot."""
from pathlib import Path
import base64
root=Path(__file__).resolve().parents[1]
cover='data:image/jpeg;base64,'+base64.b64encode((root/'dist/submission/cover.jpg').read_bytes()).decode()
doc='''<!doctype html><html lang="zh-CN"><meta charset="utf-8"><title>陵间游｜项目速览</title><style>@page{size:A4;margin:14mm}*{box-sizing:border-box}body{font:10.5pt/1.65 "Songti SC",serif;color:#233b30;margin:0}h1{font-size:27pt;margin:8px 0}h2{font-size:13pt;margin:12px 0 4px}p{margin:5px 0}small{font-size:9pt;color:#59705f}img{width:100%;height:61mm;object-fit:cover;margin:10px 0}a{color:#246344}footer{border-top:1px solid #bdcdbb;margin-top:12px;padding-top:8px;font-size:9pt}</style><small>文脉新生 · AI游戏赛道 · 初筛可玩原型</small><h1>陵间游 · 留灯候归</h1><p>替晚归的人，留一盏灯、一杯茶。</p><img src="'''+cover+'''" alt="门前神道挂灯的真实游戏截图"><h2>一个小世界，一段完整故事</h2><p>明十三陵神道附近，一间虚构的驿舍与门前庭院。暮色已至，守舍人尚未归来。玩家读到他的托付，抚猫取回灯纸，糊灯、引火、提灯出门挂起，再倒一盏温茶。脚步声、杯中余茶、挪动的椅子和回信完成收尾。</p><h2>为什么好玩</h2><p>用光标亲手摆弄器物，线索写在场景里的信中，无任务栏和悬浮指引。温茶与挂灯可交换顺序，灯纸放错可找回，灯可反复拿放。风扇惯性、抚猫、逐块点心、提壶、饮茶和小坐保留自由体验。</p><h2>“轻量化”意味着什么</h2><p>一个PC画布、两个相连空间、一个完整短篇。浏览器直接运行，无需安装或大模型密钥。集中验证叙事闭环、美术和自然手感；不铺开整个园区，不扩展经营、种田或大量房间。</p><h2>AI与文化表达</h2><p>Codex辅助策划、开发与调试；OpenAI图像生成制作插画；Web Audio合成声音。运行时未接入大模型。神道石像生知识保留来源，驿舍和留灯情节明确标为虚构，不冒充历史礼制或实景复原。</p><h2>未来计划</h2><p>按现场正式命题新创核心故事、关键美术和主要玩法，完成决赛所需体验；赛后再扩展连通地图、史料支持的AI角色与NFC场馆联动。后几项目前未实现。</p><footer>试玩：<a href="https://qzc123-123.github.io/ming-tombs-camp/">qzc123-123.github.io/ming-tombs-camp</a><br>源码：github.com/qzc123-123/ming-tombs-camp<br>完整报名文案、操作说明、录像、截图与实测条件见配套资料。2026.12.04</footer></html>'''
(root/'dist/submission/overview.html').write_text(doc)
print('One-page overview source built')
