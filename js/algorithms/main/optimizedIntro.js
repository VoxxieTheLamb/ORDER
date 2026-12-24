async function optimizedIntroSort(array) {
    if (isLEQTo(array.length, 1)) {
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
    if (isLEQTo(vLower, vMid)) {
        if (isLEQTo(vMid, vUpper)) {
            await swap(array, mid, upper);
        } else if (isLEQTo(vLower, vUpper)) {
            return;
        } else {
            await swap(array, lower, upper);
        }
    } else {
        if (isLEQTo(vLower, vUpper)) {
            await swap(array, lower, upper);
        } else if (isLEQTo(vMid, vUpper)) {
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
        window.loopCount++;
        let idx = getValue(array, a);
        if (isLEQTo(idx, pivot)) {
            if(isNEQTo(a, wall)) await swap(array, a, wall);
            wall++;
        }
    }
    if (!checkSort()) return;
    if (isNEQTo(upper, wall)) await swap(array, wall, upper);
    return wall;
}

async function optimizedQuickSortStartHelper(array, lower = 0, upper = array.length - 1, depth = 0, depthLimit) {
    while (isLeThan(lower, upper)) {
        window.loopCount++;
        if (!checkSort()) return;

        if (isLeThan(upper - lower, 10)) {
            pushTreeNode(`ins [${lower}..${upper}]`, lower, upper, 'insertion');
            try {
                consoles.info(`Insertion Sort triggered. Partition size: ${upper - lower + 1}.`);
                await optimizedInsertionSortHelper(array, lower, upper);
                return;
            } finally {
                popTreeNode();
            }
        }

        if (isGEQTo(depth, depthLimit)) {
            pushTreeNode(`heap [${lower}..${upper}]`, lower, upper, 'heap');
            try {
                consoles.info(`Heap Sort triggered at depth ${depth}. Limit: ${depthLimit}.`);
                await optimizedHeapSortHelper(array, lower, upper);
                return;
            } finally {
                popTreeNode();
            }
        }

        pushTreeNode(`quick [${lower}..${upper}]`, lower, upper, 'quick');
        try {
            const pivotIdx = await optimizedSplitHelper(array, lower, upper);
            if (isEqTo(pivotIdx, undefined) || !checkSort()) return;

            consoles.info(`Quick Sort triggered. Current Depth: ${depth}. Limit: ${depthLimit}. Remaining Recursions: ${depthLimit - depth}`);
            depth++;
            if (isLeThan(pivotIdx - lower, upper - pivotIdx)) {
                await optimizedQuickSortStartHelper(array, lower, pivotIdx - 1, depth, depthLimit);
                lower = pivotIdx + 1;
            } else {
                await optimizedQuickSortStartHelper(array, pivotIdx + 1, upper, depth, depthLimit);
                upper = pivotIdx - 1;
            }
        } finally {
            popTreeNode();
        }
    }
}

async function optimizedHeapSortHelper(array, low, high) {
    const size = high - low + 1;
    if (isLEQTo(size, 1)) return;
    
    for (let i = (size >>> 1) - 1; i >= 0; i--) {
        window.loopCount++;
        if (!checkSort()) return;
        await optimizedHeapifyHelper(array, low, size, i);
    }
    
    for (let endOffset = size - 1; endOffset > 0; endOffset--) {
        window.loopCount++;
        if (!checkSort()) return;
        await swap(array, low, low + endOffset);
        await optimizedHeapifyHelper(array, low, endOffset, 0);
    }
}

async function optimizedHeapifyHelper(array, low, size, root) {
    const halfSize = size >>> 1;
    if (isGEQTo(root, halfSize)) return;
    
    let hole = root;
    const rootObj = getObject(array, low + root);
    const rootHeight = rootObj.height;
    
    while (isLeThan(hole, halfSize)) {
        window.loopCount++;
        if (!checkSort()) break;
        const childL = (hole << 1) + 1;
        const childR = childL + 1;
        
        let largestChild = childL;
        let largestChildObj = getObject(array, low + childL);
        
        if (isLeThan(childR, size)) {
            const cRObj = getObject(array, low + childR);
            if (isGrThan(cRObj.height, largestChildObj.height)) {
                largestChild = childR;
                largestChildObj = cRObj;
            }
        }
        
        if (isGEQTo(rootHeight, largestChildObj.height)) break;
        
        setObject(array, low + hole, largestChildObj);
        
        hole = largestChild;
    }
    
    if (isNEQTo(hole, root)) {
        setObject(array, low + hole, rootObj);
    }
}
async function optimizedInsertionSortHelper(array, low, high) {
    for (let i = low + 1; i <= high; i++) {
        window.loopCount++;
        if (!checkSort()) return;
        
        const temp = getObject(array, i);
        const iVal = temp.height;
        let j = i - 1;
        
        while (isGEQTo(j, low)) {
            window.loopCount++;
            if (!checkSort()) break;
            
            const currObj = getObject(array, j);
            if (isLEQTo(currObj.height, iVal)) break;
            if (!overhead) await shift(array, j, j + 1);
            j--;
        }
        if (isNEQTo(j + 1, i)) {
            setObject(array, j + 1, temp);
        }
    }
}