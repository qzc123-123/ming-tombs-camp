(() => {
  "use strict";
  const A = MingArt,
    { P, path, ell, box, group, add, root, shade, piece } = A;
  A.table = () => {
    const c = root("table", 162, 28);
    shade(c, 171, 28);
    add(
      c,
      "table-legs",
      path("M-65-1l5-63 10 2-3 62m105 0-3-64 10 1 7 62Z", P.wood) +
        path("M-54-40h109m-105 5h101", "none", "#8f6d47", 3),
    );
    add(
      c,
      "table-top",
      path("M-88-65l20-30H68l20 30-8 8H-80Z", "#b98752") +
        path("M-88-65l20-29H68l20 29Z", "#d1a56b") +
        path("M-75-67l15-20h120l14 20Z", "none", "#9f7d4d", 1.2) +
        path("M-48-78q30-5 65-1m11 4 24-1m-89 3 21 0", "none", "#b68e5b", 0.9),
    );
    return c;
  };
  A.bench = () => {
    const c = root("bench", 139, 25);
    shade(c, 144, 26);
    add(
      c,
      "bench",
      path("M-58 0l4-34 10 1-3 33m93-1-2-32h10l6 33Z", "#a77949") +
        path("M-72-34l12-17h119l14 17-7 6H-65Z", "#c79c64") +
        path("M-69-35H68m-116-6h92", "none", "#e2bd80", 1.6) +
        path("M-53-49v-34m105 33v-32m-105 0H52", "none", "#9d744b", 5),
    );
    return c;
  };
  A.cake = () => {
    const c = root("cake", 99, 15);
    shade(c, 105, 17);
    add(
      c,
      "cake-plate",
      ell(0, -7, 53, 14, "#c4c9a6", P.ink, 1.8) +
        ell(0, -10, 48, 11, "#ede2b9", "#9a9c79", 1.2) +
        ell(0, -10, 39, 7, "none", "#a7ad85", 1),
    );
    c.rig.pieces = [];
    for (let i = 0; i < 5; i++) {
      const n = new PIXI.Container();
      n.position.set((i - 2) * 17, -11 - (i % 2) * 3);
      add(
        n,
        "cake-slice" + i,
        path("M-8-21l5-4 14 2 1 23-13 3-7-5Z", "#b88c50") +
          path("M-8-21l15 1v20L-7-2Z", "#cd9d5b") +
          path("M-7-22l5-4 13 3-4 4Z", "#e0b878") +
          path("M-5-15l10 0m-10 7h10", "none", "#ead199", 1.2) +
          ell(1, -23, 2, 1.2, "#98563b"),
      );
      c.addChild(n);
      c.rig.pieces.push(n);
    }
    return c;
  };
  A.hourglass = () => {
    const c = root("hourglass", 67, 18);
    shade(c, 71, 18);
    const body = new PIXI.Container();
    body.pivot.set(0, -55);
    body.position.set(0, -55);
    add(
      body,
      "hourglass-frame",
      box(-24, -105, 48, 9, "#a27449", 3) +
        box(-27, -8, 54, 10, "#b18653", 3) +
        path("M-20-96v87m40-87v87", "none", "#9b734a", 5) +
        path("M-21-95h42m-44 87h46", "none", "#dfb97b", 1.5) +
        path(
          "M-15-93Q-20-74-3-55Q-20-35-15-12H15Q21-33 3-55Q20-75 15-93Z",
          "#c6d4b369",
          "#81957a",
          1.3,
        ),
    );
    c.addChild(body);
    c.rig.body = body;
    c.rig.sand = new PIXI.Graphics();
    body.addChild(c.rig.sand);
    return c;
  };
  A.drum = (size = 1) => {
    const c = root("drum", 95, 26);
    shade(c, 98, 25);
    add(
      c,
      "drum-stand",
      path("M-35 0l12-38h10L-21 1m43 0-10-39h10L36 0Z", "#a97b4b") +
        path("M-25-9h51", "none", "#765a3b", 3),
    );
    const shell = new PIXI.Container();
    shell.y = -22;
    add(
      shell,
      "drum-shell",
      path("M-41-44Q-46-15-31-4Q1 13 32-4Q47-17 41-44Z", "#b7684e") +
        path("M-41-35q41 21 82 0m-77 28q38 15 72 0", "none", "#dcab6a", 3),
    );
    const skin = add(
      shell,
      "drum-skin",
      ell(0, -44, 42, 18, "#e4cf95", P.ink, 2) +
        ell(0, -44, 34, 12.5, "none", "#b48f53", 1) +
        ell(-9, -48, 18, 6, "#efddac"),
    );
    for (let i = 0; i < 12; i++) {
      const a = (i / 12) * Math.PI;
      add(
        shell,
        "drum-pin" + i,
        ell(
          Math.cos(a) * 38,
          -39 + Math.sin(a) * 14,
          1.8,
          2,
          "#e4c77b",
          "#835f3e",
          0.6,
        ),
      );
    }
    c.addChild(shell);
    skin.pivot.set(0, -44);
    skin.position.set(0, -44);
    c.rig.skin = skin;
    c.rig.shell = shell;
    c.scale.set(size);
    return c;
  };
  A.cauldron = () => {
    const c = root("cauldron", 156, 38);
    shade(c, 168, 35);
    add(
      c,
      "cauldron-base",
      path("M-74 0l8-34h132l8 34-9 7H-65Z", "#a3a88e") +
        path("M-42-1l8-22h68l8 22Z", "#625c49") +
        path("M-67-32h135", "none", "#ced0aa", 2) +
        path("M-53-28l-5 23m111-23 5 23", "none", "#7e8a74", 1.4),
    );
    const fire = new PIXI.Container();
    fire.position.set(0, 1);
    add(
      fire,
      "cauldron-fire",
      path(
        "M-19 0Q-24-15-13-20q1 10 10-17q13 12 10 21q10-8 13-14q11 29-9 31Z",
        "#e8a555",
        "#996c3c",
        1,
      ) + path("M-8 1Q-14-9-1-15q5 8 10 4q7 14-9 12Z", "#f5d485", "none"),
    );
    c.addChild(fire);
    c.rig.fire = fire;
    add(
      c,
      "cauldron-pot",
      path("M-60-67Q-69-31-45-20Q0-2 46-20Q70-32 60-67Z", "#6e7f68") +
        path(
          "M-59-62q-28-14-27 5q1 15 26 10m119-16q29-12 27 5q-1 16-25 10",
          "none",
          "#56664f",
          6,
        ) +
        path("M-53-54q-4 19 13 26", "none", "#9ba584", 2),
    );
    const soup = add(
      c,
      "cauldron-soup",
      ell(0, -68, 61, 20, "#c4b37b", P.ink, 2),
    );
    c.rig.soup = soup;
    c.rig.bubbles = new PIXI.Graphics();
    c.addChild(c.rig.bubbles);
    const ladle = new PIXI.Container();
    ladle.position.set(11, -68);
    add(
      ladle,
      "cauldron-ladle",
      path("M0 0L31-61", "none", "#785f3e", 5) +
        path("M1-1L30-60", "none", "#c7a56d", 2) +
        ell(-2, 2, 9, 4, "#a28250", P.ink, 1.2),
    );
    c.addChild(ladle);
    c.rig.ladle = ladle;
    return c;
  };
  A.ingredient = (type = "plum") => {
    const c = root("ingredient", 66, 15);
    shade(c, 72, 17);
    add(
      c,
      "ingredient-plate",
      ell(0, -5, 40, 12, "#bdc4a0", P.ink, 1.7) +
        ell(0, -8, 36, 10, "#ece1b8", "#9c9f7b", 1),
    );
    const contents = new PIXI.Container();
    c.addChild(contents);
    c.rig.contents = contents;
    if (type === "wood") {
      add(
        contents,
        "firewood",
        path("M-28 1l37-29 11 6-36 29Z", "#b4824f") +
          path("M-17 8l36-29 11 7L-7 13Z", "#ca9b60") +
          ell(-23, 3, 7, 4, "#dbb780", P.ink, 1) +
          ell(-9, 11, 7, 4, "#ddb780", P.ink, 1),
      );
    } else if (type === "plum") {
      for (let i = 0; i < 5; i++)
        add(
          contents,
          "plum-" + i,
          ell(
            -21 + (i % 3) * 20,
            -10 - Math.floor(i / 3) * 10,
            10,
            7,
            "#815748",
            P.ink,
            1.2,
          ) +
            path(
              `M${-25 + (i % 3) * 20} ${-11 - Math.floor(i / 3) * 10}q5-4 10-2`,
              "none",
              "#ad7a59",
              1,
            ),
        );
    } else {
      for (let i = 0; i < 5; i++)
        add(
          contents,
          "peel-" + i,
          path(`M${-27 + i * 12}-8q4-20 15-13q4 5-4 11`, "none", "#ca8f45", 5) +
            path(`M${-26 + i * 12}-9q4-14 12-11`, "none", "#e2bd70", 1.4),
        );
    }
    return c;
  };
  A.cup = () => {
    const c = root("cup", 48, 12);
    shade(c, 57, 16);
    add(
      c,
      "cup-saucer",
      ell(0, -1, 30, 9, "#b98d56", P.ink, 1.4) +
        ell(0, -3, 23, 6, "#cba56c", "#9b7a48", 1),
    );
    add(
      c,
      "tea-cup",
      path("M-20-28Q-17-3 0-6Q17-4 20-28Z", "#c2caaa") +
        ell(0, -28, 20, 6.3, "#e6e0b9", P.ink, 1.4) +
        ell(0, -28, 15.8, 4.5, "#b18b55") +
        path("M-11-21q2 7 5 8", "none", "#edf0d3", 1.6),
    );
    return c;
  };
  A.lantern = () => {
    const c = root("lantern", 63, 20);
    shade(c, 58, 18);
    const hanger = new PIXI.Container();
    hanger.pivot.set(0, -118);
    hanger.position.set(0, -118);
    add(hanger, "lantern-string", path("M0-118v22", "none", "#7e6943", 2.3));
    const body = new PIXI.Container();
    body.position.set(0, -73);
    add(
      body,
      "lantern-body",
      path(
        "M-17-21Q-32-5-25 13Q-20 29 0 27Q21 29 26 12Q33-7 17-21Z",
        "#cb7d50",
      ) +
        path(
          "M-10-21q-13 24 0 48m10-48v48m10-48q13 24 0 48",
          "none",
          "#a25e41",
          1.5,
        ) +
        box(-18, -26, 36, 7, "#b69655", 2) +
        box(-16, 26, 32, 6, "#b69655", 2) +
        path("M-12-17q-8 10-6 19", "none", "#e7ab69", 2),
    );
    hanger.addChild(body);
    add(
      hanger,
      "lantern-tassel",
      path("M0-39v14m-5 0h10l-1 14-4-3-4 3Z", "#b3694b"),
    );
    c.addChild(hanger);
    c.rig.hanger = hanger;
    c.rig.body = body;
    return c;
  };
  A.book = (color = "#89a58b") => {
    const c = root("book", 84, 18);
    shade(c, 90, 20);
    const cover = add(
      c,
      "book-cover-" + color,
      path("M-44-10l12-28 68 8 9 21-11 12Z", color) +
        path("M-33-34l65 7 7 18-70-6Z", "#eee1b8") +
        path(
          "M-29-31q16-5 32 3q17-3 29 4L37-9Q22-13 3-12Q-15-20-35-15Z",
          "#f5ebc9",
        ) +
        path("M3-28l-1 16", "none", "#b7a57b", 1.1) +
        path(
          "M-24-26q11-2 21 2m-23 3q11-2 21 2m15-3q9-1 18 2m-19 3q9-1 18 2",
          "none",
          "#c5b58d",
          0.7,
        ),
    );
    c.rig.cover = cover;
    return c;
  };
  A.scope = () => {
    const c = root("scope", 95, 26);
    shade(c, 106, 27);
    add(
      c,
      "scope-tripod",
      path("M-1-60L-32 2M0-60L27 2M-1-60l-3 58", "none", "#957044", 5) +
        ell(0, -61, 10, 5, "#b5995e", P.ink, 1.4),
    );
    const tube = new PIXI.Container();
    tube.position.set(0, -62);
    add(
      tube,
      "scope-tube",
      path("M-37-7L24-30 31-16-30 7Z", "#b59e63") +
        path("M-29-9l6 13m33-28 6 13", "none", "#7c744d", 2.7) +
        ell(29, -23, 7, 9, "#89b5a4", P.ink, 1.7) +
        path("M-31-7l-9 2 3 11 8-2Z", "#816f4b") +
        path("M-25-8L14-23", "none", "#ded19a", 1.6),
    );
    c.addChild(tube);
    c.rig.tube = tube;
    return c;
  };
  A.skiff = () => {
    const c = root("skiff", 116, 31);
    shade(c, 112, 31);
    const hull = new PIXI.Container();
    add(
      hull,
      "skiff-hull",
      path("M-66-21Q-11-3 65-35Q52 5 5 15Q-36 16-66-21Z", "#ae7a48") +
        path("M-66-21Q-10-19 65-35Q28-4-18 3Q-44-2-66-21Z", "#d4a368") +
        path("M-49-18q48 6 96-12q-25 20-65 27Q-39-7-49-18Z", "#89704c") +
        path("M-24-17l6 12m15-14 6 12m15-17 7 12", "none", "#dfba80", 4),
    );
    const oar = new PIXI.Container();
    oar.position.set(4, -12);
    add(
      oar,
      "skiff-oar",
      path("M-42-28L42 27", "none", "#856541", 4) +
        path("M28 17l11-3 18 17-7 5Z", "#c39b61"),
    );
    hull.addChild(oar);
    c.addChild(hull);
    c.rig.hull = hull;
    c.rig.oar = oar;
    return c;
  };
  A.rod = () => {
    const c = root("rod", 90, 24);
    shade(c, 93, 22);
    add(
      c,
      "rod-rest",
      path("M-19 0l6-30 7-2 5 32Z", "#a98551") +
        path("M-10-31l-2-10m2 10 8-8", "none", "#8e754d", 3),
    );
    const rod = new PIXI.Container();
    rod.position.set(-8, -31);
    add(
      rod,
      "fishing-rod",
      path("M0 0Q7-52 64-91", "none", "#6c6342", 4.5) +
        path("M0-2Q11-53 64-91", "none", "#d7b376", 2.3),
    );
    c.addChild(rod);
    c.rig.rod = rod;
    return c;
  };
  A.timber = () => {
    const c = root("timber", 96, 22);
    shade(c, 103, 25);
    for (let i = 0; i < 3; i++)
      add(
        c,
        "timber-log" + i,
        path(
          `M${-41 + i * 16} ${-5 - (i % 2) * 12}l57-35 12 8-58 35Z`,
          "#bf8c52",
        ) +
          ell(-35 + i * 16, -2 - (i % 2) * 12, 10, 6, "#dbb379", P.ink, 1.4) +
          ell(-35 + i * 16, -2 - (i % 2) * 12, 6, 3.5, "none", "#a07847", 1) +
          path(
            `M${-20 + i * 16} ${-14 - (i % 2) * 12}l33-20`,
            "none",
            "#e5c58b",
            1.3,
          ),
      );
    return c;
  };
  A.hotstones = () => {
    const c = root("hotstones", 134, 34);
    shade(c, 152, 30);
    add(
      c,
      "stone-heater-legs",
      path("M-48-5l-5 21h12l7-19m68 0 7 19h12l-5-21", "#624b3c"),
    );
    add(
      c,
      "stone-heater-bowl",
      path("M-66-36Q-61 7 0 10Q60 6 66-36Z", "#655e4b") +
        ell(0, -36, 66, 24, "#373c33", P.ink, 2.2) +
        path("M-49-26Q-39-1-18 1M-7 4Q25 7 48-10", "none", "#90826a", 2),
    );
    const glow = new PIXI.Container();
    add(
      glow,
      "stone-heater-embers",
      path(
        "M-48-34l17-14 15 4 16-9 19 12 20-3 15 15-17 11-16-4-15 5-15-10-18 5Z",
        "#df7744",
        "#a3462f",
        1.4,
      ) + path("M-31-32l15-3 4 9m18-13 12 11 12-5", "none", "#ffc672", 3),
    );
    c.addChild(glow);
    c.rig.glow = glow;
    for (const [i, x, y] of [
      [0, -37, -42],
      [1, 1, -49],
      [2, 34, -40],
      [3, -17, -29],
      [4, 19, -27],
    ]) {
      add(
        c,
        "heater-stone-" + i,
        path(
          `M${x - 20} ${y + 2}q-3-16 11-22q15-5 25 10q6 14-9 19Z`,
          i % 2 ? "#697263" : "#838879",
          P.ink,
          1.6,
        ) + path(`M${x - 12} ${y - 10}q9-8 18 0`, "none", "#a4a991", 2),
      );
    }
    add(
      c,
      "stone-heater-rim",
      path("M-66-36Q-61-11 0-10Q62-10 66-36", "none", "#a99a78", 3.1),
    );
    return c;
  };
  A.stonebase = () => {
    const c = root("stonebase", 100, 25);
    shade(c, 106, 28);
    add(
      c,
      "column-base",
      path("M-47-6l12-19h70L47-6 33 5H-33Z", "#aeb59c") +
        path("M-35-24l8-32h54l8 32-12 7H-23Z", "#c7c8a8") +
        ell(0, -56, 28, 10, "#d2d0ac", P.ink, 1.8) +
        ell(0, -55, 10, 3.6, "#7d8a75", P.ink, 1) +
        path("M-25-38q25 7 49 0", "none", "#99a58a", 2) +
        path("M-41-6h82", "none", "#dbe0b9", 1.5),
    );
    return c;
  };
  A.column = () => {
    const c = root("column", 40, 14);
    shade(c, 43, 15);
    add(
      c,
      "nanmu-column",
      path("M-14 0l2-150 24-1 2 151-14 5Z", "#b4804c") +
        ell(0, -150, 12, 4, "#dfb97b", P.ink, 1.5) +
        path(
          "M-5-140q-6 35-1 62q5 42-2 70m11-132q-4 32 1 56q4 26-1 49",
          "none",
          "#805e3c",
          1.1,
        ) +
        path("M-9-142v49", "none", "#d3a76b", 1.4),
    );
    return c;
  };
  A.mallet = () => {
    const c = root("mallet", 75, 17);
    shade(c, 80, 16);
    add(
      c,
      "mallet",
      path("M-25-6l43-26 4 5-44 27Z", "#bf945a") +
        path("M-3-35l16-12 24 14-15 14Z", "#b68751") +
        path("M-3-35l25 16v9L-3-26Z", "#cfa369") +
        path("M22-19l15-14v10L22-10Z", "#936c42") +
        path("M1-32l20 12", "none", "#e3be82", 1.5),
    );
    return c;
  };
  A.sail = () => {
    const c = root("sail", 115, 30);
    shade(c, 101, 26);
    add(
      c,
      "mast",
      path("M-3 1l3-161 6 1-2 159Z", "#a67e4d") +
        path("M-12 2h25", "none", "#846641", 6),
    );
    const cloth = new PIXI.Container();
    cloth.position.set(2, -151);
    add(
      cloth,
      "sail-cloth",
      path("M0 0Q-7 54-43 115Q-14 128 4 126L48 111Q15 58 0 0Z", "#ead9a8") +
        path(
          "M-3 20Q-15 63-32 108Q-10 117 3 117l31-10Q16 78 5 36",
          "none",
          "#baab78",
          1.2,
        ) +
        path("M0 2l2 119M-24 76l51-2", "none", "#c1b184", 1.2),
    );
    c.addChild(cloth);
    c.rig.cloth = cloth;
    return c;
  };
  A.dial = () => {
    const c = root("dial", 101, 25);
    shade(c, 110, 27);
    add(
      c,
      "listening-box",
      path("M-48-70l12-12h71l15 12v65l-12 9h-72l-14-8Z", "#b58b55") +
        box(-40, -66, 80, 57, "#d5bc81", 7) +
        path("M-42-65q40-6 83 0", "none", "#ecd59c", 1.5),
    );
    add(
      c,
      "dial-marks",
      path("M-30-37a30 30 0 0 1 60 0", "none", "#8b794c", 2) +
        path(
          "M-26-37l5-3m-10-9 5 1m8-13 2 6m16-8v6m16-3-2 6m12 2-5 2",
          "none",
          "#8b794c",
          1.5,
        ),
    );
    const pointer = new PIXI.Container();
    pointer.position.set(0, -35);
    add(
      pointer,
      "dial-hand",
      path("M0 0l-23-13", "none", "#a46140", 3) +
        ell(0, 0, 8, 8, "#b0955b", P.ink, 1.3),
    );
    c.addChild(pointer);
    c.rig.pointer = pointer;
    return c;
  };
  A.squirrel = () => {
    const c = root("squirrel", 66, 18);
    shade(c, 72, 20);
    const tail = new PIXI.Container();
    tail.position.set(13, -18);
    add(
      tail,
      "squirrel-tail",
      path(
        "M0 6Q35 17 35-19Q32-54 7-48Q-12-45 2-27Q18-15 14-29Q19-36 24-22Q26-5 3-7Z",
        "#ba8d57",
      ) + path("M10-44q20-6 20 25", "none", "#d6ae72", 2),
    );
    c.addChild(tail);
    c.rig.tail = tail;
    const body = new PIXI.Container();
    add(
      body,
      "squirrel-body",
      ell(0, -15, 23, 14, "#bf945d", P.ink, 1.7) +
        path("M-24-25l-1-21 9 12Q-3-42 3-26Q2-10-12-9Z", "#c8a16b") +
        ell(-18, -27, 2, 2, "#514c36") +
        ell(-24, -22, 2.3, 1.8, "#75553d") +
        ell(-4, -2, 15, 5, "#d8b47f", P.ink, 1.1) +
        path("M-12-10l6 5", "none", "#8f6c45", 1.3),
    );
    c.addChild(body);
    c.rig.body = body;
    return c;
  };
  A.chair = () => {
    const c = root("chair", 84, 26);
    shade(c, 94, 28);
    add(
      c,
      "chair-back",
      path(
        "M-31-6v-93h7v50h47v-50h7V-6m-54-86q25-17 47 0",
        "none",
        "#9b7046",
        5,
      ) + path("M-23-69h46m-23-16v36", "none", "#c5995f", 3),
    );
    add(
      c,
      "chair-seat",
      path("M-36-39l11-14h50l12 14-9 5h-56Z", "#c9a167") +
        path("M-33-34l-3 34m68-34 3 34", "none", "#92704a", 5),
    );
    return c;
  };
  A.hatch = () => {
    const c = root("hatch", 159, 20);
    shade(c, 159, 18);
    add(
      c,
      "window-scene",
      box(-69, -138, 138, 119, "#99c2ad", 2) +
        path(
          "M-68-55l29-27 19 7 27-31 38 23 23 25v38H-68Z",
          "#759b7d",
          "none",
        ) +
        path("M-69-39q42-19 72-9q42-18 66-9v38H-69Z", "#a5b98a", "none"),
    );
    const left = add(
      c,
      "hatch-left",
      box(-68, -137, 68, 117, "#b18a58", 2) +
        path(
          "M-60-130v104m11-104v104m11-104v104m11-104v104m11-104v104",
          "none",
          "#997544",
          1.4,
        ),
    );
    const right = add(
      c,
      "hatch-right",
      box(0, -137, 68, 117, "#ba925d", 2) +
        path(
          "M8-130v104m11-104v104m11-104v104m11-104v104m11-104v104",
          "none",
          "#997544",
          1.4,
        ),
    );
    add(
      c,
      "hatch-frame",
      path("M-76-13v-134H76v134M-80-15H80", "none", "#855e3d", 7) +
        path("M78-142l13 5V-19", "none", "#866d47", 2) +
        ell(91, -12, 6, 8, "#c7ac6c", P.ink, 1.5),
    );
    c.rig.left = left;
    c.rig.right = right;
    return c;
  };
  A.animal = (config = {}) => {
    if (typeof config === "string") config = { species: config };
    const species = config.species || "lion";
    const c = root("animal", 90, 28);
    shade(c, 91, 26);
    add(
      c,
      "animal-plinth",
      path("M-43-3l9-14h67L44-3 34 6H-32Z", "#a8b297") +
        path("M-39-3h79", "none", "#d4d2ad", 1.5),
    );
    const n = new PIXI.Container();
    n.scale.x = config.flip ? -1 : 1;
    c.addChild(n);
    c.rig.body = n;
    const stone = "#c4c7a6",
      edge = "#69795e";
    if (species === "horse")
      add(
        n,
        "horse-sculpture",
        path(
          "M-23-21l2-37 9-3 8 27 19-5 4-33-2-21 11-7 14 13-7 13-4-1 1 27-6 29h-7l1-23-30 2-6 22Z",
          stone,
          edge,
          1.8,
        ) +
          path(
            "M24-96l-5-13 9 7m7 9 9 8m-23 9-5 10m-5 6 7-5",
            "none",
            edge,
            1.5,
          ) +
          path("M-17-60q-21-3-18 24", "none", edge, 4) +
          path(
            "M-14-58q-7-18 9-27q12-7 23 6l3 35q-22 14-35-2Z",
            stone,
            edge,
            1.8,
          ) +
          ell(35, -86, 1.5, 1.5, edge),
      );
    else if (species === "camel")
      add(
        n,
        "camel-sculpture",
        path(
          "M-36-20q-3-27 9-37q2-26 14-24q13 3 12 22q6-29 20-24q11 6 9 29q11-8 10-30l-8-17 7-9 12 11 2 29q0 24-17 37l-10 14Z",
          stone,
          edge,
          1.8,
        ) +
          path(
            "M-23-23h34m-33-11q17-9 32-1m7-39q10-8 14-5",
            "none",
            "#a0aa8d",
            1.4,
          ) +
          ell(42, -95, 1.5, 1.5, edge),
      );
    else if (species === "elephant")
      add(
        n,
        "elephant-sculpture",
        path(
          "M-35-18l-4-36q-2-32 24-32q32-5 45 14q20-6 20 8q-4 17-1 27q8 9-1 13q-9 2-14-16l-3-15-8-4 1 41H13l-3-28h-24l-3 28Z",
          stone,
          edge,
          1.8,
        ) +
          path(
            "M11-75q-17-15-21 3q-1 25 17 25q12-9 4-28Z",
            "#b4bea0",
            edge,
            1.4,
          ) +
          path("M29-61q7 16 14 7", "none", "#e1d9b8", 3) +
          ell(34, -69, 1.7, 1.7, edge) +
          path("M-35-66q-13 5-10 24", "none", edge, 3),
      );
    else {
      add(
        n,
        "beast-body-" + species,
        path(
          "M-31-19q-9-28 3-43q14-24 40-14q18 5 17 29L23-18H12L7-38-6-33-13-17Z",
          stone,
          edge,
          1.8,
        ) +
          path("M-27-58q-25 9-12-12q9-8 6 5", "none", edge, 4) +
          path("M-20-22l7-24m24 25 4-24", "none", "#a4ae91", 1.4),
      );
      const mane = species === "lion";
      if (mane)
        add(
          n,
          "lion-mane",
          path(
            "M-8-67q-9-4-5-13q-8-10 2-15q-4-12 9-13q6-11 15-2q13-4 16 9q12 4 7 14q8 12-3 16q-5 16-20 9Z",
            "#b2bda0",
            edge,
            1.6,
          ),
        );
      add(
        n,
        "beast-head-" + species,
        path(
          "M-5-90l-3-14 11 6q14-10 24-2l9-5-2 14q14 11 4 20q-12 13-30 3q-16-7-13-22Z",
          stone,
          edge,
          1.6,
        ) +
          path("M5-83l6-2m11-1 6 2M13-75q5 4 10 0", "none", edge, 1.4) +
          ell(17, -79, 3.5, 2.3, "#95a283", edge, 0.8),
      );
      if (species === "qilin" || species === "xiezhi")
        add(
          n,
          "beast-horn-" + species,
          path(
            species === "qilin"
              ? "M3-101l-9-18 9 5m18 12 7-19-11 6"
              : "M12-104l4-25 6 23",
            stone,
            edge,
            1.5,
          ),
        );
      if (species === "qilin")
        for (let i = 0; i < 8; i++)
          add(
            n,
            "qilin-scale" + i,
            path(
              `M${-24 + (i % 4) * 10} ${-55 + Math.floor(i / 4) * 10}q5 9 10 0`,
              "none",
              "#8fa084",
              1,
            ),
          );
    }
    return c;
  };
  A.crown = () => {
    const c = root("crown", 82, 22);
    shade(c, 89, 24);
    add(
      c,
      "ming-gold-crown",
      path("M-32-10q-4-45 9-57q23-20 45 0q14 14 9 57Z", "#cfad56") +
        ell(0, -9, 32, 9, "#bc9848", P.ink, 1.5) +
        path(
          "M-22-59l3 46m8-53 2 54m12-53-1 53m12-48-3 48m-34-42q24 8 46 0m-47 11q24 8 48 0m-49 11q24 8 48 0",
          "none",
          "#ead18b",
          1.1,
        ) +
        path(
          "M-27-40q-36-20-52-11l4 9q17 0 47 17m55-15q35-19 51-10l-4 9q-17 1-46 17",
          P.gold,
          P.ink,
          1.7,
        ),
    );
    return c;
  };
})();
