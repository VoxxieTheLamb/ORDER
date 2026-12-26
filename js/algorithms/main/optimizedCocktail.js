async function optimizedCocktailSort(array) {
    let low = 0;
    let high = array.length - 1;
    const width = simCanvas.width;
    const height = simCanvas.height;

    while (isLeThan(low, high)) {
        window.loopCount++;
        let lastSwap = -1;

        for (let j = low; isLeThan(j, high); j++) {
            if (!checkSort()) return;
            window.loopCount++;
            const a = array[j];
            const b = array[j + 1];
            const aVal = getValue(array, j);
            const bVal = getValue(array, j + 1);

            if (!overhead) {
                highlightCurrentBar(a);
                highlightCurrentBar(b);
            }

            if (isGrThan(aVal, bVal)) {
                await swap(array, j, j + 1);
                if (!checkSort()) return;
                lastSwap = j;
            }

            if (!overhead) {
                returnCurrentBar(a);
                returnCurrentBar(b);
                await drawBars(width, height);
            }

            if (!checkSort()) return;
        }

        if (isEqTo(lastSwap, -1)) break;
        high = lastSwap;
        if (isGEQTo(low, high)) break;

        lastSwap = -1;
        for (let k = high; isGrThan(k, low); k--) {
            if (!checkSort()) return;
            window.loopCount++;
            const a = array[k];
            const b = array[k - 1];
            const aVal = getValue(array, k);
            const bVal = getValue(array, k - 1);

            if (!overhead) {
                highlightCurrentBar(a);
                highlightCurrentBar(b);
            }

            if (isLeThan(aVal, bVal)) {
                await swap(array, k, k - 1);
                if (!checkSort()) return;
                lastSwap = k;
            }

            if (!overhead) {
                returnCurrentBar(a);
                returnCurrentBar(b);
                await drawBars(width, height);
            }

            if (!checkSort()) return;
        }

        if (isEqTo(lastSwap, -1)) break;
        low = lastSwap;
    }

    if (checkSort()) await endSort(array);
}