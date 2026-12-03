// All drawing for Syllable Storm: storm sky, falling tiles, HUD and screens.
// Pure canvas 2D; no images, no network.
import { PLAY_W, PLAY_H } from './game.js';
import { TILE_W, TILE_H } from './tiles.js';

const SKY_TOP = '#141b3d';
const SKY_BOTTOM = '#0a2e3f';
const FLOOR_Y = 720;

function roundRect(ctx, x, y, w, h, r) {
  ctx.beginPath();
  ctx.moveTo(x + r, y);
  ctx.arcTo(x + w, y, x + w, y + h, r);
  ctx.arcTo(x + w, y + h, x, y + h, r);
  ctx.arcTo(x, y + h, x, y, r);
  ctx.arcTo(x, y, x + w, y, r);
  ctx.closePath();
}

function drawSky(ctx, t) {
  const g = ctx.createLinearGradient(0, 0, 0, PLAY_H);
  g.addColorStop(0, SKY_TOP);
  g.addColorStop(1, SKY_BOTTOM);
  ctx.fillStyle = g;
  ctx.fillRect(0, 0, PLAY_W, PLAY_H);
  // Clouds: slow dark blobs drifting across the sky.
  ctx.fillStyle = 'rgba(20, 28, 64, 0.85)';
  for (let i = 0; i < 6; i++) {
    const cx = ((i * 260 + t * 12) % (PLAY_W + 240)) - 120;
    const cy = 40 + (i % 3) * 46;
    ctx.beginPath();
    ctx.ellipse(cx, cy, 150, 34, 0, 0, Math.PI * 2);
    ctx.fill();
  }
  // Rain: short diagonal streaks, positions from a fixed hash of the index.
  ctx.strokeStyle = 'rgba(160, 190, 255, 0.35)';
  ctx.lineWidth = 2;
  ctx.beginPath();
  for (let i = 0; i < 70; i++) {
    const rx = (i * 197.3) % PLAY_W;
    const ry = ((i * 89.7) + t * 420) % PLAY_H;
    ctx.moveTo(rx, ry);
    ctx.lineTo(rx - 8, ry + 22);
  }
  ctx.stroke();
}

function drawTile(ctx, tile) {
  // Every tile looks the same: only its text tells whether it is the next
  // syllable or a trap. Reading, not colour, is the game.
  ctx.fillStyle = '#f5b942';
  roundRect(ctx, tile.x, tile.y, TILE_W, TILE_H, 12);
  ctx.fill();
  ctx.strokeStyle = 'rgba(255,255,255,0.65)';
  ctx.lineWidth = 2;
  ctx.stroke();
  ctx.fillStyle = '#101736';
  ctx.font = 'bold 26px system-ui, sans-serif';
  ctx.textAlign = 'center';
  ctx.textBaseline = 'middle';
  ctx.fillText(tile.text, tile.x + TILE_W / 2, tile.y + TILE_H / 2 + 1);
}

function drawWordHud(ctx, game) {
  const word = game.currentWord();
  if (!word) return;
  ctx.textAlign = 'center';
  ctx.textBaseline = 'middle';
  ctx.font = 'bold 15px system-ui, sans-serif';
  ctx.fillStyle = '#9aa7d8';
  ctx.fillText(`FRONT ${game.front + 1}/5 · ${game.themeName.toUpperCase()} · WORD ${game.wordIdx + 1}/3`, PLAY_W / 2, 34);
  // Part slots: caught parts green, the next part amber, the rest dim.
  const gap = 14;
  const slotW = 86;
  const total = word.parts.length * slotW + (word.parts.length - 1) * gap;
  let x = (PLAY_W - total) / 2;
  const y = 58;
  word.parts.forEach((part, i) => {
    const done = i < game.caught;
    const next = i === game.caught;
    ctx.fillStyle = done ? '#37c978' : next ? '#f5b942' : '#232c52';
    roundRect(ctx, x, y, slotW, 52, 10);
    ctx.fill();
    ctx.strokeStyle = next ? '#ffe08a' : 'rgba(255,255,255,0.25)';
    ctx.lineWidth = next ? 3 : 1;
    ctx.stroke();
    ctx.fillStyle = done || next ? '#101736' : '#8b96c4';
    ctx.font = 'bold 24px system-ui, sans-serif';
    ctx.fillText(done || next ? part : '·'.repeat(Math.max(1, part.length)), x + slotW / 2, y + 27);
    x += slotW + gap;
  });
  // Lives and score.
  ctx.textAlign = 'left';
  ctx.font = 'bold 22px system-ui, sans-serif';
  ctx.fillStyle = '#ff6b81';
  ctx.fillText('♥'.repeat(game.lives) + '♡'.repeat(3 - game.lives), 28, 40);
  ctx.textAlign = 'right';
  ctx.fillStyle = '#e8ecff';
  ctx.fillText(`SCORE ${game.score}`, PLAY_W - 28, 40);
  ctx.textAlign = 'left';
  ctx.font = '16px system-ui, sans-serif';
  ctx.fillStyle = '#9aa7d8';
  ctx.fillText(game.typed ? `typing: ${game.typed}` : 'type a falling syllable or click it', 28, 150);
  ctx.fillText(`Words done: ${game.wordsDone}`, 28, 176);
}

function drawTitle(ctx, game, t) {
  drawSky(ctx, t);
  ctx.textAlign = 'center';
  ctx.textBaseline = 'middle';
  ctx.fillStyle = '#ffd166';
  ctx.font = 'bold 84px system-ui, sans-serif';
  ctx.fillText('SYLLABLE', PLAY_W / 2, 180);
  ctx.fillText('STORM', PLAY_W / 2, 270);
  ctx.fillStyle = '#e8ecff';
  ctx.font = '26px system-ui, sans-serif';
  ctx.fillText('Catch the syllables in order. Rebuild the word before the storm wins.', PLAY_W / 2, 330);
  // How-to panel: the rules, the controls and the twist, on screen.
  const px = 240;
  const py = 380;
  const pw = PLAY_W - 480;
  const ph = 260;
  ctx.fillStyle = 'rgba(10, 16, 44, 0.82)';
  roundRect(ctx, px, py, pw, ph, 16);
  ctx.fill();
  ctx.strokeStyle = '#2c3a6e';
  ctx.lineWidth = 2;
  ctx.stroke();
  const lines = [
    ['HOW TO PLAY', '#ffd166', 'bold 22px system-ui, sans-serif'],
    ['A word breaks into syllables that rain from the sky.', '#e8ecff', '20px system-ui, sans-serif'],
    ['Catch the NEXT syllable of the word, in order — click it or type it.', '#e8ecff', '20px system-ui, sans-serif'],
    ['Trap syllables from other words cost 1 life. You have 3.', '#ff9fb0', '20px system-ui, sans-serif'],
    ['Finish 3 words to clear a front (+100). Clear all 5 fronts to win.', '#e8ecff', '20px system-ui, sans-serif'],
    ['Syllable +10 · Word +50 · Front +100', '#9aa7d8', '18px system-ui, sans-serif'],
  ];
  let ly = py + 44;
  for (const [text, color, font] of lines) {
    ctx.fillStyle = color;
    ctx.font = font;
    ctx.fillText(text, PLAY_W / 2, ly);
    ly += 34;
  }
  ctx.fillStyle = '#37c978';
  ctx.font = 'bold 24px system-ui, sans-serif';
  ctx.fillText('Press Enter or click to start', PLAY_W / 2, 700);
}

function drawFront(ctx, game) {
  drawSky(ctx, 1);
  ctx.textAlign = 'center';
  ctx.textBaseline = 'middle';
  ctx.fillStyle = '#37c978';
  ctx.font = 'bold 64px system-ui, sans-serif';
  ctx.fillText(`FRONT ${game.front + 1}: ${game.themeName.toUpperCase()}`, PLAY_W / 2, 350);
  ctx.fillStyle = '#e8ecff';
  ctx.font = '28px system-ui, sans-serif';
  ctx.fillText(game.message, PLAY_W / 2, 420);
  ctx.fillStyle = '#ffd166';
  ctx.font = 'bold 30px system-ui, sans-serif';
  ctx.fillText(`+100 bonus · Score ${game.score}`, PLAY_W / 2, 480);
}

function drawEnd(ctx, game, won) {
  drawSky(ctx, 1);
  ctx.textAlign = 'center';
  ctx.textBaseline = 'middle';
  ctx.fillStyle = won ? '#37c978' : '#ff6b81';
  ctx.font = 'bold 72px system-ui, sans-serif';
  ctx.fillText(won ? 'STORM CLEARED!' : 'THE STORM WON', PLAY_W / 2, 290);
  ctx.fillStyle = '#e8ecff';
  ctx.font = '26px system-ui, sans-serif';
  ctx.fillText(game.message, PLAY_W / 2, 360);
  ctx.fillStyle = '#ffd166';
  ctx.font = 'bold 40px system-ui, sans-serif';
  ctx.fillText(`FINAL SCORE ${game.score}`, PLAY_W / 2, 440);
  ctx.fillStyle = '#9aa7d8';
  ctx.font = '22px system-ui, sans-serif';
  ctx.fillText(`Words rebuilt: ${game.wordsDone} of 15`, PLAY_W / 2, 500);
  ctx.fillStyle = '#37c978';
  ctx.font = 'bold 24px system-ui, sans-serif';
  ctx.fillText('Press Enter or click to play again', PLAY_W / 2, 590);
}

export function drawGame(ctx, game, t) {
  ctx.save();
  if (game.shake > 0) {
    ctx.translate((Math.random() - 0.5) * 10 * game.shake, (Math.random() - 0.5) * 10 * game.shake);
  }
  if (game.state === 'title') {
    drawTitle(ctx, game, t);
  } else if (game.state === 'front') {
    drawFront(ctx, game);
  } else if (game.state === 'over') {
    drawEnd(ctx, game, false);
  } else if (game.state === 'win') {
    drawEnd(ctx, game, true);
  } else {
    drawSky(ctx, t);
    drawWordHud(ctx, game);
    for (const tile of game.tiles) drawTile(ctx, tile);
    ctx.strokeStyle = 'rgba(255,255,255,0.25)';
    ctx.lineWidth = 2;
    ctx.beginPath();
    ctx.moveTo(0, FLOOR_Y);
    ctx.lineTo(PLAY_W, FLOOR_Y);
    ctx.stroke();
  }
  ctx.restore();
  if (game.flash > 0) {
    ctx.fillStyle = `rgba(255, 60, 80, ${0.25 * game.flash})`;
    ctx.fillRect(0, 0, PLAY_W, PLAY_H);
  }
}
