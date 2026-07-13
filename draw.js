const peachSprite = new Image();
peachSprite.src = 'sprite.png';

const marioSprite = new Image();
marioSprite.src = 'mario.png';

function drawSpeechBubble(p) {
  const text = p.dialogue;
  const padding = 8;
  ctx.font = 'bold 13px sans-serif';
  const tw = ctx.measureText(text).width;
  const bx = p.x - tw / 2 - padding;
  const by = p.y - p.size - 44;
  const bw = tw + padding * 2;
  const bh = 28;

  ctx.fillStyle = '#fff';
  ctx.beginPath();
  ctx.roundRect(bx, by, bw, bh, 6);
  ctx.fill();

  ctx.beginPath();
  ctx.moveTo(p.x - 6, by + bh);
  ctx.lineTo(p.x + 6, by + bh);
  ctx.lineTo(p.x, by + bh + 8);
  ctx.closePath();
  ctx.fill();

  ctx.fillStyle = '#333';
  ctx.fillText(text, p.x - tw / 2, by + 18);
}

function drawKick(p) {
  const dir = p.facingLeft ? -1 : 1;
  const angle = Math.PI / 3;

  ctx.save();
  ctx.translate(p.x, p.y + 10);

  // thigh
  ctx.save();
  ctx.rotate(dir * angle);
  ctx.fillStyle = p.legColor;
  ctx.beginPath();
  ctx.roundRect(dir > 0 ? 0 : -24, -6, 24, 12, 5);
  ctx.fill();
  ctx.restore();

  // lower leg
  const kneeX = dir * Math.cos(angle) * 24;
  const kneeY = Math.sin(angle) * 24;
  ctx.save();
  ctx.translate(kneeX, kneeY);
  ctx.rotate(dir * (angle - 0.3));
  ctx.fillStyle = p.legColor;
  ctx.beginPath();
  ctx.roundRect(dir > 0 ? 0 : -22, -5, 22, 10, 4);
  ctx.fill();

  // boot
  ctx.fillStyle = p.bootColor;
  ctx.beginPath();
  ctx.roundRect(dir > 0 ? 18 : -34, -4, 18, 12, 4);
  ctx.fill();
  // boot toe bump
  ctx.beginPath();
  ctx.ellipse(dir > 0 ? 38 : -26, 4, 8, 6, 0, 0, Math.PI * 2);
  ctx.fill();

  ctx.restore();
  ctx.restore();
}

function drawActiveIndicator(p) {
  ctx.fillStyle = '#ffe033';
  ctx.beginPath();
  ctx.moveTo(p.x - 6, p.y - p.size - 8);
  ctx.lineTo(p.x + 6, p.y - p.size - 8);
  ctx.lineTo(p.x, p.y - p.size - 2);
  ctx.closePath();
  ctx.fill();
}

function drawCharacter(p, spriteImg) {
  if (p.talking) drawSpeechBubble(p);
  if (p.kicking) drawKick(p);
  if (p === activePlayer) drawActiveIndicator(p);

  ctx.save();
  ctx.translate(p.x, p.y);
  if (p.jumping) ctx.rotate(p.rotation);
  if (p.facingLeft) ctx.scale(-1, 1);
  ctx.drawImage(spriteImg, -p.drawW / 2, -p.drawH / 2, p.drawW, p.drawH);
  ctx.restore();
}

const clouds = [
  { x: 80,  y: 60,  s: 1.0, speed: 0.3 },
  { x: 230, y: 40,  s: 1.3, speed: 0.2 },
  { x: 420, y: 70,  s: 0.8, speed: 0.4 },
  { x: 540, y: 45,  s: 1.1, speed: 0.25 },
];

function updateClouds() {
  clouds.forEach(c => {
    c.x += c.speed;
    if (c.x - 60 * c.s > canvas.width) c.x = -60 * c.s;
  });
}

function drawCloud(x, y, s) {
  ctx.fillStyle = '#fff';
  ctx.beginPath();
  ctx.ellipse(x,        y,      28 * s, 18 * s, 0, 0, Math.PI * 2);
  ctx.ellipse(x + 22*s, y - 8*s, 20 * s, 14 * s, 0, 0, Math.PI * 2);
  ctx.ellipse(x - 20*s, y - 6*s, 18 * s, 13 * s, 0, 0, Math.PI * 2);
  ctx.fill();
}

const trees = [
  { x: 60,  h: 90, s: 1.0 },
  { x: 160, h: 70, s: 0.8 },
  { x: 480, h: 100, s: 1.1 },
  { x: 560, h: 75, s: 0.85 },
];

function drawTree(x, h, s) {
  // trunk
  ctx.fillStyle = '#6b3a1f';
  ctx.fillRect(x - 7 * s, GROUND - h, 14 * s, h);

  // layers of foliage
  ctx.fillStyle = '#2d6a2d';
  ctx.beginPath();
  ctx.moveTo(x, GROUND - h - 55 * s);
  ctx.lineTo(x - 38 * s, GROUND - h + 10 * s);
  ctx.lineTo(x + 38 * s, GROUND - h + 10 * s);
  ctx.closePath();
  ctx.fill();

  ctx.fillStyle = '#3a8a3a';
  ctx.beginPath();
  ctx.moveTo(x, GROUND - h - 75 * s);
  ctx.lineTo(x - 30 * s, GROUND - h - 20 * s);
  ctx.lineTo(x + 30 * s, GROUND - h - 20 * s);
  ctx.closePath();
  ctx.fill();

  ctx.fillStyle = '#4caf4c';
  ctx.beginPath();
  ctx.moveTo(x, GROUND - h - 90 * s);
  ctx.lineTo(x - 20 * s, GROUND - h - 42 * s);
  ctx.lineTo(x + 20 * s, GROUND - h - 42 * s);
  ctx.closePath();
  ctx.fill();
}

function drawQuestionBlock(x, y) {
  const size = 36;

  // main yellow face
  ctx.fillStyle = '#e8a800';
  ctx.fillRect(x - size / 2, y - size / 2, size, size);

  // lighter top/left highlight
  ctx.fillStyle = '#ffd84d';
  ctx.fillRect(x - size / 2, y - size / 2, size - 4, size - 4);

  // darker inset face
  ctx.fillStyle = '#e8a800';
  ctx.fillRect(x - size / 2 + 4, y - size / 2 + 4, size - 8, size - 8);

  // dark border
  ctx.strokeStyle = '#5a3e00';
  ctx.lineWidth = 2;
  ctx.strokeRect(x - size / 2, y - size / 2, size, size);

  // question mark
  ctx.fillStyle = '#fff';
  ctx.font = 'bold 20px monospace';
  ctx.textAlign = 'center';
  ctx.textBaseline = 'middle';
  ctx.fillText('?', x, y + 1);
  ctx.textAlign = 'left';
  ctx.textBaseline = 'alphabetic';
}

function drawGround() {
  // sky
  ctx.fillStyle = '#5b8dd9';
  ctx.fillRect(0, 0, canvas.width, GROUND);

  clouds.forEach(c => drawCloud(c.x, c.y, c.s));

  // ground
  ctx.fillStyle = '#5d8a3c';
  ctx.fillRect(0, GROUND, canvas.width, 12);
  ctx.fillStyle = '#8b5e3c';
  ctx.fillRect(0, GROUND + 12, canvas.width, canvas.height - GROUND - 12);
}

function draw() {
  drawGround();

  drawQuestionBlock(300, 180);
  trees.forEach(t => drawTree(t.x, t.h, t.s));
  drawCreatures();
  drawCharacter(peach, peachSprite);
  drawCharacter(mario, marioSprite);

  if (peach.flying) {
    ctx.fillStyle = 'rgba(255,255,100,0.85)';
    ctx.font = 'bold 18px monospace';
    ctx.textAlign = 'center';
    ctx.fillText('✈ FLYING MODE', canvas.width / 2, 20);
    ctx.textAlign = 'left';
  }
}
