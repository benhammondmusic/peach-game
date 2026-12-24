const canvas = document.getElementById('canvas');
const ctx = canvas.getContext('2d');

function loop() {
  // the pet book pauses the game
  if (petAlbum.open || butlerNote.open) {
    draw();
    requestAnimationFrame(loop);
    return;
  }
  update();
  updateClouds();
  updateBlocks();
  updateScene();
  updateCreatures();
  updateMonster();
  updatePet();
  updateButler();
  updateBoyfriend();
  updatePowers();
  updateFireballs();
  draw();
  requestAnimationFrame(loop);
}

loop();
