import * as THREE from 'three';
import { ModelBuilder, rand, wobble } from '../../kit/world/lowpoly/shapes';
import { C, granary as egyptGranary, mudHouse, shaduf, wheatField } from './models';
import {
  baobab,
  copyistHouse,
  dagaHouse,
  djenneMosque,
  dogonGranary,
  dogonHouse,
  eldersCourt,
  fishingCamp,
  goldMine,
  greatEnclosure,
  milletField,
  miomboTree,
  PART2_COLORS,
  riceField,
  rockPool,
  sahelHouse,
  sahelTree,
  toguNa,
  zimGranary,
} from './buildings2';
import {
  acaciaTree,
  beadworkHut,
  beehiveHouse,
  branchPile,
  dryCamp,
  enkajiHouse,
  grainPit,
  grassTuft,
  greatEnkang,
  maasaiBeadwork,
  poetsCircle,
  royalHomestead,
  thornKraal,
  waterHole,
  waterPots,
  zuluKraal,
  zuluTree,
} from './buildings3';
import type { BuildingId, ChapterDef } from './types';

/**
 * Low-poly models of every building, built in code (part 2's are in buildings2.ts,
 * part 3's in buildings3.ts).
 * `buildingModel` picks the right one for a chapter (a Kush house is a round
 * house; an Aksum house is stone with wooden beam ends). One grid cell is 2
 * units across.
 */

const K = {
  thatch: 0xc9a25a,
  thatchDark: 0xa8823f,
  ochre: 0xc77d43,
  mudRed: 0xb8714a,
  sorghum: 0x9a4a2c,
  sorghumLeaf: 0x7da040,
  slag: 0x3b3430,
  ember: 0xff7a2a,
  cattleWhite: 0xece6da,
  cattleBrown: 0x8a5a3a,
  granite: 0x9a9a98,
  graniteDark: 0x7d7c7a,
  basalt: 0x6c6560,
  teff: 0xb9b766,
  teffGreen: 0x8fb04c,
  juniper: 0x3f6b3a,
  coin: 0xe8c04a,
  cloth: 0xd9473a,
  clothBlue: 0x3a6fb0,
  white: 0xf3efe6,
};

const brickStack = (b: ModelBuilder, x: number, z: number, rows = 3) => {
  for (let i = 0; i < rows; i++)
    b.box(i % 2 ? C.mudBrick : C.mudDark, 0.5, 0.12, 0.3, {
      x,
      y: i * 0.12,
      z,
      ry: i % 2 ? 0.1 : -0.1,
    });
};

function egyptBrickyard(): THREE.Group {
  const b = new ModelBuilder();
  b.box(0x4a3a2c, 1.7, 0.04, 1.7); // trodden mud
  b.box(0x5e4a36, 0.7, 0.06, 0.6, { x: -0.4, z: -0.4 }); // the mud pit
  for (let i = 0; i < 3; i++) for (let j = 0; j < 2; j++) brickStack(b, 0.1 + i * 0.5, 0.2 + j * 0.45, 2 + ((i + j) % 2));
  b.box(C.wheatGold, 0.4, 0.2, 0.3, { x: -0.55, z: 0.55 }); // straw
  return b.build();
}

function quarry(stone: number, dark: number): THREE.Group {
  const b = new ModelBuilder();
  b.add(dark, wobble(new THREE.BoxGeometry(1.8, 0.7, 0.7, 2, 1, 1), 0.08, 3), {
    y: 0.35,
    z: -0.55,
  });
  for (let i = 0; i < 4; i++)
    b.box(stone, 0.42, 0.32, 0.42, {
      x: -0.6 + i * 0.42,
      z: 0.25 + (i % 2) * 0.35,
      ry: i * 0.3,
    });
  b.box(C.wood, 0.05, 0.05, 0.9, { x: 0.6, y: 0.05, z: 0.6, ry: 0.6 });
  return b.build();
}

function egyptPapyrus(): THREE.Group {
  const b = new ModelBuilder();
  b.add(C.reed, new THREE.ConeGeometry(0.6, 0.9, 7), { y: 0.45 });
  b.box(C.doorway, 0.25, 0.35, 0.05, { y: 0, z: 0.42 });
  for (let i = 0; i < 3; i++)
    b.cyl(C.papyrus, 0.08, 0.08, 0.7, 5, {
      x: 0.65,
      y: 0.04 + i * 0.12,
      z: -0.3 + i * 0.05,
      rz: Math.PI / 2,
    });
  b.box(0xf1e6c4, 0.45, 0.02, 0.45, { x: -0.6, y: 0.05, z: 0.4 }); // sheets drying
  b.box(0xf1e6c4, 0.45, 0.02, 0.45, { x: -0.6, y: 0.05, z: -0.15 });
  return b.build();
}

function school(wall: number, roof: number, accent: number): THREE.Group {
  const b = new ModelBuilder();
  b.add(wall, wobble(new THREE.BoxGeometry(1.7, 1, 1.2, 2, 1, 2), 0.03, 9), {
    y: 0.5,
  });
  b.box(roof, 1.8, 0.1, 1.3, { y: 1 });
  for (const x of [-0.7, 0, 0.7]) b.cyl(C.wood, 0.05, 0.05, 0.75, 5, { x, z: 0.95 });
  b.box(accent, 1.8, 0.05, 0.6, { y: 0.75, z: 0.95 });
  b.box(C.doorway, 0.35, 0.6, 0.04, { z: 0.61 });
  b.box(0xf1e6c4, 0.4, 0.02, 0.3, { x: -0.5, y: 0.02, z: 1 });
  b.box(0xf1e6c4, 0.4, 0.02, 0.3, { x: 0.5, y: 0.02, z: 1 });
  return b.build();
}

function square(floor: number, cloth: number): THREE.Group {
  const b = new ModelBuilder();
  b.cyl(floor, 0.95, 0.95, 0.05, 12);
  for (const [x, z] of [
    [-0.6, -0.6],
    [0.6, -0.6],
    [-0.6, 0.6],
    [0.6, 0.6],
  ] as const)
    b.cyl(C.wood, 0.04, 0.04, 1.1, 5, { x, z });
  b.box(cloth, 1.35, 0.04, 1.35, { y: 1.1 });
  b.cyl(C.kora, 0.14, 0.11, 0.3, 8, { x: 0.3, z: 0.1 });
  b.cyl(0xe8d6b0, 0.14, 0.14, 0.02, 8, { x: 0.3, y: 0.3, z: 0.1 });
  b.cyl(C.kora, 0.11, 0.09, 0.4, 8, { x: -0.25, z: -0.2 });
  return b.build();
}

function dock(): THREE.Group {
  const b = new ModelBuilder();
  b.box(C.wood, 1.9, 0.1, 0.8, { y: 0.15 });
  for (const x of [-0.8, 0, 0.8]) for (const z of [-0.3, 0.3]) b.cyl(C.woodDark, 0.05, 0.05, 0.7, 5, { x, y: -0.5, z });
  b.box(0xc49a5a, 0.4, 0.3, 0.3, { x: -0.5, y: 0.25 });
  b.cyl(C.jar, 0.12, 0.1, 0.3, 6, { x: 0.2, y: 0.25 });
  b.cyl(C.jar, 0.1, 0.08, 0.25, 6, { x: 0.45, y: 0.25, z: 0.15 });
  return b.build();
}

// ── Kush ──

function roundHouse(seed: number): THREE.Group {
  const r = rand(seed);
  const b = new ModelBuilder();
  b.add(K.mudRed, wobble(new THREE.CylinderGeometry(0.65, 0.7, 0.8, 9), 0.03, seed), { y: 0.4 });
  b.add(r() > 0.5 ? K.thatch : K.thatchDark, new THREE.ConeGeometry(0.95, 1, 9), { y: 1.25 });
  b.cyl(K.thatchDark, 0.06, 0.1, 0.25, 5, { y: 1.75 });
  b.box(C.doorway, 0.3, 0.5, 0.06, { z: 0.66 });
  b.cyl(C.jar, 0.12, 0.09, 0.25, 6, { x: 0.65, z: 0.4 });
  return b.build();
}

function sorghumField(stage: 'none' | 'green' | 'gold', seed: number): THREE.Group {
  const g = new THREE.Group();
  g.add(new ModelBuilder().box(0x6a4a34, 1.8, 0.06, 1.8).build());
  if (stage === 'none') return g;
  const r = rand(seed);
  const b = new ModelBuilder();
  for (let i = 0; i < 26; i++) {
    const x = (r() - 0.5) * 1.5;
    const z = (Math.floor(r() * 5) / 4 - 0.5) * 1.4;
    const h = 0.55 + r() * 0.25;
    b.cyl(K.sorghumLeaf, 0.02, 0.025, h, 4, { x, z });
    if (stage === 'gold') b.ball(K.sorghum, 0.07, 0, { x, y: h + 0.05, z, sy: 1.6 });
    else
      b.add(K.sorghumLeaf, new THREE.ConeGeometry(0.08, 0.3, 3), {
        x: x + 0.08,
        y: h * 0.6,
        z,
        rz: -0.8,
      });
  }
  g.add(b.build());
  return g;
}

export function cow(color: number, seed: number): THREE.Group {
  const r = rand(seed);
  const b = new ModelBuilder();
  b.box(color, 0.55, 0.3, 0.28, { y: 0.28 });
  b.box(color, 0.12, 0.12, 0.2, { x: -0.05, y: 0.58, rx: 0 }); // hump
  b.box(color, 0.2, 0.18, 0.16, { x: 0.36, y: 0.42 });
  b.add(0xe6dccb, new THREE.ConeGeometry(0.025, 0.22, 4), {
    x: 0.36,
    y: 0.6,
    z: 0.08,
    rx: 0.4,
  });
  b.add(0xe6dccb, new THREE.ConeGeometry(0.025, 0.22, 4), {
    x: 0.36,
    y: 0.6,
    z: -0.08,
    rx: -0.4,
  });
  for (const [x, z] of [
    [-0.2, -0.1],
    [-0.2, 0.1],
    [0.2, -0.1],
    [0.2, 0.1],
  ] as const)
    b.box(0x4a3a2c, 0.06, 0.28, 0.06, { x, z });
  const g = b.build();
  g.rotation.y = r() * 6;
  return g;
}

function cattlePen(seed: number): THREE.Group {
  const g = new THREE.Group();
  const b = new ModelBuilder();
  const n = 14;
  for (let i = 0; i < n; i++) {
    const a = (i / n) * Math.PI * 2;
    b.cyl(C.woodDark, 0.04, 0.05, 0.5, 4, {
      x: Math.cos(a) * 0.85,
      z: Math.sin(a) * 0.85,
    });
  }
  b.add(C.wood, new THREE.TorusGeometry(0.85, 0.03, 3, 18), {
    y: 0.38,
    rx: Math.PI / 2,
  });
  g.add(b.build());
  const c1 = cow(K.cattleWhite, seed);
  c1.position.set(-0.25, 0, -0.1);
  const c2 = cow(K.cattleBrown, seed + 1);
  c2.position.set(0.25, 0, 0.25);
  g.add(c1, c2);
  return g;
}

function well(stone: number): THREE.Group {
  return new ModelBuilder()
    .add(stone, wobble(new THREE.CylinderGeometry(0.45, 0.5, 0.45, 9, 1, true), 0.02, 4), { y: 0.22 })
    .cyl(0x2a4a5a, 0.42, 0.42, 0.02, 9, { y: 0.3 })
    .cyl(C.wood, 0.04, 0.04, 1, 4, { x: -0.45 })
    .cyl(C.wood, 0.04, 0.04, 1, 4, { x: 0.45 })
    .box(C.woodDark, 1, 0.06, 0.06, { y: 0.95 })
    .cyl(C.jar, 0.1, 0.08, 0.2, 6, { y: 0.55 })
    .build();
}

function woodcutter(): THREE.Group {
  const b = new ModelBuilder();
  for (let i = 0; i < 3; i++)
    b.cyl(C.palmTrunk, 0.12, 0.12, 1.2, 6, {
      x: -0.3,
      y: 0.12 + i * 0.22,
      z: -0.2 + (i % 2) * 0.12,
      rz: Math.PI / 2,
    });
  b.cyl(C.woodDark, 0.2, 0.22, 0.3, 7, { x: 0.5, z: 0.4 });
  b.box(0x8a8a8a, 0.04, 0.05, 0.25, { x: 0.5, y: 0.35, z: 0.4, rx: 0.6 });
  b.add(K.thatch, new THREE.ConeGeometry(0.45, 0.6, 6), {
    x: 0.4,
    y: 0.3,
    z: -0.45,
  });
  return b.build();
}

function kushGranary(): THREE.Group {
  const b = new ModelBuilder();
  for (const [x, z, s] of [
    [-0.45, 0, 1],
    [0.45, -0.1, 0.85],
    [0.1, 0.5, 0.7],
  ] as const) {
    b.cyl(C.wood, 0.05, 0.05, 0.25, 4, { x, z });
    b.add(K.mudRed, wobble(new THREE.CylinderGeometry(0.32 * s, 0.28 * s, 0.7 * s, 8), 0.02, 7), { x, y: 0.25 + 0.35 * s, z });
    b.add(K.thatch, new THREE.ConeGeometry(0.45 * s, 0.45 * s, 8), {
      x,
      y: 0.25 + 0.7 * s + 0.22 * s,
      z,
    });
  }
  return b.build();
}

/** A Meroë iron furnace: a clay shaft with bellows, and a heap of dark slag. */
function furnace(): THREE.Group {
  const b = new ModelBuilder();
  b.add(K.mudRed, wobble(new THREE.CylinderGeometry(0.28, 0.42, 1.2, 8), 0.03, 12), { y: 0.6 });
  b.cyl(0x2a1d16, 0.2, 0.2, 0.04, 8, { y: 1.2 });
  b.add(K.ember, new THREE.BoxGeometry(0.18, 0.14, 0.05), { y: 0.2, z: 0.4 });
  for (const a of [0.5, 2.6])
    b.box(0x9a7a5a, 0.35, 0.18, 0.3, {
      x: Math.cos(a) * 0.65,
      z: Math.sin(a) * 0.65,
      ry: -a,
    });
  b.add(K.slag, wobble(new THREE.ConeGeometry(0.55, 0.45, 7), 0.08, 13), {
    x: -0.55,
    y: 0.22,
    z: -0.45,
  });
  b.add(K.slag, wobble(new THREE.ConeGeometry(0.35, 0.3, 6), 0.06, 14), {
    x: 0.6,
    y: 0.15,
    z: -0.55,
  });
  b.box(0x6d7178, 0.3, 0.06, 0.15, { x: 0.55, y: 0.03, z: 0.55 }); // an iron bar
  return b.build({ emissive: { [K.ember]: 0xff5a10 } });
}

function nursery(seed: number): THREE.Group {
  const r = rand(seed);
  const b = new ModelBuilder();
  b.box(0x5a4030, 1.7, 0.05, 1.7);
  for (let i = 0; i < 3; i++)
    for (let j = 0; j < 3; j++) {
      const x = -0.55 + i * 0.55;
      const z = -0.55 + j * 0.55;
      const h = 0.25 + r() * 0.3;
      b.cyl(C.woodDark, 0.02, 0.03, h, 4, { x, z });
      b.ball(C.acacia, 0.12 + r() * 0.06, 0, { x, y: h + 0.05, z, sy: 0.6 });
    }
  b.cyl(C.jar, 0.12, 0.09, 0.25, 6, { x: 0.8, z: 0.8 });
  return b.build();
}

function market(roof1: number, roof2: number): THREE.Group {
  const b = new ModelBuilder();
  for (const [x, z, c] of [
    [-0.45, -0.4, roof1],
    [0.5, -0.3, roof2],
    [0, 0.5, roof1],
  ] as const) {
    for (const [dx, dz] of [
      [-0.3, -0.25],
      [0.3, -0.25],
      [-0.3, 0.25],
      [0.3, 0.25],
    ] as const)
      b.cyl(C.wood, 0.03, 0.03, 0.7, 4, { x: x + dx, z: z + dz });
    b.box(c, 0.75, 0.04, 0.65, { x, y: 0.7, z, rz: 0.08 });
    b.box(C.wood, 0.6, 0.25, 0.45, { x, z });
    b.cyl(C.jar, 0.08, 0.06, 0.15, 6, { x: x - 0.15, y: 0.25, z });
    b.box(C.wheatGold, 0.2, 0.1, 0.15, { x: x + 0.15, y: 0.25, z });
  }
  return b.build();
}

// ── Aksum ──

/** An Aksumite stone house: stone walls with wooden beam ends ("monkey heads") sticking out. */
function stoneHouse(seed: number): THREE.Group {
  const r = rand(seed);
  const w = 1.4 + r() * 0.25;
  const h = 1 + r() * 0.2;
  const b = new ModelBuilder();
  b.add(K.granite, wobble(new THREE.BoxGeometry(w, h, 1.2, 2, 2, 2), 0.03, seed), { y: h / 2 });
  // Bands of wooden beams with their square ends showing.
  for (const y of [h * 0.35, h * 0.75]) {
    b.box(C.woodDark, w + 0.02, 0.06, 1.22, { y });
    for (let i = 0; i < 4; i++)
      b.box(C.wood, 0.09, 0.09, 0.08, {
        x: -w / 2 + 0.2 + i * ((w - 0.4) / 3),
        y: y - 0.015,
        z: 0.64,
      });
  }
  b.box(K.graniteDark, w + 0.1, 0.1, 1.3, { y: h });
  b.box(C.doorway, 0.3, 0.55, 0.04, { z: 0.61, x: -0.2 });
  b.box(C.doorway, 0.16, 0.16, 0.04, { z: 0.61, x: 0.35, y: h * 0.48 });
  return b.build();
}

function teffField(stage: 'none' | 'green' | 'gold', seed: number): THREE.Group {
  const g = new THREE.Group();
  g.add(new ModelBuilder().box(0x5a4434, 1.8, 0.06, 1.8).build());
  if (stage === 'none') return g;
  const r = rand(seed);
  const b = new ModelBuilder();
  for (let i = 0; i < 40; i++) {
    const x = (r() - 0.5) * 1.6;
    const z = (r() - 0.5) * 1.6;
    b.add(stage === 'gold' ? K.teff : K.teffGreen, new THREE.ConeGeometry(0.1, 0.25 + r() * 0.1, 4), { x, y: 0.15, z, ry: r() });
  }
  g.add(b.build());
  return g;
}

/** Terraces: stone walls make two flat steps on a hillside. */
function terrace(stage: 'none' | 'green' | 'gold', seed: number): THREE.Group {
  const g = new THREE.Group();
  const b = new ModelBuilder();
  b.box(K.graniteDark, 1.9, 0.45, 0.2, { z: 0.85 });
  b.box(0x5a4434, 1.9, 0.4, 0.9, { z: 0.35 });
  b.box(K.graniteDark, 1.9, 0.85, 0.2, { z: -0.1 });
  b.box(0x5a4434, 1.9, 0.8, 0.85, { z: -0.55 });
  g.add(b.build());
  if (stage !== 'none') {
    const r = rand(seed);
    const c = new ModelBuilder();
    for (let i = 0; i < 26; i++) {
      const upper = i % 2 === 0;
      c.add(stage === 'gold' ? K.teff : K.teffGreen, new THREE.ConeGeometry(0.09, 0.22, 4), {
        x: (r() - 0.5) * 1.7,
        y: upper ? 0.9 : 0.5,
        z: upper ? -0.55 + (r() - 0.5) * 0.6 : 0.35 + (r() - 0.5) * 0.6,
      });
    }
    g.add(c.build());
  }
  return g;
}

function reservoir(level: number): THREE.Group {
  const g = new THREE.Group();
  g.add(
    new ModelBuilder()
      .box(K.granite, 1.9, 0.3, 0.15, { z: 0.88 })
      .box(K.granite, 1.9, 0.3, 0.15, { z: -0.88 })
      .box(K.granite, 0.15, 0.3, 1.9, { x: 0.88 })
      .box(K.granite, 0.15, 0.3, 1.9, { x: -0.88 })
      .box(K.graniteDark, 1.6, 0.04, 1.6, { y: -0.2 })
      .box(K.graniteDark, 0.4, 0.1, 0.25, { x: 0.6, y: 0.3, z: 0.95 })
      .build(),
  );
  const water = new ModelBuilder().box(0x3d8fb2, 1.62, 0.04, 1.62, { y: -0.2 + level * 0.4 }).build({ shadows: false });
  water.name = 'water';
  g.add(water);
  return g;
}

function mint(): THREE.Group {
  const b = new ModelBuilder();
  b.add(K.granite, wobble(new THREE.BoxGeometry(1.5, 0.95, 1.1, 2, 1, 2), 0.03, 21), { y: 0.48 });
  b.box(K.graniteDark, 1.6, 0.1, 1.2, { y: 0.95 });
  b.cyl(K.mudRed, 0.14, 0.18, 0.6, 6, { x: 0.45, y: 1, z: -0.2 }); // the furnace chimney for melting metal
  b.box(C.doorway, 0.3, 0.55, 0.04, { z: 0.56 });
  for (let i = 0; i < 4; i++) b.cyl(K.coin, 0.09, 0.09, 0.03, 10, { x: -0.6, y: i * 0.035, z: 0.8 });
  for (let i = 0; i < 3; i++) b.cyl(K.coin, 0.09, 0.09, 0.03, 10, { x: -0.38, y: i * 0.035, z: 0.85 });
  return b.build();
}

function aksumGranary(): THREE.Group {
  const b = new ModelBuilder();
  b.box(K.graniteDark, 1.8, 0.25, 1.1);
  for (const x of [-0.5, 0.5]) {
    b.add(K.granite, new THREE.CylinderGeometry(0.4, 0.42, 0.8, 9), {
      x,
      y: 0.65,
    });
    b.add(K.thatch, new THREE.ConeGeometry(0.55, 0.5, 9), { x, y: 1.3 });
  }
  return b.build();
}

// ── The great works ──

/** The pyramid, rising level by level (`progress` 0..levels, fractions show a level being built). */
export function egyptPyramid(progress: number, levels: number): THREE.Group {
  const b = new ModelBuilder();
  const base = 8.6;
  const done = Math.floor(progress);
  const total = levels + 2; // the top two steps are the capstone part, shown at the end
  for (let i = 0; i < Math.min(levels, Math.ceil(progress)); i++) {
    const s = base * (1 - i / total);
    const partial = i === done ? progress - done : 1;
    b.add(i < done ? C.limestone : C.sandstone, wobble(new THREE.BoxGeometry(s, 0.85 * partial + 0.01, s, 3, 1, 3), 0.04, 40 + i), { y: (0.85 * partial) / 2 + i * 0.85 });
  }
  if (progress >= levels) {
    const top = new THREE.ConeGeometry(base * (1 - levels / total) * 0.72, 1.4, 4);
    top.rotateY(Math.PI / 4);
    b.add(C.gold, top, { y: levels * 0.85 + 0.7 });
  } else {
    const topY = Math.ceil(progress) * 0.85;
    const len = Math.hypot(topY, 6);
    b.add(C.mudBrick, new THREE.BoxGeometry(1.4, 0.35, len), {
      x: 1.6,
      y: topY / 2,
      z: base / 2 + 3 - 0.1,
      rx: Math.atan2(topY, 6),
    });
    for (let i = 0; i < 4; i++)
      b.box(C.sandstone, 0.5, 0.38, 0.5, {
        x: -1.6 + i * 0.65,
        z: base / 2 + 1.2,
      });
  }
  if (progress <= 0) b.box(0xc9b48a, base, 0.08, base); // the leveled site
  return b.build();
}

/** Meroë's pyramids: three small, steep pyramids with chapels, finished one after another. */
export function meroePyramids(progress: number, levels: number): THREE.Group {
  const b = new ModelBuilder();
  const spots: Array<[number, number, number]> = [
    [-2, -1.6, 1.15],
    [1.9, -1.2, 1],
    [0, 1.9, 0.9],
  ];
  const per = levels / spots.length;
  b.box(0xc49866, 7.6, 0.06, 7.6);
  spots.forEach(([x, z, s], i) => {
    const p = Math.max(0, Math.min(1, (progress - i * per) / per));
    if (p <= 0) return;
    const h = 3.6 * s * p;
    const w = 1.9 * s;
    const top = w * (1 - p) * 0.9;
    const geo = new THREE.CylinderGeometry(top * 0.7, w * 0.7, h, 4, 1);
    geo.rotateY(Math.PI / 4);
    b.add(p >= 1 ? 0xb8704a : 0xc98a5c, geo, { x, y: h / 2, z });
    // The little temple (chapel) in front, with its gate.
    if (p >= 1) {
      b.box(0xa9603c, w * 0.7, 0.7 * s, 0.7 * s, { x, z: z + w * 0.75 });
      b.box(0xa9603c, w * 0.85, 0.95 * s, 0.18, {
        x,
        z: z + w * 0.75 + 0.4 * s,
      });
      b.box(C.doorway, 0.22 * s, 0.5 * s, 0.03, {
        x,
        z: z + w * 0.75 + 0.5 * s,
      });
    }
  });
  return b.build();
}

/** Aksum's stelae: carved granite towers with false doors and windows, raised one after another. */
export function stelae(progress: number, levels: number): THREE.Group {
  const b = new ModelBuilder();
  const stones: Array<[number, number, number]> = [
    [-1.6, 0.6, 3.2],
    [0, -0.6, 4.6],
    [1.6, 0.7, 3.8],
  ];
  const per = levels / stones.length;
  const parts: THREE.Object3D[] = [];
  b.box(K.graniteDark, 5.6, 0.12, 5.6);
  stones.forEach(([x, z, h], i) => {
    const p = Math.max(0, Math.min(1, (progress - i * per) / per));
    if (p <= 0) return;
    // First half: carved lying down. Second half: raised upright.
    const raise = Math.max(0, (p - 0.5) * 2);
    const tilt = (1 - raise) * (Math.PI / 2);
    const g = new ModelBuilder();
    g.box(K.granite, 0.7, h, 0.45, { y: 0 });
    const floors = Math.floor(h / 0.6);
    for (let f = 1; f < floors; f++) {
      g.box(K.graniteDark, 0.72, 0.05, 0.47, { y: f * 0.6 });
      g.box(K.graniteDark, 0.14, 0.14, 0.02, {
        x: -0.15,
        y: f * 0.6 - 0.25,
        z: 0.23,
      });
      g.box(K.graniteDark, 0.14, 0.14, 0.02, {
        x: 0.15,
        y: f * 0.6 - 0.25,
        z: 0.23,
      });
    }
    g.box(C.doorway, 0.22, 0.4, 0.02, { y: 0.05, z: 0.23 });
    g.add(K.granite, new THREE.SphereGeometry(0.35, 8, 4, 0, Math.PI * 2, 0, Math.PI / 2), { y: h, sz: 0.65 });
    const stone = g.build();
    stone.position.set(x, 0.12, z);
    stone.rotation.x = -tilt;
    if (tilt > 0) stone.position.y = 0.35;
    b.add(K.graniteDark, new THREE.BoxGeometry(1, 0.2, 0.8), { x, y: 0.1, z }); // the base plate
    parts.push(stone);
  });
  const g = b.build();
  for (const o of parts) g.add(o);
  return g;
}

// ── Picking the right model ──

export type Stage = 'none' | 'green' | 'gold';

/** Which crop look a field has this season. */
export function cropStage(ch: ChapterDef, season: string): Stage {
  if (ch.id === 'egypt') return season === 'akhet' ? 'none' : season === 'peret' ? 'green' : 'gold';
  if (ch.id === 'kush') return season === 'rainy' ? 'green' : 'gold';
  if (ch.id === 'zimbabwe') return season === 'rainy' ? 'green' : 'gold';
  if (ch.id === 'mali') return season === 'flood' ? 'green' : season === 'harvest' ? 'gold' : 'none';
  if (ch.id === 'dogon') return season === 'rains' ? 'green' : season === 'cool' ? 'gold' : 'none';
  if (ch.id === 'zulu') return season === 'spring' ? 'green' : season === 'summer' ? 'gold' : 'none';
  if (ch.id === 'maasai') return season === 'dry' ? 'gold' : 'green';
  return season === 'kiremt' ? 'green' : 'gold';
}

const P2 = PART2_COLORS;

function part2Model(ch: 'zimbabwe' | 'mali' | 'dogon', id: BuildingId, seed: number, stage: Stage): THREE.Group {
  const zim = ch === 'zimbabwe';
  const mali = ch === 'mali';
  switch (id) {
    case 'house':
      return zim ? dagaHouse(seed) : mali ? sahelHouse(seed) : dogonHouse(seed);
    case 'field':
      return zim ? sorghumField(stage, seed) : mali ? riceField(stage, seed) : milletField(stage, seed);
    case 'granary':
      return zim ? zimGranary() : mali ? kushGranary() : dogonGranary(seed);
    case 'quarry':
      return zim ? quarry(P2.granite, P2.graniteDark) : quarry(P2.sandstone, P2.sandstoneDark);
    case 'school':
      return zim ? eldersCourt() : mali ? school(P2.mud, P2.mudDark, P2.indigo) : school(P2.sandstone, P2.stalkDark, K.cloth);
    case 'square':
      return zim ? square(P2.dagaDark, K.ochre) : mali ? square(P2.mud, P2.indigo) : square(P2.sandstone, P2.indigo);
    case 'well':
      return well(zim ? P2.granite : mali ? P2.mud : P2.sandstone);
    case 'market':
      return zim ? market(K.ochre, K.cloth) : mali ? market(P2.indigo, K.cloth) : market(P2.indigo, P2.stalk);
    case 'reservoir':
      return rockPool(stage === 'green' ? 0.9 : 0.3);
    case 'goldmine':
      return goldMine();
    case 'fishers':
      return fishingCamp();
    case 'copyist':
      return copyistHouse();
    default:
      return buildingModel('kush', id, seed, stage);
  }
}

function part3Model(ch: 'zulu' | 'maasai', id: BuildingId, seed: number, stage: Stage): THREE.Group {
  const zulu = ch === 'zulu';
  switch (id) {
    case 'house':
      return zulu ? beehiveHouse(seed) : enkajiHouse(seed);
    case 'field':
      return zulu ? sorghumField(stage, seed) : thornKraal(seed, stage === 'green' ? 1 : 0);
    case 'cattle':
      return zuluKraal(seed);
    case 'granary':
      return grainPit(seed);
    case 'well':
      return zulu ? waterPots() : waterHole(stage === 'green' ? 1 : 0);
    case 'woodcutter':
      return zulu ? woodcutter() : branchPile();
    case 'nursery':
      return zulu ? nursery(seed) : dryCamp(seed);
    case 'square':
      return zulu ? square(0x8a6a48, K.cloth) : square(0xb59a6a, K.cloth);
    case 'beadwork':
      return zulu ? beadworkHut(seed) : maasaiBeadwork();
    case 'market':
      return zulu ? market(K.ochre, K.clothBlue) : market(K.cloth, K.clothBlue);
    case 'school':
      return zulu ? poetsCircle(seed) : poetsCircle(seed + 3);
    default:
      return buildingModel('kush', id, seed, stage);
  }
}

export function buildingModel(ch: ChapterDef['id'], id: BuildingId, seed: number, stage: Stage): THREE.Group {
  if (ch === 'zimbabwe' || ch === 'mali' || ch === 'dogon') return part2Model(ch, id, seed, stage);
  if (ch === 'zulu' || ch === 'maasai') return part3Model(ch, id, seed, stage);
  const egypt = ch === 'egypt';
  const kush = ch === 'kush';
  switch (id) {
    case 'house':
      return egypt ? mudHouse(seed) : kush ? roundHouse(seed) : stoneHouse(seed);
    case 'field':
      return egypt ? wheatField(1.8, 1.8, stage, seed) : kush ? sorghumField(stage, seed) : teffField(stage, seed);
    case 'terrace':
      return terrace(stage, seed);
    case 'shaduf':
      return shaduf().group;
    case 'granary':
      return egypt ? scaleTo(egyptGranary(), 0.75) : kush ? kushGranary() : aksumGranary();
    case 'brickyard':
      return egyptBrickyard();
    case 'quarry':
      return egypt ? quarry(C.limestone, 0xd2b07a) : kush ? quarry(0xc98a5c, 0xa8704a) : quarry(K.granite, K.graniteDark);
    case 'papyrus':
      return egyptPapyrus();
    case 'school':
      return egypt ? school(C.mudLight, C.mudDark, C.turquoise) : kush ? school(K.mudRed, 0x8a5030, K.ochre) : school(K.granite, K.graniteDark, K.clothBlue);
    case 'square':
      return egypt ? square(C.mudLight, C.turquoise) : kush ? square(0xc49866, K.cloth) : square(K.granite, K.cloth);
    case 'dock':
      return dock();
    case 'cattle':
      return cattlePen(seed);
    case 'well':
      return well(kush ? K.mudRed : K.granite);
    case 'woodcutter':
      return woodcutter();
    case 'nursery':
      return nursery(seed);
    case 'furnace':
      return furnace();
    case 'reservoir':
      return reservoir(stage === 'green' ? 0.9 : 0.35);
    case 'mint':
      return mint();
    case 'market':
      return kush ? market(K.cloth, K.ochre) : market(K.clothBlue, K.cloth);
    case 'goldmine':
      return goldMine();
    case 'fishers':
      return fishingCamp();
    case 'copyist':
      return copyistHouse();
    case 'beadwork':
      return beadworkHut(seed);
  }
}

function scaleTo(g: THREE.Group, s: number): THREE.Group {
  g.scale.setScalar(s);
  return g;
}

export function wonderModel(ch: ChapterDef['id'], progress: number, levels: number): THREE.Group {
  if (ch === 'egypt') return egyptPyramid(progress, levels);
  if (ch === 'kush') return meroePyramids(progress, levels);
  if (ch === 'zimbabwe') return greatEnclosure(progress, levels);
  if (ch === 'mali') return djenneMosque(progress, levels);
  if (ch === 'dogon') return toguNa(progress, levels);
  if (ch === 'zulu') return royalHomestead(progress, levels);
  if (ch === 'maasai') return greatEnkang(progress, levels);
  return stelae(progress, levels);
}

/** Trees for the woods: acacias in Kush, junipers and olives in Aksum, miombo at Great Zimbabwe, acacias in Mali, baobabs by the Dogon cliff, broadleaf trees in Zulu country, and tufts of long grass for the Maasai herds. */
export { acaciaTree };
export function woodsTree(ch: ChapterDef['id'], seed: number): THREE.Group {
  const r = rand(seed);
  if (ch === 'zimbabwe') return miomboTree(seed);
  if (ch === 'mali') return sahelTree(seed);
  if (ch === 'dogon') return baobab(seed);
  if (ch === 'zulu') return zuluTree(seed);
  if (ch === 'maasai') return grassTuft(seed);
  if (ch === 'kush')
    return new ModelBuilder()
      .cyl(C.woodDark, 0.05, 0.08, 1.1, 5, { rz: (r() - 0.5) * 0.3 })
      .add(C.acacia, wobble(new THREE.IcosahedronGeometry(0.75, 0), 0.15, seed), { y: 1.25, sy: 0.3 })
      .build();
  return new ModelBuilder()
    .cyl(C.woodDark, 0.06, 0.08, 0.6, 5)
    .add(r() > 0.4 ? K.juniper : C.olive, wobble(new THREE.ConeGeometry(0.5, 1.5, 6), 0.1, seed), { y: 1.25 })
    .build();
}
