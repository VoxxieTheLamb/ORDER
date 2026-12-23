window.simCanvas = document.getElementById('simulationCanvas');
window.shuffleBtn = document.getElementById('shuffleBtn');
window.delaySlider = document.getElementById('delay');
window.barSlider = document.getElementById('bars');
window.barSliders = document.getElementById('barSlider');
window.sortSelect = document.getElementById("sortSelect");
window.consoleCanvas = document.getElementById('consoleCanvas');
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
window.delay = 65;
window.bars = 100;
window.sort = 0;
window.min = 5;
window.max = 500;
window.step = 1;
window.MAINTENANCE_MODE = true;
window.isSorting = false;
window.currentSort = null;
window.chosenSort = sortSelect.value || ""; // Stays "" until user picks an option
window.sfxVol = 1;
window.sfxOn = true;
window.stableState = undefined; // 0 for null, 1 for stable, 2 for unstable
const toCamelCase = (str) => str ? str[0].toLowerCase() + str.slice(1) : "";

const sortAlgorithms = {
    bubble: "bubbleSort",
    cocktail: "cocktailSort",
    selection: "selectionSort",
    doubleSelection: "doubleSelectionSort",
    insertion: "insertionSort",
    shell: "shellSort",
    quick: "quickSort",
    heap: "heapSort",
    bogo: "bogoSort",
    advancedBogo: "advancedBogoSort",
    intro: "introSort"
};

window.sorters = new Proxy(sortAlgorithms, {
    get(target, prop) {
        const key = toCamelCase(String(prop));
        const isDefault = !(key in target);
        const fnName = target[key] || "bubbleSort";
        const sortFn = window[fnName] || window.bubbleSort;

        return (event) => {
            if (event === 'start') {
                if (isDefault) {
                    consoles.error(`Algorithm "${String(prop)}" not found. Defaulting to bubbleSort.`);
                } else if (typeof window[fnName] !== 'function') {
                    consoles.error(`Algorithm "${fnName}" is not loaded yet! Defaulting to bubbleSort.`);
                }

                if (typeof sortFn === 'function') {
                    sortFn(barArray);
                    consoles.system(`Sorting engine started. Sort: ${window.currentSort} Sort.`);
                } else {
                    consoles.error(`Default algorithm bubbleSort is not loaded yet!`);
                }
            } else {
                stopSort();
            }
        };
    }
});
