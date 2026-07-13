const canvas = document.getElementById('canvas');
const ctx = canvas.getContext('2d');

function loop() {
  update();
  updateClouds();
  updateCreatures();
  draw();
  requestAnimationFrame(loop);
}

loop();
