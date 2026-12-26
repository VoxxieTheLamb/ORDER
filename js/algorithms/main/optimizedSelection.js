async function optimizedBubbleSort(array) {
    let unsortedEnd = array.length - 1;
    const width = simCanvas.width;
    const height = simCanvas.height;

    while (isGrThan(unsortedEnd, 0)) {
        window.loopCount++;
        let lastSwap = -1;

        for (let j = 0; isLeThan(j, unsortedEnd); j++) {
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
        unsortedEnd = lastSwap;
    }

    if (checkSort()) await endSort(array);
}
