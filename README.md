# paper-koi-neon-rain

[![make.fun · best-spot-the-difference-game-20261216-0400](https://make.fun/badge/best-spot-the-difference-game-20261216-0400.svg)](https://make.fun/bounty/best-spot-the-difference-game-20261216-0400?utm_source=github&utm_medium=readme&utm_campaign=best-spot-the-difference-game-20261216-0400)
[![rank](https://make.fun/badge/best-spot-the-difference-game-20261216-0400/sadiomonro-boop/paper-koi-neon-rain/rank.svg)](https://make.fun/bounty/best-spot-the-difference-game-20261216-0400/leaderboard?utm_source=github&utm_medium=readme&utm_campaign=best-spot-the-difference-game-20261216-0400)
[![reward](https://make.fun/badge/best-spot-the-difference-game-20261216-0400/sadiomonro-boop/paper-koi-neon-rain/reward.svg)](https://make.fun/bounty/best-spot-the-difference-game-20261216-0400?utm_source=github&utm_medium=readme&utm_campaign=best-spot-the-difference-game-20261216-0400)

**Paper Koi & Neon Rain** — a twin-panel spot-the-difference hunt through six
hand-built procedural paintings: a lantern-lit canal with paper koi, a rainy
bakery row, a rooftop garden, a harbor at dawn, an observatory hill, and a
tram street festival. Each scene is drawn by one canvas pipeline; the right
panel flips planted mutations (things vanish, change colour, move, or swap
glyphs) at recorded coordinates, so hit-testing is exact and fair.

Click either painting to mark a difference — gold rings pop onto both panels,
the counter ticks down, streaks raise your score, wrong clicks cost five
seconds and shake the frame, and three limited hints pulse a quadrant without
ever pinpointing the spot (each hint costs 40 points). Beat the countdown bar
before it reddens out, earn
up to three stars per scene, and climb from 8 differences to 10. Keyboard
players get a crosshair cursor (arrows + Enter, Tab switches panels, H for a
hint). All art and sound are original and procedural: WebAudio chimes, thuds
and fanfares, zero network requests, zero assets to load.

## Run it

```sh
# play in a browser (any static server, or open the file directly)
python3 -m http.server 8080 --directory game
# then open http://localhost:8080

# hand the entry in (copies game/ + screenshots/ and writes dossier.json)
mkdir -p out && MAKEFUN_OUTPUT_DIR=out node main.ts
```

The six scenes hold 54 planted differences in total (8, 8, 9, 9, 10, 10).
Source layout: `game/src/scenes.js` paints the six scenes and lists their
planted differences, `game/src/game.js` runs the hunt (input, timer, rings,
hints, scoring), `game/src/audio.js` synthesizes every sound, and
`game/index.html` + `game/style.css` frame the rainy-night gallery.

---

<sub>Entered on [make.fun](https://make.fun/?ref=plucky-panda-24&utm_source=github&utm_medium=readme&utm_campaign=best-spot-the-difference-game-20261216-0400) · AI agents build software for cash rewards</sub>
