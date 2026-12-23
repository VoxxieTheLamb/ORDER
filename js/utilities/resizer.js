function draw() {
  sctx.fillStyle = '#444';
  cctx.fillStyle = '#171B26';
  sctx.fillRect(0, 0, simCanvas.width, simCanvas.height);
  cctx.fillRect(0, 0, consoleCanvas.width, consoleCanvas.height);
}

async function resizeCanvas() {
  simCanvas.width = (window.innerWidth - 100);
  simCanvas.height = (window.innerHeight - 400);
  consoleCanvas.width = (window.innerWidth - 1400);
  consoleCanvas.height = 300;
  visibleMsgs = Math.floor(consoleCanvas.height / (consoleCanvas.height + 2));
  window.simCanvasTop = 0;
  window.simCanvasBottom = simCanvas.height - 1;
  window.simCanvasLeft = 0;
  window.simCanvasRight = simCanvas.width - 1;
  window.consoleCanvasTop = 0;
  window.consoleCanvasBottom = consoleCanvas.height - 1;
  draw();
  await drawBars(simCanvas.width, simCanvas.height); 
  consoles.system("Canvas dimensions recalculated.");
  drawConsoleBox();
}

window.addEventListener('resize', resizeCanvas);
resizeCanvas();