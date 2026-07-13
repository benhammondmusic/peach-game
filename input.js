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

  if (e.key === ' ' && !activePlayer.jumping) {
    activePlayer.vy = -12;
    activePlayer.jumping = true;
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
