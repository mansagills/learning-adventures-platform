import { h } from '../ui/dom';

/**
 * A thumb joystick for touch screens (made for Lost City Quest): put a thumb
 * anywhere on the base and slide; the knob follows and `onMove` gets a
 * direction from -1 to 1 on each axis (x right, y down), with a small dead
 * zone so a resting thumb does not walk. Letting go stops.
 *
 * `stickValue` is the plain math, so it can be tested without a screen.
 */
export function stickValue(dx: number, dy: number, radius: number, dead = 0.18): { x: number; y: number } {
  const d = Math.hypot(dx, dy);
  if (d < 1e-6) return { x: 0, y: 0 };
  const amount = Math.min(1, d / radius);
  if (amount < dead) return { x: 0, y: 0 };
  // Rescale so movement starts gently just past the dead zone.
  const k = (amount - dead) / (1 - dead) / d;
  return { x: dx * k, y: dy * k };
}

export class Stick {
  readonly el: HTMLElement;
  private readonly knob: HTMLElement;
  private pointer: number | null = null;
  private cx = 0;
  private cy = 0;

  constructor(
    host: HTMLElement,
    private readonly onMove: (x: number, y: number) => void,
    label = 'Walk',
  ) {
    this.knob = h('div', { class: 'stick-knob' });
    this.el = h('div', { class: 'stick', role: 'group', 'aria-label': `${label}: slide your thumb` }, this.knob);
    this.el.addEventListener('pointerdown', (e) => {
      if (this.pointer !== null) return;
      e.preventDefault();
      this.pointer = e.pointerId;
      try {
        this.el.setPointerCapture(e.pointerId);
      } catch {
        /* synthetic pointer */
      }
      const r = this.el.getBoundingClientRect();
      this.cx = r.left + r.width / 2;
      this.cy = r.top + r.height / 2;
      this.move(e.clientX, e.clientY);
    });
    this.el.addEventListener('pointermove', (e) => {
      if (e.pointerId === this.pointer) this.move(e.clientX, e.clientY);
    });
    const up = (e: PointerEvent) => {
      if (e.pointerId !== this.pointer) return;
      this.pointer = null;
      this.knob.style.transform = '';
      this.onMove(0, 0);
    };
    this.el.addEventListener('pointerup', up);
    this.el.addEventListener('pointercancel', up);
    this.el.addEventListener('lostpointercapture', up);
    host.append(this.el);
  }

  private move(x: number, y: number): void {
    const radius = this.el.clientWidth / 2 || 60;
    const dx = x - this.cx;
    const dy = y - this.cy;
    const d = Math.hypot(dx, dy);
    const k = d > radius ? radius / d : 1;
    this.knob.style.transform = `translate(${dx * k}px, ${dy * k}px)`;
    const v = stickValue(dx, dy, radius);
    this.onMove(v.x, v.y);
  }

  setVisible(v: boolean): void {
    this.el.style.display = v ? '' : 'none';
    if (!v && this.pointer !== null) {
      this.pointer = null;
      this.knob.style.transform = '';
      this.onMove(0, 0);
    }
  }
}
