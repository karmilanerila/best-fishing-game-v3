# Moonferry Ledger

[![make.fun bounty](https://make.fun/badge/best-fishing-game-20261213-1200.svg)](https://make.fun/c/best-fishing-game-20261213-1200)
[![rank](https://make.fun/badge/best-fishing-game-20261213-1200/karmilanerila/best-fishing-game-v3/rank.svg)](https://make.fun/c/best-fishing-game-20261213-1200)
[![reward](https://make.fun/badge/best-fishing-game-20261213-1200/karmilanerila/best-fishing-game-v3/reward.svg)](https://make.fun/c/best-fishing-game-20261213-1200)

One slow ferry crossing, 24 casts, and a paper ledger that prices every catch
the moment it lands. Fish from the Moonferry's deck at four stops — Reed
Shallows, the Sunken Chapel, the Moonferry Channel and the Deep Lantern Hole —
through dawn, noon, dusk and night. Each stop and hour calls different
species to the bobber; twelve original species from Silver Sprat to The First
Ferryman fill the journal.

The fight is read, not mashed: a hooked fish rests, runs and leaps. Hold to
reel while it rests, release while it runs, and watch the line-tension meter —
the red zone snaps. Between casts the dockside shop sells a willow rod,
braided line, a lantern lure and a deck lamp, and each one changes the cast.
Earn 900 coins in the ledger before the ferry docks.

## Play

Open `game/index.html` in a desktop browser, or serve it locally:

```
node serve.ts
```

Then visit http://localhost:8080. No network, no build step, no dependencies.

- Hold **SPACE** or the mouse to charge a cast, release to throw — aim for a fish shadow.
- Press again the instant the bobber dives to hook.
- In a fight: **hold** to reel while the fish rests, **release** while it runs or leaps.
- **A/D** change spot, **T** wait for the next hour, **B** shop, **J** journal, **R** restart.

## Layout

- `game/` — the playable static game (`index.html`, `style.css`, `src/` modules:
  species, state, fight, render, render-fish, panels, rng, main).
- `screenshots/` — four real renders: cover fight, dawn cast, shop, journal.
- `main.ts` — hands `game/` and `screenshots/` in and writes `dossier.json`.
- `vendor/makefun-game.ts` — the kit's dossier library, unchanged.

Entered in the make.fun bounty [Make the best fishing game](https://make.fun/c/best-fishing-game-20261213-1200?ref=h379tqrk).

Made with [make.fun](https://make.fun/?ref=h379tqrk)
