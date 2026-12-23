async function oSplit(array, lower, upper){
    let pivot = getValue(array, upper);
    let wall = lower;
    for(let a = lower; a < upper; a++){
        let idx = getValue(array, a);
        if(idx <= pivot){
            if(a !== wall) await swap(array, a, wall);
            wall++;
            
        }
    }
    if(!checkSort()) return;
    if(upper !== wall) await swap(array, wall, upper);
    return wall;
}
async function optimizedQuickSortStart(array, lower = 0, upper = array.length - 1){
    if(lower >= upper) return;
    let pivotIdx = await oSplit(array, lower, upper);
    if(!checkSort()) return;
    await optimizedQuickSortStart(array, lower, pivotIdx - 1);
    await optimizedQuickSortStart(array, pivotIdx + 1, upper);
    
}
async function optimizedQuickSort(array){
    console.count("quickSort invoked");
    await optimizedQuickSortStart(array);
    await endSort(array);
    if(!checkSort()) return;
}