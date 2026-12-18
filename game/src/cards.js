// cards.js — the four suits and the creature deck of Pressure & Pearls.
// Suits are told apart by colour AND shape: ● Pearl, ▲ Coral, ◆ Kelp, ■ Abyss.

export const SUITS = {
  pearl: { shape: "●", label: "PEARL", cls: "suit-pearl" },
  coral: { shape: "▲", label: "CORAL", cls: "suit-coral" },
  kelp:  { shape: "◆", label: "KELP",  cls: "suit-kelp" },
  abyss: { shape: "■", label: "ABYSS", cls: "suit-abyss" },
};

// ability kinds: guard (+2 if defending a lane you trail), mend (heal 2),
// pierce (2 direct damage), snatch (steal a pearl), draw (draw a card), surge (chain +4)
export const CREATURES = [
  { name: "Pearl Oyster",   face: "🦪", suit: "pearl", power: 3, cost: 1, ability: "mend",   text: "MEND · heal 2 ♥" },
  { name: "Golden Turtle",  face: "🐢", suit: "pearl", power: 5, cost: 3, ability: "guard",  text: "GUARD · +2 when behind" },
  { name: "Moon Jelly",     face: "🪼", suit: "pearl", power: 4, cost: 2, ability: "draw",   text: "DRIFT · draw a card" },
  { name: "Sun Seahorse",   face: "🐠", suit: "pearl", power: 6, cost: 4, ability: "surge",  text: "SURGE · chain gives +4" },
  { name: "Coral Crab",     face: "🦀", suit: "coral", power: 4, cost: 2, ability: "pierce", text: "SNIP · 2 direct damage" },
  { name: "Reef Shark",     face: "🦈", suit: "coral", power: 7, cost: 4, ability: "pierce", text: "SNIP · 2 direct damage" },
  { name: "Ember Shrimp",   face: "🦐", suit: "coral", power: 3, cost: 1, ability: "surge",  text: "SURGE · chain gives +4" },
  { name: "Crown Urchin",   face: "🐡", suit: "coral", power: 5, cost: 3, ability: "guard",  text: "GUARD · +2 when behind" },
  { name: "Kelp Octopus",   face: "🐙", suit: "kelp",  power: 6, cost: 4, ability: "snatch", text: "SNATCH · steal a pearl ○" },
  { name: "Garden Eel",     face: "🐍", suit: "kelp",  power: 3, cost: 1, ability: "draw",   text: "DRIFT · draw a card" },
  { name: "Moss Whale",     face: "🐳", suit: "kelp",  power: 8, cost: 5, ability: "guard",  text: "GUARD · +2 when behind" },
  { name: "Fern Squid",     face: "🦑", suit: "kelp",  power: 5, cost: 3, ability: "mend",   text: "MEND · heal 2 ♥" },
  { name: "Abyss Angler",   face: "🎣", suit: "abyss", power: 6, cost: 3, ability: "snatch", text: "SNATCH · steal a pearl ○" },
  { name: "Void Ray",       face: "🛸", suit: "abyss", power: 5, cost: 2, ability: "surge",  text: "SURGE · chain gives +4" },
  { name: "Leviathan Pup", face: "🐉", suit: "abyss", power: 9, cost: 6, ability: "pierce", text: "SNIP · 2 direct damage" },
  { name: "Lantern Fish",   face: "🐟", suit: "abyss", power: 2, cost: 1, ability: "draw",   text: "DRIFT · draw a card" },
];

export const LANES = [
  { id: "reef",   name: "☀ SUNLIT REEF", key: "A", prize: "winner takes ○ + bite" },
  { id: "trench", name: "🌊 THE TRENCH", key: "S", prize: "winner takes ○ + bite" },
  { id: "abyss",  name: "🕳 THE ABYSS",  key: "D", prize: "winner takes ○ + bite" },
];

let nextId = 1;
export function makeDeck(rng) {
  const deck = [];
  for (let copy = 0; copy < 2; copy++)
    for (const c of CREATURES) deck.push({ ...c, id: nextId++, bonus: 0 });
  for (let i = deck.length - 1; i > 0; i--) {
    const j = Math.floor(rng() * (i + 1));
    [deck[i], deck[j]] = [deck[j], deck[i]];
  }
  return deck;
}

export function mulberry32(seed) {
  let a = seed >>> 0;
  return function () {
    a |= 0; a = (a + 0x6d2b79f5) | 0;
    let t = Math.imul(a ^ (a >>> 15), 1 | a);
    t = (t + Math.imul(t ^ (t >>> 7), 61 | t)) ^ t;
    return ((t ^ (t >>> 14)) >>> 0) / 4294967296;
  };
}
