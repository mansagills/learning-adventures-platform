import * as THREE from 'three';
import type { LowpolyRenderer } from '../../kit/render/lowpolyRenderer';
import { settings } from '../../kit/systems/settings';
import { BUILDINGS, CAMPFIRE, DESK, DOCK, groundHeight, landHeight, LIGHTHOUSE, MAX_X, MAX_Z, MIN_X, MIN_Z, PLACES, POSTS, TREE, type Rect } from './island';
import * as M from './models';

/**
 * Builds the Welcome Dock in the 3D scene and keeps its moving parts moving
 * (the sea, the bakery's smoke, the lighthouse beam, the campfire). The
 * island's changes (the sign, the open bakery, the note, the lit
 * lighthouse) are switched on by `play.ts` as the story goes.
 */

export interface World {
  sign: M.SignPost;
  bakery: M.Bakery;
  lighthouse: M.Lighthouse;
  fire: M.Campfire;
  bird: M.Bird;
  basket: THREE.Object3D;
  /** Glow rings that show where to go next. */
  marker: THREE.Mesh;
  update(dt: number, t: number): void;
}

const center = (r: Rect) => ({ x: (r.x0 + r.x1) / 2, z: (r.z0 + r.z1) / 2, w: r.x1 - r.x0, d: r.z1 - r.z0 });

export function buildWorld(lp: LowpolyRenderer, opts: { low?: boolean } = {}): World {
  const scene = lp.scene;
  const place = (obj: THREE.Object3D, x: number, z: number, ry = 0, y?: number) => {
    obj.position.set(x, y ?? groundHeight(x, z), z);
    obj.rotation.y = ry;
    scene.add(obj);
    return obj;
  };

  // Ground and sea.
  scene.add(M.terrain(landHeight, MIN_X - 6, MAX_X + 6, MIN_Z - 6, MAX_Z + 6, opts.low ? 1 : 0.75));
  const water = M.sea(200);
  water.position.y = 0.02;
  scene.add(water);
  scene.add(M.dock(DOCK.x0, DOCK.x1, DOCK.z0, DOCK.z1, DOCK.top));
  const boat = place(M.ferry(), PLACES.ferry.x, PLACES.ferry.z, 0, 0.02);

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

  // The village middle: the big tree and the Writing Desk.
  place(M.roundTree(3, 1.5), TREE.x, TREE.z);
  place(M.writingDesk(), DESK.x, DESK.z, Math.PI);
  const fire = M.campfire();
  place(fire.group, CAMPFIRE.x, CAMPFIRE.z);

  // The dock sign, Gully's perch and Gully.
  const sign = M.signPost();
  place(sign.group, PLACES.sign.x, PLACES.sign.z, -0.25);
  const bird = M.gully();
  const perchTop = 0.9;
  scene.add(
    (() => {
      const g = new THREE.Group();
      const pole = new THREE.Mesh(new THREE.CylinderGeometry(0.16, 0.2, perchTop, 7), new THREE.MeshStandardMaterial({ color: M.C.post, flatShading: true }));
      pole.position.y = perchTop / 2;
      pole.castShadow = true;
      g.add(pole);
      g.position.set(PLACES.gully.x, groundHeight(PLACES.gully.x, PLACES.gully.z), PLACES.gully.z);
      return g;
    })(),
  );
  place(bird.group, PLACES.gully.x, PLACES.gully.z, 0.3, groundHeight(PLACES.gully.x, PLACES.gully.z) + perchTop);

  // Trees, rocks and flowers.
  POSTS.slice(1, 8).forEach((p, i) => place(i % 3 === 2 ? M.roundTree(20 + i, 0.9) : M.palm(10 + i, 2.8 + (i % 3) * 0.4), p.x, p.z, i));
  const rockSpots: Array<[number, number, number]> = [
    [12.5, 2, 0.5],
    [-13.5, 4, 0.6],
    [6, 12.5, 0.4],
    [-5, 12.8, 0.45],
    [10, -9.5, 0.5],
    [-11, -9, 0.55],
    [3.5, -16.5, 0.4],
  ];
  rockSpots.forEach(([x, z, s], i) => place(M.rock(30 + i, s), x, z, i));
  const flowerSpots: Array<[number, number]> = [
    [-4, 1],
    [3, 6.5],
    [-2.5, -4],
    [5, -5],
    [-5.5, -1.5],
    [2.5, -8],
    [-9, 1],
    [9, 4.5],
  ];
  flowerSpots.forEach(([x, z], i) => place(M.flowers(40 + i), x, z));

  // A soft ring that shows where to go next.
  const marker = new THREE.Mesh(new THREE.TorusGeometry(0.7, 0.06, 6, 40), new THREE.MeshBasicMaterial({ color: 0xfff2a8, transparent: true, opacity: 0.8 }));
  marker.rotation.x = Math.PI / 2;
  scene.add(marker);

  let smokeT = 0;
  return {
    sign,
    bakery,
    lighthouse,
    fire,
    bird,
    basket,
    marker,
    update(dt, t) {
      const calm = settings.reducedMotion;
      water.position.y = 0.02 + (calm ? 0 : Math.sin(t * 0.8) * 0.025);
      boat.position.y = 0.02 + (calm ? 0 : Math.sin(t * 1.1) * 0.05);
      boat.rotation.z = calm ? 0 : Math.sin(t * 0.9) * 0.02;
      marker.scale.setScalar(calm ? 1 : 1 + Math.sin(t * 3) * 0.08);
      if (bakery.smoke.visible) {
        smokeT += dt;
        for (const puff of bakery.smoke.children) {
          const k = ((smokeT * 0.35 + (puff.userData.i as number) / 6) % 1) as number;
          puff.position.set(Math.sin(k * 6 + (puff.userData.i as number)) * 0.2, k * 2.2, 0);
          puff.scale.setScalar(0.6 + k * 1.4);
        }
      }
      if (lighthouse.beam.visible) lighthouse.beam.rotation.y = calm ? 0.6 : t * 0.6;
      if (fire.flame.visible) {
        fire.flame.scale.set(1, calm ? 1 : 1 + Math.sin(t * 9) * 0.12, 1);
        fire.light.intensity = calm ? 6 : 5.5 + Math.sin(t * 7) * 0.8;
      }
    },
  };
}
