async function advancedBogoSort(array) {
    let locked = 0;
    let shuffles = 0;

    while (locked < array.length - 1) {
        window.loopCount++;
        let isSorted = true;

        for (let idx = locked; idx < array.length - 1; idx++) {
            window.loopCount++;
            let iVal = getValue(array, idx);
            let jVal = getValue(array, idx + 1);
            if(!checkSort()) return;
            if (isGrThan(iVal, jVal)) {
                isSorted = false;
                await swap(array, idx, idx + 1);
                await drawBars(simCanvas.width, simCanvas.height);
                if(!checkSort()) return;
                break;
                
            }
        }
        if (isSorted) break;
        let minVal = getValue(array, locked);
        let isSmallest = true;
        for (let k = locked + 1; k < array.length; k++) {
            window.loopCount++;
            if (isLeThan(getValue(array, k), minVal)) {
                isSmallest = false;
                if(!checkSort()) return;
                break;
            }
        }

        if (isSmallest) {
            locked++;
            continue;
        }

        shuffles++;
        for (let j = array.length - 1; j > locked; j--) {
            window.loopCount++;
            const randomIdx = locked + Math.floor(Math.random() * (j - locked + 1));
            await swap(array, j, randomIdx);
            await drawBars(simCanvas.width, simCanvas.height);
        }
        if(!checkSort()) return;
    }

    await endSort(array);

    if (isGrThan(array.length, 20)) {
        let chance = 1n;
        for (let a = array.length; a > 0; a--) {
            window.loopCount++;
            chance *= BigInt(a);
        }
        consoles.system(
            `Advanced Bogo completed in ${shuffles} shuffles! Array length: ${window.bars}. ` +
            `Standard single-shuffle probability: 1 in ${chance}.`
        );
    }
}