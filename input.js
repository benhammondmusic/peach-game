const keys = {};

document.addEventListener('keydown', e => {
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

  if (e.key === 'e' || e.key === 'E') {
    if (activePlayer.pendingPower) activatePower(activePlayer);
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
