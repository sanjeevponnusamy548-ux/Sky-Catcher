export const HAZARD_TYPES = ["bomb", "meteor"];

export function createHazard(x, y, type, speed) {
  return { kind: "hazard", type, x, y, radius: 18, speed, rotation: Math.random() * Math.PI };
}

export function drawHazard(context, item, time) {
  context.save();
  context.translate(item.x, item.y);
  context.rotate(item.rotation);

  if (item.type === "bomb") {
    const spark = Math.sin(time * 0.02) > 0;
    context.strokeStyle = "#66566f";
    context.lineWidth = 5;
    context.beginPath();
    context.moveTo(6, -13);
    context.quadraticCurveTo(8, -22, 16, -21);
    context.stroke();
    context.fillStyle = spark ? "#ffd45c" : "#ff765e";
    context.beginPath();
    context.arc(17, -21, spark ? 4 : 2.5, 0, Math.PI * 2);
    context.fill();

    context.fillStyle = "#3e445a";
    context.beginPath();
    context.arc(0, 2, 15, 0, Math.PI * 2);
    context.fill();
    context.fillStyle = "#60667a";
    context.beginPath();
    context.ellipse(-5, -4, 4, 3, -0.5, 0, Math.PI * 2);
    context.fill();
    context.fillStyle = "#ffb2a1";
    context.beginPath();
    context.arc(-5, 2, 2, 0, Math.PI * 2);
    context.arc(5, 2, 2, 0, Math.PI * 2);
    context.fill();
  } else {
    context.fillStyle = "rgba(255, 112, 75, .2)";
    context.beginPath();
    context.moveTo(-7, 9);
    context.lineTo(-17, 26);
    context.lineTo(1, 16);
    context.fill();
    context.fillStyle = "#4d5364";
    context.beginPath();
    context.moveTo(0, -19);
    context.lineTo(15, -9);
    context.lineTo(18, 5);
    context.lineTo(7, 17);
    context.lineTo(-9, 15);
    context.lineTo(-17, 2);
    context.lineTo(-11, -13);
    context.closePath();
    context.fill();
    context.fillStyle = "#727787";
    context.beginPath();
    context.moveTo(-4, -11);
    context.lineTo(7, -7);
    context.lineTo(2, 1);
    context.lineTo(-9, 3);
    context.closePath();
    context.fill();
    context.fillStyle = "#f2a06c";
    context.beginPath();
    context.arc(8, 8, 2, 0, Math.PI * 2);
    context.fill();
  }

  context.restore();
}
