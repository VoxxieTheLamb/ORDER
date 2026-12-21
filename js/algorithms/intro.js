async function introSort(array) {
    if (array.length <= 1) {
        await endSort(array);
        return;
    }
    const depthLimit = 2 * Math.floor(Math.log2(array.length));
    consoles.info(`IntroSort started. Max recursion depth: ${depthLimit}.`);
    await quickSortStartHelper(array, 0, array.length - 1, 0, depthLimit);
    if (!checkSort()) return;
    await endSort(array);
}

async function medianOfThree(array, lower, upper) {
    let mid = lower + Math.floor((upper - lower) / 2);

    if (getValue(array, mid) < getValue(array, lower)) {
        await swap(array, lower, mid);
    }
    if (getValue(array, upper) < getValue(array, lower)) {
        await swap(array, lower, upper);
    }
    if (getValue(array, mid) < getValue(array, upper)) {
        await swap(array, mid, upper);
    }
}

async function splitHelper(array, lower, upper) {
    await medianOfThree(array, lower, upper);
    if (!checkSort()) return;

    let pivot = getValue(array, upper);
    let wall = lower;
    for (let a = lower; a < upper; a++) {
        let idx = getValue(array, a);
        if (idx <= pivot) {
            await swap(array, a, wall);
            wall++;
        }
    }
    if (!checkSort()) return;
    await swap(array, wall, upper);
    return wall;
}

async function quickSortStartHelper(array, lower = 0, upper = array.length - 1, depth = 0, depthLimit) {
    if (!checkSort() || lower >= upper) return;
    if (depth >= depthLimit) {
        consoles.info(`Heap Sort triggered at depth ${depth}. Limit: ${depthLimit}.`);
        await heapSortHelper(array, lower, upper);
        return;
    }
    if (upper - lower < 10) {
        consoles.info(`Insertion Sort triggered. Partition size: ${upper - lower + 1}.`);
        await insertionSortHelper(array, lower, upper);
        return;
    }
    let pivotIdx = await splitHelper(array, lower, upper);
    if (!checkSort() || pivotIdx === undefined) return;
    consoles.info(`Quick Sort triggered. Current Depth: ${depth}. Limit: ${depthLimit}. Remaining Recursions: ${depthLimit - depth}`);
    await quickSortStartHelper(array, lower, pivotIdx - 1, depth + 1, depthLimit);
    await quickSortStartHelper(array, pivotIdx + 1, upper, depth + 1, depthLimit);
}

async function heapSortHelper(array, low, high) {
    const size = high - low + 1;
    if (size <= 1) return;
    
    for (let loop = Math.floor(size / 2) - 1; loop >= 0; loop--) {
        await heapifyHelper(array, low, size, loop);
        if (!checkSort()) return;
    }
    
    for (let endOffset = size - 1; endOffset > 0; endOffset--) {
        await swap(array, low, low + endOffset);
        await heapifyHelper(array, low, endOffset, 0);
        if (!checkSort()) return;
    }
}
async function heapifyHelper(array, low, size, i) {
    if (!checkSort()) return;
    
    let parent = i;
    let largest = parent;
    let childL = (2 * parent) + 1;
    let childR = (2 * parent) + 2;
    
    let pHeight = getValue(array, low + largest);
    
    if (childL < size) {
        let cLHeight = getValue(array, low + childL);
        if (cLHeight > pHeight) {
            largest = childL;
            pHeight = cLHeight;
        }
    }
    
    if (childR < size) {
        let cRHeight = getValue(array, low + childR);
        if (cRHeight > pHeight) {
            largest = childR;
        }
    }
    
    if (largest !== parent) {
        await swap(array, low + largest, low + parent);
        await heapifyHelper(array, low, size, largest);
    }
}
async function insertionSortHelper(array, low, high) {
    for (let i = low + 1; i <= high; i++) {
        if (!checkSort()) return;
        
        let iVal = getValue(array, i);
        for (let j = i - 1; j >= low; j--) {
            if (!checkSort()) return;
            
            let jVal = getValue(array, j);
            if (iVal < jVal) {
                await swap(array, j, j + 1);
            } else {
                break;
            }
        }
    }
}