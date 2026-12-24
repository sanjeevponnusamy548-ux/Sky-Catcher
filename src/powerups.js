const POWERUP_DURATION = 7;

export function createPowerUpState() {
  return { shield: 0, bonus: 0, slow: 0 };
}

export function createPowerup(x, y, type, speed) {
  return { kind: "powerup", type, x, y, radius: 16, speed, rotation: 0 };
}

export function activatePowerup(type, state) {
  if (!(type in state)) throw new RangeError(`Unknown Sky Catcher power-up: ${type}`);
  state[type] = POWERUP_DURATION;
}

export function updatePowerups(state, deltaTime) {
  for (const type of Object.keys(state)) {
    state[type] = Math.max(0, state[type] - deltaTime);
  }
}

export function drawPowerup(context, item, time) {
  context.save();
  context.translate(item.x, item.y);
  context.rotate(Math.sin(time * 0.003 + item.x) * 0.12);
  context.fillStyle = item.type === "shield" ? "#5cb9f2" : item.type === "bonus" ? "#ffc84f" : "#a486e8";
  context.strokeStyle = "rgba(255,255,255,.9)";
  context.lineWidth = 3;
  context.beginPath();
  context.arc(0, 0, 15, 0, Math.PI * 2);
  context.fill();
  context.stroke();
  context.fillStyle = "#ffffff";
  context.font = "900 10px sans-serif";
  context.textAlign = "center";
  context.textBaseline = "middle";
  context.fillText(item.type === "shield" ? "S" : item.type === "bonus" ? "2×" : "Ⅱ", 0, 1);
  context.restore();
}

export function drawShield(context, player, time) {
  context.save();
  context.strokeStyle = `rgba(94, 195, 255, ${0.5 + Math.sin(time * 0.01) * 0.2})`;
  context.lineWidth = 3;
  context.beginPath();
  context.ellipse(player.x, player.y + 14, 43, 48, 0, 0, Math.PI * 2);
  context.stroke();
  context.restore();
}
