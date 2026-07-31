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
      { x: 160,  y: 490 }, { x: 310,  y: 460 }, { x: 470,  y: 490 },
      { x: 600,  y: 455 }, { x: 730,  y: 490 }, { x: 870,  y: 470 },
      { x: 1000, y: 490 }, { x: 1100, y: 465 }, { x: 540,  y: 400 },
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
      { x: 200,  y: 500 }, { x: 360,  y: 470 }, { x: 360,  y: 424 },
      { x: 500,  y: 490 }, { x: 660,  y: 450 }, { x: 800,  y: 480 },
      { x: 960,  y: 455 }, { x: 1060, y: 480 },
    ],
  },
  {
    skyColor: '#0d0d2f', groundColor: '#2a4020', dirtColor: '#2a1a0f',
    trees: [
      { x: 80,   h: 100, s: 1.1  }, { x: 250,  h: 80,  s: 0.9  },
      { x: 450,  h: 120, s: 1.3  }, { x: 650,  h: 90,  s: 1.0  },
      { x: 850,  h: 110, s: 1.2  }, { x: 1100, h: 75,  s: 0.85 },
    ],
    blocks: [
      { x: 130,  y: 510 }, { x: 270,  y: 475 }, { x: 410,  y: 500 },
      { x: 550,  y: 445 }, { x: 550,  y: 399 }, { x: 690,  y: 475 },
      { x: 830,  y: 455 }, { x: 970,  y: 490 }, { x: 1110, y: 465 },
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
      { x: 180,  y: 490 }, { x: 330,  y: 460 }, { x: 470,  y: 490 },
      { x: 470,  y: 444 }, { x: 470,  y: 398 }, { x: 700,  y: 480 },
      { x: 860,  y: 450 }, { x: 860,  y: 404 }, { x: 1010, y: 480 },
    ],
  },
  {
    skyColor: '#cc3300', groundColor: '#b87020', dirtColor: '#8b3000',
    trees: [
      { x: 180,  h: 50,  s: 0.6  }, { x: 440,  h: 45,  s: 0.55 },
      { x: 720,  h: 55,  s: 0.65 }, { x: 980,  h: 48,  s: 0.58 },
    ],
    blocks: [
      { x: 120,  y: 480 }, { x: 240,  y: 480 }, { x: 360,  y: 480 },
      { x: 480,  y: 480 }, { x: 600,  y: 480 }, { x: 720,  y: 480 },
      { x: 840,  y: 480 }, { x: 960,  y: 480 }, { x: 1080, y: 480 },
    ],
  },
];

let currentSceneIndex = 0;
let sceneTransition = { timer: 0, dir: 0 };

function makeBlocks(defs) {
  return defs.map(d => ({ x: d.x, y: d.y, used: false, bounceOffset: 0, bounceV: 0 }));
}

function loadScene(idx) {
  currentSceneIndex = idx;
  const s = SCENES[idx];
  trees = s.trees;
  questionBlocks = makeBlocks(s.blocks);
}

function triggerSceneTransition(dir) {
  if (sceneTransition.timer > 0) return;
  sceneTransition.timer = 30;
  sceneTransition.dir = dir;
}

function updateScene() {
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
  ctx.fillText(`${powerBanner.who} GOT: ${powerBanner.power}!`, canvas.width / 2, canvas.height / 2 - 42);

  ctx.restore();
}

function drawHUD() {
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

  if (currentSceneIndex === 2) {
    ctx.fillStyle = 'rgba(255,255,255,0.85)';
    [[80,40],[150,120],[250,60],[380,30],[420,100],[500,70],[620,45],
     [700,110],[780,35],[900,85],[1000,55],[1100,95],[1150,30],
     [200,150],[600,130],[320,80],[850,60],[1050,140]].forEach(([sx,sy]) => {
      ctx.beginPath(); ctx.arc(sx, sy, 1.5, 0, Math.PI * 2); ctx.fill();
    });
  }

  clouds.forEach(c => drawCloud(c.x, c.y, c.s));

  ctx.fillStyle = scene.groundColor;
  ctx.fillRect(0, GROUND, canvas.width, 12);
  ctx.fillStyle = scene.dirtColor;
  ctx.fillRect(0, GROUND + 12, canvas.width, canvas.height - GROUND - 12);
}

function draw() {
  drawGround();

  trees.forEach(t => drawTree(t.x, t.h, t.s));
  questionBlocks.forEach(b => drawQuestionBlock(b.x, b.y + b.bounceOffset, b.used));
  drawCreatures();
  drawFireballs();
  drawCharacter(peach, peachSprite);
  drawCharacter(mario, marioSprite);
  drawResetButton();
  drawPowerBanner();
  drawHUD();

  // Scene label
  const label = `WORLD 1-${currentSceneIndex + 1}`;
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
}
