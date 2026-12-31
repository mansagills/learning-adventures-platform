import '@fontsource/atkinson-hyperlegible/400.css';
import '@fontsource/atkinson-hyperlegible/700.css';
import '@fontsource/fredoka/500.css';
import '@fontsource/fredoka/600.css';
import './brawl.css';
import { BrawlMatch } from './stage';

// Big Idea Brawl: pick two of six Legends and play a match, with the fighters
// drawn from Sorceress video frames. Opens on the title card.
const match = new BrawlMatch(document.getElementById('app')!, { art: 'sorceress' });
match.showIntro();
