async function optimizedBubbleSort(array){
    let hasSwapped = false;
    for(let idx = 0; idx < array.length - 1; idx++){
        window.loopCount++;
        hasSwapped = false;
        for(let j = 0; j < (array.length - 1) - idx; j++){
            window.loopCount++;
            let a = array[j];
            let b = array[j + 1];
            let aVal = getValue(array, j);
            let bVal = getValue(array, j + 1);
            if (!overhead)highlightCurrentBar(a);
            if (!overhead)highlightCurrentBar(b);
            if(isGrThan(aVal, bVal)){ 
                await swap(array, j, j + 1);
                hasSwapped = true;
            }
            if (!overhead)returnCurrentBar(a);
            if (!overhead)returnCurrentBar(b);
           if (!overhead) await drawBars(simCanvas.width, simCanvas.height);
            if(!checkSort()) return;
        }
        if(!hasSwapped) break;
    }
    await endSort(array);
    if(!checkSort()) return;
}