async function optimizedCocktailSort(array){
    let low = 0;
    let high = array.length - 1;
    for(let loop = 0; loop < (array.length - 1) / 2; loop++){
        window.loopCount++;
        let isNotSorted = false;
        for(let j = low; j < high; j++){
            window.loopCount++;
            let a = array[j];
            let b = array[j + 1];
            let aVal = getValue(array, j);
            let bVal = getValue(array, j + 1);
            highlightCurrentBar(a);
            highlightCurrentBar(b);
            if(isGrThan(aVal, bVal)) {
                await swap(array, j, j + 1);
                isNotSorted = true;
            }
            returnCurrentBar(a);
            returnCurrentBar(b);
            await drawBars(simCanvas.width, simCanvas.height);
            if(!checkSort()) return;
            
        }
        high--;
        if(!isNotSorted) break;
        isNotSorted = false;
        for(let k = high; k > low; k--){
            window.loopCount++;
            let a = array[k];
            let b = array[k - 1];
            let aVal = getValue(array, k);
            let bVal = getValue(array, k - 1);
            highlightCurrentBar(a);
            highlightCurrentBar(b);
            if(isLeThan(aVal, bVal)) {
                await swap(array, k, k - 1);
                isNotSorted = true;
            }
            returnCurrentBar(a);
            returnCurrentBar(b);
            await drawBars(simCanvas.width, simCanvas.height);
            if(!checkSort()) return;
            
        }
        low++;
        if(!isNotSorted) break;
    }
    await endSort(array);
    return;
}