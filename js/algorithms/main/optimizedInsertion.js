async function optimizedInsertionSort(array) {
    const len = array.length;
    
    for (let i = 1; i < len; i++) {
        window.loopCount++;
        if (!checkSort()) return;
        let temp = array[i];
        const iVal = getValue(array, i);
        let j = i - 1;
        while (isGEQTo(j, 0) && isGrThan(getValue(array, j), iVal)) {
            window.loopCount++;
            if (!checkSort()) return;
            
            if (!overhead) await shift(array, j, j + 1);
            j--;
        }
        temp = setObject(array, j + 1, temp);
    }
    await endSort(array);
}