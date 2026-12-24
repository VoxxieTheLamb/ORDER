async function radixSort(array) {
    const len = array.length;
    if (isLEQTo(len, 1)) {
        await endSort(array);
        return;
    }
    const SCALE = 10000;
    let maxVal = 0;
    for (let i = 0; i < len; i++) {
        window.loopCount++;
        if (!checkSort()) return;
        const val = Math.round(getValue(array, i) * SCALE);
        if (isGrThan(val, maxVal)) maxVal = val;
    }

    for (let exp = 1; Math.floor(maxVal / exp) > 0; exp *= 10) {
        window.loopCount++;
        if (!checkSort()) return;

        const buckets = Array.from({ length: 10 }, () => []);

        for (let i = 0; i < len; i++) {
            window.loopCount++;
            if (!checkSort()) return;
            const bar = getObject(array, i);
            const digit = Math.floor(Math.round(bar.height * SCALE) / exp) % 10;
            buckets[digit].push(bar);
        }

        let writeIdx = 0;
        for (let b = 0; b < 10; b++) {
            for (let k = 0; k < buckets[b].length; k++) {
                window.loopCount++;
                if (!checkSort()) return;

                const bar = buckets[b][k];
                setObject(array, writeIdx++, bar);
                const maxCanvasVal = window.maxValue || simCanvas.height;
                sendSwap(bar.height, maxCanvasVal);
                await drawBars(simCanvas.width, simCanvas.height);
                if (bar && bar.color === SWAP_COLOR) delete bar.color;
            }
        }
    }

    await endSort(array);
}