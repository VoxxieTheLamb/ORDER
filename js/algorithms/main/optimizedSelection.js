async function optimizedSelectionSort(array){
    let maxVal;
    let currentVal;
    let maxIdx;
    for(let j = 0; j < array.length - 1; j++){
        window.loopCount++;
        maxVal = getValue(array, 0);
        maxIdx = 0;
        for(let idx = 1; idx < array.length - j; idx++){
            window.loopCount++;
            currentVal = getValue(array, idx);
            if(isGrThan(currentVal, maxVal)){
                maxIdx = idx;
                maxVal = currentVal;
            }
        }
        if(isNEQTo(maxIdx, array.length - j - 1)){
            await swap(array, maxIdx, array.length - j - 1);
        }
        if(!checkSort()) return;
    }
    await endSort(array);
    return;
}