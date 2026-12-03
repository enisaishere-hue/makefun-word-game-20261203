// Syllable Storm bootstrap: one canvas, one game, one animation loop.
// With ?shot=howto|play|end the page draws a single fixed scene instead,
// so screenshots are deterministic.
import { StormGame } from './game.js';
import { drawGame } from './render.js';
import { attachInput } from './input.js';
import { setupShot } from './shots.js';

const canvas = document.getElementById('game');
const ctx = canvas.getContext('2d');
const params = new URLSearchParams(location.search);
const seed = Number(params.get('seed') || '1');
const game = new StormGame(seed);
window.__game = game;

const shot = params.get('shot');
if (shot) {
  setupShot(game, shot);
  drawGame(ctx, game, 1.0);
} else {
  attachInput(canvas, game);
  let last = performance.now();
  const loop = (now) => {
    const dt = Math.min(0.05, (now - last) / 1000);
    last = now;
    game.update(dt);
    drawGame(ctx, game, now / 1000);
    requestAnimationFrame(loop);
  };
  requestAnimationFrame(loop);
}
