import { createCanvas, GAME_WIDTH, GAME_HEIGHT } from "./canvas.js";
import { createPlayer } from "./player.js";
import { drawBasket, drawCatchEffects, updateCatchEffects } from "./basket.js";
import { drawCollectible } from "./collectibles.js";
import { drawHazard } from "./hazards.js";
import { createWorld, updateWorld } from "./physics.js";
import { resolveCollisions } from "./collisions.js";
import { drawLevelObstacles, LEVELS } from "./levels.js";
import { activatePowerup, createPowerUpState, drawPowerup, drawShield, updatePowerups } from "./powerups.js";
import { createAudio } from "./audio.js";
import { advanceTimer, getNextLevel, isLevelComplete } from "./progression.js";

const MAX_LIVES = 3;
const canvasElement = document.querySelector("#game-canvas");
const screen = document.querySelector("#screen");
const playButton = document.querySelector("#play-button");
const scoreElement = document.querySelector("#score");
const levelNumberElement = document.querySelector("#level-number");
const targetScoreElement = document.querySelector("#target-score");
const timerElement = document.querySelector("#timer");
const livesElement = document.querySelector("#lives");
const levelStatusElement = document.querySelector("#level-status");
const targetStatusElement = document.querySelector("#target-status");
const powerStatusElement = document.querySelector("#power-status");
const soundButton = document.querySelector("#sound-button");
const pauseButton = document.querySelector("#pause-button");
const gameToast = document.querySelector("#game-toast");
const heading = screen.querySelector("h1");
const copy = screen.querySelector(".intro-copy");
const hint = screen.querySelector(".hint");
const eyebrow = screen.querySelector(".eyebrow");
const icon = screen.querySelector(".intro-icon");
const menuActions = screen.querySelector("#menu-actions");
const instructionsButton = screen.querySelector("#instructions-button");
const menuSoundButton = screen.querySelector("#menu-sound-button");

if (!(canvasElement instanceof HTMLCanvasElement) || !playButton || !scoreElement || !levelNumberElement || !targetScoreElement || !timerElement || !livesElement || !levelStatusElement || !targetStatusElement || !powerStatusElement || !soundButton || !pauseButton || !gameToast || !menuActions || !instructionsButton || !menuSoundButton) {
  throw new Error("Sky Catcher could not find its required game elements.");
}

const renderer = createCanvas(canvasElement);
const context = renderer.context;
const player = createPlayer();
const effects = [];
const scorePopups = [];
let world = createWorld();
let gameState = "ready";
let score = 0;
let lives = 3;
let timeRemaining = 90;
let lastTimerDisplay = -1;
let levelNumber = 1;
let tutorialStep = 1;
let targetScores = {};
const powerUps = createPowerUpState();
const audio = createAudio();
const hudCache = new Map();
let hitFlash = 0;
let previousFrame = 0;
let toastTimeout = null;
const pressedKeys = new Set();

async function unlockAudio() {
  try {
    await audio.unlock();
  } catch (error) {
    soundButton.textContent = "Sound unavailable";
    soundButton.setAttribute("aria-pressed", "false");
    console.error("Sky Catcher could not resume audio.", error);
  }
}

function updateHud() {
  setHudText("score", scoreElement, String(score).padStart(4, "0"));
  setHudText("score-label", scoreElement, `${score} points`, "aria-label");
  setHudText("level-number", levelNumberElement, String(levelNumber));
  const levelTargets = LEVELS[levelNumber].targets;
  const goal = levelTargets
    ? `${Object.values(levelTargets).reduce((total, target) => total + target, 0)}+`
    : String(LEVELS[levelNumber].targetScore);
  const seconds = Math.ceil(timeRemaining);
  if (seconds !== lastTimerDisplay) {
    const minutes = Math.floor(seconds / 60);
    const remainder = seconds % 60;
    setHudText("timer", timerElement, `${String(minutes).padStart(2, "0")}:${String(remainder).padStart(2, "0")}`);
    setHudText("timer-label", timerElement, `${minutes} minutes ${remainder} seconds remaining`, "aria-label");
    lastTimerDisplay = seconds;
  }
  setHudText("lives", livesElement, `${"♥ ".repeat(lives)}${"♡ ".repeat(MAX_LIVES - lives)}`.trim());
  setHudText("lives-label", livesElement, `${lives} ${lives === 1 ? "life" : "lives"} remaining`, "aria-label");
  const levelDescription = levelNumber === 1
    ? `Level 1 · Step ${tutorialStep}: ${tutorialStep === 1 ? "Catch treasures" : "Dodge hazards"}`
    : `Level 2 · ${LEVELS[2].name}`;
  setHudText("level-description", levelStatusElement, levelDescription);
  const targets = LEVELS[levelNumber].targets;
  setHudHidden("targets-hidden", targetStatusElement, !targets);
  if (targets) {
    const targetDescription = `Targets: ${Object.entries(targets)
      .map(([type, points]) => `${type === "star" ? "Stars ✦" : "Gifts 🎁"} ${targetScores[type] || 0}/${points} pts`)
      .join("  ·  ")}`;
    setHudText("targets", targetStatusElement, targetDescription);
  }
  const activePowerups = Object.entries(powerUps)
    .filter(([, remaining]) => remaining > 0)
    .map(([type, remaining]) => `${type === "shield" ? "Shield" : type === "bonus" ? "Double points" : "Slow fall"} ${Math.ceil(remaining)}s`);
  const powerDescription = activePowerups.join("  ·  ");
  setHudHidden("power-hidden", powerStatusElement, activePowerups.length === 0);
  setHudText("powers", powerStatusElement, powerDescription);
  setHudText("goal", targetScoreElement, goal);
}

function setHudText(key, element, value, attribute) {
  if (hudCache.get(key) === value) return;
  if (attribute) element.setAttribute(attribute, value);
  else element.textContent = value;
  hudCache.set(key, value);
}

function setHudHidden(key, element, hidden) {
  if (hudCache.get(key) === hidden) return;
  element.hidden = hidden;
  hudCache.set(key, hidden);
}

function showScreen(state, reason = "") {
  gameState = state;
  if (state !== "running") {
    gameToast.hidden = true;
    if (toastTimeout !== null) window.clearTimeout(toastTimeout);
    toastTimeout = null;
  }
  const canPause = state === "running" || state === "paused";
  menuActions.hidden = state !== "ready";
  pauseButton.disabled = !canPause;
  pauseButton.textContent = state === "paused" ? "▶" : "Ⅱ";
  pauseButton.setAttribute("aria-label", state === "paused" ? "Resume game" : "Pause game");
  pauseButton.setAttribute("aria-pressed", String(state === "paused"));
  if (state === "paused") audio.pauseMusic();
  if (state === "running") audio.resumeMusic();
  const isPlaying = state === "running";
  screen.classList.toggle("is-hidden", isPlaying);
  if (isPlaying) return;

  if (state === "ready") {
    icon.textContent = "🧺";
    eyebrow.textContent = "A LITTLE SKY-HIGH FUN";
    heading.innerHTML = 'Sky <span>Catcher</span>';
    copy.innerHTML = "Catch the goodies. Dodge the baddies.<br>How high can you fly?";
    playButton.innerHTML = 'Let’s play <span aria-hidden="true">→</span>';
    hint.innerHTML = 'Move with <kbd>←</kbd> <kbd>→</kbd> or <kbd>A</kbd> <kbd>D</kbd>';
  } else if (state === "instructions") {
    icon.textContent = "📖";
    eyebrow.textContent = "YOUR SKY-CATCHING GUIDE";
    heading.textContent = "How to play";
    copy.textContent = "Catch stars, coins, apples and gifts in your basket. Avoid bombs and meteors. Level 1 teaches you the basics; Level 2 asks for stars and gifts while the wind shifts.";
    playButton.innerHTML = 'Back to menu <span aria-hidden="true">←</span>';
    hint.textContent = "← / A and → / D to steer · Space to pause";
  } else if (state === "paused") {
    icon.textContent = "⏸️";
    eyebrow.textContent = "TAKE YOUR TIME";
    heading.textContent = "Paused";
    copy.textContent = "Your treasures are waiting right where you left them.";
    playButton.innerHTML = 'Keep playing <span aria-hidden="true">→</span>';
    hint.textContent = "Press Space to resume";
  } else if (state === "complete") {
    icon.textContent = "🏆";
    eyebrow.textContent = levelNumber === 2 ? "FINAL VICTORY" : "LEVEL 1 COMPLETE";
    heading.textContent = levelNumber === 2 ? "Sky Catcher champ!" : "Amazing catch!";
    copy.textContent = levelNumber === 2
      ? `Both targets cleared! Your final score is ${score} points.`
      : `You collected ${score} points with ${Math.ceil(timeRemaining)} seconds left.`;
    playButton.innerHTML = levelNumber === 1
      ? 'Next Level <span aria-hidden="true">→</span>'
      : 'Restart game <span aria-hidden="true">→</span>';
    hint.textContent = levelNumber === 1 ? "Your next challenge is ready" : "Press Enter to restart";
  } else {
    icon.textContent = "🌟";
    eyebrow.textContent = "GAME OVER";
    heading.textContent = reason === "time" ? "Time's up!" : reason === "lives" ? "Out of lives!" : "Nice catch!";
    copy.textContent = `${reason === "lives" ? "You ran out of lives. " : reason === "time" ? "The clock ran out. " : ""}Final score: ${score} points.`;
    playButton.innerHTML = 'Restart game <span aria-hidden="true">→</span>';
    hint.textContent = "Press Enter to restart";
  }
}

function showToast(message) {
  gameToast.textContent = message;
  gameToast.hidden = false;
  if (toastTimeout !== null) window.clearTimeout(toastTimeout);
  toastTimeout = window.setTimeout(() => {
    gameToast.hidden = true;
    toastTimeout = null;
  }, 3200);
}

function focusCanvas() {
  canvasElement.focus({ preventScroll: true });
}

function startLevel(number) {
  levelNumber = number;
  tutorialStep = number === 1 ? 1 : 2;
  targetScores = {};
  Object.assign(powerUps, createPowerUpState());
  hitFlash = 0;
  world = createWorld();
  timeRemaining = LEVELS[number].duration;
  lastTimerDisplay = -1;
  effects.length = 0;
  scorePopups.length = 0;
  gameToast.hidden = true;
  if (toastTimeout !== null) window.clearTimeout(toastTimeout);
  toastTimeout = null;
  player.x = GAME_WIDTH / 2;
  player.targetX = GAME_WIDTH / 2;
  player.direction = 0;
  pressedKeys.clear();
  updateHud();
  showScreen("running");
  focusCanvas();
}

function startGame() {
  score = 0;
  lives = MAX_LIVES;
  void unlockAudio();
  startLevel(1);
}

function setPlayerDirection() {
  const left = pressedKeys.has("ArrowLeft") || pressedKeys.has("a") || pressedKeys.has("A");
  const right = pressedKeys.has("ArrowRight") || pressedKeys.has("d") || pressedKeys.has("D");
  player.direction = Number(right) - Number(left);
}

function pointerPosition(event) {
  const bounds = canvasElement.getBoundingClientRect();
  player.targetX = ((event.clientX - bounds.left) / bounds.width) * GAME_WIDTH;
}

function draw(time) {
  renderer.drawBackground(time);
  drawLevelObstacles(context, levelNumber, world.elapsed);
  for (const item of world.items) {
    if (item.kind === "hazard") drawHazard(context, item, time);
    else if (item.kind === "powerup") drawPowerup(context, item, time);
    else drawCollectible(context, item, time);
  }
  player.draw(context, time);
  drawBasket(context, player);
  if (powerUps.shield > 0) drawShield(context, player, time);
  drawCatchEffects(context, effects);
  for (const popup of scorePopups) {
    context.globalAlpha = Math.min(1, popup.life / 0.25);
    context.fillStyle = "#fffdf2";
    context.strokeStyle = "rgba(57, 91, 120, .55)";
    context.lineWidth = 3;
    context.font = "900 17px Nunito, sans-serif";
    context.textAlign = "center";
    context.strokeText(`+${popup.points}`, popup.x, popup.y);
    context.fillText(`+${popup.points}`, popup.x, popup.y);
  }
  context.globalAlpha = 1;
  if (hitFlash > 0) {
    context.fillStyle = `rgba(255, 91, 98, ${Math.min(0.24, hitFlash * 0.85)})`;
    context.fillRect(0, 0, GAME_WIDTH, GAME_HEIGHT);
  }
}

function frame(time) {
  const deltaTime = previousFrame === 0 ? 0 : Math.min((time - previousFrame) / 1000, 0.04);
  previousFrame = time;

  if (gameState === "running") {
    timeRemaining = advanceTimer(timeRemaining, deltaTime);
    updateHud();
    if (timeRemaining === 0) {
      showScreen("over", "time");
    } else {
      const crosswind = LEVELS[levelNumber].crosswind
        ? Math.sin(world.elapsed * 1.4) * LEVELS[levelNumber].crosswind
        : 0;
      player.update(deltaTime, crosswind);
      updatePowerups(powerUps, deltaTime);
      const fallScale = powerUps.slow > 0 ? 0.45 : 1;
      updateWorld(world, deltaTime * fallScale, { levelNumber, allowHazards: tutorialStep > 1 });
      const result = resolveCollisions(world, player, effects, {
        shieldActive: powerUps.shield > 0,
        bonusActive: powerUps.bonus > 0
      });
      if (result.catches.length > 0) audio.play("catch");
      for (const type of result.powerups) {
        activatePowerup(type, powerUps);
        audio.play(type === "bonus" ? "bonus" : "powerup");
      }
      if (result.powerups.length > 0) updateHud();
      for (const caught of result.catches) {
        scorePopups.push({ ...caught, y: caught.y - 7, life: 0.8 });
        targetScores[caught.type] = (targetScores[caught.type] || 0) + caught.points;
      }
      if (result.score > 0) {
        score += result.score;
        updateHud();
        if (levelNumber === 1 && tutorialStep === 1 && score >= LEVELS[1].tutorialTarget) {
          tutorialStep = 2;
          updateHud();
          showToast("Step 2: Dodge the bombs and meteors!");
        }
      }
      if (result.damage > 0) {
        lives = Math.max(0, lives - result.damage);
        hitFlash = 0.3;
        audio.play("hit");
        updateHud();
        if (lives === 0) showScreen("over", "lives");
      }
      if (gameState === "running" && timeRemaining > 0 && isLevelComplete(levelNumber, score, targetScores)) {
        audio.play("complete");
        showScreen("complete");
      }
      updateCatchEffects(effects, deltaTime);
      hitFlash = Math.max(0, hitFlash - deltaTime);
      for (let index = scorePopups.length - 1; index >= 0; index -= 1) {
        const popup = scorePopups[index];
        popup.life -= deltaTime;
        popup.y -= 28 * deltaTime;
        if (popup.life <= 0) scorePopups.splice(index, 1);
      }
    }
  }

  draw(time);
  requestAnimationFrame(frame);
}

playButton.addEventListener("click", () => {
  if (gameState === "instructions") {
    showScreen("ready");
  } else if (gameState === "paused") {
    showScreen("running");
    focusCanvas();
  } else if (gameState === "complete" && getNextLevel(levelNumber)) {
    startLevel(getNextLevel(levelNumber));
  } else startGame();
});

instructionsButton.addEventListener("click", () => {
  if (gameState === "ready") showScreen("instructions");
});

pauseButton.addEventListener("click", () => {
  if (gameState === "running") showScreen("paused");
  else if (gameState === "paused") {
    showScreen("running");
    focusCanvas();
  }
});

async function toggleSound() {
  if (!audio.available) {
    soundButton.textContent = "Sound unavailable";
    menuSoundButton.textContent = "Sound unavailable";
    return;
  }
  try {
    const muted = await audio.toggleMute();
    for (const button of [soundButton, menuSoundButton]) {
      button.textContent = `Sound: ${muted ? "off" : "on"}`;
      button.setAttribute("aria-pressed", String(!muted));
    }
    if (!muted) void unlockAudio();
  } catch (error) {
    soundButton.textContent = "Sound unavailable";
    menuSoundButton.textContent = "Sound unavailable";
    soundButton.setAttribute("aria-pressed", "false");
    menuSoundButton.setAttribute("aria-pressed", "false");
    console.error("Sky Catcher could not change audio settings.", error);
  }
}

soundButton.addEventListener("click", toggleSound);
menuSoundButton.addEventListener("click", toggleSound);

window.addEventListener("keydown", (event) => {
  const isPauseKey = event.code === "Space";
  if (["ArrowLeft", "ArrowRight", "Enter"].includes(event.key) || isPauseKey) event.preventDefault();
  if (event.repeat && (isPauseKey || event.key === "Escape" || event.key === "Enter")) return;
  if (gameState === "ready" && event.key === "Enter") startGame();
  else if (gameState === "instructions" && event.key === "Enter") showScreen("ready");
  else if (gameState === "complete" && event.key === "Enter" && getNextLevel(levelNumber)) startLevel(getNextLevel(levelNumber));
  else if (gameState === "complete" && event.key === "Enter") startGame();
  else if (gameState === "over" && event.key === "Enter") startGame();
  else if ((isPauseKey || event.key === "Escape") && gameState === "running") showScreen("paused");
  else if (isPauseKey && gameState === "paused") showScreen("running");

  pressedKeys.add(event.key);
  setPlayerDirection();
});

window.addEventListener("keyup", (event) => {
  pressedKeys.delete(event.key);
  setPlayerDirection();
});

window.addEventListener("blur", () => {
  pressedKeys.clear();
  setPlayerDirection();
  if (gameState === "running") showScreen("paused");
});

canvasElement.addEventListener("pointerdown", (event) => {
  if (gameState !== "running") return;
  pointerPosition(event);
  canvasElement.setPointerCapture(event.pointerId);
});

canvasElement.addEventListener("pointermove", (event) => {
  if (gameState === "running" && (event.pointerType === "touch" || event.buttons > 0)) {
    pointerPosition(event);
  }
});

window.addEventListener("beforeunload", () => {
  renderer.destroy();
  audio.dispose();
}, { once: true });

updateHud();
showScreen("ready");
draw(0);
requestAnimationFrame(frame);
