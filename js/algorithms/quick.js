async function split(array, lower, upper){
    let pivot = getValue(array, upper);
    let wall = lower;
    for(let a = lower; a < upper; a++){
        let idx = getValue(array, a);
        if(idx <= pivot){
            await swap(array, a, wall);
            wall++;
            
        }
    }
     if(!checkSort()) return;
    await swap(array, wall, upper);
    return wall;
}
async function quickSortStart(array, lower = 0, upper = array.length - 1){
    if(lower >= upper) return;
    let pivotIdx = await split(array, lower, upper);
     if(!checkSort()) return;
    await quickSortStart(array, lower, pivotIdx - 1);
    await quickSortStart(array, pivotIdx + 1, upper);
    
}
async function quickSort(array){
    console.count("quickSort invoked");
    await quickSortStart(array);
    await endSort(array);
     if(!checkSort()) return;
}