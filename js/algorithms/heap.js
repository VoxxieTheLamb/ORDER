async function heapSort(array){
    for(let loop = Math.floor(array.length / 2) - 1; loop >= 0; loop--){
        await heapify(array, array.length, loop);
        if(!checkSort()) return;
    }
    for(let a =  array.length - 1; a > 0; a--){
        await swap(array, a, 0 );
        await heapify(array, a, 0);
        if(!checkSort()) return;
    }
    await endSort(array);
}
async function heapify(array, size, i){
    let parent = i;
    let largest = parent;
    let childL = (2 * parent) + 1;
    let childR = (2 * parent) + 2;
    let cLHeight;
    let cRHeight;
    let pHeight = getValue(array, largest);
    if(childL < size){
        cLHeight = getValue(array, childL);
    }
    if(cLHeight > pHeight){
        largest = childL;
        pHeight = getValue(array, largest);
    }
    if(childR < size){
        cRHeight = getValue(array, childR);
    }
    if(cRHeight > pHeight){
        largest = childR;
    }
    if(largest !== parent){
        await swap(array, largest, parent);
        await heapify(array, size, largest);
    }
    if(!checkSort()) return;
}