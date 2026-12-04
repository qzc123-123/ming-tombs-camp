/* A small fictional story, told through the lodge's existing direct interactions. */
(() => {
  "use strict";
  const { Container, Sprite, Graphics, Texture, Rectangle, Text } = PIXI;
  const textures = {};
  const clamp = (v, a, b) => Math.max(a, Math.min(b, v));
  function position(o, x, y) {
    o.x = x;
    o.y = y;
    o.node.position.set(x, y);
    o.node.zIndex = y;
  }
  function sprite(name, width) {
    const n = new Sprite(textures[name]);
    n.anchor.set(0.5, 1);
    n.width = width;
    n.height = (width * textures[name].height) / textures[name].width;
    return n;
  }
  async function load() {
    const images = await Promise.all(
      MingStoryData.images.map(
        (src) =>
          new Promise((resolve, reject) => {
            const im = new Image();
            im.onload = () => resolve(Texture.from(im));
            im.onerror = () =>
              reject(Error("Story artwork could not be decoded"));
            im.src = src;
          }),
      ),
    );
    textures.court = images[0];
    textures.lodge = images[2];
    for (const [name, [i, x, y, width, height]] of Object.entries(
      MingStoryData.frames,
    ))
      textures[name] = new Texture({
        source: images[i].source,
        frame: new Rectangle(x, y, width, height),
      });
  }
  function object(g, kind, x, y, node, area = "lodge") {
    node.position.set(x, y);
    node.zIndex = y;
    g.depth.addChild(node);
    const o = {
      kind,
      id: "story-" + kind,
      x,
      y,
      node,
      area,
      state: {},
      rig: {},
      update: () => true,
    };
    g.objects.push(o);
    g.interactives.push(o);
    return o;
  }
  function glow() {
    const c = document.createElement("canvas");
    c.width = c.height = 256;
    const ctx = c.getContext("2d"),
      fill = ctx.createRadialGradient(128, 128, 0, 128, 128, 128);
    fill.addColorStop(0, "#fff4c3dd");
    fill.addColorStop(0.25, "#ffd17b66");
    fill.addColorStop(1, "#ef974800");
    ctx.fillStyle = fill;
    ctx.fillRect(0, 0, 256, 256);
    const n = new Sprite(Texture.from(c));
    n.anchor.set(0.5);
    n.blendMode = "add";
    return n;
  }
  function mount(g) {
    const f = g.focus,
      s = (g.story = {
        area: "lodge",
        read: false,
        found: false,
        wrapped: false,
        lit: false,
        hung: false,
        complete: false,
        arrival: 0,
        seenEnding: false,
        reveal: 0,
        lightTime: 0,
        notes: 0,
        leaves: [],
        time: 0,
      });
    for (const o of g.objects) o.area = "lodge";
    s.lodgeGround = [...g.ground.children];
    s.court = new Sprite(textures.court);
    s.court.anchor.set(0.5);
    s.court.position.set(600, 380);
    s.court.visible = false;
    g.ground.addChild(s.court);
    g.focusBackground.texture = textures.lodge;
    s.door = object(g, "door", 170, 335, new Container());
    s.door.hit = (x, y) => Math.abs(x) < 65 && y > -225 && y < 12;
    s.door.interact = () => travel(g, "court");
    const returnNode = new Container();
    s.returnDoor = object(g, "return-door", 150, 520, returnNode, "court");
    s.returnDoor.hit = (x, y) => Math.abs(x) < 100 && y > -240 && y < 70;
    s.returnDoor.interact = () => travel(g, "lodge");
    const letter = sprite("letter", 71);
    letter.rotation = -0.06;
    letter.position.set(0, -6);
    const note = new Container();
    note.addChild(letter);
    s.letter = object(g, "letter", 1030, 552, note);
    s.letter.node.zIndex = 623;
    s.letter.hit = (x, y) => Math.abs(x) < 45 && y > -61 && y < 5;
    s.letter.interact = () => journal(g);
    f.book.interact = () => {
      f.bookTurn.velocity = 6;
      f.bookOpenAt = g.clock + 0.28;
    };
    const paperNode = new Container(),
      paper = sprite("paper", 67);
    paperNode.addChild(paper);
    s.paper = object(g, "lamp-paper", 624, 596, paperNode);
    s.paper.node.zIndex = 593;
    s.paper.hidden = true;
    s.paper.hit = (x, y) => Math.abs(x) < 39 && y > -48 && y < 3;
    s.paper.interact = () => grab(g, s.paper);
    s.paper.onDrag = (p, d) => carry(s.paper, p, d);
    s.paper.onRelease = () => {
      if (
        !s.wrapped &&
        Math.hypot(s.paper.x - s.lantern.x, s.paper.y - s.lantern.y + 24) < 78
      ) {
        s.wrapped = true;
        s.paper.hidden = true;
        s.paper.node.visible = false;
        s.lantern.skin.texture = textures.lantern;
        s.lantern.skin.height = 114;
        g.cue("cast", s.lantern.x, s.lantern.y, 0.5);
      } else {
        s.paper.returning = { x: 690, y: 596 };
      }
    };
    const lanternNode = new Container(),
      light = glow();
    light.width = light.height = 230;
    light.y = -42;
    light.alpha = 0;
    lanternNode.addChild(light);
    const hanger = new Container();
    hanger.pivot.set(0, -114);
    hanger.position.set(0, -114);
    const skin = sprite("frame", 73);
    skin.height = 114;
    hanger.addChild(skin);
    lanternNode.addChild(hanger);
    s.lantern = object(g, "way-lantern", 480, 580, lanternNode);
    s.lantern.skin = skin;
    s.lantern.hanger = hanger;
    s.lantern.glow = light;
    s.lantern.angle = 0;
    s.lantern.velocity = 0;
    const flame = new Graphics();
    flame.position.set(0, -26);
    hanger.addChild(flame);
    s.lantern.flame = flame;
    s.lantern.hit = (x, y) => Math.abs(x) < 46 && y > -120 && y < 9;
    s.lantern.interact = () => {
      if (s.hung) {
        s.hung = false;
      }
      grab(g, s.lantern);
    };
    s.lantern.onDrag = (p, d) => {
      carry(s.lantern, p, d);
      s.lantern.node.zIndex = 1300;
    };
    s.lantern.onRelease = () => {
      const o = s.lantern;
      if (
        s.area === "lodge" &&
        Math.abs(o.x - s.door.x) < 85 &&
        o.y > 140 &&
        o.y < 380
      ) {
        travel(g, "court", o);
        return;
      }
      if (
        s.area === "court" &&
        Math.abs(o.x - s.returnDoor.x) < 115 &&
        o.y > 230 &&
        o.y < 560
      ) {
        travel(g, "lodge", o);
        return;
      }
      if (
        s.area === "court" &&
        Math.hypot(o.x - s.hook.x, o.y - (s.hook.y + 114)) < 108
      ) {
        s.hung = true;
        position(o, s.hook.x, s.hook.y + 114);
        o.velocity = clamp(g.pointer.vx * 0.0007, -2, 2);
        g.cue("wood", o.x, o.y, 0.3);
      } else
        o.returning = { x: clamp(o.x, 180, 1100), y: clamp(o.y, 500, 690) };
    };
    s.wind = new Graphics();
    g.air.addChild(s.wind);
    s.caption = new Text({
      text: "",
      style: {
        fontFamily: "Songti SC, STSong, serif",
        fontSize: 21,
        fill: "#fff2c9",
        letterSpacing: 3,
        dropShadow: { color: "#23382f", blur: 8, distance: 1, alpha: 0.8 },
      },
    });
    s.caption.anchor.set(0.5);
    g.app.stage.addChild(s.caption);
    s.caption.alpha = 0;
    // Source texture coordinates keep the hook and doorway aligned after wide-screen resizing.
    s.hook = { x: 875, y: 280 };
    setArea(g, "lodge");
    resize(g);
  }
  function grab(g, o) {
    if (g.drag) return;
    g.drag = {
      o,
      type: "storycarry",
      start: { ...g.pointer.world },
      offset: { x: g.pointer.world.x - o.x, y: g.pointer.world.y - o.y },
    };
    o.returning = null;
    g.cue("cast", o.x, o.y, 0.2);
  }
  function carry(o, p, d) {
    d.moved ||= Math.hypot(p.x - d.start.x, p.y - d.start.y) > 4;
    position(o, p.x - d.offset.x, p.y - d.offset.y);
    o.node.rotation = clamp((p.x - (d.lastX ?? p.x)) * 0.002, -0.08, 0.08);
    d.lastX = p.x;
  }
  function setArea(g, area) {
    const s = g.story;
    s.area = area;
    for (const n of s.lodgeGround) n.visible = area === "lodge";
    s.court.visible = area === "court";
    for (const o of g.objects) {
      o.hidden = o.area !== area || (o === s.paper && (!s.found || s.wrapped));
      o.node.visible = !o.hidden;
    }
    g.focus.dust.visible = g.focus.stream.visible = area === "lodge";
    g.focus.seated = false;
    g.focus.pouring = false;
    g.focus.purring = 0;
    g.particles.length = 0;
    g.effects.clear();
  }
  function travel(g, area, item) {
    if (g.transition) return;
    if (item && g.drag?.o === item) g.drag = null;
    else if (g.drag) {
      g.drag.forceDrop = true;
      g.release();
    }
    const cover = new Graphics(),
      screen = g.worldToScreen(g.pointer.world.x, g.pointer.world.y);
    g.app.stage.addChild(cover);
    g.transition = {
      elapsed: 0,
      cover,
      screen,
      changed: false,
      run: () => {
        if (item) {
          item.area = area;
          position(item, area === "court" ? 340 : 190, 560);
          item.node.rotation = 0;
        }
        setArea(g, area);
        resize(g);
        g.pointer.world = g.screenToWorld(g.pointer.x, g.pointer.y);
        g.cue("wood", area === "court" ? 150 : 78, 500, 0.25);
        if (safeReady(g)) beginArrival(g);
      },
    };
  }
  function resize(g) {
    const s = g.story;
    if (!s) return;
    const bg = s.court;
    bg.scale.set(
      Math.max(
        innerWidth / g.camera.zoom / bg.texture.width,
        innerHeight / g.camera.zoom / bg.texture.height,
      ),
    );
    const q = (x, y) => ({
      x: bg.x + (x - bg.texture.width / 2) * bg.scale.x,
      y: bg.y + (y - bg.texture.height / 2) * bg.scale.y,
    });
    s.hook = q(1118, 389);
    const ibg = g.focusBackground;
    position(
      s.door,
      ibg.x + (220 - ibg.texture.width / 2) * ibg.scale.x,
      ibg.y + (450 - ibg.texture.height / 2) * ibg.scale.y,
    );
    const p = q(220, 660);
    position(s.returnDoor, p.x, p.y);
    if (s.hung) position(s.lantern, s.hook.x, s.hook.y + 114);
    s.caption.position.set(innerWidth / 2, innerHeight * 0.86);
  }
  function safeReady(g) {
    const s = g.story;
    return s.lit && s.hung && g.focus.cup > 0.22 && !s.complete && !s.arrival;
  }
  function beginArrival(g) {
    g.story.arrival = 0.001;
    g.story.caption.text = "神道那端，传来了脚步声。";
    g.story.caption.alpha = 0;
  }
  function frame(g, dt) {
    const s = g.story;
    if (!s || !dt) return;
    s.time += dt;
    const t = s.time,
      o = s.lantern;
    if (!s.found && g.focus.cat.state.press.value > 0.65) {
      s.found = true;
      s.paper.hidden = s.area !== "lodge";
      s.paper.node.visible = !s.paper.hidden;
      s.paper.returning = { x: 690, y: 596 };
    }
    if (s.found && !s.wrapped && g.drag?.o !== s.paper) {
      s.paper.node.rotation = Math.sin(t * 1.9) * 0.018;
    }
    o.node.rotation *= Math.exp(-dt * 12);
    if (
      !s.lit &&
      s.wrapped &&
      g.drag?.o === o &&
      s.area === "lodge" &&
      Math.hypot(o.x - 150, o.y - 540) < 100
    ) {
      s.lightTime += dt;
      if (s.lightTime > 0.55) {
        s.lit = true;
        g.cue("windBell", 150, 540, 0.4);
      }
    } else s.lightTime = Math.max(0, s.lightTime - dt * 2);
    const intensity = s.lit ? 1 : clamp(s.lightTime / 0.55, 0, 0.7);
    o.glow.alpha +=
      (intensity * (0.7 + Math.sin(t * 5) * 0.035) - o.glow.alpha) *
      (1 - Math.exp(-dt * 7));
    o.flame.clear();
    if (s.lit)
      o.flame
        .ellipse(Math.sin(t * 8) * 0.5, -1, 2.8 + Math.sin(t * 9) * 0.3, 6)
        .fill(0xffd17e)
        .ellipse(0, 1, 1.4, 3.4)
        .fill(0xfff2b2);
    if (s.hung && g.drag?.o !== o) {
      o.velocity += (-o.angle * 22 + Math.sin(t * 1.3) * 0.08) * dt;
      o.velocity *= Math.exp(-dt * 1.4);
      o.angle += o.velocity * dt;
      o.hanger.rotation = o.angle;
    } else {
      o.angle = 0;
      o.hanger.rotation = Math.sin(t * 2) * 0.006;
    }
    const wind = s.wind;
    wind.clear();
    if (s.area === "court")
      for (let i = 0; i < 9; i++) {
        const phase = t * (7 + (i % 3)) + i * 143,
          x = (phase % 1400) - 100,
          y = 510 + ((i * 43) % 230) + Math.sin(phase * 0.015) * 12;
        wind
          .ellipse(x, y, 3.4, 1.15)
          .fill({ color: i % 2 ? 0xba833c : 0xd3a458, alpha: 0.65 });
      }
    if (safeReady(g)) beginArrival(g);
    if (s.arrival && !s.complete && (!s.hung || g.focus.cup < 0.12)) {
      s.arrival = 0;
      s.notes = 0;
      s.caption.alpha = 0;
    }
    if (s.arrival && !s.complete) {
      s.arrival += dt;
      s.caption.alpha =
        Math.min(1, s.arrival / 1.2) * Math.min(1, (7 - s.arrival) / 1.8);
      if (Math.floor(s.arrival * 2.4) > s.notes && s.arrival < 4.2) {
        s.notes = Math.floor(s.arrival * 2.4);
        g.cue("wood", 600, 500, 0.14 + s.arrival * 0.02);
      }
      if (s.arrival > 5) {
        s.complete = true;
        g.focus.cup = Math.max(0.08, g.focus.cup - 0.2);
        s.letter.node.children[0].texture = textures.envelope;
        position(g.focus.chairObject, 832, 620);
        s.caption.text = "灯下，有人归来。";
        s.caption.alpha = 1;
        s.endingAt = t;
        g.cue("windBell", 480, 580, 0.25);
      }
    }
    if (s.complete) s.caption.alpha = clamp(1 - (t - s.endingAt - 3) / 3, 0, 1);
  }
  function journal(g) {
    const s = g.story;
    if (g.drag) g.drag.forceDrop = true;
    g.release();
    g.focus.seated = false;
    s.read = true;
    const pages = document.getElementById("pages");
    pages.innerHTML = s.complete
      ? '<small>陵间游 · 留灯候归</small><h2>灯下的回信</h2><p>茶很好。山风紧，多谢你替我留住这一点光。</p><p>路上的石兽守着山陵，而你，替一个晚归的人守着这间小屋。</p><p class="letter-sign">—— 守舍人</p><p class="story-end">这一夜的故事已结束。窗外的灯还亮着，驿舍里的器物仍可以继续摆弄。</p>'
      : '<small>陵间游 · 留灯候归</small><h2>致暂歇的客人</h2><p>天色将晚，我还在神道那头，今夜沿石像生的来路回舍。</p><p>猫儿又压着灯纸睡了。烦请把那盏空灯糊好，在炉边引火，提到门前挂起。再留一盏温茶，山口的风就没那么冷了。</p><p>不必急着走。点心在桌上，椅子也空着。</p><p class="letter-sign">—— 守舍人</p>';
    pages.innerHTML +=
      '<details class="story-source"><summary>这封信背后的文化</summary><p>神道是明十三陵的前导部分。沿路的石像生包括狮、獬豸、骆驼、象、麒麟、马等石兽与石人。灯纸上的狮子取自这一“守望”的意象。</p><p>驿舍、守舍人和留灯候归的情节属于本项目虚构；画面不是十三陵实景复原，也没有把温茶点灯描述为明代礼制。</p><a href="https://s.visitbeijing.com.cn/attraction/118373" target="_blank" rel="noopener">文化来源：北京旅游网 · 神路</a></details><button class="small-button" id="lodgeSound">' +
      (g.profile.sound ? "关闭声音" : "开启声音") +
      "</button>";
    document.getElementById("lodgeSound").onclick = () => {
      g.profile.sound = !g.profile.sound;
      g.sound.enable(g.profile.sound);
      document.getElementById("lodgeSound").textContent = g.profile.sound
        ? "关闭声音"
        : "开启声音";
    };
    g.openJournal();
    if (s.complete) s.seenEnding = true;
  }
  window.MingStory = { load, mount, resize, frame, journal, travel };
})();
