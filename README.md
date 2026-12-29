# Luthier Anemometer

A 2D acoustic workshop adventure game built with HTML5 Canvas, CSS, and modular JavaScript.

## Playable Levels
1. **Calm Workshop** — 3 anemometer towers, gentle breeze, target `12 m/s`, `120s` timer.
2. **Split Workshop** — 3 towers across split mezzanine lanes, High- & Zero-Friction zones, 2 string barriers, target `18 m/s`, `105s` timer.
3. **Dissonant Workshop** — 3 towers, alternating friction zones, 2 tight-timer string barriers, target `24 m/s`, `90s` timer.
4. **Master Workshop** — 4 towers, 4 friction zones, 3 tight-timer string barriers, gale-force wind, target `30 m/s`, `75s` timer.

## Controls
- **Move:** `A / D` or `← / →`
- **Jump:** `W`, `↑`, or `Space`
- **Interact / Tune Tower or String Barrier:** `E`
- **Adjust Rotor Angle (while tuning):** `← / →`
- **Confirm Rotor Angle:** `Enter`
- **Wind Pulse:** `Left Click` on canvas
- **Pause / Resume:** `Esc` or `P`

## Running & Testing
Open `index.html` using a local static server (e.g., VS Code Live Server or `npx serve .`).
Run the automated verification suite with:
```bash
node tests/verify.mjs
```
