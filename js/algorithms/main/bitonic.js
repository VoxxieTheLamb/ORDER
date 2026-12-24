async function bitonicSort(array) {
    const n = array.length;
    if (isLEQTo(n, 1)) {
        await endSort(array);
        return;
    }

    for (let k = 2; k <= n; k <<= 1) {
        window.loopCount++;
        for (let j = k >> 1; j > 0; j >>= 1) {
            window.loopCount++;
            for (let i = 0; i < n; i++) {
                window.loopCount++;
                if (!checkSort()) return;

                const l = i ^ j;
                if (l > i && l < n) {
                    const ascending = (i & k) === 0;
                    const aVal = getValue(array, i);
                    const bVal = getValue(array, l);

                    if ((ascending && isGrThan(aVal, bVal)) || (!ascending && isLeThan(aVal, bVal))) {
                        await swap(array, i, l);
                    }
                }
            }
        }
    }

    await endSort(array);
}
async function bitonicSortRange(array, low, count, dir) {
    const high = low + count - 1;
    const isBase = isLEQTo(count, 1);
    pushTreeNode(`bitonic [${low}..${high}]`, low, high, isBase ? 'base' : 'network');
    try {
        if (isBase || !checkSort()) return;
        window.loopCount++;

        const m = Math.floor(count / 2);
        await bitonicSortRange(array, low, m, !dir);
        await bitonicSortRange(array, low + m, count - m, dir);
        await bitonicMergeRange(array, low, count, dir);
    } finally {
        popTreeNode();
    }
}