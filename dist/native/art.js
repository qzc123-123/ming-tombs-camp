/* Original articulated vector artwork. Paths are retained on the GPU. */
(() => {
  "use strict";
  const P = {
    ink: "#3e3128",
    wood: "#b98150",
    woodLight: "#e2ac66",
    woodDark: "#835435",
    red: "#c76846",
    redLight: "#e09162",
    gold: "#e6b84b",
    stone: "#d2d0ad",
    stoneDark: "#a3b297",
    cream: "#fff0c2",
    green: "#7eae55",
    darkGreen: "#4c7948",
    water: "#50b8ab",
  };
  const cache = new Map();
  const paint = (fill) =>
    /^#[0-9a-f]{8}$/i.test(fill)
      ? `fill="${fill.slice(0, 7)}" fill-opacity="${parseInt(fill.slice(7), 16) / 255}"`
      : `fill="${fill}"`;
  const path = (d, fill = "none", stroke = P.ink, w = 1.8) =>
    `<path d="${d}" ${paint(fill)} stroke="${stroke}" stroke-width="${w * (stroke === P.ink ? 1.32 : 1)}" stroke-linecap="round" stroke-linejoin="round"/>`;
  const ell = (x, y, rx, ry, fill, stroke = "none", w = 1.8) =>
    `<ellipse cx="${x}" cy="${y}" rx="${rx}" ry="${ry}" ${paint(fill)} stroke="${stroke}" stroke-width="${w * (stroke === P.ink ? 1.32 : 1)}"/>`;
  const box = (x, y, w, h, fill, r = 0, stroke = P.ink, sw = 1.8) =>
    `<rect x="${x}" y="${y}" width="${w}" height="${h}" ${paint(fill)} rx="${r}" stroke="${stroke}" stroke-width="${sw * (stroke === P.ink ? 1.32 : 1)}"/>`;
  const group = (x, y, s, body) =>
    `<g transform="translate(${x} ${y}) scale(${s})">${body}</g>`;
  function piece(name, body) {
    let context = cache.get(name);
    if (!context) {
      const g = new PIXI.Graphics().svg(
        `<svg xmlns="http://www.w3.org/2000/svg">${body}</svg>`,
      );
      context = g.context;
      cache.set(name, context);
    }
    return new PIXI.Graphics(context);
  }
  function add(root, name, body, x = 0, y = 0) {
    const g = piece(name, body);
    g.position.set(x, y);
    root.addChild(g);
    return g;
  }
  function root(kind, w = 100, h = 80) {
    const c = new PIXI.Container();
    c.kind = kind;
    c.rig = {};
    c.footprint = { w, h };
    return c;
  }
  function shade(c, w = 80, h = 17) {
    const g = new PIXI.Graphics()
      .ellipse(7, 4, w * 0.51, h * 0.48)
      .fill({ color: 0x40553b, alpha: 0.13 })
      .ellipse(6, 3, w * 0.38, h * 0.3)
      .fill({ color: 0x40553b, alpha: 0.08 });
    c.addChild(g);
    c.rig.shadow = g;
    return g;
  }
  const grain = (x, y, w, n = 4) =>
    Array.from({ length: n }, (_, i) =>
      path(
        `M${x + 4 + ((i * 7) % 19)} ${y + i * 9}q${w * 0.3} ${i % 2 ? 2 : -2} ${w - 12 - ((i * 5) % 17)} 0`,
        "none",
        "#755b3f",
        0.65,
      ),
    ).join("");
  function tree(species = "pine", variation = 0) {
    const c = root("tree", 150, 22);
    shade(c, 96, 22);
    const trunk = new PIXI.Container();
    c.addChild(trunk);
    c.rig.trunk = trunk;
    const willow = species === "willow",
      plum = species === "plum";
    add(
      trunk,
      "tree-trunk-" + species,
      path(
        "M-12 1Q-5-31-9-58Q-14-79-3-116L8-118Q3-81 9-61Q6-28 17 1Z",
        "#ad8559",
      ) +
        path(
          "M-4-8Q2-40-2-68M3-73Q-3-91 5-109M1-59l-29-22M5-83l23-17",
          "none",
          "#766245",
          1.6,
        ),
    );
    const canopy = new PIXI.Container();
    trunk.addChild(canopy);
    c.rig.canopy = canopy;
    if (willow) {
      add(
        canopy,
        "willow-crown",
        path(
          "M-66-116Q-63-137-41-134Q-32-155-14-145Q6-163 24-145Q51-155 62-132Q80-125 73-107Q54-104 41-113Q18-103 0-116Q-24-105-43-113Z",
          "#96b27b",
          "#5a7754",
          1.7,
        ),
      );
      c.rig.fronds = [];
      for (let i = 0; i < 8; i++) {
        const f = new PIXI.Container();
        f.position.set(-62 + i * 18, -122 + Math.sin(i) * 8);
        const h = 69 + ((i * 13) % 39);
        add(
          f,
          "willow-frond-" + i,
          path(`M0 0Q-12 ${h * 0.45} 2 ${h}`, "none", "#71975e", 2.3) +
            Array.from({ length: 9 }, (_, j) =>
              path(
                `M${-6 + Math.sin(j) * 4} ${9 + j * 7}q-12 3-10 10m10-10q11 1 9 9`,
                "none",
                j % 2 ? "#94ad70" : "#799e64",
                1.6,
              ),
            ).join(""),
        );
        canopy.addChild(f);
        c.rig.fronds.push(f);
      }
    } else if (plum) {
      add(
        canopy,
        "plum-branches",
        path(
          "M-4-63Q-34-100-61-103M-12-85Q-20-120-5-145M-9-103Q22-127 61-119M2-94Q43-94 55-76",
          "none",
          "#84694e",
          5,
        ) +
          path(
            "M-35-97l-13-22m33 0 18-13m32 16 17-14m-8 39 21-4",
            "none",
            "#84694e",
            2,
          ),
      );
      for (let i = 0; i < 35; i++) {
        const x = Math.sin(i * 7.3) * 65,
          y = -112 + Math.cos(i * 4.9) * 34;
        add(
          canopy,
          "plum-flower" + i,
          ell(x, y, 4.1, 3.2, i % 3 ? "#e6b8ac" : "#f0d6bc", "#b18b78", 0.7) +
            ell(x + 2, y - 2, 2, 2, "#f5dcca"),
        );
      }
    } else {
      const blobs = [
        [-39, -108, 0.84],
        [-8, -137, 0.91],
        [37, -117, 0.87],
        [-53, -88, 0.73],
        [4, -96, 1],
        [54, -89, 0.65],
      ];
      blobs.forEach(([x, y, s], i) => {
        const leaf = new PIXI.Container();
        leaf.position.set(x, y);
        leaf.scale.set(s);
        add(
          leaf,
          "pine-clump-" + i,
          path(
            "M-38 2Q-47-11-30-18Q-31-34-11-32Q1-48 15-30Q35-36 39-17Q51-3 33 7Q21 21 7 12Q-13 25-27 13Q-39 14-38 2Z",
            i % 3 ? "#3f874c" : "#5e9d50",
            "#325c38",
            1.7,
          ) +
            path(
              "M-29-7q12-8 21 0m3-17q13-7 24 1m-15 22q13-8 24-2",
              "none",
              "#83b260",
              2,
            ),
        );
        canopy.addChild(leaf);
      });
    }
    add(
      c,
      "tree-foot",
      path(
        "M-17 2q7-10 13-2M9 0q9-10 15-3M-31 6l-2-7m5 6 3-4",
        "none",
        "#779467",
        1.4,
      ),
    );
    return c;
  }
  function rocks() {
    const c = root("rocks", 74, 19);
    shade(c, 78, 17);
    add(
      c,
      "rocks",
      path("M-42-2l10-18 24-8 24 14 4 15Z", "#a2ad9c") +
        path("M-32-20l16 5 10-11m-11 12 7 12", "none", "#c9cfb4", 2) +
        path("M8 2l4-20 19-8 16 20-4 9Z", "#bac2a7") +
        path("M15-18l13 2 3-7", "none", "#e0dcc0", 2),
    );
    return c;
  }
  function grass() {
    const c = root("grass", 65, 12);
    add(
      c,
      "garden-grass",
      path(
        "M-33 2q-9-19-15-17q16-6 23 14q-2-28 7-32q5 13 1 30q9-19 22-17q-5 10-13 19q19-10 31-2Z",
        "#7f9f68",
        "#6d8859",
        1,
      ) +
        path(
          "M-10 3q8-22 18-20q1 12-9 22M14 3q15-18 23-10q-2 9-17 12Z",
          "#96b478",
          "#6d8859",
          1,
        ),
    );
    return c;
  }
  function building(kind = "hall") {
    const c = root("building", kind === "hall" ? 320 : 210, 68);
    shade(c, c.footprint.w + 20, 54);
    const hall = kind === "hall",
      gate = kind === "gate",
      paifang = kind === "paifang";
    if (paifang) {
      add(
        c,
        "paifang-steps",
        path("M-137-1l18-11h238l18 11-13 8h-247Z", "#aaa994") +
          path(
            "M-118-8v-141h14v145m208 0v-145h14V-8M-52-6v-184h15V-5m74 0v-181h15V-5",
            P.stone,
          ) +
          path(
            "M-136-111q27 4 41-15h39v20h-83M-53-155q53 9 104 0v25H-53m104 3h44q14 15 41 11l-4 13H51",
            P.stone,
          ),
      );
      add(
        c,
        "paifang-roof",
        path("M-150-119q25 6 42-22h47q15 24 20 22l-6 11h-99Z", "#60836e") +
          path("M-76-174q42 1 76-24q32 25 76 24l-10 16H-65Z", "#6c8c72") +
          path("M42-119q14 0 20-22h46q18 27 41 22l-7 11H46Z", "#60836e") +
          path("M-49-157h100m-97 6h94M-35-116h70", "none", "#eee2b2", 3),
      );
      for (const x of [-111, -44, 44, 111])
        add(
          c,
          "stone-col-" + x,
          box(x - 9, -27, 18, 28, "#c1bda0", 2) +
            ell(
              x,
              -151 - (Math.abs(x) < 50 ? 44 : 0),
              5,
              7,
              "#c4c3a4",
              P.ink,
              1.4,
            ),
        );
      c.door = { x: 0, y: -10, w: 70, h: 125 };
      return c;
    }
    const w = hall ? 320 : 210,
      backY = hall ? -106 : -78,
      topY = hall ? -189 : -154;
    add(
      c,
      "building-foundation-" + kind,
      path(
        `M${-w * 0.51} 0l18-20h${w - 36}l18 20-14 10H${-w * 0.47}Z`,
        "#a8b39b",
      ) +
        path(
          `M${-w * 0.46}-20l14-11h${w * 0.92 - 28}l14 11v17H${-w * 0.46}Z`,
          "#cec9a8",
        ) +
        path(`M${-w * 0.43}-18H${w * 0.43}`, "none", "#ede0b8", 2),
    );
    add(
      c,
      "building-wall-" + kind,
      box(
        -w * 0.41,
        backY,
        w * 0.82,
        -backY - 19,
        kind === "workshop" ? "#d3ad78" : "#bc7355",
        1,
      ) + box(-w * 0.34, backY + 7, w * 0.68, 15, "#ce9870", 1),
    );
    const doorPanel = new PIXI.Container();
    doorPanel.position.set(0, -25);
    c.addChild(doorPanel);
    c.rig.doors = doorPanel;
    const doorWidth = hall ? 37 : 31;
    const left = add(
      doorPanel,
      "door-left-" + kind,
      box(-doorWidth, -65, doorWidth - 1, 65, "#795745", 2) +
        path(`M${-doorWidth + 5}-59v51m8-51v51m8-51v51`, "none", "#b8885e", 1) +
        ell(-7, -31, 2, 3, "#c9b477", P.ink, 1),
    );
    const right = add(
      doorPanel,
      "door-right-" + kind,
      box(0, -65, doorWidth - 1, 65, "#825943", 2) +
        path("M7-59v51m8-51v51m8-51v51", "none", "#b8885e", 1) +
        ell(6, -31, 2, 3, "#c9b477", P.ink, 1),
    );
    c.rig.doorLeft = left;
    c.rig.doorRight = right;
    if (!gate) {
      [-1, 1].forEach((side) => {
        const x = side * (hall ? 104 : 68) - 17;
        add(
          c,
          "window-" + kind + side,
          box(x, backY + 29, 34, 47, "#545f4d", 2) +
            path(
              `M${x + 7} ${backY + 31}v42m10-42v42m10-42v42M${x + 2} ${backY + 42}h30m-30 14h30m-30 14h30`,
              "none",
              "#d3ae73",
              1.6,
            ),
        );
      });
    }
    for (const x of [-w * 0.38, -w * 0.19, w * 0.19, w * 0.38])
      add(
        c,
        "building-post-" + kind + x,
        box(x - 3, backY - 5, 6, -backY - 15, "#ad624b", 1) +
          ell(x, -22, 6, 3, "#c9c3a1", P.ink, 1.2),
      );
    const eave = kind === "workshop" ? "#73886c" : "#d6ab56";
    add(
      c,
      "building-roof-" + kind,
      path(
        `M${-w * 0.56} ${backY - 7}Q${-w * 0.27} ${backY - 14} ${-w * 0.2} ${topY}H${w * 0.2}Q${w * 0.29} ${backY - 15} ${w * 0.56} ${backY - 7}l-7 11H${-w * 0.53}Z`,
        eave,
      ) +
        path(
          `M${-w * 0.53} ${backY - 7}Q${-w * 0.27} ${backY - 20} ${-w * 0.2} ${topY}H${w * 0.2}Q${w * 0.28} ${backY - 21} ${w * 0.53} ${backY - 7}`,
          "none",
          "#f2cb76",
          2.4,
        ) +
        path(`M${-w * 0.52} ${backY + 3}H${w * 0.52}`, "none", "#8c6a42", 3),
    );
    for (let i = 0; i < 13; i++) {
      const u = (i - 6) / 6;
      add(
        c,
        "roof-line-" + kind + i,
        path(
          `M${u * w * 0.19} ${topY + 4}Q${u * w * 0.22} ${backY - 38} ${u * w * 0.49} ${backY - 9}`,
          "none",
          "#977b48",
          1.25,
        ),
      );
    }
    for (let i = 0; i < 9; i++)
      add(
        c,
        "dougong-" + kind + i,
        path(
          `M${-w * 0.39 + i * w * 0.096} ${backY + 6}v8h8v5h-5v4`,
          "none",
          "#efcb8a",
          2.5,
        ),
      );
    add(
      c,
      "roof-ridge-" + kind,
      path(
        `M${-w * 0.22} ${topY - 1}q${w * 0.22} 4 ${w * 0.44} 0`,
        "none",
        "#785a3a",
        4,
      ) + path(`M${-w * 0.2} ${topY - 3}h${w * 0.4}`, "none", "#e6c579", 2),
    );
    add(
      c,
      "building-steps-" + kind,
      path("M-35-18h70l14 27H-49Z", "#c7c5a7") +
        path("M-37-11h74m-78 8h82m-86 8h90", "none", "#919d87", 1.3),
    );
    c.door = { x: 0, y: -29, w: doorWidth * 2, h: 69 };
    return c;
  }
  function pavilion() {
    const c = root("pavilion", 160, 40);
    shade(c, 166, 40);
    add(
      c,
      "pavilion-floor",
      path("M-78-4l20-17H58L78-4 61 9H-61Z", "#bdbea0") +
        path("M-71-4H71", "none", "#e1d9b4", 2),
    );
    [-57, -27, 27, 57].forEach((x) =>
      add(
        c,
        "pavilion-post" + x,
        box(x - 3, -98, 6, 91, "#b0644b", 1) +
          ell(x, -7, 5, 2.5, "#d3c9a4", P.ink, 1),
      ),
    );
    add(
      c,
      "pavilion-rail",
      path("M-56-34h29m53 0h31m-111 15h28m52 0h29", "none", "#a4664b", 4) +
        path("M-47-33v13m12-13v13m70-13v13m12-13v13", "none", "#bb855b", 2),
    );
    add(
      c,
      "pavilion-roof",
      path(
        "M-95-103Q-49-108-21-151L0-164 21-151Q48-107 95-103l-12 12H-83Z",
        "#d2a64d",
      ) +
        path(
          "M-91-104Q-51-107-23-148M-19-151q20 11 38 0m4 3q28 42 68 44",
          "none",
          "#edc979",
          2.5,
        ) +
        path(
          "M-67-106q29-13 48-45m-19 45q23-18 28-47m10-2v49m10-47q6 28 28 47m-19-45q20 33 48 45",
          "none",
          "#9b753e",
          1.3,
        ) +
        path("M-81-95H81", "none", "#755539", 3),
    );
    add(
      c,
      "pavilion-top",
      path("M-5-160l1-11h8l1 11Z", P.gold) +
        ell(0, -174, 6, 7, "#d5b05c", P.ink, 1.5),
    );
    return c;
  }
  function bellBody(size = 1) {
    const c = root("bell", 45, 30);
    c.scale.set(size);
    add(
      c,
      "bell-body",
      path(
        "M-9 0Q-19 8-20 26l-8 14q12 8 28 4q16 4 28-4l-8-14Q19 8 9 0Z",
        "#b0a45f",
      ) +
        path(
          "M-19 18q19 6 38 0m-40 12q21 6 42 0m-45 9q23 7 46 0",
          "none",
          "#6e744c",
          1.6,
        ) +
        path("M-13 6q-6 8-6 16", "none", "#dfcf8a", 2),
    );
    for (let i = 0; i < 6; i++)
      add(
        c,
        "bell-nipple" + i,
        ell(
          -10 + (i % 2) * 20,
          15 + Math.floor(i / 2) * 8,
          2,
          2.2,
          "#d6c77c",
          "#7d7c4b",
          0.7,
        ),
      );
    const clapper = add(
      c,
      "bell-clapper",
      path("M0 36v18", "none", "#706345", 2.4) +
        ell(0, 54, 3, 4, "#b39757", P.ink, 1),
    );
    clapper.pivot.set(0, 36);
    clapper.position.set(0, 36);
    c.rig.clapper = clapper;
    return c;
  }
  function chimes() {
    const c = root("chimes", 240, 36);
    shade(c, 246, 34);
    add(
      c,
      "chimes-frame",
      path("M-113-1l8-139h9l-5 137m202 1-6-138h9l8 139Z", "#a4784a") +
        path(
          "M-125-143q15-10 32-5q88 17 186 0q20-6 33 5l-6 9h-240Z",
          "#b47b4b",
        ) +
        path(
          "M-118-141q19-7 29-2q91 11 182-2q13-2 25 4",
          "none",
          "#d0a36a",
          2,
        ) +
        box(-120, -5, 29, 10, "#9b7b50", 2) +
        box(91, -5, 29, 10, "#9b7b50", 2),
    );
    c.rig.bells = [];
    for (let i = 0; i < 5; i++) {
      const hinge = new PIXI.Container();
      hinge.position.set(-78 + i * 39, -133);
      add(
        hinge,
        "bell-rope" + i,
        path(`M0 0v${17 + i * 3}`, "none", "#9f6147", 2.3),
      );
      const body = bellBody(1 - i * 0.075);
      body.y = 17 + i * 3;
      hinge.addChild(body);
      c.addChild(hinge);
      c.rig.bells.push({
        hinge,
        body,
        x: hinge.x,
        y: hinge.y,
        angle: 0,
        velocity: 0,
        hit: 0,
      });
    }
    return c;
  }
  function windbell() {
    const c = root("windbell", 82, 20);
    shade(c, 70, 18);
    add(
      c,
      "windbell-post",
      path("M-27 1l1-150 9-2 4 152Z", "#ae8150") +
        box(-35, -2, 33, 10, "#a9ad93", 3) +
        path(
          "M-20-124q30-12 63-2q15 3 19-11l4 12q-4 15-25 12q-31-10-60 3Z",
          "#c19762",
        ) +
        path("M-21-25v-98m5 39 14-13m-13-12 13 0 0-8", "none", "#795f40", 1.4),
    );
    const hanger = new PIXI.Container();
    hanger.position.set(35, -117);
    add(hanger, "wind-chain", path("M0 0v17", "none", "#836b43", 1.8));
    const body = bellBody(0.57);
    body.y = 17;
    hanger.addChild(body);
    const ribbon = new PIXI.Container();
    ribbon.position.set(0, 48);
    add(
      ribbon,
      "wind-ribbon",
      path(
        "M-2 0Q-4 15 7 23Q12 29 8 40L0 34Q-8 24-4 14Z",
        "#bd7657",
        "#875c45",
        1.1,
      ) + path("M-1 6q0 17 7 28", "none", "#e2b183", 1),
    );
    hanger.addChild(ribbon);
    c.addChild(hanger);
    c.rig.hanger = hanger;
    c.rig.ribbon = ribbon;
    c.rig.body = body;
    return c;
  }
  function fan() {
    const c = root("fan", 104, 26);
    shade(c, 99, 25);
    add(
      c,
      "fan-stand",
      path("M-10-2l4-42h12l4 42Z", "#aa7b4e") +
        ell(0, -1, 32, 8, "#b88b58", P.ink, 1.7) +
        ell(0, -3, 23, 4, "#d5ac73", "#8a6b46", 1.1),
    );
    add(
      c,
      "fan-frame-back",
      ell(0, -78, 49, 49, "#bfa376", P.ink, 2.2) +
        ell(0, -78, 43, 43, "#a7bc8a", "#815f42", 2),
    );
    const rotor = new PIXI.Container();
    rotor.position.set(0, -78);
    for (let i = 0; i < 4; i++) {
      const blade = add(
        rotor,
        "fan-blade",
        path(
          "M-3 2Q-23-5-18-27Q-15-40 2-37Q20-31 6-6Z",
          "#d8bf82",
          "#8b7548",
          1.3,
        ) + path("M-2-4q-11-15-6-28", "none", "#f1dca4", 1.1),
      );
      blade.rotation = (i * Math.PI) / 2;
    }
    c.addChild(rotor);
    c.rig.rotor = rotor;
    add(
      c,
      "fan-grille",
      ell(0, -78, 37, 37, "none", "#866d48", 1) +
        ell(0, -78, 24, 24, "none", "#866d48", 0.9) +
        path(
          "M-43-78h86M0-121v86M-31-109l62 62m-62 0 62-62",
          "none",
          "#786747",
          1.15,
        ) +
        ell(0, -78, 7, 7, "#c09d5b", P.ink, 1.4),
    );
    return c;
  }
  function cat() {
    const c = root("cat", 88, 24);
    shade(c, 94, 25);
    const tail = new PIXI.Container();
    tail.position.set(30, -18);
    add(
      tail,
      "cat-tail",
      path("M0 0Q31 11 32-18Q31-35 18-27Q11-20 24-14", "none", "#805e41", 13) +
        path("M0 0Q31 11 32-18Q31-35 18-27Q11-20 24-14", "none", "#c29a62", 9) +
        path("M15 0l3 5m9-11 5 3", "none", "#916e45", 3),
    );
    c.addChild(tail);
    c.rig.tail = tail;
    const body = new PIXI.Container();
    add(
      body,
      "cat-body",
      path("M-24-14Q-30-40-6-43Q20-48 36-31Q51-12 36-3Q20 5-3-3Z", "#c7a16b") +
        path("M-5-37l3 9m9-10 4 10m8-6 3 9", "none", "#977645", 3) +
        ell(24, -2, 16, 6, "#e0c18c", P.ink, 1.2),
    );
    c.addChild(body);
    c.rig.body = body;
    const head = new PIXI.Container();
    head.position.set(-22, -28);
    add(
      head,
      "cat-head",
      path(
        "M-19-3l-3-23 14 9Q1-23 8-15l13-8-3 25Q10 17-4 12Q-18 11-19-3Z",
        "#cba66f",
      ) +
        path("M-17-17l8 6m19-3 6-4", "none", "#e6c398", 2.6) +
        path("M-7-15l1 6m7-7 0 6", "none", "#94724b", 2.2) +
        ell(-5, 8, 9, 5, "#e9cda0") +
        ell(6, 7, 9, 5, "#e9cda0") +
        path("M-3 3l6 0-3 3Z", "#896449", "none") +
        path("M0 6v3m-5-1q5 6 10 0", "none", "#755c40", 1) +
        path(
          "M-12 5l-15-2m15 6-15 3m40-8 14-3m-13 7 15 1",
          "none",
          "#6d6045",
          0.9,
        ),
    );
    const eyes = new PIXI.Container();
    add(
      eyes,
      "cat-eyes",
      path("M-14-2q4 5 8 0m13-1q4 5 8 0", "none", "#574b36", 1.8),
    );
    head.addChild(eyes);
    c.addChild(head);
    c.rig.head = head;
    c.rig.eyes = eyes;
    const paws = new PIXI.Container();
    paws.position.set(-18, -3);
    add(
      paws,
      "cat-front-paws",
      ell(-6, 0, 10, 4, "#e7c891", P.ink, 1.2) +
        ell(8, 1, 10, 4, "#e7c891", P.ink, 1.2) +
        path("M-8-1v3m4-3v3m10-2v3m4-3v3", "none", "#aa8653", 0.8),
    );
    c.addChild(paws);
    c.rig.paws = paws;
    const ear = add(
      head,
      "cat-ear-flick",
      path("M-18-5l-3-20 14 10Z", "#d1a76b") +
        path("M-17-18l7 6", "none", "#efb8a0", 2),
    );
    ear.pivot.set(-12, -9);
    ear.position.set(-12, -9);
    c.rig.ear = ear;
    return c;
  }
  function ball() {
    const c = root("ball", 32, 12);
    c.rig.shadow = shade(c, 35, 10);
    const body = new PIXI.Container();
    add(
      body,
      "leather-ball",
      ell(0, -15, 17, 17, "#c69a5e", P.ink, 1.8) +
        path(
          "M-15-20Q-4-22 3-31M-3-18L3-10l-5 11m5-11 12-2M-3-18l-5 8-8-2",
          "none",
          "#89643e",
          1.6,
        ) +
        path("M-3-18l6-3 6 6-6 5Z", "#a47847", "#78583a", 1.1) +
        path("M-10-23q2-5 7-5", "none", "#e7bf7b", 2),
    );
    body.pivot.set(0, -15);
    body.position.set(0, -15);
    c.addChild(body);
    c.rig.body = body;
    return c;
  }
  function seesaw() {
    const c = root("seesaw", 205, 28);
    shade(c, 213, 27);
    add(
      c,
      "seesaw-base",
      path("M-24 0L-7-47H7L27 0Z", "#a87b4c") +
        path("M-15-3L-4-35H4L17-3Z", "#d2a66c") +
        path("M-25 0H27", "none", "#785c3e", 3) +
        ell(0, -42, 7, 7, "#d4b66c", P.ink, 1.4),
    );
    const plank = new PIXI.Container();
    plank.position.set(0, -43);
    add(
      plank,
      "seesaw-plank",
      path("M-102-6H102l-3 12h-198Z", "#b98050") +
        path("M-101-7H102v6H-102Z", "#d2a16a") +
        path("M-92-5q41-2 73 0m31 0q29-2 67 0", "none", "#ead09b", 1),
    );
    for (const side of [-1, 1])
      add(
        plank,
        "seesaw-seat" + side,
        box(side * 77 - 15, -10, 30, 6, "#b06348", 3) +
          path(`M${side * 77}-9v-16q0-7 ${side * 10} -5`, "none", "#8d6241", 3),
      );
    c.addChild(plank);
    c.rig.plank = plank;
    return c;
  }
  function wheel() {
    const c = root("wheel", 145, 39);
    shade(c, 154, 37);
    add(
      c,
      "wheel-base",
      path("M-10 0v-30h20V0Z", "#9e764d") +
        ell(0, 0, 25, 7, "#b18c59", P.ink, 1.5),
    );
    const plane = new PIXI.Container();
    plane.position.set(0, -29);
    plane.scale.y = 0.37;
    const disc = new PIXI.Container();
    add(
      disc,
      "wheel-disc",
      ell(0, 0, 69, 69, "#c4985b", P.ink, 3) +
        ell(0, 0, 60, 60, "#d4ae71", "#967144", 2) +
        ell(0, 0, 14, 14, "#ae814b", "#80623d", 2),
    );
    for (let i = 0; i < 8; i++) {
      const spoke = add(
        disc,
        "wheel-spoke",
        path("M16 0H59", "none", "#9b774a", 3) +
          path("M18-3H57", "none", "#e2c48d", 1.2),
      );
      spoke.rotation = (i * Math.PI) / 4;
    }
    plane.addChild(disc);
    c.addChild(plane);
    c.rig.disc = disc;
    c.rig.plane = plane;
    return c;
  }
  function kettle() {
    const c = root("kettle", 58, 15);
    shade(c, 57, 15);
    const body = new PIXI.Container();
    add(
      body,
      "kettle-body",
      path("M-19-28Q-22-46-7-48Q14-50 18-29", "none", P.ink, 4.3) +
        path("M-16-27q-12 3-21-8q0 14 18 22Z", "#9c9c6a") +
        path("M17-25q19-11 21 3q1 12-20 12", "none", "#747950", 4.8) +
        path("M-21-29q22-7 43 0q6 25-20 29q-26-1-23-23Z", "#9e9b68") +
        ell(0, -29, 21, 5, "#b6ad73", P.ink, 1.4) +
        ell(0, -33, 11, 3.5, "#ada56d", P.ink, 1.1) +
        ell(0, -37, 3.5, 3, "#897b4b", P.ink, 1) +
        path("M-13-22q-6 7-2 13", "none", "#d2c38a", 1.7) +
        path("M-3-16q4-4 7 0m-7 4q4-4 7 0", "none", "#767e51", 1),
    );
    body.pivot.set(0, -37);
    body.position.set(0, -37);
    c.addChild(body);
    c.rig.body = body;
    return c;
  }
  function stove() {
    const c = root("stove", 72, 23);
    shade(c, 80, 22);
    add(
      c,
      "stove-base",
      path("M-31-2l6-45h50l6 45-11 5h-40Z", "#bd9b70") +
        ell(0, -44, 26, 8, "#d4b285", P.ink, 1.5) +
        path("M-20-37v30m40-30v30", "none", "#a2825c", 1.3) +
        path("M-16-4v-13q15-19 31 0V-4Z", "#625747") +
        path("M-30-2q30 8 61 0", "none", "#7d7056", 2),
    );
    const flame = new PIXI.Container();
    flame.position.set(0, -6);
    add(
      flame,
      "stove-flame",
      path(
        "M-11 0Q-15-11-7-19q2 8 6-9q8 5 7 15q7-6 8-7q8 22-14 21Z",
        "#e39b4f",
        "#a57540",
        1,
      ) + path("M-6 0Q-8-9 0-15q1 8 5 7q7 10-5 9Z", "#f4cc6c", "none"),
    );
    c.addChild(flame);
    c.rig.flame = flame;
    return c;
  }
  function can() {
    const c = root("can", 65, 19);
    shade(c, 70, 18);
    const body = new PIXI.Container();
    add(
      body,
      "water-can",
      path("M-18-30q-11-14 3-18q14-5 27 8", "none", "#6d7d57", 4) +
        path("M-18-29l33-1 6 30h-35Z", "#9eac78") +
        ell(1, -30, 17, 5, "#bdc38c", P.ink, 1.4) +
        path("M14-23l22-18 9 4-26 29Z", "#98a872") +
        ell(43, -38, 7, 3.5, "#c0c795", P.ink, 1.3) +
        path("M-8-20v16", "none", "#d2d3a0", 2),
    );
    body.pivot.set(0, -35);
    body.position.set(0, -35);
    c.addChild(body);
    c.rig.body = body;
    return c;
  }
  function flower(color = "#dc9d9b") {
    const c = root("flower", 56, 18);
    shade(c, 57, 17);
    add(
      c,
      "pot",
      path("M-23-23l6 25h34l6-25Z", "#b17f54") +
        ell(0, -24, 26, 7, "#c99969", P.ink, 1.7) +
        ell(0, -24, 20, 4.5, "#756c4c", P.ink, 1) +
        path("M-15-17l4 15m28-15L13-2", "none", "#d7b789", 1.5),
    );
    const shoot = new PIXI.Container();
    shoot.y = -22;
    add(
      shoot,
      "flower-stem",
      path("M0 0Q8-17 1-36Q-5-46 2-56", "none", "#607f4d", 2) +
        path(
          "M4-15Q-16-14-15-30Q-1-31 4-15M2-30Q21-32 19-45Q5-46 2-30Z",
          "#7e9f61",
          "#5e7d4b",
          1.2,
        ),
    );
    const bloom = new PIXI.Container();
    bloom.position.set(2, -55);
    for (let i = 0; i < 5; i++) {
      const p = add(
        bloom,
        "petal-" + color,
        path("M0 1Q-16-6-8-14Q0-19 5-9Q13-1 0 1Z", color, "#956c5c", 1.2),
      );
      p.rotation = (i * Math.PI * 2) / 5;
    }
    add(bloom, "flower-core", ell(0, 0, 4.7, 4.7, "#ebc96e", "#aa8a47", 1));
    shoot.addChild(bloom);
    c.addChild(shoot);
    c.rig.shoot = shoot;
    c.rig.bloom = bloom;
    return c;
  }
  window.MingArt = {
    P,
    path,
    ell,
    box,
    group,
    piece,
    add,
    root,
    shade,
    grain,
    tree,
    rocks,
    grass,
    building,
    pavilion,
    chimes,
    windbell,
    fan,
    cat,
    ball,
    seesaw,
    wheel,
    kettle,
    stove,
    can,
    flower,
  };
})();
