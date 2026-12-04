"""Trim atlas margins and losslessly package the selected original artwork.

This performs frame extraction/format conversion only. Source artwork is unchanged.
"""
from pathlib import Path
import base64
import io
import json
from PIL import Image

ROOT = Path(__file__).resolve().parents[2]
SOURCE = ROOT / "art-source" / "world-v2"
names = ["pine-parts-v2.png", "willow-plum-parts.png", "stone-beasts.png", "buildings.png", "pavilion-bridge.png"]
images = [Image.open(SOURCE / name).convert("RGBA") for name in names]
cells = {
    "pineTrunk": (0, (0, 0, 1086, 724)),
    "pineCrown": (0, (1086, 0, 2172, 724)),
    "willowTrunk": (1, (0, 0, 540, 660)),
    "willowCrown": (1, (540, 0, 1198, 660)),
    "plumTrunk": (1, (0, 680, 540, 1313)),
    "plumCrown": (1, (540, 680, 1198, 1313)),
    "pavilion": (4, (0, 0, 840, 887)),
    "bridge": (4, (840, 0, 1774, 887)),
}
for i, name in enumerate(["lion", "xiezhi", "camel", "elephant", "qilin", "horse"]):
    x, y = (i % 3) * 512, 0 if i < 3 else 490
    cells[name] = (2, (x, y, x + 512, 490 if i < 3 else 1024))
# The drawings are separated, but their cell gutters are not at the exact midpoint.
# Use the actual clear gutters so adjacent eaves/antlers cannot enter a frame.
cells.update({
    "paifang": (3, (0, 0, 754, 512)),
    "hall": (3, (754, 0, 1536, 512)),
    "workshop": (3, (0, 512, 710, 1024)),
    "gate": (3, (710, 512, 1536, 1024)),
})

frames = {}
for name, (atlas, cell) in cells.items():
    bounds = images[atlas].crop(cell).getchannel("A").point(lambda a: 255 if a > 24 else 0).getbbox()
    if bounds is None:
        raise ValueError("Empty illustration component: " + name)
    l, t, r, b = bounds
    l, t = max(0, l - 3) + cell[0], max(0, t - 3) + cell[1]
    r, b = min(cell[2] - cell[0], r + 3) + cell[0], min(cell[3] - cell[1], b + 3) + cell[1]
    frames[name] = [atlas, l, t, r - l, b - t]

encoded_images, sizes = [], []
for image in images:
    data = io.BytesIO()
    image.save(data, format="WEBP", lossless=True, method=6)
    encoded = data.getvalue()
    encoded_images.append("data:image/webp;base64," + base64.b64encode(encoded).decode())
    sizes.append(len(encoded))
target = ROOT / "dist" / "native" / "world-art-data.js"
temporary = target.with_suffix(".tmp")
temporary.write_text("/* Generated losslessly by scripts/art/prepare-world.py. */\nwindow.MingWorldData=" + json.dumps({"frames": frames, "images": encoded_images}, separators=(",", ":")) + ";\n")
temporary.replace(target)
(SOURCE / "frames.json").write_text(json.dumps(frames, indent=2) + "\n")
print("Packed", len(frames), "world illustration components; WebP bytes:", sizes)
print("Runtime data:", target.name, target.stat().st_size, "bytes")
