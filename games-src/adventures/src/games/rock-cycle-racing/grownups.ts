import type { GrownupsContent } from '../../kit/ui/grownups';

/** The "For grown-ups" page for Rock Cycle Racing. */
export const GROWNUPS: GrownupsContent = {
  game: 'Rock Cycle Racing',
  grades: '3 to 5 (with stretch questions for 6 and 7)',
  summary:
    'Your child races as a rock. Each fork on a track is a real process of the rock cycle, and the way they pick decides what rock they become. An Order Card gives each race a goal, a Deep Time Clock shows how long each change really takes, and a question gate on each track checks the idea behind the race. Between races, the Volcano Lab teaches how volcanoes work and how scientists keep people safe. There are four legs (the Lava Run, the River Run, Layer Bay and the Deep Squeeze), and a Grand Prix finale of four night races that goes all the way round the cycle, starting each race as the rock the last one made.',
  teaches: [
    { title: 'Level 1', text: 'Magma and lava are melted rock. Slow cooling makes big crystals (granite); fast cooling makes tiny ones (basalt). Weathering breaks rock into pieces, and water and wind carry them. Sediment settles in layers, and heat and squeezing change rock without melting it.' },
    { title: 'Level 2', text: 'Gas makes holes (pumice). Big pieces drop first and fine bits travel farthest (gravel, sand, mud). The difference between weathering (breaking) and erosion (carrying). Pressing and gluing turn sediment into sandstone, shale and limestone; the bottom layer is the oldest; fossils are found in sedimentary rock.' },
    { title: 'Level 3', text: 'Why rocks keep changing by many paths, not in a fixed order; how long each change takes; reading the clues a rock holds about how it formed. More heat and squeezing change shale to slate, schist and gneiss, and limestone to marble; only melting makes magma again.' },
    { title: 'The Volcano Lab', text: 'The parts of a volcano, why volcanoes have different shapes, the warning signs before an eruption, and why most volcanoes ring the Pacific.' },
  ],
  standards: [
    { code: '4-ESS2-1', text: 'Effects of weathering and erosion by water and wind.' },
    { code: '4-ESS2-2', text: 'Patterns of Earth’s features on maps, such as volcanoes along the edges of the Pacific.' },
    { code: '4-ESS3-2', text: 'Ways to reduce the effects of natural Earth processes on people, such as volcano warnings.' },
    { code: '2-ESS1-1', text: 'Some Earth events happen quickly and others very slowly (the Deep Time Clock).' },
    { code: '4-ESS1-1', text: 'Rock layers and the fossils in them show changes over time.' },
    { code: 'MS-ESS2-1 (stretch)', text: 'The cycling of Earth’s materials: how rocks form and change.' },
  ],
  talk: [
    'After a race, ask: "What rock did you become, and what happened to you on the way?"',
    'Ask why granite has big crystals but basalt does not. (Slow cooling gives crystals time to grow.)',
    'On a walk, pick up a pebble. Is it round or sharp? Round pebbles have been rolled by water for a long time.',
    'Ask how scientists know a volcano might erupt soon, and what a family should do if they hear a warning.',
    'Stack books or towels in a pile and ask which one went down first. (The bottom one: in rock layers, the bottom layer is the oldest.)',
    'After the Grand Prix, ask your child to tell the story of their rock all the way round the cycle.',
  ],
  help: [
    'Let your child steer; the game gently helps a racer who lets go, and there is no way to lose a race.',
    'Easy mode in the pit makes the racer slower and gentler on the walls, and gives a second jump.',
    'Every question can be read aloud. A wrong answer gets a kind fix and a hint, and the second wrong answer shows a picture and outlines the right answer.',
    'The Rock Collection cards each have a safe test to try at home, such as floating pumice in water or settling soil in a jar.',
  ],
  simplifies: [
    'A real rock takes thousands to millions of years to change. The Deep Time Clock shows the real times, but the race takes a minute or two.',
    'The racer turns into one rock at the finish. Real changes happen bit by bit, and real rocks are often mixes.',
    'Volcano shapes are shown as three simple types. Many real volcanoes are somewhere in between.',
    'Sediment such as sand and mud is not yet rock. The game lists it in the collection so children see what the next step of the cycle starts from.',
  ],
  credits: [
    'Learning design based on the original Rock Cycle Racing game, with the Volcano Explorer Lab activity merged in, rebuilt by Learning Adventures.',
    'Art, music and sound by Learning Adventures, made in code. No images, sounds or fonts are loaded from other websites.',
  ],
};
