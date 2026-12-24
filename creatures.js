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

const fireDragon = {
  x: 0,
  y: 0,
  active: false,
  popTimer: 0,
  angle: 0,
  vx: 0,
  health: 10,
  maxHealth: 10,
  invulnerable: 0,
  fireTimer: 0
};

const dragonFire = [];

function isFireproof(p) {
  return knightGuard.timer > 0 ||
    (p.powerActive && (p.currentPower === 'star' || p.currentPower === 'ghost'));
}

function breatheFire() {
  const target = activePlayer;
  const dx = target.x - fireDragon.x;
  const dy = target.y - fireDragon.y;
  const dist = Math.sqrt(dx * dx + dy * dy) || 1;
  const speed = 3.5 + currentSceneIndex * 0.3;
  dragonFire.push({ x: fireDragon.x, y: fireDragon.y, vx: dx / dist * speed, vy: dy / dist * speed, age: 0 });
}

function updateDragonFire() {
  for (let i = dragonFire.length - 1; i >= 0; i--) {
    const f = dragonFire[i];
    f.x += f.vx;
    f.y += f.vy;
    f.age++;
    if (f.y > GROUND || f.x < -40 || f.x > canvas.width + 40 || f.age > 240) {
      dragonFire.splice(i, 1);
      continue;
    }
    // only the character you're controlling can get blasted
    const p = activePlayer;
    const dx = p.x - f.x;
    const dy = p.y - f.y;
    if (Math.sqrt(dx * dx + dy * dy) < p.drawW / 3 && p.damageTimer === 0 && !isFireproof(p)) {
      dragonFire.splice(i, 1);
      loseHeart(p);
      return;
    }
  }
}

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

  updateDragonFire();

  // fire dragon randomly pops out, more often the closer you get to the castle
  const scene = SCENES[currentSceneIndex];
  const spawnChance = scene.interior ? 0.002 : 0.002 + currentSceneIndex * 0.001;
  const calm = victory || monster.active || scene.forest || (scene.castle && castleReached);

  // fire rains from the castle ceiling
  if (scene.interior && !calm && Math.random() < scene.fireRain) {
    const x = LAVA_L + 40 + Math.random() * (LAVA_R - LAVA_L - 80);
    dragonFire.push({ x, y: -10, vx: 0, vy: scene.fireSpeed, age: 0, shadow: scene.fireStyle });
  }

  if (scene.forest && monster.active && Math.random() < scene.fireRain) {
    dragonFire.push({ x: 40 + Math.random() * (canvas.width - 80), y: -10, vx: 0, vy: scene.fireSpeed, age: 0, shadow: 'mushroom' });
  }

  if (!fireDragon.active && !calm && sceneTransition.timer === 0 && Math.random() < spawnChance) {
    fireDragon.active = true;
    fireDragon.popTimer = 0;
    fireDragon.x = Math.random() < 0.5 ? -40 : canvas.width + 40;
    fireDragon.y = 150 + Math.random() * 120;
    fireDragon.vx = fireDragon.x < canvas.width / 2 ? 3 : -3;
    fireDragon.angle = 0;
    fireDragon.health = fireDragon.maxHealth;
    fireDragon.invulnerable = 0;
    fireDragon.fireTimer = 50;
  }

  if (fireDragon.active) {
    fireDragon.popTimer++;
    fireDragon.x += fireDragon.vx;
    fireDragon.angle += 0.15;
    fireDragon.y += Math.sin(fireDragon.popTimer * 0.05) * 0.5;
    if (fireDragon.invulnerable > 0) fireDragon.invulnerable--;

    const onScreen = fireDragon.x > 0 && fireDragon.x < canvas.width;
    if (onScreen && !scene.interior && --fireDragon.fireTimer <= 0) {
      breatheFire();
      fireDragon.fireTimer = Math.max(80, 130 - currentSceneIndex * 10);
    }

    checkDragonCollisions();

    if (fireDragon.health <= 0) {
      fireDragon.active = false;
    }
    if (fireDragon.x < -80 || fireDragon.x > canvas.width + 80) {
      fireDragon.active = false;
    }
  }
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

function checkDragonCollisions() {
  if (!fireDragon.active) return;

  // Check fireball hits on dragon
  if (fireDragon.invulnerable <= 0) {
    for (let i = fireballs.length - 1; i >= 0; i--) {
      const f = fireballs[i];
      const dx = f.x - fireDragon.x;
      const dy = f.y - fireDragon.y;
      const dist = Math.sqrt(dx * dx + dy * dy);

      if (dist < 35) {
        fireDragon.health--;
        fireDragon.invulnerable = 10;
        fireballs.splice(i, 1);
      }
    }
  }

  // Check dragon hits on the player you're controlling
  const p = activePlayer;
  const dx = p.x - fireDragon.x;
  const dy = p.y - fireDragon.y;
  if (Math.sqrt(dx * dx + dy * dy) < 40 && p.damageTimer === 0 && !isFireproof(p)) {
    loseHeart(p);
  }
}

function drawFireDragon(x, y, popTimer, angle, health, maxHealth, invuln) {
  const popScale = Math.min(1, popTimer / 10);
  const bob = Math.sin(angle) * 5;
  const flash = invuln > 0 && invuln % 4 < 2 ? 0.5 : 1;
  const wingFlap = Math.sin(angle * 2);

  ctx.save();
  ctx.translate(x, y + bob);
  ctx.scale(popScale, popScale);
  ctx.globalAlpha = flash;

  // tail (wavy)
  ctx.strokeStyle = '#d32f2f';
  ctx.lineWidth = 8;
  ctx.lineCap = 'round';
  ctx.beginPath();
  ctx.moveTo(-28, 0);
  ctx.quadraticCurveTo(-45, -12 + Math.sin(angle) * 8, -55, -5);
  ctx.stroke();

  // body (larger)
  ctx.fillStyle = '#d32f2f';
  ctx.beginPath();
  ctx.ellipse(-5, 0, 25, 14, 0, 0, Math.PI * 2);
  ctx.fill();

  // chest
  ctx.fillStyle = '#ff6f00';
  ctx.beginPath();
  ctx.ellipse(-8, 0, 16, 10, 0, 0, Math.PI * 2);
  ctx.fill();

  // wings (more prominent)
  ctx.fillStyle = '#ff6f00';
  ctx.globalAlpha = flash * 0.65;
  const wing1Y = -14 + wingFlap * 6;
  const wing2Y = 14 - wingFlap * 6;
  ctx.beginPath();
  ctx.ellipse(-10, wing1Y, 22, 14, -0.5, 0, Math.PI * 2);
  ctx.fill();
  ctx.beginPath();
  ctx.ellipse(-10, wing2Y, 22, 14, 0.5, 0, Math.PI * 2);
  ctx.fill();
  ctx.globalAlpha = flash;

  // neck
  ctx.fillStyle = '#cc2222';
  ctx.beginPath();
  ctx.ellipse(8, -3, 10, 12, 0.2, 0, Math.PI * 2);
  ctx.fill();

  // head (larger, more dragon-like)
  ctx.fillStyle = '#f44336';
  ctx.beginPath();
  ctx.ellipse(22, -8, 14, 12, 0.3, 0, Math.PI * 2);
  ctx.fill();

  // snout
  ctx.fillStyle = '#d32f2f';
  ctx.beginPath();
  ctx.ellipse(34, -6, 10, 9, 0.4, 0, Math.PI * 2);
  ctx.fill();

  // horns (longer, more pronounced)
  ctx.strokeStyle = '#ff8c00';
  ctx.lineWidth = 3;
  ctx.lineCap = 'round';
  ctx.beginPath();
  ctx.moveTo(20, -18);
  ctx.lineTo(16, -32);
  ctx.stroke();
  ctx.beginPath();
  ctx.moveTo(28, -20);
  ctx.lineTo(32, -35);
  ctx.stroke();

  // nostrils
  ctx.fillStyle = '#000';
  ctx.beginPath();
  ctx.arc(31, -4, 1.5, 0, Math.PI * 2);
  ctx.fill();
  ctx.beginPath();
  ctx.arc(37, -4, 1.5, 0, Math.PI * 2);
  ctx.fill();

  // eye
  ctx.fillStyle = '#fff';
  ctx.beginPath();
  ctx.arc(26, -10, 4, 0, Math.PI * 2);
  ctx.fill();
  ctx.fillStyle = '#f44336';
  ctx.beginPath();
  ctx.arc(28, -10, 2, 0, Math.PI * 2);
  ctx.fill();
  ctx.fillStyle = '#000';
  ctx.beginPath();
  ctx.arc(28, -10, 1, 0, Math.PI * 2);
  ctx.fill();

  // fire breath (more dramatic)
  ctx.globalAlpha = flash * 0.8;
  ctx.fillStyle = 'rgba(255, 100, 0, 0.9)';
  ctx.beginPath();
  ctx.ellipse(44, -8, 16, 11, 0.2, 0, Math.PI * 2);
  ctx.fill();
  ctx.fillStyle = 'rgba(255, 200, 0, 0.7)';
  ctx.beginPath();
  ctx.ellipse(54, -6, 10, 8, 0.3, 0, Math.PI * 2);
  ctx.fill();
  ctx.fillStyle = 'rgba(255, 255, 0, 0.5)';
  ctx.beginPath();
  ctx.ellipse(62, -4, 6, 5, 0.3, 0, Math.PI * 2);
  ctx.fill();

  ctx.restore();

  // health bar above dragon
  ctx.globalAlpha = 1;
  const barW = 50;
  const barH = 5;
  ctx.fillStyle = 'rgba(0,0,0,0.6)';
  ctx.fillRect(x - barW / 2, y - 60, barW, barH);
  const healthPct = health / maxHealth;
  ctx.fillStyle = healthPct > 0.5 ? '#4caf50' : healthPct > 0.25 ? '#ff9800' : '#f44336';
  ctx.fillRect(x - barW / 2, y - 60, barW * healthPct, barH);
}

function drawCreatures() {
  birds.forEach(b => drawBird(b.x, b.y, b.flapAngle));
  drawButterfly(butterfly.x, butterfly.y);
  drawBunny(bunny.x, bunny.y);
  if (fireDragon.active) {
    drawFireDragon(fireDragon.x, fireDragon.y, fireDragon.popTimer, fireDragon.angle, fireDragon.health, fireDragon.maxHealth, fireDragon.invulnerable);
  }
  drawDragonFire();
}

function drawFlyingMushroom(f) {
  ctx.save();
  ctx.translate(f.x, f.y);
  ctx.rotate(f.age * 0.15);
  ctx.fillStyle = '#f5ecd0';
  ctx.fillRect(-5, -2, 10, 14);
  ctx.fillStyle = '#e03030';
  ctx.beginPath();
  ctx.ellipse(0, -2, 16, 12, 0, Math.PI, 0);
  ctx.fill();
  ctx.fillStyle = '#fff';
  ctx.beginPath();
  ctx.arc(-6, -7, 3, 0, Math.PI * 2);
  ctx.arc(6, -9, 2.5, 0, Math.PI * 2);
  ctx.fill();
  ctx.restore();
}

function drawDragonFire() {
  dragonFire.forEach(f => {
    if (f.shadow === 'mushroom') return drawFlyingMushroom(f);
    const flicker = 16 + Math.sin(f.age * 0.6) * 3;
    const grad = ctx.createRadialGradient(f.x, f.y, 0, f.x, f.y, flicker);
    const colors = f.shadow === 'shadow'
      ? ['#f0d0ff', '#b040ff', '#4a0a80', 'rgba(30,0,60,0)']
      : ['#fff6c0', '#ff9900', '#dd2200', 'rgba(120,0,0,0)'];
    grad.addColorStop(0,    colors[0]);
    grad.addColorStop(0.35, colors[1]);
    grad.addColorStop(0.75, colors[2]);
    grad.addColorStop(1,    colors[3]);
    ctx.fillStyle = grad;
    ctx.beginPath();
    ctx.arc(f.x, f.y, flicker, 0, Math.PI * 2);
    ctx.fill();
  });
}
