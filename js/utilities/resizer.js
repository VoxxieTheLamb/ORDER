function draw() {
  sctx.fillStyle = '#444';
  cctx.fillStyle = '#444';
  sctx.fillRect(0, 0, simCanvas.width, simCanvas.height);
  cctx.fillRect(0, 0, consoleCanvas.width, consoleCanvas.height);
}

async function resizeCanvas() {
  simCanvas.width = (window.innerWidth - 100);
  simCanvas.height = (window.innerHeight - 400);
  consoleCanvas.width = (window.innerWidth - 1400);
  consoleCanvas.height = 200;
  window.simCanvasTop = 0;
  window.simCanvasBottom = simCanvas.height - 1;
  window.simCanvasLeft = 0;
  window.simCanvasRight = simCanvas.width - 1;
  window.consoleCanvasTop = 0;
  window.consoleCanvasBottom = consoleCanvas.height - 1;
  draw();
  await drawBars(simCanvas.width, simCanvas.height); 
  console.log(simCanvas.width, simCanvas.height);
  console.log(barArray.length, barAmount);
}

window.addEventListener('resize', resizeCanvas);
resizeCanvas();