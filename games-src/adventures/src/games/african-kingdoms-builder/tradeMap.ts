import * as THREE from 'three';
import { heightAt, onLand, toScene, type LonLat } from './africa';
import type { ChapterId } from './save';
import type { Choice, Misconception } from './questions';

/**
 * The Trade Map: the finale once every chapter is finished. On the map of
 * Africa, the child answers one question for each trade route; each right
 * answer draws the route on the map. Together they show that Africa's
 * kingdoms were linked to each other and to the wider world by rivers,
 * deserts and oceans.
 */

export interface Route {
  id: string;
  name: string;
  /** The chapter the route starts from. */
  chapter: ChapterId;
  /** Points along the route (longitude, latitude), from the chapter outward. */
  path: LonLat[];
  color: string;
  question: string;
  choices: Choice[];
  /** Said after a right answer. */
  explain: string;
}

const ok = (label: string): Choice => ({ label, correct: true });
const no = (label: string, misconception: Misconception, why: string): Choice => ({ label, correct: false, misconception, why });

export const ROUTES: Route[] = [
  {
    id: 'nile',
    name: 'Along the Nile',
    chapter: 'egypt',
    path: [
      [31.2, 30],
      [32.9, 24.1],
      [31.5, 21.5],
      [33, 19.5],
      [33.7, 16.9],
    ],
    color: '#d9a441',
    question: 'Egypt and Kush traded with each other for thousands of years. Which way did their boats and traders travel?',
    choices: [
      ok('Along the Nile, the river that joins them'),
      no('Across the Atlantic Ocean', 'place-mixup', 'Look at the map: the Atlantic is on the far side of Africa.'),
      no('They never traded', 'africa-cut-off', 'Kush sent gold, ivory and ebony north, and Egypt sent goods south.'),
    ],
    explain: 'The Nile joined Egypt and Kush. Gold, ivory, ebony and incense went north, and grain, cloth and craft goods went south.',
  },
  {
    id: 'redsea',
    name: 'Across the Red Sea',
    chapter: 'aksum',
    path: [
      [38.7, 14.1],
      [39.6, 15.3],
      [41.5, 14],
      [43.3, 12.6],
      [47, 12.2],
      [51, 12.5],
    ],
    color: '#3a6fb0',
    question: 'Ships sailed from Aksum’s port of Adulis. Where could they go?',
    choices: [
      ok('Down the Red Sea, to Arabia, India and the Roman world'),
      no('Nowhere: Aksum had no ships', 'africa-cut-off', 'Remember the caravans that came up from the sea.'),
      no('Down the Niger River', 'place-mixup', 'The Niger is in West Africa, far from Aksum.'),
    ],
    explain: 'From Adulis, ships linked Aksum with Rome, Arabia and India. Aksum sold ivory and gold and bought cloth, glass and spices.',
  },
  {
    id: 'sahara',
    name: 'Across the Sahara',
    chapter: 'mali',
    path: [
      [-4.2, 16.6],
      [-4.6, 20],
      [-4.9, 23.6],
      [-5, 27.5],
      [-4.3, 31.3],
    ],
    color: '#c77d43',
    question: 'Salt from the Sahara and gold from the south met in Mali’s towns. How did the salt get there?',
    choices: [
      ok('On camel caravans that crossed the desert'),
      no('On trains', 'wrong-reason', 'There were no trains 700 years ago.'),
      no('It didn’t: Mali had no trade', 'africa-cut-off', 'Remember the salt traders at your market.'),
    ],
    explain: 'Camel caravans carried salt from mines like Taghaza across the Sahara, and took gold north to North Africa and beyond.',
  },
  {
    id: 'indian',
    name: 'Across the Indian Ocean',
    chapter: 'zimbabwe',
    path: [
      [30.9, -20.3],
      [34.8, -20.2],
      [38, -17],
      [40.5, -13],
      [39.5, -8.9],
      [45, -5],
      [52, 4],
    ],
    color: '#8a7a68',
    question: 'Gold from Great Zimbabwe went to towns on the coast, like Sofala and Kilwa. Where did it go next?',
    choices: [
      ok('On ships across the Indian Ocean, to Arabia, India and beyond'),
      no('It stayed in the hills forever', 'africa-cut-off', 'Archaeologists found glass beads and Chinese pottery at Great Zimbabwe.'),
      no('Across the Sahara Desert', 'place-mixup', 'The Sahara is far to the north.'),
    ],
    explain: 'Swahili towns like Kilwa traded the gold across the Indian Ocean. Glass beads and pottery from Persia and China were found at Great Zimbabwe.',
  },
  {
    id: 'niger',
    name: 'Down to the Niger',
    chapter: 'dogon',
    path: [
      [-3.3, 14.2],
      [-3.8, 14.45],
      [-4.2, 14.5],
      [-4.55, 13.9],
    ],
    color: '#a0703c',
    question: 'Dogon villages traded at markets with towns on a big river nearby. Which river?',
    choices: [
      ok('The Niger, with towns like Mopti and Djenné'),
      no('The Nile', 'place-mixup', 'The Nile is in the north-east of Africa.'),
      no('The Congo', 'place-mixup', 'The Congo flows through the rainforest, far to the south.'),
    ],
    explain: 'Dogon farmers traded millet, onions and stone at markets with the river towns of the Niger, like Mopti and Djenné.',
  },
  {
    id: 'natal',
    name: 'To Port Natal and Delagoa Bay',
    chapter: 'zulu',
    path: [
      [31.3, -28.6],
      [31, -29.86],
      [32, -28],
      [32.6, -25.97],
    ],
    color: '#3f8f5a',
    question: 'Where did the glass beads in Zulu beadwork come from?',
    choices: [
      ok('Traders at ports on the coast, like Port Natal and Delagoa Bay'),
      no('They were dug out of the ground', 'wrong-reason', 'Glass is made by people, not found in the ground.'),
      no('From Ancient Egypt', 'place-mixup', 'Egypt is at the other end of Africa.'),
    ],
    explain: 'Traders at Port Natal and Delagoa Bay brought glass beads, brass and cloth from ships, and took cattle hides and ivory.',
  },
  {
    id: 'swahili',
    name: 'To the Swahili coast',
    chapter: 'maasai',
    path: [
      [36.3, -2.6],
      [37.6, -3.4],
      [38.8, -3.9],
      [39.67, -4.05],
    ],
    color: '#c23a3a',
    question: 'Maasai beads came from traders on the coast. Which coast?',
    choices: [
      ok('The Swahili coast of the Indian Ocean, with towns like Mombasa'),
      no('The Sahara', 'place-mixup', 'The Sahara is a desert, far to the north.'),
      no('There was no trade', 'africa-cut-off', 'Herders traded milk and hides for grain and beads.'),
    ],
    explain: 'Caravans linked the grasslands with Swahili towns like Mombasa. Beads, cloth and wire came inland, and hides and ivory went to the coast.',
  },
];

export const TRADE_MAP = {
  title: 'The Trade Map',
  intro: [
    'You have built a town in every chapter! Now let’s look at the whole map of Africa.',
    'The kingdoms you built were never alone. Rivers, deserts and oceans joined them to each other and to the rest of the world.',
    'Answer a question for each trade route, and I will draw it on the map.',
  ],
  finale: [
    'Look at all these routes! Gold, salt, beads, books and ideas traveled along them.',
    'People in Africa built great cities, farms and homesteads, and they traded with neighbors near and far.',
    'Many of these peoples still live on today. Their stories are part of the history of the whole world. Thank you for listening to my songs!',
  ],
  card: {
    title: 'A connected continent',
    text: 'For thousands of years, rivers, desert caravans and ocean ships linked Africa’s kingdoms with each other and with Europe, Arabia, India and China.',
    evidence: 'Archaeologists find goods from far away in African cities, like Chinese pottery at Great Zimbabwe and Kilwa, and travelers wrote about the trade.',
  },
};

/** The next route still to draw, or null when every route is drawn. */
export function nextRoute(done: readonly string[]): Route | null {
  return ROUTES.find((r) => !done.includes(r.id)) ?? null;
}

/** The route as scene points, raised above the land (or the sea) so the line can be seen. */
export function routePoints(r: Route): THREE.Vector3[] {
  const out: THREE.Vector3[] = [];
  for (let i = 0; i < r.path.length - 1; i++) {
    const a = r.path[i];
    const b = r.path[i + 1];
    const steps = Math.max(2, Math.ceil(Math.hypot(b[0] - a[0], b[1] - a[1]) / 0.6));
    for (let k = 0; k < steps; k++) {
      const t = k / steps;
      const p: LonLat = [a[0] + (b[0] - a[0]) * t, a[1] + (b[1] - a[1]) * t];
      const { x, z } = toScene(p);
      out.push(new THREE.Vector3(x, (onLand(p) ? heightAt(p) * 1.6 : 0) + 0.45, z));
    }
  }
  const last = r.path[r.path.length - 1];
  const { x, z } = toScene(last);
  out.push(new THREE.Vector3(x, (onLand(last) ? heightAt(last) * 1.6 : 0) + 0.45, z));
  return out;
}

/** A thick, bright line along the route, with a dot at each end. */
export function routeMesh(r: Route): THREE.Group {
  const g = new THREE.Group();
  g.name = `route-${r.id}`;
  const pts = routePoints(r);
  const curve = new THREE.CatmullRomCurve3(pts);
  const color = new THREE.Color(r.color);
  const m = new THREE.MeshStandardMaterial({ color, emissive: color, emissiveIntensity: 0.35, roughness: 0.6 });
  g.add(new THREE.Mesh(new THREE.TubeGeometry(curve, pts.length * 3, 0.16, 6, false), m));
  for (const p of [pts[0], pts[pts.length - 1]]) {
    const dot = new THREE.Mesh(new THREE.SphereGeometry(0.32, 10, 8), m);
    dot.position.copy(p);
    g.add(dot);
  }
  return g;
}
