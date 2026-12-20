let height = 12;
let scrollOffset = 0;
const visibleMsgs = Math.floor(consoleCanvas.height / (height + 2));
const baseConsoles = {
    messages: [],
    log(msg = "null") {
        console.log(msg);
    },
    warn(msg = "null") {
        console.warn(msg);
    },
    error(msg = "null") {
        console.error(msg);
    },
    info(msg = "null") {
        console.log(msg);
    },
    clear() {
        this.messages.length = 0;
        cctx.clearRect(0, 0, consoleCanvas.width, consoleCanvas.height);
        drawConsoleBox();
    }
};

const consoles = new Proxy(baseConsoles, {
    get(target, prop, receiver) {
        const value = Reflect.get(target, prop, receiver);
        if (typeof value === "function" && prop !== "clear") {
            return (...args) => {
                const msg = args.length ? args.join(" ") : "null";
                target.messages.push({
                    type: prop,
                    msg,
                    time: new Date().toISOString()
                });
                drawConsoleBox();
                return value.apply(target, args);
            };
        }
        return value;
    }
});
function drawConsoleBox(){
    cctx.clearRect(0, 0, consoleCanvas.width, consoleCanvas.height);
    cctx.beginPath();
    cctx.fillStyle = "#222222";
    cctx.fillRect(0, 0, consoleCanvas.width, consoleCanvas.height);
    for(let j = 0; j < visibleMsgs; j++){
        let msg = consoles.messages[scrollOffset + j]
        if(!msg) continue;
        cctx.font = `bold ${height}px Arial`;
        const txtHeight = height + 2;
        cctx.fillStyle = 
        (msg.type === 'log') 
        ? "#fff" 
        : (msg.type === 'warn')
        ? "#fbff00" 
        :  (msg.type === 'error') 
        ? "#ff0303"
        : "#696969"
        
        cctx.fillText(msg.msg, 20, txtHeight * (j + 1));
    }
}
document.addEventListener('wheel', (mouse) => {
    if(mouse.deltaY < 0){
        scrollOffset--;
        drawConsoleBox();
    } else {
        scrollOffset++;
        drawConsoleBox();
    }
    scrollOffset = Math.max(
        0, Math.min(
            consoles.messages.length - visibleMsgs, scrollOffset
        )
    );
});


