async function selectionSort(array){
    let maxVal;
    let currentVal;
    let maxIdx;
    for(let j = 0; j < array.length; j++){
        maxVal = getValue(array, 0);
        maxIdx = 0;
        for(let idx = 0; idx < array.length - j; idx++){
            currentVal = getValue(array, idx);
            if(currentVal > maxVal){
                maxIdx = idx;
                maxVal = currentVal;
            }
            if(!checkSort()) return;
        }
        await swap(array, maxIdx, array.length - j - 1);
        if(!checkSort()) return;
    }
    await endSort(array);
    return;
}