# Pressure & Pearls — a deep-sea card duel

[![make.fun bounty](https://make.fun/badge/best-card-game-20261218-0000.svg)](https://make.fun/bounty/best-card-game-20261218-0000)
[![rank](https://make.fun/badge/best-card-game-20261218-0000/shincanx/pressure-and-pearls-card-duel/rank.svg)](https://make.fun/bounty/best-card-game-20261218-0000)
[![reward](https://make.fun/badge/best-card-game-20261218-0000/shincanx/pressure-and-pearls-card-duel/reward.svg)](https://make.fun/bounty/best-card-game-20261218-0000)

An original card game built for the [make.fun bounty "Make the best card game"](https://make.fun/bounty/best-card-game-20261218-0000).

Three lanes — Sunlit Reef, The Trench, The Abyss. One oxygen tank. A leviathan
that plays with its hand face up, so you can read its plan and counter it.

- **Win a lane** to steal a pearl ○ and bite the loser's life ♥ by the margin.
- **Chain suits**: playing the same suit as your previous card grants +2 power
  (+4 for SURGE creatures) — the order you play in is the skill.
- Four suits told apart by colour *and* shape: ● Pearl, ▲ Coral, ◆ Kelp, ■ Abyss.
- Abilities: GUARD, MEND, SNIP, SNATCH, DRIFT, SURGE.
- Sink the leviathan to 0 ♥, or hold more pearls after 8 rounds.

## Play

Static files, no network, no build step:

```sh
python3 -m http.server --directory game 8080
# open http://localhost:8080
```

Mouse: click a card, click a lane. Keyboard: `1–5` card, `A S D` lane,
`Enter` end turn, `R` restart, `M` mute.

## Layout

- `game/` — the playable game (`index.html`, `style.css`, `src/cards.js`,
  `src/engine.js`, `src/render.js`, `src/audio.js`, `src/main.js`)
- `screenshots/` — title, table, win and loss screens
- `main.ts` — hand-in program: copies `game/` + `screenshots/` to `/output`
  and writes `dossier.json` via `vendor/makefun-game.ts`
- `LICENSE` — MIT
