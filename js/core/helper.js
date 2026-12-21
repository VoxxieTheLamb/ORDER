function getValue(array, idx){
    window.readCount++;
    return (array[idx].height); 
}
function getObject(array, idx) {
    window.readCount++;
    return (array[idx]); 
}
function setValue(array, idx, newValue){
    window.writeCount++;
    return (array[idx].height = newValue);
}
function setObject(array, idx, newObject){
    window.writeCount++;
    return (array[idx] = newObject);
}
async function swap(array, a, b){
    let valA = getObject(array, a);
    let valB = getObject(array, b);
    setObject(array, a, valB);
    setObject(array, b, valA);
    await drawBars(simCanvas.width, simCanvas.height);
}
function stopSort(){
    window.isSorting = false;
}
function checkSort(){
    if(window.isSorting) return true;
    else {
        consoles.log("Sort Stopped!")
        return false;
    }
}
async function shuffle(array){
    for(let j = array.length - 1; j > 0; j--){
        let bar = array[j];
        let tempC = bar.color;
        bar.color = "#00ff00";
        const randomIdx = Math.floor(Math.random() * (j + 1));
        await swap(array, j, randomIdx);
        bar.color = tempC;
        await drawBars(simCanvas.width, simCanvas.height);
    }
}
shuffleBtn.addEventListener('click', async () =>{
    await shuffle(barArray);
});
function highlightCurrentBar(bar){
    bar.tempC = bar.color;
    bar.color = "#00ff00";
}
async function endSort(array){
    let waveWidth = Math.ceil(array.length * 0.2);
    for(let idx = 0; idx < array.length; idx++){
        highlightCurrentBar(array[idx]);
        if(idx - waveWidth >= 0) returnCurrentBar(array[idx - waveWidth]);
        await drawBars(simCanvas.width, simCanvas.height);
    }
    for(waveWidth; waveWidth !== 0; waveWidth--){
        returnCurrentBar(array[array.length - waveWidth]);
        await drawBars(simCanvas.width, simCanvas.height);
    }
    for(let idx = 0; idx < array.length; idx++){
        highlightCurrentBar(array[idx]);
    }
    await drawBars(simCanvas.width, simCanvas.height);
    await new Promise(resolve => setTimeout(resolve, 2000));
    for(let idx = 0; idx < array.length; idx++){
        returnCurrentBar(array[idx]);
    }
    await drawBars(simCanvas.width, simCanvas.height);
    consoles.log(`Sort: ${window.currentSort}`);
    consoles.log(`Reads: ${window.readCount}`);
    consoles.log(`Writes: ${window.writeCount}`);
    window.readCount = 0;
    window.writeCount = 0;
    window.sort++;
    sortBtn.innerText = "Sort!";
    window.isSorting = false;
}
function returnCurrentBar(bar){
    bar.color = bar.tempC;
}