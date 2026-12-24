// beat a boss on any level to pick a new pet and name it. there are 100 levels,
// so you can collect 100 pets. they all follow you around in a line.

const LAST_LEVEL = 10;

const PET_KINDS = [
  { type: 'puppy',   name: 'PUPPY',   colors: [['#c08040', 'BROWN'], ['#f0e0c0', 'CREAM'], ['#505058', 'SHADOW'], ['#e8b050', 'GOLDEN']] },
  { type: 'kitty',   name: 'KITTY',   colors: [['#ff9a30', 'ORANGE'], ['#b0b0c0', 'SILVER'], ['#383040', 'MIDNIGHT'], ['#ffc0e0', 'PINK']] },
  { type: 'dragon',  name: 'DRAGON',  colors: [['#40c060', 'BABY'], ['#e04040', 'FIRE'], ['#5080ff', 'ICE'], ['#a060e0', 'ROYAL']] },
  { type: 'bunny',   name: 'BUNNY',   colors: [['#f4f4f4', 'SNOW'], ['#b08060', 'COCOA'], ['#c0a0e0', 'LILAC']] },
  { type: 'penguin', name: 'PENGUIN', colors: [['#2a2a3a', 'LITTLE'], ['#4070c0', 'BLUE'], ['#ff70b0', 'PARTY']] },
  { type: 'owl',     name: 'OWL',     colors: [['#9a6a3a', 'WISE'], ['#e8e8f0', 'SNOWY'], ['#6050a0', 'NIGHT']] },
  { type: 'frog',    name: 'FROG',    colors: [['#50c040', 'LEAPY'], ['#40b0e0', 'POOL'], ['#ff8030', 'SUNNY']] },
  { type: 'turtle',  name: 'TURTLE',  colors: [['#4a8a3a', 'MOSSY'], ['#c07030', 'DESERT'], ['#30a0a0', 'SEA']] },
  { type: 'unicorn', name: 'UNICORN', colors: [['#ffffff', 'SPARKLE'], ['#ffd0f0', 'BLUSH'], ['#d0e8ff', 'SKY']] },
];
const FLYING_PETS = ['dragon', 'owl'];

// each forest level gets its own place, colors and boss
const LEVEL_THEMES = [
  { place: 'THE PET FOREST',  sky: '#1f5a3a', ground: '#3fa040', dirt: '#3a2512' },
  { place: 'SUNSET MEADOW',   sky: '#d0703a', ground: '#7aa040', dirt: '#5a3518' },
  { place: 'MOONLIT WOODS',   sky: '#141a3a', ground: '#2a5a3a', dirt: '#1a1208', stars: true },
  { place: 'CANDY GROVE',     sky: '#f08ac0', ground: '#ff9ad0', dirt: '#8a3a60' },
  { place: 'SNOWY PINES',     sky: '#8ab0d8', ground: '#f0f6ff', dirt: '#8090a0' },
  { place: 'DESERT OASIS',    sky: '#f0b050', ground: '#e0c070', dirt: '#a07030' },
  { place: 'CRYSTAL CAVE',    sky: '#2a1a4a', ground: '#7a5ac0', dirt: '#1a1030', stars: true },
  { place: 'OCEAN SHORE',     sky: '#40a0e0', ground: '#f0e0a0', dirt: '#3070a0' },
];
const LEVEL_BOSSES = [
  { name: 'MUSHROOM MONSTER', body: '#7a2a1a', belly: '#e8d8b0' },
  { name: 'THORN TROLL',      body: '#3a5a20', belly: '#a0c070' },
  { name: 'GOO GOBLIN',       body: '#40a040', belly: '#c0ff80' },
  { name: 'STORM OGRE',       body: '#304070', belly: '#90a0d0' },
  { name: 'ROCK GIANT',       body: '#606060', belly: '#a0a0a0' },
  { name: 'SPIKY SLIME',      body: '#a02080', belly: '#ff80d0' },
  { name: 'GLOOM GHOST',      body: '#404050', belly: '#d0d0e0' },
  { name: 'BRAMBLE BEAR',     body: '#5a3a1a', belly: '#c09060' },
  { name: 'FROST FIEND',      body: '#3080b0', belly: '#d0f0ff' },
  { name: 'SAND SERPENT',     body: '#b08030', belly: '#f0d890' },
];

let petLevel = 3;  // level 1 is the castle, level 2 the black hole, then the forest levels
const pets = [];
let partner = null;
let finalBattle = false;
const partnerShots = [];
// after you pick a partner, the two of you fight this giant boss
const HUGE_MONSTER = {
  name: 'THE HUGE MONSTER', health: 60, speed: 1.2, jumpChance: 0.003,
  attackEvery: 90, orbs: 5, orbSpeed: 4, scale: 2.5,
  body: '#300a3a', belly: '#7a2a8a', orb: 'shadow',
};
// mode is 'pet' or 'partner'; after the last level you pick a huge pet, then a partner
const petPicker = { open: false, mode: 'pet', sel: 1, naming: false, name: '', offers: [], chosen: null };
const PARTNERS = [
  { partner: true, type: 'knight', name: 'KNIGHT', color: '#c0c8d8' },
  { partner: true, type: 'wizard', name: 'WIZARD', color: '#a070ff' },
  { partner: true, type: 'fairy',  name: 'FAIRY',  color: '#ff80c0' },
];
const petAlbum = { open: false };
// 3 big cards in a row, or 5 smaller cards per row when there are lots to pick from
function pickerCards(n) {
  if (n <= 3) return [...Array(n)].map((_, i) => ({ x: 340 + i * 260, y: 420, w: 220, h: 280 }));
  return [...Array(n)].map((_, i) => ({ x: 150 + (i % 5) * 225, y: 400 + Math.floor(i / 5) * 235, w: 205, h: 220 }));
}

function makePetLevel(n) {
  const theme = LEVEL_THEMES[(n - 3) % LEVEL_THEMES.length];
  const boss = LEVEL_BOSSES[(n - 3) % LEVEL_BOSSES.length];
  // bosses get harder the closer you are to the last level
  const d = n * 100 / LAST_LEVEL;
  Object.assign(SCENES[FOREST_INDEX], {
    name: `LEVEL ${n}: ${theme.place}`,
    skyColor: theme.sky, groundColor: theme.ground, dirtColor: theme.dirt, stars: !!theme.stars,
    fireRain: Math.min(0.03, 0.012 + d * 0.0002),
    boss: {
      name: boss.name, body: boss.body, belly: boss.belly, orb: 'mushroom',
      health: Math.min(40, 10 + Math.floor(d / 4)),
      speed: Math.min(2.8, 1.3 + d * 0.015),
      jumpChance: Math.min(0.015, 0.005 + d * 0.0001),
      attackEvery: Math.max(60, 130 - d),
      orbs: Math.min(4, 2 + Math.floor(d / 25)),
      orbSpeed: Math.min(5.5, 3.5 + d * 0.02),
    },
  });
}

// how many levels are still ahead, like "97 LEVELS LEFT!"
function levelsLeftText(idx = currentSceneIndex) {
  const s = SCENES[idx];
  const n = s.forest ? petLevel : s.interior ? (s.space ? 2 : 1) : 0;
  if (!n) return '';
  const left = LAST_LEVEL - n;
  return left === 0 ? 'LAST LEVEL!' : `${left} LEVEL${left === 1 ? '' : 'S'} LEFT!`;
}

function shade(hex, amt) {
  const n = parseInt(hex.slice(1), 16);
  const f = v => Math.max(0, Math.min(255, Math.round(v + 255 * amt)));
  return `rgb(${f(n >> 16)},${f((n >> 8) & 255)},${f(n & 255)})`;
}

// three random pets to choose from, trying not to repeat ones you already have
function rollOffers() {
  const all = PET_KINDS.flatMap(k => k.colors.map(([color, adj]) => ({ type: k.type, name: `${adj} ${k.name}`, color })));
  const fresh = all.filter(o => !pets.some(p => p.name === o.name));
  const pool = fresh.length >= 3 ? fresh : all;
  const offers = [];
  while (offers.length < 3) {
    const o = pool[Math.floor(Math.random() * pool.length)];
    if (!offers.some(x => x.type === o.type)) offers.push(o);
  }
  return offers;
}

function isLastLevel() {
  return SCENES[currentSceneIndex].forest && petLevel >= LAST_LEVEL;
}

function openPetPicker(mode = 'pet') {
  petPicker.open = true;
  petPicker.mode = mode;
  petPicker.sel = 0;
  petPicker.naming = false;
  petPicker.name = '';
  if (mode === 'partner') petPicker.offers = PARTNERS;
  else if (mode === 'butler') petPicker.offers = butlerOffers();
  else if (mode === 'boyfriend') petPicker.offers = BOYFRIENDS;
  else if (isLastLevel()) petPicker.offers = rollOffers().map(o => ({ ...o, name: `HUGE ${o.name}`, huge: true }));
  else petPicker.offers = rollOffers();
}

function choosePet(i) {
  petPicker.chosen = petPicker.offers[i];
  petPicker.naming = true;
  petPicker.name = '';
}

function addPet(offer, petName) {
  const p = activePlayer;
  pets.push({ ...offer, petName, x: p.x - 70, y: GROUND, t: Math.random() * 100, facingLeft: false });
}

function placePets() {
  pets.forEach(pt => { pt.x = activePlayer.x - 70; pt.y = GROUND; });
}

// what happens after you name your new pet depends on which level you just beat
function afterPetNamed() {
  const scene = SCENES[currentSceneIndex];
  if (scene.next !== undefined) {
    blackHole.open = true;
    blackHole.r = 0;
    blackHole.sucking = 0;
    showBanner('A BLACK HOLE OPENED! JUMP IN!', '#9a70ff', 240);
    return;
  }
  if (isLastLevel()) {
    openPetPicker('partner');
    return;
  }
  if (scene.forest) petLevel++;
  makePetLevel(petLevel);
  victory = false;
  hearts = MAX_HEARTS;
  restartScene(FOREST_INDEX);
  placePets();
  showBanner(`${SCENES[FOREST_INDEX].name} - ${levelsLeftText()}`, '#7dff8a', 260);
}

// type a name, then Enter
function namePetKey(key) {
  if (key === 'Enter') {
    const chosen = petPicker.chosen;
    const name = petPicker.name.trim() || chosen.name;
    petPicker.open = false;
    petPicker.naming = false;
    if (chosen.partner) {
      partner = { ...chosen, petName: name, x: activePlayer.x + 70, y: GROUND, t: 0, facingLeft: false, cool: 120, charge: 0, slash: 0 };
      startFinalBattle();
      return;
    }
    // you pick your boyfriend after the first level
    if (chosen.bf) {
      boyfriend = { ...chosen, petName: name, x: activePlayer.x + 45, t: 0, facingLeft: true, flower: 0 };
      afterPetNamed();
      return;
    }
    // every round you get a pet, then a butler
    if (chosen.butler) {
      addButler(chosen, name);
      butlerSay(butlers[butlers.length - 1], 'At your service! Press B to write me a note.');
      if (!boyfriend) openPetPicker('boyfriend');
      else afterPetNamed();
      return;
    }
    addPet(chosen, name);
    if (butlerOffers().length) openPetPicker('butler');
    else afterPetNamed();
  } else if (key === 'Backspace') {
    petPicker.name = petPicker.name.slice(0, -1);
  } else if (key.length === 1 && /[a-zA-Z0-9 ]/.test(key) && petPicker.name.length < 12) {
    petPicker.name += key.toUpperCase();
  }
}

function petPickerKey(key) {
  if (petPicker.naming) return namePetKey(key);
  const n = petPicker.offers.length;
  if (key === 'ArrowLeft')  petPicker.sel = (petPicker.sel + n - 1) % n;
  if (key === 'ArrowRight') petPicker.sel = (petPicker.sel + 1) % n;
  if (key === 'ArrowUp' && petPicker.sel >= 5) petPicker.sel -= 5;
  if (key === 'ArrowDown' && petPicker.sel + 5 < n) petPicker.sel += 5;
  if (key === 'Enter' || key === ' ') choosePet(petPicker.sel);
  const num = key === '0' ? 10 : Number(key);
  if (num >= 1 && num <= n) choosePet(num - 1);
}

function petPickerClick(cx, cy) {
  if (petPicker.naming) return;
  pickerCards(petPicker.offers.length).forEach((c, i) => {
    if (Math.abs(cx - c.x) < c.w / 2 && Math.abs(cy - c.y) < c.h / 2) choosePet(i);
  });
}

function startFinalBattle() {
  finalBattle = true;
  victory = false;
  hearts = MAX_HEARTS;
  partnerShots.length = 0;
  spawnMonster();
  showBanner(`YOU AND ${partner.petName} MUST BEAT THE HUGE MONSTER!`, '#ff5090', 260);
}

// partner powers: knight charges with a sword, wizard shoots magic, fairy shoots stars and heals you
function partnerPowers() {
  if (partner.slash > 0) partner.slash--;
  if (!monster.active || monster.appear < 60) return;
  const towardMonster = Math.sign(monster.x - partner.x) || 1;

  if (partner.charge > 0) {
    partner.charge--;
    partner.x += towardMonster * 12;
    partner.facingLeft = towardMonster < 0;
    if (Math.abs(monster.x - partner.x) < monster.w / 2 + 30) {
      hitMonster(2, partner.x);
      partner.slash = 15;
      partner.charge = 0;
    }
    return;
  }
  if (--partner.cool > 0) return;

  if (partner.type === 'knight') {
    partner.charge = 50;
    partner.cool = 150;
  } else {
    const sx = partner.x, sy = partner.y - 70;
    const a = Math.atan2(monster.y - sy, monster.x - sx);
    partnerShots.push({ x: sx, y: sy, vx: Math.cos(a) * 9, vy: Math.sin(a) * 9, kind: partner.type, t: 0 });
    partner.cool = partner.type === 'wizard' ? 80 : 100;
    partner.slash = 10;
  }
  if (partner.type === 'fairy' && partner.t % 3 === 0 && hearts < MAX_HEARTS) {
    hearts = Math.min(MAX_HEARTS, hearts + 3);
    showBanner(`${partner.petName} HEALED YOU! +3`, '#ff80c0', 80);
  }
}

function updatePartnerShots() {
  for (let i = partnerShots.length - 1; i >= 0; i--) {
    const sh = partnerShots[i];
    sh.x += sh.vx;
    sh.y += sh.vy;
    sh.t++;
    const hit = monster.active && Math.abs(sh.x - monster.x) < monster.w / 2 && Math.abs(sh.y - monster.y) < monster.h / 2;
    if (hit) hitMonster(1, sh.x);
    if (hit || sh.t > 200) partnerShots.splice(i, 1);
  }
}

function updatePartner() {
  if (!partner) return;
  const p = activePlayer;
  partner.t++;
  updatePartnerShots();
  partnerPowers();
  if (partner.charge > 0) return;
  const dx = p.x + (p.facingLeft ? -70 : 70) - partner.x;
  partner.x += dx * 0.08;
  partner.facingLeft = monster.active ? monster.x < partner.x : p.facingLeft;
  const floor = partner.type === 'fairy' ? p.y - 20 + Math.sin(partner.t * 0.08) * 10
    : !p.jumping ? p.y + p.drawH / 2 : GROUND;
  partner.y += (floor - partner.y) * 0.2;
}

// pets walk in a line: the first follows you, each other one follows the pet ahead
function updatePet() {
  updatePartner();
  const p = activePlayer;
  const gap = pets.length > 10 ? Math.max(12, 500 / pets.length) : 50;
  // the huge pet walks right behind you
  const line = [...pets.filter(pt => pt.huge), ...pets.filter(pt => !pt.huge)];
  line.forEach((pt, i) => {
    const lead = i === 0 ? p : line[i - 1];
    pt.t++;
    const targetX = Math.max(20, Math.min(canvas.width - 20,
      lead.x + (p.facingLeft ? 1 : -1) * (i === 0 ? (pt.huge ? 110 : 70) : line[i - 1].huge ? 110 : gap)));
    const dx = targetX - pt.x;
    pt.x += dx * 0.08;
    if (Math.abs(dx) > 2) pt.facingLeft = dx < 0;

    if (FLYING_PETS.includes(pt.type)) {
      pt.y += (p.y - 50 + Math.sin(pt.t * 0.1) * 8 - pt.y) * 0.1;
    } else {
      const floor = i === 0 && !p.jumping ? p.y + p.drawH / 2 : GROUND;
      const hop = Math.abs(dx) > 6 ? Math.abs(Math.sin(pt.t * 0.25)) * 10 : 0;
      pt.y += (floor - hop - pt.y) * 0.3;
    }
  });
}

function drawPet(type, x, y, s, facingLeft, t, c) {
  const dark = shade(c, -0.3);
  ctx.save();
  ctx.translate(x, y);
  ctx.scale(facingLeft ? -s : s, s);
  ctx.lineCap = 'round';

  if (type === 'puppy') {
    ctx.fillStyle = c;
    ctx.beginPath();
    ctx.ellipse(0, -14, 18, 11, 0, 0, Math.PI * 2);   // body
    ctx.ellipse(16, -26, 11, 10, 0, 0, Math.PI * 2);  // head
    ctx.fill();
    ctx.fillStyle = dark;
    ctx.beginPath();
    ctx.ellipse(10, -24, 4, 9, 0.3, 0, Math.PI * 2);  // floppy ear
    ctx.fill();
    ctx.fillRect(-14, -6, 5, 8);                      // legs
    ctx.fillRect(8, -6, 5, 8);
    ctx.strokeStyle = c;
    ctx.lineWidth = 4;
    ctx.beginPath();                                   // wagging tail
    ctx.moveTo(-17, -18);
    ctx.lineTo(-26, -28 + Math.sin(t * 0.4) * 5);
    ctx.stroke();
    ctx.fillStyle = '#000';
    ctx.beginPath();
    ctx.arc(26, -25, 3, 0, Math.PI * 2);              // nose
    ctx.arc(19, -29, 2, 0, Math.PI * 2);              // eye
    ctx.fill();
  } else if (type === 'kitty') {
    ctx.fillStyle = c;
    ctx.beginPath();
    ctx.ellipse(0, -13, 16, 10, 0, 0, Math.PI * 2);
    ctx.ellipse(15, -25, 10, 9, 0, 0, Math.PI * 2);
    ctx.fill();
    ctx.beginPath();                                   // pointy ears
    ctx.moveTo(8, -31); ctx.lineTo(10, -42); ctx.lineTo(15, -33);
    ctx.moveTo(16, -33); ctx.lineTo(22, -41); ctx.lineTo(23, -29);
    ctx.fill();
    ctx.fillRect(-12, -6, 4, 7);
    ctx.fillRect(7, -6, 4, 7);
    ctx.strokeStyle = c;
    ctx.lineWidth = 4;
    ctx.beginPath();                                   // curly tail
    ctx.moveTo(-15, -15);
    ctx.quadraticCurveTo(-28, -20, -24, -34 + Math.sin(t * 0.15) * 3);
    ctx.stroke();
    ctx.strokeStyle = dark;
    ctx.lineWidth = 2;
    ctx.beginPath();                                   // stripes
    ctx.moveTo(-6, -22); ctx.lineTo(-4, -14);
    ctx.moveTo(2, -22); ctx.lineTo(4, -14);
    ctx.stroke();
    ctx.fillStyle = '#2a8a2a';
    ctx.beginPath();
    ctx.arc(19, -27, 2.5, 0, Math.PI * 2);
    ctx.fill();
  } else if (type === 'dragon') {
    const flap = Math.sin(t * 0.3) * 8;
    ctx.fillStyle = shade(c, 0.25);
    ctx.beginPath();                                   // wings
    ctx.moveTo(-2, -16); ctx.lineTo(-16, -34 - flap); ctx.lineTo(8, -20);
    ctx.fill();
    ctx.fillStyle = c;
    ctx.beginPath();
    ctx.ellipse(0, -12, 15, 10, 0, 0, Math.PI * 2);
    ctx.ellipse(15, -22, 10, 8, 0.2, 0, Math.PI * 2);
    ctx.fill();
    ctx.fillStyle = '#ffe080';
    ctx.beginPath();
    ctx.ellipse(1, -9, 9, 5, 0, 0, Math.PI * 2);      // belly
    ctx.fill();
    ctx.strokeStyle = c;
    ctx.lineWidth = 4;
    ctx.beginPath();
    ctx.moveTo(-14, -12);
    ctx.quadraticCurveTo(-24, -6, -28, -14);
    ctx.stroke();
    ctx.fillStyle = '#fff';
    ctx.beginPath();
    ctx.moveTo(12, -29); ctx.lineTo(11, -37); ctx.lineTo(16, -30); // little horn
    ctx.fill();
    ctx.fillStyle = '#000';
    ctx.beginPath();
    ctx.arc(19, -24, 2.5, 0, Math.PI * 2);
    ctx.fill();
  } else if (type === 'bunny') {
    const wiggle = Math.sin(t * 0.2) * 0.1;
    ctx.fillStyle = c;
    ctx.beginPath();
    ctx.ellipse(0, -12, 15, 11, 0, 0, Math.PI * 2);
    ctx.ellipse(13, -24, 9, 8, 0, 0, Math.PI * 2);
    ctx.ellipse(9, -40, 3.5, 11, -0.15 + wiggle, 0, Math.PI * 2);  // long ears
    ctx.ellipse(16, -40, 3.5, 11, 0.15 - wiggle, 0, Math.PI * 2);
    ctx.fill();
    ctx.fillStyle = '#ffb0c0';
    ctx.beginPath();
    ctx.ellipse(16, -40, 1.5, 7, 0.15 - wiggle, 0, Math.PI * 2);
    ctx.fill();
    ctx.fillStyle = '#fff';
    ctx.beginPath();
    ctx.arc(-15, -14, 5, 0, Math.PI * 2);             // cotton tail
    ctx.fill();
    ctx.fillStyle = '#000';
    ctx.beginPath();
    ctx.arc(17, -26, 2, 0, Math.PI * 2);
    ctx.fill();
    ctx.fillStyle = '#ff7090';
    ctx.beginPath();
    ctx.arc(22, -23, 1.8, 0, Math.PI * 2);
    ctx.fill();
  } else if (type === 'penguin') {
    const waddle = Math.sin(t * 0.25) * 0.08;
    ctx.rotate(waddle);
    ctx.fillStyle = '#ff9a20';
    ctx.fillRect(-9, -4, 7, 4);                        // feet
    ctx.fillRect(3, -4, 7, 4);
    ctx.fillStyle = c;
    ctx.beginPath();
    ctx.ellipse(0, -20, 14, 19, 0, 0, Math.PI * 2);
    ctx.fill();
    ctx.fillStyle = '#fff';
    ctx.beginPath();
    ctx.ellipse(3, -17, 9, 14, 0, 0, Math.PI * 2);    // belly
    ctx.fill();
    ctx.fillStyle = '#ff9a20';
    ctx.beginPath();
    ctx.moveTo(10, -31); ctx.lineTo(19, -29); ctx.lineTo(10, -27);  // beak
    ctx.fill();
    ctx.fillStyle = '#000';
    ctx.beginPath();
    ctx.arc(6, -32, 2, 0, Math.PI * 2);
    ctx.fill();
  } else if (type === 'owl') {
    const flap = Math.sin(t * 0.35) * 0.5;
    ctx.fillStyle = dark;
    ctx.beginPath();
    ctx.ellipse(-12, -18, 6, 12, -0.5 - flap, 0, Math.PI * 2);  // wings
    ctx.ellipse(12, -18, 6, 12, 0.5 + flap, 0, Math.PI * 2);
    ctx.fill();
    ctx.fillStyle = c;
    ctx.beginPath();
    ctx.ellipse(0, -20, 13, 16, 0, 0, Math.PI * 2);
    ctx.moveTo(-10, -32); ctx.lineTo(-11, -42); ctx.lineTo(-3, -34);  // ear tufts
    ctx.moveTo(10, -32); ctx.lineTo(11, -42); ctx.lineTo(3, -34);
    ctx.fill();
    ctx.fillStyle = '#fff';
    ctx.beginPath();
    ctx.arc(-5, -26, 5, 0, Math.PI * 2);
    ctx.arc(5, -26, 5, 0, Math.PI * 2);
    ctx.fill();
    ctx.fillStyle = '#000';
    ctx.beginPath();
    ctx.arc(-4, -26, 2.5, 0, Math.PI * 2);
    ctx.arc(6, -26, 2.5, 0, Math.PI * 2);
    ctx.fill();
    ctx.fillStyle = '#ffb020';
    ctx.beginPath();
    ctx.moveTo(-2, -22); ctx.lineTo(2, -22); ctx.lineTo(0, -17);
    ctx.fill();
  } else if (type === 'frog') {
    ctx.fillStyle = c;
    ctx.beginPath();
    ctx.ellipse(0, -10, 17, 10, 0, 0, Math.PI * 2);
    ctx.arc(-6, -20, 6, 0, Math.PI * 2);              // eye bumps
    ctx.arc(8, -20, 6, 0, Math.PI * 2);
    ctx.fill();
    ctx.fillStyle = dark;
    ctx.beginPath();
    ctx.ellipse(-13, -3, 7, 3, 0, 0, Math.PI * 2);    // back legs
    ctx.ellipse(13, -3, 7, 3, 0, 0, Math.PI * 2);
    ctx.fill();
    ctx.fillStyle = '#fff';
    ctx.beginPath();
    ctx.arc(-6, -21, 4, 0, Math.PI * 2);
    ctx.arc(8, -21, 4, 0, Math.PI * 2);
    ctx.fill();
    ctx.fillStyle = '#000';
    ctx.beginPath();
    ctx.arc(-5, -21, 2, 0, Math.PI * 2);
    ctx.arc(9, -21, 2, 0, Math.PI * 2);
    ctx.fill();
    ctx.strokeStyle = '#000';
    ctx.lineWidth = 1.5;
    ctx.beginPath();                                   // smile
    ctx.arc(2, -12, 8, 0.2, Math.PI - 0.2);
    ctx.stroke();
  } else if (type === 'turtle') {
    ctx.fillStyle = '#90c070';
    ctx.beginPath();
    ctx.ellipse(20, -12, 7, 6, 0, 0, Math.PI * 2);    // head
    ctx.fill();
    const step = Math.sin(t * 0.2) * 2;
    ctx.fillRect(-14 + step, -6, 6, 6);                // legs
    ctx.fillRect(8 - step, -6, 6, 6);
    ctx.fillStyle = c;
    ctx.beginPath();
    ctx.ellipse(0, -8, 18, 14, 0, Math.PI, 0);         // shell
    ctx.fill();
    ctx.strokeStyle = dark;
    ctx.lineWidth = 2;
    ctx.beginPath();
    ctx.moveTo(-8, -8); ctx.lineTo(-4, -18); ctx.lineTo(4, -18); ctx.lineTo(8, -8);
    ctx.stroke();
    ctx.fillStyle = '#000';
    ctx.beginPath();
    ctx.arc(23, -13, 1.8, 0, Math.PI * 2);
    ctx.fill();
  } else if (type === 'unicorn') {
    ctx.fillStyle = shade(c, -0.1);
    ctx.fillRect(-14, -10, 5, 10);                     // legs
    ctx.fillRect(9, -10, 5, 10);
    ctx.fillStyle = c;
    ctx.beginPath();
    ctx.ellipse(0, -18, 18, 10, 0, 0, Math.PI * 2);
    ctx.ellipse(18, -32, 7, 11, 0.6, 0, Math.PI * 2); // neck + head
    ctx.fill();
    ctx.fillStyle = '#ffd030';
    ctx.beginPath();
    ctx.moveTo(19, -42); ctx.lineTo(27, -55); ctx.lineTo(23, -40);  // horn
    ctx.fill();
    ['#ff6080', '#ffb040', '#60c0ff', '#a070ff'].forEach((m, i) => {
      ctx.strokeStyle = m;
      ctx.lineWidth = 3;
      ctx.beginPath();                                 // rainbow mane and tail
      ctx.moveTo(12, -40 + i * 4);
      ctx.lineTo(6, -34 + i * 4);
      ctx.moveTo(-17, -20 + i * 2);
      ctx.lineTo(-26, -14 + i * 3 + Math.sin(t * 0.2 + i) * 2);
      ctx.stroke();
    });
    ctx.fillStyle = '#000';
    ctx.beginPath();
    ctx.arc(21, -35, 2, 0, Math.PI * 2);
    ctx.fill();
  }
  ctx.restore();
}

function drawCurrentPet() {
  ctx.font = 'bold 13px monospace';
  ctx.textAlign = 'center';
  // draw the far ones first so your newest pets are on top
  for (let i = pets.length - 1; i >= 0; i--) {
    const pt = pets[i];
    const s = pt.huge ? 3 : 1.1;
    drawPet(pt.type, pt.x, pt.y, s, pt.facingLeft, pt.t, pt.color);
    if (i < 5 || pt.huge) drawNameTag(pt.petName, pt.color, pt.x, pt.y - 47 * s);
  }
  if (partner) {
    drawPartner(partner.type, partner.x, partner.y, 1, partner.facingLeft, partner.t);
    if (partner.slash > 0) drawPartnerFlash();
    partnerShots.forEach(drawPartnerShot);
    drawNameTag(partner.petName, partner.color, partner.x, partner.y - 95);
  }
  ctx.textAlign = 'left';
  if (pets.length) {
    ctx.font = 'bold 14px monospace';
    ctx.fillStyle = '#fff';
    ctx.fillText(`PETS: ${pets.length}/${LAST_LEVEL}  (P = pet book${boyfriend ? ', K = kiss' : ''})`, 10, canvas.height - 12);
  }
}

function drawPartnerFlash() {
  ctx.save();
  ctx.globalAlpha = partner.slash / 15;
  ctx.strokeStyle = partner.type === 'knight' ? '#fff' : partner.color;
  ctx.lineWidth = 6;
  ctx.beginPath();
  const dir = partner.facingLeft ? -1 : 1;
  if (partner.type === 'knight') ctx.arc(partner.x + dir * 20, partner.y - 50, 45, -1.2, 1.2);
  else ctx.arc(partner.x, partner.y - 70, 20 + (10 - partner.slash) * 3, 0, Math.PI * 2);
  ctx.stroke();
  ctx.restore();
}

function drawPartnerShot(sh) {
  ctx.save();
  ctx.translate(sh.x, sh.y);
  ctx.shadowColor = sh.kind === 'wizard' ? '#a070ff' : '#ffe060';
  ctx.shadowBlur = 16;
  ctx.fillStyle = sh.kind === 'wizard' ? `hsl(${(sh.t * 12) % 360}, 90%, 70%)` : '#fff6a0';
  ctx.beginPath();
  if (sh.kind === 'wizard') ctx.arc(0, 0, 10, 0, Math.PI * 2);
  else for (let k = 0; k < 10; k++) {
    const r = k % 2 ? 5 : 12, a = k * Math.PI / 5 + sh.t * 0.2;
    ctx.lineTo(Math.cos(a) * r, Math.sin(a) * r);
  }
  ctx.fill();
  ctx.restore();
}

function drawNameTag(text, color, x, y) {
  ctx.fillStyle = 'rgba(0,0,0,0.6)';
  ctx.fillText(text, x + 1, y + 1);
  ctx.fillStyle = color;
  ctx.fillText(text, x, y);
}

// pick-screen picture of a pet or a partner
function drawPickItem(o, x, y, s, t) {
  if (o.partner) drawPartner(o.type, x, y + 20, s * 0.8, false, t);
  else if (o.butler) drawButler(o.type, x, y + 20, s * 0.8, false, t);
  else if (o.bf) drawBoyfriend(o.type, x, y + 20, s * 0.75, false, t);
  else drawPet(o.type, x, y, s, false, t, o.color);
}

function drawPartner(type, x, y, s, facingLeft, t) {
  const step = Math.sin(t * 0.2) * 3;
  ctx.save();
  ctx.translate(x, y);
  ctx.scale(facingLeft ? -s : s, s);
  ctx.lineCap = 'round';

  if (type === 'fairy') {
    const flap = Math.sin(t * 0.5) * 0.3;
    ctx.fillStyle = 'rgba(200,240,255,0.7)';
    ctx.beginPath();                                   // wings
    ctx.ellipse(-14, -52, 9, 20, -0.6 - flap, 0, Math.PI * 2);
    ctx.ellipse(-8, -40, 6, 13, -1.2 - flap, 0, Math.PI * 2);
    ctx.fill();
  }

  // legs
  ctx.strokeStyle = type === 'knight' ? '#8a92a8' : '#3a2a4a';
  ctx.lineWidth = 6;
  ctx.beginPath();
  ctx.moveTo(-5, -22); ctx.lineTo(-5 + step, 0);
  ctx.moveTo(5, -22); ctx.lineTo(5 - step, 0);
  ctx.stroke();

  // body
  ctx.fillStyle = type === 'knight' ? '#c0c8d8' : type === 'wizard' ? '#6a40c0' : '#ff80c0';
  ctx.beginPath();
  if (type === 'knight') ctx.roundRect(-13, -54, 26, 34, 6);
  else { ctx.moveTo(-6, -54); ctx.lineTo(6, -54); ctx.lineTo(type === 'wizard' ? 16 : 14, -16); ctx.lineTo(type === 'wizard' ? -16 : -14, -16); }
  ctx.fill();

  // head
  ctx.fillStyle = '#f5c8a0';
  ctx.beginPath();
  ctx.arc(0, -64, 11, 0, Math.PI * 2);
  ctx.fill();
  ctx.fillStyle = '#000';
  ctx.beginPath();
  ctx.arc(5, -66, 1.8, 0, Math.PI * 2);
  ctx.fill();
  ctx.strokeStyle = '#000';
  ctx.lineWidth = 1.5;
  ctx.beginPath();
  ctx.arc(4, -62, 4, 0.3, Math.PI - 0.8);
  ctx.stroke();

  if (type === 'knight') {
    ctx.fillStyle = '#9aa2b8';
    ctx.beginPath();                                   // helmet
    ctx.arc(0, -66, 12, Math.PI, 0);
    ctx.fill();
    ctx.strokeStyle = '#e03040';
    ctx.lineWidth = 5;
    ctx.beginPath();                                   // plume
    ctx.moveTo(0, -78);
    ctx.quadraticCurveTo(-10, -92, -20, -84 + Math.sin(t * 0.2) * 2);
    ctx.stroke();
    ctx.strokeStyle = '#e8e8f0';
    ctx.lineWidth = 4;
    ctx.beginPath();                                   // sword
    ctx.moveTo(14, -36); ctx.lineTo(30, -66);
    ctx.stroke();
    ctx.strokeStyle = '#c09020';
    ctx.beginPath();
    ctx.moveTo(10, -42); ctx.lineTo(20, -36);
    ctx.stroke();
  } else if (type === 'wizard') {
    ctx.fillStyle = '#5030a0';
    ctx.beginPath();                                   // pointy hat
    ctx.moveTo(-15, -70); ctx.lineTo(15, -70); ctx.lineTo(-4, -104);
    ctx.fill();
    ctx.fillStyle = '#ffe060';
    ctx.beginPath();
    ctx.arc(-2, -84, 3, 0, Math.PI * 2);
    ctx.fill();
    ctx.fillStyle = '#eee';
    ctx.beginPath();                                   // beard
    ctx.moveTo(-6, -58); ctx.lineTo(10, -58); ctx.lineTo(3, -40);
    ctx.fill();
    ctx.strokeStyle = '#7a4a20';
    ctx.lineWidth = 4;
    ctx.beginPath();                                   // staff
    ctx.moveTo(20, 0); ctx.lineTo(20, -80);
    ctx.stroke();
    ctx.fillStyle = `hsl(${(t * 4) % 360}, 90%, 65%)`;
    ctx.beginPath();
    ctx.arc(20, -84, 6, 0, Math.PI * 2);
    ctx.fill();
  } else {
    ctx.fillStyle = '#ffd040';
    ctx.beginPath();                                   // hair
    ctx.arc(-3, -68, 11, Math.PI * 0.8, Math.PI * 2.1);
    ctx.fill();
    ctx.strokeStyle = '#fff';
    ctx.lineWidth = 2;
    ctx.beginPath();                                   // wand
    ctx.moveTo(12, -40); ctx.lineTo(24, -58);
    ctx.stroke();
    ctx.fillStyle = '#fff6a0';
    ctx.beginPath();
    for (let k = 0; k < 10; k++) {                     // star tip
      const r = k % 2 ? 3 : 7, a = k * Math.PI / 5 + t * 0.05;
      ctx.lineTo(24 + Math.cos(a) * r, -60 + Math.sin(a) * r);
    }
    ctx.fill();
  }
  ctx.restore();
}

function drawNamePet() {
  const t = Date.now() / 50;
  const cx = canvas.width / 2;
  const pt = petPicker.chosen;
  ctx.fillStyle = '#ffd700';
  ctx.font = 'bold 40px monospace';
  ctx.fillText(`NAME YOUR ${pt.name}!`, cx, 200);
  ctx.font = 'bold 16px monospace';
  ctx.fillStyle = '#fff';
  ctx.fillText('Type a name, then press Enter', cx, 240);

  drawPickItem(pt, cx, 450, pt.huge ? 4.2 : 3.2, t);

  ctx.fillStyle = 'rgba(255,255,255,0.15)';
  ctx.strokeStyle = pt.color;
  ctx.lineWidth = 4;
  ctx.beginPath();
  ctx.roundRect(cx - 220, 500, 440, 70, 14);
  ctx.fill();
  ctx.stroke();
  const cursor = Math.floor(Date.now() / 400) % 2 ? '_' : ' ';
  ctx.fillStyle = pt.color;
  ctx.font = 'bold 36px monospace';
  ctx.fillText(petPicker.name + cursor, cx, 536);
}

function drawPetPicker() {
  if (petAlbum.open) drawPetAlbum();
  if (!petPicker.open) return;
  const t = Date.now() / 50;
  ctx.save();
  ctx.fillStyle = 'rgba(0,0,0,0.7)';
  ctx.fillRect(0, 0, canvas.width, canvas.height);

  ctx.textAlign = 'center';
  ctx.textBaseline = 'middle';
  if (petPicker.naming) {
    drawNamePet();
    ctx.restore();
    return;
  }
  ctx.fillStyle = '#ffd700';
  ctx.font = 'bold 40px monospace';
  const title = petPicker.mode === 'partner' ? 'PICK YOUR PARTNER!'
    : petPicker.mode === 'boyfriend' ? 'PICK YOUR BOYFRIEND!'
    : petPicker.mode === 'butler' ? `PICK BUTLER #${butlers.length + 1}!`
    : isLastLevel() ? 'PICK YOUR HUGE PET!' : `PICK PET #${pets.length + 1}!`;
  ctx.fillText(title, canvas.width / 2, 200);
  ctx.font = 'bold 16px monospace';
  ctx.fillStyle = '#fff';
  ctx.fillText('Arrow keys + Enter, press a number, or click one', canvas.width / 2, 240);

  const cards = pickerCards(petPicker.offers.length);
  const small = cards.length > 3;
  petPicker.offers.forEach((p, i) => {
    const c = cards[i];
    const picked = i === petPicker.sel;
    ctx.fillStyle = picked ? 'rgba(255,255,255,0.22)' : 'rgba(255,255,255,0.08)';
    ctx.strokeStyle = picked ? p.color : 'rgba(255,255,255,0.3)';
    ctx.lineWidth = picked ? 5 : 2;
    ctx.beginPath();
    ctx.roundRect(c.x - c.w / 2, c.y - c.h / 2, c.w, c.h, 16);
    ctx.fill();
    ctx.stroke();

    drawPickItem(p, c.x, c.y + (small ? 30 : 40), small ? 1.6 : 2.6, t);

    ctx.fillStyle = p.color;
    ctx.font = small ? 'bold 15px monospace' : 'bold 18px monospace';
    ctx.fillText(`${(i + 1) % 10}. ${p.name}`, c.x, c.y + (small ? 92 : 100));
  });
  ctx.restore();
}

// press P to see every pet you've collected
function drawPetAlbum() {
  const t = Date.now() / 50;
  ctx.save();
  ctx.fillStyle = 'rgba(10,10,30,0.92)';
  ctx.fillRect(0, 0, canvas.width, canvas.height);
  ctx.textAlign = 'center';
  ctx.textBaseline = 'middle';
  ctx.fillStyle = '#ffd700';
  ctx.font = 'bold 30px monospace';
  ctx.fillText(`PET BOOK: ${pets.length} / ${LAST_LEVEL}`, canvas.width / 2, 34);
  ctx.font = 'bold 13px monospace';
  ctx.fillStyle = '#aaa';
  ctx.fillText('press P to close', canvas.width / 2, 62);

  const cols = LAST_LEVEL > 10 ? 10 : 5;
  const cw = canvas.width / cols, ch = (canvas.height - 90) / Math.ceil(LAST_LEVEL / cols);
  const big = ch / 72;
  for (let i = 0; i < LAST_LEVEL; i++) {
    const x = (i % cols) * cw + cw / 2;
    const y = 80 + Math.floor(i / cols) * ch;
    const pt = pets[i];
    ctx.fillStyle = 'rgba(255,255,255,0.06)';
    ctx.fillRect(x - cw / 2 + 3, y + 3, cw - 6, ch - 6);
    if (!pt) {
      ctx.fillStyle = 'rgba(255,255,255,0.2)';
      ctx.font = 'bold 20px monospace';
      ctx.fillText('?', x, y + ch / 2);
      continue;
    }
    drawPet(pt.type, x, y + ch * 0.7, Math.min(2.5, 0.75 * big), false, t + i * 7, pt.color);
    ctx.fillStyle = pt.color;
    ctx.font = `bold ${Math.round(11 * Math.min(big, 2))}px monospace`;
    ctx.fillText(pt.petName, x, y + ch * 0.85);
  }
  ctx.restore();
}

makePetLevel(petLevel);
