// engine.js — Pressure & Pearls rules: oxygen, suit chains, lane resolution, leviathan AI.
import { LANES, makeDeck, mulberry32 } from "./cards.js";

export const MAX_ROUNDS = 8;
export const LANE_CAP = 3;

export function newGame(seed = 7) {
  const rng = mulberry32(seed);
  const state = {
    rng, round: 1, phase: "title", selected: -1, muted: false,
    you:  { life: 24, pearls: 0, oxygen: 3, deck: makeDeck(rng), hand: [] },
    foe:  { life: 24, pearls: 0, oxygen: 3, deck: makeDeck(rng), hand: [] },
    lanes: LANES.map(() => ({ you: [], foe: [] })),
    lastSuit: null, chain: 0, log: "Pick a card, then a lane.",
    intentLane: 0, winner: null,
  };
  drawTo(state.you, 5); drawTo(state.foe, 5);
  planIntent(state);
  return state;
}

export function drawTo(side, n) {
  while (side.hand.length < n && side.deck.length) side.hand.push(side.deck.pop());
}

export function oxygenForRound(round) { return Math.min(2 + round, 7); }

export function lanePower(state, laneIdx, who) {
  const lane = state.lanes[laneIdx];
  let total = lane[who].reduce((s, c) => s + c.power + c.bonus, 0);
  // GUARD: a guard creature fights harder in a lane its side is losing
  const mine = lane[who].reduce((s, c) => s + c.power + c.bonus, 0);
  const theirs = lane[who === "you" ? "foe" : "you"].reduce((s, c) => s + c.power + c.bonus, 0);
  if (mine < theirs) total += lane[who].filter((c) => c.ability === "guard").length * 2;
  return total;
}

export function canPlay(state, handIdx) {
  const card = state.you.hand[handIdx];
  return state.phase === "play" && card && card.cost <= state.you.oxygen;
}

// Play your card into a lane. Chaining the same suit as your previous card
// this turn grants +2 power (+4 for SURGE creatures) — order is the skill.
export function playCard(state, handIdx, laneIdx) {
  const card = state.you.hand[handIdx];
  if (!canPlay(state, handIdx)) return "Not enough oxygen 🫧";
  if (state.lanes[laneIdx].you.length >= LANE_CAP) return "That lane is full (3 max).";
  state.you.hand.splice(handIdx, 1);
  state.you.oxygen -= card.cost;
  state.selected = -1;
  let note = `${card.face} ${card.name} dives into ${LANES[laneIdx].name}.`;
  if (state.lastSuit === card.suit) {
    state.chain += 1;
    card.bonus += card.ability === "surge" ? 4 : 2;
    note = `⛓ CHAIN ×${state.chain + 1}! ${card.name} gains +${card.bonus} power.`;
  } else state.chain = 0;
  state.lastSuit = card.suit;
  state.lanes[laneIdx].you.push(card);
  applyAbility(state, card, "you");
  state.log = note;
  return note;
}

function applyAbility(state, card, who) {
  const me = state[who], other = state[who === "you" ? "foe" : "you"];
  if (card.ability === "mend") me.life = Math.min(24, me.life + 2);
  if (card.ability === "pierce") other.life -= 2;
  if (card.ability === "snatch" && other.pearls > 0) { other.pearls -= 1; me.pearls += 1; }
  if (card.ability === "draw") drawTo(me, Math.min(6, me.hand.length + 1));
  checkEnd(state);
}

// The leviathan reads the board: it defends lanes it trails, steals lanes it
// can flip cheaply, and chains its own suits. Its intent lane is shown openly.
export function planIntent(state) {
  let best = 0, bestScore = -1e9;
  for (let i = 0; i < 3; i++) {
    const score = lanePower(state, i, "you") - lanePower(state, i, "foe")
      + (state.lanes[i].foe.length < LANE_CAP ? 2 : -99);
    if (score > bestScore) { bestScore = score; best = i; }
  }
  state.intentLane = best;
  return best;
}

export function leviathanTurn(state) {
  state.foe.oxygen = oxygenForRound(state.round);
  let lastSuit = null; const played = [];
  for (;;) {
    let best = null;
    for (const card of state.foe.hand) {
      if (card.cost > state.foe.oxygen) continue;
      for (let i = 0; i < 3; i++) {
        if (state.lanes[i].foe.length >= LANE_CAP) continue;
        const flip = lanePower(state, i, "foe") + card.power > lanePower(state, i, "you") ? 6 : 0;
        const chain = lastSuit === card.suit ? 3 : 0;
        const score = card.power + flip + chain - card.cost * 0.6 + (i === state.intentLane ? 1.5 : 0);
        if (!best || score > best.score) best = { card, lane: i, score };
      }
    }
    if (!best) break;
    const { card, lane } = best;
    state.foe.hand.splice(state.foe.hand.indexOf(card), 1);
    state.foe.oxygen -= card.cost;
    if (lastSuit === card.suit) card.bonus += card.ability === "surge" ? 4 : 2;
    lastSuit = card.suit;
    state.lanes[lane].foe.push(card);
    applyAbility(state, card, "foe");
    played.push(`${card.face} ${card.name} → ${LANES[lane].name}`);
    if (state.winner) break;
  }
  return played;
}

// End of round: each lane's winner steals a pearl and bites for the margin
// (capped at 5). The tide then washes every played card away.
export function resolveRound(state) {
  const events = [];
  for (let i = 0; i < 3; i++) {
    const y = lanePower(state, i, "you"), f = lanePower(state, i, "foe");
    if (y > f) {
      const bite = Math.min(5, y - f);
      state.foe.life -= bite; state.you.pearls += 1;
      events.push(`🏆 ${LANES[i].name} is yours ${y}–${f}: +1 ○, leviathan −${bite} ♥`);
    } else if (f > y) {
      const bite = Math.min(5, f - y);
      state.you.life -= bite; state.foe.pearls += 1;
      events.push(`🦑 ${LANES[i].name} falls ${y}–${f}: leviathan +1 ○, you −${bite} ♥`);
    } else events.push(`🤝 ${LANES[i].name} tied ${y}–${f}: nobody feeds.`);
  }
  state.lanes = LANES.map(() => ({ you: [], foe: [] }));
  state.lastSuit = null; state.chain = 0; state.selected = -1;
  checkEnd(state);
  if (!state.winner) {
    state.round += 1;
    if (state.round > MAX_ROUNDS) { finishByPearls(state); }
    else {
      state.you.oxygen = oxygenForRound(state.round);
      drawTo(state.you, 5); drawTo(state.foe, 5);
      planIntent(state);
    }
  }
  state.log = events.join(" · ");
  return events;
}

function finishByPearls(state) {
  if (state.you.pearls !== state.foe.pearls)
    state.winner = state.you.pearls > state.foe.pearls ? "you" : "foe";
  else state.winner = state.you.life >= state.foe.life ? "you" : "foe";
  state.phase = "over";
}

export function checkEnd(state) {
  if (state.winner) return state.winner;
  if (state.foe.life <= 0) state.winner = "you";
  else if (state.you.life <= 0) state.winner = "foe";
  if (state.winner) state.phase = "over";
  return state.winner;
}
