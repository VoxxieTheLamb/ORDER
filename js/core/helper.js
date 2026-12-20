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
    else return false;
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