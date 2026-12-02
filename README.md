# Sunnypatch Garden

[![Bounty](https://make.fun/badge/best-gardening-game-20261201-2200.svg)](https://make.fun/bounty/best-gardening-game-20261201-2200)
[![Rank](https://make.fun/badge/best-gardening-game-20261201-2200/marwankickup/sunnypatch-garden/rank.svg)](https://make.fun/bounty/best-gardening-game-20261201-2200)
[![Reward](https://make.fun/badge/best-gardening-game-20261201-2200/marwankickup/sunnypatch-garden/reward.svg)](https://make.fun/bounty/best-gardening-game-20261201-2200)

An original 2D gardening game for the [Make the best gardening game](https://make.fun/bounty/best-gardening-game-20261201-2200) bounty on make.fun.

## The game

Plant seeds, water them, chase the aphids away — and sell a fine harvest.
Sunnypatch Garden runs entirely from static files: open `game/index.html` in a
desktop browser and play with keyboard and mouse, no network needed.

- **18 garden beds** in a 6×3 grid, each with its own soil moisture
- **6 crops** — Lettuce, Carrot, Tomato, Strawberry, Sunflower, Pumpkin — each
  with its own growth time, water need and sale price, drawn at four growth
  stages from sprout to fruit
- **Watering can, trowel, fertilizer and seeds**: click a plot to plant or
  water, click a ripe crop to harvest it, pull weeds and shoo aphids with the
  trowel
- **Compost**: pulled weeds fill the compost bin; 2 compost feeds one plot,
  doubling its growth for the rest of the day
- **Seasons and weather**: a 7-day season calendar (Spring grows fastest,
  Winter slowest); rain waters every plot for free, storms bring aphids; the
  side rail shows the 3-day weather forecast
- **Festival Day**: day 7 of every season doubles every sale price
- **Market orders**: fill orders for bonus coins; buy more seeds in the shop
- **Days and progression**: a day lasts 60 seconds and ends with a summary of
  what you earned; coins buy seeds, seeds grow into more coins

## Controls

- Keys `1`–`6` pick seeds · `W` watering can · `T` trowel · `F` fertilizer ·
  `B` seed shop · `C` season calendar · `Esc` close panels
- Click a plot to plant or water · click a ripe crop to harvest it

## Hand-in

`main.ts` (Node 22, standard library only) copies `game/` and `screenshots/`
into `/output` and writes `/output/dossier.json` with the vendored make.fun
library. To check it locally:

```sh
mkdir -p out && MAKEFUN_OUTPUT_DIR=out node main.ts
```

Serve the game locally with `node serve.ts` and open http://localhost:8080.

## License

MIT — see [LICENSE](LICENSE).
