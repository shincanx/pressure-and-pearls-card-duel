// render.js — draws the table: both hands face-up, three lanes, life and pearls.
import { LANES, SUITS } from "./cards.js";
import { LANE_CAP, MAX_ROUNDS, lanePower } from "./engine.js";

const $ = (id) => document.getElementById(id);
export const els = {
  foeLife: $("foe-life"), youLife: $("you-life"),
  foePearls: $("foe-pearls"), youPearls: $("you-pearls"),
  foeHand: $("foe-hand"), youHand: $("you-hand"), lanes: $("lanes"),
  banner: $("banner"), oxygen: $("oxygen"), intent: $("intent"),
  round: $("round-label"), overlay: $("overlay"),
  ovTitle: $("ov-title"), ovText: $("ov-text"), ovPlay: $("ov-play"), ovKicker: $("ov-kicker"),
};

export function cardEl(card, opts = {}) {
  const suit = SUITS[card.suit];
  const el = document.createElement("div");
  el.className = `card ${suit.cls}` + (opts.extraClass ? " " + opts.extraClass : "");
  el.innerHTML =
    `<div class="band">${suit.shape} ${suit.label}</div>` +
    `<div class="creature">${card.face}</div>` +
    `<div class="cname">${card.name}</div>` +
    `<div class="ability">${card.text}</div>` +
    (opts.keyHint ? `<div class="key-hint">${opts.keyHint}</div>` : "") +
    `<div class="stats"><div class="power">⚔ ${card.power + card.bonus}</div>` +
    `<div class="cost">🫧 ${card.cost}</div></div>`;
  el.title = `${card.name} — power ${card.power + card.bonus}, oxygen ${card.cost}. ${card.text}`;
  return el;
}

function pearls(n) { return "●".repeat(Math.min(n, 6)) + "○".repeat(Math.max(0, 6 - n)); }

export function render(state, onCard, onLane) {
  els.foeLife.textContent = Math.max(0, state.foe.life);
  els.youLife.textContent = Math.max(0, state.you.life);
  els.foePearls.textContent = pearls(state.foe.pearls);
  els.youPearls.textContent = pearls(state.you.pearls);
  els.round.textContent =
    `ROUND ${Math.min(state.round, MAX_ROUNDS)} / ${MAX_ROUNDS} · win lanes, steal pearls, sink the beast`;
  els.intent.innerHTML =
    `👁 Intent: it hungers for the <b>${LANES[state.intentLane].name.replace(/^\S+ /, "")}</b>`;
  els.banner.innerHTML = state.log;

  els.foeHand.replaceChildren(...state.foe.hand.map((c) => cardEl(c)));

  els.lanes.replaceChildren(...state.lanes.map((lane, i) => {
    const y = lanePower(state, i, "you"), f = lanePower(state, i, "foe");
    const el = document.createElement("div");
    el.className = "lane" + (y > f ? " winning" : f > y ? " losing" : "")
      + (state.selected >= 0 ? " armed" : "");
    el.innerHTML =
      `<div class="lane-head"><span class="lane-name">${LANES[i].name}</span>` +
      `<span class="lane-prize">${LANES[i].prize}</span><span class="lane-key">${LANES[i].key}</span></div>`;
    const foeRow = document.createElement("div"); foeRow.className = "lane-side";
    const youRow = document.createElement("div"); youRow.className = "lane-side";
    for (let s = 0; s < LANE_CAP; s++) {
      foeRow.append(lane.foe[s] ? cardEl(lane.foe[s]) : slot("🦑"));
      youRow.append(lane.you[s] ? cardEl(lane.you[s]) : slot("＋"));
    }
    const score = document.createElement("div"); score.className = "lane-score";
    score.innerHTML = `<span class="foe-n">🦑 ${f}</span><span class="vs">LANE POWER</span><span class="you-n">${y} 🤿</span>`;
    el.append(foeRow, score, youRow);
    el.addEventListener("click", () => onLane(i));
    return el;
  }));

  const maxOx = Math.max(state.you.oxygen, 3);
  els.oxygen.innerHTML =
    `<div class="ox-label">🫧 OXYGEN ${state.you.oxygen}</div>` +
    `<div class="ox-pips">${"●".repeat(state.you.oxygen)}<span class="spent">${"●".repeat(Math.max(0, maxOx - state.you.oxygen))}</span></div>` +
    `<div class="chain">${state.chain > 0 ? `⛓ CHAIN ×${state.chain + 1} — keep the suit!` :
      state.lastSuit ? `last suit ${SUITS[state.lastSuit].shape} ${SUITS[state.lastSuit].label}` : "chain a suit for +2"}</div>`;

  els.youHand.replaceChildren(...state.you.hand.map((card, i) => {
    const el = cardEl(card, {
      keyHint: String(i + 1),
      extraClass: (i === state.selected ? "selected " : "") +
        (card.cost > state.you.oxygen ? "unaffordable" : ""),
    });
    el.addEventListener("click", () => onCard(i));
    return el;
  }));
}

function slot(mark) {
  const el = document.createElement("div");
  el.className = "slot"; el.textContent = mark;
  return el;
}

export function showOverlay(state, kind) {
  els.overlay.classList.remove("hidden");
  if (kind === "title") {
    els.ovKicker.textContent = "A DEEP-SEA CARD DUEL";
    els.ovTitle.className = ""; els.ovTitle.innerHTML = "PRESSURE<br><span>&amp; PEARLS</span>";
    els.ovText.innerHTML = "Three lanes. One oxygen tank. A leviathan that shows its hand. " +
      "Win a lane to steal a pearl and bite its life. Chain matching suits for +2 power. " +
      "Sink it to <b>0 ♥</b> — or hold more pearls after 8 rounds.";
    els.ovPlay.textContent = "▶  DIVE IN";
  } else if (kind === "win") {
    els.ovKicker.textContent = "THE BEAST SINKS · YOU SURFACE RICH";
    els.ovTitle.className = "win"; els.ovTitle.innerHTML = "🏆 YOU WIN!";
    els.ovText.innerHTML = `Final: you <b>${Math.max(0, state.you.life)} ♥ · ${state.you.pearls} ○ pearls</b> ` +
      `vs leviathan <b>${Math.max(0, state.foe.life)} ♥ · ${state.foe.pearls} ○</b>. ` +
      "The pearls are yours, diver. The pressure never stood a chance.";
    els.ovPlay.textContent = "↻  DIVE AGAIN";
  } else {
    els.ovKicker.textContent = "THE ABYSS KEEPS ITS PEARLS";
    els.ovTitle.className = "loss"; els.ovTitle.innerHTML = "🦑 YOU LOSE";
    els.ovText.innerHTML = `Final: you <b>${Math.max(0, state.you.life)} ♥ · ${state.you.pearls} ○ pearls</b> ` +
      `vs leviathan <b>${Math.max(0, state.foe.life)} ♥ · ${state.foe.pearls} ○</b>. ` +
      "Read its face-up hand, chain your suits, and dive again.";
    els.ovPlay.textContent = "↻  DIVE AGAIN";
  }
}

export function hideOverlay() { els.overlay.classList.add("hidden"); }
