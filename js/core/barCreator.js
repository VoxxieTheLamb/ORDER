let barAmount = window.bars;
const gap = 2;
let barArray = [];
let duplicateGroups = 0;

const duplicateSlider = document.getElementById("duplicateSlider");
const duplicateValue = document.getElementById("duplicateValue");

function createBars() {
    barArray = [];
    for (let idx = 0; idx < barAmount; idx++) {
        let barHeight;
        
        if (duplicateGroups > 0) {
            const stepIndex = Math.floor((idx / barAmount) * duplicateGroups);
            barHeight = 100 - ((100 * stepIndex) / duplicateGroups);
        } else {
            barHeight = 100 - ((100 * idx) / barAmount);
        }

        barArray.push({
            color: "#0088ff",
            height: barHeight,
            pos: idx,
        });
    }
}

async function drawBars(canvasWidth, canvasHeight) {
    sctx.clearRect(0, 0, simCanvas.width, simCanvas.height);
    const barWidth = ((canvasWidth - (gap * (barAmount - 1))) / barAmount);

    for (let i = 0; i < barArray.length; i++) {
        const bar = barArray[i];
        const barHeight = ((bar.height / 100) * canvasHeight);
        sctx.beginPath();
        sctx.fillStyle = bar.color;
        sctx.roundRect((barWidth * i) + (gap * i), canvasHeight - barHeight, barWidth, barHeight, 2);
        sctx.fill();
    }
    await new Promise(resolve => setTimeout(resolve, window.delay));
}

duplicateSlider.addEventListener("input", async (e) => {
    duplicateGroups = parseInt(e.target.value, 10);
    duplicateValue.textContent = duplicateGroups === 0 ? "Off (Unique)" : duplicateGroups;
    
    createBars();
    await drawBars(simCanvas.width, simCanvas.height);
});

let oldBars = barAmount;
async function updateBars() {
    barAmount = window.bars;
    if (oldBars !== barAmount) {
        oldBars = barAmount;
        duplicateSlider.max = Math.max(2, Math.floor(barAmount / 2));
        createBars();
        await drawBars(simCanvas.width, simCanvas.height);
    }
    requestAnimationFrame(updateBars);
}

createBars();
updateBars();
drawBars(simCanvas.width, simCanvas.height);