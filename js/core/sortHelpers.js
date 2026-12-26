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
    if (!overhead) flashReadBar(array[idx]);
    return array[idx].height;
}

function getObject(array, idx) {
    window.readCount++;
    if (!overhead) flashReadBar(array[idx]);
    return array[idx];
}

function setValue(array, idx, newValue) {
    window.writeCount++;
    const bar = array[idx];
    bar.height = newValue;
    if (!overhead) bar.color = SWAP_COLOR;
    return newValue;
}

function setObject(array, idx, newObject) {
    window.writeCount++;
    array[idx] = newObject;
    if (!overhead && newObject) newObject.color = SWAP_COLOR;
    return newObject;
}

async function swap(array, a, b) {
    if (!checkSort()) return;
    const barA = getObject(array, a);
    const barB = getObject(array, b);
    window.swapCount++;
    setObject(array, a, barB);
    setObject(array, b, barA);

    if (!overhead) {
        if (barB) {
            const maxVal = window.maxValue || simCanvas.height;
            sendSwap(barB.height, maxVal);
        }
        await drawBars(simCanvas.width, simCanvas.height);
        if (!checkSort()) return;
        if (barB && barB.color === SWAP_COLOR) delete barB.color;
        if (barA && barA.color === SWAP_COLOR) delete barA.color;
    }
}

async function shift(array, fromIdx, toIdx) {
    if (!checkSort()) return;

    const bar = array[fromIdx];
    window.readCount++;
    window.writeCount++;
    window.swapCount++;
    array[toIdx] = bar;

    if (!overhead) {
        if (bar) {
            const prevTimer = activeReadTimers.get(bar);
            if (prevTimer) {
                clearTimeout(prevTimer);
                activeReadTimers.delete(bar);
            }
            bar.color = SWAP_COLOR;
        }
        sendSwap();
        if (!checkSort()) return;
        await drawBars(simCanvas.width, simCanvas.height);
        if (!checkSort()) return;
        if (bar && bar.color === SWAP_COLOR) {
            delete bar.color;
        }
    }
}

async function swapS(array, a, b) {
    const valA = getObject(array, a);
    const valB = getObject(array, b);
    setObject(array, a, valB);
    setObject(array, b, valA);
    if (!overhead) {
        sendSwap();
        await drawBars(simCanvas.width, simCanvas.height);
    }
}

function stopSort() {
    consoles.warn("Warning: Stopping an Algorithm early may cause errors.");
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

        array[j] = barB;
        array[randomIdx] = barA;
        barB.pos = j;
        delete barB.color;

        if (!overhead) sendSwap();
    }

    if (array.length > 0) {
        array[0].pos = 0;
        delete array[0].color;
    }

    window.readCount = 0;
    window.writeCount = 0;
    await drawBars(simCanvas.width, simCanvas.height);
}

shuffleBtn.addEventListener('click', async () => {
    await shuffle(barArray);
});

function highlightCurrentBar(bar) {
    if (overhead || !bar) return;
    bar.tempC = bar.color;
    bar.color = "#00ff00";
}

function highlightReadBar(bar) {
    if (overhead || !bar) return;
    bar.tempsC = bar.color;
    bar.color = "#ffe100";
}

function returnReadBar(bar) {
    if (overhead || !bar) return;
    bar.color = bar.tempsC;
}

function returnCurrentBar(bar) {
    if (overhead || !bar) return;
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