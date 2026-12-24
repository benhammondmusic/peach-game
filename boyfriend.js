// after your butlers, you pick a cute boyfriend. he walks with you, floats hearts, and gives you flowers

const BOYFRIENDS = [
  { type: 'prince',  name: 'PRINCE',      color: '#ffd700', hair: '#e8c060', skin: '#f5d0b0', shirt: '#3050c0', pants: '#f0f0f0' },
  { type: 'skater',  name: 'SKATER BOY',  color: '#60e0a0', hair: '#5a3010', skin: '#e0b090', shirt: '#30a070', pants: '#304060' },
  { type: 'surfer',  name: 'SURFER BOY',  color: '#40c0ff', hair: '#f0d070', skin: '#d8a070', shirt: '#ff8040', pants: '#3070c0' },
  { type: 'rock',    name: 'ROCK STAR',   color: '#ff5080', hair: '#1a1a1a', skin: '#f0c8a0', shirt: '#222222', pants: '#402040' },
  { type: 'soccer',  name: 'SOCCER STAR', color: '#ffffff', hair: '#2a1a0a', skin: '#7a4a2a', shirt: '#e03030', pants: '#ffffff' },
  { type: 'cowboy',  name: 'COWBOY',      color: '#e0a060', hair: '#8a4a1a', skin: '#f0c8a0', shirt: '#4080c0', pants: '#5070a0' },
].map(b => ({ ...b, bf: true }));

let boyfriend = null;
const loveHearts = [];

// press K and he gives you a little kiss on the cheek
function kissBoyfriend() {
  if (!boyfriend || boyfriend.kiss > 0) return;
  boyfriend.kiss = 100;
}

function updateBoyfriend() {
  for (let i = loveHearts.length - 1; i >= 0; i--) {
    const h = loveHearts[i];
    h.y -= 1;
    h.x += Math.sin(h.t++ * 0.1) * 0.6;
    if (h.t > 90) loveHearts.splice(i, 1);
  }
  if (!boyfriend) return;
  const p = activePlayer;
  const bf = boyfriend;
  bf.t++;
  // when a butler carries you on the throne, he hops up and sits next to you
  const throne = butlers.find(b => b.carrying && b.holding);
  bf.riding = !!throne;
  if (bf.kiss > 0) {
    bf.kiss--;
    // stand close enough that leaning in puts his lips on your cheek
    const side = bf.x < p.x ? -1 : 1;
    bf.x += (p.x + side * 52 - bf.x) * 0.2;
    bf.facingLeft = side > 0;
    if (bf.kiss === 60) {
      for (let i = 0; i < 12; i++) loveHearts.push({ x: p.x + (Math.random() - 0.5) * 60, y: p.y - p.drawH / 2 - Math.random() * 30, t: Math.random() * 30 });
    }
    return;
  }
  if (throne) {
    bf.x = p.x + (p.facingLeft ? -22 : 22);
    bf.facingLeft = p.facingLeft;
    if (bf.t % 25 === 0) loveHearts.push({ x: bf.x, y: GROUND - THRONE_SEAT - 110, t: 0 });
    return;
  }
  const dx = p.x + (p.facingLeft ? -45 : 45) - bf.x;
  bf.x = Math.max(20, Math.min(canvas.width - 20, bf.x + dx * 0.1));
  bf.facingLeft = p.x < bf.x;
  if (bf.t % 50 === 0) loveHearts.push({ x: bf.x, y: GROUND - 110, t: 0 });
  // every so often he gives you a flower
  if (bf.t % 900 === 0) {
    bf.flower = 150;
    hearts = Math.min(MAX_HEARTS, hearts + 5);
    showBanner(`${bf.petName} GAVE YOU A FLOWER! +5`, '#ff80c0', 150);
  }
  if (bf.flower > 0) bf.flower--;
}

function drawBoyfriend(type, x, y, s, facingLeft, t, b) {
  const look = BOYFRIENDS.find(k => k.type === type);
  const step = Math.sin(t * 0.2) * 3;
  ctx.save();
  ctx.translate(x, y);
  ctx.scale(facingLeft ? -s : s, s);
  ctx.lineCap = 'round';
  // leaning in for a kiss
  const kissing = b && b.kiss > 20 && b.kiss < 85;
  if (kissing) ctx.rotate(0.45 * Math.min(1, (85 - b.kiss) / 10, (b.kiss - 20) / 10));

  if (type === 'prince') {
    ctx.fillStyle = '#c02040';
    ctx.beginPath();                                   // cape
    ctx.moveTo(-10, -62); ctx.lineTo(-24, -12 + step); ctx.lineTo(-4, -20);
    ctx.fill();
  }
  ctx.strokeStyle = look.pants;
  ctx.lineWidth = 7;
  ctx.beginPath();                                     // legs
  ctx.moveTo(-5, -26); ctx.lineTo(-5 + step, -2);
  ctx.moveTo(5, -26); ctx.lineTo(5 - step, -2);
  ctx.stroke();
  ctx.fillStyle = type === 'cowboy' ? '#6a3a1a' : '#333';
  ctx.fillRect(-9 + step, -4, 9, 4);                   // shoes
  ctx.fillRect(1 - step, -4, 9, 4);

  ctx.fillStyle = look.shirt;
  ctx.beginPath();
  ctx.roundRect(-12, -62, 24, 38, 7);                  // shirt
  ctx.fill();
  if (type === 'surfer') {
    ctx.fillStyle = '#ffe060';                         // flower print
    [[-5, -52], [5, -40], [-4, -32]].forEach(([fx, fy]) => { ctx.beginPath(); ctx.arc(fx, fy, 3, 0, Math.PI * 2); ctx.fill(); });
  } else if (type === 'soccer') {
    ctx.fillStyle = '#fff';
    ctx.font = 'bold 14px monospace';
    ctx.textAlign = 'center';
    ctx.fillText('10', 0, -38);
  } else if (type === 'rock') {
    ctx.strokeStyle = '#c0a000';
    ctx.lineWidth = 3;
    ctx.beginPath();                                   // guitar
    ctx.moveTo(-14, -30); ctx.lineTo(16, -56);
    ctx.stroke();
    ctx.fillStyle = '#e04080';
    ctx.beginPath();
    ctx.ellipse(-12, -30, 8, 6, -0.7, 0, Math.PI * 2);
    ctx.fill();
  } else if (type === 'prince') {
    ctx.fillStyle = '#ffd700';
    ctx.fillRect(-12, -46, 24, 3);                     // gold belt
  }

  // arm holding a flower when he gives you one
  ctx.strokeStyle = look.skin;
  ctx.lineWidth = 5;
  ctx.beginPath();
  if (b && b.flower) { ctx.moveTo(8, -56); ctx.lineTo(24, -60); }
  else { ctx.moveTo(10, -58); ctx.lineTo(14, -34); }
  ctx.stroke();
  if (b && b.flower) {
    ctx.strokeStyle = '#30a040';
    ctx.lineWidth = 2;
    ctx.beginPath();
    ctx.moveTo(24, -60); ctx.lineTo(28, -74);
    ctx.stroke();
    ctx.fillStyle = '#ff4080';
    ctx.beginPath();
    for (let k = 0; k < 5; k++) ctx.arc(28 + Math.cos(k * 1.26) * 4, -76 + Math.sin(k * 1.26) * 4, 3, 0, Math.PI * 2);
    ctx.fill();
  }

  // big friendly head
  ctx.fillStyle = look.skin;
  ctx.beginPath();
  ctx.arc(0, -76, 14, 0, Math.PI * 2);
  ctx.fill();
  ctx.fillStyle = look.hair;
  ctx.beginPath();
  ctx.arc(-1, -80, 14, Math.PI * 0.95, Math.PI * 2.05);
  ctx.fill();
  ctx.beginPath();                                     // swoopy bangs
  ctx.moveTo(-6, -92); ctx.quadraticCurveTo(14, -92, 13, -78); ctx.quadraticCurveTo(6, -86, -6, -86);
  ctx.fill();

  if (kissing) {
    ctx.strokeStyle = '#3a2a6a';
    ctx.lineWidth = 1.8;
    ctx.beginPath();                                   // eyes closed
    ctx.arc(3.5, -76, 3, 0.2, Math.PI - 0.2);
    ctx.moveTo(14, -76);
    ctx.arc(11, -76, 3, 0.2, Math.PI - 0.2);
    ctx.stroke();
  } else {
  ctx.fillStyle = '#fff';                              // sparkly eyes
  ctx.beginPath();
  ctx.ellipse(3, -76, 3.5, 4.5, 0, 0, Math.PI * 2);
  ctx.ellipse(11, -76, 3, 4.5, 0, 0, Math.PI * 2);
  ctx.fill();
  ctx.fillStyle = '#3a2a6a';
  ctx.beginPath();
  ctx.arc(3.5, -75, 2.5, 0, Math.PI * 2);
  ctx.arc(11, -75, 2.2, 0, Math.PI * 2);
  ctx.fill();
  ctx.fillStyle = '#fff';
  ctx.beginPath();
  ctx.arc(4.5, -76.5, 1, 0, Math.PI * 2);
  ctx.arc(12, -76.5, 0.9, 0, Math.PI * 2);
  ctx.fill();
  }
  ctx.fillStyle = 'rgba(255,100,130,0.45)';            // blushing cheeks
  ctx.beginPath();
  ctx.ellipse(1, -69, 3.5, 2, 0, 0, Math.PI * 2);
  ctx.ellipse(13, -69, 3, 2, 0, 0, Math.PI * 2);
  ctx.fill();
  ctx.strokeStyle = '#7a2a2a';
  ctx.lineWidth = 1.6;
  if (kissing) {
    ctx.fillStyle = '#e04060';
    ctx.beginPath();                                   // puckered lips
    ctx.ellipse(14.5, -70, 2.2, 2.6, 0, 0, Math.PI * 2);
    ctx.fill();
  } else {
    ctx.beginPath();                                   // smile
    ctx.arc(7, -70, 3.5, 0.3, Math.PI - 0.3);
    ctx.stroke();
  }

  if (type === 'prince') {
    ctx.fillStyle = '#ffd700';
    ctx.beginPath();                                   // little crown
    ctx.moveTo(-8, -90); ctx.lineTo(-8, -100); ctx.lineTo(-3, -94); ctx.lineTo(1, -102);
    ctx.lineTo(5, -94); ctx.lineTo(9, -100); ctx.lineTo(9, -90);
    ctx.fill();
  } else if (type === 'skater') {
    ctx.fillStyle = '#e04040';
    ctx.beginPath();                                   // backwards cap
    ctx.arc(-1, -84, 13, Math.PI, 0);
    ctx.fill();
    ctx.fillRect(-20, -86, 10, 4);
  } else if (type === 'cowboy') {
    ctx.fillStyle = '#8a5a2a';
    ctx.fillRect(-20, -91, 40, 4);                     // hat brim
    ctx.beginPath();
    ctx.roundRect(-10, -104, 20, 15, 4);
    ctx.fill();
  } else if (type === 'rock') {
    ctx.fillStyle = look.hair;
    ctx.beginPath();                                   // spiky hair
    for (let k = -2; k <= 2; k++) { ctx.moveTo(k * 5 - 3, -88); ctx.lineTo(k * 5, -100); ctx.lineTo(k * 5 + 3, -88); }
    ctx.fill();
  }
  ctx.restore();
}

function drawBoyfriendInWorld() {
  loveHearts.forEach(h => {
    ctx.save();
    ctx.globalAlpha = 1 - h.t / 90;
    ctx.translate(h.x, h.y);
    ctx.scale(0.8, 0.8);
    drawHeart(0, 0, true);
    ctx.restore();
  });
  if (!boyfriend) return;
  const bf = boyfriend;
  const floor = bf.riding ? GROUND - THRONE_SEAT : GROUND;
  drawBoyfriend(bf.type, bf.x, floor, 1, bf.facingLeft, bf.riding ? 0 : bf.t, bf);
  ctx.font = 'bold 13px monospace';
  ctx.textAlign = 'center';
  drawNameTag(`${bf.petName} ♥`, bf.color, bf.x, floor - 112);
  if (bf.kiss > 0 && bf.kiss < 70) {
    const p = activePlayer;
    const grow = Math.min(1, (70 - bf.kiss) / 12);
    ctx.save();
    ctx.translate((p.x + bf.x) / 2, p.y - p.drawH / 2 - 55);
    ctx.scale(1.3 * grow, 1.3 * grow);
    drawHeart(0, 0, true);
    ctx.restore();
    ctx.font = 'bold 22px monospace';
    ctx.textAlign = 'center';
    drawNameTag('MWAH!', '#ff4080', (p.x + bf.x) / 2, p.y - p.drawH / 2 - 85);
  }
  ctx.textAlign = 'left';
}
