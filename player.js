const GRAVITY = 0.4;
const GROUND = 320;

const peach = {
  x: 200,
  y: GROUND - 40,
  size: 40,
  drawW: 80,
  drawH: 80,
  legColor: '#e8a0c0',
  bootColor: '#fff',
  speed: 4,
  facingLeft: false,
  vy: 0,
  jumping: false,
  rotation: 0,
  talking: false,
  dialogue: '',
  dialogueIndex: 0,
  kicking: false,
  kickTimer: 0,
  flying: false
};

const mario = {
  x: 400,
  y: GROUND - 46,
  size: 40,
  drawW: 80,
  drawH: 92,
  legColor: '#2255cc',
  bootColor: '#6b3a1f',
  speed: 4,
  facingLeft: true,
  vy: 0,
  jumping: false,
  rotation: 0,
  talking: false,
  dialogue: '',
  dialogueIndex: 0,
  kicking: false,
  kickTimer: 0,
  flying: false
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
]

let activePlayer = peach;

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
