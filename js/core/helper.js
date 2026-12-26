

window.recursionTreeNodes = Array.of();
window.recursionActiveStack = Array.of();

function resetRecursionTree() {
    window.recursionTreeNodes = Array.of();
    window.recursionActiveStack = Array.of();
}

function pushTreeNode(label, low, high, tag = 'call') {
    const stack = window.recursionActiveStack;
    const parentId = stack.length > 0 ? stack[stack.length - 1] : null;
    const id = window.recursionTreeNodes.length;
    const node = {
        id,
        parentId,
        depth: stack.length,
        label,
        low,
        high,
        size: high >= low ? (high - low + 1) : 0,
        tag
    };
    window.recursionTreeNodes.push(node);
    stack.push(id);
    return id;
}

function popTreeNode(tagOverride = null) {
    const id = window.recursionActiveStack.pop();
    if (tagOverride && id !== undefined && window.recursionTreeNodes[id]) {
        window.recursionTreeNodes[id].tag = tagOverride;
    }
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
    insertion: "optimizedInsertionSort",
    shell: "shellSort",
    quick: "optimizedQuickSort",
    doubleSelection: "optimizedDoubleSelectionSort",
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
    ldoubleSelection: "doubleSelectionSort",
    stalin: "stalinSort",
    gnome: "gnomeSort",
    solarBitflip: "solarBitflipSort",
    merge: "optimizedMergeSort",
    lMerge: "mergeSort",
    radix: "radixSort",
    bitonic: "bitonicSort",
    ccBubble: "bubbleSort_CHAOS_CAUGHT_version",
    ccQuick: "quickSortStart_CHAOS_CAUGHT_version",
    ccGnome: "gnomeSort_CHAOS_CAUGHT_version",
    ccInsertion: "insertionSort_CHAOS_CAUGHT_version",
    ccBogo: "bogoSort_CHAOS_CAUGHT_version",
    ccSelection: "selectionSort_CHAOS_CAUGHT_version",
    ccAdvancedBogo: "advancedBogoSort_CHAOS_CAUGHT_version"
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
                    resetRecursionTree();
                    const now = new Date();
                    const startTime = now.toLocaleTimeString([], { 
                        hour12: false, 
                        hour: '2-digit', 
                        minute: '2-digit', 
                        second: '2-digit', 
                        fractionalSecondDigits: 3 
                    });
                    window.sortStartTime = performance.now();
                    
                    if (fnName.includes("CHAOS_CAUGHT")) {
                        consoles.warn("Chaos Caught represents the definitive legacy of Order. Currently, the system lacks audio output and exhibits the highest degree of instability to date, characterized by widespread algorithmic failures. Users are advised to proceed with caution.");
                    }
                    
                    sortFn(barArray);
                    consoles.system(`Sorting engine started at ${startTime}. Sort: ${window.currentSort} Sort.`);
                } else {
                    consoles.error(`Default algorithm bubbleSort is not loaded yet!`);
                }
            } else {
                stopSort();
            }
        };
    }
});