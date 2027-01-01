# Big Idea Brawl sprite tools

These scripts turn Sorceress animation clips into the WebP frames and
`sorc/frames.ts` that Big Idea Brawl plays. They need Python 3 with Pillow and
NumPy. Nothing here runs in the game build; you only use them when a Legend's
art changes.

## Steps

1. In Sorceress (Auto-Sprite), open the Legend's clip with "View source video".
   Set the "Scrub frames" slider to each frame you want and take a screenshot of
   the video area. Put each Legend's clips in folders such as
   `curie_idle/f00.png`, `curie_attack/f06.png`, `curie_hit/f14.png`
   (the number is the video frame, 30 per second).
   `grab.sh MARKER DEST f00 f10 ...` copies screenshots newer than a marker file
   into a folder with those names.
2. Build the sprites: `python3 build_sprites.py OUT [legend,legend]`.
   It keys out the green screen (`key.py`), recolors faint glow (`TINT`),
   wipes any stray marks listed in `ERASE` (code repair for frames that
   regenerating doesn't fix), lines every frame up on the feet, and writes
   WebP frames plus `manifest.json`. Set `BRAWL_FRAMES` to the folder
   where step 1 left the frames (default `./frames`).
3. Write the frame list: `python3 write_frames_ts.py OUT/manifest.json > ../../src/games/big-idea-brawl/sorc/frames.ts`,
   then copy the WebP files into `src/games/big-idea-brawl/sorc/`.
   `HAND` (where the glowing prop is, in sprite pixels from the feet) and
   `FACES` (which way the art faces) are set by hand in that script;
   `build_sprites.py` prints a `hand` guess to start from.

Frame picks used so far: idle 0, 10, 20, 30, 40, 50; attack 0, 6, 12, 18, 24,
32, 42, 54; hit 14, 22, 34, 46 (lined up on frame 46).

## Villains (story mode)

The nine villains use the same steps with `BRAWL_VILLAINS=1` (their clip
list is `VILLAINS` in `build_sprites.py`). A frame name like
`ecl_idle/f00=f34` borrows a frame from another clip under a new time, which
ends a hit clip back in the idle stance when the video never comes back up.
`SIZE` bakes each villain's height next to the Legends into the frames,
`LIFT` floats the fliers, and `TINT` recolors smoke and mist that keyed out
greenish. Then write the frame list with
`python3 write_frames_ts.py OUT/manifest.json --villains > ../../src/games/big-idea-brawl/sorc/villainFrames.ts`.
Set `BRAWL_Q` for the WebP quality (villains use 74).
