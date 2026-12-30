import { buildRig, type BodyArt } from '../body';
import { fill, hatch, inked, limb, line, shaded, tone, INK } from '../ink';
import { hand, shoe, trouserShin, trouserThigh } from './common';

/**
 * Nikola Tesla (1856 to 1943), drawn in the 1890s: tall and lean, dark hair
 * combed back from a middle part, a thick dark mustache, a high white collar
 * and a dark frock coat. In his front hand, a glowing glass bulb, after the
 * well-known photographs of him lighting bulbs without wires.
 */

const SKIN = '#ecc6a2';
const SKIN_SH = '#cf9f7f';
const HAIR = '#2a2430';
const COAT = '#33405a';
const TROUSER = '#2b2f3d';
const SHIRT = '#f4efe4';
const TIE = '#7a2232';
const SHOE = '#1d1a20';

const coat = (front: boolean) => (front ? COAT : tone(COAT, 0.8));

const face = [
  // neck and high collar
  shaded('M8,-474 L28,-476 L30,-446 L10,-444 Z', SKIN, 'M8,-474 L16,-475 L17,-445 L10,-444 Z', SKIN_SH),
  inked('M2,-462 C10,-457 26,-457 36,-464 L38,-443 C26,-438 12,-438 4,-443 Z', SHIRT, 4),
  line('M22,-458 L24,-446', 2),
  // head: a long face, strong jaw, sharp nose
  fill('M4,-498 C-2,-528 10,-558 38,-558 C56,-558 66,-544 66,-526 L69,-514 L66,-508 L76,-490 L67,-485 L67,-477 L64,-470 L62,-462 C58,-456 48,-454 40,-456 L22,-468 C12,-476 6,-486 4,-498 Z', SKIN),
  // angular cheek and jaw shadow
  fill('M4,-498 C-2,-528 6,-548 16,-554 C10,-530 14,-508 24,-494 L44,-494 L36,-462 L22,-468 C12,-476 6,-486 4,-498 Z', SKIN_SH),
  fill('M60,-470 L62,-462 C58,-456 50,-455 44,-456 L50,-466 Z', SKIN_SH),
  line('M4,-498 C-2,-528 10,-558 38,-558 C56,-558 66,-544 66,-526 L69,-514 L66,-508 L76,-490 L67,-485 L67,-477 L64,-470 L62,-462 C58,-456 48,-454 40,-456 L22,-468 C12,-476 6,-486 4,-498 Z', 4.5),
  // ear
  inked('M23,-512 C16,-513 14,-499 18,-490 C21,-485 28,-487 29,-493 Z', SKIN, 3.5),
  line('M22,-506 C20,-502 21,-497 24,-495', 2),
  // hair: combed back from a middle part
  inked('M2,-505 C-5,-543 16,-571 45,-567 C63,-564 73,-548 69,-527 C64,-536 56,-541 48,-540 C40,-546 30,-545 22,-538 C14,-531 10,-519 8,-508 Z', HAIR, 4.5),
  line('M18,-552 C30,-558 46,-559 58,-551', 2.2, tone(HAIR, 2.2)),
  line('M12,-541 C22,-548 36,-551 50,-546', 2, tone(HAIR, 1.8)),
  line('M10,-528 C14,-536 22,-540 30,-541', 1.8, tone(HAIR, 1.6)),
  // determined brow, open eye, nose line
  fill('M45,-528 L66,-522 L65,-518 L46,-522 Z', INK),
  `<path d="M50,-516 L63,-514 L61,-508 L51,-510 Z" fill="#fbf7ee" stroke="${INK}" stroke-width="2"/>`,
  `<circle cx="59" cy="-512" r="3.4" fill="${INK}"/>`,
  line('M49,-517 L64,-515', 3.2),
  line('M52,-505 C55,-503 59,-503 62,-505', 1.6),
  line('M66,-506 L71,-496', 1.8),
  line('M44,-492 L40,-474', 1.8, tone(SKIN_SH, 0.8)),
  // mustache and mouth
  inked('M57,-486 C63,-490 73,-490 78,-484 C76,-477 69,-475 64,-478 C60,-480 58,-483 57,-486 Z', HAIR, 3.5),
  line('M63,-470 L71,-471', 2.2),
].join('');

/** The head is drawn a little larger than life, the comic way. */
const head = `<g transform="translate(14,-452) scale(1.12) translate(-14,452)">${face}</g>`;

const torso = [
  // frock coat: tapered waist, flared skirt, split tail at the back
  shaded(
    'M-30,-452 C-46,-440 -52,-400 -45,-350 C-41,-322 -36,-302 -35,-286 L-54,-186 L-16,-194 L-10,-226 L4,-196 L26,-196 L28,-262 C44,-300 55,-360 53,-404 C51,-434 38,-452 20,-457 C6,-459 -16,-459 -30,-452 Z',
    COAT,
    'M-30,-452 C-46,-440 -52,-400 -45,-350 C-41,-322 -36,-302 -35,-286 L-54,-186 L-34,-190 L-20,-286 C-22,-340 -24,-410 -12,-456 C-18,-456 -25,-455 -30,-452 Z',
  ),
  hatch(-40, -336, 4, 26, 7, -72),
  hatch(-46, -226, 3, 22, 7, -72),
  // shoulder seam, folds at the waist and skirt
  line('M-26,-446 C-10,-438 8,-440 22,-452', 2.2),
  line('M-34,-288 C-14,-282 10,-282 28,-262', 2.4),
  line('M-22,-276 L-40,-196', 2),
  line('M14,-262 L12,-200', 2),
  line('M38,-330 C34,-318 30,-306 28,-292', 1.8),
  // shirt front, tie, lapels
  inked('M18,-454 L39,-449 L47,-412 L33,-382 Z', SHIRT, 3.5),
  inked('M28,-446 L37,-444 L40,-398 L32,-388 L27,-399 Z', TIE, 3),
  line('M31,-430 L37,-428', 1.6, tone(TIE, 1.5)),
  inked('M14,-455 C24,-432 34,-410 41,-388 L32,-400 L24,-420 Z', tone(COAT, 0.75), 2.8),
  line('M41,-388 C44,-360 41,-330 36,-298', 3),
  `<circle cx="40" cy="-356" r="3.4" fill="${INK}"/><circle cx="38" cy="-326" r="3.4" fill="${INK}"/>`,
].join('');

const art: BodyArt = {
  pelvis: inked('M-30,-286 L34,-286 L36,-244 L-32,-244 Z', TROUSER, 4),
  torso,
  head,
  upperArm: (front, sx, sy) => limb(sx, sy, 18, sx, sy + 92, 14, coat(front), -1),
  foreArm: (front, ex, ey) =>
    limb(ex, ey, 14.5, ex, ey + 78, 12, coat(front), -1) + inked(`M${ex - 12},${ey + 74} L${ex + 12},${ey + 74} L${ex + 11},${ey + 86} L${ex - 11},${ey + 86} Z`, front ? SHIRT : tone(SHIRT, 0.85), 3.5),
  hand: (front, wx, wy) => hand(SKIN, front, wx, wy),
  thigh: (front, hx, hy) => trouserThigh(TROUSER, '#555b70', front, hx, hy),
  shin: (front, kx, ky) => trouserShin(TROUSER, '#555b70', front, kx, ky),
  foot: (front, ax, ay) => shoe(SHOE, '#4a4452', '#8a8496', front, ax, ay),
  prop: (wx, wy) => {
    // A glass bulb held up in the front hand, glowing blue-white.
    const cx = wx + 6;
    const cy = wy + 52;
    return (
      `<circle cx="${cx}" cy="${cy}" r="34" fill="#bfefff" opacity="0.28"/>` +
      `<circle cx="${cx}" cy="${cy}" r="22" fill="#e9fbff" opacity="0.55"/>` +
      inked(`M${cx - 15},${cy + 2} C${cx - 18},${cy - 16} ${cx - 8},${cy - 26} ${cx},${cy - 26} C${cx + 8},${cy - 26} ${cx + 18},${cy - 16} ${cx + 15},${cy + 2} C${cx + 12},${cy + 10} ${cx + 7},${cy + 14} ${cx + 6},${cy + 22} L${cx - 6},${cy + 22} C${cx - 7},${cy + 14} ${cx - 12},${cy + 10} ${cx - 15},${cy + 2} Z`, '#f4fdff', 3.5) +
      line(`M${cx - 5},${cy + 4} L${cx - 3},${cy - 10} L${cx},${cy - 4} L${cx + 3},${cy - 12} L${cx + 5},${cy + 4}`, 2, '#3fb6e8') +
      inked(`M${cx - 7},${cy + 22} L${cx + 7},${cy + 22} L${cx + 6},${cy + 32} L${cx - 6},${cy + 32} Z`, '#a08c5a', 3) +
      line(`M${cx - 9},${cy - 14} C${cx - 10},${cy - 8} ${cx - 10},${cy - 4} ${cx - 9},${cy}`, 2.5, '#ffffff')
    );
  },
};

export const teslaRig = buildRig(art);
export const TESLA_GLOW = '#7fd8ff';
