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

  ctx.save();
  ctx.rotate(dir * angle);
  ctx.fillStyle = p.legColor;
  ctx.beginPath();
  ctx.roundRect(dir > 0 ? 0 : -24, -6, 24, 12, 5);
  ctx.fill();
  ctx.restore();

  const kneeX = dir * Math.cos(angle) * 24;
  const kneeY = Math.sin(angle) * 24;
  ctx.save();
  ctx.translate(kneeX, kneeY);
  ctx.rotate(dir * (angle - 0.3));
  ctx.fillStyle = p.legColor;
  ctx.beginPath();
  ctx.roundRect(dir > 0 ? 0 : -22, -5, 22, 10, 4);
  ctx.fill();

  ctx.fillStyle = p.bootColor;
  ctx.beginPath();
  ctx.roundRect(dir > 0 ? 18 : -34, -4, 18, 12, 4);
  ctx.fill();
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

  // star power glow
  if (p.powerActive && p.currentPower === 'star') {
    const hue = (Date.now() / 6) % 360;
    ctx.save();
    ctx.translate(p.x, p.y);
    ctx.shadowColor = `hsl(${hue},100%,60%)`;
    ctx.shadowBlur = 28;
    ctx.fillStyle = `hsla(${hue},100%,60%,0.25)`;
    ctx.beginPath();
    ctx.ellipse(0, 0, p.drawW / 2 + 12, p.drawH / 2 + 12, 0, 0, Math.PI * 2);
    ctx.fill();
    ctx.restore();
  }

  // speed lines
  if (p.powerActive && p.currentPower === 'speed' && (keys['ArrowLeft'] || keys['ArrowRight'])) {
    const dir = p.facingLeft ? 1 : -1;
    ctx.save();
    ctx.strokeStyle = 'rgba(0,200,255,0.55)';
    ctx.lineWidth = 2;
    ctx.lineCap = 'round';
    for (let i = 0; i < 5; i++) {
      const ly = p.y - p.drawH / 2 + 10 + i * (p.drawH / 5);
      ctx.beginPath();
      ctx.moveTo(p.x + dir * (p.drawW / 2 + 4), ly);
      ctx.lineTo(p.x + dir * (p.drawW / 2 + 20 + i * 10), ly);
      ctx.stroke();
    }
    ctx.restore();
  }

  ctx.save();
  if (p.powerActive && p.currentPower === 'ghost') ctx.globalAlpha = 0.38;
  if (p.damageTimer > 0 && p.damageTimer % 6 < 3) ctx.globalAlpha = 0.4;
  ctx.translate(p.x, p.y);
  if (p.jumping) ctx.rotate(p.rotation);
  if (p.facingLeft) ctx.scale(-1, 1);
  ctx.drawImage(spriteImg, -p.drawW / 2, -p.drawH / 2, p.drawW, p.drawH);
  ctx.restore();
}

const clouds = [
  { x: 80,   y: 80,  s: 1.0, speed: 0.3  },
  { x: 280,  y: 55,  s: 1.3, speed: 0.2  },
  { x: 500,  y: 90,  s: 0.8, speed: 0.4  },
  { x: 700,  y: 60,  s: 1.1, speed: 0.25 },
  { x: 900,  y: 85,  s: 0.9, speed: 0.35 },
  { x: 1100, y: 50,  s: 1.2, speed: 0.22 },
  { x: 1350, y: 70,  s: 1.0, speed: 0.3  },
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

const SCENES = [
  {
    skyColor: '#5b8dd9', groundColor: '#5d8a3c', dirtColor: '#8b5e3c',
    trees: [
      { x: 60,   h: 90,  s: 1.0  }, { x: 200,  h: 70,  s: 0.8  },
      { x: 380,  h: 110, s: 1.2  }, { x: 680,  h: 85,  s: 0.95 },
      { x: 870,  h: 100, s: 1.1  }, { x: 1050, h: 75,  s: 0.85 },
      { x: 1160, h: 95,  s: 1.0  },
    ],
    blocks: [
      { x: 310,  y: 460 }, { x: 600,  y: 455 }, { x: 870,  y: 470 }, { x: 540,  y: 400 },
    ],
  },
  {
    skyColor: '#e07030', groundColor: '#5d7a30', dirtColor: '#704020',
    trees: [
      { x: 100,  h: 120, s: 1.3 }, { x: 350,  h: 60,  s: 0.7 },
      { x: 550,  h: 100, s: 1.1 }, { x: 800,  h: 130, s: 1.4 },
      { x: 1050, h: 80,  s: 0.9 },
    ],
    blocks: [
      { x: 360,  y: 470 }, { x: 360,  y: 424 }, { x: 660,  y: 450 }, { x: 1060, y: 480 },
    ],
  },
  {
    skyColor: '#0d0d2f', groundColor: '#2a4020', dirtColor: '#2a1a0f', stars: true,
    trees: [
      { x: 80,   h: 100, s: 1.1  }, { x: 250,  h: 80,  s: 0.9  },
      { x: 450,  h: 120, s: 1.3  }, { x: 650,  h: 90,  s: 1.0  },
      { x: 850,  h: 110, s: 1.2  }, { x: 1100, h: 75,  s: 0.85 },
    ],
    blocks: [
      { x: 270,  y: 475 }, { x: 550,  y: 445 }, { x: 550,  y: 399 }, { x: 1110, y: 465 },
    ],
  },
  {
    skyColor: '#3aaa60', groundColor: '#3a9a28', dirtColor: '#4a3015',
    trees: [
      { x: 50,   h: 140, s: 1.5 }, { x: 230,  h: 110, s: 1.2 },
      { x: 420,  h: 150, s: 1.6 }, { x: 620,  h: 100, s: 1.1 },
      { x: 800,  h: 160, s: 1.7 }, { x: 1000, h: 120, s: 1.3 },
      { x: 1150, h: 140, s: 1.5 },
    ],
    blocks: [
      { x: 330,  y: 460 }, { x: 470,  y: 444 }, { x: 470,  y: 398 }, { x: 860,  y: 450 },
    ],
  },
  {
    skyColor: '#cc3300', groundColor: '#b87020', dirtColor: '#8b3000',
    trees: [
      { x: 180,  h: 50,  s: 0.6  }, { x: 440,  h: 45,  s: 0.55 },
      { x: 720,  h: 55,  s: 0.65 }, { x: 980,  h: 48,  s: 0.58 },
    ],
    blocks: [
      { x: 240,  y: 480 }, { x: 480,  y: 480 }, { x: 720,  y: 480 }, { x: 960,  y: 480 },
    ],
  },
  {
    name: 'DARK CASTLE', castle: true, stars: true,
    skyColor: '#140a1f', groundColor: '#2b2b35', dirtColor: '#16121c',
    trees: [],
    blocks: [
      { x: 220,  y: 470 }, { x: 1000, y: 470 },
    ],
  },
  {
    name: 'LEVEL 1: INSIDE THE CASTLE', interior: true, next: 7,
    skyColor: '#1c161e', groundColor: '#3a3440', dirtColor: '#141016',
    fireRain: 0.005, fireSpeed: 2,
    boss: {
      name: 'SHADOW BEAST', health: 6, speed: 1.0, jumpChance: 0.003,
      attackEvery: 150, orbs: 1, orbSpeed: 3,
      body: '#3b1a52', belly: '#56287a', orb: 'shadow',
    },
    trees: [],
    blocks: [
      { x: 645, y: 300 },
    ],
    platforms: [
      { x: 240, y: 570, w: 140 },
      { x: 420, y: 520, w: 130, moveX: 40, speed: 0.015 },
      { x: 590, y: 460, w: 130 },
      { x: 760, y: 530, w: 130, moveY: 40, speed: 0.018 },
      { x: 910, y: 480, w: 140 },
    ],
  },
  {
    name: 'LEVEL 2: INSIDE THE BLACK HOLE', interior: true, space: true,
    skyColor: '#04030c', groundColor: '#2a2050', dirtColor: '#04030c',
    fireRain: 0.01, fireSpeed: 2.5, fireStyle: 'shadow',
    boss: {
      name: 'BLACK HOLE BEAST', health: 10, speed: 1.4, jumpChance: 0.006,
      attackEvery: 130, orbs: 2, orbSpeed: 3.5,
      body: '#0c0c2a', belly: '#2e1a70', orb: 'shadow',
    },
    trees: [],
    blocks: [
      { x: 600, y: 300 },
    ],
    platforms: [
      { x: 240, y: 560, w: 90, moveY: 40, speed: 0.025 },
      { x: 400, y: 490, w: 80, moveX: 50, speed: 0.03 },
      { x: 560, y: 420, w: 80 },
      { x: 700, y: 500, w: 80, moveY: 60, speed: 0.035 },
      { x: 850, y: 430, w: 80, moveX: 45, speed: 0.03 },
      { x: 1000, y: 520, w: 60 },
    ],
  },
  {
    name: 'LEVEL 5: THE PET FOREST', forest: true,
    skyColor: '#1f5a3a', groundColor: '#3fa040', dirtColor: '#3a2512',
    fireRain: 0.012, fireSpeed: 2.5, fireStyle: 'mushroom',
    boss: {
      name: 'MUSHROOM MONSTER', health: 10, speed: 1.3, jumpChance: 0.005,
      attackEvery: 130, orbs: 2, orbSpeed: 3.5,
      body: '#7a2a1a', belly: '#e8d8b0', orb: 'mushroom',
    },
    trees: [
      { x: 40,   h: 180, s: 1.8 }, { x: 190,  h: 140, s: 1.4 },
      { x: 330,  h: 200, s: 2.0 }, { x: 520,  h: 150, s: 1.5 },
      { x: 700,  h: 190, s: 1.9 }, { x: 880,  h: 160, s: 1.6 },
      { x: 1030, h: 210, s: 2.1 }, { x: 1170, h: 150, s: 1.5 },
    ],
    blocks: [
      { x: 260, y: 470 }, { x: 600, y: 450 }, { x: 940, y: 470 },
    ],
  },
];

const CASTLE_DOOR_X = 600;
const INTERIOR_INDEX = SCENES.findIndex(s => s.interior);
const FOREST_INDEX = SCENES.findIndex(s => s.forest);
const LAVA_L = 220;
const LAVA_R = 1060;
const GOAL_X = 1130;

let currentSceneIndex = 0;
let sceneTransition = { timer: 0, dir: 0 };

function makeBlocks(defs) {
  return defs.map(d => ({ x: d.x, y: d.y, used: false, bounceOffset: 0, bounceV: 0 }));
}

function loadScene(idx) {
  currentSceneIndex = idx;
  const s = SCENES[idx];
  trees = s.trees;
  questionBlocks = makeBlocks(s.interior && monster.active ? BOSS_BLOCKS : s.blocks);
  platforms = (s.platforms || []).map(d => ({ ...d, baseX: d.x, baseY: d.y, dx: 0, t: 0 }));
}

function updatePlatforms() {
  platforms.forEach(pl => {
    pl.t += pl.speed || 0;
    const prevX = pl.x;
    if (pl.moveX) pl.x = pl.baseX + Math.sin(pl.t) * pl.moveX;
    if (pl.moveY) pl.y = pl.baseY + Math.sin(pl.t) * pl.moveY;
    pl.dx = pl.x - prevX;
  });
}

function triggerSceneTransition(dir) {
  if (sceneTransition.timer > 0) return;
  sceneTransition.timer = 30;
  sceneTransition.dir = dir;
}

function updateScene() {
  updatePlatforms();
  if (sceneTransition.timer <= 0) return;
  sceneTransition.timer--;
  if (sceneTransition.timer === 15) {
    const next = (currentSceneIndex + sceneTransition.dir + SCENES.length) % SCENES.length;
    loadScene(next);
    const entry = sceneTransition.dir > 0 ? 120 : canvas.width - 120;
    [peach, mario].forEach(ch => {
      ch.x = entry;
      ch.y = GROUND - ch.drawH / 2;
      ch.vy = 0;
      ch.jumping = false;
      ch.doubleJumped = false;
    });
  }
}

let trees = SCENES[0].trees;
let questionBlocks = makeBlocks(SCENES[0].blocks);
let platforms = [];

function updateBlocks() {
  questionBlocks.forEach(b => {
    if (b.bounceV !== 0 || b.bounceOffset !== 0) {
      b.bounceOffset += b.bounceV;
      b.bounceV += 0.7;
      if (b.bounceOffset >= 0) { b.bounceOffset = 0; b.bounceV = 0; }
    }
  });
}

function drawQuestionBlock(x, y, used) {
  const size = 36;

  if (used) {
    ctx.fillStyle = '#7a6040';
    ctx.fillRect(x - size / 2, y - size / 2, size, size);
    ctx.fillStyle = '#5a4530';
    ctx.fillRect(x - size / 2 + 4, y - size / 2 + 4, size - 8, size - 8);
    ctx.strokeStyle = '#3a2a10';
    ctx.lineWidth = 2;
    ctx.strokeRect(x - size / 2, y - size / 2, size, size);
    return;
  }

  ctx.fillStyle = '#e8a800';
  ctx.fillRect(x - size / 2, y - size / 2, size, size);

  ctx.fillStyle = '#ffd84d';
  ctx.fillRect(x - size / 2, y - size / 2, size - 4, size - 4);

  ctx.fillStyle = '#e8a800';
  ctx.fillRect(x - size / 2 + 4, y - size / 2 + 4, size - 8, size - 8);

  ctx.strokeStyle = '#5a3e00';
  ctx.lineWidth = 2;
  ctx.strokeRect(x - size / 2, y - size / 2, size, size);

  ctx.fillStyle = '#fff';
  ctx.font = 'bold 20px monospace';
  ctx.textAlign = 'center';
  ctx.textBaseline = 'middle';
  ctx.fillText('?', x, y + 1);
  ctx.textAlign = 'left';
  ctx.textBaseline = 'alphabetic';
}

function drawTree(x, h, s) {
  ctx.fillStyle = '#6b3a1f';
  ctx.fillRect(x - 7 * s, GROUND - h, 14 * s, h);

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

function drawFireballs() {
  fireballs.forEach(f => {
    ctx.save();
    const grad = ctx.createRadialGradient(f.x, f.y, 0, f.x, f.y, 12);
    grad.addColorStop(0,   '#fff');
    grad.addColorStop(0.3, '#ffcc00');
    grad.addColorStop(0.7, '#ff4400');
    grad.addColorStop(1,   'rgba(255,0,0,0)');
    ctx.fillStyle = grad;
    ctx.beginPath();
    ctx.arc(f.x, f.y, 12, 0, Math.PI * 2);
    ctx.fill();
    ctx.restore();
  });
}

const RESET_BTN = { x: 1090, y: 758, w: 130, h: 36 };

function drawResetButton() {
  const { x, y, w, h } = RESET_BTN;
  ctx.save();

  ctx.fillStyle = 'rgba(0,0,0,0.35)';
  ctx.beginPath();
  ctx.roundRect(x - w / 2 + 2, y - h / 2 + 2, w, h, 8);
  ctx.fill();

  ctx.fillStyle = '#bb1a00';
  ctx.beginPath();
  ctx.roundRect(x - w / 2, y - h / 2, w, h, 8);
  ctx.fill();

  ctx.fillStyle = '#e03318';
  ctx.beginPath();
  ctx.roundRect(x - w / 2 + 2, y - h / 2 + 2, w - 4, h / 2 - 2, [6, 6, 0, 0]);
  ctx.fill();

  ctx.strokeStyle = '#7a0f00';
  ctx.lineWidth = 2;
  ctx.beginPath();
  ctx.roundRect(x - w / 2, y - h / 2, w, h, 8);
  ctx.stroke();

  ctx.fillStyle = '#fff';
  ctx.font = 'bold 15px monospace';
  ctx.textAlign = 'center';
  ctx.textBaseline = 'middle';
  ctx.shadowColor = '#000';
  ctx.shadowBlur = 4;
  ctx.fillText('RESET', x, y + 1);
  ctx.restore();
}

function drawPowerBanner() {
  if (!powerBanner) return;
  const alpha = Math.min(1, powerBanner.timer / 40);
  ctx.save();
  ctx.globalAlpha = alpha;

  ctx.fillStyle = 'rgba(0,0,0,0.55)';
  ctx.fillRect(0, canvas.height / 2 - 80, canvas.width, 76);

  ctx.textAlign = 'center';
  ctx.textBaseline = 'middle';

  ctx.font = 'bold 42px monospace';
  ctx.fillStyle = powerBanner.color;
  ctx.shadowColor = '#000';
  ctx.shadowBlur = 12;
  ctx.fillText(powerBanner.text, canvas.width / 2, canvas.height / 2 - 42);

  ctx.restore();
}

function drawHeart(x, y, full) {
  ctx.fillStyle = full ? '#ff2244' : 'rgba(0,0,0,0.4)';
  ctx.beginPath();
  ctx.moveTo(x, y + 6);
  ctx.bezierCurveTo(x - 14, y - 4, x - 7, y - 14, x, y - 6);
  ctx.bezierCurveTo(x + 7, y - 14, x + 14, y - 4, x, y + 6);
  ctx.fill();
  ctx.strokeStyle = '#fff';
  ctx.lineWidth = 1.5;
  ctx.stroke();
}

function drawHUD() {
  // too many hearts to draw one by one, so show a big heart and a count
  const hx = canvas.width / 2 - 50;
  ctx.save();
  ctx.translate(hx, 44);
  ctx.scale(1.8, 1.8);
  drawHeart(0, 0, hearts > 0);
  ctx.restore();
  ctx.font = 'bold 28px monospace';
  ctx.textAlign = 'left';
  ctx.textBaseline = 'middle';
  ctx.fillStyle = '#000';
  ctx.fillText(`${hearts} / ${MAX_HEARTS}`, hx + 32, 46);
  ctx.fillStyle = '#ff6680';
  ctx.fillText(`${hearts} / ${MAX_HEARTS}`, hx + 30, 44);
  ctx.textBaseline = 'alphabetic';

  [peach, mario].forEach((p, i) => {
    if (!p.powerActive) return;
    const label = p === peach ? 'PEACH' : 'MARIO';
    const secs  = Math.ceil(p.powerTimer / 60);
    const text  = `${label}: [${POWER_NAMES[p.currentPower]}] ${secs}s`;
    const color = POWER_COLORS[p.currentPower];
    const yBase = 28 + i * 30;

    ctx.font = 'bold 14px monospace';
    ctx.textAlign = 'left';
    ctx.fillStyle = 'rgba(0,0,0,0.5)';
    ctx.fillText(text, 11, yBase + 1);
    ctx.fillStyle = color;
    ctx.fillText(text, 10, yBase);
  });
}

function drawGround() {
  const scene = SCENES[currentSceneIndex];
  ctx.fillStyle = scene.skyColor;
  ctx.fillRect(0, 0, canvas.width, GROUND);

  if (scene.stars) {
    ctx.fillStyle = 'rgba(255,255,255,0.85)';
    [[80,40],[150,120],[250,60],[380,30],[420,100],[500,70],[620,45],
     [700,110],[780,35],[900,85],[1000,55],[1100,95],[1150,30],
     [200,150],[600,130],[320,80],[850,60],[1050,140]].forEach(([sx,sy]) => {
      ctx.beginPath(); ctx.arc(sx, sy, 1.5, 0, Math.PI * 2); ctx.fill();
    });
  }

  if (scene.castle) drawCastle();
  else if (scene.forest) drawForest();
  else if (scene.space) drawSpace();
  else if (scene.interior) drawCastleWalls();
  else clouds.forEach(c => drawCloud(c.x, c.y, c.s));

  ctx.fillStyle = scene.groundColor;
  ctx.fillRect(0, GROUND, canvas.width, 12);
  ctx.fillStyle = scene.dirtColor;
  ctx.fillRect(0, GROUND + 12, canvas.width, canvas.height - GROUND - 12);

  if (scene.interior) drawLava();
}

function drawForest() {
  const t = Date.now() / 1000;
  // sunbeams through the leaves
  ctx.fillStyle = 'rgba(255,250,180,0.08)';
  [150, 480, 820, 1080].forEach((x, i) => {
    ctx.beginPath();
    ctx.moveTo(x - 30, 0);
    ctx.lineTo(x + 30, 0);
    ctx.lineTo(x + 140 + i * 10, GROUND);
    ctx.lineTo(x + 40, GROUND);
    ctx.fill();
  });
  // faraway trees
  ctx.fillStyle = '#16452c';
  for (let x = -20; x < canvas.width + 60; x += 70) {
    const h = 220 + ((x * 37) % 90);
    ctx.fillRect(x + 28, GROUND - h + 60, 14, h);
    ctx.beginPath();
    ctx.arc(x + 35, GROUND - h + 60, 50, 0, Math.PI * 2);
    ctx.fill();
  }
  // mushrooms
  [[120, 1], [450, 0.8], [760, 1.1], [1110, 0.9]].forEach(([x, s]) => {
    ctx.fillStyle = '#f5ecd0';
    ctx.fillRect(x - 4 * s, GROUND - 14 * s, 8 * s, 14 * s);
    ctx.fillStyle = '#e03030';
    ctx.beginPath();
    ctx.ellipse(x, GROUND - 14 * s, 15 * s, 10 * s, 0, Math.PI, 0);
    ctx.fill();
    ctx.fillStyle = '#fff';
    ctx.beginPath();
    ctx.arc(x - 6 * s, GROUND - 18 * s, 2.5 * s, 0, Math.PI * 2);
    ctx.arc(x + 5 * s, GROUND - 20 * s, 2 * s, 0, Math.PI * 2);
    ctx.fill();
  });
  if (victory) drawGreatJobSign();

  // fireflies
  for (let i = 0; i < 18; i++) {
    const fx = (i * 173 + Math.sin(t * 0.6 + i) * 40) % canvas.width;
    const fy = 200 + (i * 97) % 380 + Math.cos(t * 0.8 + i * 2) * 20;
    ctx.fillStyle = `rgba(255,255,140,${0.4 + 0.5 * Math.abs(Math.sin(t * 2 + i))})`;
    ctx.beginPath();
    ctx.arc(fx, fy, 3, 0, Math.PI * 2);
    ctx.fill();
  }
}

function drawGreatJobSign() {
  const x = canvas.width / 2;
  const y = 300;
  ctx.fillStyle = '#6b4320';
  ctx.fillRect(x - 10, y, 20, GROUND - y);
  ctx.fillStyle = '#a8743a';
  ctx.strokeStyle = '#5a3515';
  ctx.lineWidth = 6;
  ctx.beginPath();
  ctx.roundRect(x - 200, y - 90, 400, 110, 12);
  ctx.fill();
  ctx.stroke();
  ctx.font = 'bold 54px monospace';
  ctx.textAlign = 'center';
  ctx.textBaseline = 'middle';
  ctx.fillStyle = '#3a2008';
  ctx.fillText('GREAT JOB!', x + 3, y - 32);
  ctx.fillStyle = '#ffe14a';
  ctx.fillText('GREAT JOB!', x, y - 35);
  ctx.textAlign = 'left';
  ctx.textBaseline = 'alphabetic';
}

function drawSpace() {
  const t = Date.now() / 1000;
  // swirling galaxy in the distance
  ctx.save();
  ctx.translate(640, 300);
  for (let i = 0; i < 5; i++) {
    ctx.rotate(t * 0.15 + i * 1.25);
    ctx.strokeStyle = `rgba(${120 + i * 25},80,255,0.25)`;
    ctx.lineWidth = 18 - i * 3;
    ctx.beginPath();
    ctx.ellipse(0, 0, 260 - i * 40, 90 - i * 12, 0, 0, Math.PI * 1.4);
    ctx.stroke();
  }
  ctx.restore();
  drawGoal();
}

function drawBlackHole() {
  if (!blackHole.open) return;
  const { x, y } = BLACK_HOLE;
  const r = blackHole.r;
  const t = Date.now() / 300;
  ctx.save();
  ctx.translate(x, y);
  // glowing accretion ring
  for (let i = 0; i < 3; i++) {
    ctx.rotate(t * 0.6 + i);
    ctx.strokeStyle = ['#ff9a30', '#c050ff', '#6080ff'][i];
    ctx.lineWidth = 6;
    ctx.beginPath();
    ctx.ellipse(0, 0, r * 1.5, r * 0.6, 0, 0, Math.PI * 1.6);
    ctx.stroke();
  }
  const hole = ctx.createRadialGradient(0, 0, 0, 0, 0, r);
  hole.addColorStop(0, '#000');
  hole.addColorStop(0.8, '#000');
  hole.addColorStop(1, 'rgba(90,40,180,0)');
  ctx.fillStyle = hole;
  ctx.beginPath();
  ctx.arc(0, 0, r, 0, Math.PI * 2);
  ctx.fill();
  ctx.restore();
}

function drawCastleWalls() {
  // stone bricks
  ctx.strokeStyle = 'rgba(0,0,0,0.45)';
  ctx.lineWidth = 2;
  for (let row = 0; row * 40 < GROUND; row++) {
    const off = row % 2 ? 40 : 0;
    ctx.beginPath();
    ctx.moveTo(0, row * 40);
    ctx.lineTo(canvas.width, row * 40);
    for (let bx = off; bx < canvas.width; bx += 80) {
      ctx.moveTo(bx, row * 40);
      ctx.lineTo(bx, row * 40 + 40);
    }
    ctx.stroke();
  }

  const scene = SCENES[currentSceneIndex];
  if (scene.wallTint) {
    ctx.fillStyle = scene.wallTint;
    ctx.fillRect(0, 0, canvas.width, GROUND);
  }

  // flickering torches
  [120, 480, 840, 1160].forEach((tx, i) => {
    const flick = Math.sin(Date.now() / 90 + i * 2) * 4;
    const glow = ctx.createRadialGradient(tx, 260, 0, tx, 260, 120 + flick * 3);
    glow.addColorStop(0, 'rgba(255,160,40,0.35)');
    glow.addColorStop(1, 'rgba(255,160,40,0)');
    ctx.fillStyle = glow;
    ctx.fillRect(tx - 140, 120, 280, 280);
    ctx.fillStyle = '#5a3a20';
    ctx.fillRect(tx - 4, 265, 8, 30);
    ctx.fillStyle = '#ffaa22';
    ctx.beginPath();
    ctx.ellipse(tx, 255 - flick / 2, 7, 14 + flick, 0, 0, Math.PI * 2);
    ctx.fill();
  });

  drawGoal();
}

// golden crown on a pedestal: the goal
function drawGoal() {
  ctx.fillStyle = '#4a4050';
  ctx.fillRect(GOAL_X - 25, GROUND - 40, 50, 40);
  if (monster.active || victory) return;
  drawCrown(GOAL_X, GROUND - 44, 0.75 + Math.sin(Date.now() / 200) * 0.25);
}

function drawCrown(cx, base, shine) {
  ctx.fillStyle = `rgba(255,210,40,${shine})`;
  ctx.beginPath();
  ctx.moveTo(cx - 22, base);
  ctx.lineTo(cx - 22, base - 28);
  ctx.lineTo(cx - 11, base - 14);
  ctx.lineTo(cx, base - 34);
  ctx.lineTo(cx + 11, base - 14);
  ctx.lineTo(cx + 22, base - 28);
  ctx.lineTo(cx + 22, base);
  ctx.closePath();
  ctx.fill();
}

function drawLava() {
  if (SCENES[currentSceneIndex].space && !lavaCooled()) {
    // a swirling void instead of lava: fall in and you get blasted back
    const t = Date.now() / 400;
    ctx.fillStyle = '#000';
    ctx.fillRect(LAVA_L, GROUND, LAVA_R - LAVA_L, canvas.height - GROUND);
    ctx.strokeStyle = 'rgba(150,90,255,0.6)';
    ctx.lineWidth = 2;
    for (let x = LAVA_L + 40; x < LAVA_R; x += 90) {
      ctx.beginPath();
      ctx.ellipse(x, GROUND + 40, 30, 10, t + x, 0, Math.PI * 1.5);
      ctx.stroke();
    }
    return;
  }
  if (lavaCooled()) {
    // the lava cools to rock for the monster fight
    ctx.fillStyle = '#2e2228';
    ctx.fillRect(LAVA_L, GROUND, LAVA_R - LAVA_L, canvas.height - GROUND);
    ctx.strokeStyle = 'rgba(255,90,0,0.6)';
    ctx.lineWidth = 2;
    ctx.beginPath();
    for (let x = LAVA_L + 30; x < LAVA_R; x += 70) {
      ctx.moveTo(x, GROUND + 4);
      ctx.lineTo(x + 20, GROUND + 30);
      ctx.lineTo(x + 5, GROUND + 60);
    }
    ctx.stroke();
    return;
  }
  const t = Date.now() / 250;
  const grad = ctx.createLinearGradient(0, GROUND - 10, 0, canvas.height);
  grad.addColorStop(0, '#ffcc33');
  grad.addColorStop(0.3, '#ff5500');
  grad.addColorStop(1, '#880000');
  ctx.fillStyle = grad;
  ctx.beginPath();
  ctx.moveTo(LAVA_L, canvas.height);
  for (let x = LAVA_L; x <= LAVA_R; x += 20) {
    ctx.lineTo(x, GROUND + 4 + Math.sin(t + x * 0.05) * 5);
  }
  ctx.lineTo(LAVA_R, canvas.height);
  ctx.closePath();
  ctx.fill();
}

function drawPlatforms() {
  platforms.forEach(pl => {
    ctx.fillStyle = '#5a5262';
    ctx.fillRect(pl.x, pl.y, pl.w, 18);
    ctx.fillStyle = '#7a7286';
    ctx.fillRect(pl.x, pl.y, pl.w, 5);
    ctx.strokeStyle = '#2a2430';
    ctx.lineWidth = 2;
    ctx.strokeRect(pl.x, pl.y, pl.w, 18);
  });
}

let lightning = 0;

function drawCastle() {
  // lightning flash
  if (lightning > 0) lightning--;
  else if (Math.random() < 0.004) lightning = 12;
  if (lightning > 0 && lightning % 4 < 2) {
    ctx.fillStyle = 'rgba(200,180,255,0.35)';
    ctx.fillRect(0, 0, canvas.width, GROUND);
  }

  // blood moon
  ctx.fillStyle = '#b8323a';
  ctx.beginPath();
  ctx.arc(980, 130, 55, 0, Math.PI * 2);
  ctx.fill();

  const cx = CASTLE_DOOR_X;
  const stone = '#24202c';
  ctx.fillStyle = stone;
  // main keep and side towers
  ctx.fillRect(cx - 220, GROUND - 300, 440, 300);
  ctx.fillRect(cx - 300, GROUND - 400, 100, 400);
  ctx.fillRect(cx + 200, GROUND - 400, 100, 400);
  ctx.fillRect(cx - 50, GROUND - 470, 100, 170);

  // battlements
  for (let bx = cx - 220; bx < cx + 220; bx += 40) ctx.fillRect(bx, GROUND - 320, 22, 20);

  // pointed roofs
  ctx.fillStyle = '#3a1830';
  [[cx - 250, 400, 60], [cx + 250, 400, 60], [cx, 470, 60]].forEach(([tx, h, w]) => {
    ctx.beginPath();
    ctx.moveTo(tx - w, GROUND - h);
    ctx.lineTo(tx, GROUND - h - 110);
    ctx.lineTo(tx + w, GROUND - h);
    ctx.closePath();
    ctx.fill();
  });

  // glowing windows
  const glow = 0.6 + Math.sin(Date.now() / 300) * 0.25;
  ctx.fillStyle = `rgba(255,200,60,${glow})`;
  [[cx - 265, GROUND - 330], [cx + 235, GROUND - 330], [cx - 15, GROUND - 420],
   [cx - 150, GROUND - 230], [cx + 120, GROUND - 230]].forEach(([wx, wy]) => {
    ctx.fillRect(wx, wy, 30, 40);
  });

  // door (the goal)
  ctx.fillStyle = castleReached ? '#ffcc55' : '#0a0610';
  ctx.beginPath();
  ctx.moveTo(cx - 45, GROUND);
  ctx.lineTo(cx - 45, GROUND - 90);
  ctx.arc(cx, GROUND - 90, 45, Math.PI, 0);
  ctx.lineTo(cx + 45, GROUND);
  ctx.closePath();
  ctx.fill();

  // bats
  const t = Date.now() / 400;
  ctx.fillStyle = '#000';
  [0, 1.7, 3.4, 5.1].forEach((o, i) => {
    const bx = (200 + i * 260 + Math.sin(t + o) * 60) % canvas.width;
    const by = 120 + i * 40 + Math.cos(t * 1.3 + o) * 25;
    const flap = Math.sin(t * 8 + o) * 6;
    ctx.beginPath();
    ctx.moveTo(bx, by);
    ctx.lineTo(bx - 14, by - 6 - flap);
    ctx.lineTo(bx - 6, by + 2);
    ctx.lineTo(bx, by - 2);
    ctx.lineTo(bx + 6, by + 2);
    ctx.lineTo(bx + 14, by - 6 - flap);
    ctx.closePath();
    ctx.fill();
  });
}

function drawDarkness() {
  const p = activePlayer;
  const grad = ctx.createRadialGradient(p.x, p.y, 60, p.x, p.y, 420);
  grad.addColorStop(0, 'rgba(0,0,0,0)');
  grad.addColorStop(1, 'rgba(0,0,0,0.75)');
  ctx.fillStyle = grad;
  ctx.fillRect(0, 0, canvas.width, canvas.height);
}

function draw() {
  drawGround();

  trees.forEach(t => drawTree(t.x, t.h, t.s));
  drawPlatforms();
  questionBlocks.forEach(b => drawQuestionBlock(b.x, b.y + b.bounceOffset, b.used));
  drawCreatures();
  drawMonster();
  drawBlackHole();
  drawFireballs();
  drawThrones();
  drawCharacter(peach, peachSprite);
  drawCharacter(mario, marioSprite);
  drawCurrentPet();
  if (SCENES[currentSceneIndex].castle && !castleReached) drawDarkness();
  if (victory) drawCrown(activePlayer.x, activePlayer.y - activePlayer.drawH / 2 - 4, 1);
  drawResetButton();
  drawPowerBanner();
  drawHUD();

  // Scene label
  const left = levelsLeftText();
  const label = (SCENES[currentSceneIndex].name || `WORLD 1-${currentSceneIndex + 1}`) + (left ? ` (${left})` : '');
  ctx.font = 'bold 14px monospace';
  ctx.textAlign = 'right';
  ctx.fillStyle = 'rgba(0,0,0,0.45)';
  ctx.fillText(label, canvas.width - 9, 19);
  ctx.fillStyle = '#fff';
  ctx.fillText(label, canvas.width - 10, 18);
  ctx.textAlign = 'left';

  // Scene transition flash
  if (sceneTransition.timer > 0) {
    const t = sceneTransition.timer;
    const alpha = t > 15 ? (30 - t) / 15 : t / 15;
    ctx.save();
    ctx.globalAlpha = alpha;
    ctx.fillStyle = '#fff';
    ctx.fillRect(0, 0, canvas.width, canvas.height);
    ctx.restore();
  }

  if (peach.flying) {
    ctx.fillStyle = 'rgba(255,255,100,0.85)';
    ctx.font = 'bold 18px monospace';
    ctx.textAlign = 'center';
    ctx.fillText('FLYING MODE', canvas.width / 2, 20);
    ctx.textAlign = 'left';
  }

  drawBoyfriendInWorld();
  drawButlerAndNote();
  drawPetPicker();
}
