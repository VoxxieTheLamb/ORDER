async function optimizedInsertionSort(array) {
    const len = array.length;
    
    for (let i = 1; i < len; i++) {
        if (!checkSort()) return;
        let temp = array[i];
        const iVal = getValue(array, i);
        let j = i - 1;
        while (j >= 0 && getValue(array, j) > iVal) {
            if (!checkSort()) return;
            
            await shift(array, j, j + 1);
            j--;
        }
        temp = setObject(array, j + 1, temp);
    }
    await endSort(array);
}