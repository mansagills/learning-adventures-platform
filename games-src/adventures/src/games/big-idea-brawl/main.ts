import '@fontsource/atkinson-hyperlegible/400.css';
import '@fontsource/atkinson-hyperlegible/700.css';
import '@fontsource/fredoka/500.css';
import '@fontsource/fredoka/600.css';
import './brawl.css';
import { BrawlMatch } from './stage';
import { StoryScreens } from './story/storyUi';

// Big Idea Brawl: story mode (six Legends freed from the Collector's jars),
// or a friendly match between two Legends in the Training Room. The fighters
// and villains are drawn from Sorceress video frames. Opens on the title card.
// (Runs, in runUi.ts, are built but not offered yet: they will come back as Rift Runs.)
const match = new BrawlMatch(document.getElementById('app')!, { art: 'sorceress' });
new StoryScreens(match);
match.showIntro();
