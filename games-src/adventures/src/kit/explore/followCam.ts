import * as THREE from 'three';
import { settings } from '../systems/settings';
import { angleDiff } from './walker';

/**
 * A camera for exploring on foot (made for Lost City Quest): it sits behind
 * and a little above the walker and follows gently. The player can swing it
 * round by dragging (or with keys); when they let go and walk, it drifts
 * back behind the walker after a short pause, so kids never have to steer
 * the camera to see where they are going.
 *
 * `yaw` follows the low-poly renderer's rule: the camera sits at
 * target + (sin(yaw), ., cos(yaw)) * distance, so yaw 0 is south of the
 * target looking north. Reduced motion (and `steady`) follows more slowly,
 * sits a little higher and never swings by itself.
 */
export interface FollowOptions {
  distance?: number;
  height?: number;
  /** How high above the feet to look (the walker's chest). */
  lookHeight?: number;
  steady?: boolean;
  /** Seconds after a manual turn before the camera drifts back behind. */
  settle?: number;
}

export class FollowCam {
  yaw = 0;
  /** Extra zoom from pinch or wheel (1 = normal). */
  zoom = 1;
  private readonly look = new THREE.Vector3();
  private readonly pos = new THREE.Vector3();
  private started = false;
  private sinceManual = 99;

  constructor(
    readonly camera: THREE.PerspectiveCamera,
    readonly opts: FollowOptions = {},
  ) {}

  private get steady(): boolean {
    return !!this.opts.steady || settings.reducedMotion;
  }

  /** Swing the camera by an angle (radians), from a drag or a key. */
  swing(radians: number): void {
    this.yaw += radians;
    this.sinceManual = 0;
  }

  /** Jump straight to the right place (at the start, or after a jump in the story). */
  snap(): void {
    this.started = false;
  }

  /** Where the camera wants to be for a walker at `target` facing `facing`. */
  goal(target: THREE.Vector3): { pos: THREE.Vector3; look: THREE.Vector3 } {
    const steady = this.steady;
    const dist = (this.opts.distance ?? 6.2) * this.zoom * (steady ? 1.1 : 1);
    const height = (this.opts.height ?? 3.1) * this.zoom * (steady ? 1.15 : 1);
    const look = target.clone().add(new THREE.Vector3(0, this.opts.lookHeight ?? 1.0, 0));
    const pos = target.clone().add(new THREE.Vector3(Math.sin(this.yaw) * dist, height, Math.cos(this.yaw) * dist));
    return { pos, look };
  }

  update(dt: number, target: THREE.Vector3, facing: number, moving: boolean): void {
    this.sinceManual += dt;
    // Drift back behind the walker while walking, unless the player just turned the camera.
    if (moving && !this.steady && this.sinceManual > (this.opts.settle ?? 1.6)) {
      // Behind means opposite the way the walker faces: yaw = -facing.
      const want = -facing;
      this.yaw += angleDiff(this.yaw, want) * Math.min(1, dt * 1.4);
    }
    const g = this.goal(target);
    if (!this.started) {
      this.pos.copy(g.pos);
      this.look.copy(g.look);
      this.started = true;
    } else {
      const k = 1 - Math.exp(-dt * (this.steady ? 4 : 8));
      this.pos.lerp(g.pos, k);
      this.look.lerp(g.look, Math.min(1, k * 1.4));
    }
    this.camera.position.copy(this.pos);
    this.camera.lookAt(this.look);
  }
}
