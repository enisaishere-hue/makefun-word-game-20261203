// A falling syllable tile. kind 'need' is the next syllable of the target word;
// kind 'trap' is a syllable from another word and costs a life when caught.
export const TILE_W = 118;
export const TILE_H = 54;

export function makeTile(text, kind, x, speed) {
  // Tiles enter just below the HUD band (which ends at y=110) so they never
  // cover the target word's slots.
  return { text, kind, x, y: 130, vy: speed, w: TILE_W, h: TILE_H, dead: false };
}

export function updateTiles(tiles, dt, floorY) {
  for (const t of tiles) {
    t.y += t.vy * dt;
    if (t.y > floorY + 80) t.dead = true;
  }
  return tiles.filter((t) => !t.dead);
}

export function tileAt(tiles, px, py) {
  for (let i = tiles.length - 1; i >= 0; i--) {
    const t = tiles[i];
    if (!t.dead && px >= t.x && px <= t.x + t.w && py >= t.y && py <= t.y + t.h) return t;
  }
  return null;
}
