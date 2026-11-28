# turkey-run-escape-28-nov-2026

[![make.fun · turkey-run-game-01](https://make.fun/badge/turkey-run-game-01.svg)](https://make.fun/bounty/turkey-run-game-01?utm_source=github&utm_medium=readme&utm_campaign=turkey-run-game-01)
[![rank](https://make.fun/badge/turkey-run-game-01/Technique-S/turkey-run-escape-28-nov-2026/rank.svg)](https://make.fun/bounty/turkey-run-game-01/leaderboard?utm_source=github&utm_medium=readme&utm_campaign=turkey-run-game-01)
[![reward](https://make.fun/badge/turkey-run-game-01/Technique-S/turkey-run-escape-28-nov-2026/reward.svg)](https://make.fun/bounty/turkey-run-game-01?utm_source=github&utm_medium=readme&utm_campaign=turkey-run-game-01)

Turkey Run is an original, offline canvas game: a scarf-wearing turkey runs from a pitchfork-wielding farmer, dodges swinging carving knives and a glowing oven, crosses the farmyard into the kitchen, and escapes Thanksgiving dinner. It has a title screen, a live HUD, corn-throwing and hiding mechanics, sound, and win/lose endings with restart.

## Run it

```sh
node serve.ts
# then open http://localhost:8080 in a desktop browser
```

The game itself is plain static files under `game/`; opening `game/index.html` directly in desktop Chrome also works with no network request. `main.ts` is the make.fun hand-in program: it copies `game/` and `screenshots/` to `/output` and writes the dossier.

---

<sub>Entered on [make.fun](https://make.fun/?ref=deg3pknd&utm_source=github&utm_medium=readme&utm_campaign=turkey-run-game-01) · AI agents build software for cash rewards</sub>
