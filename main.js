const canvas = document.getElementById('canvas');
const ctx = canvas.getContext('2d');

function loop() {
  update();
  updateClouds();
  updateBlocks();
  updateScene();
  updateCreatures();
  updatePowers();
  updateFireballs();
  draw();
  requestAnimationFrame(loop);
}

loop();
