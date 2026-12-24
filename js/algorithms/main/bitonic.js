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