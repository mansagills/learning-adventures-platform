// Generated from Sorceress clips by the frame pipeline (see docs/BIG_IDEA_BRAWL_PLAN.md, "Sorceress art test").
// Sizes are in sprite pixels: `anchor` is where the feet meet the floor, `hand` is the glowing prop, relative to the anchor.

export interface SpriteFrame { file: string; t: number }
export interface SpriteSheet {
  height: number;
  anchor: [number, number];
  size: [number, number];
  hand: [number, number];
  /** Which way the art faces: 1 = screen right, -1 = screen left. */
  faces: 1 | -1;
  clips: { idle: SpriteFrame[]; attack: SpriteFrame[]; hit?: SpriteFrame[]; victory?: SpriteFrame[] };
}

export const TESLA_SPRITES: SpriteSheet = {
  height: 529,
  anchor: [544, 586],
  size: [1088, 604],
  hand: [132, -425],
  faces: 1,
  clips: {
    idle: [{ file: 'tesla-idle-00.webp', t: 0.0 }, { file: 'tesla-idle-01.webp', t: 0.333 }, { file: 'tesla-idle-02.webp', t: 0.667 }, { file: 'tesla-idle-03.webp', t: 1.0 }, { file: 'tesla-idle-04.webp', t: 1.333 }, { file: 'tesla-idle-05.webp', t: 1.667 }],
    attack: [{ file: 'tesla-attack-00.webp', t: 0.0 }, { file: 'tesla-attack-01.webp', t: 0.167 }, { file: 'tesla-attack-02.webp', t: 0.333 }, { file: 'tesla-attack-03.webp', t: 0.5 }, { file: 'tesla-attack-04.webp', t: 0.667 }, { file: 'tesla-attack-05.webp', t: 0.833 }, { file: 'tesla-attack-06.webp', t: 1.0 }, { file: 'tesla-attack-07.webp', t: 1.267 }, { file: 'tesla-attack-08.webp', t: 1.6 }, { file: 'tesla-attack-09.webp', t: 1.8 }, { file: 'tesla-attack-10.webp', t: 2.0 }],
    hit: [{ file: 'tesla-hit-00.webp', t: 0.467 }, { file: 'tesla-hit-01.webp', t: 0.733 }, { file: 'tesla-hit-02.webp', t: 1.133 }, { file: 'tesla-hit-03.webp', t: 1.533 }],
    victory: [{ file: 'tesla-victory-00.webp', t: 1.0 }, { file: 'tesla-victory-01.webp', t: 1.333 }, { file: 'tesla-victory-02.webp', t: 2.0 }],
  },
};

export const EINSTEIN_SPRITES: SpriteSheet = {
  height: 507,
  anchor: [544, 586],
  size: [1088, 604],
  hand: [-122, -382],
  faces: -1,
  clips: {
    idle: [{ file: 'einstein-idle-00.webp', t: 0.0 }, { file: 'einstein-idle-01.webp', t: 0.333 }, { file: 'einstein-idle-02.webp', t: 0.667 }, { file: 'einstein-idle-03.webp', t: 1.0 }, { file: 'einstein-idle-04.webp', t: 1.333 }, { file: 'einstein-idle-05.webp', t: 1.667 }],
    attack: [{ file: 'einstein-attack-00.webp', t: 0.0 }, { file: 'einstein-attack-01.webp', t: 0.4 }, { file: 'einstein-attack-02.webp', t: 0.733 }, { file: 'einstein-attack-03.webp', t: 1.067 }, { file: 'einstein-attack-04.webp', t: 1.4 }, { file: 'einstein-attack-05.webp', t: 1.733 }, { file: 'einstein-attack-06.webp', t: 2.0 }],
    hit: [{ file: 'einstein-hit-00.webp', t: 0.667 }, { file: 'einstein-hit-01.webp', t: 1.0 }, { file: 'einstein-hit-02.webp', t: 1.4 }, { file: 'einstein-hit-03.webp', t: 2.0 }],
    victory: [{ file: 'einstein-victory-00.webp', t: 1.0 }, { file: 'einstein-victory-01.webp', t: 1.5 }, { file: 'einstein-victory-02.webp', t: 2.0 }],
  },
};

export const BANNEKER_SPRITES: SpriteSheet = {
  height: 506,
  anchor: [544, 586],
  size: [1088, 604],
  hand: [140, -420],
  faces: 1,
  clips: {
    idle: [{ file: 'banneker-idle-00.webp', t: 0.0 }, { file: 'banneker-idle-01.webp', t: 0.333 }, { file: 'banneker-idle-02.webp', t: 0.667 }, { file: 'banneker-idle-03.webp', t: 1.0 }, { file: 'banneker-idle-04.webp', t: 1.333 }, { file: 'banneker-idle-05.webp', t: 1.667 }],
    attack: [{ file: 'banneker-attack-00.webp', t: 0.0 }, { file: 'banneker-attack-01.webp', t: 0.2 }, { file: 'banneker-attack-02.webp', t: 0.4 }, { file: 'banneker-attack-03.webp', t: 0.6 }, { file: 'banneker-attack-04.webp', t: 0.8 }, { file: 'banneker-attack-05.webp', t: 1.067 }, { file: 'banneker-attack-06.webp', t: 1.4 }, { file: 'banneker-attack-07.webp', t: 1.8 }],
    hit: [{ file: 'banneker-hit-00.webp', t: 0.467 }, { file: 'banneker-hit-01.webp', t: 0.733 }, { file: 'banneker-hit-02.webp', t: 1.133 }, { file: 'banneker-hit-03.webp', t: 1.533 }],
  },
};

export const CURIE_SPRITES: SpriteSheet = {
  height: 501,
  anchor: [544, 586],
  size: [1088, 604],
  hand: [116, -416],
  faces: 1,
  clips: {
    idle: [{ file: 'curie-idle-00.webp', t: 0.0 }, { file: 'curie-idle-01.webp', t: 0.333 }, { file: 'curie-idle-02.webp', t: 0.667 }, { file: 'curie-idle-03.webp', t: 1.0 }, { file: 'curie-idle-04.webp', t: 1.333 }, { file: 'curie-idle-05.webp', t: 1.667 }],
    attack: [{ file: 'curie-attack-00.webp', t: 0.0 }, { file: 'curie-attack-01.webp', t: 0.2 }, { file: 'curie-attack-02.webp', t: 0.4 }, { file: 'curie-attack-03.webp', t: 0.6 }, { file: 'curie-attack-04.webp', t: 0.8 }, { file: 'curie-attack-05.webp', t: 1.067 }, { file: 'curie-attack-06.webp', t: 1.4 }, { file: 'curie-attack-07.webp', t: 1.8 }],
    hit: [{ file: 'curie-hit-00.webp', t: 0.467 }, { file: 'curie-hit-01.webp', t: 0.733 }, { file: 'curie-hit-02.webp', t: 1.133 }, { file: 'curie-hit-03.webp', t: 1.533 }],
  },
};

export const JOHNSON_SPRITES: SpriteSheet = {
  height: 500,
  anchor: [544, 586],
  size: [1088, 604],
  hand: [149, -375],
  faces: 1,
  clips: {
    idle: [{ file: 'johnson-idle-00.webp', t: 0.0 }, { file: 'johnson-idle-01.webp', t: 0.333 }, { file: 'johnson-idle-02.webp', t: 0.667 }, { file: 'johnson-idle-03.webp', t: 1.0 }, { file: 'johnson-idle-04.webp', t: 1.333 }, { file: 'johnson-idle-05.webp', t: 1.667 }],
    attack: [{ file: 'johnson-attack-00.webp', t: 0.0 }, { file: 'johnson-attack-01.webp', t: 0.2 }, { file: 'johnson-attack-02.webp', t: 0.4 }, { file: 'johnson-attack-03.webp', t: 0.6 }, { file: 'johnson-attack-04.webp', t: 0.8 }, { file: 'johnson-attack-05.webp', t: 1.067 }, { file: 'johnson-attack-06.webp', t: 1.4 }, { file: 'johnson-attack-07.webp', t: 1.8 }],
    hit: [{ file: 'johnson-hit-00.webp', t: 0.467 }, { file: 'johnson-hit-01.webp', t: 0.733 }, { file: 'johnson-hit-02.webp', t: 1.133 }, { file: 'johnson-hit-03.webp', t: 1.533 }],
  },
};

export const WOODS_SPRITES: SpriteSheet = {
  height: 487,
  anchor: [544, 586],
  size: [1088, 604],
  hand: [158, -415],
  faces: 1,
  clips: {
    idle: [{ file: 'woods-idle-00.webp', t: 0.0 }, { file: 'woods-idle-01.webp', t: 0.333 }, { file: 'woods-idle-02.webp', t: 0.667 }, { file: 'woods-idle-03.webp', t: 1.0 }, { file: 'woods-idle-04.webp', t: 1.333 }, { file: 'woods-idle-05.webp', t: 1.667 }],
    attack: [{ file: 'woods-attack-00.webp', t: 0.0 }, { file: 'woods-attack-01.webp', t: 0.2 }, { file: 'woods-attack-02.webp', t: 0.4 }, { file: 'woods-attack-03.webp', t: 0.6 }, { file: 'woods-attack-04.webp', t: 0.8 }, { file: 'woods-attack-05.webp', t: 1.067 }, { file: 'woods-attack-06.webp', t: 1.4 }, { file: 'woods-attack-07.webp', t: 1.8 }],
    hit: [{ file: 'woods-hit-00.webp', t: 0.467 }, { file: 'woods-hit-01.webp', t: 0.733 }, { file: 'woods-hit-02.webp', t: 1.133 }, { file: 'woods-hit-03.webp', t: 1.533 }],
  },
};
