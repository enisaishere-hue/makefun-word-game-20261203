// The word bank for Syllable Storm: five storm fronts, six words each.
// Every word splits into the syllables the player catches, in order.
export const THEMES = [
  { name: 'Animals', words: [
    { word: 'ELEPHANT', parts: ['EL', 'E', 'PHANT'] },
    { word: 'DOLPHIN', parts: ['DOL', 'PHIN'] },
    { word: 'PENGUIN', parts: ['PEN', 'GUIN'] },
    { word: 'GIRAFFE', parts: ['GI', 'RAFFE'] },
    { word: 'TURTLE', parts: ['TUR', 'TLE'] },
    { word: 'OCTOPUS', parts: ['OC', 'TO', 'PUS'] },
  ]},
  { name: 'Food', words: [
    { word: 'BANANA', parts: ['BA', 'NA', 'NA'] },
    { word: 'PANCAKE', parts: ['PAN', 'CAKE'] },
    { word: 'POPCORN', parts: ['POP', 'CORN'] },
    { word: 'CHOCOLATE', parts: ['CHOC', 'O', 'LATE'] },
    { word: 'SPAGHETTI', parts: ['SPA', 'GHET', 'TI'] },
    { word: 'AVOCADO', parts: ['AV', 'O', 'CA', 'DO'] },
  ]},
  { name: 'Space', words: [
    { word: 'PLANET', parts: ['PLAN', 'ET'] },
    { word: 'ROCKET', parts: ['ROCK', 'ET'] },
    { word: 'SATURN', parts: ['SAT', 'URN'] },
    { word: 'GALAXY', parts: ['GAL', 'AX', 'Y'] },
    { word: 'COMET', parts: ['COM', 'ET'] },
    { word: 'NEBULA', parts: ['NEB', 'U', 'LA'] },
  ]},
  { name: 'Nature', words: [
    { word: 'VOLCANO', parts: ['VOL', 'CA', 'NO'] },
    { word: 'RIVER', parts: ['RIV', 'ER'] },
    { word: 'FOREST', parts: ['FOR', 'EST'] },
    { word: 'THUNDER', parts: ['THUN', 'DER'] },
    { word: 'RAINBOW', parts: ['RAIN', 'BOW'] },
    { word: 'DESERT', parts: ['DES', 'ERT'] },
  ]},
  { name: 'Music', words: [
    { word: 'GUITAR', parts: ['GUI', 'TAR'] },
    { word: 'MELODY', parts: ['MEL', 'O', 'DY'] },
    { word: 'RHYTHM', parts: ['RHY', 'THM'] },
    { word: 'TRUMPET', parts: ['TRUM', 'PET'] },
    { word: 'VIOLIN', parts: ['VI', 'O', 'LIN'] },
    { word: 'BANJO', parts: ['BAN', 'JO'] },
  ]},
];

// Every syllable text in the bank, for trap tiles.
export function allParts() {
  const out = [];
  for (const t of THEMES) for (const w of t.words) for (const p of w.parts) out.push(p);
  return out;
}
