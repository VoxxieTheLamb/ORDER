window.simCanvas = document.getElementById('simulationCanvas');
window.sctx = simCanvas.getContext('2d');
window.consoleCanvas = document.getElementById('consoleCanvas');
window.cctx = consoleCanvas.getContext('2d');
window.simCanvasTop = 0; // Purely for readability
window.simCanvasBottom = simCanvas.height - 1; // It feels counter intuitive but it's correct
window.simCanvasLeft = 0;
window.simCanvasRight = simCanvas.width - 1;
window.consoleCanvasTop = 0; // Same here
window.consoleCanvasBottom = consoleCanvas.height - 1;
function resizeHandler(){
    simCanvas.width = (window.innerWidth - 100);
    simCanvas.height = (window.innerHeight - 300);
    consoleCanvas.width = (window.innerWidth - 1400);
    consoleCanvas.height = 200;
    window.simCanvasTop = 0;
    window.simCanvasBottom = simCanvas.height - 1;
    window.simCanvasLeft = 0;
    window.simCanvasRight = simCanvas.width - 1;
    window.consoleCanvasTop = 0;
    window.consoleCanvasBottom = consoleCanvas.height - 1;
}
window.addEventListener('resize', resizeHandler);