// udk how EZ it is to modify window vars here
window.simCanvas = document.getElementById('simulationCanvas');
window.shuffleBtn = document.getElementById('shuffleBtn');
window.delaySlider = document.getElementById('delay');
window.barSlider = document.getElementById('bars');
window.barSliders = document.getElementById('barSlider');
window.sortSelect = document.getElementById("sortSelect");
window.consoleCanvas = document.getElementById('consoleCanvas');
window.checkbox = document.getElementById('stats-for-nerds');
window.sortBtn = document.getElementById('sortBtn');
window.sctx = simCanvas.getContext('2d');
window.cctx = consoleCanvas.getContext('2d');
window.simCanvasTop = 0;
window.simCanvasBottom = simCanvas.height - 1;
window.simCanvasLeft = 0;
window.simCanvasRight = simCanvas.width - 1;
window.consoleCanvasTop = 0; // Same here
window.consoleCanvasBottom = consoleCanvas.height - 1;
window.readCount = 0;
window.writeCount = 0;
window.swapCount = 0;
window.comparisonCount = 0;
window.loopCount = 0;
window.auxBytes = 0;
window.peakAuxBytes = 0;
window.recursionDepth = 0;
window.maxRecursionDepth = 0;
window.delay = 65;
window.bars = 100;
window.sort = 0;
window.min = 5;
window.max = 5000;
window.step = 1;
window.overhead = false;
window.MAINTENANCE_MODE = true;
window.isSorting = false;
window.currentSort = null;
window.experimentalMode = false;
window.chosenSort = sortSelect.value || ""; // Stays "" until user picks an option
window.sfxVol = 1;
window.sfxOn = true;
window.stableState = undefined; // 0 for disabled, null for awaiting, 1 for stable, 2 for unstable



