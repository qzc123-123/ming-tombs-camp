from pathlib import Path
from PIL import Image
import json
project=Path(__file__).resolve().parent.parent
root=project/'dist/art/rebuild'
generated=project/'assets/source'
sheets=[
 ('architecture.png',[
  ('hall',(0,15,560,500)),('paifang',(577,36,1057,494)),('gate',(1060,60,1536,495)),
  ('pavilion',(24,513,451,1009)),('workshop',(450,523,1038,1009)),('teahouse',(1037,524,1536,1009))]),
 ('nature.png',[
  ('scholar',(0,35,432,480)),('pine',(431,53,783,480)),('willow',(783,35,1182,481)),('plum',(1182,55,1536,480)),
  ('ferns',(0,532,389,940)),('rocks',(390,526,781,940)),('bench',(781,520,1184,950)),('windbell',(1184,499,1536,955))]),
 ('stone.png',[
  (name,((i%3)*512,(0 if i<3 else 470),(i%3+1)*512,(468 if i<3 else 1024)))
  for i,name in enumerate(('lion','horse','camel','elephant','qilin','xiezhi'))])
]
sheets.extend([
 ('props.png',[
  ('brazier',(0,0,367,349)),('kettle',(376,9,740,349)),('chimes',(742,20,1189,347)),('drum',(1198,0,1536,347)),
  ('pot',(34,390,339,626)),('can',(358,374,715,644)),('skiff',(722,370,1174,636)),('rod',(1177,340,1536,643)),
  ('workbench',(0,644,415,1024)),('book',(415,650,805,1000)),('lanterns',(813,646,1192,1024)),('incense',(1200,650,1536,1024)),
  ('bell0',(830,99,893,239)),('bell1',(899,98,946,227)),('bell2',(958,101,1005,219)),
  ('bell3',(1017,99,1060,216)),('bell4',(1077,100,1119,211))
 ]),
 ('craft.png',[
  ('stone',(18,42,363,320)),('timber',(414,27,810,320)),('mallet',(823,22,1148,318)),('column',(1220,0,1457,333)),
  ('bridge',(0,338,416,627)),('rubbingdesk',(419,337,792,627)),('crown',(797,322,1149,629)),('scope',(1154,333,1536,628)),
  ('sail',(9,627,353,1024)),('dial',(380,627,716,1024)),('chair',(717,627,1048,1024)),('scroll',(1051,637,1536,1024))
 ])
])
sheets.append(('playthings.png',[
 ('cat',(20,15,360,270)),('cake',(367,20,714,270)),('fanframe',(768,0,1040,280)),('fanrotor',(1131,18,1412,280)),
 ('hourglass',(60,278,283,550)),('cauldron',(396,282,701,545)),('plumdish',(743,310,1061,535)),('peeldish',(1086,302,1428,534)),
 ('seesawbase',(40,557,332,792)),('seesawplank',(370,555,722,786)),('turntable',(769,548,1042,794)),('wheelstand',(1166,552,1371,786)),
 ('tetherpost',(99,798,264,1082)),('leatherball',(425,852,608,1051)),('listeningbox',(735,825,1050,1072)),('squirrel',(1124,798,1411,1084))
]))
sheets.append(('finishing.png',[
 ('table',(0,100,525,390)),('tablet',(550,90,1055,380)),('strawhat',(1100,70,1536,400)),
 ('helm',(0,450,525,1000)),('pennant',(630,410,1050,1000)),('teacup',(1060,530,1536,1000))
]))
for label in ('studio','vault','boat-room','ground','path'):
 im=Image.open(generated/(label+'.png'));im.save(root/(label+'.webp'),'WEBP',quality=95,method=6)
info={}
for filename,entries in sheets:
 im=Image.open(generated/filename).convert('RGBA')
 for name,bounds in entries:
  sprite=im.crop(bounds)
  # Trim empty atlas padding while retaining partially transparent paint edges.
  alpha=sprite.getchannel('A')
  box=alpha.point(lambda a:255 if a>8 else 0).getbbox()
  if not box:raise RuntimeError(name)
  sprite=sprite.crop(box)
  sprite.save(root/(name+'.webp'),'WEBP',quality=96,method=6)
  info[name]=list(sprite.size)
for name in ('studio','vault','boat-room','ground','path'):
 im=Image.open(root/(name+'.webp'));info[name]=list(im.size)
(root/'sizes.json').write_text(json.dumps(info,indent=2))
(project/'dist/garden-art.js').write_text(
 'const gardenSpriteSizes='+json.dumps(info)+';\n'+
 'const GardenArt={images:new Map(),ready:null};\n'+
 'GardenArt.ready=Promise.all(Object.keys(gardenSpriteSizes).map(name=>new Promise((resolve,reject)=>{\n'+
 '  const image=new Image();image.onload=()=>{GardenArt.images.set(name,image);resolve();};\n'+
 '  image.onerror=()=>reject(new Error("Missing garden art "+name));image.src="art/rebuild/"+name+".webp";\n'+
 '})));\n')
print(info)
