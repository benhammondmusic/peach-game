// every round you pick a new butler. press B to write one a note and they do what it says

// every butler is a person. look: dress or suit, hair, skin, coat color, and one special thing
const BUTLERS = [
  { type: 'classic', name: 'OLD BUTLER',   color: '#e0e0e0', dress: false, hair: '#888',    skin: '#f0c8a0', coat: '#1a1a1a', extra: 'mustache' },
  { type: 'maid',    name: 'MAID',         color: '#ffb0d0', dress: true,  hair: '#6a3a1a', skin: '#f5d0b0', coat: '#202030', extra: 'bun' },
  { type: 'young',   name: 'YOUNG BUTLER', color: '#ffd060', dress: false, hair: '#1a1a1a', skin: '#c89070', coat: '#8a1a2a', extra: 'smile' },
  { type: 'chef',    name: 'CHEF',         color: '#ffffff', dress: false, hair: '#3a2a1a', skin: '#e0b090', coat: '#f0f0f0', extra: 'chefhat' },
  { type: 'nanny',   name: 'NANNY',        color: '#c0a0ff', dress: true,  hair: '#c0c0c0', skin: '#f0c8a0', coat: '#5a3a7a', extra: 'glasses' },
  { type: 'beard',   name: 'BEARD BUTLER', color: '#d09060', dress: false, hair: '#7a3a10', skin: '#f0c8a0', coat: '#2a3a2a', extra: 'beard' },
  { type: 'tophat',  name: 'FANCY BUTLER', color: '#80c0ff', dress: false, hair: '#1a1a1a', skin: '#8a5a3a', coat: '#1a2040', extra: 'tophat' },
  { type: 'pigtail', name: 'HAPPY MAID',   color: '#ffe060', dress: true,  hair: '#f0c040', skin: '#f5d0b0', coat: '#2a6a9a', extra: 'pigtails' },
  { type: 'nerd',    name: 'SMART BUTLER', color: '#80ffb0', dress: false, hair: '#4a2a10', skin: '#d8a880', coat: '#2a4a3a', extra: 'glasses' },
  { type: 'bowgirl', name: 'BOW BUTLER',   color: '#ff8080', dress: false, hair: '#2a1a0a', skin: '#6a4028', coat: '#3a1a3a', extra: 'bow' },
].map(b => ({ ...b, butler: true }));

const butlers = [];
const butlerNote = { open: false, text: '', to: 0 };
const confetti = [];
let butlerNight = false;
// a knight the butler calls to stand in front of you and block fire
const knightGuard = { timer: 0, x: 0, side: 1, t: 0 };

function updateKnightGuard() {
  const k = knightGuard;
  if (k.timer <= 0) return;
  k.timer--;
  k.t++;
  const p = activePlayer;
  // stand between you and the monster, or in front of you
  k.side = monster.active ? Math.sign(monster.x - p.x) || 1 : (p.facingLeft ? -1 : 1);
  const target = p.x + k.side * 55;
  k.x += Math.sign(target - k.x) * Math.min(Math.abs(target - k.x), 16);
  // the shield knocks away any fire that comes close
  for (let i = dragonFire.length - 1; i >= 0; i--) {
    const f = dragonFire[i];
    if (Math.hypot(f.x - k.x, f.y - (GROUND - 50)) < 80 || Math.hypot(f.x - p.x, f.y - p.y) < 70) dragonFire.splice(i, 1);
  }
}

function drawKnightGuard() {
  const k = knightGuard;
  if (k.timer <= 0) return;
  const p = activePlayer;
  ctx.save();
  // glowing bubble around you
  ctx.globalAlpha = 0.25 + Math.sin(k.t * 0.15) * 0.08;
  ctx.fillStyle = '#80c0ff';
  ctx.beginPath();
  ctx.arc(p.x, p.y, p.drawH * 0.75, 0, Math.PI * 2);
  ctx.fill();
  ctx.globalAlpha = 1;

  ctx.translate(k.x, GROUND);
  ctx.scale(k.side, 1);
  const step = Math.sin(k.t * 0.3) * 3;
  ctx.strokeStyle = '#8a92a8';
  ctx.lineWidth = 8;
  ctx.lineCap = 'round';
  ctx.beginPath();                                   // legs
  ctx.moveTo(-6, -28); ctx.lineTo(-6 + step, 0);
  ctx.moveTo(6, -28); ctx.lineTo(6 - step, 0);
  ctx.stroke();
  ctx.fillStyle = '#c0c8d8';
  ctx.beginPath();
  ctx.roundRect(-15, -68, 30, 42, 6);                // armor
  ctx.arc(0, -80, 14, 0, Math.PI * 2);               // helmet
  ctx.fill();
  ctx.fillStyle = '#222';
  ctx.fillRect(2, -84, 12, 4);                       // visor slit
  ctx.strokeStyle = '#3070e0';
  ctx.lineWidth = 6;
  ctx.beginPath();                                   // blue plume
  ctx.moveTo(0, -94);
  ctx.quadraticCurveTo(-12, -108, -22, -98 + Math.sin(k.t * 0.2) * 2);
  ctx.stroke();
  // big shield held out front
  ctx.fillStyle = '#2050b0';
  ctx.strokeStyle = '#ffd030';
  ctx.lineWidth = 4;
  ctx.beginPath();
  ctx.moveTo(14, -84); ctx.lineTo(40, -84); ctx.lineTo(40, -40); ctx.lineTo(27, -18); ctx.lineTo(14, -40);
  ctx.closePath();
  ctx.fill();
  ctx.stroke();
  ctx.fillStyle = '#ffd030';
  ctx.beginPath();                                   // star on the shield
  for (let i = 0; i < 10; i++) {
    const r = i % 2 ? 4 : 10, a = i * Math.PI / 5 - Math.PI / 2;
    ctx.lineTo(27 + Math.cos(a) * r, -56 + Math.sin(a) * r);
  }
  ctx.fill();
  ctx.restore();
}

// words the butlers understand, checked in order. the first match wins
const BUTLER_JOBS = [
  // "hurry up" has "up" in it, so hurry is checked first
  { words: ['hurry', 'fast', 'quick'], reply: 'Hurrying, hurrying!', job: b => { b.hurry = 400; } },
  { words: ['crown', 'king', 'queen', 'princess', 'prince'], reply: 'Your Majesty! Here is your crown.', job: () => { activePlayer.crowned = true; } },
  { words: ['heal', 'heart', 'health', 'better'], reply: 'Right away! All hearts restored.', job: () => { hearts = MAX_HEARTS; } },
  { words: ['cake', 'cookie', 'food', 'snack', 'pizza', 'eat', 'hungry', 'tea'], reply: 'A treat for you! +20 hearts.', job: b => { hearts = Math.min(MAX_HEARTS, hearts + 20); b.serving = 180; } },
  ...POWERS.map(power => ({
    words: [power, POWER_NAMES[power].toLowerCase()],
    reply: `One ${POWER_NAMES[power]} coming up!`,
    job: () => { activatePower(activePlayer, power); showPowerBanner(activePlayer, power); },
  })),
  { words: ['power'], reply: 'Here is a surprise power!', job: () => {
    const power = POWERS[Math.floor(Math.random() * POWERS.length)];
    activatePower(activePlayer, power);
    showPowerBanner(activePlayer, power);
  } },
  { words: ['help', 'knight', 'shield', 'guard', 'protect'], reply: 'Guards! A knight will shield you!', job: () => {
    knightGuard.timer = 900;
    knightGuard.x = activePlayer.x < canvas.width / 2 ? canvas.width + 40 : -40;
  } },
  { words: ['fight', 'attack', 'hit', 'monster', 'boss', 'beat'], reply: 'Take that, you beast!', job: b => {
    if (!monster.active) { b.say = 'There is no monster here, but I am ready!'; return; }
    monster.hurt = 0;
    hitMonster(3, b.x);
    b.throwing = 40;
  } },
  { words: ['fire', 'clean', 'safe'], reply: 'Tidying up all that fire!', job: () => { dragonFire.length = 0; fireDragon.active = false; } },
  { words: ['dance', 'party', 'fun', 'celebrate', 'confetti'], reply: 'Let us dance!', job: () => {
    for (let i = 0; i < 120; i++) confetti.push({ x: Math.random() * canvas.width, y: -Math.random() * 400, vy: 2 + Math.random() * 3, c: `hsl(${Math.random() * 360},90%,60%)`, t: Math.random() * 6 });
    [peach, mario].forEach(ch => { ch.vy = -14; ch.jumping = true; });
  } },
  { words: ['night', 'dark', 'moon', 'sleep'], reply: 'Good night! I turned off the sun.', job: () => { butlerNight = true; } },
  { words: ['day', 'sun', 'light', 'morning'], reply: 'Good morning! Sun is back on.', job: () => { butlerNight = false; } },
  { words: ['jump', 'high'], reply: 'Up you go!', job: () => { activePlayer.vy = -24; activePlayer.jumping = true; } },
  { words: ['up', 'carry', 'hold', 'lift', 'throne'], reply: 'Your throne, Your Majesty! Up we go!', job: b => {
    butlers.forEach(x => { x.carrying = 0; });
    b.carrying = 8 * 60 * 60;  // 8 minutes at 60 frames a second
  } },
  { words: ['fly'], reply: 'You may now fly!', job: () => { peach.flying = mario.flying = true; } },
  { words: ['pet', 'animal'], reply: 'Your pets are very happy!', job: () => { pets.forEach(pt => { pt.y -= 40; }); } },
];

function addButler(chosen, name) {
  butlers.push({ ...chosen, petName: name, x: activePlayer.x - 120, t: 0, facingLeft: false, sayTimer: 0 });
}

function butlerOffers() {
  return BUTLERS.filter(b => !butlers.some(x => x.type === b.type));
}

function openButlerNote() {
  butlerNote.open = true;
  butlerNote.text = '';
}

// arrow keys pick which butler the note is for
function butlerKey(key) {
  const n = butlers.length;
  if (key === 'Escape') butlerNote.open = false;
  else if (key === 'ArrowLeft' || key === 'ArrowUp') butlerNote.to = (butlerNote.to + n - 1) % n;
  else if (key === 'ArrowRight' || key === 'ArrowDown') butlerNote.to = (butlerNote.to + 1) % n;
  else if (key === 'Enter') { butlerNote.open = false; doButlerNote(butlers[butlerNote.to], butlerNote.text); }
  else if (key === 'Backspace') butlerNote.text = butlerNote.text.slice(0, -1);
  else if (key.length === 1 && butlerNote.text.length < 40) butlerNote.text += key;
}

function doButlerNote(b, text) {
  const note = text.toLowerCase();
  if (!note.trim()) return;
  const job = BUTLER_JOBS.find(j => j.words.some(w => note.includes(w)));
  if (!job) {
    butlerSay(b, "I'm sorry, I don't know how to do that. Try: heal, cake, star, fight, dance, night, fly");
    return;
  }
  butlerSay(b, job.reply);
  job.job(b);
}

function butlerSay(b, text) {
  butlers.forEach(x => { x.sayTimer = 0; });
  b.say = text;
  b.sayTimer = 240;
  const u = new SpeechSynthesisUtterance(text);
  u.pitch = b.dress || b.extra === 'bow' ? 1.5 : b.extra === 'mustache' ? 0.7 : 1.05;
  u.rate = 0.95;
  speechSynthesis.cancel();
  speechSynthesis.speak(u);
}

function updateButler() {
  for (let i = confetti.length - 1; i >= 0; i--) {
    const c = confetti[i];
    c.y += c.vy;
    c.t += 0.1;
    if (c.y > GROUND) confetti.splice(i, 1);
  }
  updateKnightGuard();
  const p = activePlayer;
  butlers.forEach((b, i) => {
    b.t++;
    if (b.sayTimer > 0) b.sayTimer--;
    if (b.serving > 0) b.serving--;
    if (b.throwing > 0) b.throwing--;
    if (b.hurry > 0) b.hurry--;
    if (b.carrying > 0) {
      // walk under you, then hold you up over their head. jump to get down
      b.carrying--;
      const reach = p.x - b.x;
      b.x += Math.sign(reach) * Math.min(Math.abs(reach), 14);
      // you were already up here and jumped, so let go
      if (keys[' '] && b.holding) { b.carrying = 0; b.holding = false; return; }
      b.holding = Math.abs(reach) < 20;
      if (b.holding) {
        b.x = p.x;
        p.y = GROUND - THRONE_SEAT - p.drawH / 2;
        p.vy = 0;
        p.jumping = false;
        p.doubleJumped = false;
      }
      return;
    }
    const dx = p.x + (p.facingLeft ? 1 : -1) * (120 + i * (butlers.length > 4 ? 30 : 45)) - b.x;
    b.x = Math.max(30, Math.min(canvas.width - 30, b.x + dx * (b.hurry ? 0.3 : 0.06)));
    if (Math.abs(dx) > 2) b.facingLeft = dx < 0;
  });
}

// you ride on a golden throne the butler holds over their head
const THRONE_SEAT = 108;

function drawThrones() {
  butlers.forEach(b => {
    if (!b.carrying) return;
    const x = b.x, base = GROUND - 94;
    const back = activePlayer.facingLeft ? 1 : -1;
    ctx.save();
    ctx.fillStyle = '#d4a017';
    ctx.fillRect(x - 32, base - 6, 64, 6);           // bottom bar the butler holds
    ctx.fillRect(x - 30, base - 14, 6, 8);           // little legs
    ctx.fillRect(x + 24, base - 14, 6, 8);
    ctx.fillRect(x - 34, base - 18, 68, 6);          // seat
    ctx.fillStyle = '#c0203a';
    ctx.fillRect(x - 30, base - THRONE_SEAT + 94 - 2, 60, 6);  // red cushion
    ctx.fillStyle = '#d4a017';
    ctx.beginPath();                                 // tall back with pointy top
    const bx = x + back * 26;
    ctx.moveTo(bx - 8, base - 18);
    ctx.lineTo(bx - 8, base - 90);
    ctx.lineTo(bx, base - 104);
    ctx.lineTo(bx + 8, base - 90);
    ctx.lineTo(bx + 8, base - 18);
    ctx.fill();
    ctx.fillStyle = '#c0203a';
    ctx.fillRect(bx - 4, base - 84, 8, 62);
    ctx.fillStyle = '#60d0ff';
    ctx.beginPath();                                 // jewel
    ctx.arc(bx, base - 92, 3.5, 0, Math.PI * 2);
    ctx.fill();
    ctx.restore();
  });
}

function drawButler(type, x, y, s, facingLeft, t, b) {
  const look = BUTLERS.find(k => k.type === type);
  const step = Math.abs(Math.sin(t * (b && b.hurry ? 0.6 : 0.15))) * (b && b.hurry ? 8 : 3);
  ctx.save();
  ctx.translate(x, y);
  if (b && b.hurry) {
    ctx.strokeStyle = 'rgba(255,255,255,0.7)';
    ctx.lineWidth = 3;
    ctx.beginPath();                                 // speed lines
    [-60, -45, -30].forEach(ly => {
      const side = facingLeft ? 1 : -1;
      ctx.moveTo(side * 20, ly); ctx.lineTo(side * (45 + Math.random() * 15), ly);
    });
    ctx.stroke();
  }
  ctx.scale(facingLeft ? -s : s, s);
  ctx.lineCap = 'round';

  ctx.strokeStyle = '#1a1a1a';
  ctx.lineWidth = 6;
  ctx.beginPath();                                   // legs
  ctx.moveTo(-5, -24); ctx.lineTo(-5 + step, 0);
  ctx.moveTo(5, -24); ctx.lineTo(5 - step, 0);
  ctx.stroke();

  ctx.fillStyle = look.coat;
  ctx.beginPath();
  if (look.dress) {
    ctx.moveTo(-10, -60); ctx.lineTo(10, -60); ctx.lineTo(18, -20); ctx.lineTo(-18, -20);
  } else {                                           // tailcoat
    ctx.moveTo(-13, -60); ctx.lineTo(13, -60); ctx.lineTo(12, -24); ctx.lineTo(-18, -16); ctx.lineTo(-13, -24);
  }
  ctx.fill();
  ctx.fillStyle = '#fff';
  if (look.dress) {
    ctx.beginPath();                                 // apron
    ctx.moveTo(-6, -50); ctx.lineTo(8, -50); ctx.lineTo(12, -24); ctx.lineTo(-10, -24);
    ctx.fill();
  } else {
    ctx.fillRect(-4, -60, 10, 32);                   // shirt
    ctx.fillStyle = look.extra === 'bow' ? '#ff4060' : '#000';
    ctx.fillRect(-3, -59, 8, 4);                     // bow tie
  }

  ctx.fillStyle = look.skin;
  ctx.beginPath();
  ctx.arc(0, -71, 11, 0, Math.PI * 2);
  ctx.fill();
  ctx.fillStyle = look.hair;
  ctx.beginPath();
  ctx.arc(-2, -75, 11, Math.PI, Math.PI * 1.9);
  ctx.fill();

  const ex = look.extra;
  if (ex === 'bun') {
    ctx.beginPath();
    ctx.arc(-11, -76, 6, 0, Math.PI * 2);
    ctx.fill();
    ctx.fillStyle = '#fff';
    ctx.fillRect(-8, -86, 14, 4);                    // maid cap
  } else if (ex === 'pigtails') {
    ctx.beginPath();
    ctx.ellipse(-13, -68, 4, 9, 0.3, 0, Math.PI * 2);
    ctx.ellipse(10, -80, 4, 8, -1, 0, Math.PI * 2);
    ctx.fill();
  } else if (ex === 'bow') {
    ctx.beginPath();                                 // long hair
    ctx.ellipse(-8, -66, 6, 14, 0.2, 0, Math.PI * 2);
    ctx.fill();
    ctx.fillStyle = '#ff4060';
    ctx.beginPath();                                 // hair bow
    ctx.moveTo(-4, -84); ctx.lineTo(-12, -90); ctx.lineTo(-12, -78);
    ctx.moveTo(-4, -84); ctx.lineTo(4, -90); ctx.lineTo(4, -78);
    ctx.fill();
  } else if (ex === 'chefhat') {
    ctx.fillStyle = '#fff';
    ctx.fillRect(-9, -90, 18, 10);
    ctx.beginPath();
    ctx.arc(-5, -92, 7, 0, Math.PI * 2);
    ctx.arc(5, -92, 7, 0, Math.PI * 2);
    ctx.arc(0, -97, 7, 0, Math.PI * 2);
    ctx.fill();
  } else if (ex === 'tophat') {
    ctx.fillStyle = '#111';
    ctx.fillRect(-12, -84, 24, 4);
    ctx.fillRect(-8, -104, 16, 22);
  } else if (ex === 'beard') {
    ctx.beginPath();
    ctx.moveTo(-6, -68); ctx.lineTo(11, -68); ctx.lineTo(4, -54);
    ctx.fill();
  }

  ctx.fillStyle = '#000';
  ctx.beginPath();
  ctx.arc(5, -72, 1.8, 0, Math.PI * 2);
  ctx.fill();
  ctx.strokeStyle = ex === 'mustache' ? '#555' : '#000';
  ctx.lineWidth = 2;
  ctx.beginPath();
  if (ex === 'mustache') {
    ctx.moveTo(2, -66); ctx.quadraticCurveTo(7, -69, 11, -66);
  } else if (ex !== 'beard') {                       // smile
    ctx.arc(5, -67, 3.5, 0.3, Math.PI - 0.6);
  }
  ctx.stroke();
  if (ex === 'glasses') {
    ctx.strokeStyle = '#222';
    ctx.lineWidth = 1.5;
    ctx.beginPath();
    ctx.arc(5, -72, 4, 0, Math.PI * 2);
    ctx.moveTo(1, -72); ctx.lineTo(-6, -73);
    ctx.stroke();
  }

  if (b && b.carrying) {
    ctx.strokeStyle = look.coat === '#f0f0f0' ? '#ddd' : look.coat;
    ctx.lineWidth = 5;
    ctx.beginPath();                                 // both arms up, holding you
    ctx.moveTo(-10, -56); ctx.lineTo(-12, -94);
    ctx.moveTo(10, -56); ctx.lineTo(12, -94);
    ctx.stroke();
    ctx.restore();
    return;
  }

  // silver tray held up, with cake when serving
  ctx.strokeStyle = '#ccc';
  ctx.lineWidth = 3;
  ctx.beginPath();
  ctx.moveTo(12, -46); ctx.lineTo(22, -56);
  ctx.stroke();
  ctx.fillStyle = '#d8d8e0';
  ctx.fillRect(10, -60, 28, 4);
  if (b && b.serving) {
    ctx.fillStyle = '#ffe0f0';
    ctx.fillRect(16, -72, 16, 12);
    ctx.fillStyle = '#ff4080';
    ctx.fillRect(16, -74, 16, 4);
    ctx.fillStyle = '#e02020';
    ctx.beginPath();
    ctx.arc(24, -77, 3, 0, Math.PI * 2);
    ctx.fill();
  }
  ctx.restore();
}

function drawButlerAndNote() {
  if (butlerNight) {
    ctx.fillStyle = 'rgba(5,5,40,0.55)';
    ctx.fillRect(0, 0, canvas.width, canvas.height);
  }
  confetti.forEach(c => {
    ctx.fillStyle = c.c;
    ctx.fillRect(c.x + Math.sin(c.t) * 10, c.y, 8, 5);
  });
  drawKnightGuard();
  butlers.forEach((b, i) => {
    drawButler(b.type, b.x, GROUND, 1, b.facingLeft, b.t, b);
    // the butler throws a teapot at the monster
    if (b.throwing > 0 && monster.active) {
      const k = 1 - b.throwing / 40;
      const tx = b.x + (monster.x - b.x) * k;
      const ty = GROUND - 80 + (monster.y - GROUND + 80) * k - Math.sin(k * Math.PI) * 120;
      ctx.fillStyle = '#e0e0f0';
      ctx.beginPath();
      ctx.ellipse(tx, ty, 14, 10, 0, 0, Math.PI * 2);
      ctx.fill();
    }
    ctx.font = 'bold 13px monospace';
    ctx.textAlign = 'center';
    drawNameTag(b.petName, b.color, b.x, GROUND - 108 - (i % 2) * 14);
  });
  butlers.forEach(b => { if (b.sayTimer > 0) drawButlerBubble(b.say, b.x, GROUND - 130); });
  [peach, mario].forEach(ch => {
    if (ch.crowned && !(victory && ch === activePlayer)) drawCrown(ch.x, ch.y - ch.drawH / 2 - 4, 1);
  });
  ctx.textAlign = 'left';
  if (butlers.length) {
    ctx.font = 'bold 14px monospace';
    ctx.fillStyle = '#fff';
    ctx.fillText('B = write a note to your butlers', 10, canvas.height - 32);
  }
  if (butlerNote.open) drawNoteBox();
}

function drawButlerBubble(text, x, y) {
  ctx.font = 'bold 15px monospace';
  const w = Math.min(560, ctx.measureText(text).width + 24);
  const bx = Math.max(10, Math.min(canvas.width - w - 10, x - w / 2));
  ctx.fillStyle = '#fff';
  ctx.strokeStyle = '#333';
  ctx.lineWidth = 2;
  ctx.beginPath();
  ctx.roundRect(bx, y - 30, w, 34, 10);
  ctx.fill();
  ctx.stroke();
  ctx.fillStyle = '#222';
  ctx.textAlign = 'center';
  ctx.fillText(text, bx + w / 2, y - 8, w - 16);
}

function drawNoteBox() {
  const cx = canvas.width / 2;
  const b = butlers[butlerNote.to];
  ctx.save();
  ctx.fillStyle = 'rgba(0,0,0,0.6)';
  ctx.fillRect(0, 0, canvas.width, canvas.height);
  ctx.fillStyle = '#fff8e0';                          // paper note
  ctx.strokeStyle = '#c0a060';
  ctx.lineWidth = 4;
  ctx.beginPath();
  ctx.roundRect(cx - 320, 240, 640, 290, 12);
  ctx.fill();
  ctx.stroke();
  ctx.textAlign = 'center';
  ctx.fillStyle = '#6a4a20';
  ctx.font = 'bold 28px monospace';
  ctx.fillText(`Dear ${b.petName},`, cx, 300);
  drawButler(b.type, cx - 250, 340, 0.9, false, Date.now() / 50);
  ctx.font = 'bold 26px monospace';
  ctx.fillStyle = '#222';
  const cursor = Math.floor(Date.now() / 400) % 2 ? '_' : ' ';
  ctx.fillText(butlerNote.text + cursor, cx, 390, 600);
  ctx.font = 'bold 14px monospace';
  ctx.fillStyle = '#8a6a40';
  ctx.fillText('Type what you want, then Enter. Esc to cancel.', cx, 450);
  if (butlers.length > 1) ctx.fillText('Arrow keys = pick which butler gets the note', cx, 475);
  ctx.fillText('Ideas: heal me, cake, star power, fight the monster, dance, night, fly', cx, 500);
  ctx.restore();
}
