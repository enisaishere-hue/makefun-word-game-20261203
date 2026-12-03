// Syllable Storm: the game state machine. Pure logic, no DOM or canvas here,
// so the rules can be tested headlessly.
import { THEMES, allParts } from './words.js';
import { mulberry32, shuffle, pick, range } from './random.js';
import { makeTile, updateTiles, tileAt, TILE_W } from './tiles.js';

export const FRONT_COUNT = 5;
export const WORDS_PER_FRONT = 3;
export const START_LIVES = 3;
export const POINTS_SYLLABLE = 10;
export const POINTS_WORD = 50;
export const POINTS_FRONT = 100;
export const PLAY_W = 1280;
export const PLAY_H = 800;
const FLOOR_Y = 720;

export class StormGame {
  constructor(seed = 1) {
    this.seed = seed;
    this.reset();
  }

  reset() {
    this.rng = mulberry32(this.seed);
    this.fronts = THEMES.map((t) => shuffle(this.rng, t.words).slice(0, WORDS_PER_FRONT));
    this.front = 0;
    this.wordIdx = 0;
    this.caught = 0;
    this.lives = START_LIVES;
    this.score = 0;
    this.wordsDone = 0;
    this.tiles = [];
    this.spawnIn = 0.4;
    this.state = 'title'; // title | playing | front | over | win
    this.frontTimer = 0;
    this.flash = 0;
    this.shake = 0;
    this.message = '';
    this.typed = '';
    this.trapPool = allParts();
  }

  get themeName() { return THEMES[this.front].name; }

  currentWord() { return this.fronts[this.front][this.wordIdx]; }

  neededPart() {
    const w = this.currentWord();
    return w ? w.parts[this.caught] : null;
  }

  fallSpeed() { return 95 + this.front * 26; }

  start() {
    this.reset();
    this.state = 'playing';
  }

  spawnTile() {
    const need = this.neededPart();
    const wantNeed = this.rng() < 0.55 && need !== null;
    let text;
    let kind;
    if (wantNeed) {
      text = need;
      kind = 'need';
    } else {
      do { text = pick(this.rng, this.trapPool); } while (text === need);
      kind = 'trap';
    }
    const x = range(this.rng, 30, PLAY_W - TILE_W - 30);
    const speed = this.fallSpeed() * range(this.rng, 0.85, 1.2);
    this.tiles.push(makeTile(text, kind, x, speed));
  }

  update(dt) {
    if (this.flash > 0) this.flash = Math.max(0, this.flash - dt * 2.2);
    if (this.shake > 0) this.shake = Math.max(0, this.shake - dt * 3);
    if (this.state === 'front') {
      this.frontTimer -= dt;
      if (this.frontTimer <= 0) this.state = 'playing';
      return;
    }
    if (this.state !== 'playing') return;
    this.spawnIn -= dt;
    if (this.spawnIn <= 0 && this.tiles.length < 5) {
      this.spawnTile();
      this.spawnIn = Math.max(0.55, 1.15 - this.front * 0.09);
    }
    this.tiles = updateTiles(this.tiles, dt, FLOOR_Y);
  }

  catchTile(tile) {
    if (tile.dead || this.state !== 'playing') return;
    tile.dead = true;
    if (tile.kind === 'need') {
      this.score += POINTS_SYLLABLE;
      this.caught += 1;
      const word = this.currentWord();
      if (this.caught >= word.parts.length) this.finishWord();
    } else {
      this.lives -= 1;
      this.flash = 1;
      this.shake = 1;
      this.message = `Trap! "${tile.text}" is not part of ${this.currentWord().word}.`;
      if (this.lives <= 0) {
        this.state = 'over';
        this.message = `The storm took all 3 lives. Final score ${this.score}.`;
      }
    }
  }

  finishWord() {
    this.score += POINTS_WORD;
    this.wordsDone += 1;
    this.caught = 0;
    this.wordIdx += 1;
    this.tiles = [];
    if (this.wordIdx >= WORDS_PER_FRONT) this.finishFront();
  }

  finishFront() {
    this.score += POINTS_FRONT;
    if (this.front >= FRONT_COUNT - 1) {
      this.state = 'win';
      this.message = `Storm cleared! All ${FRONT_COUNT} fronts, ${this.wordsDone} words.`;
      return;
    }
    this.front += 1;
    this.wordIdx = 0;
    this.state = 'front';
    this.frontTimer = 1.8;
    this.message = `Front ${this.front + 1}: ${this.themeName} — faster rain!`;
  }

  clickAt(x, y) {
    if (this.state === 'title' || this.state === 'over' || this.state === 'win') {
      this.start();
      return;
    }
    if (this.state !== 'playing') return;
    const t = tileAt(this.tiles, x, y);
    if (t) this.catchTile(t);
  }

  typeLetter(ch) {
    if (this.state !== 'playing') return;
    const letter = ch.toUpperCase();
    if (!/^[A-Z]$/.test(letter)) return;
    this.typed += letter;
    const match = this.tiles.find((t) => !t.dead && t.text === this.typed);
    if (match) {
      this.typed = '';
      this.catchTile(match);
      return;
    }
    const prefix = this.tiles.some((t) => !t.dead && t.text.startsWith(this.typed));
    if (!prefix || this.typed.length >= 5) this.typed = '';
  }
}
