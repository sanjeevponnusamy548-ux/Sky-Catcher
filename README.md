# Sky Catcher

A colorful, single-screen arcade game built with HTML5 Canvas and vanilla JavaScript. Catch stars, coins, apples, and gifts in your basket while dodging bombs and meteors. The sky, objects, and character are drawn in code, so no image assets or install step are needed.

## Play

Open the project through a local web server (ES modules are blocked by some browsers when opened as `file://`):

1. Open a terminal in this folder.
2. Run `py -m http.server 8000` (or `python -m http.server 8000`).
3. Visit [http://localhost:8000](http://localhost:8000).
4. Choose **Let’s play**.

## Controls

- **Move:** Left/Right arrow keys or **A/D**.
- **Touch:** Tap or drag across the game canvas to steer.
- **Pause / resume:** **Space** (or **Escape** to pause).
- **Start / play again:** **Enter**.

The game scales to the available screen width while preserving its 3:4 playfield. Catching treasures earns points; touching a bomb or meteor costs a life. The run ends when all three lives are gone.

## Project layout

- `index.html` — accessible game shell and HUD.
- `style.css` — responsive layout and interface styling.
- `src/sky.js` — animated sky, clouds, sun, and distant mountains.
- `src/canvas.js` — high-DPI canvas sizing and drawing context.
- `src/player.js`, `src/basket.js` — player, basket, and catch particles.
- `src/collectibles.js`, `src/hazards.js` — object drawing and types.
- `src/physics.js`, `src/collisions.js` — spawning, falling motion, and catches.
- `src/game.js` — input, scoring, lives, and the main game loop.
