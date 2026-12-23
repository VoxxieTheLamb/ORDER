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
    if(!checkSort()) return;
    let valA = getObject(array, a);
    let valB = getObject(array, b);
    setObject(array, a, valB);
    setObject(array, b, valA);
    sendSwap();
    await drawBars(simCanvas.width, simCanvas.height);
}
async function swapS(array, a, b){
    let valA = getObject(array, a);
    let valB = getObject(array, b);
    setObject(array, a, valB);
    setObject(array, b, valA);
    sendSwap();
    await drawBars(simCanvas.width, simCanvas.height);
}
function stopSort() {
    if (window.isSorting) {
        window.isSorting = false;
        consoles.system("Sorting engine stopped.");
    }
}

function checkSort() {
    return Boolean(window.isSorting);
}
async function shuffle(array){
    let bar;
    for(let j = array.length - 1; j > 0; j--){
        bar = array[j];
        let tempC = bar.color;
        bar.color = "#00ff00";
        const randomIdx = Math.floor(Math.random() * (j + 1));
        await swapS(array, j, randomIdx);
        bar.color = tempC;
        await drawBars(simCanvas.width, simCanvas.height);
    }
    for(let j = array.length - 1; j >= 0; j--){
        bar = array[j];
        bar.pos = j;
    }
}
shuffleBtn.addEventListener('click', async () =>{
    await shuffle(barArray);
});
function highlightCurrentBar(bar){
    bar.tempC = bar.color;
    bar.color = "#00ff00";
}

function returnCurrentBar(bar){
    bar.color = bar.tempC;
}
function average(numbers) {
    if (numbers.length === 0) return 0; // Prevents dividing by zero
    
    let sum = 0;
    for (let i = 0; i < numbers.length; i++) {
        sum += numbers[i];
    }
    
    return sum / numbers.length;
}