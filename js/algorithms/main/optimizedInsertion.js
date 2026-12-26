async function optimizedInsertionSort(array) {
    const len = array.length;

    for (let i = 1; i < len; i++) {
        window.loopCount++;
        if (!checkSort()) return;

        let j = i - 1;
        const iVal = getValue(array, i);
        if (!isGrThan(getValue(array, j), iVal)) continue;

        const temp = array[i];
        if (!overhead) await shift(array, j, i);
        j--;

        while (isGEQTo(j, 0) && isGrThan(getValue(array, j), iVal)) {
            window.loopCount++;
            if (!checkSort()) return;

            if (!overhead) await shift(array, j, j + 1);
            j--;
        }

        if (!checkSort()) return;
        setObject(array, j + 1, temp);
    }

    if (checkSort()) await endSort(array);
}
