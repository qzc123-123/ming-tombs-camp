/* Cohesive, layered artwork. Two shared atlases; animation remains live geometry. */
(() => {
  "use strict";
  const { Container, Sprite, Graphics, Texture, Rectangle, MeshPlane } = PIXI;
  const A = MingArt,
    textures = {};
  const api = { ready: false };
  let loading;
  api.load = () =>
    (loading ??= (async () => {
      const images = await Promise.all(
        MingLodgeData.images.map(
          (src) =>
            new Promise((resolve, reject) => {
              const image = new Image();
              image.onload = () => resolve(Texture.from(image));
              image.onerror = () =>
                reject(new Error("Lodge artwork could not be decoded"));
              image.src = src;
            }),
        ),
      );
      for (const [name, [atlas, x, y, width, height]] of Object.entries(
        MingLodgeData.frames,
      ))
        textures[name] = new Texture({
          source: images[atlas].source,
          frame: new Rectangle(x, y, width, height),
        });
      textures.background = images[2];
      api.ready = true;
    })());
  function part(name, w, h, ax = 0.5, ay = 1) {
    const s = new Sprite(textures[name]);
    s.anchor.set(ax, ay);
    s.width = w;
    s.height = h ?? (w * textures[name].height) / textures[name].width;
    return s;
  }
  function shadow(c, w, h) {
    const n = new Graphics()
      .ellipse(5, 3, w * 0.53, h * 0.55)
      .fill({ color: 0x563820, alpha: 0.055 })
      .ellipse(3, 2, w * 0.43, h * 0.4)
      .fill({ color: 0x50351f, alpha: 0.11 });
    c.addChild(n);
    c.rig.shadow = n;
    return n;
  }
  function root(kind, w, h) {
    const c = new Container();
    c.rig = {};
    c.kind = kind;
    c.footprint = { w, h };
    shadow(c, w, h);
    return c;
  }
  function skin(name, w, nx = 3, ny = 8, ax = 0.5, ay = 1) {
    const texture = textures[name],
      mesh = new MeshPlane({ texture, verticesX: nx, verticesY: ny });
    const buffer = mesh.geometry.getBuffer("aPosition"),
      rest = new Float32Array(buffer.data);
    mesh.pivot.set(texture.width * ax, texture.height * ay);
    mesh.scale.set(w / texture.width);
    return {
      mesh,
      buffer,
      rest,
      width: texture.width,
      height: texture.height,
      scale: w / texture.width,
    };
  }
  api.background = (g) => {
    if (g.focused) {
      const sprite = new Sprite(textures.background);
      sprite.anchor.set(0.5);
      sprite.position.set(600, 380);
      g.ground.addChild(sprite);
      g.focusBackground = sprite;
      return;
    }
    // The source was composed against the 1440 x 940 lodge viewport.
    const w = 1224.4898,
      h = 799.3198,
      left = -12.2449,
      top = -19.6599;
    for (let y = -1; y <= 1; y++)
      for (let x = -1; x <= 1; x++) {
        const s = new Sprite(textures.background),
          sx = x === 0 ? 1 : -1,
          sy = y === 0 ? 1 : -1;
        s.scale.set(
          (sx * w) / textures.background.width,
          (sy * h) / textures.background.height,
        );
        s.position.set(
          left + x * w + (sx < 0 ? w : 0),
          top + y * h + (sy < 0 ? h : 0),
        );
        g.ground.addChild(s);
      }
  };
  api.mat = (g, x, y) => {
    const s = part("mat", 173, 61, 0.5, 0.5);
    s.position.set(x, y);
    g.ground.addChild(s);
  };
  api.cat = () => {
    const c = root("cat", 132, 25),
      r = c.rig;
    const tail = skin("catTail", 46, 3, 8, 0.12, 0.88);
    tail.mesh.position.set(54, -8);
    c.addChild(tail.mesh);
    r.tail = tail.mesh;
    const body = new Container();
    body.addChild(part("catBody", 125, undefined));
    body.x = 12;
    body.y = -3;
    c.addChild(body);
    r.body = body;
    const paws = new Container(),
      pawSkin = skin("paws", 48, 6, 3, 0.5, 1);
    paws.position.set(-25, -3);
    paws.addChild(pawSkin.mesh);
    c.addChild(paws);
    r.paws = paws;
    const head = new Container();
    head.position.set(-37, -37);
    c.addChild(head);
    r.head = head;
    r.headRestY = -37;
    const ears = [];
    for (const [name, x, angle] of [
      ["earLeft", -16, -0.09],
      ["earRight", 18, 0.09],
    ]) {
      const ear = new Container();
      // The head is oval: both ear roots must overlap its curved upper edge.
      // Keep ears under the face artwork and parented to the head during turns.
      ear.position.set(x, -6);
      ear.rotation = angle;
      ear.addChild(part(name, 21, 24));
      head.addChild(ear);
      ears.push(ear);
    }
    head.addChild(part("catHead", 64, 44, 0.5, 0.5));
    const eyes = new Container();
    eyes.addChild(
      A.piece(
        "lodge-cat-eyelids",
        A.path("M-21-3q5 4 10 0m12 0q5 4 10 0", "none", "#38291f", 1.6),
      ),
    );
    head.addChild(eyes);
    r.eyes = eyes;
    r.ear = ears[1];
    r.ears = ears;
    let phase = 0,
      feel = 0,
      lastTime;
    r.flex = (t, pet) => {
      const dt = Math.min(0.06, Math.max(0, t - (lastTime ?? t)));
      lastTime = t;
      feel += ((pet ? 1 : 0) - feel) * (1 - Math.exp(-dt * 12));
      phase += dt * (1.3 + feel * 4.7);
      for (let i = 0; i < tail.rest.length; i += 2) {
        const weight = Math.max(
          0,
          (tail.height * 0.88 - tail.rest[i + 1]) / tail.height,
        );
        tail.buffer.data[i] =
          tail.rest[i] +
          Math.sin(phase + weight * 1.7) *
            tail.width *
            (0.025 + feel * 0.085) *
            weight *
            weight;
      }
      tail.buffer.update();
      for (let i = 0; i < pawSkin.rest.length; i += 2) {
        const side = pawSkin.rest[i] < pawSkin.width * 0.5 ? 0 : Math.PI;
        pawSkin.buffer.data[i + 1] =
          pawSkin.rest[i + 1] -
          Math.max(0, Math.sin(phase + side)) *
            pawSkin.height *
            (0.015 + feel * 0.185) *
            (pawSkin.rest[i + 1] / pawSkin.height);
      }
      pawSkin.buffer.update();
      ears[0].rotation =
        -0.09 + Math.pow(Math.max(0, Math.sin(t * 0.63 + 0.2)), 22) * 0.13;
    };
    return c;
  };
  api.fan = () => {
    const c = root("fan", 108, 19),
      rotor = new Container();
    rotor.position.set(-0.4, -84.2);
    rotor.addChild(part("fanRotor", 71, 71, 0.5, 0.5));
    c.addChild(rotor);
    c.rig.rotor = rotor;
    c.addChild(part("fanFrame", 108, 128));
    let grille =
      A.ell(-0.4, -84.2, 36.5, 35.5, "none", "#665337", 0.9) +
      A.ell(-0.4, -84.2, 26, 25, "none", "#7c6847", 0.65);
    for (let i = 0; i < 12; i++) {
      const a = (i / 12) * Math.PI * 2;
      grille += A.path(
        `M${-0.4 + Math.cos(a) * 9} ${-84.2 + Math.sin(a) * 9}L${-0.4 + Math.cos(a) * 36.5} ${-84.2 + Math.sin(a) * 35.5}`,
        "none",
        "#796747",
        0.65,
      );
    }
    c.addChild(A.piece("lodge-fan-grille", grille));
    return c;
  };
  api.table = () => {
    const c = root("table", 181, 25);
    c.addChild(part("table", 190, 100));
    return c;
  };
  api.chair = () => {
    const c = root("chair", 68, 21);
    c.addChild(part("chair", 65, 88));
    return c;
  };
  api.book = () => {
    const c = root("book", 91, 18);
    const cover = part("book", 91, 51);
    c.addChild(cover);
    c.rig.cover = cover;
    return c;
  };
  api.cup = () => {
    const c = root("cup", 46, 13);
    c.addChild(part("cup", 44, 33));
    return c;
  };
  api.kettle = () => {
    const c = root("kettle", 92, 21),
      body = new Container();
    body.pivot.set(0, -37);
    body.position.set(0, -37);
    body.addChild(part("kettleBody", 92));
    const lid = part("kettleLid", 38);
    lid.position.set(9, -50);
    body.addChild(lid);
    c.addChild(body);
    c.rig.body = body;
    c.rig.lid = lid;
    return c;
  };
  api.stove = () => {
    const c = root("stove", 83, 24);
    c.addChild(part("brazier", 83));
    const flame = new Container();
    flame.position.set(0, -13);
    flame.addChild(
      A.piece(
        "tea-brazier-flame",
        A.path(
          "M-14 0Q-16-12-8-20q0 9 7-12q10 9 7 19q8-8 9-6Q23 3-1 3Z",
          "#e7953c",
          "#9a5c2d",
          1,
        ) + A.path("M-7 1q-3-10 6-17q-1 8 5 9q8 11-4 10Z", "#ffe09a", "none"),
      ),
    );
    c.addChild(flame);
    c.rig.flame = flame;
    return c;
  };
  api.lantern = () => {
    const c = root("lantern", 66, 16),
      hanger = new Container();
    hanger.pivot.set(0, -118);
    hanger.position.set(0, -118);
    c.addChild(hanger);
    hanger.addChild(
      A.piece(
        "lodge-lantern-cord",
        A.path("M0-118v22", "none", "#4d3424", 1.6),
      ),
    );
    const body = part("lantern", 65, 62, 0.5, 0);
    body.y = -96;
    hanger.addChild(body);
    const tassel = skin("tassel", 18, 3, 8, 0.5, 0);
    tassel.mesh.y = -34;
    hanger.addChild(tassel.mesh);
    c.rig.hanger = hanger;
    c.rig.body = body;
    c.rig.flex = (velocity, t) => {
      const bend = Math.max(-9, Math.min(9, -velocity * 6));
      for (let i = 0; i < tassel.rest.length; i += 2) {
        const weight = tassel.rest[i + 1] / tassel.height;
        tassel.buffer.data[i] =
          tassel.rest[i] +
          ((bend + Math.sin(t * 2 - weight * 2) * 0.6) / tassel.scale) *
            weight *
            weight;
      }
      tassel.buffer.update();
    };
    return c;
  };
  api.cake = () => {
    const c = root("cake", 105, 16);
    const plate = part("plate", 106, 30);
    plate.y = 2;
    c.addChild(plate);
    c.rig.pieces = [];
    for (let i = 0; i < 5; i++) {
      const n = new Container();
      n.position.set((i - 2) * 17, -11 - (i % 2) * 3);
      const cake = part("cake", 24, 22);
      n.addChild(cake);
      c.addChild(n);
      c.rig.pieces.push(n);
      n.bites = new Graphics();
      n.addChild(n.bites);
      cake.mask = n.bites;
    }
    c.rig.bite = (i, count) => {
      const mask = c.rig.pieces[i].bites;
      mask.clear().rect(-15, -25, 30, 28).fill(0xffffff);
      if (count > 0) mask.circle(-8, -19, 7).cut();
      if (count > 1) mask.circle(3, -17, 9).cut();
    };
    for (let i = 0; i < 5; i++) c.rig.bite(i, 0);
    return c;
  };
  window.MingIllustrated = api;
})();
