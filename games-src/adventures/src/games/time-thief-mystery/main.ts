import '@fontsource/atkinson-hyperlegible/400.css';
import '@fontsource/atkinson-hyperlegible/700.css';
import '@fontsource/fredoka/500.css';
import '@fontsource/fredoka/600.css';
import '../../kit/ui/kit.css';
import './ttm.css';
import { Game } from './game';

function boot(): void {
  const host = document.getElementById('app')!;
  try {
    new Game(host).start();
  } catch (err) {
    console.error(err);
    host.innerHTML =
      '<div class="screen"><div class="panel title-card"><h1 class="logo">Time Thief Mystery</h1><p>Sorry, this browser could not start the game. It needs WebGL, which current versions of Chrome, Edge, Safari and Firefox have. Please try one of those.</p></div></div>';
  }
}

boot();
