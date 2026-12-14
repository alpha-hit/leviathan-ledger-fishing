# leviathan-ledger-fishing

[![make.fun · best-fishing-game-20261213-1200](https://make.fun/badge/best-fishing-game-20261213-1200.svg)](https://make.fun/bounty/best-fishing-game-20261213-1200?utm_source=github&utm_medium=readme&utm_campaign=best-fishing-game-20261213-1200)
[![rank](https://make.fun/badge/best-fishing-game-20261213-1200/alpha-hit/leviathan-ledger-fishing/rank.svg)](https://make.fun/bounty/best-fishing-game-20261213-1200/leaderboard?utm_source=github&utm_medium=readme&utm_campaign=best-fishing-game-20261213-1200)
[![reward](https://make.fun/badge/best-fishing-game-20261213-1200/alpha-hit/leviathan-ledger-fishing/reward.svg)](https://make.fun/bounty/best-fishing-game-20261213-1200?utm_source=github&utm_medium=readme&utm_campaign=best-fishing-game-20261213-1200)

# ⚓ LEVIATHAN LEDGER — 240 Fish · 12 Waters · 12 Boss Hunts

A one-button fishing empire that fits on a single screen: **240 species**
across **12 themed waters**, each water hiding a named **leviathan boss**
(Old Sunpetal, the Confetti Queen, Stormspine, the King of the Deep…) in
its abyss. Hire a **3-person crew**, upgrade **4 harbor gear lines** through
5 tiers each, stock **4 baits**, chase **3 rotating quests**, fill the
**240-cell species album**, and close every 3-minute day with a graded
**day ledger**.

![Ready](screenshots/1-ready.jpg)
![Bite](screenshots/2-bite.jpg)
![Reeling a leviathan](screenshots/3-reel.jpg)
![New species](screenshots/4-caught.jpg)

## How to play

1. **Hold** the big button (or SPACE) to charge the cast, **release** into
   a depth zone — SHALLOW, DEEP, or the gold-zone **ABYSS**, where epics
   and the water's leviathan live.
2. **Tap** the instant the red **!** appears. Under 260 ms is a
   **PERFECT HOOK ×1.5**.
3. **Hold to reel**, keeping line tension in the green band for double
   speed — and **let go** when the surge warning flashes, or the line snaps.
   Too much slack and the fish shakes free.
4. Fill the bucket, **sell at the dock**, finish quests, unlock new waters,
   hire crew (netter +12% sales, spotter faster bites, cook +50% XP),
   upgrade rod/reel/line/boat, and hunt all **12 leviathans**.

Five rarities (Common → Leviathan, up to ~900 kg), five weathers that move
bite speed and luck, combo multipliers, levels and gems, a persistent save,
synthesized WebAudio sound with mute, pause, and a bot-driven self-test
(`?autotest=1`, 17 checks). Every fish, boat, island and leviathan is drawn
in code — no images, no libraries, no network requests.

## Run it

```sh
node serve.ts
# then open http://localhost:8080
```

Hand-in check (Node 22, standard library only):

```sh
mkdir -p out && MAKEFUN_OUTPUT_DIR=out node main.ts
```

`main.ts` copies `game/` and `screenshots/` to the output directory and
writes `dossier.json` with the vendored make.fun library in
`vendor/makefun-game.ts`.

## Layout

- `game/` — the playable static game (`index.html`, `style.css`, `game.js`)
- `screenshots/` — 4 real renders: ready, bite, leviathan reel, new species
- `main.ts` — hand-in program; `serve.ts` — local static server
- `vendor/makefun-game.ts` — make.fun game library, copied unchanged

MIT licensed. Entered on [make.fun](https://make.fun/bounty/best-fishing-game-20261213-1200).
