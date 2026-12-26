async function bogoSort(array) {
    const len = array.length;
    const lastIdx = len - 1;
    const width = simCanvas.width;
    const height = simCanvas.height;

    while (true) {
        if (!checkSort()) return;
        window.loopCount++;

        let isSorted = true;
        if (isGrThan(len, 1)) {
            let prevVal = getValue(array, 0);
            for (let idx = 1; isLeThan(idx, len); idx++) {
                window.loopCount++;
                const currVal = getValue(array, idx);
                if (isGrThan(prevVal, currVal)) {
                    isSorted = false;
                    break;
                }
                prevVal = currVal;
            }
        }

        if (isSorted) break;

        let didSwap = false;
        for (let j = lastIdx; isGrThan(j, 0); j--) {
            if (!checkSort()) return;
            window.loopCount++;
            const randomIdx = Math.floor(Math.random() * (j + 1));
            if (isNEQTo(j, randomIdx)) {
                await swap(array, j, randomIdx);
                if (!checkSort()) return;
                didSwap = true;
            }
        }

        if (didSwap && !overhead) {
            await drawBars(width, height);
            if (!checkSort()) return;
        }
    }

    if (!checkSort()) return;
    await endSort(array);

    if (isGrThan(len, 20)) {
        let chance = 1n;
        for (let a = len; isGrThan(a, 1); a--) {
            window.loopCount++;
            chance *= BigInt(a);
        }
        consoles.system(`Statistically unlikely probability occurence. Array length: ${window.bars}. Probability of one particular arrangement in a single shuffle: 1 in ${chance}.`);
    }
}