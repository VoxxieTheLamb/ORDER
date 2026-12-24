const barSlider = document.getElementById("barSlider");
const barInput = document.getElementById("barInput");

function syncBarAmount(rawVal, commit = false) {
    const isBitonic = window.chosenSort === "Bitonic";
    const maxLimit = isBitonic ? 512 : 5000;
    barSlider.max = maxLimit;
    barInput.max = maxLimit;

    let val = parseInt(rawVal, 10);
    if (isNaN(val)) val = Number(window.bars) || 65;
    val = Math.max(1, Math.min(maxLimit, val));

    if (isBitonic && commit) {
        val = snapToNearestPo2(val);
    }

    window.bars = val;
    barSlider.value = val;
    if (commit) barInput.value = val;

    const fillPct = ((val - barSlider.min) / (barSlider.max - barSlider.min)) * 100;
    barSlider.style.setProperty("--fill", `${fillPct}%`);
}
barSlider.addEventListener("input", (e) => {
    syncBarAmount(e.target.value, true);
});

barSlider.addEventListener("change", () => {
    consoles.info(`${window.bars} Bars Selected.`);
});

barInput.addEventListener("input", (e) => {
    const val = parseInt(e.target.value, 10);
    if (!isNaN(val) && val >= 1 && val <= 500) {
        syncBarAmount(val, false);
    }
});

barInput.addEventListener("change", (e) => {
    syncBarAmount(e.target.value, true);
    consoles.info(`${window.bars} Bars Selected.`);
});

barInput.addEventListener("focus", () => barInput.select());

syncBarAmount(barSlider.value, true);