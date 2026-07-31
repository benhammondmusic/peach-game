const birds = [
  { x: 100,  y: GROUND - 310, flapAngle: 0,   flapSpeed: 0 },
  { x: 300,  y: GROUND - 270, flapAngle: 1,   flapSpeed: 0 },
  { x: 550,  y: GROUND - 330, flapAngle: 2,   flapSpeed: 0 },
  { x: 760,  y: GROUND - 290, flapAngle: 0.5, flapSpeed: 0 },
  { x: 960,  y: GROUND - 310, flapAngle: 1.5, flapSpeed: 0 },
  { x: 1120, y: GROUND - 280, flapAngle: 0,   flapSpeed: 0 },
];

function updateBirds() {
  birds.forEach(b => {
    b.flapAngle += b.flapSpeed;
    // occasionally start flapping
    if (b.flapSpeed === 0 && Math.random() < 0.002) {
      b.flapSpeed = 0.25;
    }
    // stop after one full flap cycle
    if (b.flapSpeed > 0 && b.flapAngle % (Math.PI * 2) < b.flapSpeed) {
      b.flapSpeed = 0;
      b.flapAngle = 0;
    }
  });
}

function drawBird(x, y, flapAngle) {
  const wingY = Math.sin(flapAngle) * 4;
  ctx.strokeStyle = '#222';
  ctx.lineWidth = 1.5;
  ctx.lineCap = 'round';

  // body
  ctx.fillStyle = '#444';
  ctx.beginPath();
  ctx.ellipse(x, y, 5, 3, 0, 0, Math.PI * 2);
  ctx.fill();

  // left wing
  ctx.beginPath();
  ctx.moveTo(x - 2, y);
  ctx.quadraticCurveTo(x - 8, y - 4 - wingY, x - 14, y - wingY);
  ctx.stroke();

  // right wing
  ctx.beginPath();
  ctx.moveTo(x + 2, y);
  ctx.quadraticCurveTo(x + 8, y - 4 - wingY, x + 14, y - wingY);
  ctx.stroke();

  // beak
  ctx.fillStyle = '#f5a623';
  ctx.beginPath();
  ctx.moveTo(x + 5, y - 1);
  ctx.lineTo(x + 9, y);
  ctx.lineTo(x + 5, y + 1);
  ctx.closePath();
  ctx.fill();

  // eye
  ctx.fillStyle = '#fff';
  ctx.beginPath();
  ctx.arc(x + 3, y - 1, 1.5, 0, Math.PI * 2);
  ctx.fill();
  ctx.fillStyle = '#111';
  ctx.beginPath();
  ctx.arc(x + 3.5, y - 1, 0.8, 0, Math.PI * 2);
  ctx.fill();
}

const butterfly = {
  x: 300,
  y: 160,
  angle: 0,
  flapAngle: 0,
  dx: 0.7,
  dy: 0.3
};

const bunny = {
  x: 900,
  y: GROUND,
  hopAngle: 0,
  dir: -1
};

function updateCreatures() {
  updateBirds();
  // butterfly drifts in a gentle wave
  butterfly.x += butterfly.dx;
  butterfly.y = 180 + Math.sin(butterfly.angle) * 50;
  butterfly.angle += 0.02;
  butterfly.flapAngle += 0.18;
  if (butterfly.x > canvas.width + 40) butterfly.x = -40;

  // bunny hops along the ground
  bunny.hopAngle += 0.06;
  bunny.x += bunny.dir * 0.8;
  if (bunny.x > canvas.width - 20) bunny.dir = -1;
  if (bunny.x < 20) bunny.dir = 1;
}

function drawButterfly(x, y) {
  const flap = Math.sin(butterfly.flapAngle);
  const wingOpen = Math.abs(flap);

  ctx.save();
  ctx.translate(x, y);

  // upper wings
  ctx.fillStyle = '#f5a623';
  ctx.beginPath();
  ctx.ellipse(-14 * wingOpen, -6, 14 * wingOpen, 10, -0.4, 0, Math.PI * 2);
  ctx.fill();
  ctx.beginPath();
  ctx.ellipse(14 * wingOpen, -6, 14 * wingOpen, 10, 0.4, 0, Math.PI * 2);
  ctx.fill();

  // lower wings
  ctx.fillStyle = '#f5d623';
  ctx.beginPath();
  ctx.ellipse(-10 * wingOpen, 6, 10 * wingOpen, 7, 0.3, 0, Math.PI * 2);
  ctx.fill();
  ctx.beginPath();
  ctx.ellipse(10 * wingOpen, 6, 10 * wingOpen, 7, -0.3, 0, Math.PI * 2);
  ctx.fill();

  // body
  ctx.fillStyle = '#333';
  ctx.beginPath();
  ctx.ellipse(0, 0, 3, 10, 0, 0, Math.PI * 2);
  ctx.fill();

  ctx.restore();
}

function drawBunny(x, y) {
  const hop = Math.max(0, Math.sin(bunny.hopAngle)) * 12;
  const facingLeft = bunny.dir === -1;

  ctx.save();
  ctx.translate(x, y - hop);
  if (facingLeft) ctx.scale(-1, 1);

  // body
  ctx.fillStyle = '#f0f0f0';
  ctx.beginPath();
  ctx.ellipse(0, -10, 14, 12, 0, 0, Math.PI * 2);
  ctx.fill();

  // head
  ctx.beginPath();
  ctx.ellipse(8, -22, 10, 9, 0.2, 0, Math.PI * 2);
  ctx.fill();

  // ears
  ctx.beginPath();
  ctx.ellipse(5, -34, 3, 10, -0.2, 0, Math.PI * 2);
  ctx.fill();
  ctx.beginPath();
  ctx.ellipse(11, -35, 3, 10, 0.2, 0, Math.PI * 2);
  ctx.fill();

  // inner ears
  ctx.fillStyle = '#ffb6c1';
  ctx.beginPath();
  ctx.ellipse(5, -34, 1.5, 7, -0.2, 0, Math.PI * 2);
  ctx.fill();
  ctx.beginPath();
  ctx.ellipse(11, -35, 1.5, 7, 0.2, 0, Math.PI * 2);
  ctx.fill();

  // eye
  ctx.fillStyle = '#333';
  ctx.beginPath();
  ctx.arc(13, -23, 2, 0, Math.PI * 2);
  ctx.fill();

  // tail (wiggles side to side)
  const wiggle = Math.sin(bunny.hopAngle * 4) * 5;
  ctx.fillStyle = '#fff';
  ctx.beginPath();
  ctx.arc(-13 + wiggle, -10, 5, 0, Math.PI * 2);
  ctx.fill();

  ctx.restore();
}

function drawCreatures() {
  birds.forEach(b => drawBird(b.x, b.y, b.flapAngle));
  drawButterfly(butterfly.x, butterfly.y);
  drawBunny(bunny.x, bunny.y);
}
