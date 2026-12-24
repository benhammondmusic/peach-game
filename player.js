const GRAVITY = 0.5;
const GROUND = 640;

const POWERS = ['giant', 'speed', 'star', 'fireball', 'tiny', 'bounce', 'ghost'];
const POWER_NAMES = {
  giant:    'GIANT MODE',
  speed:    'TURBO SPEED',
  star:     'STAR POWER',
  fireball: 'FIREBALL',
  tiny:     'TINY BLUR',
  bounce:   'SUPER BOUNCE',
  ghost:    'GHOST DOUBLE JUMP',
};
const POWER_COLORS = {
  giant:    '#ff8800',
  speed:    '#00ccff',
  star:     '#ffdd00',
  fireball: '#ff3300',
  tiny:     '#cc00ff',
  bounce:   '#00ff88',
  ghost:    '#aaaaff',
};

const PEACH_DEFAULTS = { x: 300, y: GROUND - 40, drawW: 80, drawH: 80, size: 40, speed: 6 };
const MARIO_DEFAULTS = { x: 700, y: GROUND - 46, drawW: 80, drawH: 92, size: 40, speed: 6 };

const peach = {
  x: PEACH_DEFAULTS.x,
  y: PEACH_DEFAULTS.y,
  size: 40,
  drawW: 80,
  drawH: 80,
  legColor: '#e8a0c0',
  bootColor: '#fff',
  speed: 6,
  facingLeft: false,
  vy: 0,
  jumping: false,
  doubleJumped: false,
  rotation: 0,
  talking: false,
  dialogue: '',
  dialogueIndex: 0,
  kicking: false,
  kickTimer: 0,
  flying: false,
  currentPower: null,
  powerActive: false,
  powerTimer: 0,
  damageTimer: 0,
};

const mario = {
  x: MARIO_DEFAULTS.x,
  y: MARIO_DEFAULTS.y,
  size: 40,
  drawW: 80,
  drawH: 92,
  legColor: '#2255cc',
  bootColor: '#6b3a1f',
  speed: 6,
  facingLeft: true,
  vy: 0,
  jumping: false,
  doubleJumped: false,
  rotation: 0,
  talking: false,
  dialogue: '',
  dialogueIndex: 0,
  kicking: false,
  kickTimer: 0,
  flying: false,
  currentPower: null,
  powerActive: false,
  powerTimer: 0,
  damageTimer: 0,
};

const peachLines = [
  "Hello, I'm Princess Peach!",
  "I will never marry Bowser!!!!!!!",
  "I will fight him instead!",
  "we are going to eat lunch on rainbow road",
  "i need an army"
];

const marioLines = [
  "It's-me mario",
  "Let's-uh go!",
  "Wahoo!",
  "Mama mia!",
  "i am going on a adventure",
  "i am ready to fight"
];

let activePlayer = peach;

let powerBanner = null;
const fireballs = [];

function showPowerBanner(p, power) {
  const who = p === peach ? 'PEACH' : 'MARIO';
  showBanner(`${who} GOT: ${POWER_NAMES[power]}!`, POWER_COLORS[power]);
}

function showBanner(text, color, timer = 220) {
  powerBanner = { text, color, timer };
}

// adventure: reach the dark castle without losing all your hearts to dragon fire
const MAX_HEARTS = 100;
let hearts = MAX_HEARTS;
let castleReached = false;
let castleEnterTimer = 0;
let victory = false;
// beating the castle monster opens a black hole to the next level
const BLACK_HOLE = { x: 640, y: GROUND - 110 };
const blackHole = { open: false, r: 0, sucking: 0 };

function loseHeart(p) {
  hearts--;
  p.damageTimer = 60;
  fireDragon.active = false;
  dragonFire.length = 0;
  if (hearts > 0) {
    restartScene(currentSceneIndex);
    showBanner('BLASTED! START THIS WORLD OVER', '#ff5500', 160);
    return;
  }
  hearts = MAX_HEARTS;
  castleReached = false;
  castleEnterTimer = 0;
  blackHole.open = false;
  victory = false;
  monster.active = false;
  restartScene(0);
  showBanner('TOO MUCH FIRE! BACK TO THE START', '#ff3300');
}

function restartScene(idx) {
  loadScene(idx);
  [peach, mario].forEach((ch, i) => {
    ch.x = 120 + i * 80;
    ch.y = GROUND - ch.drawH / 2;
    ch.vx = 0;
    ch.vy = 0;
    ch.jumping = false;
    ch.doubleJumped = false;
    ch.flying = false;
  });
}

function calmDragon() {
  fireDragon.active = false;
  dragonFire.length = 0;
}

function updateAdventure() {
  const scene = SCENES[currentSceneIndex];
  const p = activePlayer;

  if (scene.castle && !castleReached && Math.abs(p.x - CASTLE_DOOR_X) < 40 && !p.jumping) {
    castleReached = true;
    castleEnterTimer = 150;
    calmDragon();
    showBanner('YOU MADE IT! ENTERING THE CASTLE...', '#c080ff', 150);
  }

  if (castleEnterTimer > 0 && --castleEnterTimer === 0) {
    hearts = MAX_HEARTS;
    restartScene(INTERIOR_INDEX);
    showBanner(`CROSS THE LAVA TO THE CROWN! ${levelsLeftText()}`, '#ffaa22', 200);
  }

  if (blackHole.open) updateBlackHole(scene);

  if (scene.interior && !victory && !monster.active && Math.abs(p.x - GOAL_X) < 40 && !p.jumping) {
    spawnMonster();
  }

  if (scene.forest && !victory && !monster.active && p.x > 450) spawnMonster();
}

function updateBlackHole(scene) {
  blackHole.r = Math.min(70, blackHole.r + 0.8);
  const p = activePlayer;
  const dx = BLACK_HOLE.x - p.x;
  const dy = BLACK_HOLE.y - p.y;

  if (!blackHole.sucking) {
    // gentle pull when you get close
    if (Math.abs(dx) < 300) p.x += Math.sign(dx) * 1.2;
    if (Math.sqrt(dx * dx + dy * dy) < blackHole.r + 20) blackHole.sucking = 60;
    return;
  }

  // spiral both characters into the middle
  [peach, mario].forEach(ch => {
    ch.x += (BLACK_HOLE.x - ch.x) * 0.12;
    ch.y += (BLACK_HOLE.y - ch.y) * 0.12;
    ch.vy = 0;
    ch.rotation += 0.5;
    ch.damageTimer = 60;
  });
  if (--blackHole.sucking === 0) {
    const next = scene.next;
    blackHole.open = false;
    victory = false;
    hearts = MAX_HEARTS;
    restartScene(next);
    showBanner(`${SCENES[next].name} - ${levelsLeftText(next)}`, '#9a70ff', 220);
  }
}

// the character you're not controlling tags along behind you
function followLeader(p) {
  const lead = activePlayer;
  const dx = lead.x - p.x;
  const leaderAbove = lead.y < p.y - 40 && Math.abs(dx) < 260;
  const gap = leaderAbove ? 10 : 90;

  if (Math.abs(dx) > gap) {
    const step = Math.min(p.speed, Math.abs(dx) - gap);
    p.x += Math.sign(dx) * step;
    p.facingLeft = dx < 0;
  }

  if (p.flying) {
    p.y += Math.sign(lead.y - p.y) * Math.min(p.speed, Math.abs(lead.y - p.y));
    return;
  }

  // jump up after the leader, or hop out of the castle lava
  const inLava = SCENES[currentSceneIndex].interior && !lavaCooled() && p.x > LAVA_L && p.x < LAVA_R &&
                 p.y >= GROUND - p.drawH / 2 - 1;
  if (!p.jumping && (leaderAbove || inLava)) {
    p.vy = -16;
    p.jumping = true;
  }

  // too far behind: catch up next to the leader
  if (Math.abs(dx) > 500 || (inLava && !lead.jumping && lead.onPlatform)) {
    p.x = lead.x;
    p.y = lead.y + lead.drawH / 2 - p.drawH / 2;
    p.vy = 0;
    p.jumping = lead.jumping;
    p.onPlatform = lead.onPlatform;
  }
}

// stand on castle platforms, falling off when you walk past the edge
function landOnPlatforms(p, prevY) {
  p.onPlatform = null;
  if (p.vy < 0) return;
  const feetPrev = prevY + p.drawH / 2;
  const feet = p.y + p.drawH / 2;
  for (const pl of platforms) {
    const horizOk = p.x > pl.x - 15 && p.x < pl.x + pl.w + 15;
    if (horizOk && feetPrev <= pl.y + 2 && feet >= pl.y) {
      p.y = pl.y - p.drawH / 2;
      p.vy = 0;
      p.jumping = false;
      p.doubleJumped = false;
      p.onPlatform = pl;
      return;
    }
  }
  if (!p.jumping && feet < GROUND - 1) {
    p.jumping = true;
    p.vy = 0;
  }
}

function shootFireballs(p) {
  const dir = p.facingLeft ? -1 : 1;
  [0, 1, 2].forEach(i => {
    fireballs.push({ x: p.x + dir * 24, y: p.y - 10, vx: dir * (10 + i * 3), vy: -6 });
  });
}

function activatePower(p, power) {
  if (power === 'fireball') {
    shootFireballs(p);
    return;
  }

  if (p.powerActive) expirePower(p);

  p.currentPower = power;
  p.powerActive = true;
  p.powerTimer = 600;

  if (power === 'giant') {
    p._origDrawW = p.drawW; p._origDrawH = p.drawH; p._origSize = p.size;
    p.drawW = 160; p.drawH = p === peach ? 160 : 184; p.size = 80;
  } else if (power === 'tiny') {
    p._origDrawW = p.drawW; p._origDrawH = p.drawH; p._origSize = p.size; p._origSpeed = p.speed;
    p.drawW = 36; p.drawH = p === peach ? 36 : 42; p.size = 18; p.speed = 16;
  } else if (power === 'speed') {
    p._origSpeed = p.speed;
    p.speed = 22;
  }
}

function expirePower(p) {
  const power = p.currentPower;
  if (power === 'giant' || power === 'tiny') {
    p.drawW = p._origDrawW; p.drawH = p._origDrawH; p.size = p._origSize;
  }
  if (power === 'speed' || power === 'tiny') p.speed = p._origSpeed;
  p.powerActive = false;
  p.currentPower = null;
}

function resetGame() {
  [peach, mario].forEach(p => {
    if (p.powerActive) expirePower(p);
    p.vy = 0;
    p.jumping = false;
    p.doubleJumped = false;
    p.kicking = false;
    p.kickTimer = 0;
    p.talking = false;
    p.flying = false;
    p.powerActive = false;
    p.currentPower = null;
    p.powerTimer = 0;
    p.rotation = 0;
    p.damageTimer = 0;
  });
  peach.x = PEACH_DEFAULTS.x; peach.y = PEACH_DEFAULTS.y;
  peach.drawW = PEACH_DEFAULTS.drawW; peach.drawH = PEACH_DEFAULTS.drawH;
  peach.size = PEACH_DEFAULTS.size; peach.speed = PEACH_DEFAULTS.speed;
  mario.x = MARIO_DEFAULTS.x; mario.y = MARIO_DEFAULTS.y;
  mario.drawW = MARIO_DEFAULTS.drawW; mario.drawH = MARIO_DEFAULTS.drawH;
  mario.size = MARIO_DEFAULTS.size; mario.speed = MARIO_DEFAULTS.speed;

  loadScene(0);
  fireballs.length = 0;
  dragonFire.length = 0;
  fireDragon.active = false;
  hearts = MAX_HEARTS;
  castleReached = false;
  castleEnterTimer = 0;
  victory = false;
  blackHole.open = false;
  monster.active = false;
  pets.length = 0;
  partner = null;
  finalBattle = false;
  partnerShots.length = 0;
  butlers.length = 0;
  peach.crowned = mario.crowned = false;
  boyfriend = null;
  loveHearts.length = 0;
  butlerNote.to = 0;
  butlerNight = false;
  knightGuard.timer = 0;
  butlerNote.open = false;
  petLevel = 3;
  makePetLevel(petLevel);
  petAlbum.open = false;
  petPicker.open = false;
  petPicker.naming = false;
  powerBanner = null;
  activePlayer = peach;
}

function updatePowers() {
  [peach, mario].forEach(p => {
    if (p.powerActive && p.powerTimer > 0) {
      p.powerTimer--;
      if (p.powerTimer === 0) expirePower(p);
    }
    if (p.damageTimer > 0) p.damageTimer--;
  });
  if (powerBanner) {
    powerBanner.timer--;
    if (powerBanner.timer <= 0) powerBanner = null;
  }
}

function updateFireballs() {
  for (let i = fireballs.length - 1; i >= 0; i--) {
    const f = fireballs[i];
    f.x += f.vx;
    f.vy += 0.45;
    f.y += f.vy;
    if (f.y >= GROUND - 6) { f.y = GROUND - 6; f.vy *= -0.6; }
    if (Math.abs(f.vy) < 0.8 && f.y >= GROUND - 10) { fireballs.splice(i, 1); continue; }
    if (f.x < -30 || f.x > canvas.width + 30) fireballs.splice(i, 1);
  }
}

function updateCharacter(p) {
  if (sceneTransition.timer > 0 || petPicker.open || petAlbum.open) return;
  const active = p === activePlayer;

  if (active) {
    if (keys['ArrowLeft'])  { p.x -= p.speed; p.facingLeft = true; }
    if (keys['ArrowRight']) { p.x += p.speed; p.facingLeft = false; }
  } else {
    followLeader(p);
  }

  // no flying over the lava inside the castle
  if (SCENES[currentSceneIndex].interior) p.flying = false;

  if (p.flying) {
    if (active && keys['ArrowUp'])   p.y -= p.speed;
    if (active && keys['ArrowDown']) p.y += p.speed;
    p.y -= 1.5;
    p.y = Math.max(p.drawH / 2, Math.min(GROUND - p.drawH / 2, p.y));
    p.jumping = false;
    p.vy = 0;
    p.rotation += 0.08;
  } else {
    if (p.onPlatform) {
      p.x += p.onPlatform.dx;
      p.y = p.onPlatform.y - p.drawH / 2;
    }
    const prevY = p.y;

    if (p.jumping) {
      p.y += p.vy;
      p.vy += GRAVITY;
      p.rotation += 0.18;
    } else {
      p.rotation = 0;
    }

    landOnPlatforms(p, prevY);

    const floorY = GROUND - p.drawH / 2;
    if (p.y >= floorY) {
      p.y = floorY;
      p.vy = 0;
      p.jumping = false;
      p.doubleJumped = false;
      const inLava = SCENES[currentSceneIndex].interior && !lavaCooled() && p.x > LAVA_L && p.x < LAVA_R;
      if (inLava && active && p.damageTimer === 0) {
        loseHeart(p);
        return;
      }
    }

    // sweep-based hit: did the head cross a block's bottom edge this frame?
    if (p.jumping && p.vy < 0) {
      const prevHead = prevY - p.drawH / 2;
      const currHead = p.y  - p.drawH / 2;
      for (const b of questionBlocks) {
        if (b.used) continue;
        const blockBottom = b.y + 20;
        const horizOk = Math.abs(p.x - b.x) < 60;
        const swept   = prevHead > blockBottom && currHead <= blockBottom;
        const inside  = currHead < blockBottom && p.y > b.y;
        if (horizOk && (swept || inside)) {
          b.used = true;
          b.bounceV = -6;
          p.vy = 5;
          const power = POWERS[Math.floor(Math.random() * POWERS.length)];
          activatePower(p, power);
          showPowerBanner(p, power);
          break;
        }
      }
    }
  }

  if (p.kicking) {
    p.kickTimer--;
    if (p.kickTimer <= 0) p.kicking = false;
  }

  if (p === activePlayer) {
    const scene = SCENES[currentSceneIndex];
    const lockRight = scene.castle || scene.interior || scene.forest;
    const lockLeft  = currentSceneIndex === 0 || scene.interior || scene.forest;
    if (lockRight) p.x = Math.min(p.x, canvas.width - p.drawW / 2);
    if (lockLeft)  p.x = Math.max(p.x, p.drawW / 2);
    if (p.x > canvas.width + p.drawW)  triggerSceneTransition(1);
    else if (p.x < -p.drawW)           triggerSceneTransition(-1);
  } else {
    p.x = Math.max(p.drawW / 2, Math.min(canvas.width - p.drawW / 2, p.x));
  }
}

function update() {
  updateCharacter(peach);
  updateCharacter(mario);
  updateAdventure();
}
