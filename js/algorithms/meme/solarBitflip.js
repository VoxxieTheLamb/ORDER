async function solarBitflipSort(array, maxBits = null) {
    if (!maxBits) {
        const maxVal = Math.max(...array.map((_, idx) => getValue(array, idx)));
        maxBits = isGrThan(maxVal, 0) ? Math.floor(Math.log2(maxVal)) + 1 : 1;
    }
    
    let isSorted = false;
    
    while (!isSorted) {
        window.loopCount++;
        for (let i = 0; i < array.length; i++) {
            window.loopCount++;
            let cHeight = getValue(array, i);
            cHeight ^= 1 << Math.floor(Math.random() * maxBits);
            setValue(array, i, cHeight);
            
            if (!checkSort()) return;
            
            isSorted = true;
            for (let k = 0; k < array.length - 1; k++) {
                window.loopCount++;
                if (isGrThan(getValue(array, k), getValue(array, k + 1))) {
                    isSorted = false;
                    break;
                }
                if(!checkSort()) return;
            }
            if (isSorted) break;
        }
    }
    
    await endSort(array);
}