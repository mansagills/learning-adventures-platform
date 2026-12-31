import json, sys
m = json.load(open(sys.argv[1]))
HAND = {'tesla': [132, -425], 'einstein': [-122, -382], 'banneker': [140, -420], 'curie': [116, -416], 'johnson': [149, -375], 'woods': [158, -415]}
FACES = {'einstein': -1}
NAME = {w: w.upper() + '_SPRITES' for w in HAND}
out = ["// Generated from Sorceress clips by the frame pipeline (see docs/BIG_IDEA_BRAWL_PLAN.md, \"Sorceress art test\").",
       "// Sizes are in sprite pixels: `anchor` is where the feet meet the floor, `hand` is the glowing prop, relative to the anchor.",
       "",
       "export interface SpriteFrame { file: string; t: number }",
       "export interface SpriteSheet {",
       "  height: number;",
       "  anchor: [number, number];",
       "  size: [number, number];",
       "  hand: [number, number];",
       "  /** Which way the art faces: 1 = screen right, -1 = screen left. */",
       "  faces: 1 | -1;",
       "  clips: { idle: SpriteFrame[]; attack: SpriteFrame[]; hit?: SpriteFrame[]; victory?: SpriteFrame[] };",
       "}"]
for who, d in m.items():
    out += ["", f"export const {NAME[who]}: SpriteSheet = {{",
            f"  height: {d['height']},", f"  anchor: [{d['anchor'][0]}, {d['anchor'][1]}],",
            f"  size: [{d['size'][0]}, {d['size'][1]}],", f"  hand: [{HAND[who][0]}, {HAND[who][1]}],", f"  faces: {FACES.get(who, 1)},", "  clips: {"]
    for name in ['idle', 'attack', 'hit', 'victory']:
        if name not in d['clips']: continue
        fr = ", ".join("{ file: '%s', t: %s }" % (f['file'], repr(round(f['t'], 3))) for f in d['clips'][name])
        out.append(f"    {name}: [{fr}],")
    out += ["  },", "};"]
print("\n".join(out))
