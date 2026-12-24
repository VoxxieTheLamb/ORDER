async function insertionSort(array){
    for(let i = 1; i < array.length ; i++){
        window.loopCount++;
        let temp = array[i];
        for (let j = i - 1; j >= 0; j--){
            window.loopCount++;
            let jVal = getValue(array, j);
            let iVal = getValue(array, temp);
            if(!checkSort()) return;
            if(isLeThan(iVal, jVal)){
                await swap(array, j, j + 1);
            } else break;
        }
        if(!checkSort()) return;
    }
    await endSort(array);
}