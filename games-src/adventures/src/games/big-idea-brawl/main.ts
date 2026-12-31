import '@fontsource/atkinson-hyperlegible/400.css';
import '@fontsource/atkinson-hyperlegible/700.css';
import '@fontsource/fredoka/500.css';
import '@fontsource/fredoka/600.css';
import './brawl.css';
import { RunScreens } from './runUi';
import { BrawlMatch } from './stage';

// Big Idea Brawl: runs through the Hall of Big Ideas, or one match between
// two of six Legends, with the fighters drawn from Sorceress video frames.
// Opens on the title card.
const match = new BrawlMatch(document.getElementById('app')!, { art: 'sorceress' });
new RunScreens(match);
match.showIntro();
