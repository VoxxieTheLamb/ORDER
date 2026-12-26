async function optimizedMergeSort(array) {
    if (isLEQTo(array.length, 1)) {
        if (checkSort()) await endSort(array);
        return;
    }
    const buffer = new Array(array.length);
    await optimizedMergeSortHelper(array, 0, array.length - 1, buffer);
    if (checkSort()) await endSort(array);
}

async function optimizedMergeSortHelper(array, left, right, buffer) {
    const isBase = isGEQTo(left, right);
    pushTreeNode(`merge [${left}..${right}]`, left, right, isBase ? 'base' : 'split');
    try {
        if (isBase || !checkSort()) return;
        window.loopCount++;

        const mid = (left + right) >>> 1;
        await optimizedMergeSortHelper(array, left, mid, buffer);
        if (!checkSort()) return;

        await optimizedMergeSortHelper(array, mid + 1, right, buffer);
        if (!checkSort()) return;

        if (isLEQTo(getValue(array, mid), getValue(array, mid + 1))) return;

        await optimizedMergeRanges(array, left, mid, right, buffer);
    } finally {
        popTreeNode();
    }
}

async function optimizedMergeRanges(array, left, mid, right, buffer) {
    let i = left;
    let j = mid + 1;
    let k = 0;

    let leftObj = getObject(array, i);
    let rightObj = getObject(array, j);

    while (true) {
        window.loopCount++;
        if (!checkSort()) return;

        if (isLEQTo(leftObj.height, rightObj.height)) {
            buffer[k++] = leftObj;
            i++;
            if (isGrThan(i, mid)) break;
            leftObj = getObject(array, i);
        } else {
            buffer[k++] = rightObj;
            j++;
            if (isGrThan(j, right)) break;
            rightObj = getObject(array, j);
        }
    }

    while (isLEQTo(i, mid)) {
        window.loopCount++;
        if (!checkSort()) return;
        buffer[k++] = getObject(array, i++);
    }

    while (isLEQTo(j, right)) {
        window.loopCount++;
        if (!checkSort()) return;
        buffer[k++] = getObject(array, j++);
    }

    const width = simCanvas.width;
    const height = simCanvas.height;
    const maxVal = window.maxValue || height;

    for (let idx = 0; isLeThan(idx, k); idx++) {
        window.loopCount++;
        if (!checkSort()) return;

        const bar = buffer[idx];
        setObject(array, left + idx, bar);

        if (!overhead) {
            sendSwap(bar.height, maxVal);
            await drawBars(width, height);
            if (bar && isEqTo(bar.color, SWAP_COLOR)) delete bar.color;
        }
    }
}