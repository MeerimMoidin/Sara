/** Shared canvas size for coloring pages */
export const COLORING_W = 720;
export const COLORING_H = 430;

export type ColoringPicture = {
  id: string;
  title: string;
  draw: (ctx: CanvasRenderingContext2D) => void;
};

function baseStyle(ctx: CanvasRenderingContext2D) {
  ctx.clearRect(0, 0, COLORING_W, COLORING_H);
  ctx.lineJoin = "round";
  ctx.lineCap = "round";
  ctx.strokeStyle = "#1f2937";
  ctx.lineWidth = 3;
}

/** House, sun, cloud, tree — classic scene */
function drawHouse(ctx: CanvasRenderingContext2D) {
  baseStyle(ctx);
  ctx.beginPath();
  ctx.arc(95, 90, 48, 0, Math.PI * 2);
  ctx.stroke();
  ctx.beginPath();
  ctx.ellipse(560, 92, 75, 34, 0, 0, Math.PI * 2);
  ctx.stroke();
  ctx.strokeRect(0, 330, 720, 100);
  ctx.strokeRect(230, 190, 220, 140);
  ctx.beginPath();
  ctx.moveTo(205, 190);
  ctx.lineTo(340, 110);
  ctx.lineTo(475, 190);
  ctx.closePath();
  ctx.stroke();
  ctx.strokeRect(315, 248, 50, 82);
  ctx.strokeRect(255, 225, 44, 38);
  ctx.strokeRect(525, 220, 32, 110);
  ctx.beginPath();
  ctx.arc(541, 186, 62, 0, Math.PI * 2);
  ctx.stroke();
}

function drawHillsSun(ctx: CanvasRenderingContext2D) {
  baseStyle(ctx);
  ctx.beginPath();
  ctx.arc(120, 95, 44, 0, Math.PI * 2);
  ctx.stroke();
  ctx.beginPath();
  ctx.moveTo(0, 300);
  ctx.quadraticCurveTo(180, 220, 360, 280);
  ctx.quadraticCurveTo(520, 340, 720, 260);
  ctx.lineTo(720, 430);
  ctx.lineTo(0, 430);
  ctx.closePath();
  ctx.stroke();
}

function drawFish(ctx: CanvasRenderingContext2D) {
  baseStyle(ctx);
  ctx.beginPath();
  ctx.ellipse(380, 215, 120, 70, 0, 0, Math.PI * 2);
  ctx.stroke();
  ctx.beginPath();
  ctx.moveTo(500, 215);
  ctx.lineTo(580, 165);
  ctx.lineTo(580, 265);
  ctx.closePath();
  ctx.stroke();
  ctx.beginPath();
  ctx.arc(280, 200, 14, 0, Math.PI * 2);
  ctx.stroke();
}

function drawButterfly(ctx: CanvasRenderingContext2D) {
  baseStyle(ctx);
  ctx.beginPath();
  ctx.ellipse(290, 215, 45, 90, -0.35, 0, Math.PI * 2);
  ctx.stroke();
  ctx.beginPath();
  ctx.ellipse(430, 215, 45, 90, 0.35, 0, Math.PI * 2);
  ctx.stroke();
  ctx.beginPath();
  ctx.moveTo(360, 150);
  ctx.lineTo(360, 290);
  ctx.stroke();
  ctx.beginPath();
  ctx.moveTo(360, 175);
  ctx.lineTo(400, 145);
  ctx.stroke();
}

function drawFlower(ctx: CanvasRenderingContext2D) {
  baseStyle(ctx);
  for (let i = 0; i < 6; i++) {
    const a = (i / 6) * Math.PI * 2 - Math.PI / 2;
    ctx.beginPath();
    ctx.ellipse(
      360 + Math.cos(a) * 38,
      200 + Math.sin(a) * 38,
      32,
      22,
      a + Math.PI / 2,
      0,
      Math.PI * 2,
    );
    ctx.stroke();
  }
  ctx.beginPath();
  ctx.arc(360, 200, 28, 0, Math.PI * 2);
  ctx.stroke();
  ctx.beginPath();
  ctx.moveTo(360, 228);
  ctx.quadraticCurveTo(340, 300, 320, 360);
  ctx.stroke();
}

function drawCar(ctx: CanvasRenderingContext2D) {
  baseStyle(ctx);
  ctx.strokeRect(200, 235, 320, 70);
  ctx.beginPath();
  ctx.moveTo(240, 235);
  ctx.lineTo(290, 185);
  ctx.lineTo(430, 185);
  ctx.lineTo(480, 235);
  ctx.stroke();
  ctx.beginPath();
  ctx.arc(275, 310, 32, 0, Math.PI * 2);
  ctx.stroke();
  ctx.beginPath();
  ctx.arc(445, 310, 32, 0, Math.PI * 2);
  ctx.stroke();
}

function drawBoat(ctx: CanvasRenderingContext2D) {
  baseStyle(ctx);
  ctx.beginPath();
  ctx.moveTo(260, 255);
  ctx.lineTo(460, 255);
  ctx.lineTo(420, 320);
  ctx.lineTo(300, 320);
  ctx.closePath();
  ctx.stroke();
  ctx.beginPath();
  ctx.moveTo(360, 255);
  ctx.lineTo(360, 120);
  ctx.stroke();
  ctx.beginPath();
  ctx.moveTo(360, 155);
  ctx.lineTo(430, 200);
  ctx.lineTo(360, 190);
  ctx.closePath();
  ctx.stroke();
}

function drawTree(ctx: CanvasRenderingContext2D) {
  baseStyle(ctx);
  ctx.strokeRect(335, 250, 50, 130);
  ctx.beginPath();
  ctx.arc(360, 185, 85, 0, Math.PI * 2);
  ctx.stroke();
}

function drawCat(ctx: CanvasRenderingContext2D) {
  baseStyle(ctx);
  ctx.beginPath();
  ctx.arc(360, 230, 75, 0, Math.PI * 2);
  ctx.stroke();
  ctx.beginPath();
  ctx.moveTo(300, 175);
  ctx.lineTo(290, 120);
  ctx.lineTo(325, 165);
  ctx.stroke();
  ctx.beginPath();
  ctx.moveTo(420, 175);
  ctx.lineTo(430, 120);
  ctx.lineTo(395, 165);
  ctx.stroke();
  ctx.beginPath();
  ctx.arc(335, 215, 8, 0, Math.PI * 2);
  ctx.stroke();
  ctx.beginPath();
  ctx.arc(385, 215, 8, 0, Math.PI * 2);
  ctx.stroke();
  ctx.beginPath();
  ctx.moveTo(345, 255);
  ctx.quadraticCurveTo(360, 268, 375, 255);
  ctx.stroke();
}

function drawHeart(ctx: CanvasRenderingContext2D) {
  baseStyle(ctx);
  ctx.beginPath();
  ctx.moveTo(360, 290);
  ctx.bezierCurveTo(360, 240, 260, 185, 260, 255);
  ctx.bezierCurveTo(260, 315, 360, 350, 360, 385);
  ctx.bezierCurveTo(360, 350, 460, 315, 460, 255);
  ctx.bezierCurveTo(460, 185, 360, 240, 360, 290);
  ctx.stroke();
}

function drawStarMoon(ctx: CanvasRenderingContext2D) {
  baseStyle(ctx);
  ctx.beginPath();
  ctx.arc(500, 95, 36, 0, Math.PI * 2);
  ctx.stroke();
  ctx.beginPath();
  const sx = 220,
    sy = 120;
  for (let i = 0; i < 5; i++) {
    const a = (i / 5) * Math.PI * 2 - Math.PI / 2;
    const x = sx + Math.cos(a) * 55;
    const y = sy + Math.sin(a) * 55;
    if (i === 0) ctx.moveTo(x, y);
    else ctx.lineTo(x, y);
    const a2 = a + Math.PI / 5;
    ctx.lineTo(sx + Math.cos(a2) * 22, sy + Math.sin(a2) * 22);
  }
  ctx.closePath();
  ctx.stroke();
}

function drawSnowman(ctx: CanvasRenderingContext2D) {
  baseStyle(ctx);
  ctx.beginPath();
  ctx.arc(360, 310, 55, 0, Math.PI * 2);
  ctx.stroke();
  ctx.beginPath();
  ctx.arc(360, 215, 42, 0, Math.PI * 2);
  ctx.stroke();
  ctx.beginPath();
  ctx.arc(360, 130, 32, 0, Math.PI * 2);
  ctx.stroke();
  ctx.beginPath();
  ctx.moveTo(330, 118);
  ctx.lineTo(300, 95);
  ctx.stroke();
  ctx.beginPath();
  ctx.moveTo(390, 118);
  ctx.lineTo(420, 95);
  ctx.stroke();
}

function drawApple(ctx: CanvasRenderingContext2D) {
  baseStyle(ctx);
  ctx.beginPath();
  ctx.arc(360, 235, 75, 0, Math.PI * 2);
  ctx.stroke();
  ctx.beginPath();
  ctx.moveTo(360, 160);
  ctx.quadraticCurveTo(365, 125, 385, 105);
  ctx.stroke();
  ctx.beginPath();
  ctx.ellipse(395, 100, 18, 10, 0.5, 0, Math.PI * 2);
  ctx.stroke();
}

function drawIceCream(ctx: CanvasRenderingContext2D) {
  baseStyle(ctx);
  ctx.beginPath();
  ctx.moveTo(310, 285);
  ctx.lineTo(360, 380);
  ctx.lineTo(410, 285);
  ctx.closePath();
  ctx.stroke();
  ctx.beginPath();
  ctx.arc(360, 230, 65, 0, Math.PI * 2);
  ctx.stroke();
}

function drawUmbrella(ctx: CanvasRenderingContext2D) {
  baseStyle(ctx);
  ctx.beginPath();
  ctx.arc(360, 195, 95, Math.PI, 0);
  ctx.stroke();
  ctx.beginPath();
  ctx.moveTo(360, 195);
  ctx.lineTo(360, 360);
  ctx.stroke();
}

function drawRocket(ctx: CanvasRenderingContext2D) {
  baseStyle(ctx);
  ctx.beginPath();
  ctx.moveTo(360, 85);
  ctx.lineTo(400, 200);
  ctx.lineTo(360, 285);
  ctx.lineTo(320, 200);
  ctx.closePath();
  ctx.stroke();
  ctx.beginPath();
  ctx.moveTo(330, 210);
  ctx.lineTo(300, 265);
  ctx.lineTo(330, 250);
  ctx.closePath();
  ctx.stroke();
  ctx.beginPath();
  ctx.moveTo(390, 210);
  ctx.lineTo(420, 265);
  ctx.lineTo(390, 250);
  ctx.closePath();
  ctx.stroke();
  ctx.beginPath();
  ctx.arc(360, 130, 22, 0, Math.PI * 2);
  ctx.stroke();
}

function drawCastle(ctx: CanvasRenderingContext2D) {
  baseStyle(ctx);
  ctx.strokeRect(270, 200, 180, 150);
  ctx.strokeRect(310, 140, 45, 60);
  ctx.strokeRect(365, 140, 45, 60);
  ctx.beginPath();
  ctx.moveTo(290, 140);
  ctx.lineTo(290, 120);
  ctx.lineTo(305, 135);
  ctx.lineTo(320, 110);
  ctx.lineTo(335, 135);
  ctx.lineTo(360, 100);
  ctx.lineTo(385, 135);
  ctx.lineTo(400, 110);
  ctx.lineTo(415, 135);
  ctx.lineTo(430, 120);
  ctx.lineTo(430, 140);
  ctx.stroke();
  ctx.beginPath();
  ctx.arc(360, 260, 28, 0, Math.PI * 2);
  ctx.stroke();
}

function drawTurtle(ctx: CanvasRenderingContext2D) {
  baseStyle(ctx);
  ctx.beginPath();
  ctx.ellipse(380, 230, 90, 55, 0, 0, Math.PI * 2);
  ctx.stroke();
  ctx.beginPath();
  ctx.arc(255, 235, 32, 0, Math.PI * 2);
  ctx.stroke();
  ctx.strokeRect(300, 268, 28, 16);
  ctx.strokeRect(360, 278, 28, 16);
  ctx.strokeRect(425, 268, 28, 16);
  ctx.strokeRect(450, 240, 28, 16);
}

function drawBird(ctx: CanvasRenderingContext2D) {
  baseStyle(ctx);
  ctx.beginPath();
  ctx.moveTo(200, 260);
  ctx.quadraticCurveTo(280, 200, 380, 220);
  ctx.quadraticCurveTo(480, 240, 520, 180);
  ctx.stroke();
  ctx.beginPath();
  ctx.moveTo(520, 180);
  ctx.lineTo(545, 175);
  ctx.lineTo(530, 195);
  ctx.stroke();
  ctx.strokeRect(240, 255, 140, 12);
  ctx.beginPath();
  ctx.arc(340, 215, 10, 0, Math.PI * 2);
  ctx.stroke();
}

function drawCrown(ctx: CanvasRenderingContext2D) {
  baseStyle(ctx);
  ctx.beginPath();
  ctx.moveTo(250, 260);
  ctx.lineTo(270, 140);
  ctx.lineTo(310, 200);
  ctx.lineTo(360, 110);
  ctx.lineTo(410, 200);
  ctx.lineTo(450, 140);
  ctx.lineTo(470, 260);
  ctx.closePath();
  ctx.stroke();
}

function drawBalloons(ctx: CanvasRenderingContext2D) {
  baseStyle(ctx);
  ctx.beginPath();
  ctx.ellipse(260, 175, 48, 62, -0.15, 0, Math.PI * 2);
  ctx.stroke();
  ctx.beginPath();
  ctx.ellipse(360, 155, 52, 66, 0.1, 0, Math.PI * 2);
  ctx.stroke();
  ctx.beginPath();
  ctx.ellipse(455, 185, 46, 60, 0.2, 0, Math.PI * 2);
  ctx.stroke();
  ctx.beginPath();
  ctx.moveTo(260, 237);
  ctx.lineTo(310, 320);
  ctx.stroke();
  ctx.beginPath();
  ctx.moveTo(360, 221);
  ctx.lineTo(345, 320);
  ctx.stroke();
  ctx.beginPath();
  ctx.moveTo(455, 245);
  ctx.lineTo(390, 330);
  ctx.stroke();
}

function drawMushroom(ctx: CanvasRenderingContext2D) {
  baseStyle(ctx);
  ctx.beginPath();
  ctx.arc(360, 195, 95, Math.PI, 0);
  ctx.stroke();
  ctx.strokeRect(320, 195, 80, 120);
  for (let i = 0; i < 5; i++) {
    ctx.beginPath();
    ctx.arc(300 + i * 28, 175, 8, 0, Math.PI * 2);
    ctx.stroke();
  }
}

function drawLighthouse(ctx: CanvasRenderingContext2D) {
  baseStyle(ctx);
  ctx.strokeRect(330, 140, 60, 220);
  ctx.beginPath();
  ctx.moveTo(310, 140);
  ctx.lineTo(410, 140);
  ctx.lineTo(395, 105);
  ctx.lineTo(325, 105);
  ctx.closePath();
  ctx.stroke();
  ctx.beginPath();
  ctx.arc(360, 195, 18, 0, Math.PI * 2);
  ctx.stroke();
  ctx.beginPath();
  ctx.moveTo(0, 360);
  ctx.lineTo(720, 360);
  ctx.stroke();
}

function drawIsland(ctx: CanvasRenderingContext2D) {
  baseStyle(ctx);
  ctx.beginPath();
  ctx.moveTo(200, 340);
  ctx.quadraticCurveTo(360, 280, 520, 340);
  ctx.lineTo(520, 400);
  ctx.lineTo(200, 400);
  ctx.closePath();
  ctx.stroke();
  ctx.beginPath();
  ctx.moveTo(420, 290);
  ctx.lineTo(405, 155);
  ctx.lineTo(455, 155);
  ctx.lineTo(440, 290);
  ctx.stroke();
  ctx.beginPath();
  ctx.arc(430, 130, 55, 0, Math.PI * 2);
  ctx.stroke();
  ctx.beginPath();
  ctx.arc(500, 80, 28, 0, Math.PI * 2);
  ctx.stroke();
}

function drawRobot(ctx: CanvasRenderingContext2D) {
  baseStyle(ctx);
  ctx.strokeRect(310, 125, 100, 70);
  ctx.strokeRect(295, 195, 130, 145);
  ctx.strokeRect(265, 210, 35, 90);
  ctx.strokeRect(420, 210, 35, 90);
  ctx.strokeRect(315, 340, 40, 60);
  ctx.strokeRect(385, 340, 40, 60);
  ctx.beginPath();
  ctx.arc(335, 160, 12, 0, Math.PI * 2);
  ctx.stroke();
  ctx.beginPath();
  ctx.arc(385, 160, 12, 0, Math.PI * 2);
  ctx.stroke();
}

function drawOwl(ctx: CanvasRenderingContext2D) {
  baseStyle(ctx);
  ctx.beginPath();
  ctx.moveTo(260, 290);
  ctx.quadraticCurveTo(360, 255, 460, 290);
  ctx.quadraticCurveTo(420, 110, 360, 125);
  ctx.quadraticCurveTo(300, 110, 260, 290);
  ctx.stroke();
  ctx.beginPath();
  ctx.arc(325, 210, 32, 0, Math.PI * 2);
  ctx.stroke();
  ctx.beginPath();
  ctx.arc(395, 210, 32, 0, Math.PI * 2);
  ctx.stroke();
  ctx.beginPath();
  ctx.moveTo(330, 255);
  ctx.lineTo(390, 255);
  ctx.stroke();
}

function drawDino(ctx: CanvasRenderingContext2D) {
  baseStyle(ctx);
  ctx.beginPath();
  ctx.moveTo(180, 300);
  ctx.lineTo(220, 230);
  ctx.lineTo(290, 200);
  ctx.lineTo(380, 185);
  ctx.lineTo(470, 210);
  ctx.lineTo(520, 250);
  ctx.lineTo(540, 310);
  ctx.lineTo(160, 310);
  ctx.closePath();
  ctx.stroke();
  ctx.beginPath();
  ctx.moveTo(290, 200);
  ctx.lineTo(275, 140);
  ctx.lineTo(315, 165);
  ctx.stroke();
}

export const COLORING_PICTURES: ColoringPicture[] = [
  { id: "house", title: "House & tree", draw: drawHouse },
  { id: "hills", title: "Sun & hills", draw: drawHillsSun },
  { id: "fish", title: "Fish", draw: drawFish },
  { id: "butterfly", title: "Butterfly", draw: drawButterfly },
  { id: "flower", title: "Flower", draw: drawFlower },
  { id: "car", title: "Car", draw: drawCar },
  { id: "boat", title: "Sailboat", draw: drawBoat },
  { id: "tree", title: "Big tree", draw: drawTree },
  { id: "cat", title: "Cat face", draw: drawCat },
  { id: "heart", title: "Heart", draw: drawHeart },
  { id: "starmoon", title: "Star & moon", draw: drawStarMoon },
  { id: "snowman", title: "Snowman", draw: drawSnowman },
  { id: "apple", title: "Apple", draw: drawApple },
  { id: "icecream", title: "Ice cream", draw: drawIceCream },
  { id: "umbrella", title: "Umbrella", draw: drawUmbrella },
  { id: "rocket", title: "Rocket", draw: drawRocket },
  { id: "castle", title: "Castle", draw: drawCastle },
  { id: "turtle", title: "Turtle", draw: drawTurtle },
  { id: "bird", title: "Bird", draw: drawBird },
  { id: "crown", title: "Crown", draw: drawCrown },
  { id: "balloons", title: "Balloons", draw: drawBalloons },
  { id: "mushroom", title: "Mushroom", draw: drawMushroom },
  { id: "lighthouse", title: "Lighthouse", draw: drawLighthouse },
  { id: "island", title: "Palm island", draw: drawIsland },
  { id: "robot", title: "Robot", draw: drawRobot },
  { id: "owl", title: "Owl", draw: drawOwl },
  { id: "dino", title: "Dinosaur", draw: drawDino },
];

