async function doubleSelectionSort(array){
    let maxVal;
    let currentVal;
    let maxIdx;
    let minVal;
    let minIdx;
    for(let j = 0; j < array.length / 2; j++){
        window.loopCount++;
        maxVal = getValue(array, j);
        maxIdx = j;
        minIdx = j;
        minVal = getValue(array, j);
        for(let idx = j; idx < array.length - j; idx++){
            window.loopCount++;
            currentVal = getValue(array, idx);
            if(isGrThan(currentVal, maxVal)){
                maxIdx = idx;
                maxVal = currentVal;
            }
            if(isLeThan(currentVal, minVal)){
                minIdx = idx;
                minVal = currentVal;
            }
        }
        await swap(array, minIdx, j);
        if (isEqTo(maxIdx, j)){
            maxIdx = minIdx;
        }
        await swap(array, maxIdx, array.length - j - 1);
         if(!checkSort()) return;
    }
    await endSort(array);
    return;
}