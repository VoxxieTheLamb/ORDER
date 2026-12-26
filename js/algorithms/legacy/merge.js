async function mergeSort(array) {
    if (isLEQTo(array.length, 1)) {
        await endSort(array);
        return;
    }
    await mergeSortHelper(array, 0, array.length - 1);
    if (!checkSort()) return;
    await endSort(array);
}

async function mergeSortHelper(array, left, right) {
    const isBase = isGEQTo(left, right);
    pushTreeNode(`merge [${left}..${right}]`, left, right, isBase ? 'base' : 'split');
    try {
        if (isBase || !checkSort()) return;
        window.loopCount++;

        const mid = (left + right) >>> 1;
        await mergeSortHelper(array, left, mid);
        await mergeSortHelper(array, mid + 1, right);
        if (!checkSort()) return;

        await mergeRanges(array, left, mid, right);
    } finally {
        popTreeNode();
    }
}

async function mergeRanges(array, left, mid, right) {
    const temp = [];
    let i = left;
    let j = mid + 1;

    while (isLEQTo(i, mid) && isLEQTo(j, right)) {
        window.loopCount++;
        if (!checkSort()) return;

        const leftObj = getObject(array, i);
        const rightObj = getObject(array, j);

        if (isLEQTo(leftObj.height, rightObj.height)) {
            temp.push(leftObj);
            i++;
        } else {
            temp.push(rightObj);
            j++;
        }
    }

    while (isLEQTo(i, mid)) {
        window.loopCount++;
        if (!checkSort()) return;
        temp.push(getObject(array, i++));
    }

    while (isLEQTo(j, right)) {
        window.loopCount++;
        if (!checkSort()) return;
        temp.push(getObject(array, j++));
    }

    for (let k = 0; k < temp.length; k++) {
        window.loopCount++;
        if (!checkSort()) return;

        const bar = temp[k];
        setObject(array, left + k, bar);
        const maxVal = window.maxValue || simCanvas.height;
        sendSwap(bar.height, maxVal);
        await drawBars(simCanvas.width, simCanvas.height);
        if (bar && bar.color === SWAP_COLOR) delete bar.color;
    }
}
