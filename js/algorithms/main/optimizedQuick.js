async function optimizedMedianOfThree(array, lower, upper) {
    const mid = (lower + upper) >> 1;
    let lowVal = getValue(array, lower);
    let midVal = getValue(array, mid);
    let upVal = getValue(array, upper);

    if (isLEQTo(midVal, lowVal)) {
        await swap(array, lower, mid);
        [lowVal, midVal] = [midVal, lowVal];
    }
    if (isLEQTo(upVal, lowVal)) {
        await swap(array, lower, upper);
        [lowVal, upVal] = [upVal, lowVal];
    }
    if (isLEQTo(upVal, midVal)) {
        await swap(array, mid, upper);
        [midVal, upVal] = [upVal, midVal];
    }

    if (isNEQTo(mid, upper - 1)) {
        await swap(array, mid, upper - 1);
    }
    return midVal;
}

async function oSplit(array, lower, upper) {
    if (isGEQTo(lower, upper)) return lower;

    if (isEqTo(upper - lower, 1)) {
        if (isGrThan(getValue(array, lower), getValue(array, upper))) {
            await swap(array, lower, upper);
        }
        return lower;
    }

    const pivot = await optimizedMedianOfThree(array, lower, upper);
    if (!checkSort()) return -1;

    let wall = lower + 1;
    const pivotPos = upper - 1;

    for (let a = lower + 1; isLeThan(a, pivotPos); a++) {
        if (!checkSort()) return -1;
        window.loopCount++;
        if (isLEQTo(getValue(array, a), pivot)) {
            if (isNEQTo(a, wall)) await swap(array, a, wall);
            wall++;
        }
    }

    if (!checkSort()) return -1;
    if (isNEQTo(pivotPos, wall)) await swap(array, wall, pivotPos);
    return wall;
}

async function optimizedQuickSortStart(array, lower = 0, upper = array.length - 1) {
    while (true) {
        const isBase = isGEQTo(lower, upper);
        pushTreeNode(`quick [${lower}..${upper}]`, lower, upper, isBase ? 'base' : 'partition');
        try {
            if (isBase || !checkSort()) return;

            const pivotIdx = await oSplit(array, lower, upper);
            if (isEqTo(pivotIdx, -1) || !checkSort()) return;

            const leftSize = pivotIdx - lower;
            const rightSize = upper - pivotIdx;

            if (isLeThan(leftSize, rightSize)) {
                await optimizedQuickSortStart(array, lower, pivotIdx - 1);
                lower = pivotIdx + 1;
            } else {
                await optimizedQuickSortStart(array, pivotIdx + 1, upper);
                upper = pivotIdx - 1;
            }
        } finally {
            popTreeNode();
        }
    }
}

async function optimizedQuickSort(array) {
    await optimizedQuickSortStart(array);
    if (checkSort()) await endSort(array);
}