import type { PersonLook } from './models';

/**
 * Who goes on the case: the three young detectives and their guide.
 *
 * Everything about them lives in this one file (names, roles, looks, voices
 * and every line they say), because the series cast is still being settled.
 * To swap a character, change their entry here. The rest of the game only
 * knows them by their job:
 *
 * - lead: the one you walk as. Asks the questions and makes the case.
 * - looker: notices things and checks facts with the Truth Lens.
 * - keeper: writes everything down in the Case Book.
 * - guide: explains what happened and gives hints, from the Rift Gate back
 *   home, through the brass badges on the Rift Suits.
 *
 * Current cast (December 2026): three of the Maplewood kids and Professor
 * Moon. The looks are kept simple on purpose.
 */

export type CastRole = 'lead' | 'looker' | 'keeper' | 'guide';

export interface CastMember {
  name: string;
  /** Shown under the name when they talk. */
  role: string;
  look: PersonLook;
  /** Pitch of their talking blips (higher is higher). */
  voice: number;
  /** Portrait framing: how much of the model to show, and from how far. */
  portrait: { height: number; distance: number };
}

export const CAST: Record<CastRole, CastMember> = {
  // Isaiah "Zay" Thompson. Orange Rift Suit, high-top fade, measuring spoons.
  lead: {
    name: 'Zay',
    role: 'The What-If',
    look: { skin: 0x4e2e1c, coat: 0x9a4a1e, pants: 0x1e1e24, hat: 'none', hair: 'fade', scarf: 0xef7d22, prop: 'spoons', cuffs: 0xef7d22, scale: 0.86 },
    voice: 190,
    portrait: { height: 1.02, distance: 1.85 },
  },
  // Luna Reyes. Purple Rift Suit, long wavy hair with a silver moon clip.
  looker: {
    name: 'Luna',
    role: 'The Noticer',
    look: { skin: 0xb07a52, coat: 0x5b3a8c, pants: 0x2a2440, hat: 'none', hair: 'long', hairColor: 0x2e1d14, clip: 0xd8dde4, scarf: 0xc23b2e, prop: 'lens', cuffs: 0x8a5cd0, scale: 0.8 },
    voice: 300,
    portrait: { height: 0.92, distance: 1.7 },
  },
  // Ayaan Musa. Cobalt-blue Rift Suit, close curly hair, graph-paper notebook.
  keeper: {
    name: 'Ayaan',
    role: 'The Builder',
    look: { skin: 0x553220, coat: 0x2a4f9a, pants: 0x6b6250, hat: 'none', hair: 'short', scarf: 0xf6f1e8, prop: 'notebook', cuffs: 0x3d6fd8, scale: 0.8 },
    voice: 250,
    portrait: { height: 0.92, distance: 1.7 },
  },
  // Professor Grace Moon. Silver bob, round glasses, rust-red lab coat, mustard scarf.
  guide: {
    name: 'Professor Moon',
    role: 'On the badge, from the Rift Gate',
    look: { skin: 0xe8c4a0, coat: 0xa8442a, pants: 0x3a2a22, hat: 'none', hair: 'bob', hairColor: 0xc9ccd2, glasses: 0x6b4226, scarf: 0xd9a62a, prop: 'watch', scale: 0.92 },
    voice: 210,
    portrait: { height: 1.12, distance: 2.0 },
  },
};

export interface CastLine {
  who: CastRole;
  text: string;
}

/** Every line the detectives and their guide say. */
export const CAST_LINES = {
  /** One line for the title screen. */
  intro: `Someone is changing history! Step through a rift with ${CAST.lead.name}, ${CAST.looker.name} and ${CAST.keeper.name} to a snowy street in Harlem in 1926.`,
  campus: [
    { who: 'keeper', text: 'The Black History Month board in the hall changed again. I drew it yesterday, and it looked different.' },
    { who: 'looker', text: 'Wait. Look first. There is a black and white feather under the board.' },
    { who: 'lead', text: 'What if a bird did it? Listen. It sounds like a bird... and a clock.' },
    { who: 'guide', text: 'A rift is a question. Go and find the answer. The Rift Gate reads: Harlem, New York. Monday, February 8, 1926.' },
    { who: 'guide', text: 'Coats on over your Rift Suits. It is February, so it will be snowing. I will talk to you through your badges.' },
  ] as CastLine[],
  arrive: [
    { who: 'guide', text: 'You made it. This week is the very first Negro History Week. In 1926 it was called that. Today we call it Black History Month, and it lasts the whole month.' },
    { who: 'guide', text: 'Someone there is not who they seem. I think a rift magpie came through and changed a fact.' },
    { who: 'lead', text: "Don't guess. Read the clues. Let's talk to people and save what they tell us." },
    { who: 'looker', text: 'And we check every fact against something written down. The Truth Lens can tell us if they match.' },
  ] as CastLine[],
  welcomeBack: { who: 'guide', text: 'Welcome back, detectives. Someone on this street is not who they seem.' } as CastLine,
  /** Who gives the hints. */
  hintGiver: 'guide' as CastRole,
  caseBookTitle: `${CAST.keeper.name}'s Case Book`,
  peopleTab: `${CAST.keeper.name}'s notes: everything people have told you, to listen back to.`,
  huddle: {
    /** Who answers when the fact picked was true. */
    factTrue: { who: 'guide', text: 'That fact checks out. Look for a fact that does not match a source. A red Truth Lens result is the clue.' } as CastLine,
    /** Who answers when the source picked can't prove it. */
    sourceWho: 'looker' as CastRole,
    tryAgain: { who: 'lead', text: "Don't guess. Read the clues. We can call the Huddle again when we're ready." } as CastLine,
  },
  solve: {
    /** Says which fact was changed and which source proves it. */
    caseWho: 'lead' as CastRole,
    caseText: (changed: string, sourceName: string) => `It was this fact: "${changed}" The ${sourceName} proves it.`,
    /** Gives the true fact after Glint's reveal. */
    truthWho: 'guide' as CastRole,
    truthText: (truth: string) => `The true fact: ${truth}`,
  },
  /** Back on campus after the case. */
  home: [
    { who: 'keeper', text: 'The board in the hall stopped changing. It says the true fact now.' },
    { who: 'looker', text: 'And there is no feather under it this time.' },
    { who: 'guide', text: 'Well done, detectives. You did not guess. You read the clues, and you checked them.' },
  ] as CastLine[],
  /** When a level opens for the first time. */
  levelIntro: {
    2: { who: 'guide', text: 'This time the whole street is out, and Glint is bolder. Listen for a chime: it means Glint changed a paper.' },
    3: { who: 'guide', text: 'Careful now. A rumor is going around town. When lots of people say something, check it anyway.' },
  } as Record<number, CastLine>,
  /** For the grown-ups page. */
  credits: `${CAST.lead.name}, ${CAST.looker.name}, ${CAST.keeper.name} and ${CAST.guide.name} are from the Learning Adventures stories.`,
};
