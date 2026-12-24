import '@fontsource/atkinson-hyperlegible/400.css';
import '@fontsource/atkinson-hyperlegible/700.css';
import '@fontsource/fredoka/500.css';
import '@fontsource/fredoka/600.css';
import '../../kit/ui/kit.css';
import './akb.css';
import './akb-game.css';
import './akb-help.css';
import './akb-book.css';
import { Game } from './game';

function boot(): void {
  const host = document.getElementById('app')!;
  try {
    new Game(host).start();
  } catch (err) {
    console.error(err);
    host.innerHTML =
      '<div class="screen"><div class="panel title-card"><h1>Kingdom Builders: Africa</h1><p>Sorry, this browser could not start the game. It needs 3D graphics (WebGL). Please try a current version of Chrome, Edge, Safari or Firefox.</p></div></div>';
  }
}

boot();
