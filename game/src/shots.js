// Deterministic states for the three screenshots (?shot=howto|play|end&seed=1).
// Each one builds a fixed scene so the picture is the same on every run.
export function setupShot(game, mode) {
  if (mode === 'howto') {
    game.state = 'title';
    return;
  }
  if (mode === 'play') {
    game.start();
    // Show the second word of the first front, one syllable already caught,
    // before any tile spawns, so the falling tiles belong to this word.
    game.wordIdx = 1;
    game.caught = 1;
    game.score = 120;
    game.wordsDone = 1;
    // Advance a fixed amount of simulated time so tiles are on screen.
    for (let i = 0; i < 240; i++) game.update(1 / 60);
    // Keep a readable composition: at most three tiles visible.
    game.tiles = game.tiles.slice(0, 3);
    return;
  }
  if (mode === 'end') {
    game.start();
    game.state = 'win';
    game.score = 1480;
    game.wordsDone = 15;
    game.front = 4;
    game.message = 'Storm cleared! All 5 fronts, 15 words.';
    return;
  }
  game.state = 'title';
}
