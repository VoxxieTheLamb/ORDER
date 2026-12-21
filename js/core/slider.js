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
        window.sorters[window.currentSort]('start');
    } else {
        window.sorters[window.currentSort]('stop');
    }
});
barSliders.addEventListener("change", () => {
        consoles.info(`${window.bars} Bars Selected.`);
});