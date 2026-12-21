async function bogoSort(array){
    let isSorted = false;
    let amount = 0;
    while(!isSorted){
        for(let idx = 0; idx < array.length - 1; idx++){
            let iVal = getValue(array, idx);
            let jVal = getValue(array, idx + 1);
            if(iVal > jVal) break;
            else {
                amount++;
                if(!checkSort()) return;
            }
            if(!checkSort()) return;
        }
        if(amount === array.length - 1) isSorted = true; 
        else {
            amount = 0;
            for(let j = array.length - 1; j > 0; j--){
                const randomIdx = Math.floor(Math.random() * (j + 1));
                await swap(array, j, randomIdx);
                await drawBars(simCanvas.width, simCanvas.height);
            }
            if(!checkSort()) return;
        };
        if(!checkSort()) return;
    }
    await endSort(array);
    if(array.length > 20){
        let chance;
        let temp = 1n;
        for(let a = array.length; a > 0; a--){
            temp *= BigInt(a);
        }
        chance = temp;
        consoles.system(`Statistically unlikely probability occurence. Array length: ${window.bars}. Probability of one particular arrangement in a single shuffle: 1 in ${chance}.`)
    }
}