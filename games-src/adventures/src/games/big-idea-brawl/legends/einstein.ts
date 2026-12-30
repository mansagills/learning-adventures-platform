import { buildRig, type BodyArt } from '../body';
import { fill, hatch, inked, limb, line, shaded, tone, INK } from '../ink';
import { hand, shoe, trouserShin, trouserThigh } from './common';

/**
 * Albert Einstein (1879 to 1955), drawn as people picture him in his later
 * years: a cloud of white hair, a bushy mustache, a gray knitted cardigan
 * over an open-collared shirt and baggy brown trousers. In his front hand,
 * a pocket watch glowing violet: his 1905 special relativity showed that
 * moving clocks tick slower.
 */

const SKIN = '#f0caa8';
const SKIN_SH = '#d6a487';
const HAIR = '#efece6';
const HAIR_SH = '#bfb9b1';
const SWEATER = '#6d7584';
const SHIRT = '#f4efe4';
const TROUSER = '#6e5845';
const SHOE = '#4a3326';

const sweater = (front: boolean) => (front ? SWEATER : tone(SWEATER, 0.8));

const FACE = 'M4,-498 C-2,-528 10,-556 38,-556 C56,-556 66,-542 66,-524 L68,-512 L66,-506 C72,-500 77,-494 76,-488 C76,-483 70,-482 66,-484 L66,-476 L64,-468 C62,-460 54,-455 44,-455 C32,-455 22,-462 16,-470 C8,-478 5,-488 4,-498 Z';

const face = [
  // neck and open shirt collar
  shaded('M8,-474 L30,-476 L32,-446 L10,-444 Z', SKIN, 'M8,-474 L16,-475 L17,-445 L10,-444 Z', SKIN_SH),
  // the cloud of hair, behind the face
  shaded(
    'M-6,-488 C-24,-496 -22,-520 -10,-528 C-26,-544 -10,-566 6,-560 C4,-582 28,-590 40,-576 C52,-592 78,-582 74,-564 C90,-562 90,-538 76,-532 C82,-526 78,-518 70,-518 L66,-526 C62,-540 50,-550 36,-548 C22,-546 12,-536 10,-520 C8,-508 6,-498 4,-490 Z',
    HAIR,
    'M-6,-488 C-24,-496 -22,-520 -10,-528 C-22,-540 -14,-556 -2,-558 C-6,-540 0,-520 8,-500 L4,-490 Z',
    HAIR_SH,
    4.5,
  ),
  // face: rounder and softer than Tesla's
  fill(FACE, SKIN),
  fill('M4,-498 C-2,-528 6,-546 14,-552 C10,-530 14,-508 24,-494 C34,-490 42,-486 42,-478 L36,-458 C28,-458 20,-464 16,-470 C8,-478 5,-488 4,-498 Z', SKIN_SH),
  line(FACE, 4.5),
  // ear
  inked('M22,-512 C14,-514 12,-498 16,-488 C19,-482 28,-484 29,-491 Z', SKIN, 3.5),
  line('M21,-506 C19,-502 20,-496 23,-494', 2),
  // forelock tufts over the forehead and above the ear
  inked('M14,-540 C20,-556 40,-560 56,-552 C62,-548 66,-540 66,-532 C58,-544 46,-546 38,-540 C32,-548 22,-548 14,-540 Z', HAIR, 3.5),
  inked('M6,-516 C2,-526 6,-536 14,-536 C12,-528 12,-520 14,-512 Z', HAIR, 3),
  line('M-4,-540 C4,-548 10,-552 18,-552 M-12,-512 C-6,-518 -2,-520 4,-520 M56,-570 C62,-566 66,-560 68,-554 M28,-572 C34,-566 40,-562 46,-560', 2, HAIR_SH),
  // forehead lines, bushy brows, kind eyes with bags
  line('M40,-540 C48,-542 56,-540 62,-536 M42,-533 C50,-534 56,-532 61,-529', 1.6, tone(SKIN_SH, 0.85)),
  inked('M42,-526 C48,-534 60,-534 68,-526 L64,-520 C58,-525 50,-525 45,-520 Z', HAIR, 3),
  `<path d="M51,-515 L62,-514 L60,-509 L52,-510 Z" fill="#fbf7ee" stroke="${INK}" stroke-width="2"/>`,
  `<circle cx="58" cy="-512" r="3.2" fill="${INK}"/>`,
  line('M50,-516 C54,-518 59,-518 63,-515', 3),
  line('M51,-505 C55,-502 59,-502 62,-505 M49,-500 C53,-497 58,-497 61,-499', 1.5),
  // nose line and cheek crease
  line('M66,-504 C70,-498 73,-494 72,-489', 1.6),
  line('M60,-486 C56,-480 52,-476 50,-470', 1.8, tone(SKIN_SH, 0.8)),
  // the bushy mustache
  inked('M52,-486 C58,-495 74,-495 80,-486 C81,-476 72,-471 64,-473 C58,-473 52,-477 52,-486 Z', HAIR, 3.5),
  line('M58,-484 L60,-477 M64,-486 L65,-476 M70,-486 L71,-476 M75,-484 L76,-477', 1.4, HAIR_SH),
  line('M62,-466 L70,-466', 2),
].join('');

const head = `<g transform="translate(14,-452) scale(1.12) translate(-14,452)">${face}</g>`;

const torso = [
  // knitted cardigan: soft shoulders, a rounder middle
  shaded(
    'M-30,-452 C-48,-440 -52,-396 -47,-350 C-45,-320 -45,-294 -41,-262 L-44,-244 C-14,-236 14,-236 34,-244 L33,-264 C49,-300 57,-356 55,-402 C53,-434 38,-452 20,-457 C6,-459 -16,-459 -30,-452 Z',
    SWEATER,
    'M-30,-452 C-48,-440 -52,-396 -47,-350 C-45,-320 -45,-294 -41,-262 L-44,-244 C-36,-242 -28,-240 -22,-240 L-20,-300 C-22,-360 -22,-420 -12,-456 C-18,-456 -25,-455 -30,-452 Z',
  ),
  hatch(-42, -340, 4, 26, 7, -72),
  // ribbed hem and knit texture
  line('M-42,-258 C-14,-251 14,-251 33,-258', 2.4),
  line('M-34,-256 L-34,-242 M-24,-254 L-24,-239 M-14,-253 L-14,-238 M-4,-253 L-4,-238 M6,-253 L6,-238 M16,-254 L16,-239 M26,-256 L26,-242', 1.4, tone(SWEATER, 0.6)),
  line('M-30,-420 C-26,-400 -26,-380 -30,-360 M-20,-380 C-16,-360 -16,-340 -20,-320', 1.4, tone(SWEATER, 0.75)),
  // open shirt collar in the V of the cardigan
  inked('M14,-456 L40,-451 L48,-408 L34,-384 Z', SHIRT, 3.5),
  inked('M16,-458 L30,-438 L22,-428 Z', SHIRT, 3),
  inked('M36,-452 L32,-436 L44,-432 Z', SHIRT, 3),
  line('M30,-440 L38,-392', 1.8, '#cfc7b6'),
  // cardigan front edge and buttons
  line('M12,-456 C22,-430 34,-404 40,-384 C44,-356 42,-310 34,-262', 3.4),
  `<circle cx="42" cy="-360" r="4" fill="#3a3027"/><circle cx="41" cy="-326" r="4" fill="#3a3027"/><circle cx="37" cy="-292" r="4" fill="#3a3027"/>`,
  // a pocket with the watch chain running into it
  line('M-2,-300 L22,-300 L22,-282', 2),
  line('M22,-300 C28,-310 34,-312 40,-306', 2, '#c8a24a'),
].join('');

const art: BodyArt = {
  pelvis: inked('M-32,-286 L36,-286 L38,-238 L-34,-238 Z', TROUSER, 4),
  torso,
  head,
  upperArm: (front, sx, sy) => limb(sx, sy, 19, sx, sy + 92, 15, sweater(front), -1) + line(`M${sx - 6},${sy + 40} C${sx},${sy + 46} ${sx + 6},${sy + 46} ${sx + 10},${sy + 40}`, 1.6, tone(SWEATER, 0.6)),
  foreArm: (front, ex, ey) =>
    limb(ex, ey, 15.5, ex, ey + 74, 13, sweater(front), -1) +
    inked(`M${ex - 13},${ey + 70} L${ex + 13},${ey + 70} L${ex + 12},${ey + 86} L${ex - 12},${ey + 86} Z`, sweater(front), 3.5) +
    line(`M${ex - 7},${ey + 72} L${ex - 7},${ey + 84} M${ex},${ey + 72} L${ex},${ey + 85} M${ex + 7},${ey + 72} L${ex + 7},${ey + 84}`, 1.3, tone(SWEATER, 0.6)),
  hand: (front, wx, wy) => hand(SKIN, front, wx, wy),
  thigh: (front, hx, hy) => trouserThigh(TROUSER, '#8a7258', front, hx, hy, 23),
  shin: (front, kx, ky) => trouserShin(TROUSER, '#8a7258', front, kx, ky, 17),
  foot: (front, ax, ay) => shoe(SHOE, '#2a1d16', '#9a7a62', front, ax, ay),
  prop: (wx, wy) => {
    // A pocket watch, its face glowing violet.
    const cx = wx + 4;
    const cy = wy + 40;
    let ticks = '';
    for (let k = 0; k < 12; k++) {
      const r = (k * Math.PI) / 6;
      ticks += `M${(cx + Math.sin(r) * 10).toFixed(1)},${(cy - Math.cos(r) * 10).toFixed(1)} L${(cx + Math.sin(r) * 12.5).toFixed(1)},${(cy - Math.cos(r) * 12.5).toFixed(1)} `;
    }
    return (
      `<circle cx="${cx}" cy="${cy}" r="30" fill="#d9c2ff" opacity="0.3"/>` +
      line(`M${wx - 4},${wy + 6} C${wx - 14},${wy + 22} ${wx - 10},${wy + 30} ${cx},${cy - 18}`, 2.2, '#c8a24a') +
      `<circle cx="${cx}" cy="${cy - 19}" r="3.5" fill="#e6c25e" stroke="${INK}" stroke-width="2"/>` +
      `<circle cx="${cx}" cy="${cy}" r="16" fill="#e6c25e" stroke="${INK}" stroke-width="3.5"/>` +
      `<circle cx="${cx}" cy="${cy}" r="12.5" fill="#f6f0ff" stroke="${INK}" stroke-width="1.5"/>` +
      line(ticks.trim(), 1.4, '#6b4fb8') +
      line(`M${cx},${cy} L${cx},${cy - 8} M${cx},${cy} L${cx + 6},${cy + 3}`, 2.2)
    );
  },
};

export const einsteinRig = buildRig(art);
export const EINSTEIN_GLOW = '#b48cff';
