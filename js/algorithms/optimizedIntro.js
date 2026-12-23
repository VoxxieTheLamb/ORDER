async function optimizedIntroSort(array) {
    if (array.length <= 1) {
        await endSort(array);
        return;
    }
    const depthLimit = 2 * Math.floor(Math.log2(array.length));
    consoles.info(`IntroSort started. Max recursion depth: ${depthLimit}.`);
    await optimizedQuickSortStartHelper(array, 0, array.length - 1, 0, depthLimit);
    if (!checkSort()) return;
    await endSort(array);
}

async function optimizedMedianOfThree(array, lower, upper) {
    const mid = (lower + upper) >>> 1;
    
    const vLower = getValue(array, lower);
    const vMid = getValue(array, mid);
    const vUpper = getValue(array, upper);
    if (vLower <= vMid) {
        if (vMid <= vUpper) {
            await swap(array, mid, upper);
        } else if (vLower <= vUpper) {
            return;
        } else {
            await swap(array, lower, upper);
        }
    } else {
        if (vLower <= vUpper) {
            await swap(array, lower, upper);
        } else if (vMid <= vUpper) {
            return;
        } else {
            
            await swap(array, mid, upper);
        }
    }
}

async function optimizedSplitHelper(array, lower, upper) {
    await optimizedMedianOfThree(array, lower, upper);
    if (!checkSort()) return;
    
    let pivot = getValue(array, upper);
    let wall = lower;
    for (let a = lower; a < upper; a++) {
        let idx = getValue(array, a);
        if (idx <= pivot) {
            if(a!== wall) await swap(array, a, wall);
            wall++;
        }
    }
    if (!checkSort()) return;
    if (upper !== wall) await swap(array, wall, upper);
    return wall;
}

async function optimizedQuickSortStartHelper(array, lower = 0, upper = array.length - 1, depth = 0, depthLimit) {
    while (lower < upper) {
        if (!checkSort()) return;
        if (upper - lower < 10) {
            consoles.info(`Insertion Sort triggered. Partition size: ${upper - lower + 1}.`);
            await optimizedInsertionSortHelper(array, lower, upper);
            return;
        }
        if (depth >= depthLimit) {
            consoles.info(`Heap Sort triggered at depth ${depth}. Limit: ${depthLimit}.`);
            await optimizedHeapSortHelper(array, lower, upper);
            return;
        }
        
        const pivotIdx = await optimizedSplitHelper(array, lower, upper);
        if (pivotIdx === undefined || !checkSort()) return;
        
        consoles.info(`Quick Sort triggered. Current Depth: ${depth}. Limit: ${depthLimit}. Remaining Recursions: ${depthLimit - depth}`);
        depth++;
        if (pivotIdx - lower < upper - pivotIdx) {
            await optimizedQuickSortStartHelper(array, lower, pivotIdx - 1, depth, depthLimit);
            lower = pivotIdx + 1;
        } else {
            await optimizedQuickSortStartHelper(array, pivotIdx + 1, upper, depth, depthLimit);
            upper = pivotIdx - 1;
        }
    }
}

async function optimizedHeapSortHelper(array, low, high) {
    const size = high - low + 1;
    if (size <= 1) return;

    for (let i = (size >>> 1) - 1; i >= 0; i--) {
        if (!checkSort()) return;
        await optimizedHeapifyHelper(array, low, size, i);
    }

    for (let endOffset = size - 1; endOffset > 0; endOffset--) {
        if (!checkSort()) return;
        await swap(array, low, low + endOffset);
        await optimizedHeapifyHelper(array, low, endOffset, 0);
    }
}

async function optimizedHeapifyHelper(array, low, size, root) {
    const halfSize = size >>> 1;
    if (root >= halfSize) return;

    let hole = root;
    const rootObj = getObject(array, low + root);
    const rootHeight = rootObj.height;

    while (hole < halfSize) {
        if (!checkSort()) break;

        const childL = (hole << 1) + 1;
        const childR = childL + 1;

        let largestChild = childL;
        let largestChildObj = getObject(array, low + childL);

        if (childR < size) {
            const cRObj = getObject(array, low + childR);
            if (cRObj.height > largestChildObj.height) {
                largestChild = childR;
                largestChildObj = cRObj;
            }
        }

        if (rootHeight >= largestChildObj.height) break;

        setObject(array, low + hole, largestChildObj);

        hole = largestChild;
    }

    if (hole !== root) {
        setObject(array, low + hole, rootObj);
    }
}
async function optimizedInsertionSortHelper(array, low, high) {
    for (let i = low + 1; i <= high; i++) {
        if (!checkSort()) return;

        const temp = getObject(array, i);
        const iVal = temp.height;
        let j = i - 1;

        while (j >= low) {
            if (!checkSort()) break;

            const currObj = getObject(array, j);
            if (currObj.height <= iVal) break;
            await shift(array, j, j + 1);
            j--;
        }
        if (j + 1 !== i) {
            setObject(array, j + 1, temp);
        }
    }
}