async function heapSort(array){
    for(let loop = Math.floor(array.length / 2) - 1; loop >= 0; loop--){
        window.loopCount++;
        await heapify(array, array.length, loop);
        if(!checkSort()) return;
    }
    for(let a =  array.length - 1; a > 0; a--){
        window.loopCount++;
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
    if(isLeThan(childL, size)){
        cLHeight = getValue(array, childL);
    }
    if(isGrThan(cLHeight, pHeight)){
        largest = childL;
        pHeight = getValue(array, largest);
    }
    if(isLeThan(childR, size)){
        cRHeight = getValue(array, childR);
    }
    if(isGrThan(cRHeight, pHeight)){
        largest = childR;
    }
    if(isNEQTo(largest, parent)){
        await swap(array, largest, parent);
        await heapify(array, size, largest);
    }
    if(!checkSort()) return;
}