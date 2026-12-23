async function optimizedSelectionSort(array){
    let maxVal;
    let currentVal;
    let maxIdx;
    for(let j = 0; j < array.length - 1; j++){
        maxVal = getValue(array, 0);
        maxIdx = 0;
        for(let idx = 1; idx < array.length - j; idx++){
            currentVal = getValue(array, idx);
            if(currentVal > maxVal){
                maxIdx = idx;
                maxVal = currentVal;
            }
        }
        if(maxIdx !== array.length - j - 1){
            await swap(array, maxIdx, array.length - j - 1);
        }
        if(!checkSort()) return;
    }
    await endSort(array);
    return;
}