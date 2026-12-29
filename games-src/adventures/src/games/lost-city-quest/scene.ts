import * as THREE from 'three';
import { mat, rand } from '../../kit/world/lowpoly/shapes';
import { lensPiece } from './lens';
import { BEACH_RUIN, CLIFF, groundHeight, HARBOR, HEAD_X, HILL, MAX_X, MAX_Z, MIN_X, MIN_Z, MOSQUE, PALACE, palaceSegs, PIER_TOP, PLACES, PLATFORM, REEF, ROCKS, SEA_HIGH, shoreZ, SONGO, songoSegs, spotsFor, STAIR, THICKET, TOWN, townSegs, type ClueSpot, type Rect, type Seg } from './island';
import { blockPile, boatFrame, hut, brokenWall, C, column, coralBlock, dhow, digMound, flatRock, grassTuft, limeKiln, mangrove, museumCase, nicheWall, octPool, palm, pier, plasteredWall, poleHoles, reefCoral, roofDome, rubble, scaffold, sherd, sparkle, stall, thornBush, tidePost, vault, wallRuns, windFlag, type Piece } from './models';

/**
 * Builds the test area's 3D world into a scene: the ground and the sea, the
 * beach and reef, the clue props and their sparkles, and two versions of
 * the buildings (today's ruins and the whole buildings of 1331) that the
 * Story Lens swaps. Only building, no game rules, so tests can build it
 * without a screen.
 */

export interface World {
  sea: THREE.Mesh;
  setSea(level: number): void;
  /** Today's ruins and the buildings of 1331. */
  ruin: Piece[];
  built: Piece[];
  /** Show the lens change `t` seconds in, swept out from `from`. */
  applyLens(t: number, from: { x: number; z: number }, toPast: boolean, reduced: boolean): void;
  /** Show one time fully (no sweep). */
  showTime(past: boolean): void;
  sparkles: Map<string, THREE.Object3D>;
  spots: ClueSpot[];
  /** Roofs and the area under each, hidden while the explorer is inside so the camera can see in. `past` says which time the roof belongs to. */
  roofs: Array<{ area: Rect; obj: THREE.Object3D; past: boolean }>;
  /** The bushes over the palace road, hidden once Dr. Zawadi clears a way. */
  thicket: THREE.Object3D[];
  /** The dig mounds, by clue id (hidden once dug). */
  mounds: Map<string, THREE.Object3D>;
  /** The boat that carries the explorer between Kilwa and Songo Mnara. */
  ferry: THREE.Object3D;
  /** The museum cases on the beach, shown once the display is being set up. */
  museum: THREE.Object3D;
  /** The flag on the harbor pier, which flaps in the wind. */
  flag: THREE.Object3D;
  update(dt: number, t: number): void;
}

interface Host {
  scene: THREE.Scene;
}

/** The ground as one mesh with colors by height: wet sand, dry sand, then grass on the hill. */
function ground(low: boolean): THREE.Mesh {
  const w = MAX_X - MIN_X + 40;
  const d = MAX_Z - MIN_Z + 40;
  const geo = new THREE.PlaneGeometry(w, d, low ? 130 : 250, low ? 120 : 240);
  geo.rotateX(-Math.PI / 2);
  geo.translate((MIN_X + MAX_X) / 2, 0, (MIN_Z + MAX_Z) / 2);
  const pos = geo.getAttribute('position') as THREE.BufferAttribute;
  for (let i = 0; i < pos.count; i++) pos.setY(i, groundHeight(pos.getX(i), pos.getZ(i)));
  const flat = geo.toNonIndexed();
  const p = flat.getAttribute('position') as THREE.BufferAttribute;
  const colors = new Float32Array(p.count * 3);
  const col = new THREE.Color();
  const pick = new THREE.Color();
  for (let i = 0; i < p.count; i += 3) {
    // One color per triangle, from its middle, for the flat low-poly look.
    const x = (p.getX(i) + p.getX(i + 1) + p.getX(i + 2)) / 3;
    const y = (p.getY(i) + p.getY(i + 1) + p.getY(i + 2)) / 3;
    const z = (p.getZ(i) + p.getZ(i + 1) + p.getZ(i + 2)) / 3;
    const plat = MOSQUE.platform;
    const pal = PALACE.outer;
    const sd = shoreZ(x) - z;
    const inR = (r: Rect, pad = 0) => x >= r.x0 - pad && x <= r.x1 + pad && z >= r.z0 - pad && z <= r.z1 + pad;
    if (x >= plat.x0 && x <= plat.x1 && z >= plat.z0 && z <= plat.z1) col.set(0xd9cdb0);
    else if (inR(SONGO.house) || inR(SONGO.palace) || SONGO.mosques.some((m) => inR(m))) col.set(0xd2c6a6);
    else if (x >= pal.x0 && x <= pal.x1 && z >= pal.z0 && z <= pal.z1) col.set(0xcfc2a2);
    else if (x >= STAIR.x0 && x <= STAIR.x3 && sd >= 1 && sd < 4) col.set(0xb9a880);
    else if (x >= HEAD_X - 1 && sd >= -1 && sd < 4 && y > 0.15 && y < CLIFF - 0.15) col.set(0x9c8a6a);
    else if (x >= HEAD_X - 1 && sd >= -1 && sd < 1) col.set(0x8f8466);
    else if (y < -0.02) col.set(C.wetSand);
    else if (y < 0.5) col.set(C.sand);
    else if (y < 0.85) col.set(C.sand).lerp(pick.set(C.grass), (y - 0.5) / 0.35);
    else col.set(C.grass);
    // A worn path from the beach up to the mosque, lanes in the town, and the road east to the palace.
    if (y > 0.2 && Math.abs(x - 0.6 * Math.sin(z * 0.2)) < 1.1 && z > -13 && z < 6) col.lerp(pick.set(0xd8c495), 0.7);
    const mk = TOWN.market;
    if (x >= mk.x0 && x <= mk.x1 && z >= mk.z0 && z <= mk.z1) col.lerp(pick.set(0xc9b98a), 0.45);
    if (x > -14 && x < -8.5 && z > -24 && z < -14) col.lerp(pick.set(0xd8c495), 0.55);
    if (x > 13 && x < 44 && Math.abs(z - (-7 + 1.2 * Math.sin(x * 0.15))) < 1.1) col.lerp(pick.set(0xd8c495), 0.6);
    // Songo Mnara's lanes: from the pier through the gate, and along the middle of the town.
    if (y > 0.2 && z > 44 && ((Math.abs(x) < 1.1 && z < 68) || (Math.abs(z - 47.6) < 0.8 && x > -11.5 && x < 11.5))) col.lerp(pick.set(0xd8c495), 0.55);
    const jitter = (rand(Math.floor(x * 7 + 1000) * 31 + Math.floor(z * 7 + 1000))() - 0.5) * 0.06;
    col.offsetHSL(0, 0, jitter);
    for (let k = 0; k < 3; k++) col.toArray(colors, (i + k) * 3);
  }
  flat.setAttribute('color', new THREE.BufferAttribute(colors, 3));
  flat.computeVertexNormals();
  const m = new THREE.Mesh(flat, new THREE.MeshStandardMaterial({ vertexColors: true, flatShading: true, roughness: 0.95, metalness: 0 }));
  m.receiveShadow = true;
  return m;
}

function seaMesh(): THREE.Mesh {
  const geo = new THREE.PlaneGeometry(260, 260, 1, 1);
  geo.rotateX(-Math.PI / 2);
  const m = new THREE.Mesh(
    geo,
    new THREE.MeshStandardMaterial({ color: 0x2cb3b0, transparent: true, opacity: 0.72, roughness: 0.25, metalness: 0.05, depthWrite: false }),
  );
  m.position.set(0, SEA_HIGH, 30);
  m.renderOrder = 2;
  return m;
}

const at = (x: number, z: number) => groundHeight(x, z);

/** Pieces for the walls of a rectangle with gaps, as ruin and as whole walls. */
function wallsOf(
  r: Rect,
  baseY: number,
  thick: number,
  height: number,
  ruinHeight: number,
  gaps: { north?: Array<[number, number]>; south?: Array<[number, number]>; west?: Array<[number, number]>; east?: Array<[number, number]> },
  skip: { north?: boolean; south?: boolean; west?: boolean; east?: boolean },
  seed: number,
  out: { ruin: Piece[]; built: Piece[] },
): void {
  let n = 0;
  const side = (axis: 'x' | 'z', fixed: number, from: number, to: number, g: Array<[number, number]> = []) => {
    for (const [a, b] of wallRuns(from, to, g)) {
      const len = b - a;
      const mid = (a + b) / 2;
      const x = axis === 'x' ? mid : fixed;
      const z = axis === 'x' ? fixed : mid;
      out.built.push(piece(plasteredWall(len, height, thick, axis), x, z, baseY, height + 0.6));
      out.ruin.push(piece(brokenWall(len, ruinHeight, thick, axis, seed + n++), x, z, baseY, ruinHeight + 0.4));
    }
  };
  if (!skip.south) side('x', r.z1, r.x0 - thick / 2, r.x1 + thick / 2, gaps.south);
  if (!skip.north) side('x', r.z0, r.x0 - thick / 2, r.x1 + thick / 2, gaps.north);
  if (!skip.west) side('z', r.x0, r.z0 + thick / 2, r.z1 - thick / 2, gaps.west);
  if (!skip.east) side('z', r.x1, r.z0 + thick / 2, r.z1 - thick / 2, gaps.east);
}

function piece(obj: THREE.Object3D, x: number, z: number, baseY: number, depth: number): Piece {
  obj.position.set(x, baseY, z);
  return { obj, x, z, baseY, depth };
}

/** The Great Mosque: the prayer hall with its domes and vaults, and the room of the Great Dome. */
function mosque(out: { ruin: Piece[]; built: Piece[] }, low: boolean, roofs: World['roofs']): void {
  const m = MOSQUE;
  const base = HILL + PLATFORM;
  const H = 3.0;
  wallsOf(m.hall, base, m.wall, H, 2.3, { south: m.doors.south, west: m.doors.west, east: m.doors.toDome }, {}, 300, out);
  wallsOf(m.dome, base, m.wall, H + 0.4, 2.9, {}, { west: true }, 340, out);
  // Columns: whole in 1331; today some stand tall, some are stumps, one has fallen.
  const r = rand(77);
  m.columns.forEach((c, i) => {
    out.built.push(piece(column(H, false), c.x, c.z, base, H + 0.5));
    const kind = r();
    if (kind < 0.12 && i !== 7) {
      const fallen = column(2.2, true, i);
      fallen.rotation.z = Math.PI / 2;
      out.ruin.push(piece(fallen, c.x + 1.1, c.z, base + 0.22, 1));
      out.ruin.push(piece(column(0.35, true, i + 50), c.x, c.z, base, 0.8));
    } else out.ruin.push(piece(column(kind < 0.55 ? 0.5 + r() * 0.9 : 2.2 + r() * 0.6, true, i), c.x, c.z, base, 3.4));
  });
  // The roof in 1331: domes over the outer bays and the middle aisle, barrel vaults between.
  const roof = new THREE.Group();
  const slab = new THREE.Mesh(new THREE.BoxGeometry(m.hall.x1 - m.hall.x0 + 0.4, 0.25, m.hall.z1 - m.hall.z0 + 0.4), mat(C.plasterShade));
  slab.castShadow = !low;
  slab.receiveShadow = true;
  slab.position.y = 0.12;
  roof.add(slab);
  const cols = [-6.4, -3.2, 0, 3.2, 6.4];
  const rows = [-24.5, -21.5, -18.5, -15.5];
  const cx = (m.hall.x0 + m.hall.x1) / 2;
  const cz = (m.hall.z0 + m.hall.z1) / 2;
  rows.forEach((z, ri) =>
    cols.forEach((x, ci) => {
      const edge = ri === 0 || ri === rows.length - 1 || ci === 0 || ci === cols.length - 1 || ci === 2;
      const part = edge ? roofDome(1.15, (ri + ci) % 2 === 0) : vault(2.6, 1.0, 'z');
      part.position.set(x - cx, 0.24, z - cz);
      roof.add(part);
    }),
  );
  out.built.push(piece(roof, cx, cz, base + H, H + 3));
  roofs.push({ area: m.hall, obj: roof, past: true });
  // Today, a few weathered domes still stand on one corner.
  const oldRoof = new THREE.Group();
  for (const [x, z] of [
    [-6.4, -24.5],
    [-3.2, -24.5],
  ]) {
    const d = roofDome(1.15, false, true);
    d.position.set(x - cx, 0, z - cz);
    oldRoof.add(d);
  }
  const ledge = new THREE.Mesh(new THREE.BoxGeometry(6.8, 0.22, 3.2), mat(C.coralOld));
  ledge.position.set(-4.8 - cx, -0.11, -24.5 - cz);
  oldRoof.add(ledge);
  out.ruin.push(piece(oldRoof, cx, cz, base + 2.3, 3));
  // The Great Dome: whole in 1331, with bowls pressed into it; today a broken shell.
  const dc = { x: (m.dome.x0 + m.dome.x1) / 2, z: (m.dome.z0 + m.dome.z1) / 2 };
  const great = new THREE.Group();
  const drum = new THREE.Mesh(new THREE.CylinderGeometry(2.05, 2.15, 0.35, 8), mat(C.plasterShade));
  drum.position.y = 0.17;
  great.add(drum, roofDome(2.0, true));
  great.children[1].position.y = 0.34;
  out.built.push(piece(great, dc.x, dc.z, base + H + 0.4, H + 3));
  roofs.push({ area: m.dome, obj: great, past: true });
  const broken = new THREE.Group();
  const shell = new THREE.Mesh(new THREE.SphereGeometry(2.0, 12, 5, 0, Math.PI * 0.9, 0, Math.PI / 2), mat(C.coralOld));
  shell.material = mat(C.coralOld);
  (shell.material as THREE.MeshStandardMaterial).side = THREE.DoubleSide;
  shell.castShadow = !low;
  broken.add(shell);
  out.ruin.push(piece(broken, dc.x, dc.z, base + 2.9, 3));
  out.ruin.push(piece(rubble(9, 1.2), dc.x - 0.6, dc.z + 0.8, base, 1.2));
  // Rubble and grass around the ruin today.
  for (const [x, z, s] of [
    [-9, -16, 1.4],
    [6, -13, 1],
    [-3, -27.8, 1.2],
    [13.5, -20, 1.1],
  ])
    out.ruin.push(piece(rubble(Math.round(x * 10 + z), s), x, z, at(x, z), 1.5));
}

/** The old house near the beach: low broken walls today; a whole house with a flat roof of mangrove poles in 1331. */
function beachHouse(out: { ruin: Piece[]; built: Piece[] }, roofs: World['roofs']): void {
  const r = BEACH_RUIN;
  const base = at((r.x0 + r.x1) / 2, (r.z0 + r.z1) / 2) - 0.05;
  wallsOf(r, base, 0.4, 2.4, 1.2, { south: [[-11.6, -10]], east: [[0.3, 1.6]] }, {}, 500, out);
  const roof = new THREE.Group();
  const slab = new THREE.Mesh(new THREE.BoxGeometry(r.x1 - r.x0 + 0.5, 0.22, r.z1 - r.z0 + 0.5), mat(C.plasterShade));
  roof.add(slab);
  // The ends of the mangrove poles that hold up the roof stick out of the wall.
  for (let i = 0; i < 7; i++) {
    const pole = new THREE.Mesh(new THREE.CylinderGeometry(0.05, 0.05, r.z1 - r.z0 + 0.9, 5), mat(C.root));
    pole.rotation.x = Math.PI / 2;
    pole.position.set(-(r.x1 - r.x0) / 2 + 0.4 + i * 0.6, -0.15, 0);
    roof.add(pole);
  }
  out.built.push(piece(roof, (r.x0 + r.x1) / 2, (r.z0 + r.z1) / 2, base + 2.5, 3.2));
  roofs.push({ area: r, obj: roof, past: true });
}

/** One straight wall as both today's ruin and the whole wall of 1331. */
function segPieces(sg: Seg, baseY: number, height: number, ruinHeight: number, seed: number, out: { ruin: Piece[]; built: Piece[] }): void {
  let n = 0;
  for (const [a, b] of wallRuns(sg.from - sg.thick / 2, sg.to + sg.thick / 2, sg.gaps)) {
    const len = b - a;
    const mid = (a + b) / 2;
    const x = sg.axis === 'x' ? mid : sg.at;
    const z = sg.axis === 'x' ? sg.at : mid;
    if (sg.low) {
      // Never finished: bare coral blocks, a little higher in 1331 while the builders were at work.
      out.built.push(piece(brokenWall(len, 1.1, sg.thick, sg.axis, seed + 50 + n), x, z, baseY, 1.6));
      out.built.push(piece(scaffold(len, 2.2, sg.axis), x, z, baseY, 2.6));
      out.ruin.push(piece(brokenWall(len, 0.6, sg.thick, sg.axis, seed + n), x, z, baseY, 1));
    } else {
      out.built.push(piece(plasteredWall(len, height, sg.thick, sg.axis), x, z, baseY, height + 0.6));
      out.ruin.push(piece(brokenWall(len, ruinHeight, sg.thick, sg.axis, seed + n), x, z, baseY, ruinHeight + 0.4));
    }
    n++;
  }
}

/** A flat roof of lime over mangrove poles, for a room in 1331. */
function flatRoof(r: Rect, old = false): THREE.Group {
  const g = new THREE.Group();
  const slab = new THREE.Mesh(new THREE.BoxGeometry(r.x1 - r.x0 + 0.5, 0.22, r.z1 - r.z0 + 0.5), mat(old ? C.coralOld : C.plasterShade));
  slab.castShadow = true;
  g.add(slab);
  return g;
}

/** The old town: four houses around the market square, and the stalls of 1331. */
function town(scene: THREE.Scene, out: { ruin: Piece[]; built: Piece[] }, roofs: World['roofs'], low: boolean): void {
  const base = HILL - 0.02;
  townSegs().forEach((sg, i) => {
    // The north wall of the second house keeps its height today: it has the holes for the roof poles.
    const poles = sg.axis === 'x' && sg.at === TOWN.houses[1].r.z0;
    if (poles) {
      const len = sg.to - sg.from + sg.thick;
      const mid = (sg.from + sg.to) / 2;
      const oldWall = new THREE.Group();
      const block = new THREE.Mesh(new THREE.BoxGeometry(len, 2.5, sg.thick), mat(C.coralOld));
      block.position.y = 1.25;
      block.castShadow = !low;
      block.receiveShadow = true;
      oldWall.add(block);
      const holes = poleHoles(len - 0.6, 'x', false);
      holes.position.set(0, 2.05, sg.thick / 2 - 0.2);
      oldWall.add(holes);
      out.ruin.push(piece(oldWall, mid, sg.at, base, 3));
      const newWall = plasteredWall(len, 2.6, sg.thick, 'x');
      const ends = poleHoles(len - 0.6, 'x', true);
      ends.position.set(0, 2.05, 0.3);
      newWall.add(ends);
      out.built.push(piece(newWall, mid, sg.at, base, 3.2));
    } else segPieces(sg, base, 2.6, 1.3, 600 + i * 7, out);
  });
  for (const hse of TOWN.houses) {
    const roof = flatRoof(hse.r);
    out.built.push(piece(roof, (hse.r.x0 + hse.r.x1) / 2, (hse.r.z0 + hse.r.z1) / 2, base + 2.7, 3.2));
    roofs.push({ area: hse.r, obj: roof, past: true });
  }
  // The market stalls of 1331.
  const stalls: Array<[number, number, number, 'fish' | 'poles' | 'bowls' | 'cloth', number]> = [
    [PLACES.rehema.x, PLACES.rehema.z - 1.3, C.teal, 'fish', 0],
    [PLACES.juma.x, PLACES.juma.z + 1.4, C.yellow, 'poles', Math.PI],
    [PLACES.salim.x, PLACES.salim.z - 1.3, C.purple, 'bowls', 0],
    [-25.5, -20.8, C.red, 'cloth', Math.PI],
  ];
  stalls.forEach(([x, z, roof, goods, ry], i) => {
    const st = stall(roof, goods, 700 + i);
    st.rotation.y = ry;
    out.built.push(piece(st, x, z, base, 2.4));
  });
  // Grass and a few fallen blocks in the square today.
  for (const [x, z] of [
    [-26, -22],
    [-16, -21],
  ])
    out.ruin.push(piece(rubble(Math.round(-x * 13 - z), 0.9), x, z, base, 1.2));
  void scene;
}

/** Husuni Kubwa: walls, storerooms with roofs, the pool, and the unfinished east wing. */
function palace(out: { ruin: Piece[]; built: Piece[] }, roofs: World['roofs']): void {
  const base = CLIFF;
  palaceSegs().forEach((sg, i) => {
    const outer = sg.thick >= 0.5;
    segPieces(sg, base, outer ? 3.4 : 3.0, outer ? 2.0 : 1.9, 800 + i * 9, out);
  });
  // The storerooms keep part of their old vaulted roof today; in 1331 they have flat roofs.
  const st = PALACE.stores;
  const cx = (st.x0 + st.x1) / 2;
  const cz = (st.z0 + st.z1) / 2;
  const oldVaults = new THREE.Group();
  const newVaults = new THREE.Group();
  for (let i = 0; i < 5; i++) {
    const x0 = i === 0 ? st.x0 : PALACE.dividers[i - 1];
    const x1 = i === 4 ? st.x1 : PALACE.dividers[i];
    const mid = (x0 + x1) / 2 - cx;
    if (i !== 3) {
      const v = vault(x1 - x0, 1.0, 'x', true);
      v.position.set(mid, 0, 0);
      oldVaults.add(v);
    }
    const nv = vault(x1 - x0, 1.0, 'x');
    nv.position.set(mid, 0, 0);
    newVaults.add(nv);
  }
  const oldSlab = new THREE.Mesh(new THREE.BoxGeometry(st.x1 - st.x0, 0.2, st.z1 - st.z0), mat(C.coralOld));
  oldSlab.position.y = -0.1;
  oldVaults.add(oldSlab);
  const newSlab = new THREE.Mesh(new THREE.BoxGeometry(st.x1 - st.x0 + 0.4, 0.22, st.z1 - st.z0 + 0.4), mat(C.plasterShade));
  newSlab.position.y = -0.1;
  newVaults.add(newSlab);
  out.ruin.push(piece(oldVaults, cx, cz, base + 1.95, 3));
  out.built.push(piece(newVaults, cx, cz, base + 3.05, 4));
  roofs.push({ area: st, obj: oldVaults, past: false });
  roofs.push({ area: st, obj: newVaults, past: true });
  // The pool: dry today, full in 1331.
  const pl = PALACE.pool;
  out.ruin.push(piece(octPool(pl.r, false), pl.x, pl.z, base - 0.02, 1));
  out.built.push(piece(octPool(pl.r, true), pl.x, pl.z, base - 0.02, 1));
  // Coral blocks waiting by the east wing in 1331.
  out.built.push(piece(blockPile(910), 60, -2, base, 1));
  out.built.push(piece(blockPile(911), 56, -7.6, base, 1));
  out.ruin.push(piece(rubble(912, 1.1), 46, -1.5, base, 1.2));
}

/**
 * Songo Mnara: a low town wall, a family house with a stepped court and
 * long rooms, the palace, three of the mosques, and the outlines of
 * earth-and-wood houses that left only low rubble.
 */
function songo(out: { ruin: Piece[]; built: Piece[] }, roofs: World['roofs']): void {
  const base = SONGO.top - 0.02;
  songoSegs().forEach((sg, i) => {
    let n = 0;
    for (const [a, b] of wallRuns(sg.from - sg.thick / 2, sg.to + sg.thick / 2, sg.gaps)) {
      const len = b - a;
      const mid = (a + b) / 2;
      const x = sg.axis === 'x' ? mid : sg.at;
      const z = sg.axis === 'x' ? sg.at : mid;
      const seed = 1200 + i * 11 + n++;
      // The town wall is low in both times; houses and mosques stand taller in the past.
      const tall = sg.low ? 1.4 : 2.6;
      const left = sg.low ? 0.7 : 1.5;
      out.built.push(piece(plasteredWall(len, tall, sg.thick, sg.axis), x, z, base, tall + 0.6));
      out.ruin.push(piece(brokenWall(len, left, sg.thick, sg.axis, seed), x, z, base, left + 0.4));
    }
  });
  for (const r of [SONGO.house, SONGO.palace, ...SONGO.mosques]) {
    const roof = flatRoof(r);
    out.built.push(piece(roof, (r.x0 + r.x1) / 2, (r.z0 + r.z1) / 2, base + 2.7, 3.2));
    roofs.push({ area: r, obj: roof, past: true });
  }
  // The stepped court: low steps down from the door, in both times.
  const h0 = SONGO.house;
  for (const t of [0, 1]) {
    const steps = new THREE.Group();
    for (let i = 0; i < 3; i++) {
      const st = new THREE.Mesh(new THREE.BoxGeometry(2.4, 0.08, 0.32), mat(t ? C.plaster : C.coralOld));
      st.position.set(0, 0.04 + (2 - i) * 0.07, i * 0.34);
      st.receiveShadow = true;
      steps.add(st);
    }
    (t ? out.built : out.ruin).push(piece(steps, (h0.x0 + h0.x1) / 2 + 2.6, h0.z0 + 0.5, base, 0.6));
  }
  // The niches in the main room's east wall: empty today, with bowls in the past.
  out.ruin.push(piece(nicheWall(false), h0.x1 - 0.24, 55.8, base, 2));
  out.built.push(piece(nicheWall(true), h0.x1 - 0.24, 55.8, base, 2.6));
  // Earth-and-wood houses outside the wall: only low mounds are left today.
  SONGO.huts.forEach((u, i) => {
    out.ruin.push(piece(rubble(1310 + i, 0.9), u.x, u.z, base, 1));
    out.built.push(piece(hut(1320 + i), u.x, u.z, base, 2.4));
  });
}

export function buildWorld(lp: Host, opts: { low?: boolean } = {}): World {
  const low = !!opts.low;
  const scene = lp.scene;
  scene.add(ground(low));
  const sea = seaMesh();
  scene.add(sea);

  const pieces = { ruin: [] as Piece[], built: [] as Piece[] };
  const roofs: World['roofs'] = [];
  mosque(pieces, low, roofs);
  beachHouse(pieces, roofs);
  town(scene, pieces, roofs, low);
  palace(pieces, roofs);
  songo(pieces, roofs);

  // Palms along the top of the beach, mangroves at the water's edge on the west, grass up the hill.
  const r = rand(11);
  for (let i = 0; i < (low ? 10 : 18); i++) {
    const x = -28 + i * 3.1 + (r() - 0.5) * 1.5;
    if (Math.abs(x - 0.5) < 2.5 || (x > 9 && x < 14)) continue;
    const z = shoreZ(x) - 3.5 - r() * 4;
    const p = palm(100 + i, 3.6 + r() * 1.4);
    p.position.set(x, at(x, z), z);
    scene.add(p);
  }
  for (let i = 0; i < (low ? 5 : 9); i++) {
    // West of the harbor, and between the harbor and the landing beach.
    const x = i < 4 ? -31.5 + i * 1.3 + r() * 0.5 : -15 + (i - 4) * 1.6 + r() * 0.5;
    const z = shoreZ(x) + 0.6 + r() * 1.2;
    const m = mangrove(200 + i);
    m.position.set(x, at(x, z), z);
    scene.add(m);
  }
  if (!low)
    for (let i = 0; i < 70; i++) {
      const x = MIN_X + 4 + r() * (MAX_X - MIN_X - 8);
      const z = MIN_Z + 4 + r() * 32;
      const plat = MOSQUE.platform;
      if (x > plat.x0 - 0.5 && x < plat.x1 + 0.5 && z > plat.z0 - 0.5 && z < plat.z1 + 0.5) continue;
      const t = grassTuft(300 + i, r() < 0.5 ? C.grass : C.grassDark);
      t.position.set(x, at(x, z), z);
      scene.add(t);
    }

  // Palms on the headland and around the town.
  for (const [x, z, sd] of [
    [42, -20, 1],
    [66, -12, 2],
    [64, 1, 3],
    [41, -2, 4],
    [-30, -9, 5],
    [-11, -33, 6],
    [-30.5, -26, 7],
  ]) {
    const p = palm(150 + sd, 3.8 + (sd % 3) * 0.5);
    p.position.set(x, at(x, z), z);
    scene.add(p);
  }

  // Palms on Songo Mnara.
  for (const [x, z, sd] of [
    [-19, 56.5, 1],
    [-6, 44.5, 2],
    [19.5, 59, 3],
    [6, 68.5, 4],
    [-13.2, 64, 5],
  ]) {
    const p = palm(170 + sd, 3.6 + (sd % 3) * 0.4);
    p.position.set(x, at(x, z), z);
    scene.add(p);
  }

  // The piers, the half-built boat on the harbor beach, and the wind flag.
  const harborPier = pier(HARBOR.pier.z1 - HARBOR.pier.z0, HARBOR.pier.x1 - HARBOR.pier.x0, 'z');
  harborPier.position.set((HARBOR.pier.x0 + HARBOR.pier.x1) / 2, PIER_TOP - 0.04, (HARBOR.pier.z0 + HARBOR.pier.z1) / 2);
  scene.add(harborPier);
  const songoPier = pier(SONGO.pier.z1 - SONGO.pier.z0, SONGO.pier.x1 - SONGO.pier.x0, 'z');
  songoPier.position.set((SONGO.pier.x0 + SONGO.pier.x1) / 2, PIER_TOP - 0.04, (SONGO.pier.z0 + SONGO.pier.z1) / 2);
  scene.add(songoPier);
  const flag = windFlag();
  flag.position.set(HARBOR.pier.x1 + 0.08, PIER_TOP, HARBOR.flagZ);
  scene.add(flag);
  const ferry = dhow(0.75);
  ferry.position.set(PLACES.harborBoat.x, SEA_HIGH - 0.15, PLACES.harborBoat.z);
  scene.add(ferry);
  const museum = new THREE.Group();
  for (let i = 0; i < 3; i++) {
    const c = museumCase(1400 + i);
    const x = PLACES.museum.x + 1.4 + i * 1.6;
    const z = PLACES.museum.z - 1.6;
    c.position.set(x, at(x, z), z);
    museum.add(c);
  }
  museum.visible = false;
  scene.add(museum);

  // The thicket over the palace road.
  const thicket: THREE.Object3D[] = [];
  for (let z = MIN_Z + 1; z < shoreZ((THICKET.x0 + THICKET.x1) / 2); z += 1.3) {
    const x = (THICKET.x0 + THICKET.x1) / 2 + Math.sin(z * 1.7) * 0.3;
    const b = thornBush(1000 + Math.round(z * 10));
    b.position.set(x, at(x, z), z);
    b.scale.setScalar(z > -10 && z < -4 ? 1.2 : 1);
    scene.add(b);
    thicket.push(b);
  }

  // The clue props.
  const spots = spotsFor();
  const spot = (id: string) => spots.find((s) => s.id === id)!;
  const place = (o: THREE.Object3D, x: number, z: number, ry = 0) => {
    o.position.set(x, at(x, z), z);
    o.rotation.y = ry;
    scene.add(o);
  };
  place(coralBlock(4), spot('coral').x, spot('coral').z, 0.4);
  place(coralBlock(5), spot('coral').x + 0.8, spot('coral').z - 0.5, -0.3);
  place(limeKiln(), spot('lime').x, spot('lime').z);
  place(sherd(), spot('bowl').x, spot('bowl').z, 1.1);
  place(tidePost(), spot('tide').x, spot('tide').z - 0.6, 0);
  place(tidePost(), spot('tide2').x, spot('tide2').z - 0.6, 0);
  place(boatFrame(), spot('boat').x - 0.6, spot('boat').z - 0.2, 1.3);
  const mounds = new Map<string, THREE.Object3D>();
  for (const id of ['coin', 'bead', 'cache']) {
    const m = digMound(id === 'coin' ? 31 : id === 'bead' ? 32 : 33);
    place(m, spot(id).x, spot(id).z, 0.6);
    mounds.set(id, m);
  }
  // The flat rocks out to the reef, and the reef itself.
  for (let i = 0; i <= 6; i++) {
    const t = i / 6;
    const x = ROCKS.from.x + (ROCKS.to.x - ROCKS.from.x) * t;
    const z = ROCKS.from.z + (ROCKS.to.z - ROCKS.from.z) * t;
    const fr = flatRock(400 + i);
    fr.position.set(x, ROCKS.top, z);
    fr.scale.set(1.6, 1, 1.6);
    scene.add(fr);
  }
  for (let i = 0; i < (low ? 14 : 26); i++) {
    const a = r() * Math.PI * 2;
    const d = Math.sqrt(r()) * (REEF.r - 0.4);
    const x = REEF.x + Math.cos(a) * d;
    const z = REEF.z + Math.sin(a) * d;
    if (Math.hypot(x - REEF.x, z - REEF.z) < 0.9) continue;
    const c = reefCoral(500 + i);
    c.position.set(x, at(x, z), z);
    scene.add(c);
  }
  // The boat at the landing.
  const boat = dhow(0.7);
  boat.position.set(-1.6, SEA_HIGH - 0.15, 11.6);
  boat.rotation.y = 0.3;
  scene.add(boat);
  // In 1331, bigger dhows ride at anchor in the bay.
  for (const [x, z, ry, s] of [
    [-14, 22, 1.2, 1.4],
    [6, 24, -0.6, 1.6],
    [54, 14, 0.4, 1.3],
    [-27.5, 13.5, -0.3, 1.2],
    [-18, 15, 0.9, 1.3],
    [5.5, 39.5, 1.4, 1.1],
  ]) {
    const d = dhow(s);
    d.rotation.y = ry;
    pieces.built.push({ obj: d, x, z, baseY: SEA_HIGH - 0.25, depth: 5 });
    d.position.set(x, SEA_HIGH - 0.25, z);
  }

  for (const p of [...pieces.ruin, ...pieces.built]) scene.add(p.obj);

  // Sparkles over every clue.
  const sparkles = new Map<string, THREE.Object3D>();
  for (const s of spots) {
    if (s.id === 'tide' || s.id === 'tide2' || s.id === 'thicket' || s.id === 'sail' || s.id === 'sailBack') continue;
    const sp = sparkle();
    sp.position.set(s.x, s.y + (s.id === 'dome' ? 0.6 : s.id === 'poles' ? 1.4 : 0), s.z);
    scene.add(sp);
    sparkles.set(s.id, sp);
  }

  let seaGoal = SEA_HIGH;
  const showTime = (past: boolean) => {
    for (const p of pieces.ruin) {
      p.obj.visible = !past;
      p.obj.position.y = p.baseY;
    }
    for (const p of pieces.built) {
      p.obj.visible = past;
      p.obj.position.y = p.baseY;
    }
  };
  showTime(false);

  return {
    sea,
    setSea(level: number) {
      seaGoal = level;
    },
    ruin: pieces.ruin,
    built: pieces.built,
    spots,
    sparkles,
    roofs,
    thicket,
    mounds,
    ferry,
    museum,
    flag,
    showTime,
    applyLens(t, from, toPast, reduced) {
      const move = (p: Piece, k: number) => {
        p.obj.visible = k > 0.002;
        p.obj.position.y = p.baseY - (1 - k) * p.depth;
      };
      for (const p of pieces.ruin) move(p, lensPiece(t, Math.hypot(p.x - from.x, p.z - from.z), toPast, reduced).ruin);
      for (const p of pieces.built) move(p, lensPiece(t, Math.hypot(p.x - from.x, p.z - from.z), toPast, reduced).built);
    },
    update(dt, t) {
      // The sea eases to its level and rocks very gently.
      const y = sea.position.y + (seaGoal - sea.position.y) * Math.min(1, dt * 1.6);
      sea.position.y = y + Math.sin(t * 0.9) * 0.004;
      boat.position.y = sea.position.y - 0.15 + Math.sin(t * 1.3) * 0.03;
      boat.rotation.z = Math.sin(t * 1.1) * 0.03;
      const cloth = flag.children[1];
      if (cloth) cloth.scale.x = 0.85 + Math.sin(t * 5) * 0.15;
      for (const sp of sparkles.values()) {
        const gem = sp.getObjectByName('gem');
        if (gem) {
          gem.rotation.y = t * 1.6;
          gem.position.y = Math.sin(t * 2.4) * 0.08;
        }
        const ring = sp.getObjectByName('ring');
        if (ring) ring.scale.setScalar(1 + Math.sin(t * 2.4) * 0.08);
      }
    },
  };
}
