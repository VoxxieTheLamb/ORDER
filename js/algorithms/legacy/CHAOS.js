// Meh, not too difficult to sightread =3
// Hi Past Voxxie. Yes, it was difficult to sightread. =3
// Past Voxxie, may I ask a question? What went through your mind?
// Actually, it's fun.
// Bringing CHAOS back into ORDER.
// It's... kind of poetic.
// If only you saw what you became.
// You'd also get disgusted.
// Because we're the same.
// Only I hate this sorter.
// I hate everything inside it.
// That's why I did better.
// ORDER is supposed to be better.
// To prove I can do better than AI. 
// To prove I can do better than that.
// To prove I'm different from before.
// Past Voxxie.
// This is trash.
// But I'm glad you continued.
// Because if you didn't...
// ORDER wouldn't exist.
//side note i miss her
// stop Vohhie
// neow
// fugging dandere
// oh but UR the tsundere voxxie
// IM NOT A TSUNDERE
// yeah you are
// OH BUT UR A DANDERE VOHHIE
// ok and so what u never denied
// CUZ ITS A CATCH 22
// haha llll
// SCREW U
// no u
// NO U
// no u

/*============================
HELPING
FUNCTIONS
==============================*/

function getValue_CHAOS_CAUGHT_version(arr, index) {
    window.readCount++;
    window.readCount_CHAOS_CAUGHT_version = window.readCount;
    
    return arr[index].height;
}

async function setValue_CHAOS_CAUGHT_version(arr, index, value) {
    window.writeCount++;
    window.writeCount_CHAOS_CAUGHT_version = window.writeCount;
    
    arr[index].height = value;
    
    // Draw frame updates on write changes
    if (typeof window.drawBars === "function") {
        await window.drawBars(window.simCanvas.width, window.simCanvas.height); 
    }
}

async function swap_CHAOS_CAUGHT_version(arr, i, j) {
    // 1. Read values explicitly through tracking
    if (arr[i]) arr[i].color = READ_COLOR;
    if (arr[j]) arr[j].color = READ_COLOR;
    let valI = getValue_CHAOS_CAUGHT_version(arr, i);
    let valJ = getValue_CHAOS_CAUGHT_version(arr, j);
    
    // 2. Highlight operational tracking variables & write values explicitly through tracking
    window.activeIndices_CHAOS_CAUGHT_version = [i, j];
    if (arr[i]) arr[i].color = SWAP_COLOR;
    if (arr[j]) arr[j].color = SWAP_COLOR;
    
    await setValue_CHAOS_CAUGHT_version(arr, i, valJ);
    await setValue_CHAOS_CAUGHT_version(arr, j, valI);
    
    window.swapCount++;
    window.swapCount_CHAOS_CAUGHT_version = window.swapCount;
    
    if (arr[i]) delete arr[i].color;
    if (arr[j]) delete arr[j].color;
    window.activeIndices_CHAOS_CAUGHT_version = [];
}

function isSorted_CHAOS_CAUGHT_version(arr) {
    for (let i = 1; i < arr.length; i++) {
        window.loopCount++;
        window.comparisonCount++;
        if (getValue_CHAOS_CAUGHT_version(arr, i - 1) > getValue_CHAOS_CAUGHT_version(arr, i)) {
            return false;
        }
    }
    return true;
}

function clearBarColors_CHAOS_CAUGHT_version(arr) {
    for (let k = 0; k < arr.length; k++) {
        if (arr[k]) delete arr[k].color;
    }
    window.activeIndices_CHAOS_CAUGHT_version = [];
}


/*============================
SORTS
==============================*/


async function bubbleSort_CHAOS_CAUGHT_version(elements) { 
    consoles.info("Bubble Sort Start!");
    
    for (let j = 0; j < (elements.length / 2); j++) {
        if (!checkSort()) return;
        window.loopCount++;
        let swapped = false; // <-- ADDED: Track if any swaps happen on this outer pass
        
        for (let i = 1; i < elements.length; i++) {
            if (!checkSort()) return;
            window.loopCount++;
            let rightBar1 = getValue_CHAOS_CAUGHT_version(elements,  i);
            let leftBar1 = getValue_CHAOS_CAUGHT_version(elements,  i - 1);
            window.comparisonCount++;
            if (leftBar1 > rightBar1) {
                await swap_CHAOS_CAUGHT_version(elements, i, i - 1);
                swapped = true; // <-- ADDED
            }
        }
        
        for (let k = elements.length - 2; k > -1; k--) {
            if (!checkSort()) return;
            window.loopCount++;
            let rightBar2 = getValue_CHAOS_CAUGHT_version(elements,  k);
            let leftBar2 = getValue_CHAOS_CAUGHT_version(elements,  k + 1); 
            window.comparisonCount++;
            if (leftBar2 < rightBar2) {
                await swap_CHAOS_CAUGHT_version(elements, k, k + 1);
                swapped = true; // <-- ADDED
            }
        }
        
        // <-- ADDED: If nothing swapped this entire run, it's fully sorted! 
        // This stops the algorithm early and allows the green completion sweep to trigger.
        if (!swapped) {
            break; 
        }
    }
    endSort();
}

async function selectionSort_CHAOS_CAUGHT_version(elements) {
    consoles.info("Selection Sort Start!");
    for (let j = 0; j < elements.length / 2; j++) {
        if (!checkSort()) return;
        window.loopCount++;
        if (j >= elements.length - 1 - j) {
            break;
        }
        
        let minIndex = j;
        let maxIndex = j;
        for (let i = j + 1; i < elements.length - j; i++) {
            if (!checkSort()) return;
            window.loopCount++;
            window.comparisonCount++;
            if (getValue_CHAOS_CAUGHT_version(elements,  minIndex) > getValue_CHAOS_CAUGHT_version(elements,  i)) {
                minIndex = i;
            }
            window.comparisonCount++;
            if (getValue_CHAOS_CAUGHT_version(elements,  maxIndex) < getValue_CHAOS_CAUGHT_version(elements,  i)) {
                maxIndex = i;
            }
        }
        
        if (!checkSort()) return;
        await swap_CHAOS_CAUGHT_version(elements, j, minIndex);
        if (maxIndex === j) {
            maxIndex = minIndex;
        }
        
        if (!checkSort()) return;
        await swap_CHAOS_CAUGHT_version(elements, elements.length - 1 - j, maxIndex);
    }
    endSort();
}

async function gnomeSort_CHAOS_CAUGHT_version(elements) {
    consoles.info("Gnome Sort Start!");
    let index = 0;
    while (index < elements.length) {
        if (!checkSort()) return;
        window.loopCount++;
        if (index === 0) {
            index++;
        }
        let i = getValue_CHAOS_CAUGHT_version(elements,  index);
        let j = getValue_CHAOS_CAUGHT_version(elements,  index - 1);
        window.comparisonCount++;
        if (i >= j) {
            index++;
        } else {
            await swap_CHAOS_CAUGHT_version(elements, index, index - 1);
            index--;
        }
    }
    endSort();
}

async function insertionSort_CHAOS_CAUGHT_version(elements) {
    
    let totalSwaps = 0;
    for (let gap = Math.floor(elements.length / 2); gap > 0; gap = Math.floor(gap / 2)) {
        if (!checkSort()) return;
        window.loopCount++;
        for (let j = gap; j < elements.length; j++) {
            if (!checkSort()) return;
            window.loopCount++;
            for (let i = j; i >= gap; i -= gap) {
                if (!checkSort()) return;
                window.loopCount++;
                let leftBar = getValue_CHAOS_CAUGHT_version(elements,  i - gap);
                let rightBar = getValue_CHAOS_CAUGHT_version(elements,  i);
                window.comparisonCount++;
                if (leftBar > rightBar) {
                    await swap_CHAOS_CAUGHT_version(elements, i, i - gap);
                    totalSwaps++;
                } else {
                    break;
                }
            }
        }
    }
    endSort();
}

// BOGO SORT (The legendary comedy algorithm)
async function bogoSort_CHAOS_CAUGHT_version(elements) {
    // Keep shuffling until the array randomly drops into perfect order
    while (!isSorted_CHAOS_CAUGHT_version(elements)) {
        if (!checkSort()) {
            clearBarColors_CHAOS_CAUGHT_version(elements);
            return;
        }
        window.loopCount++;
        
        // Pick random indices and swap them to scramble the layout
        for (let i = elements.length - 1; i > 0; i--) {
            if (!checkSort()) {
                clearBarColors_CHAOS_CAUGHT_version(elements);
                return;
            }
            window.loopCount++;
            const j = Math.floor(Math.random() * (i + 1));
            
            // Set active indicators so the user sees the random chaos
            window.activeIndices_CHAOS_CAUGHT_version = [i, j];
            if (elements[i]) elements[i].color = SWAP_COLOR;
            if (elements[j]) elements[j].color = SWAP_COLOR;
            
            // Perform the in-place swap
            [elements[i], elements[j]] = [elements[j], elements[i]];
            window.swapCount++;
            window.swapCount_CHAOS_CAUGHT_version = window.swapCount;
        }
        
        // Trigger a visual redraw using your modular layout system
        if (typeof window.drawBars === "function") {
            await window.drawBars(window.simCanvas.width, window.simCanvas.height);
        }
        
        clearBarColors_CHAOS_CAUGHT_version(elements);
    }
    
    // Clear out active trackers right before escaping so the green sweep runs cleanly
    window.activeIndices_CHAOS_CAUGHT_version = [];
    endSort();
}

async function advancedBogoSort_CHAOS_CAUGHT_version(elements) {
    if (!checkSort()) return;
    // Generate a reference of what the final sorted array *should* look like
    // (e.g., [1, 2, 3, 4, 5]) so we know exactly what values belong in which index.
    const idealTarget = elements.map(bar => bar.height).sort((a, b) => a - b);
    window.auxBytes += idealTarget.length * 8;
    window.peakAuxBytes = Math.max(window.peakAuxBytes, window.auxBytes);
    
    // Keep looping until the array is completely sorted
    while (!isSorted_CHAOS_CAUGHT_version(elements)) {
        if (!checkSort()) {
            window.auxBytes = Math.max(0, window.auxBytes - idealTarget.length * 8);
            clearBarColors_CHAOS_CAUGHT_version(elements);
            return;
        }
        window.loopCount++;
        
        // 1. Gather up all the indices that are currently WRONG
        let brokenIndices = [];
        for (let i = 0; i < elements.length; i++) {
            if (!checkSort()) {
                window.auxBytes = Math.max(0, window.auxBytes - idealTarget.length * 8);
                clearBarColors_CHAOS_CAUGHT_version(elements);
                return;
            }
            window.loopCount++;
            window.comparisonCount++;
            if (getValue_CHAOS_CAUGHT_version(elements,  i) !== idealTarget[i]) {
                brokenIndices.push(i);
            }
        }
        const brokenBytes = brokenIndices.length * 8;
        window.peakAuxBytes = Math.max(window.peakAuxBytes, window.auxBytes + brokenBytes);
        // 2. Fisher-Yates scramble ONLY the broken indices
        for (let i = brokenIndices.length - 1; i > 0; i--) {
            if (!checkSort()) {
                window.auxBytes = Math.max(0, window.auxBytes - idealTarget.length * 8);
                clearBarColors_CHAOS_CAUGHT_version(elements);
                return;
            }
            window.loopCount++;
            const currentIdx = brokenIndices[i];
            const randomPick = Math.floor(Math.random() * (i + 1));
            const targetIdx = brokenIndices[randomPick];
            // Set active indicators on the two bars currently shifting around
            window.activeIndices_CHAOS_CAUGHT_version = [currentIdx, targetIdx];
            if (elements[currentIdx]) elements[currentIdx].color = SWAP_COLOR;
            if (elements[targetIdx]) elements[targetIdx].color = SWAP_COLOR;
            // Swap them in-place
            [elements[currentIdx], elements[targetIdx]] = [elements[targetIdx], elements[currentIdx]];
            window.swapCount++;
            window.swapCount_CHAOS_CAUGHT_version = window.swapCount;
        }
        // 3. Render the frame update to the screen
        if (typeof window.drawBars === "function") {
            await window.drawBars(window.simCanvas.width, window.simCanvas.height);
        }
        clearBarColors_CHAOS_CAUGHT_version(elements);
    }
    window.auxBytes = Math.max(0, window.auxBytes - idealTarget.length * 8);
    // Wipe indicators before escaping so the green sweep kicks off beautifully
    window.activeIndices_CHAOS_CAUGHT_version = [];
    endSort();
}
/*============================
IntroSort
==============================*/
// This is the IntroSort, the three pillars of speed... (v2.0)
async function quickSortStart_CHAOS_CAUGHT_version(elements){
    if (!checkSort()) return;
    let pivotHigh = elements.length - 1; //The highest first up
    let pivotLow = 0;
    let depthLimit = 2 * Math.floor(Math.log2(elements.length));
    const completed = await helper_CHAOS_CAUGHT_version(elements, pivotLow, pivotHigh, depthLimit);
    if (completed) {
        endSort();
    }
}
async function helper_CHAOS_CAUGHT_version(elements, low, high, depthLimit){
    if (!checkSort()) return false;
    window.recursionDepth++;
    window.maxRecursionDepth = Math.max(window.maxRecursionDepth, window.recursionDepth);
    try {
        if (high - low + 1 < 10) {
            return await insertionHelper_CHAOS_CAUGHT_version(elements, high, low); // Stop Quick Sort here, Insertion Sort has got this section!
        }
        if (depthLimit <= 0) {
            return await heaperHelper_CHAOS_CAUGHT_version(elements, high, low);
        }
        if (low >= high) { return true; }
        let f = Math.floor(Math.random() * (high - low + 1)) + low; // Hallo =3
        let wall = low;
        await swap_CHAOS_CAUGHT_version(elements, f, high);
        let pivotValue = getValue_CHAOS_CAUGHT_version(elements, high);
        for(let i = low; i < high; i++){
            if (!checkSort()) return false;
            window.loopCount++;
            window.comparisonCount++;
            if(getValue_CHAOS_CAUGHT_version(elements, i) <= pivotValue){
                await swap_CHAOS_CAUGHT_version(elements, i, wall);
                wall++;
            }
        }
        if (!checkSort()) return false;
        await swap_CHAOS_CAUGHT_version(elements, high, wall);
        consoles.log("Quick Sort On!");
        if (!(await helper_CHAOS_CAUGHT_version(elements, low, wall - 1, depthLimit - 1))) return false;
        if (!(await helper_CHAOS_CAUGHT_version(elements, wall + 1, high, depthLimit - 1))) return false;
        return true;
    } finally {
        window.recursionDepth--;
    }
}
async function insertionHelper_CHAOS_CAUGHT_version(elements, high, low) {
    consoles.log("Insertion Sort On!");
    for (let j = low + 1; j <= high; j++) {
        if (!checkSort()) return false;
        window.loopCount++;
        for (let k = j; k > low; k--) {
            if (!checkSort()) return false;
            window.loopCount++;
            let rightBound = getValue_CHAOS_CAUGHT_version(elements, k);
            let leftBound = getValue_CHAOS_CAUGHT_version(elements, k - 1);
            window.comparisonCount++;
            if (leftBound > rightBound) {
                await swap_CHAOS_CAUGHT_version(elements, k, k - 1);
            } else {
                break; // Stop looking backward, this element found its home!
            }
        }
    }
    return true;
}
async function heaperHelper_CHAOS_CAUGHT_version(elements, high, low) {
    consoles.warn("Fallback Heap!");
    let n = high - low + 1;
    // 1. Build the max heap out of the sub-section
    // We start at the last parent element inside our current window
    for (let j = Math.floor(n / 2) - 1; j >= 0; j--) {
        if (!checkSort()) return false;
        window.loopCount++;
        if (!(await siftDown_CHAOS_CAUGHT_version(elements, low, high, j))) return false;
    }
    // 2. Pull elements out one by one from the end of the window backwards
    for (let currentEnd = high; currentEnd > low; currentEnd--) {
        if (!checkSort()) return false;
        window.loopCount++;
        // Swap the root of the sub-heap with the last element of the sub-heap
        await swap_CHAOS_CAUGHT_version(elements, low, currentEnd);
        // Sift down the new root, keeping it bounded within the shrinking window
        if (!(await siftDown_CHAOS_CAUGHT_version(elements, low, currentEnd - 1, 0))) return false;
    }
    return true;
}
async function siftDown_CHAOS_CAUGHT_version(elements, low, maxIndex, i) {
    if (!checkSort()) return false;
    window.recursionDepth++;
    window.maxRecursionDepth = Math.max(window.maxRecursionDepth, window.recursionDepth);
    try {
        let rootValue = getValue_CHAOS_CAUGHT_version(elements, low + i);
        let largestIndex = i;
        let leftChild = 2 * i + 1;
        let rightChild = 2 * i + 2;
        // Check if the left child exists inside our absolute maxIndex boundary
        if (low + leftChild <= maxIndex) {
            window.comparisonCount++;
            if (getValue_CHAOS_CAUGHT_version(elements, low + leftChild) > getValue_CHAOS_CAUGHT_version(elements, low + largestIndex)) {
                largestIndex = leftChild;
            }
        }
        // Check if the right child exists inside our absolute maxIndex boundary
        if (low + rightChild <= maxIndex) {
            window.comparisonCount++;
            if (getValue_CHAOS_CAUGHT_version(elements, low + rightChild) > getValue_CHAOS_CAUGHT_version(elements, low + largestIndex)) {
                largestIndex = rightChild;
            }
        }
        // If a child was bigger, swap them and keep traveling down!
        if (largestIndex !== i) {
            await swap_CHAOS_CAUGHT_version(elements, low + i, low + largestIndex);
            return await siftDown_CHAOS_CAUGHT_version(elements, low, maxIndex, largestIndex);
        }
        return true;
    } finally {
        window.recursionDepth--;
    }
}