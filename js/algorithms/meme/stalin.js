async function stalinSort(array) {
    const maxVal = array.length;
    let survivor = array[0];
    let sVal = getValue(array, 0);
    sendSurvive(sVal, maxVal);
    
    for (let idx = 1; idx < array.length; idx++) {
        window.loopCount++;
        let a = array[idx];
        let aVal = getValue(array, idx);
        
        if (isGEQTo(aVal, sVal)) {
            survivor = a;
            sVal = aVal;
            sendSurvive(aVal, maxVal);
        } else {
            sendEliminated(aVal, maxVal);
            array.splice(idx, 1);
            window.writeCount++;
            idx--;
        }
        
        if (!checkSort()) return;
        await drawBars(simCanvas.width, simCanvas.height);
    }
    consoles.info(`${array.length} bars remain. ${maxVal - array.length} bars deported. Long live the USSR.`);
    await endSort(array);
}