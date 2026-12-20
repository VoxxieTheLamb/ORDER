sortSelect.addEventListener("change", () => {
  window.chosenSort = sortSelect.value;
  if(!window.isSorting) consoles.log(`${window.chosenSort} Sort Selected`);
  else consoles.warn(`Warning! ${window.currentSort} is running, but you have chosen ${window.chosenSort}. This may break!`)  
});
sortBtn.addEventListener('click', () => {
    window.sort++;
    window.currentSort = window.chosenSort;
    let currentSorts = window.currentSort.toLowerCase();
    window.isSorting = (window.sort% 2 === 0 /*oops wrong one */) ? false : true;
    sortBtn.innerText = (window.sort% 2 === 1) ? 'Stop!' : 'Sort!';
    if(window.isSorting) sorters[currentSorts]("start");
    else sorters[currentSorts]("cat");
    
});