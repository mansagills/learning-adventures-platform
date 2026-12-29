import * as THREE from 'three';
import type { LowpolyRenderer } from '../../kit/render/lowpolyRenderer';
import { settings } from '../../kit/systems/settings';
import { BRIDGE, BUILDINGS, CAMPFIRE, creekX, DECOR_SPOTS, DESK, DOCK, groundHeight, landHeight, LIGHTHOUSE, MAX_X, MAX_Z, MIN_X, MIN_Z, PLACES, POSTS, TREE, WINDMILL, type Rect } from './island';
import * as M from './models';
import { bridgeFixed, done, growth, jobState, type SiSave } from './progress';
import type { RequestId } from './requests';

/**
 * Builds the island in the 3D scene and keeps its moving parts moving (the
 * sea, the smoke, the windmill, the lighthouse beam, the campfire, the
 * fireworks). `apply(save)` shows what the player's writing has changed:
 * every finished piece puts the child's own words somewhere on the island.
 */

/** Where each finished piece is shown on the island (the recipe, the note, the brother's letter and the festival story have their own places). */
export const BOARDS: Partial<Record<RequestId, { x: number; z: number; ry: number; kind: 'sign' | 'board' | 'plaque' }>> = {
  sign: { ...PLACES.sign, ry: -0.25, kind: 'sign' },
  tideSign: { ...PLACES.tideSign, ry: -1.2, kind: 'sign' },
  menu: { x: 3.6, z: 4.8, ry: 0.3, kind: 'board' },
  mailboat: { x: -6.4, z: 8.4, ry: 0, kind: 'board' },
  castle: { x: -4.4, z: 13.6, ry: 0.2, kind: 'sign' },
  welcome: { x: 8, z: -7.6, ry: 0.2, kind: 'board' },
  playground: { x: -16.6, z: 4, ry: 0.8, kind: 'board' },
  windmill: { x: 13.4, z: -5.4, ry: -0.4, kind: 'board' },
  goat: { x: -16.4, z: -0.8, ry: 1.2, kind: 'board' },
  bedtime: { x: -5.8, z: -9.2, ry: 0.6, kind: 'board' },
  shell: { x: 13, z: -0.6, ry: -0.5, kind: 'sign' },
  history: { ...PLACES.plaque, ry: 0.2, kind: 'plaque' },
  program: { x: 2.4, z: 12.6, ry: 0, kind: 'board' },
  cheer: { x: -2.2, z: 6.4, ry: 0.3, kind: 'board' },
};

export interface World {
  bakery: M.Bakery;
  lighthouse: M.Lighthouse;
  fire: M.Campfire;
  bird: M.Bird;
  marker: THREE.Mesh;
  /** Ids of the boards showing writing right now (for "Read it"). */
  shown: Set<RequestId>;
  apply(save: SiSave): void;
  setFestival(on: boolean): void;
  update(dt: number, t: number): void;
}

const center = (r: Rect) => ({ x: (r.x0 + r.x1) / 2, z: (r.z0 + r.z1) / 2, w: r.x1 - r.x0, d: r.z1 - r.z0 });

export function buildWorld(lp: LowpolyRenderer, opts: { low?: boolean } = {}): World {
  const scene = lp.scene;
  const place = <T extends THREE.Object3D>(obj: T, x: number, z: number, ry = 0, y?: number): T => {
    obj.position.set(x, y ?? groundHeight(x, z), z);
    obj.rotation.y = ry;
    scene.add(obj);
    return obj;
  };

  // Ground and sea.
  scene.add(M.terrain(landHeight, MIN_X - 8, MAX_X + 8, MIN_Z - 8, MAX_Z + 8, opts.low ? 1.1 : 0.75));
  const water = M.sea(240);
  water.position.y = 0.02;
  scene.add(water);
  scene.add(M.dock(DOCK.x0, DOCK.x1, DOCK.z0, DOCK.z1, DOCK.top));
  const boat = place(M.ferry(), PLACES.ferry.x, PLACES.ferry.z, 0, 0.02);
  const fixedBridge = place(M.bridge(3.6, 2.6, BRIDGE.top), creekX(0), 0, 0, 0);
  const oldBridge = place(M.brokenBridge(3.6, 2.6, BRIDGE.top), creekX(0), 0, 0, 0);

  // Buildings.
  const post = center(BUILDINGS.post);
  place(M.postOffice(post.w, post.d), post.x, post.z);
  const bk = center(BUILDINGS.bakery);
  const bakery = M.bakery(bk.w, bk.d);
  place(bakery.group, bk.x, bk.z);
  const hs = center(BUILDINGS.house);
  place(M.house(hs.w, hs.d, M.C.mint, M.C.roofTeal, { door: M.C.coral }), hs.x, hs.z);
  place(M.mailbox(), hs.x + hs.w / 2 + 0.5, BUILDINGS.house.z1 + 0.8);
  const basket = place(M.basket(), PLACES.porch.x, PLACES.porch.z - 0.4);
  const lighthouse = M.lighthouse();
  place(lighthouse.group, LIGHTHOUSE.x, LIGHTHOUSE.z);
  const ws = center(BUILDINGS.workshop);
  const workshop = place(M.workshop(ws.w, ws.d), ws.x, ws.z);
  const mill = M.windmill();
  place(mill.group, WINDMILL.x, WINDMILL.z, -0.5);
  const bn = center(BUILDINGS.barn);
  place(M.barn(bn.w, bn.d), bn.x, bn.z, 0);
  const ht = center(BUILDINGS.hut);
  place(M.hut(ht.w, ht.d), ht.x, ht.z);

  // The village middle.
  place(M.roundTree(3, 1.5), TREE.x, TREE.z);
  place(M.writingDesk(), DESK.x, DESK.z, Math.PI);
  const fire = M.campfire();
  place(fire.group, CAMPFIRE.x, CAMPFIRE.z);

  // Gully and his perch.
  const bird = M.gully();
  const perchTop = 0.9;
  const pole = new THREE.Mesh(new THREE.CylinderGeometry(0.16, 0.2, perchTop, 7), new THREE.MeshStandardMaterial({ color: M.C.post, flatShading: true }));
  pole.castShadow = true;
  pole.position.set(PLACES.gully.x, groundHeight(PLACES.gully.x, PLACES.gully.z) + perchTop / 2, PLACES.gully.z);
  scene.add(pole);
  place(bird.group, PLACES.gully.x, PLACES.gully.z, 0.3, groundHeight(PLACES.gully.x, PLACES.gully.z) + perchTop);

  // Trees and rocks.
  POSTS.forEach((p, i) => {
    if (p.kind === 'palm') place(M.palm(10 + i, 2.8 + (i % 3) * 0.4), p.x, p.z, i);
    else if (p.kind === 'tree') place(M.roundTree(20 + i, i > 8 ? 1.1 : 0.9), p.x, p.z, i);
    else if (p.kind === 'rock') place(M.rock(30 + i, p.r * 1.2), p.x, p.z, i, Math.max(-0.2, landHeight(p.x, p.z)));
  });
  const flowerSpots: Array<[number, number]> = [
    [-4, 1],
    [3, 6.5],
    [-2.5, -4],
    [5, -5],
    [-9, 1],
    [9, 4.5],
    [-18, -7],
    [-15.5, 2.5],
    [10, -5],
  ];
  flowerSpots.forEach(([x, z], i) => place(M.flowers(40 + i), x, z));

  // Boards that show the child's writing.
  const boards = new Map<RequestId, M.SignPost>();
  for (const [id, b] of Object.entries(BOARDS) as Array<[RequestId, NonNullable<(typeof BOARDS)[RequestId]>]>) {
    const sp = b.kind === 'plaque' ? M.plaque() : b.kind === 'board' ? M.noticeBoard() : M.signPost();
    place(sp.group, b.x, b.z, b.ry);
    boards.set(id, sp);
  }

  // Things the days bring.
  const cafe = place(M.cafeTables(), 4.2, 6.6);
  const castle = place(M.sandcastle(), PLACES.castle.x, PLACES.castle.z, 0.3);
  const kenjiBoxes = place(M.boxes(), PLACES.kenjiDock.x + 0.9, PLACES.kenjiDock.z - 0.6);
  const play = place(M.playground(), PLACES.playground.x, PLACES.playground.z, 0.5);
  const pepper = place(M.goat(), PLACES.goat.x, PLACES.goat.z, 0.8);
  const shells = place(M.shelf(), PLACES.shelf.x, PLACES.shelf.z, -0.4);
  const tevitaBoat = place(M.rowboat(M.C.roofBlue), -3.2, 24, 0.1, 0.02);
  const decorObjs = new Map<string, THREE.Object3D>();
  for (const [id, s] of Object.entries(DECOR_SPOTS)) decorObjs.set(id, place(M.decor(id), s.x, s.z, s.ry));

  // The festival.
  const festival = new THREE.Group();
  const lanternLines: Array<[number, number, number, number]> = [
    [1.5, 10, 1.5, 6],
    [-1, -3, 1.6, -7],
    [-5, -6, -1.5, -8],
    [2.5, -9.5, 0.5, -11.5],
  ];
  for (const [x0, z0, x1, z1] of lanternLines) {
    const len = Math.hypot(x1 - x0, z1 - z0);
    const l = M.lanterns(len);
    l.position.set((x0 + x1) / 2, groundHeight((x0 + x1) / 2, (z0 + z1) / 2), (z0 + z1) / 2);
    l.rotation.y = -Math.atan2(z1 - z0, x1 - x0);
    festival.add(l);
  }
  const bunt = M.bunting(5);
  bunt.position.set(bk.x, 0.3, BUILDINGS.bakery.z1 + 0.4);
  festival.add(bunt);
  const bunt2 = M.bunting(4);
  bunt2.position.set(post.x, 0.3, BUILDINGS.post.z1 + 0.4);
  festival.add(bunt2);
  scene.add(festival);
  const crowd: M.Person[] = [];
  const crowdSpots: Array<[number, number]> = [
    [-6, -6.6],
    [-1.2, -7.2],
    [-5.4, -10.8],
    [-1.4, -10.6],
    [-6.2, -8.6],
    [-0.8, -9],
  ];
  crowdSpots.forEach(([x, z], i) => {
    const p = M.visitor(i);
    place(p.group, x, z, Math.atan2(CAMPFIRE.x - x, CAMPFIRE.z - z));
    crowd.push(p);
  });
  const tevita = M.tevita();
  place(tevita.group, -4.4, -6.2, Math.PI);
  const sparks = M.fireworks();
  scene.add(sparks.group);

  // A soft ring that shows where to go next.
  const marker = new THREE.Mesh(new THREE.TorusGeometry(0.7, 0.06, 6, 40), new THREE.MeshBasicMaterial({ color: 0xfff2a8, transparent: true, opacity: 0.8 }));
  marker.rotation.x = Math.PI / 2;
  scene.add(marker);

  const shown = new Set<RequestId>();
  let festivalOn = false;
  let smokeT = 0;
  const world: World = {
    bakery,
    lighthouse,
    fire,
    bird,
    marker,
    shown,
    apply(s) {
      shown.clear();
      for (const [id, sp] of boards) {
        const lines = done(s, id) ? s.pieces[id]?.lines : null;
        sp.setText(lines ?? null);
        sp.group.visible = !!lines || id === 'sign' || id === 'tideSign';
        if (lines) shown.add(id);
      }
      const open = done(s, 'recipe');
      bakery.smoke.visible = open;
      bakery.setCard(open && s.pieces.recipe ? ['Sunrise Rolls', ...s.pieces.recipe.lines] : null);
      if (open) shown.add('recipe');
      lighthouse.note.visible = done(s, 'note');
      basket.visible = !done(s, 'note');
      cafe.visible = done(s, 'menu');
      castle.visible = done(s, 'castle');
      kenjiBoxes.visible = s.day === 3 && jobState(s, 'welcome') !== 'done';
      workshop.visible = s.day >= 3;
      mill.group.visible = s.day >= 4;
      mill.setRunning(done(s, 'windmill'));
      fixedBridge.visible = bridgeFixed(s);
      oldBridge.visible = !bridgeFixed(s);
      play.visible = done(s, 'playground');
      pepper.visible = done(s, 'goat');
      shells.visible = done(s, 'shell');
      tevitaBoat.visible = s.day >= 6 && done(s, 'brother');
      for (const [id, obj] of decorObjs) obj.visible = s.decor.includes(id);
      festival.visible = growth(s) >= 3 || done(s, 'program');
    },
    setFestival(on) {
      festivalOn = on;
      for (const p of crowd) p.group.visible = on;
      tevita.group.visible = on;
      sparks.group.visible = on;
    },
    update(dt, t) {
      const calm = settings.reducedMotion;
      water.position.y = 0.02 + (calm ? 0 : Math.sin(t * 0.8) * 0.025);
      boat.position.y = 0.02 + (calm ? 0 : Math.sin(t * 1.1) * 0.05);
      boat.rotation.z = calm ? 0 : Math.sin(t * 0.9) * 0.02;
      marker.scale.setScalar(calm ? 1 : 1 + Math.sin(t * 3) * 0.08);
      if (bakery.smoke.visible) {
        smokeT += dt;
        for (const puff of bakery.smoke.children) {
          const k = (smokeT * 0.35 + (puff.userData.i as number) / 6) % 1;
          puff.position.set(Math.sin(k * 6 + (puff.userData.i as number)) * 0.2, k * 2.2, 0);
          puff.scale.setScalar(0.6 + k * 1.4);
        }
      }
      if (mill.blades.userData.on) mill.blades.rotation.z += dt * (calm ? 0.4 : 1.6);
      if (lighthouse.beam.visible) lighthouse.beam.rotation.y = calm ? 0.6 : t * 0.6;
      if (fire.flame.visible) {
        fire.flame.scale.set(1, calm ? 1 : 1 + Math.sin(t * 9) * 0.12, 1);
        fire.light.intensity = calm ? 6 : 5.5 + Math.sin(t * 7) * 0.8;
      }
      if (festivalOn) {
        crowd.forEach((p, i) => M.walkPose(p, 0, false, t + i));
        M.walkPose(tevita, 0, false, t + 3);
      }
      sparks.update(dt, calm);
    },
  };
  world.setFestival(false);
  return world;
}
