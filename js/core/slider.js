sortSelect.addEventListener("change", () => {
    window.chosenSort = sortSelect.value;
    if (!window.isSorting) consoles.log(`${window.chosenSort} Sort Selected`);
    else consoles.warn(`Warning! ${window.currentSort} is running, but you have chosen ${window.chosenSort}. This may cause errors if started.`);
});


sortBtn.addEventListener('click', () => {
    if (!window.chosenSort) {
        consoles.error("Please select a sorting algorithm first.");
        return;
    }

    window.sort = (window.sort || 0) + 1;
    window.isSorting = window.sort % 2 === 1;
    sortBtn.innerText = window.isSorting ? 'Stop!' : 'Sort!';

    if (window.isSorting) {
        window.currentSort = window.chosenSort;

        if (window.currentSort === "Bitonic") {
            consoles.warn("Warning: Bitonic Requires Powers of Two, so the Bar count has been snapped to the nearest Power of Two.")
            const prevBars = window.bars;
            syncBarAmount(window.bars, true);
            if (window.bars !== prevBars) {
                oldBars = window.bars;
                barAmount = window.bars;
                duplicateSlider.max = Math.max(2, Math.floor(barAmount / 2));
                createBars();
                renderBarsFrame(simCanvas.width, simCanvas.height);
            }
        }

        window.sorters[window.currentSort]('start');
    } else {
        window.sorters[window.currentSort]('stop');
    }
});
barSliders.addEventListener("change", () => {
    consoles.info(`${window.bars} Bars Selected.`);
});

const PO2_BARS = Array.of(8, 16, 32, 64, 128, 256, 512);
function snapToNearestPo2(val) {
    return PO2_BARS.reduce((prev, curr) =>
        Math.abs(curr - val) < Math.abs(prev - val) ? curr : prev
);
}