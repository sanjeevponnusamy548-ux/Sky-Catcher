export const COLLECTIBLE_TYPES = ["star", "coin", "apple", "gift"];

const COLORS = {
  star: "#ffd348",
  coin: "#ffbe43",
  apple: "#ff6d68",
  gift: "#ad83ec"
};

export function createCollectible(x, y, type, speed) {
  return { kind: "collectible", type, x, y, radius: 15, speed, rotation: Math.random() * 0.4 - 0.2 };
}

function drawStar(context) {
  context.beginPath();
  for (let point = 0; point < 10; point += 1) {
    const angle = -Math.PI / 2 + (point * Math.PI) / 5;
    const radius = point % 2 === 0 ? 16 : 7;
    const x = Math.cos(angle) * radius;
    const y = Math.sin(angle) * radius;
    if (point === 0) context.moveTo(x, y);
    else context.lineTo(x, y);
  }
  context.closePath();
  context.fill();
  context.stroke();
}

export function drawCollectible(context, item, time = 0) {
  context.save();
  context.translate(item.x, item.y);
  context.rotate(item.rotation);
  if (item.type === "star") {
    const pulse = 0.9 + (Math.sin(time * 0.008 + item.x) + 1) * 0.07;
    context.scale(pulse, pulse);
  }
  context.lineWidth = 2;
  context.strokeStyle = "rgba(90, 81, 80, .16)";

  if (item.type === "star") {
    context.fillStyle = COLORS.star;
    drawStar(context);
    context.fillStyle = "rgba(255,255,255,.82)";
    context.beginPath();
    context.arc(-4, -5, 2.2, 0, Math.PI * 2);
    context.fill();
  } else if (item.type === "coin") {
    context.fillStyle = COLORS.coin;
    context.beginPath();
    context.ellipse(0, 0, 12, 16, 0, 0, Math.PI * 2);
    context.fill();
    context.stroke();
    context.strokeStyle = "#fff0a7";
    context.lineWidth = 2;
    context.beginPath();
    context.ellipse(0, 0, 7, 11, 0, 0, Math.PI * 2);
    context.stroke();
    context.fillStyle = "#fff0a7";
    context.font = "bold 12px sans-serif";
    context.textAlign = "center";
    context.textBaseline = "middle";
    context.fillText("✦", 0, 1);
  } else if (item.type === "apple") {
    context.fillStyle = COLORS.apple;
    context.beginPath();
    context.moveTo(0, -3);
    context.bezierCurveTo(-15, -16, -21, 3, -10, 14);
    context.quadraticCurveTo(-2, 20, 0, 13);
    context.quadraticCurveTo(5, 20, 12, 12);
    context.bezierCurveTo(23, -3, 10, -15, 0, -3);
    context.fill();
    context.stroke();
    context.strokeStyle = "#5ba873";
    context.lineWidth = 3;
    context.beginPath();
    context.moveTo(0, -5);
    context.lineTo(1, -12);
    context.stroke();
    context.fillStyle = "#78c783";
    context.beginPath();
    context.ellipse(6, -11, 6, 3, -0.5, 0, Math.PI * 2);
    context.fill();
  } else {
    context.fillStyle = COLORS.gift;
    context.beginPath();
    context.roundRect(-13, -9, 26, 23, 4);
    context.fill();
    context.stroke();
    context.fillStyle = "#ffe99d";
    context.fillRect(-3, -9, 6, 23);
    context.fillRect(-13, -2, 26, 5);
    context.beginPath();
    context.ellipse(-4, -12, 5, 3, -0.5, 0, Math.PI * 2);
    context.ellipse(4, -12, 5, 3, 0.5, 0, Math.PI * 2);
    context.fill();
  }

  context.restore();
}

export function collectibleColor(type) {
  return COLORS[type];
}
