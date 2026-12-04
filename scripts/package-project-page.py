# -*- coding: utf-8 -*-
"""Prepare the approved standalone project article for GitHub Pages."""
from pathlib import Path
import argparse,base64,hashlib,json,re
parser=argparse.ArgumentParser();parser.add_argument('--input',type=Path,required=True);args=parser.parse_args()
root=Path(__file__).resolve().parents[1];target=root/'dist/project';images=target/'images';images.mkdir(parents=True,exist_ok=True)
source=args.input.read_text()
pattern=r'(<script type="application/json" id="embedded-images">)(.*?)(</script>)'
match=re.search(pattern,source,re.S)
if not match:raise ValueError('Expected the approved embedded image catalog')
catalog=json.loads(match.group(2));paths={};total=0
for key,uri in catalog.items():
 prefix='data:image/webp;base64,'
 if not uri.startswith(prefix):raise ValueError('Unsupported article image')
 data=base64.b64decode(uri[len(prefix):],validate=True)
 if data[:4]!=b'RIFF' or data[8:12]!=b'WEBP':raise ValueError('Invalid WebP payload')
 digest=hashlib.sha256(data).hexdigest()[:12];name=f'visual-{int(key)+1:02d}-{digest}.webp'
 (images/name).write_bytes(data);paths[key]='images/'+name;total+=len(data)
source=source[:match.start(2)]+json.dumps(paths,separators=(',',':'))+source[match.end(2):]
url='https://qzc123-123.github.io/ming-tombs-camp/project/'
meta='<link rel="icon" href="../art/mark.svg"><link rel="canonical" href="'+url+'"><meta property="og:type" content="article"><meta property="og:title" content="陵间游｜参赛作品介绍与整体规划"><meta property="og:description" content="以明十三陵为起点，连接NFC文化现场、自由互动、AI叙事与互动影游的文化体验构想。"><meta property="og:image" content="'+url+next(iter(paths.values()))+'">'
source=source.replace('</head>',meta+'</head>',1)
source=source.replace('本文件图像内嵌，可直接离线阅读；在线Demo及资料来源链接需网络访问。','完整视觉探索见文末图库，早期Demo入口见正文。')
(target/'index.html').write_text(source)
redirect='<!doctype html><html lang="zh-CN"><meta charset="utf-8"><meta http-equiv="refresh" content="0;url=../project/"><link rel="canonical" href="'+url+'"><title>陵间游｜项目介绍</title><p><a href="../project/">查看陵间游项目介绍与整体规划</a></p></html>'
(root/'dist/submission/index.html').write_text(redirect)
print('Project page bytes:',(target/'index.html').stat().st_size,'images:',len(paths),'image bytes:',total)
