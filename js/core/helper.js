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
    const barA = array[a];
    const barB = array[b];
    window.readCount += 2;
    if (barA) barA.color = SWAP_COLOR;
    if (barB) barB.color = SWAP_COLOR;
    window.writeCount += 2;
    array[a] = barB;
    array[b] = barA;
    sendSwap();
    await drawBars(simCanvas.width, simCanvas.height);
    if (array[a] && array[a].color === SWAP_COLOR) delete array[a].color;
    if (array[b] && array[b].color === SWAP_COLOR) delete array[b].color;
}

async function shift(array, fromIdx, toIdx) {
    if (!checkSort()) return;

    const bar = array[fromIdx];
    window.readCount++;
    window.writeCount++;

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
    if (window.isSorting) {
        window.isSorting = false;
        consoles.system("Sorting engine stopped.");
    }
}

function checkSort() {
    return Boolean(window.isSorting);
}

async function shuffle(array){
    let bar;
    for(let j = array.length - 1; j > 0; j--){
        bar = array[j];
        let tempC = bar.color;
        bar.color = "#00ff00";
        const randomIdx = Math.floor(Math.random() * (j + 1));
        await swapS(array, j, randomIdx);
        bar.color = tempC;
        await drawBars(simCanvas.width, simCanvas.height);
    }
    for(let j = array.length - 1; j >= 0; j--){
        bar = array[j];
        bar.pos = j;
    }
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

const sortAlgorithms = {
    bubble: "optimizedBubbleSort",
    cocktail: "optimizedCocktailSort",
    selection: "optimizedSelectionSort",
    doubleSelection: "doubleSelectionSort",
    insertion: "optimizedInsertionSort",
    shell: "shellSort",
    quick: "optimizedQuickSort",
    heap: "heapSort",
    bogo: "bogoSort",
    advancedBogo: "advancedBogoSort",
    intro: "introSort",
    lBubble: "bubbleSort",
    lCocktail: "cocktailSort",
    lSelection: "selectionSort",
    lInsertion: "insertionSort",
    lQuick: "quickSort"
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