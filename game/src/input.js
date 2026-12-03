// Keyboard and mouse input for Syllable Storm. Clicks map from the page's
// canvas box into the game's 1280x800 coordinates; keys type syllables.
import { PLAY_W, PLAY_H } from './game.js';

export function attachInput(canvas, game) {
  canvas.addEventListener('click', (ev) => {
    const r = canvas.getBoundingClientRect();
    const x = ((ev.clientX - r.left) / r.width) * PLAY_W;
    const y = ((ev.clientY - r.top) / r.height) * PLAY_H;
    game.clickAt(x, y);
  });
  window.addEventListener('keydown', (ev) => {
    if (ev.key === 'Enter' || ev.key === ' ') {
      if (game.state === 'title' || game.state === 'over' || game.state === 'win') {
        ev.preventDefault();
        game.start();
      }
      return;
    }
    if (game.state === 'playing') game.typeLetter(ev.key);
  });
}
