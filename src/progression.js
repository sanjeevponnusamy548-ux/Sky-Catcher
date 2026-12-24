import { LEVELS } from "./levels.js";

export function advanceTimer(remaining, deltaTime) {
  if (!Number.isFinite(remaining) || remaining < 0 || !Number.isFinite(deltaTime) || deltaTime < 0) {
    throw new RangeError("Timer values must be finite and non-negative.");
  }
  return Math.max(0, remaining - deltaTime);
}

export function isLevelComplete(levelNumber, score, targetScores = {}) {
  const level = LEVELS[levelNumber];
  if (!level) throw new RangeError(`Unknown Sky Catcher level: ${levelNumber}`);
  if (!Number.isFinite(score) || score < 0) throw new RangeError("Score must be finite and non-negative.");

  if (!level.targets) return score >= level.targetScore;
  return Object.entries(level.targets).every(([type, target]) => (targetScores[type] || 0) >= target);
}

export function getNextLevel(levelNumber) {
  return LEVELS[levelNumber + 1] ? levelNumber + 1 : null;
}
