async function advancedBogoSort(array) {
    const len = array.length;
    const width = simCanvas.width;
    const height = simCanvas.height;
    let shuffles = 0;

    if (isGrThan(len, 1)) {
        const sortedValues = new Array(len);
        for (let i = 0; isLeThan(i, len); i++) {
            window.loopCount++;
            sortedValues[i] = getValue(array, i);
        }
        sortedValues.sort((a, b) => a - b);

        const unlocked = [];
        for (let i = 0; isLeThan(i, len); i++) {
            window.loopCount++;
            if (isNEQTo(getValue(array, i), sortedValues[i])) {
                unlocked.push(i);
            }
        }

        while (isGrThan(unlocked.length, 1)) {
            if (!checkSort()) return;
            window.loopCount++;
            shuffles++;

            let didSwap = false;
            for (let j = unlocked.length - 1; isGrThan(j, 0); j--) {
                if (!checkSort()) return;
                window.loopCount++;
                const randomSlot = Math.floor(Math.random() * (j + 1));
                if (isNEQTo(j, randomSlot)) {
                    await swap(array, unlocked[j], unlocked[randomSlot]);
                    if (!checkSort()) return;
                    didSwap = true;
                }
            }

            if (didSwap && !overhead) {
                await drawBars(width, height);
                if (!checkSort()) return;
            }

            let writeIdx = 0;
            for (let readIdx = 0; isLeThan(readIdx, unlocked.length); readIdx++) {
                window.loopCount++;
                const arrIdx = unlocked[readIdx];
                if (isNEQTo(getValue(array, arrIdx), sortedValues[arrIdx])) {
                    unlocked[writeIdx++] = arrIdx;
                }
            }
            unlocked.length = writeIdx;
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
        consoles.system(
            `Advanced Bogo completed in ${shuffles} shuffles! Array length: ${window.bars}. ` +
            `Standard single-shuffle probability: 1 in ${chance}.`
        );
    }
}