let barAmount = window.bars;
const gap = 2;
let barArray = [];
for(let idx = 0; idx < barAmount; idx++){
    const bar = {
        color: "#0088ff",
        height: 100 - ((100 * idx) / barAmount),
        pos: idx,
    }
    barArray.push(bar);
}
async function drawBars(canvasWidth, canvasHeight){
    console.log("Drawing bars...");
    sctx.clearRect(0, 0, simCanvas.width, simCanvas.height);
    for(let i = 0; i < barArray.length; i++){
        const bar = barArray[i]
        const barWidth = ((canvasWidth - (gap * (barAmount - 1))) / barAmount);
        const barHeight = ((bar.height / 100) * canvasHeight);
        sctx.beginPath();
        sctx.fillStyle = bar.color;
        sctx.roundRect((barWidth * i) + (gap * i), simCanvasBottom - barHeight, barWidth, barHeight, 2);
        sctx.fill();
    }
    await new Promise(resolve => setTimeout(resolve, window.delay));
}
let oldBars = barAmount;
async function updateBars(){
    barAmount = window.bars;
    if(oldBars !== barAmount){ 
        barArray = [];
        oldBars = barAmount;
        for(let idx = 0; idx < barAmount; idx++){
            const bar = {
                color: "#0088ff",
                height: 100 - ((100 * idx) / barAmount), // So i this will ALWAYS gen a worse case but bear w/ me for now
                pos: idx,
            }
            barArray.push(bar);
        }
        await drawBars(simCanvas.width, simCanvas.height);
    }
    requestAnimationFrame(updateBars);
}
updateBars();
drawBars(simCanvas.width, simCanvas.height);