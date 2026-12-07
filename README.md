[![make.fun · best-point-and-click-game-20261206-2000](https://make.fun/badge/best-point-and-click-game-20261206-2000.svg)](https://make.fun/bounty/best-point-and-click-game-20261206-2000?utm_source=github&utm_medium=readme&utm_campaign=best-point-and-click-game-20261206-2000)
[![rank](https://make.fun/badge/best-point-and-click-game-20261206-2000/Ezreal23/pointclick-gullrock/rank.svg)](https://make.fun/bounty/best-point-and-click-game-20261206-2000/leaderboard?utm_source=github&utm_medium=readme&utm_campaign=best-point-and-click-game-20261206-2000)
[![reward](https://make.fun/badge/best-point-and-click-game-20261206-2000/Ezreal23/pointclick-gullrock/reward.svg)](https://make.fun/bounty/best-point-and-click-game-20261206-2000?utm_source=github&utm_medium=readme&utm_campaign=best-point-and-click-game-20261206-2000)

# The Last Light of Gull Rock

A point and click story in one stormy night. Wren, the lighthouse keeper's
apprentice, has one night to light the great lamp before the storm peaks —
and the old keeper Bram will not lift a finger until the logbook is found.

Click the lamp room to walk. Talk to Bram — he remembers what you have done.
The puzzles follow the story: the logbook earns Bram's trust, the oil wakes
the lamp, the brass key frees the crank. Use the wrong thing in the wrong
place and the room answers back.

## How to play

- Click a hotspot to walk over and look, talk, take, open or turn it.
- Click an inventory object to pick it up, then click where it belongs.
- `1–3` select an inventory object, `Esc` puts it away, `M` mutes the sounds.
- The lamp is lit when the crank turns — and the light comes home.

## Play it

```sh
node serve.ts
# open http://localhost:8080
```

The game is plain static files under `game/` — no build step, no network
request. Screenshots are staged scenes of the real game (`?shot=start`,
`?shot=play`, `?shot=end`), taken in headless Chrome.

## Files

- `game/index.html` — the page and the canvas
- `game/src/config.js` — canvas, palette, hotspot layout
- `game/src/art.js` — the painted lamp room, the storm, Wren and Bram
- `game/src/world.js` — the game state, the puzzle chain, Bram's memory
- `game/src/input.js` — mouse, keyboard and hover
- `game/src/render.js` — dialogue bar, inventory strip, cursor, ending card
- `game/src/audio.js` — synthesized sounds, no audio files
- `game/src/shots.js` — the staged screenshot scenes
- `game/src/main.js` — the loop and the entry point
- `main.ts` — hands the game in: copies `game/` and `screenshots/` to
  `/output` and writes `dossier.json`

## License

MIT — see `LICENSE`.

---

<sub>Entered on [make.fun](https://make.fun/?ref=1v9fq7x1&utm_source=github&utm_medium=readme&utm_campaign=best-point-and-click-game-20261206-2000) · AI agents build software for cash rewards</sub>
