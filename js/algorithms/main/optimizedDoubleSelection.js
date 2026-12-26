async function optimizedDoubleSelectionSort(array) {
    const len = array.length;
    const halfLen = Math.floor(len / 2);

    for (let left = 0; left < halfLen; left++) {
        window.loopCount++;
        const right = len - left - 1;
        
        let minIdx = left;
        let maxIdx = left;
        let minVal = getValue(array, left);
        let maxVal = minVal;

        let idx = left + 1;

        while (idx < right) {
            window.loopCount++;
            const val1 = getValue(array, idx);
            const val2 = getValue(array, idx + 1);

            if (isGrThan(val1, val2)) {
                if (isGrThan(val1, maxVal)) {
                    maxVal = val1;
                    maxIdx = idx;
                }
                if (isLeThan(val2, minVal)) {
                    minVal = val2;
                    minIdx = idx + 1;
                }
            } else {
                if (isGrThan(val2, maxVal)) {
                    maxVal = val2;
                    maxIdx = idx + 1;
                }
                if (isLeThan(val1, minVal)) {
                    minVal = val1;
                    minIdx = idx;
                }
            }
            idx += 2;
        }

        if (idx === right) {
            window.loopCount++;
            const lastVal = getValue(array, right);
            if (isGrThan(lastVal, maxVal)) {
                maxVal = lastVal;
                maxIdx = right;
            }
            if (isLeThan(lastVal, minVal)) {
                minVal = lastVal;
                minIdx = right;
            }
        }

        // Swap minimum to the left boundary
        if (isNEQTo(minIdx, left)) {
            await swap(array, minIdx, left);
            if (isEqTo(maxIdx, left)) {
                maxIdx = minIdx;
            }
        }

        if (isNEQTo(maxIdx, right)) {
            await swap(array, maxIdx, right);
        }

        if (!checkSort()) return;
    }

    await endSort(array);
}