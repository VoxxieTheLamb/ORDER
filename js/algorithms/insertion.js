async function insertionSort(array){
    for(let i = 1; i < array.length ; i++){
        let temp = array[i];
        for (let j = i - 1; j >= 0; j--){
            let jVal = getValue(array, j);
            let iVal = temp.height;
            if(!checkSort()) return;
            if(iVal < jVal){
                await swap(array, j, j + 1);
            } else break;
        }
        if(!checkSort()) return;
    }
    await endSort(array);
}