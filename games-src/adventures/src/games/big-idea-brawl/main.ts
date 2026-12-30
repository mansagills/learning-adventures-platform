import '@fontsource/atkinson-hyperlegible/400.css';
import '@fontsource/atkinson-hyperlegible/700.css';
import '@fontsource/fredoka/500.css';
import '@fontsource/fredoka/600.css';
import './brawl.css';
import { BrawlMatch } from './stage';

// Big Idea Brawl: one match, Nikola Tesla (you) against Albert Einstein, with
// the fighters drawn from Sorceress video frames.
const match = new BrawlMatch(document.getElementById('app')!, { art: 'sorceress' });
match.showIntro();
