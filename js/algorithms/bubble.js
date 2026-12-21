async function bubbleSort(array){
    for(let idx = 0; idx < array.length - 1; idx++){
        for(let j = 0; j < (array.length - 1) - idx; j++){
            let a = array[j];
            let b = array[j + 1];
            highlightCurrentBar(a);
            highlightCurrentBar(b);
            if(a.height > b.height) await swap(array, j, j + 1);
            returnCurrentBar(a);
            returnCurrentBar(b);
            await drawBars(simCanvas.width, simCanvas.height);
            if(!checkSort()) return;
        }
    }
    await endSort(array);
    if(!checkSort()) return;
}