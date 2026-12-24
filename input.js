const keys = {};

document.addEventListener('keydown', e => {
  if (petPicker.open) {
    e.preventDefault();
    petPickerKey(e.key);
    return;
  }
  if (butlerNote.open) {
    e.preventDefault();
    butlerKey(e.key);
    return;
  }
  if ((e.key === 'b' || e.key === 'B') && butlers.length) {
    openButlerNote();
    return;
  }
  if (e.key === 'k' || e.key === 'K') {
    kissBoyfriend();
    return;
  }
  if (e.key === 'p' || e.key === 'P') {
    petAlbum.open = !petAlbum.open;
    return;
  }
  keys[e.key] = true;

  if (e.key === 'Tab') {
    e.preventDefault();
    activePlayer = (activePlayer === peach) ? mario : peach;
  }

  if (e.key === 'Shift' && !activePlayer.kicking) {
    activePlayer.kicking = true;
    activePlayer.kickTimer = 25;
  }

  if (e.key === ' ') {
    if (!activePlayer.jumping) {
      const isBounce = activePlayer.powerActive && activePlayer.currentPower === 'bounce';
      activePlayer.vy = isBounce ? -28 : -16;
      activePlayer.jumping = true;
    } else if (
      activePlayer.powerActive &&
      activePlayer.currentPower === 'ghost' &&
      !activePlayer.doubleJumped
    ) {
      activePlayer.vy = -14;
      activePlayer.doubleJumped = true;
    }
  }

  if (e.key === 'f' || e.key === 'F') {
    peach.flying = !peach.flying;
    mario.flying = !mario.flying;
  }

  if (e.key === 'Enter') {
    const lines = (activePlayer === peach) ? peachLines : marioLines;
    activePlayer.dialogue = lines[activePlayer.dialogueIndex % lines.length];
    activePlayer.dialogueIndex++;
    activePlayer.talking = true;
    const utterance = new SpeechSynthesisUtterance(activePlayer.dialogue);
    utterance.pitch = (activePlayer === peach) ? 1.7 : 0.8;
    utterance.rate = 0.95;
    utterance.onend = () => { activePlayer.talking = false; };
    speechSynthesis.cancel();
    speechSynthesis.speak(utterance);
  }
});

document.addEventListener('keyup', e => keys[e.key] = false);

document.addEventListener('DOMContentLoaded', () => {
  const canvas = document.getElementById('canvas');
  canvas.addEventListener('click', e => {
    const rect = canvas.getBoundingClientRect();
    const scaleX = canvas.width / rect.width;
    const scaleY = canvas.height / rect.height;
    const cx = (e.clientX - rect.left) * scaleX;
    const cy = (e.clientY - rect.top)  * scaleY;
    if (petPicker.open) {
      petPickerClick(cx, cy);
      return;
    }
    if (cx >= RESET_BTN.x - RESET_BTN.w / 2 && cx <= RESET_BTN.x + RESET_BTN.w / 2 &&
        cy >= RESET_BTN.y - RESET_BTN.h / 2 && cy <= RESET_BTN.y + RESET_BTN.h / 2) {
      resetGame();
    }
  });
});
