/* Original layered outdoor illustration. Shared GPU textures, live deformable crowns. */
(() => {
  "use strict";
  const { Container, Sprite, Graphics, Texture, Rectangle, MeshPlane } = PIXI;
  const A = MingArt,
    textures = {},
    frames = {};
  const api = { ready: false };
  const assetBase = new URL(".", document.currentScript.src);
  const dataFile = "world-art-data.js?v=ce60a453a69c";
  let loading;
  api.load = () =>
    (loading ??= (async () => {
      if (!window.MingWorldData)
        await new Promise((resolve, reject) => {
          const script = document.createElement("script");
          script.src = new URL(dataFile, assetBase).href;
          script.onload = resolve;
          script.onerror = () =>
            reject(new Error("Outdoor illustration data could not be loaded"));
          document.head.appendChild(script);
        });
      const images = await Promise.all(
        MingWorldData.images.map(
          (src) =>
            new Promise((resolve, reject) => {
              const image = new Image();
              image.onload = () => resolve(Texture.from(image));
              image.onerror = () =>
                reject(new Error("Outdoor illustration could not be decoded"));
              image.src = src;
            }),
        ),
      );
      for (const [name, [atlas, x, y, width, height]] of Object.entries(
        MingWorldData.frames,
      )) {
        textures[name] = new Texture({
          source: images[atlas].source,
          frame: new Rectangle(x, y, width, height),
        });
        frames[name] = { x, y, width, height };
      }
      A.tree = tree;
      A.animal = animal;
      A.building = building;
      A.pavilion = pavilion;
      api.ready = true;
    })());
  function part(name, width) {
    const s = new Sprite(textures[name]);
    s.anchor.set(0.5, 1);
    s.width = width;
    s.height = (width * textures[name].height) / textures[name].width;
    return s;
  }
  function root(kind, w, h) {
    const c = new Container();
    c.kind = kind;
    c.rig = {};
    c.footprint = { w, h };
    const shadow = new Graphics()
      .ellipse(5, 3, w * 0.48, h * 0.47)
      .fill({ color: 0x40553b, alpha: 0.13 })
      .ellipse(4, 2, w * 0.37, h * 0.3)
      .fill({ color: 0x40553b, alpha: 0.08 });
    c.addChild(shadow);
    c.rig.shadow = shadow;
    return c;
  }
  function tree(species = "pine") {
    if (!textures[species + "Trunk"]) species = "pine";
    const c = root("tree", 150, 22),
      trunk = new Container(),
      canopy = new Container();
    c.addChild(trunk);
    c.rig.trunk = trunk;
    trunk.addChild(part(species + "Trunk", species === "pine" ? 123 : 100));
    trunk.addChild(canopy);
    c.rig.canopy = canopy;
    const texture = textures[species + "Crown"],
      width = species === "pine" ? 205 : species === "plum" ? 173 : 166;
    const mesh = new MeshPlane({ texture, verticesX: 5, verticesY: 7 });
    mesh.pivot.set(texture.width * 0.5, texture.height);
    mesh.scale.set(width / texture.width);
    mesh.y = species === "willow" ? -23 : -61;
    canopy.addChild(mesh);
    const buffer = mesh.geometry.getBuffer("aPosition"),
      rest = new Float32Array(buffer.data);
    c.rig.flex = (t, seed = 0) => {
      for (let i = 0; i < rest.length; i += 2) {
        const y = rest[i + 1] / texture.height,
          x = rest[i] / texture.width;
        const weight = species === "willow" ? y * y : (1 - y) * (1 - y);
        buffer.data[i] =
          rest[i] +
          Math.sin(t * 0.9 + seed + x * 2.8 + y * 1.4) *
            texture.width *
            0.007 *
            weight;
        buffer.data[i + 1] =
          rest[i + 1] +
          Math.sin(t * 0.7 + seed + x * 4) * texture.height * 0.003 * weight;
      }
      buffer.update();
    };
    return c;
  }
  function animal(config = {}) {
    if (typeof config === "string") config = { species: config };
    const c = root("animal", 90, 28),
      body = new Container();
    body.scale.x = config.flip ? -1 : 1;
    body.addChild(part(textures[config.species] ? config.species : "lion", 99));
    c.addChild(body);
    c.rig.body = body;
    return c;
  }
  function building(kind = "hall") {
    if (!textures[kind]) kind = "hall";
    const width = kind === "paifang" ? 300 : kind === "hall" ? 360 : 235;
    const c = root("building", kind === "hall" ? 320 : 210, 54),
      art = part(kind, width);
    c.addChild(art);
    if (kind === "paifang") {
      c.door = { x: 0, y: -10, w: 70, h: 125 };
      return c;
    }
    // Coordinates belong to the unmodified atlas, so the animated leaves exactly
    // cover the painted empty doorway. Hinge pivots stay at the outer jambs.
    const bounds = {
      hall: [1085, 300, 1178, 407],
      workshop: [318, 818, 413, 935],
      gate: [1047, 762, 1201, 908],
    }[kind];
    const f = frames[kind],
      scale = width / f.width;
    const left = (bounds[0] - f.x - f.width * 0.5) * scale,
      right = (bounds[2] - f.x - f.width * 0.5) * scale,
      top = (bounds[1] - f.y - f.height) * scale,
      bottom = (bounds[3] - f.y - f.height) * scale,
      half = (right - left) * 0.5,
      height = bottom - top;
    const doorRoot = new Container();
    c.addChild(doorRoot);
    c.rig.doors = doorRoot;
    for (const side of [-1, 1]) {
      const leaf = new Container();
      leaf.position.set(side === -1 ? left : right, bottom);
      const x = side === -1 ? 0 : -half;
      const g = new Graphics()
        .rect(x, -height, half, height)
        .fill(kind === "workshop" ? 0x936039 : 0xa8462c)
        .stroke({ color: 0x4b3227, width: 1.1 });
      for (let i = 1; i < 4; i++)
        g.moveTo(x + (half * i) / 4, -height + 2)
          .lineTo(x + (half * i) / 4, -2)
          .stroke({ color: 0xc68a45, width: 0.7 });
      g.rect(x + 2, -height + 3, half - 4, Math.max(3, height * 0.34)).stroke({
        color: 0xe0ac56,
        width: 1,
      });
      g.circle(side === -1 ? half - 4 : -half + 4, -height * 0.46, 1.5)
        .fill(0xe9bb58)
        .stroke({ color: 0x634225, width: 0.5 });
      leaf.addChild(g);
      doorRoot.addChild(leaf);
      c.rig[side === -1 ? "doorLeft" : "doorRight"] = leaf;
    }
    c.door = { x: (left + right) * 0.5, y: bottom, w: right - left, h: height };
    return c;
  }
  function pavilion() {
    const c = root("pavilion", 160, 40);
    c.addChild(part("pavilion", 190));
    return c;
  }
  api.bridge = () => {
    const c = root("bridge", 290, 30),
      art = part("bridge", 300);
    art.y = 19;
    c.addChild(art);
    return c;
  };
  window.MingWorldIllustrated = api;
})();
