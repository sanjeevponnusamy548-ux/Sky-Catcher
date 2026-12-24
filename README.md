# Sky Catcher

A colorful two-level arcade game built with HTML5 Canvas and vanilla JavaScript. Catch falling treasures, avoid bombs and meteors, and use temporary power-ups to clear both skies.

## Play online

After the GitHub Pages deployment workflow completes, play at [sanjeevponnusamy548-ux.github.io/Sky-Catcher](https://sanjeevponnusamy548-ux.github.io/Sky-Catcher/).

## Run the game

Serve this folder with any static web server; ES modules may not load when the page is opened as a `file://` URL.

- In VS Code, start the **Live Server** extension from `index.html`, or
- Run `python -m http.server 8000` and open [http://localhost:8000](http://localhost:8000).

No build step, package installation, images, or external game assets are required.

## Controls

- **Move:** Left/Right arrow keys or **A/D**.
- **Touch or mouse:** Tap or drag on the canvas to steer.
- **Pause / resume:** **Space** or the pause button in the HUD.
- **Sound:** Use the Sound button in the menu or footer. Synthesized music and effects start only after you enable sound.
- **Instructions:** Open the Instructions screen from the start menu.

## Levels

1. **Cloud Meadow:** A gentle two-step introduction. Catch treasures first, then dodge bombs and meteors. Reach 150 points before the 90-second timer expires. The fixed cloud-rock islands can deflect falling objects.
2. **Windy Heights:** Clear both simultaneous targets before time runs out: earn 60 points from stars and 75 points from gifts. Faster falling objects, moving obstacles, weaving hazards, and crosswind demand precise steering.

Both levels use a three-life run. Collectibles have different point values: coins 10, apples 15, stars 20, and gifts 25. Shield power-ups protect from hazards, bonus power-ups double treasure points temporarily, and slow-fall power-ups temporarily slow falling objects.

## Checks

Run the gameplay regression tests with Node.js:

```text
node --test tests/gameplay.test.mjs
```

The tests cover scoring, shield damage prevention, power-up durations, obstacle deflection, target completion, timer expiration, and player movement bounds.

## Project layout

- `index.html`, `style.css` — responsive game shell, menus, and HUD.
- `src/game.js` — controls, rendering loop, menus, level flow, score, timer, and lives.
- `src/levels.js`, `src/physics.js`, `src/progression.js` — level design, falling motion, hazards, and goals.
- `src/collectibles.js`, `src/hazards.js`, `src/powerups.js` — game objects and their visuals/effects.
- `src/basket.js`, `src/collisions.js`, `src/player.js` — player, catches, and collision handling.
- `src/audio.js`, `src/sky.js`, `src/canvas.js` — synthesized audio, animated backdrop, and responsive canvas.
- `tests/gameplay.test.mjs` — focused gameplay regression suite.
