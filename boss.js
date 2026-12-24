// the shadow beast pops out once you grab the crown

const monster = {
  active: false,
  x: 0,
  y: 0,
  vy: 0,
  w: 120,
  h: 130,
  health: 12,
  maxHealth: 12,
  cfg: null,
  hurt: 0,
  appear: 0,
  attackTimer: 0,
  jumping: false,
  facingLeft: true,
};

const BOSS_BLOCKS = [
  { x: 300, y: 470 }, { x: 600, y: 470 }, { x: 900, y: 470 },
];

function spawnMonster() {
  const cfg = finalBattle ? HUGE_MONSTER : SCENES[currentSceneIndex].boss;
  const scale = cfg.scale || 1;
  Object.assign(monster, {
    active: true,
    cfg,
    scale,
    w: 120 * scale,
    h: 130 * scale,
    maxHealth: cfg.health,
    health: cfg.health,
    x: 800,
    y: GROUND - 65 * scale,
    vy: 0,
    hurt: 0,
    appear: 0,
    attackTimer: 120,
    jumping: false,
  });
  calmDragon();
  questionBlocks = makeBlocks(BOSS_BLOCKS);
  showBanner(`THE ${cfg.name} POPS OUT! FIGHT!`, '#cc66ff', 220);
}

function lavaCooled() {
  return monster.active || victory;
}

function hitMonster(dmg, fromX) {
  if (monster.hurt > 0) return;
  monster.health -= dmg;
  monster.hurt = 15;
  monster.x += fromX < monster.x ? 40 : -40;
}

function updateMonster() {
  if (!monster.active || sceneTransition.timer > 0) return;
  const p = activePlayer;
  const cfg = monster.cfg;
  monster.appear++;
  if (monster.hurt > 0) monster.hurt--;

  // stomp toward the player, with the odd big jump
  if (monster.appear > 40) {
    const dir = Math.sign(p.x - monster.x);
    monster.x += dir * cfg.speed;
    if (dir !== 0) monster.facingLeft = dir < 0;
    if (!monster.jumping && Math.random() < cfg.jumpChance) {
      monster.vy = -13;
      monster.jumping = true;
    }
  }
  monster.vy += GRAVITY;
  monster.y += monster.vy;
  const floorY = GROUND - monster.h / 2;
  if (monster.y >= floorY) {
    monster.y = floorY;
    monster.vy = 0;
    monster.jumping = false;
  }
  monster.x = Math.max(monster.w / 2, Math.min(canvas.width - monster.w / 2, monster.x));

  // throw shadow orbs
  if (monster.appear > 60 && --monster.attackTimer <= 0) {
    const dx = p.x - monster.x;
    const dy = p.y - (monster.y - 30);
    const aim = Math.atan2(dy, dx);
    for (let k = 0; k < cfg.orbs; k++) {
      const a = aim + (k - (cfg.orbs - 1) / 2) * 0.3;
      dragonFire.push({ x: monster.x, y: monster.y - 30, vx: Math.cos(a) * cfg.orbSpeed, vy: Math.sin(a) * cfg.orbSpeed, age: 0, shadow: cfg.orb });
    }
    monster.attackTimer = cfg.attackEvery;
  }

  // used ? blocks come back so you can keep getting powers
  questionBlocks.forEach(b => {
    if (!b.used) return;
    b.refill = (b.refill || 0) + 1;
    if (b.refill > 420) { b.used = false; b.refill = 0; }
  });

  checkMonsterHits(p);

  if (monster.health <= 0) {
    monster.active = false;
    victory = true;
    dragonFire.length = 0;
    if (finalBattle) {
      finalBattle = false;
      showBanner(`YOU AND ${partner.petName} WON THE WHOLE GAME!`, '#ffd700', 100000);
      return;
    }
    // every boss you beat gives you a new pet
    showBanner(`YOU BEAT THE ${monster.cfg.name}!`, '#ffd700', 200);
    openPetPicker();
  }
}

function checkMonsterHits(p) {
  // fireballs
  for (let i = fireballs.length - 1; i >= 0; i--) {
    const f = fireballs[i];
    if (Math.abs(f.x - monster.x) < monster.w / 2 && Math.abs(f.y - monster.y) < monster.h / 2) {
      fireballs.splice(i, 1);
      hitMonster(1, f.x);
    }
  }

  const dx = p.x - monster.x;
  const dy = p.y - monster.y;

  // kicks reach a little past the body
  if (p.kicking && Math.abs(dx) < monster.w / 2 + 90 && Math.abs(dy) < monster.h) {
    hitMonster(1, p.x);
    return;
  }

  const touching = Math.abs(dx) < (monster.w + p.drawW) / 2 - 10 &&
                   Math.abs(dy) < (monster.h + p.drawH) / 2 - 10;
  if (!touching) return;

  const stomp = p.vy > 0 && p.y < monster.y - monster.h / 4;
  const powered = p.powerActive && (p.currentPower === 'star' || p.currentPower === 'giant');
  if (stomp) {
    hitMonster(1, p.x);
    p.vy = -12;
    p.jumping = true;
  } else if (powered) {
    hitMonster(2, p.x);
  } else if (p.damageTimer === 0 && !isFireproof(p)) {
    loseHeart(p);
  }
}

function drawMonster() {
  if (!monster.active) return;
  const { x, y } = monster;
  const s = monster.scale || 1;
  const w = monster.w / s, h = monster.h / s;
  const pop = Math.min(1, monster.appear / 40);
  const breathe = Math.sin(monster.appear * 0.08) * 3;

  ctx.save();
  // rises up out of the floor
  ctx.translate(x, y + (1 - pop) * monster.h);
  ctx.scale(monster.facingLeft ? -s : s, s);
  if (monster.hurt > 0 && monster.hurt % 6 < 3) ctx.globalAlpha = 0.45;

  // shadowy body
  ctx.fillStyle = monster.cfg.body;
  ctx.beginPath();
  ctx.ellipse(0, 10, w / 2, h / 2 - 10 + breathe, 0, 0, Math.PI * 2);
  ctx.fill();
  ctx.fillStyle = monster.cfg.belly;
  ctx.beginPath();
  ctx.ellipse(8, 20, w / 3, h / 3, 0, 0, Math.PI * 2);
  ctx.fill();

  // horns
  ctx.fillStyle = '#d8c8a0';
  [-1, 1].forEach(s => {
    ctx.beginPath();
    ctx.moveTo(s * 25, -h / 2 + 15);
    ctx.lineTo(s * 45, -h / 2 - 30);
    ctx.lineTo(s * 40, -h / 2 + 20);
    ctx.closePath();
    ctx.fill();
  });

  // glowing eyes
  ctx.fillStyle = '#ffe030';
  ctx.shadowColor = '#ffe030';
  ctx.shadowBlur = 12;
  ctx.beginPath();
  ctx.ellipse(12, -25, 9, 6, -0.2, 0, Math.PI * 2);
  ctx.ellipse(38, -22, 9, 6, 0.2, 0, Math.PI * 2);
  ctx.fill();
  ctx.shadowBlur = 0;
  ctx.fillStyle = '#000';
  ctx.beginPath();
  ctx.arc(15, -25, 3, 0, Math.PI * 2);
  ctx.arc(41, -22, 3, 0, Math.PI * 2);
  ctx.fill();

  // jagged mouth
  ctx.fillStyle = '#12051c';
  ctx.beginPath();
  ctx.ellipse(25, 5, 26, 12, 0, 0, Math.PI * 2);
  ctx.fill();
  ctx.fillStyle = '#fff';
  for (let t = 0; t < 5; t++) {
    ctx.beginPath();
    ctx.moveTo(5 + t * 10, -5);
    ctx.lineTo(10 + t * 10, 5);
    ctx.lineTo(15 + t * 10, -5);
    ctx.closePath();
    ctx.fill();
  }

  // claws
  ctx.fillStyle = '#2a1038';
  ctx.beginPath();
  ctx.ellipse(w / 2 - 5, 30, 18, 12, 0.4, 0, Math.PI * 2);
  ctx.ellipse(-w / 2 + 5, 30, 18, 12, -0.4, 0, Math.PI * 2);
  ctx.fill();

  ctx.restore();

  // boss health bar
  const barW = 400;
  const bx = canvas.width / 2 - barW / 2;
  ctx.fillStyle = 'rgba(0,0,0,0.6)';
  ctx.fillRect(bx - 4, 76, barW + 8, 22);
  ctx.fillStyle = '#b040ff';
  ctx.fillRect(bx, 80, barW * Math.max(0, monster.health) / monster.maxHealth, 14);
  ctx.font = 'bold 13px monospace';
  ctx.textAlign = 'center';
  ctx.fillStyle = '#fff';
  ctx.fillText(monster.cfg.name, canvas.width / 2, 72);
  const hint = partner ? `${partner.petName} THE ${partner.name} IS HELPING YOU FIGHT!` : 'Jump on it, kick (Shift), or use powers from ? blocks!';
  ctx.fillText(hint, canvas.width / 2, 116);
  ctx.textAlign = 'left';
}
