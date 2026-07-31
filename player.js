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

const peach = {
  x: 300,
  y: GROUND - 40,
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
  pendingPower: null,
  currentPower: null,
  powerActive: false,
  powerTimer: 0,
};

const mario = {
  x: 700,
  y: GROUND - 46,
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
  pendingPower: null,
  currentPower: null,
  powerActive: false,
  powerTimer: 0,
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
  powerBanner = {
    who:   p === peach ? 'PEACH' : 'MARIO',
    power: POWER_NAMES[power],
    color: POWER_COLORS[power],
    timer: 220,
  };
}

function shootFireballs(p) {
  const dir = p.facingLeft ? -1 : 1;
  [0, 1, 2].forEach(i => {
    fireballs.push({ x: p.x + dir * 24, y: p.y - 10, vx: dir * (10 + i * 3), vy: -6 });
  });
}

function activatePower(p) {
  const power = p.pendingPower;
  p.pendingPower = null;

  if (power === 'fireball') {
    shootFireballs(p);
    return;
  }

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

function updatePowers() {
  [peach, mario].forEach(p => {
    if (p.powerActive && p.powerTimer > 0) {
      p.powerTimer--;
      if (p.powerTimer === 0) expirePower(p);
    }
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
  const active = p === activePlayer;

  if (active) {
    if (keys['ArrowLeft'])  { p.x -= p.speed; p.facingLeft = true; }
    if (keys['ArrowRight']) { p.x += p.speed; p.facingLeft = false; }
  }

  if (p.flying) {
    if (active && keys['ArrowUp'])   p.y -= p.speed;
    if (active && keys['ArrowDown']) p.y += p.speed;
    p.y -= 1.5;
    p.y = Math.max(p.drawH / 2, Math.min(GROUND - p.drawH / 2, p.y));
    p.jumping = false;
    p.vy = 0;
    p.rotation += 0.08;
  } else {
    const prevY = p.y;

    if (p.jumping) {
      p.y += p.vy;
      p.vy += GRAVITY;
      p.rotation += 0.18;
    } else {
      p.rotation = 0;
    }

    const floorY = GROUND - p.drawH / 2;
    if (p.y >= floorY) {
      p.y = floorY;
      p.vy = 0;
      p.jumping = false;
      p.doubleJumped = false;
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
          p.pendingPower = power;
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

  p.x = Math.max(p.drawW / 2, Math.min(canvas.width - p.drawW / 2, p.x));
}

function update() {
  updateCharacter(peach);
  updateCharacter(mario);
}
