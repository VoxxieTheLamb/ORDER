const activeReadTimers = new WeakMap();

function flashReadBar(bar) {
    if (overhead || !bar) return;
    if (bar.color !== SWAP_COLOR) {
        bar.color = READ_COLOR;
    }
    const prevTimer = activeReadTimers.get(bar);
    if (prevTimer) clearTimeout(prevTimer);
    const timer = setTimeout(() => {
        if (bar.color === READ_COLOR) {
            delete bar.color;
        }
        activeReadTimers.delete(bar);
    }, Math.max(30, (window.delay || 16) * 1.5));
    activeReadTimers.set(bar, timer);
}

function getValue(array, idx) {
    window.readCount++;
    if(!overhead) flashReadBar(array[idx]);
    return array[idx].height;
}

function getObject(array, idx) {
    window.readCount++;
    if(!overhead) flashReadBar(array[idx]);
    return array[idx];
}

function setValue(array, idx, newValue) {
    window.writeCount++;
    array[idx].height = newValue;
    array[idx].color = SWAP_COLOR;
    return newValue;
}

function setObject(array, idx, newObject) {
    window.writeCount++;
    array[idx] = newObject;
    if (newObject) newObject.color = SWAP_COLOR;
    return newObject;
}

async function swap(array, a, b) {
    if (!checkSort()) return;
    const barA = getObject(array, a);
    const barB = getObject(array, b);
    window.swapCount++;
    if (barA) barA.color = SWAP_COLOR;
    if (barB) barB.color = SWAP_COLOR;
    setObject(array, a, barB);
    setObject(array, b, barA);
    
    if (array[a]) {
        const maxVal = window.maxValue || simCanvas.height;
        if (!overhead) sendSwap(array[a].height, maxVal);
    }
    
    await drawBars(simCanvas.width, simCanvas.height);
    if (barB && barB.color === SWAP_COLOR) delete array[a].color;
    if (barA && barA.color === SWAP_COLOR) delete array[b].color;
}

async function shift(array, fromIdx, toIdx) {
    if (!checkSort()) return;
    
    const bar = array[fromIdx];
    window.readCount++;
    window.writeCount++;
    window.swapCount++;
    
    if (bar) {
        const prevTimer = activeReadTimers.get(bar);
        if (prevTimer) {
            clearTimeout(prevTimer);
            activeReadTimers.delete(bar);
        }
        bar.color = SWAP_COLOR;
    }
    
    array[toIdx] = bar;
    
    sendSwap();
    if (!checkSort()) return;
    if (!overhead) await drawBars(simCanvas.width, simCanvas.height);
    if (!checkSort()) return;
    
    if (bar && bar.color === SWAP_COLOR) {
        delete bar.color;
    }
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
    consoles.warn("Warning: Stopping an Algorithm early may cause errors.")
    if (window.isSorting) {
        window.isSorting = false;
        consoles.system("Sorting engine stopped.");
    }
}

function checkSort() {
    return Boolean(window.isSorting);
}

async function shuffle(array) {
    for (let j = array.length - 1; j > 0; j--) {
        const randomIdx = Math.floor(Math.random() * (j + 1));
        const barA = array[j];
        const barB = array[randomIdx];
        
        barA.color = SWAP_COLOR;
        barB.color = SWAP_COLOR;
        
        array[j] = barB;
        array[randomIdx] = barA;
        
        sendSwap();
        // await drawBars(simCanvas.width, simCanvas.height);
        // This.
        delete barA.color;
        delete barB.color;
    }
    
    for (let j = array.length - 1; j >= 0; j--) {
        array[j].pos = j;
        delete array[j].color;
    }
    
    window.readCount = 0;
    window.writeCount = 0;
    await drawBars(simCanvas.width, simCanvas.height);
}

shuffleBtn.addEventListener('click', async () =>{
    await shuffle(barArray);
});

function highlightCurrentBar(bar){
    bar.tempC = bar.color;
    bar.color = "#00ff00";
}

function highlightReadBar(bar){
    bar.tempsC = bar.color;
    bar.color = "#ffe100";
}

function returnReadBar(bar){
    bar.color = bar.tempsC;
}

function returnCurrentBar(bar){
    bar.color = bar.tempC;
}


window.checkbox.addEventListener('change', (event) => {
  if (event.target.checked) {
    window.overhead = true;
    consoles.system("Overhead turned on. It seems the user is a nerd.");
  } else {
    window.overhead = false;
    consoles.system("Overhead off. Did the user's little brother want to watch? Interesting.");
  }
});