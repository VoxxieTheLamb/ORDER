async function cocktailSort(array){
    for(let idx = 0; idx < (array.length - 1) / 2; idx++){
        window.loopCount++;
        for(let j = 0; j < (array.length - 1) - idx; j++){
            window.loopCount++;
            let a = array[j];
            let b = array[j + 1];
            let aVal = getValue(array, j);
            let bVal = getValue(array, j + 1);
            highlightCurrentBar(a);
            highlightCurrentBar(b);
            if(isGrThan(aVal, bVal)) await swap(array, j, j + 1);
            returnCurrentBar(a);
            returnCurrentBar(b);
            await drawBars(simCanvas.width, simCanvas.height);
            if(!checkSort()) return;
        }
        for(let k = (array.length - 1); k > 0 + idx; k--){
            window.loopCount++;
            let a = array[k];
            let b = array[k - 1];
            let aVal = getValue(array, k);
            let bVal = getValue(array, k - 1);
            highlightCurrentBar(a);
            highlightCurrentBar(b);
            if(isLeThan(aVal, bVal)) await swap(array, k, k - 1);
            returnCurrentBar(a);
            returnCurrentBar(b);
            await drawBars(simCanvas.width, simCanvas.height);
            if(!checkSort()) return;
        }
    }
    await endSort(array);
    return;
}