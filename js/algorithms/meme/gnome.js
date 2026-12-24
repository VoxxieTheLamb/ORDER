async function gnomeSort(array) {
    let i = 1;

    while (i < array.length) {
        window.loopCount++;
        if (isEqTo(i, 0)) {
            i++;
            continue;
        }
        if(!checkSort()) return;
        let aVal = getValue(array, i);
        let bVal = getValue(array, i - 1);

        if (isGEQTo(aVal , bVal)) {
            i++;
        } else {
            await swap(array, i, i - 1);
            i--;
        }
    }

    await endSort(array);
}