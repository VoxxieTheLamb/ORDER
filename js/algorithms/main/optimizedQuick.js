async function oSplit(array, lower, upper){
    let pivot = getValue(array, upper);
    let wall = lower;
    for(let a = lower; a < upper; a++){
        window.loopCount++;
        let idx = getValue(array, a);
        if(isLEQTo(idx, pivot)){
            if(isNEQTo(a, wall)) await swap(array, a, wall);
            wall++;
            
        }
    }
    if(!checkSort()) return;
    if(isNEQTo(upper, wall)) await swap(array, wall, upper);
    return wall;
}
async function optimizedQuickSortStart(array, lower = 0, upper = array.length - 1){
    if(isGEQTo(lower, upper)) return;
    let pivotIdx = await oSplit(array, lower, upper);
    if(!checkSort()) return;
    await optimizedQuickSortStart(array, lower, pivotIdx - 1);
    await optimizedQuickSortStart(array, pivotIdx + 1, upper);
    
}
async function optimizedQuickSort(array){
    await optimizedQuickSortStart(array);
    await endSort(array);
    if(!checkSort()) return;
}