// main.js — input (mouse + keyboard), turn flow, and screenshot demo states.
import { CREATURES } from "./cards.js";
import { canPlay, leviathanTurn, newGame, playCard, resolveRound } from "./engine.js";
import { els, hideOverlay, render, showOverlay } from "./render.js";
import { sfx } from "./audio.js";

const params = new URLSearchParams(location.search);
const seed = Number(params.get("seed") || 7);
let state = newGame(seed);
let busy = false;

function draw() { render(state, pickCard, pickLane); }

function start() {
  state = newGame(seed + Math.floor(Math.random() * 0)); // same seed: fair rematch
  state.phase = "play";
  state.log = "Round 1 — pick a card (1–5), then a lane (A S D). Chain a suit for <b>+2</b>.";
  hideOverlay(); draw();
}

function pickCard(i) {
  if (state.phase !== "play" || busy) return;
  if (!canPlay(state, i)) { state.log = "Not enough oxygen 🫧 for that card — end the turn."; sfx.error(); draw(); return; }
  state.selected = state.selected === i ? -1 : i;
  const c = state.you.hand[i];
  state.log = `${c.face} <b>${c.name}</b> ⚔${c.power} 🫧${c.cost} — now click a lane (A / S / D).`;
  sfx.select(); draw();
}

function pickLane(laneIdx) {
  if (state.phase !== "play" || busy || state.selected < 0) return;
  const before = state.chain;
  playCard(state, state.selected, laneIdx);
  if (state.chain > before) sfx.chain(); else sfx.play();
  if (state.winner) return finish();
  draw();
}

function endTurn() {
  if (state.phase !== "play" || busy) return;
  busy = true;
  const played = leviathanTurn(state);
  state.log = played.length ? `🦑 Leviathan plays: ${played.join(" · ")}` : "🦑 The leviathan passes, watching.";
  sfx.foe(); draw();
  setTimeout(() => {
    const events = resolveRound(state);
    state.log = events.join("<br>");
    busy = false;
    if (state.winner) return finish();
    draw();
  }, 1100);
}

function finish() {
  draw();
  showOverlay(state, state.winner === "you" ? "win" : "loss");
  if (state.winner === "you") sfx.win(); else sfx.lose();
}

els.ovPlay.addEventListener("click", start);
document.getElementById("end-turn").addEventListener("click", endTurn);
document.getElementById("restart").addEventListener("click", start);
document.getElementById("mute").addEventListener("click", (e) => {
  state.muted = !state.muted; e.target.textContent = state.muted ? "🔇 M" : "🔊 M";
});

addEventListener("keydown", (e) => {
  const k = e.key.toLowerCase();
  if (state.phase !== "play") {
    if (k === "enter" || k === " ") start();
    return;
  }
  if (k >= "1" && k <= "5") pickCard(Number(k) - 1);
  else if (k === "a") pickLane(0);
  else if (k === "s") pickLane(1);
  else if (k === "d") pickLane(2);
  else if (k === "enter" || k === " ") { e.preventDefault(); endTurn(); }
  else if (k === "r") start();
  else if (k === "m") document.getElementById("mute").click();
  else if (k === "escape") { state.selected = -1; draw(); }
});

// ---- deterministic demo table for screenshots (?shot=table|win|loss) ----
function demoCard(name, bonus = 0) {
  const base = CREATURES.find((c) => c.name === name);
  return { ...base, id: Math.random(), bonus };
}
function demoTable() {
  state.phase = "play"; state.round = 4;
  state.you.life = 16; state.foe.life = 13;
  state.you.pearls = 4; state.foe.pearls = 3;
  state.you.oxygen = 4; state.intentLane = 1;
  state.lanes[0].you = [demoCard("Golden Turtle")];
  state.lanes[0].foe = [demoCard("Coral Crab")];
  state.lanes[1].you = [demoCard("Kelp Octopus"), demoCard("Garden Eel", 2)];
  state.lanes[1].foe = [demoCard("Reef Shark")];
  state.lanes[2].you = [demoCard("Abyss Angler")];
  state.lanes[2].foe = [demoCard("Void Ray"), demoCard("Lantern Fish", 2)];
  state.you.hand = [demoCard("Sun Seahorse"), demoCard("Ember Shrimp"), demoCard("Moon Jelly"),
    demoCard("Moss Whale"), demoCard("Pearl Oyster")];
  state.foe.hand = [demoCard("Crown Urchin"), demoCard("Fern Squid"), demoCard("Leviathan Pup"),
    demoCard("Golden Turtle"), demoCard("Coral Crab")];
  state.lastSuit = "kelp"; state.chain = 1; state.selected = 0;
  state.log = "⛓ CHAIN ×2 in the Trench! Sun Seahorse selected — chain PEARL next, or slam the Abyss?";
}

const shot = params.get("shot");
if (shot === "table") { demoTable(); hideOverlay(); draw(); }
else if (shot === "win") {
  demoTable(); state.you.life = 14; state.foe.life = 0; state.you.pearls = 6; state.foe.pearls = 3;
  state.winner = "you"; draw(); showOverlay(state, "win");
} else if (shot === "loss") {
  demoTable(); state.you.life = 0; state.foe.life = 9; state.you.pearls = 2; state.foe.pearls = 6;
  state.winner = "foe"; draw(); showOverlay(state, "loss");
} else { draw(); showOverlay(state, "title"); }
