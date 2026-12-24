/**
 * Fill the blank: one sentence for each word, with a gap where the word goes.
 * `answer` is the word in the form the sentence needs (scurried, not scurry);
 * `wrong` are two words of the same form that clearly do not fit. A child who
 * plays a Fill the blank card sees the sentence and the three choices, but
 * not the word itself: finding it is the move.
 *
 * Rules (tests/wb.test.ts checks them): the gap is written ___ once, the
 * answer and the wrong words are all different, and none of the wrong words
 * is the word itself.
 */

export interface Fill {
  sentence: string;
  answer: string;
  wrong: [string, string];
}

export const FILLS: Record<string, Fill> = {
  // ------------------------------------------------------------------ Inkpip and the meadow
  gentle: { sentence: 'Hold the baby chick with ___ hands so you do not hurt it.', answer: 'gentle', wrong: ['rough', 'loud'] },
  damp: { sentence: 'My socks were a little ___ after I walked through the wet grass.', answer: 'damp', wrong: ['dry', 'loud'] },
  scurry: { sentence: 'When the cat came, the mouse ___ away on its quick little feet.', answer: 'scurried', wrong: ['yawned', 'melted'] },
  enormous: { sentence: 'The whale was so ___ that it was longer than our boat.', answer: 'enormous', wrong: ['tiny', 'quiet'] },
  tidy: { sentence: 'Mina keeps her desk ___, with every pencil in its cup.', answer: 'tidy', wrong: ['messy', 'hungry'] },
  glance: { sentence: 'I ___ at the clock for just a second and kept reading.', answer: 'glanced', wrong: ['stared', 'baked'] },
  sturdy: { sentence: 'The boards were so ___ that the treehouse never wobbled.', answer: 'sturdy', wrong: ['weak', 'sleepy'] },
  swift: { sentence: 'The ___ fox raced past us before we could even blink.', answer: 'swift', wrong: ['slow', 'sleepy'] },
  leap: { sentence: 'The frog will ___ from the log all the way into the pond.', answer: 'leap', wrong: ['sleep', 'melt'] },
  chilly: { sentence: 'It was a ___ morning, so I put on my coat and hat.', answer: 'chilly', wrong: ['warm', 'hungry'] },
  soggy: { sentence: 'My cereal got ___ because I left it in the milk too long.', answer: 'soggy', wrong: ['dry', 'loud'] },
  drowsy: { sentence: 'After the long trip, the ___ puppy curled up and fell asleep.', answer: 'drowsy', wrong: ['awake', 'angry'] },
  tiny: { sentence: 'The ant was so ___ that it could hide under one crumb.', answer: 'tiny', wrong: ['huge', 'noisy'] },
  shiny: { sentence: 'She polished the apple until it was ___ and sparkled.', answer: 'shiny', wrong: ['dull', 'sleepy'] },
  tumble: { sentence: 'The puppy tripped and ___ all the way down the grassy hill.', answer: 'tumbled', wrong: ['climbed', 'whispered'] },
  grin: { sentence: 'Dad had a huge ___ on his face when he saw the cake I made.', answer: 'grin', wrong: ['frown', 'sneeze'] },
  mend: { sentence: 'Grandma will ___ the hole in my sock with a needle and thread.', answer: 'mend', wrong: ['break', 'eat'] },
  crawl: { sentence: 'The baby is too little to walk, so she likes to ___ across the rug.', answer: 'crawl', wrong: ['run', 'sing'] },
  brave: { sentence: 'The ___ kid jumped into the deep end even though it was scary.', answer: 'brave', wrong: ['sleepy', 'hungry'] },
  proud: { sentence: 'I felt ___ when I read the whole book all by myself.', answer: 'proud', wrong: ['ashamed', 'sleepy'] },
  // ------------------------------------------------------------------ Whisper Woods
  sprout: { sentence: 'After the rain, little green leaves began to ___ in the garden.', answer: 'sprout', wrong: ['wilt', 'sing'] },
  fresh: { sentence: 'We bought ___ bread that was still warm from the oven.', answer: 'fresh', wrong: ['stale', 'noisy'] },
  quiet: { sentence: 'The library is ___ so everyone can read without being bothered.', answer: 'quiet', wrong: ['noisy', 'sticky'] },
  wander: { sentence: 'We like to ___ through the woods with no plan, just to see what we find.', answer: 'wander', wrong: ['sneeze', 'bake'] },
  pause: { sentence: '___ for a moment at the comma, then keep reading.', answer: 'Pause', wrong: ['Shout', 'Jump'] },
  perch: { sentence: 'The little bird likes to ___ on the fence post and look around.', answer: 'perch', wrong: ['swim', 'dig'] },
  chatter: { sentence: 'The friends ___ about their weekend all through lunch.', answer: 'chattered', wrong: ['slept', 'swam'] },
  soar: { sentence: 'We watched the eagle ___ high above the mountains.', answer: 'soar', wrong: ['dive', 'crawl'] },
  prowl: { sentence: 'The cat likes to ___ through the dark garden, looking for mice.', answer: 'prowl', wrong: ['nap', 'sing'] },
  clever: { sentence: 'The ___ fox found a smart way around the fence.', answer: 'clever', wrong: ['foolish', 'sleepy'] },
  alert: { sentence: 'The ___ guard dog heard the gate click right away.', answer: 'alert', wrong: ['sleepy', 'unaware'] },
  glimmer: { sentence: 'Far off in the dark woods, we saw a small ___ of lantern light.', answer: 'glimmer', wrong: ['puddle', 'shout'] },
  drift: { sentence: 'With no wind and no paddle, the leaf began to ___ slowly down the stream.', answer: 'drift', wrong: ['race', 'jump'] },
  murky: { sentence: 'The pond was so ___ that we could not see the fish.', answer: 'murky', wrong: ['clear', 'friendly'] },
  vanish: { sentence: 'The magician waved her hand and made the coin ___.', answer: 'vanish', wrong: ['sing', 'bake'] },
  curious: { sentence: 'The ___ newt peeked under every stone to see what was there.', answer: 'curious', wrong: ['bored', 'sleepy'] },
  gather: { sentence: 'We ___ acorns from the ground and put them all in one basket.', answer: 'gathered', wrong: ['scattered', 'painted'] },
  cautious: { sentence: 'The ___ hiker tested each rock before stepping on it.', answer: 'cautious', wrong: ['careless', 'hungry'] },
  fragile: { sentence: 'The glass bowl is ___, so wrap it in a soft towel before you move it.', answer: 'fragile', wrong: ['sturdy', 'noisy'] },
  journey: { sentence: "Our long ___ to Grandma's house took two whole days.", answer: 'journey', wrong: ['nap', 'sandwich'] },
  // ------------------------------------------------------------------ the half 2 creatures
  peculiar: { sentence: 'The milk had a ___ smell, so we poured it out.', answer: 'peculiar', wrong: ['fresh', 'ordinary'] },
  reluctant: { sentence: 'Sam was ___ to jump into the cold lake, so he waited on the dock.', answer: 'reluctant', wrong: ['eager', 'sandy'] },
  conceal: { sentence: 'The squirrel ___ its nuts under the leaves so no one could find them.', answer: 'concealed', wrong: ['revealed', 'juggled'] },
  abundant: { sentence: 'Berries were so ___ this summer that we picked three full buckets.', answer: 'abundant', wrong: ['scarce', 'quiet'] },
  persevere: { sentence: 'Lena ___ and kept trying until she finished the hard puzzle.', answer: 'persevered', wrong: ['quit', 'sneezed'] },
  consequence: { sentence: 'One ___ of staying up late was feeling tired at school.', answer: 'consequence', wrong: ['cause', 'umbrella'] },
  resolve: { sentence: 'The friends ___ their argument by taking turns.', answer: 'resolved', wrong: ['started', 'painted'] },
  elaborate: { sentence: 'The cake was so ___, with towers, flags and tiny windows.', answer: 'elaborate', wrong: ['simple', 'sleepy'] },
  resilient: { sentence: 'The ___ town rebuilt quickly after the flood.', answer: 'resilient', wrong: ['fragile', 'sleepy'] },
  benevolent: { sentence: 'The ___ baker gave free bread to families in need.', answer: 'benevolent', wrong: ['cruel', 'sleepy'] },
  scrutinize: { sentence: 'The detective ___ every footprint very closely, looking for clues.', answer: 'scrutinized', wrong: ['ignored', 'baked'] },
  ominous: { sentence: '___ dark clouds rolled in, and we knew a storm was coming.', answer: 'Ominous', wrong: ['Hopeful', 'Sleepy'] },
  // ------------------------------------------------------------------ words the rare creatures grow into
  hesitate: { sentence: 'Ava ___ at the top of the slide, not sure she wanted to go.', answer: 'hesitated', wrong: ['rushed', 'sneezed'] },
  nestle: { sentence: 'The puppy likes to ___ into the warm pile of blankets.', answer: 'nestle', wrong: ['shiver', 'argue'] },
  warble: { sentence: 'Every morning a little bird would ___ a happy song outside my window.', answer: 'warble', wrong: ['bark', 'chew'] },
  ascend: { sentence: 'We will ___ the tall stairs to reach the top of the tower.', answer: 'ascend', wrong: ['descend', 'bake'] },
  meander: { sentence: 'The lazy river likes to ___ back and forth through the valley.', answer: 'meander', wrong: ['sprint', 'shout'] },
  dense: { sentence: 'The forest was so ___ that sunlight could barely reach the ground.', answer: 'dense', wrong: ['thin', 'cheerful'] },
  dissolve: { sentence: 'Stir the salt into the water and watch it ___.', answer: 'dissolve', wrong: ['jump', 'sing'] },
  inquisitive: { sentence: 'The ___ boy asked his grandpa a hundred questions about the old map.', answer: 'inquisitive', wrong: ['uninterested', 'sleepy'] },
  // ------------------------------------------------------------------ the half 2 creatures (Inkwell Lake, the Crystal Library, the summit)
  splash: { sentence: 'The kids ___ in the puddles in their rain boots.', answer: 'splashed', wrong: ['slept', 'whispered'] },
  slippery: { sentence: 'Walk slowly: the wet rocks are very ___.', answer: 'slippery', wrong: ['fluffy', 'hungry'] },
  shallow: { sentence: 'The baby pool is ___, so the water only comes up to my knees.', answer: 'shallow', wrong: ['deep', 'noisy'] },
  wobble: { sentence: 'The table will ___ until we fix its short leg.', answer: 'wobble', wrong: ['sing', 'giggle'] },
  patient: { sentence: 'Please be ___ and wait your turn in line.', answer: 'patient', wrong: ['rude', 'impatient'] },
  shelter: { sentence: 'When the storm came, we ran to the ___ by the trail to stay dry.', answer: 'shelter', wrong: ['puddle', 'sandwich'] },
  steady: { sentence: 'Hold the ladder ___ so it does not shake while I climb.', answer: 'steady', wrong: ['shaky', 'sleepy'] },
  plunge: { sentence: 'The otter ___ into the river with a big splash.', answer: 'plunged', wrong: ['floated', 'yawned'] },
  nimble: { sentence: 'The ___ crab darted between the rocks before we could catch it.', answer: 'nimble', wrong: ['clumsy', 'sleepy'] },
  collapse: { sentence: 'The sandcastle will ___ when the big wave hits it.', answer: 'collapse', wrong: ['grow', 'whistle'] },
  stubborn: { sentence: 'The ___ goat would not move off the path, no matter what we did.', answer: 'stubborn', wrong: ['flexible', 'tiny'] },
  shield: { sentence: 'Mom held up her hand to ___ the baby’s eyes from the bright sun.', answer: 'shield', wrong: ['expose', 'tickle'] },
  dazzle: { sentence: 'The fireworks will ___ everyone in town tonight.', answer: 'dazzle', wrong: ['bore', 'soak'] },
  reflect: { sentence: 'On a still day, the lake can ___ the mountains like a mirror.', answer: 'reflect', wrong: ['absorb', 'chase'] },
  transparent: { sentence: 'The window glass is ___, so we can see the garden through it.', answer: 'transparent', wrong: ['opaque', 'hungry'] },
  graceful: { sentence: 'The ___ swan glided slowly across the pond.', answer: 'graceful', wrong: ['clumsy', 'noisy'] },
  ancient: { sentence: 'The museum has ___ pots that were made thousands of years ago.', answer: 'ancient', wrong: ['modern', 'sticky'] },
  unravel: { sentence: 'Pull that loose thread and the whole sweater will ___.', answer: 'unravel', wrong: ['tangle', 'giggle'] },
  vast: { sentence: 'The desert was so ___ that it seemed to stretch all the way to the sky.', answer: 'vast', wrong: ['cramped', 'sleepy'] },
  precise: { sentence: 'The baker measured ___ amounts of flour, not a speck too much.', answer: 'precise', wrong: ['vague', 'noisy'] },
  eloquent: { sentence: 'Her ___ speech made the whole crowd stand up and cheer.', answer: 'eloquent', wrong: ['mumbled', 'sleepy'] },
  // ------------------------------------------------------------------ half 2's growing words (Glimmoth, Prismew, Tomebeak)
  bizarre: { sentence: 'It was ___ to see a penguin waddling down Main Street.', answer: 'bizarre', wrong: ['normal', 'sleepy'] },
  apprehensive: { sentence: 'Leo felt ___ before his first swimming lesson, so Dad held his hand.', answer: 'apprehensive', wrong: ['confident', 'sticky'] },
  camouflage: { sentence: 'The brown moth ___ itself so well that it looked just like tree bark.', answer: 'camouflaged', wrong: ['announced', 'tickled'] },
  luminous: { sentence: 'The ___ moon lit up the whole path through the woods.', answer: 'luminous', wrong: ['dim', 'hungry'] },
  mesmerize: { sentence: 'The glowing jellyfish ___ everyone at the aquarium.', answer: 'mesmerized', wrong: ['bored', 'tickled'] },
  contemplate: { sentence: 'Grandma sat by the window to ___ her next chess move.', answer: 'contemplate', wrong: ['shout', 'sneeze'] },
  visible: { sentence: 'On a clear night, thousands of stars are ___ in the sky.', answer: 'visible', wrong: ['invisible', 'hungry'] },
  elegant: { sentence: 'Aunt Rosa wore an ___ blue dress to the wedding.', answer: 'elegant', wrong: ['awkward', 'angry'] },
  endure: { sentence: 'The hikers had to ___ the cold wind all the way to the top.', answer: 'endure', wrong: ['surrender', 'giggle'] },
  aftermath: { sentence: 'In the ___ of the storm, branches covered every street.', answer: 'aftermath', wrong: ['umbrella', 'sandwich'] },
  negotiate: { sentence: 'The two teams sat down to ___ a fair way to share the field.', answer: 'negotiate', wrong: ['refuse', 'sneeze'] },
  meticulous: { sentence: 'The ___ painter did not leave a single drip on the floor.', answer: 'meticulous', wrong: ['sloppy', 'sleepy'] },
};
