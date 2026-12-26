let height = 12;
let scrollOffset = 0;
let maxScrollOffset = 0;
const clearBtnRect = { x: 0, y: 5, width: 48, height: 20 };
function formatMessageBox(msg) {
    const heading = `${msg.time} [${msg.type.toUpperCase()}]`;
    if (msg.isBenchmark && !String(msg.msg).includes("\n")) {
        return {
            heading,
            body: `Sort: ${msg.sort}\nBar Count: ${msg.bars}\nReads: ${msg.reads}\nWrites: ${msg.writes}\nDelay: ${msg.delay}ms`
        };
    }
    return { heading, body: String(msg.msg) };
}
function getCardHeight(msg, boxWidth) {
    cctx.font = `${height}px 'Cascadia Code', monospace`;
    const { body } = formatMessageBox(msg);
    const wrappedLines = wrapCanvasText(cctx, body, boxWidth - 28);
    const headingHeight = height + 6;
    const lineHeight = height + 4;
    return headingHeight + (wrappedLines.length * lineHeight) + 16;
}
const baseConsoles = {
    messages: [],
    log(msg = "null", isBenchmark = false) { console.log(msg); },
    warn(msg = "null", isBenchmark = false) { console.warn(msg); sendWarn(); },
    error(msg = "null", isBenchmark = false) { console.error(msg); sendError(); },
    info(msg = "null", isBenchmark = false) { console.log(msg); sendInfo(); },
    success(msg = "null", isBenchmark = false) { console.log(msg); sendComplete();},
    system(msg = "null", isBenchmark = false) { console.log(msg); sendSys();},
    clear() {
        this.messages.length = 0;
        scrollOffset = 0;
        maxScrollOffset = 0;
        drawConsoleBox();
    }
};
const consoles = new Proxy(baseConsoles, {
    get(target, prop, receiver) {
        const value = Reflect.get(target, prop, receiver);
        if (typeof value === "function" && prop !== "clear") {
            return (...args) => {
                const msg = args[0] ?? "null";
                const isBenchmark = args[1] ?? false;
                const wasAtBottom = scrollOffset >= maxScrollOffset;
                target.messages.push({
                    type: prop,
                    msg,
                    isBenchmark,
                    time: new Date().toLocaleTimeString(),
                    reads: window.readCount,
                    writes: window.writeCount,
                    sort: window.currentSort,
                    bars: window.bars,
                    delay: window.delay
                });
                if (wasAtBottom) {
                    scrollOffset = target.messages.length - 1;
                }
                scrollOffset = Math.max(0, target.messages.length - 1);
                clampScrollOffset();
                drawConsoleBox();
                
                return value.apply(target, args);
            };
        }
        return value;
    }
});
function clampScrollOffset() {
    const headerHeight = 30;
    const padding = 12;
    const cardMargin = 10;
    const scrollbarSpace = 10;
    const boxWidth = consoleCanvas.width - padding * 2 - scrollbarSpace;
    const availableHeight = consoleCanvas.height - headerHeight - padding;
    
    let usedHeight = 0;
    let maxStartIndex = consoles.messages.length - 1;
    
    for (let i = consoles.messages.length - 1; i >= 0; i--) {
        const h = getCardHeight(consoles.messages[i], boxWidth) + cardMargin;
        if (usedHeight + h > availableHeight) break;
        usedHeight += h;
        maxStartIndex = i;
    }
    
    maxScrollOffset = Math.max(0, maxStartIndex);
    scrollOffset = Math.max(0, Math.min(maxScrollOffset, scrollOffset));
}
function drawConsoleBox() {
    const theme = window.getThemeColors();
    const isExperimental = Boolean(window.experimentalMode);
    const expGlitchBurst = isExperimental && Math.random() > 0.85;
    
    cctx.clearRect(0, 0, consoleCanvas.width, consoleCanvas.height);
    
    cctx.fillStyle = theme.surface;
    cctx.fillRect(0, 0, consoleCanvas.width, consoleCanvas.height);
    
    const headerHeight = 30;
    cctx.fillStyle = theme.bg;
    cctx.fillRect(0, 0, consoleCanvas.width, headerHeight);
    
    const dotColors = ["#f87171", "#facc15", "#4ade80"];
    dotColors.forEach((color, idx) => {
        cctx.beginPath();
        cctx.arc(18 + idx * 18, headerHeight / 2, 5, 0, Math.PI * 2);
        cctx.fillStyle = color;
        cctx.fill();
    });
    
    cctx.font = `12px 'Cascadia Code', monospace`;
    cctx.fillStyle = "#64748b";
    cctx.fillText("TERMINAL // CONSOLE_OUTPUT", 80, headerHeight / 2 + 4);
    
    clearBtnRect.x = consoleCanvas.width - clearBtnRect.width - 12;
    cctx.fillStyle = "#1E2433";
    cctx.strokeStyle = "#334155";
    cctx.lineWidth = 1;
    cctx.beginPath();
    cctx.roundRect(clearBtnRect.x, clearBtnRect.y, clearBtnRect.width, clearBtnRect.height, 4);
    cctx.fill();
    cctx.stroke();
    
    cctx.font = `bold 11px 'Cascadia Code', monospace`;
    cctx.fillStyle = "#94a3b8";
    cctx.fillText("CLEAR", clearBtnRect.x + 8, clearBtnRect.y + 14);
    
    const padding = 12;
    const cardMargin = 10;
    const scrollbarSpace = 10;
    const boxWidth = consoleCanvas.width - padding * 2 - scrollbarSpace;
    const lineHeight = height + 4;
    let currentY = headerHeight + padding;
    
    const colorMap = {
        log: "#d4dce8",
        warn: "#facc15",
        error: "#f87171",
        success: "#4ade80",
        system: "#a78bfa"
    };
    
    const keyColorMap = {
        "Sort": "#c084fc",
        "Bar Count": "#38bdf8",
        "Reads": "#facc15",
        "Writes": "#f87171",
        "Delay": "#4ade80"
    };
    
    let renderedCount = 0;
    
    cctx.save();
    if (expGlitchBurst) {
        cctx.translate((Math.random() - 0.5) * 6, (Math.random() - 0.5) * 3);
    }
    
    for (let i = scrollOffset; i < consoles.messages.length; i++) {
        const msg = consoles.messages[i];
        if (!msg) continue;
        
        const accentColor = colorMap[msg.type] || "#60a5fa";
        const msgBox = formatMessageBox(msg);
        
        cctx.font = `${height}px 'Cascadia Code', monospace`;
        const wrappedLines = wrapCanvasText(cctx, msgBox.body, boxWidth - 28);
        
        const headingHeight = height + 6;
        const bodyHeight = wrappedLines.length * lineHeight;
        const boxHeight = headingHeight + bodyHeight + 16;
        
        if (currentY + boxHeight > consoleCanvas.height) break;
        renderedCount++;
        
        cctx.fillStyle = "#1E2433";
        cctx.strokeStyle = expGlitchBurst ? "#7c3aed" : "#2E374D";
        cctx.lineWidth = 1;
        cctx.beginPath();
        cctx.roundRect(padding, currentY, boxWidth, boxHeight, 6);
        cctx.fill();
        cctx.stroke();
        
        cctx.fillStyle = accentColor;
        cctx.beginPath();
        cctx.roundRect(padding, currentY, 4, boxHeight, [6, 0, 0, 6]);
        cctx.fill();
        
        cctx.font = `bold ${Math.max(11, height - 2)}px 'Cascadia Code', monospace`;
        if (expGlitchBurst) {
            cctx.fillStyle = "rgba(0, 240, 255, 0.7)";
            cctx.fillText(msgBox.heading, padding + 12, currentY + headingHeight);
            cctx.fillStyle = "rgba(255, 0, 128, 0.7)";
            cctx.fillText(msgBox.heading, padding + 16, currentY + headingHeight);
        }
        cctx.fillStyle = accentColor;
        cctx.fillText(msgBox.heading, padding + 14, currentY + headingHeight);
        
        cctx.font = `${height}px 'Cascadia Code', monospace`;
        wrappedLines.forEach((line, lineIndex) => {
            const textY = currentY + headingHeight + 18 + lineIndex * lineHeight;
            const colonIndex = line.indexOf(":");
            
            if (msg.isBenchmark && colonIndex !== -1) {
                const key = line.slice(0, colonIndex);
                const val = line.slice(colonIndex + 1);
                const keyText = key + ":";
                
                cctx.fillStyle = "#94a3b8";
                cctx.fillText(keyText, padding + 14, textY);
                
                const keyWidth = cctx.measureText(keyText).width;
                cctx.fillStyle = keyColorMap[key.trim()] || "#38bdf8";
                cctx.fillText(val, padding + 14 + keyWidth, textY);
            } else {
                cctx.fillStyle = "#e2e8f0";
                cctx.fillText(line, padding + 14, textY);
            }
        });
        
        currentY += boxHeight + cardMargin;
    }
    
    cctx.restore();
    
    if (consoles.messages.length > 0 && maxScrollOffset > 0) {
        const trackX = consoleCanvas.width - 10;
        const trackY = headerHeight + 8;
        const trackWidth = 4;
        const trackHeight = consoleCanvas.height - headerHeight - 16;
        
        cctx.fillStyle = "#0F121A";
        cctx.beginPath();
        cctx.roundRect(trackX, trackY, trackWidth, trackHeight, 2);
        cctx.fill();
        
        const visibleRatio = Math.max(0.12, Math.min(1, renderedCount / consoles.messages.length));
        const thumbHeight = Math.max(24, trackHeight * visibleRatio);
        const scrollProgress = scrollOffset / maxScrollOffset;
        const thumbY = trackY + scrollProgress * (trackHeight - thumbHeight);
        
        cctx.fillStyle = "#475569";
        cctx.beginPath();
        cctx.roundRect(trackX, thumbY, trackWidth, thumbHeight, 2);
        cctx.fill();
    }
    
    if (isExperimental) {
        cctx.save();
        
        if (expGlitchBurst) {
            cctx.globalCompositeOperation = "lighter";
            cctx.globalAlpha = 0.25;
            cctx.drawImage(consoleCanvas, -3, 0);
            cctx.drawImage(consoleCanvas, 3, 0);
            cctx.globalAlpha = 1;
            cctx.globalCompositeOperation = "source-over";
            
            const sliceCount = Math.floor(Math.random() * 4) + 2;
            for (let i = 0; i < sliceCount; i++) {
                const sliceY = headerHeight + Math.random() * (consoleCanvas.height - headerHeight - 16);
                const sliceH = 4 + Math.random() * 12;
                const shiftX = (Math.random() - 0.5) * 20;
                cctx.drawImage(
                    consoleCanvas,
                    0,
                    sliceY,
                    consoleCanvas.width,
                    sliceH,
                    shiftX,
                    sliceY,
                    consoleCanvas.width,
                    sliceH
                );
            }
            for (let i = 0; i < 3; i++) {
                cctx.fillStyle = Math.random() > 0.5 ? "rgba(0, 240, 255, 0.2)" : "rgba(210, 168, 255, 0.2)";
                cctx.fillRect(
                    Math.random() * consoleCanvas.width * 0.6,
                    headerHeight + Math.random() * (consoleCanvas.height - headerHeight),
                    50 + Math.random() * 140,
                    2 + Math.random() * 2
                );
            }
        }
        cctx.fillStyle = "rgba(0, 0, 0, 0.14)";
        for (let y = headerHeight; y < consoleCanvas.height; y += 4) {
            cctx.fillRect(0, y, consoleCanvas.width, 1);
        }
        const badgeText = expGlitchBurst && Math.random() > 0.5 ? "EXP3R1M3NT4L M0D3" : "EXPERIMENTAL MODE";
        cctx.font = "bold 11px 'Cascadia Code', monospace";
        const textWidth = cctx.measureText(badgeText).width;
        const padX = 8;
        const badgeW = textWidth + padX * 2;
        const badgeH = clearBtnRect.height;
        const jitterX = expGlitchBurst ? (Math.random() - 0.5) * 4 : 0;
        const jitterY = expGlitchBurst ? (Math.random() - 0.5) * 2 : 0;
        const badgeX = clearBtnRect.x - badgeW - 8 + jitterX;
        const badgeY = clearBtnRect.y + jitterY;
        cctx.fillStyle = "#1E2433";
        cctx.beginPath();
        cctx.roundRect(badgeX, badgeY, badgeW, badgeH, 4);
        cctx.fill();
        cctx.lineWidth = 1;
        cctx.strokeStyle = expGlitchBurst ? "rgba(0, 240, 255, 0.85)" : "rgba(210, 168, 255, 0.55)";
        cctx.stroke();
        const textX = badgeX + padX;
        const textY = badgeY + 14;
        if (expGlitchBurst) {
            cctx.fillStyle = "rgba(0, 240, 255, 0.8)";
            cctx.fillText(badgeText, textX - 2, textY);
            cctx.fillStyle = "rgba(255, 0, 110, 0.8)";
            cctx.fillText(badgeText, textX + 2, textY);
        }
        cctx.fillStyle = "#d2a8ff";
        cctx.fillText(badgeText, textX, textY);
        cctx.restore();
    }
}
function wrapCanvasText(ctx, text, maxWidth) {
    const part = String(text).split("\n");
    const lines = [];
    for (const paragraph of part) {
        const words = paragraph.trim().split(" ");
        let currentLine = "";
        for (let i = 0; i < words.length; i++) {
            const word = words[i];
            const testLine = currentLine ? currentLine + " " + word : word;
            const width = ctx.measureText(testLine).width;
            if (width < maxWidth) {
                currentLine = testLine;
            } else {
                if (currentLine) lines.push(currentLine);
                currentLine = word;
            }
        }
        if (currentLine) lines.push(currentLine);
    }
    return lines;
}
let wasExperimental = false;
function animateConsoleBox() {
    const isExperimental = Boolean(window.experimentalMode);
    if (isExperimental || wasExperimental) {
        drawConsoleBox();
        wasExperimental = isExperimental;
    }
    requestAnimationFrame(animateConsoleBox);
}
animateConsoleBox();








consoleCanvas.addEventListener('wheel', (mouse) => {
    mouse.preventDefault();
    scrollOffset += mouse.deltaY < 0 ? -1 : 1;
    clampScrollOffset();
    drawConsoleBox();
}, { passive: false });
consoleCanvas.addEventListener('click', (mouse) => {
    const rect = consoleCanvas.getBoundingClientRect();
    const scaleX = consoleCanvas.width / rect.width;
    const scaleY = consoleCanvas.height / rect.height;
    const clickX = (mouse.clientX - rect.left) * scaleX;
    const clickY = (mouse.clientY - rect.top) * scaleY;
    
    if (
        clickX >= clearBtnRect.x &&
        clickX <= clearBtnRect.x + clearBtnRect.width &&
        clickY >= clearBtnRect.y &&
        clickY <= clearBtnRect.y + clearBtnRect.height
    ) {
        consoles.clear();
    }
});
consoleCanvas.addEventListener('mousemove', (mouse) => {
    const rect = consoleCanvas.getBoundingClientRect();
    const scaleX = consoleCanvas.width / rect.width;
    const scaleY = consoleCanvas.height / rect.height;
    const hoverX = (mouse.clientX - rect.left) * scaleX;
    const hoverY = (mouse.clientY - rect.top) * scaleY;
    
    const overClear =
    hoverX >= clearBtnRect.x &&
    hoverX <= clearBtnRect.x + clearBtnRect.width &&
    hoverY >= clearBtnRect.y &&
    hoverY <= clearBtnRect.y + clearBtnRect.height;
    consoleCanvas.style.cursor = overClear ? "pointer" : "default";
});
async function endSort(array) {
    window.sortDuration = window.sortStartTime 
    ? ((performance.now() - window.sortStartTime) / 1000).toFixed(3) 
    : "0.000";
    const len = array.length;
    if (len === 0) return;
    
    let maxVal = 1;
    for (let i = 0; i < len; i++) {
        if (array[i] && array[i].height > maxVal) {
            maxVal = array[i].height;
        }
    }
    window.maxValue = maxVal;
    
    const width = simCanvas.width;
    const height = simCanvas.height;
    let waveWidth = Math.ceil(len * 0.2);
    
    const step = Math.max(1, Math.floor(len / 30));
    
    for (let idx = 0; idx < len; idx++) {
        highlightCurrentBar(array[idx]);
        if (idx - waveWidth >= 0) {
            returnCurrentBar(array[idx - waveWidth]);
        }
        
        
        if (idx % step === 0 || idx === len - 1) {
            await drawBars(width, height);
            if (array[idx]) sendClick(array[idx].height, maxVal);
        }
    }
    
    let counter = 0;
    for (; waveWidth > 0; waveWidth--) {
        returnCurrentBar(array[len - waveWidth]);
        counter++;
        if (counter % step === 0 || waveWidth === 1) {
            await drawBars(width, height);
        }
    }
    
    for (let idx = 0; idx < len; idx++) {
        highlightCurrentBar(array[idx]);
    }
    await drawBars(width, height);
    sendComplete();
    
    await new Promise(resolve => setTimeout(resolve, 400));
    
    for (let idx = 0; idx < len; idx++) {
        returnCurrentBar(array[idx]);
    }
    await drawBars(width, height);
    
    readAllSorts();
    window.readCount = 0;
    window.writeCount = 0;
    window.swapCount = 0;
    window.readCount_CHAOS_CAUGHT_version = 0;
    window.writeCount_CHAOS_CAUGHT_version = 0;
    window.swapCount_CHAOS_CAUGHT_version = 0;
    window.comparisonCount = 0;
    window.loopCount = 0;
    window.sort++;
    sortBtn.innerText = "Sort!";
    window.isSorting = false;
    checkStability(array);
}

async function readAllSorts() {
    const sortName = window.currentSort || "Unknown";
    if (!window.sessionSolves[sortName]) {
        window.sessionSolves[sortName] = [];
    }
    
    const duration = window.sortDuration || "0.000";
    
    const run = {
        bars: window.bars,
        reads: window.readCount,
        writes: window.writeCount,
        swaps: window.swapCount,
        comparisons: window.comparisonCount,
        loop: window.loopCount,
        peakMemory: window.peakAuxBytes || 0,
        maxDepth: window.maxRecursionDepth || 0,
        total: window.readCount + window.writeCount,
        delay: window.delay,
        time: parseFloat(duration)
    };
    
    window.sessionSolves[sortName].push(run);
    
    const totalRuns = Object.values(window.sessionSolves).reduce((acc, arr) => acc + arr.length, 0);
    statsBtn.innerText = `Sort Averages (${totalRuns})`;
    
    const totals = window.sessionSolves[sortName].map(r => r.total);
    const mo3 = getRollingAverage(totals, 3) ?? "—";
    const mo5 = getRollingAverage(totals, 5) ?? "—";
    const mo12 = getRollingAverage(totals, 12) ?? "—";
    
    renderStatsModal();
    
    consoles.success(
        `Sort: ${sortName} (#${totals.length}) — Time: ${duration}s\nBar Count: ${run.bars}\nReads: ${run.reads} | Writes: ${run.writes}\nSwaps: ${run.swaps} | Comparisons: ${run.comparisons}\nLoops: ${run.loop} | Peak Aux: ${run.peakMemory} B (Depth: ${run.maxDepth})\nTotal Ops: ${run.total}\nMo3: ${mo3} | Mo5: ${mo5} | Mo12: ${mo12}`,
        true
    );
}

consoles.system("System Initialized.")