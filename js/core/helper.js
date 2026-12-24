const activeReadTimers = new WeakMap();

function flashReadBar(bar) {
    if (!bar) return;
    if (bar.color !== SWAP_COLOR) {
        bar.color = READ_COLOR;
    }
    const prevTimer = activeReadTimers.get(bar);
    if (prevTimer) clearTimeout(prevTimer);
    const timer = setTimeout(() => {
        if (bar.color === READ_COLOR) {
            delete bar.color;
        }
        activeReadTimers.delete(bar);
    }, Math.max(30, (window.delay || 16) * 1.5));
    activeReadTimers.set(bar, timer);
}

function getValue(array, idx) {
    window.readCount++;
    flashReadBar(array[idx]);
    return array[idx].height;
}

function getObject(array, idx) {
    window.readCount++;
    flashReadBar(array[idx]);
    return array[idx];
}

function setValue(array, idx, newValue) {
    window.writeCount++;
    array[idx].height = newValue;
    array[idx].color = SWAP_COLOR;
    return newValue;
}

function setObject(array, idx, newObject) {
    window.writeCount++;
    array[idx] = newObject;
    if (newObject) newObject.color = SWAP_COLOR;
    return newObject;
}

async function swap(array, a, b) {
    if (!checkSort()) return;
    const barA = getObject(array, a);
    const barB = getObject(array, b);
    window.swapCount++;
    if (barA) barA.color = SWAP_COLOR;
    if (barB) barB.color = SWAP_COLOR;
    setObject(array, a, barB);
    setObject(array, b, barA);
    
    if (array[a]) {
        const maxVal = window.maxValue || simCanvas.height;
        sendSwap(array[a].height, maxVal);
    }
    
    await drawBars(simCanvas.width, simCanvas.height);
    if (barB && barB.color === SWAP_COLOR) delete array[a].color;
    if (barA && barA.color === SWAP_COLOR) delete array[b].color;
}

async function shift(array, fromIdx, toIdx) {
    if (!checkSort()) return;
    
    const bar = array[fromIdx];
    window.readCount++;
    window.writeCount++;
    window.swapCount++;
    
    if (bar) {
        const prevTimer = activeReadTimers.get(bar);
        if (prevTimer) {
            clearTimeout(prevTimer);
            activeReadTimers.delete(bar);
        }
        bar.color = SWAP_COLOR;
    }
    
    array[toIdx] = bar;
    
    sendSwap();
    if (!checkSort()) return;
    await drawBars(simCanvas.width, simCanvas.height);
    if (!checkSort()) return;
    
    if (bar && bar.color === SWAP_COLOR) {
        delete bar.color;
    }
}

async function swapS(array, a, b){
    let valA = getObject(array, a);
    let valB = getObject(array, b);
    setObject(array, a, valB);
    setObject(array, b, valA);
    sendSwap();
    await drawBars(simCanvas.width, simCanvas.height);
}

function stopSort() {
    consoles.warn("Warning: Stopping an Algorithm early may cause errors.")
    if (window.isSorting) {
        window.isSorting = false;
        consoles.system("Sorting engine stopped.");
    }
}

function checkSort() {
    return Boolean(window.isSorting);
}

async function shuffle(array) {
    for (let j = array.length - 1; j > 0; j--) {
        const randomIdx = Math.floor(Math.random() * (j + 1));
        const barA = array[j];
        const barB = array[randomIdx];
        
        barA.color = SWAP_COLOR;
        barB.color = SWAP_COLOR;
        
        array[j] = barB;
        array[randomIdx] = barA;
        
        sendSwap();
        await drawBars(simCanvas.width, simCanvas.height);
        
        delete barA.color;
        delete barB.color;
    }
    
    for (let j = array.length - 1; j >= 0; j--) {
        array[j].pos = j;
        delete array[j].color;
    }
    
    window.readCount = 0;
    window.writeCount = 0;
    await drawBars(simCanvas.width, simCanvas.height);
}

shuffleBtn.addEventListener('click', async () =>{
    await shuffle(barArray);
});

function highlightCurrentBar(bar){
    bar.tempC = bar.color;
    bar.color = "#00ff00";
}

function highlightReadBar(bar){
    bar.tempsC = bar.color;
    bar.color = "#ffe100";
}

function returnReadBar(bar){
    bar.color = bar.tempsC;
}

function returnCurrentBar(bar){
    bar.color = bar.tempC;
}


function average(numbers) {
    if (numbers.length === 0) return 0; // Prevents dividing by zero
    
    let sum = 0;
    for (let i = 0; i < numbers.length; i++) {
        sum += numbers[i];
    }
    
    return sum / numbers.length;
}

const toCamelCase = (str) => str ? str[0].toLowerCase() + str.slice(1) : "";

const BYTES_PER_SLOT = 8;
const BYTES_PER_FRAME = 48;

function allocAux(slots = 1) {
    window.auxBytes = (window.auxBytes || 0) + slots * BYTES_PER_SLOT;
    if (window.auxBytes > (window.peakAuxBytes || 0)) {
        window.peakAuxBytes = window.auxBytes;
    }
}

function freeAux(slots = 1) {
    window.auxBytes = Math.max(0, (window.auxBytes || 0) - slots * BYTES_PER_SLOT);
}

function enterFrame() {
    window.recursionDepth = (window.recursionDepth || 0) + 1;
    const totalNow = (window.auxBytes || 0) + window.recursionDepth * BYTES_PER_FRAME;
    if (window.recursionDepth > (window.maxRecursionDepth || 0)) {
        window.maxRecursionDepth = window.recursionDepth;
    }
    if (totalNow > (window.peakAuxBytes || 0)) {
        window.peakAuxBytes = totalNow;
    }
}

function exitFrame() {
    window.recursionDepth = Math.max(0, (window.recursionDepth || 0) - 1);
}

const sortAlgorithms = {
    bubble: "optimizedBubbleSort",
    cocktail: "optimizedCocktailSort",
    selection: "optimizedSelectionSort",
    doubleSelection: "doubleSelectionSort",
    insertion: "optimizedInsertionSort",
    shell: "shellSort",
    quick: "optimizedQuickSort",
    heap: "optimizedHeapSort",
    bogo: "bogoSort",
    advancedBogo: "advancedBogoSort",
    intro: "optimizedIntroSort",
    lBubble: "bubbleSort",
    lCocktail: "cocktailSort",
    lSelection: "selectionSort",
    lInsertion: "insertionSort",
    lQuick: "quickSort",
    lIntro: "introSort",
    lHeap: "heapSort",
    stalin: "stalinSort",
    gnome: "gnomeSort",
    solarBitflip: "solarBitflipSort",
    merge: "mergeSort",
    radix: "radixSort",
    bitonic: "bitonicSort"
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