// Generated from Sorceress clips by the frame pipeline (see docs/BIG_IDEA_BRAWL_PLAN.md, "Sorceress art test").
// Sizes are in sprite pixels: `anchor` is where the feet meet the floor, `hand` is the glowing prop, relative to the anchor.

export interface SpriteFrame { file: string; t: number }
export interface SpriteSheet {
  height: number;
  anchor: [number, number];
  size: [number, number];
  hand: [number, number];
  clips: { idle: SpriteFrame[]; attack: SpriteFrame[]; hit?: SpriteFrame[]; victory?: SpriteFrame[] };
}

export const TESLA_SPRITES: SpriteSheet = {
  height: 529,
  anchor: [544, 586],
  size: [1088, 604],
  hand: [132, -425],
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
  clips: {
    idle: [{ file: 'einstein-idle-00.webp', t: 0.0 }, { file: 'einstein-idle-01.webp', t: 0.333 }, { file: 'einstein-idle-02.webp', t: 0.667 }, { file: 'einstein-idle-03.webp', t: 1.0 }, { file: 'einstein-idle-04.webp', t: 1.333 }, { file: 'einstein-idle-05.webp', t: 1.667 }],
    attack: [{ file: 'einstein-attack-00.webp', t: 0.0 }, { file: 'einstein-attack-01.webp', t: 0.4 }, { file: 'einstein-attack-02.webp', t: 0.733 }, { file: 'einstein-attack-03.webp', t: 1.067 }, { file: 'einstein-attack-04.webp', t: 1.4 }, { file: 'einstein-attack-05.webp', t: 1.733 }, { file: 'einstein-attack-06.webp', t: 2.0 }],
    hit: [{ file: 'einstein-hit-00.webp', t: 0.667 }, { file: 'einstein-hit-01.webp', t: 1.0 }, { file: 'einstein-hit-02.webp', t: 1.4 }, { file: 'einstein-hit-03.webp', t: 2.0 }],
    victory: [{ file: 'einstein-victory-00.webp', t: 1.0 }, { file: 'einstein-victory-01.webp', t: 1.5 }, { file: 'einstein-victory-02.webp', t: 2.0 }],
  },
};
