"""Pack existing cutouts without changing their dimensions or artwork."""
from pathlib import Path
import json
from PIL import Image
project=Path(__file__).resolve().parent.parent
root=project/'dist/art/rebuild'
sizes=json.loads((root/'sizes.json').read_text())
backgrounds={'studio','vault','boat-room','ground','path'}
entries=sorted(((name,tuple(size)) for name,size in sizes.items() if name not in backgrounds),key=lambda row:-row[1][1])
rects={};x=y=row_height=0;width=4096;gap=8
for name,(w,h) in entries:
 if x+w+gap>width:x=0;y+=row_height+gap;row_height=0
 rects[name]=[x,y,w,h];x+=w+gap;row_height=max(row_height,h)
height=y+row_height
atlas=Image.new('RGBA',(width,height))
for name,(x,y,w,h) in rects.items():atlas.alpha_composite(Image.open(root/(name+'.webp')).convert('RGBA'),(x,y))
atlas.save(root/'atlas.webp','WEBP',quality=96,method=6)
(root/'atlas.json').write_text(json.dumps(rects,indent=2))
loader='''const gardenSpriteSizes=SIZES;
const gardenSpriteRects=RECTS;
const GardenArt={images:new Map(),ready:null};
const loadGardenImage=source=>new Promise((resolve,reject)=>{
  const image=new Image();image.onload=()=>resolve(image);image.onerror=()=>reject(new Error('Missing garden art '+source));image.src='art/rebuild/'+source+'.webp';
});
GardenArt.ready=Promise.all([
  loadGardenImage('atlas').then(atlas=>{
    for(const [name,[x,y,w,h]] of Object.entries(gardenSpriteRects)){
      const cutout=document.createElement('canvas');cutout.width=w;cutout.height=h;
      cutout.getContext('2d').drawImage(atlas,x,y,w,h,0,0,w,h);GardenArt.images.set(name,cutout);
    }
  }),
  ...['studio','vault','boat-room','ground','path'].map(name=>loadGardenImage(name).then(image=>GardenArt.images.set(name,image)))
]);
'''.replace('SIZES',json.dumps(sizes)).replace('RECTS',json.dumps(rects))
(project/'dist/garden-art.js').write_text(loader)
print(f'Packed {len(rects)} cutouts into {width} x {height}, {(root/"atlas.webp").stat().st_size/1024/1024:.2f} MiB')
