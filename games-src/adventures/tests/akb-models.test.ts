import * as THREE from 'three';
import { describe, expect, it } from 'vitest';
import { buildingModel, cropStage, wonderModel, woodsTree } from '../src/games/african-kingdoms-builder/buildings';
import { PLAYABLE } from '../src/games/african-kingdoms-builder/chapters';

/** Count the triangles in a model, and check that no number in it is broken (NaN). */
function check(g: THREE.Object3D): number {
  let tris = 0;
  g.traverse((o) => {
    if (!(o instanceof THREE.Mesh)) return;
    const pos = o.geometry.getAttribute('position') as THREE.BufferAttribute;
    for (let i = 0; i < pos.array.length; i++) if (!Number.isFinite(pos.array[i])) throw new Error('NaN in a model');
    tris += pos.count / 3;
  });
  return tris;
}

describe('Kingdom Builders: every model can be built', () => {
  it('makes every building of every chapter in every season, with no broken numbers', () => {
    for (const ch of PLAYABLE)
      for (const season of ch.seasons) {
        const stage = cropStage(ch, season.id);
        for (const b of ch.buildings) {
          const g = buildingModel(ch.id, b.id, 7, stage);
          const tris = check(g);
          expect(tris, `${ch.id} ${b.id}`).toBeGreaterThan(4);
          expect(tris, `${ch.id} ${b.id} stays low-poly`).toBeLessThan(6000);
        }
      }
  });

  it('raises each great work from nothing to finished, and keeps every tree simple', () => {
    for (const ch of PLAYABLE) {
      let last = -1;
      for (let p = 0; p <= ch.wonder.levels; p += 0.5) {
        const tris = check(wonderModel(ch.id, p, ch.wonder.levels));
        expect(tris, `${ch.id} wonder at ${p}`).toBeLessThan(30000);
        if (p === ch.wonder.levels) expect(tris).toBeGreaterThan(last);
        last = Math.max(last, p === 0 ? tris : last);
      }
      expect(check(woodsTree(ch.id, 5))).toBeLessThan(400);
    }
  });
});
