import { audio } from '../../kit/systems/audio';
import { speak, stopSpeaking } from '../../kit/systems/speech';
import { h, Modal } from '../../kit/ui/dom';
import type { Answer } from './content';
import { iconEl } from './icons';

/**
 * The Volcano Lab (Volcano Explorer Lab, merged in): four stations with
 * Dr. Ana between races. Each is a few short steps (a picture to look at, a
 * question with the usual kind hints, or the lava mixer), and each ends with
 * a postcard of a real volcano for the Rock Collection's postcard wall.
 */

export type LabId = 'cutaway' | 'mixer' | 'watch' | 'ring';
export const LAB_IDS: LabId[] = ['cutaway', 'mixer', 'watch', 'ring'];

export interface Postcard {
  id: string;
  place: string;
  text: string;
}

export interface LabAsk {
  kind: 'ask';
  text: string;
  answers: Answer[];
  hint: string;
  pic?: string;
  /** Said after the right answer. */
  then: string;
}

export interface LabShow {
  kind: 'show';
  text: string;
  pic?: string;
}

export type Lava = 'runny' | 'sticky';
export type Out = 'flows' | 'ash' | 'cinders';
export type Shape = 'shield' | 'composite' | 'cinder';

export interface LabMix {
  kind: 'mix';
  /** The volcano to make. */
  goal: Shape;
  text: string;
  then: string;
}

export type LabStep = LabAsk | LabShow | LabMix;

export interface Station {
  id: LabId;
  title: string;
  intro: string;
  steps: LabStep[];
  postcard: Postcard;
}

/** What a lava and an eruption make, in the mixer. */
export function mixResult(lava: Lava, out: Out): Shape | null {
  if (out === 'cinders') return 'cinder';
  if (lava === 'runny' && out === 'flows') return 'shield';
  if (lava === 'sticky' && out === 'ash') return 'composite';
  return null;
}

export const MIX_WORDS = {
  lava: { runny: 'Runny lava', sticky: 'Thick, sticky lava' } as Record<Lava, string>,
  out: { flows: 'Gentle lava flows', ash: 'Blasts of ash, then lava, again and again', cinders: 'Fountains of lava bits that cool as they fall' } as Record<Out, string>,
  shape: { shield: 'Shield volcano', composite: 'Composite volcano', cinder: 'Cinder cone' } as Record<Shape, string>,
  /** Why a mix that makes no volcano does not work. */
  nope: {
    'runny-ash': 'Runny lava lets its gas out easily, so it seldom blasts ash. Try gentle flows.',
    'sticky-flows': 'Thick lava traps gas until it blasts out. It does not flow far. Try blasts of ash.',
  } as Record<string, string>,
};

// ── Pictures ───────────────────────────────────────────────────────────────

const svg = (title: string, body: string, box = '0 0 240 150') =>
  `<svg viewBox="${box}" role="img" aria-label="${title}" xmlns="http://www.w3.org/2000/svg"><title>${title}</title>${body}</svg>`;
const txt = (x: number, y: number, t: string, size = 11, anchor = 'middle', fill = '#3b2a26') =>
  `<text x="${x}" y="${y}" font-family="Fredoka, sans-serif" font-size="${size}" font-weight="600" fill="${fill}" text-anchor="${anchor}">${t}</text>`;
const dot = (x: number, y: number, n: number) => `<circle cx="${x}" cy="${y}" r="9" fill="#fff7e8" stroke="#3b2a26" stroke-width="2"/>${txt(x, y + 4, String(n), 11)}`;

/** A cut-away volcano with five numbered spots. */
export const CUTAWAY = svg(
  'A volcano cut in half, with five numbered parts',
  `<rect width="240" height="150" fill="#bfe3f2"/>
   <rect y="96" width="240" height="54" fill="#8a5a3c"/>
   <polygon points="40,96 104,30 136,30 200,96" fill="#6e5d55"/>
   <path d="M60 86 L 180 86 M 72 72 L 168 72 M 86 58 L 154 58 M 98 44 L 142 44" stroke="#4e423c" stroke-width="3"/>
   <path d="M114 30 L 116 120 L 124 120 L 126 30 Z" fill="#ff6a1f"/>
   <ellipse cx="120" cy="130" rx="44" ry="12" fill="#ff8a2a"/>
   <path d="M104 30 Q 120 40 136 30" fill="#ffb24a"/>
   ${dot(120, 140, 1)}${dot(132, 100, 2)}${dot(120, 22, 3)}${dot(184, 78, 4)}${dot(64, 70, 5)}`,
);

const SHAPES: Record<Shape, string> = {
  shield: '<path d="M10 100 Q 120 40 230 100 Z" fill="#5e5450"/><path d="M110 58 Q 140 80 170 96" stroke="#ff6a1f" stroke-width="5" fill="none"/>',
  composite: '<polygon points="50,100 112,22 128,22 190,100" fill="#6e5d55"/><path d="M60 92 L 180 92 M 74 76 L 166 76 M 88 60 L 152 60" stroke="#4e423c" stroke-width="3"/><circle cx="120" cy="12" r="10" fill="#9a9aa4"/><circle cx="132" cy="6" r="7" fill="#9a9aa4"/>',
  cinder: '<polygon points="80,100 112,58 128,58 160,100" fill="#3d2f2a"/><circle cx="114" cy="40" r="3" fill="#ff6a1f"/><circle cx="124" cy="30" r="3" fill="#ff9a2a"/><circle cx="132" cy="44" r="3" fill="#ff6a1f"/>',
};

export function shapePic(s: Shape | null): string {
  if (!s) return svg('No volcano yet', `<rect width="240" height="110" fill="#e9dfcf"/>${txt(120, 60, 'Pick a lava and an eruption', 12)}`, '0 0 240 110');
  return svg(MIX_WORDS.shape[s], `<rect width="240" height="110" fill="#bfe3f2"/><rect y="100" width="240" height="10" fill="#8a5a3c"/>${SHAPES[s]}`, '0 0 240 110');
}

const BULGE = svg(
  'A volcano whose side is bulging out, with small earthquakes under it',
  `<rect width="240" height="150" fill="#bfe3f2"/><rect y="110" width="240" height="40" fill="#8a5a3c"/>
   <path d="M30 110 L 104 34 L 136 34 Q 170 56 186 74 Q 206 92 210 110 Z" fill="#6e5d55"/>
   <path d="M150 50 Q 196 70 206 104" stroke="#ff6a1f" stroke-width="3" stroke-dasharray="5 4" fill="none"/>
   <path d="M100 124 l6 -6 l6 6 l6 -6 l6 6 M 140 132 l5 -5 l5 5 l5 -5" stroke="#ffd23a" stroke-width="2.5" fill="none"/>
   <path d="M114 30 q 4 -12 12 -16 M 124 28 q 6 -8 14 -10" stroke="#c7c7cf" stroke-width="4" fill="none"/>
   ${txt(186, 46, 'Bulge', 11, 'start')}${txt(120, 146, 'Small earthquakes', 10)}${txt(150, 14, 'More gas', 10, 'start')}`,
);

const RING = svg(
  'A map of the Pacific Ocean with volcanoes in a ring around its edges',
  `<rect width="240" height="150" fill="#8ccbe8"/>
   <path d="M0 0 H 60 Q 66 40 50 70 Q 40 110 56 150 H 0 Z" fill="#b8c98a"/>
   <path d="M240 0 H 176 Q 168 30 180 56 Q 196 90 186 120 Q 178 140 184 150 H 240 Z" fill="#b8c98a"/>
   <path d="M60 150 Q 90 132 120 140 Q 150 148 170 150 Z" fill="#e8ecef"/>
   ${[
     [62, 14],
     [66, 34],
     [60, 54],
     [52, 76],
     [48, 98],
     [54, 120],
     [80, 8],
     [104, 6],
     [128, 6],
     [152, 8],
     [174, 20],
     [178, 44],
     [186, 66],
     [194, 88],
     [188, 110],
     [182, 132],
   ]
     .map(([x, y]) => `<polygon points="${x - 4},${y + 4} ${x},${y - 4} ${x + 4},${y + 4}" fill="#e0462a"/>`)
     .join('')}
   <polygon points="112,82 116,74 120,82" fill="#e0462a"/>
   ${txt(120, 70, 'Pacific Ocean', 11, 'middle', '#123a52')}${txt(116, 96, 'Hawaii', 9, 'middle', '#123a52')}`,
);

// ── The stations ───────────────────────────────────────────────────────────

const ask = (text: string, right: string, wrong: Array<[string, string]>, hint: string, then: string, pic?: string): LabAsk => ({
  kind: 'ask',
  text,
  answers: [{ text: right, right: true }, ...wrong.map(([t, fix]) => ({ text: t, right: false, fix }))],
  hint,
  then,
  pic,
});

export const STATIONS: Record<LabId, Station> = {
  cutaway: {
    id: 'cutaway',
    title: 'Inside a volcano',
    intro: 'Here is a volcano cut in half, like a cake. Let us name its parts. You raced through some of them!',
    steps: [
      ask('Number 1 is a pool of melted rock, deep under the volcano. You started your race here. Where is the magma chamber?', 'Number 1', [['Number 3', 'Number 3 is at the top. The magma chamber is deep down.'], ['Number 4', 'Number 4 is the outside of the volcano.']], 'It is at the very bottom, where your race began.', 'Yes! The magma chamber is deep underground.', CUTAWAY),
      ask('Magma rises up a pipe through the middle. Which number is the vent?', 'Number 2', [['Number 5', 'Number 5 is on the side, in the layers.'], ['Number 1', 'Number 1 is the chamber the pipe comes from.']], 'Look for the orange pipe in the middle.', 'Right. The vent is the pipe magma rises through.', CUTAWAY),
      ask('At the top is a bowl-shaped hole. Which number is the crater?', 'Number 3', [['Number 2', 'Number 2 is the pipe inside.'], ['Number 4', 'Number 4 is the slope.']], 'It is at the very top.', 'Yes! The crater is the bowl at the top.', CUTAWAY),
      ask('The volcano grows from layers of lava and ash, one on top of the other. Which number shows the layers?', 'Number 5', [['Number 1', 'Number 1 is melted rock, not layers.'], ['Number 3', 'Number 3 is the crater.']], 'Look for the dark stripes in the side.', 'Right. Every eruption adds a new layer, and the cone grows taller.', CUTAWAY),
    ],
    postcard: { id: 'kilauea', place: 'Kilauea, Hawaii', text: 'Kilauea is one of the most active volcanoes on Earth. It erupted almost nonstop from 1983 to 2018.' },
  },
  mixer: {
    id: 'mixer',
    title: 'The lava mixer',
    intro: 'Volcanoes come in different shapes. The shape depends on the lava. Pick a lava and an eruption, and see what you build.',
    steps: [
      { kind: 'mix', goal: 'shield', text: 'Build a shield volcano: wide, with gentle slopes, like a shield lying on the ground.', then: 'Runny lava flows a long way before it cools, so it builds wide, gentle slopes. Mauna Loa in Hawaii is a shield volcano.' },
      { kind: 'mix', goal: 'composite', text: 'Build a composite volcano: tall and steep, made of layers.', then: 'Thick lava traps gas until it blasts out ash. Ash and lava pile up in layers, steep and tall. Mount Fuji in Japan is a composite volcano.' },
      { kind: 'mix', goal: 'cinder', text: 'Build a cinder cone: a small, steep hill of lava bits.', then: 'Bits of lava cool in the air and pile up around the vent. Paricutin in Mexico began in a farmer’s cornfield in 1943 and grew into a cinder cone.' },
      { kind: 'show', text: 'One more thing. Thick lava that cools very fast can turn to glass, with no crystals at all. It is called obsidian. People once made sharp tools from it. Obsidian goes in your Rock Collection.' },
    ],
    postcard: { id: 'fuji', place: 'Mount Fuji, Japan', text: 'Mount Fuji is a composite volcano. Every summer, hundreds of thousands of people climb to its top.' },
  },
  watch: {
    id: 'watch',
    title: 'Volcano Watch',
    intro: 'Scientists like me watch volcanoes for warning signs, so people can get out of the way in time. Let us read the signs.',
    steps: [
      { kind: 'show', text: 'Before an eruption, magma pushes up under the volcano. That causes many small earthquakes, the ground swells, and more gas comes out.', pic: BULGE },
      ask('The ground on a volcano starts to swell, and there are many small earthquakes. What could that mean?', 'Magma may be rising', [['The volcano is going to sleep', 'Swelling and earthquakes mean something is moving inside, not resting.'], ['It is going to rain', 'Earthquakes and swelling come from inside the Earth, not from the weather.']], 'Something is pushing up from below.', 'Yes. Rising magma pushes the ground up and makes it shake.', BULGE),
      ask('In 1980, the side of Mount St. Helens bulged out more than a meter every day. Scientists warned people to stay away. What should people do when scientists warn of an eruption?', 'Follow the safe plan and leave the area', [['Go closer to take pictures', 'The closer you go, the more danger you are in.'], ['Wait until you see lava', 'Ash and gas can come fast. Leave when the scientists say to.']], 'The warning is there to keep people safe.', 'Right. Warnings and a safe plan save lives.', BULGE),
      { kind: 'show', text: 'Long ago, in the year 79, Mount Vesuvius in Italy erupted. Its ash buried the city of Pompeii. The ash kept the city just as it was, so today we can walk its streets.' },
    ],
    postcard: { id: 'pompeii', place: 'Pompeii, Italy', text: 'Ash from Mount Vesuvius buried Pompeii in the year 79. The ash kept the city so well that we can still see its streets, homes and bakeries.' },
  },
  ring: {
    id: 'ring',
    title: 'The Ring of Fire',
    intro: 'Volcanoes are not spread out evenly. Look at this map of the Pacific Ocean. The red marks are volcanoes.',
    steps: [
      ask('The red marks make a ring around the Pacific Ocean. Where are most of the volcanoes?', 'Around the edges of the ocean', [['In the middle of the ocean', 'Look again: most marks are at the edges.'], ['Spread out evenly', 'They bunch up in a ring.']], 'Follow the red marks with your finger.', 'Yes! This is the Ring of Fire. Most of the world’s active volcanoes are around the Pacific.', RING),
      { kind: 'show', text: 'The ground under the ocean is made of huge plates of rock. Around the Pacific, the plates push together. One plate slides under another and melts into magma. That is why there are so many volcanoes there.', pic: RING },
      ask('Hawaii is far from the edges, in the middle of a plate. Its magma comes up from a hot spot deep below. Is Hawaii part of the ring?', 'No, it is in the middle of a plate', [['Yes, it is on the edge', 'Hawaii is in the middle of the ocean, far from the edges.'], ['Hawaii has no volcanoes', 'Hawaii is made of volcanoes, like Kilauea and Mauna Loa.']], 'Find Hawaii on the map. Is it at the edge?', 'Right. Hawaii is a hot spot, not part of the ring.', RING),
    ],
    postcard: { id: 'ring', place: 'The Ring of Fire', text: 'About three out of four of the world’s active volcanoes are in the Ring of Fire around the Pacific Ocean.' },
  },
};

// ── The station screen ─────────────────────────────────────────────────────

export interface LabResult {
  /** Questions answered right the first time, and all questions. */
  firstTry: number;
  asked: number;
}

/**
 * Open one station as a dialog. `onAnswer` is told about each question (for
 * the learner model); `onDone` runs once when the station is finished or
 * closed early (done = false).
 */
export function openStation(host: HTMLElement, id: LabId, hostPic: string, hostName: string, onDone: (done: boolean, r: LabResult) => void): Modal {
  const st = STATIONS[id];
  let i = -1;
  let finished = false;
  const result: LabResult = { firstTry: 0, asked: 0 };
  const titleId = `lab-${id}`;
  const say = h('p', {});
  const body = h('div', { class: 'rcr-lab-body' });
  const prog = h('small', { class: 'rcr-lab-prog' });
  const root = h(
    'div',
    { class: 'panel modal rcr-lab', role: 'dialog', 'aria-modal': 'true', 'aria-labelledby': titleId },
    h('header', {}, h('h2', { id: titleId, text: `Volcano Lab: ${st.title}` }), prog),
    h('div', { class: 'content' }, h('div', { class: 'rcr-talk' }, h('img', { src: hostPic, alt: '' }), h('div', {}, h('b', {}, hostName), say)), body),
  );
  const modal = new Modal(host, root, () => {
    stopSpeaking();
    onDone(finished, result);
  });
  const line = (t: string) => {
    say.textContent = t;
    speak(t);
  };
  const nextBtn = (label = 'Next') => {
    const b = h('button', { class: 'btn primary', type: 'button', 'data-autofocus': true }, label);
    b.addEventListener('click', () => step());
    return b;
  };
  const picBox = (pic?: string) => {
    const box = h('div', { class: 'rcr-lab-pic' });
    if (pic) box.innerHTML = pic;
    return box;
  };

  function showAsk(s: LabAsk): void {
    let tries = 0;
    result.asked++;
    line(s.text);
    const help = h('p', { class: 'rcr-hint', role: 'status', 'aria-live': 'polite' });
    const list = h('div', { class: 'rcr-answers' });
    const order = s.answers.map((a, k) => ({ a, k })).sort((x, y) => ((x.k * 7 + s.text.length) % 3) - ((y.k * 7 + s.text.length) % 3));
    const buttons = order.map(({ a }) => {
      const b = h('button', { class: 'rcr-answer', type: 'button' }, a.text);
      b.addEventListener('click', () => {
        if (b.disabled) return;
        if (a.right) {
          audio.correct();
          b.classList.add('right');
          buttons.forEach((x) => (x.disabled = true));
          if (tries === 0) result.firstTry++;
          help.textContent = s.then;
          speak(s.then);
          body.append(h('div', { class: 'rcr-row' }, nextBtn()));
          (body.querySelector('.rcr-row .btn') as HTMLElement | null)?.focus();
          return;
        }
        tries++;
        audio.retry();
        b.disabled = true;
        b.classList.add('wrong');
        help.textContent = tries === 1 ? `${a.fix ?? ''} ${s.hint}`.trim() : `${a.fix ?? ''} The right answer is outlined.`.trim();
        if (tries > 1) buttons[order.findIndex((o) => o.a.right)].classList.add('outline');
        speak(help.textContent ?? '');
      });
      list.append(b);
      return b;
    });
    body.replaceChildren(picBox(s.pic), list, help);
    buttons[0].focus();
  }

  function showMix(s: LabMix): void {
    line(s.text);
    let lava: Lava | null = null;
    let out: Out | null = null;
    const pic = picBox(shapePic(null));
    const help = h('p', { class: 'rcr-hint', role: 'status', 'aria-live': 'polite' });
    const group = (label: string, opts: Array<[string, string]>, set: (v: string) => void) => {
      const row = h('div', { class: 'rcr-mix-row', role: 'group', 'aria-label': label }, h('small', {}, label));
      for (const [v, text] of opts) {
        const b = h('button', { class: 'rcr-answer', type: 'button', 'aria-pressed': 'false', 'data-v': v }, text);
        b.addEventListener('click', () => {
          row.querySelectorAll('button').forEach((x) => x.setAttribute('aria-pressed', String(x === b)));
          set(v);
          check();
        });
        row.append(b);
      }
      return row;
    };
    const check = () => {
      if (!lava || !out) return;
      const made = mixResult(lava, out);
      pic.innerHTML = shapePic(made);
      if (made === s.goal) {
        audio.correct();
        help.textContent = s.then;
        speak(s.then);
        body.querySelectorAll('.rcr-mix-row button').forEach((x) => ((x as HTMLButtonElement).disabled = true));
        body.append(h('div', { class: 'rcr-row' }, nextBtn()));
        (body.querySelector('.rcr-row .btn') as HTMLElement | null)?.focus();
      } else {
        audio.retry();
        help.textContent = made ? `That makes a ${MIX_WORDS.shape[made].toLowerCase()}. ${s.text}` : MIX_WORDS.nope[`${lava}-${out}`] ?? 'Try another mix.';
        speak(help.textContent);
      }
    };
    body.replaceChildren(
      pic,
      group('The lava', Object.entries(MIX_WORDS.lava), (v) => (lava = v as Lava)),
      group('The eruption', Object.entries(MIX_WORDS.out), (v) => (out = v as Out)),
      help,
    );
  }

  function showPostcard(): void {
    finished = true;
    audio.itemGet();
    line(`Station done! Here is a postcard for your wall: ${st.postcard.place}.`);
    body.replaceChildren(
      h('div', { class: 'rcr-postcard' }, iconEl('card'), h('div', {}, h('b', {}, st.postcard.place), h('p', {}, st.postcard.text))),
      h(
        'div',
        { class: 'rcr-row' },
        (() => {
          const b = h('button', { class: 'btn primary', type: 'button', 'data-autofocus': true }, 'Back to the pit');
          b.addEventListener('click', () => modal.close());
          return b;
        })(),
      ),
    );
    (body.querySelector('.btn') as HTMLElement | null)?.focus();
  }

  function step(): void {
    i++;
    prog.textContent = i < st.steps.length ? `Step ${i + 1} of ${st.steps.length}` : 'Done';
    if (i >= st.steps.length) return showPostcard();
    const s = st.steps[i];
    if (s.kind === 'ask') showAsk(s);
    else if (s.kind === 'mix') showMix(s);
    else {
      line(s.text);
      body.replaceChildren(picBox(s.pic), h('div', { class: 'rcr-row' }, nextBtn()));
      (body.querySelector('.rcr-row .btn') as HTMLElement | null)?.focus();
    }
  }

  // The host's welcome, then the first step.
  line(st.intro);
  body.replaceChildren(h('div', { class: 'rcr-row' }, nextBtn('Start')));
  prog.textContent = `${st.steps.length} steps`;
  return modal;
}
