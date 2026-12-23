let barAmount = window.bars;
const gap = 2;
let barArray = [];
let duplicateGroups = 0;
let draggedIndex = -1;

const NORMAL_COLOR = '#0088ff';
const READ_COLOR = '#ffe100';
const SWAP_COLOR = '#00ff00';

const duplicateSlider = document.getElementById("duplicateSlider");
const duplicateValue = document.getElementById("duplicateValue");

function createBars() {
    barArray = [];
    window.stableState = (duplicateGroups > 0) ? null : 0;
    for (let idx = 0; idx < barAmount; idx++) {
        let barHeight;
        if (duplicateGroups > 0) {
            const stepIndex = Math.floor((idx / barAmount) * duplicateGroups);
            barHeight = 100 - ((100 * stepIndex) / duplicateGroups);
        } else {
            barHeight = 100 - ((100 * idx) / barAmount);
        }
        barArray.push({
            height: barHeight,
            pos: idx,
        });
    }
}

function getIndexFromClientX(clientX) {
    const rect = simCanvas.getBoundingClientRect();
    const scaleX = simCanvas.width / rect.width;
    const x = (clientX - rect.left) * scaleX;
    const n = barArray.length;
    if (n === 0) return -1;
    const step = simCanvas.width / n;
    return Math.max(0, Math.min(n - 1, Math.floor(x / step)));
}

function syncBarPositions() {
    for (let i = 0; i < barArray.length; i++) {
        barArray[i].pos = i;
    }
}

function handleDragStart(clientX) {
    if (window.isSorting) return;
    draggedIndex = getIndexFromClientX(clientX);
    if (draggedIndex !== -1 && barArray[draggedIndex]) {
        barArray[draggedIndex].color = SWAP_COLOR;
        renderBarsFrame(simCanvas.width, simCanvas.height);
    }
}

function handleDragMove(clientX) {
    if (draggedIndex === -1 || window.isSorting) return;
    const targetIndex = getIndexFromClientX(clientX);
    if (targetIndex !== -1 && targetIndex !== draggedIndex) {
        const [movedBar] = barArray.splice(draggedIndex, 1);
        barArray.splice(targetIndex, 0, movedBar);
        draggedIndex = targetIndex;
        syncBarPositions();
        renderBarsFrame(simCanvas.width, simCanvas.height);
    }
}

function handleDragEnd() {
    if (draggedIndex !== -1) {
        if (barArray[draggedIndex]) {
            delete barArray[draggedIndex].color;
        }
        draggedIndex = -1;
        renderBarsFrame(simCanvas.width, simCanvas.height);
    }
}

simCanvas.style.cursor = 'grab';

simCanvas.addEventListener("mousedown", (e) => {
    if (window.isSorting) return;
    simCanvas.style.cursor = 'grabbing';
    handleDragStart(e.clientX);
});

window.addEventListener("mousemove", (e) => {
    if (draggedIndex !== -1) {
        handleDragMove(e.clientX);
    }
});

window.addEventListener("mouseup", () => {
    if (draggedIndex !== -1) {
        simCanvas.style.cursor = 'grab';
        handleDragEnd();
    }
});

simCanvas.addEventListener("touchstart", (e) => {
    if (window.isSorting) return;
    if (e.touches.length > 0) {
        e.preventDefault();
        handleDragStart(e.touches[0].clientX);
    }
}, { passive: false });

window.addEventListener("touchmove", (e) => {
    if (draggedIndex !== -1 && e.touches.length > 0) {
        e.preventDefault();
        handleDragMove(e.touches[0].clientX);
    }
}, { passive: false });

window.addEventListener("touchend", () => {
    handleDragEnd();
});

function renderBarsFrame(canvasWidth, canvasHeight) {
    sctx.clearRect(0, 0, canvasWidth, canvasHeight);
    const style = window.barStyle || 'bars';
    const isExperimental = Boolean(window.experimentalMode);
    const expGlitchBurst = isExperimental && Math.random() > 0.85;
    const theme = window.getThemeColors ? window.getThemeColors() : { accent: NORMAL_COLOR, surface: '#111827', text: '#ffffff', border: '#334155' };
    const defaultColor = NORMAL_COLOR;
    const n = barArray.length;
    const barWidth = (canvasWidth - gap * (n - 1)) / n;
    
    sctx.save();
    if (expGlitchBurst) {
        sctx.translate((Math.random() - 0.5) * 8, (Math.random() - 0.5) * 4);
    }
    
    const getBarStateColor = (bar) => {
        if (bar.color === SWAP_COLOR || bar.color === READ_COLOR) return bar.color;
        return null;
    };
    
    const getColor = (bar, stateColor, alpha = 1) => {
        if (stateColor) return stateColor;
        if (style === 'spectrum') {
            const hue = Math.round((bar.height / 100) * 300);
            return `hsla(${hue}, 85%, 55%, ${alpha})`;
        }
        return defaultColor;
    };
    
    if (style === 'lines' || style === 'wave' || style === 'horizon') {
        sctx.beginPath();
        for (let i = 0; i < n; i++) {
            const bar = barArray[i];
            const barHeight = (bar.height / 100) * (canvasHeight - 20);
            const x = barWidth * i + gap * i + barWidth / 2;
            const y = canvasHeight - barHeight;
            if (i === 0) {
                if (style === 'wave') sctx.moveTo(x, canvasHeight);
                sctx.lineTo(x, y);
            } else {
                sctx.lineTo(x, y);
            }
        }
        
        if (style === 'wave') {
            const lastX = barWidth * (n - 1) + gap * (n - 1) + barWidth / 2;
            sctx.lineTo(lastX, canvasHeight);
            sctx.closePath();
            sctx.globalAlpha = 0.35;
            sctx.fillStyle = defaultColor;
            sctx.fill();
            sctx.globalAlpha = 1;
        }
        
        sctx.strokeStyle = defaultColor;
        sctx.lineWidth = 2.5;
        sctx.stroke();
        
        if (style === 'horizon') {
            for (let i = 0; i < n; i++) {
                const bar = barArray[i];
                const barHeight = (bar.height / 100) * (canvasHeight - 20);
                const x = barWidth * i + gap * i + barWidth / 2;
                const y = canvasHeight - barHeight;
                const stateColor = getBarStateColor(bar);
                
                sctx.beginPath();
                sctx.moveTo(x, y);
                sctx.lineTo(x, canvasHeight);
                sctx.strokeStyle = stateColor || theme.border;
                sctx.lineWidth = 1;
                sctx.stroke();
                
                sctx.beginPath();
                sctx.arc(x, y, 3, 0, Math.PI * 2);
                sctx.fillStyle = stateColor || defaultColor;
                sctx.fill();
            }
        } else {
            for (let i = 0; i < n; i++) {
                const stateColor = getBarStateColor(barArray[i]);
                if (stateColor) {
                    const barHeight = (barArray[i].height / 100) * (canvasHeight - 20);
                    const x = barWidth * i + gap * i + barWidth / 2;
                    const y = canvasHeight - barHeight;
                    sctx.beginPath();
                    sctx.arc(x, y, 4.5, 0, Math.PI * 2);
                    sctx.fillStyle = stateColor;
                    sctx.fill();
                }
            }
        }
    } else if (
        style === 'radial' ||
        style === 'circular-dots' ||
        style === 'spiral' ||
        style === 'hoops' ||
        style === 'disparity-chords' ||
        style === 'polar-rose' ||
        style === 'vortex' ||
        style === 'radar'
    ) {
        const cx = canvasWidth / 2;
        const cy = canvasHeight / 2;
        const maxRadius = Math.min(cx, cy) - 16;
        const innerRadius = maxRadius * 0.22;
        
        if (style === 'radar') {
            sctx.strokeStyle = theme.border;
            sctx.lineWidth = 1;
            for (let r = 0.25; r <= 1; r += 0.25) {
                sctx.beginPath();
                sctx.arc(cx, cy, maxRadius * r, 0, Math.PI * 2);
                sctx.stroke();
            }
        }
        
        for (let i = 0; i < n; i++) {
            const bar = barArray[i];
            const angle = (i / n) * Math.PI * 2 - Math.PI / 2;
            const len = (bar.height / 100) * (maxRadius - innerRadius);
            const stateColor = getBarStateColor(bar);
            const color = getColor(bar, stateColor);
            
            if (style === 'radial') {
                const x1 = cx + Math.cos(angle) * innerRadius;
                const y1 = cy + Math.sin(angle) * innerRadius;
                const x2 = cx + Math.cos(angle) * (innerRadius + len);
                const y2 = cy + Math.sin(angle) * (innerRadius + len);
                
                sctx.beginPath();
                sctx.moveTo(x1, y1);
                sctx.lineTo(x2, y2);
                sctx.strokeStyle = color;
                sctx.lineWidth = Math.max(2, (Math.PI * 2 * innerRadius) / n - 1);
                sctx.stroke();
            } else if (style === 'spiral') {
                const expectedAngle = (bar.height / 100) * Math.PI * 2 - Math.PI / 2;
                const diff = Math.abs(Math.atan2(Math.sin(angle - expectedAngle), Math.cos(angle - expectedAngle)));
                const accuracy = 1 - diff / Math.PI;
                const r = maxRadius * 0.15 + accuracy * (maxRadius * 0.85);
                const x = cx + Math.cos(angle) * r;
                const y = cy + Math.sin(angle) * r;
                
                sctx.beginPath();
                sctx.arc(x, y, Math.max(2.5, Math.min(5, (maxRadius / n) * 1.6)), 0, Math.PI * 2);
                sctx.fillStyle = stateColor || `hsl(${Math.round((bar.height / 100) * 300)}, 85%, 55%)`;
                sctx.fill();
            } else if (style === 'disparity-chords') {
                const targetAngle = (1 - bar.height / 100) * Math.PI * 2 - Math.PI / 2;
                const x1 = cx + Math.cos(angle) * maxRadius;
                const y1 = cy + Math.sin(angle) * maxRadius;
                const x2 = cx + Math.cos(targetAngle) * maxRadius;
                const y2 = cy + Math.sin(targetAngle) * maxRadius;
                
                sctx.beginPath();
                sctx.moveTo(x1, y1);
                sctx.quadraticCurveTo(cx, cy, x2, y2);
                sctx.strokeStyle = stateColor || `hsla(${Math.round((bar.height / 100) * 300)}, 80%, 55%, 0.65)`;
                sctx.lineWidth = stateColor ? 2.5 : 1.25;
                sctx.stroke();
            } else if (style === 'polar-rose') {
                const petals = Math.abs(Math.cos(angle * 4));
                const r = innerRadius * 0.4 + (bar.height / 100) * maxRadius * 0.9 * (0.35 + 0.65 * petals);
                const x = cx + Math.cos(angle) * r;
                const y = cy + Math.sin(angle) * r;
                sctx.beginPath();
                sctx.arc(x, y, Math.max(2.5, Math.min(5, (maxRadius / n) * 1.6)), 0, Math.PI * 2);
                sctx.fillStyle = stateColor || `hsl(${Math.round((bar.height / 100) * 300)}, 85%, 58%)`;
                sctx.fill();
            } else if (style === 'vortex') {
                const twist = (bar.height / 100) * Math.PI * 1.5;
                const r = (i / n) * maxRadius;
                const x = cx + Math.cos(angle + twist) * r;
                const y = cy + Math.sin(angle + twist) * r;
                sctx.beginPath();
                sctx.arc(x, y, Math.max(2.5, Math.min(5.5, (maxRadius / n) * 1.8)), 0, Math.PI * 2);
                sctx.fillStyle = stateColor || `hsl(${Math.round((bar.height / 100) * 300)}, 85%, 55%)`;
                sctx.fill();
            } else if (style === 'radar') {
                const r = (bar.height / 100) * maxRadius;
                const x = cx + Math.cos(angle) * r;
                const y = cy + Math.sin(angle) * r;
                sctx.beginPath();
                sctx.moveTo(cx, cy);
                sctx.lineTo(x, y);
                sctx.strokeStyle = stateColor || defaultColor;
                sctx.globalAlpha = stateColor ? 1 : 0.45;
                sctx.lineWidth = stateColor ? 2.5 : 1.5;
                sctx.stroke();
                sctx.globalAlpha = 1;
                sctx.beginPath();
                sctx.arc(x, y, stateColor ? 4.5 : 2.5, 0, Math.PI * 2);
                sctx.fillStyle = stateColor || defaultColor;
                sctx.fill();
            } else if (style === 'hoops') {
                const ringRadius = ((i + 1) / n) * maxRadius;
                sctx.beginPath();
                sctx.arc(cx, cy, ringRadius, 0, Math.PI * 2);
                sctx.strokeStyle = stateColor || `hsl(${Math.round((bar.height / 100) * 300)}, 80%, 52%)`;
                sctx.lineWidth = Math.max(1.5, (maxRadius / n) * 0.75);
                sctx.stroke();
            } else {
                const r = innerRadius + len;
                const x = cx + Math.cos(angle) * r;
                const y = cy + Math.sin(angle) * r;
                sctx.beginPath();
                sctx.arc(x, y, Math.max(2.5, Math.min(5, (maxRadius / n) * 1.5)), 0, Math.PI * 2);
                sctx.fillStyle = color;
                sctx.fill();
            }
        }
    } else if (style === 'tiles') {
        const cols = Math.ceil(Math.sqrt(n * (canvasWidth / canvasHeight)));
        const rows = Math.ceil(n / cols);
        const tileW = (canvasWidth - gap * (cols - 1)) / cols;
        const tileH = (canvasHeight - gap * (rows - 1)) / rows;
        for (let i = 0; i < n; i++) {
            const bar = barArray[i];
            const col = i % cols;
            const row = Math.floor(i / cols);
            const x = col * (tileW + gap);
            const y = row * (tileH + gap);
            const stateColor = getBarStateColor(bar);
            sctx.beginPath();
            sctx.roundRect(x, y, tileW, tileH, 3);
            if (stateColor) {
                sctx.fillStyle = stateColor;
            } else {
                const hue = Math.round((bar.height / 100) * 280);
                sctx.fillStyle = `hsl(${hue}, 80%, 52%)`;
            }
            sctx.fill();
        }
    } else if (style === 'pyramid') {
        const rowHeight = (canvasHeight - gap * (n - 1)) / n;
        for (let i = 0; i < n; i++) {
            const bar = barArray[i];
            const rowWidth = (bar.height / 100) * (canvasWidth - 20);
            const x = (canvasWidth - rowWidth) / 2;
            const y = i * (rowHeight + gap);
            const stateColor = getBarStateColor(bar);
            sctx.beginPath();
            sctx.roundRect(x, y, rowWidth, Math.max(1.5, rowHeight), 2);
            sctx.fillStyle = stateColor || `hsl(${Math.round((bar.height / 100) * 300)}, 80%, 55%)`;
            sctx.fill();
        }
    } else {
        for (let i = 0; i < n; i++) {
            const bar = barArray[i];
            const barHeight = (bar.height / 100) * canvasHeight;
            const x = barWidth * i + gap * i;
            const y = canvasHeight - barHeight;
            const stateColor = getBarStateColor(bar);
            if (style === 'dots') {
                const radius = Math.max(2.5, Math.min(barWidth / 2, 6));
                sctx.beginPath();
                sctx.arc(x + barWidth / 2, y + radius, radius, 0, Math.PI * 2);
                sctx.fillStyle = getColor(bar, stateColor);
                sctx.fill();
            } else if (style === 'floating-caps') {
                const capH = 5;
                sctx.globalAlpha = 0.28;
                sctx.fillStyle = getColor(bar, stateColor);
                sctx.fillRect(x, y, barWidth, barHeight);
                sctx.globalAlpha = 1;
                sctx.beginPath();
                sctx.roundRect(x, y, barWidth, capH, 2);
                sctx.fillStyle = stateColor || theme.text;
                sctx.fill();
            } else if (style === 'neon-beams') {
                const color = getColor(bar, stateColor);
                sctx.save();
                sctx.shadowColor = color;
                sctx.shadowBlur = 12;
                sctx.fillStyle = color;
                sctx.beginPath();
                sctx.roundRect(x, y, barWidth, barHeight, 2);
                sctx.fill();
                sctx.restore();
            } else if (style === 'pendulum') {
                const swing = ((bar.height - 50) / 50) * (Math.PI / 3);
                const pivotX = x + barWidth / 2;
                const ropeLen = canvasHeight * 0.75;
                const bobX = pivotX + Math.sin(swing) * ropeLen;
                const bobY = Math.cos(swing) * ropeLen;
                sctx.strokeStyle = stateColor || theme.border;
                sctx.lineWidth = 1;
                sctx.beginPath();
                sctx.moveTo(pivotX, 0);
                sctx.lineTo(bobX, bobY);
                sctx.stroke();
                sctx.fillStyle = getColor(bar, stateColor);
                sctx.beginPath();
                sctx.arc(bobX, bobY, Math.max(3, Math.min(barWidth / 2, 6)), 0, Math.PI * 2);
                sctx.fill();
            } else if (style === 'equalizer') {
                const blockH = 6;
                const blockGap = 3;
                const step = blockH + blockGap;
                const blocks = Math.floor(barHeight / step);
                sctx.fillStyle = getColor(bar, stateColor);
                for (let b = 0; b < blocks; b++) {
                    const by = canvasHeight - (b + 1) * step + blockGap;
                    sctx.beginPath();
                    sctx.roundRect(x, by, barWidth, blockH, 1.5);
                    sctx.fill();
                }
            } else if (style === 'dna') {
                const phase = (i / n) * Math.PI * 4;
                const amplitude = (bar.height / 100) * (canvasHeight * 0.42);
                const y1 = canvasHeight / 2 + Math.sin(phase) * amplitude;
                const y2 = canvasHeight / 2 - Math.sin(phase) * amplitude;
                const radius = Math.max(2.5, Math.min(barWidth / 2, 5));
                sctx.strokeStyle = stateColor || theme.border;
                sctx.lineWidth = 1;
                sctx.beginPath();
                sctx.moveTo(x + barWidth / 2, y1);
                sctx.lineTo(x + barWidth / 2, y2);
                sctx.stroke();
                sctx.fillStyle = stateColor || defaultColor;
                sctx.beginPath();
                sctx.arc(x + barWidth / 2, y1, radius, 0, Math.PI * 2);
                sctx.fill();
                sctx.fillStyle = stateColor || `hsl(${Math.round((bar.height / 100) * 300)}, 80%, 55%)`;
                sctx.beginPath();
                sctx.arc(x + barWidth / 2, y2, radius, 0, Math.PI * 2);
                sctx.fill();
            } else if (style === 'gradient') {
                const grad = sctx.createLinearGradient(0, y, 0, canvasHeight);
                if (stateColor === SWAP_COLOR) {
                    grad.addColorStop(0, SWAP_COLOR);
                    grad.addColorStop(1, '#064e3b');
                } else if (stateColor === READ_COLOR) {
                    grad.addColorStop(0, READ_COLOR);
                    grad.addColorStop(1, '#713f12');
                } else {
                    grad.addColorStop(0, defaultColor);
                    grad.addColorStop(1, theme.surface);
                }
                sctx.fillStyle = grad;
                sctx.beginPath();
                sctx.roundRect(x, y, barWidth, barHeight, 2);
                sctx.fill();
            } else if (style === '3d-blocks') {
                const depth = Math.min(8, barWidth * 0.45);
                const topY = Math.max(depth, y);
                const h = canvasHeight - topY;
                const baseColor = getColor(bar, stateColor);
                sctx.fillStyle = baseColor;
                sctx.fillRect(x, topY, barWidth, h);
                sctx.fillStyle = 'rgba(255, 255, 255, 0.28)';
                sctx.beginPath();
                sctx.moveTo(x, topY);
                sctx.lineTo(x + depth, topY - depth);
                sctx.lineTo(x + barWidth + depth, topY - depth);
                sctx.lineTo(x + barWidth, topY);
                sctx.closePath();
                sctx.fill();
                sctx.fillStyle = 'rgba(0, 0, 0, 0.35)';
                sctx.beginPath();
                sctx.moveTo(x + barWidth, topY);
                sctx.lineTo(x + barWidth + depth, topY - depth);
                sctx.lineTo(x + barWidth + depth, canvasHeight - depth);
                sctx.lineTo(x + barWidth, canvasHeight);
                sctx.closePath();
                sctx.fill();
            } else if (style === 'mirrored') {
                const centerY = (canvasHeight - barHeight) / 2;
                sctx.fillStyle = getColor(bar, stateColor);
                sctx.beginPath();
                sctx.roundRect(x, centerY, barWidth, barHeight, 2);
                sctx.fill();
            } else {
                sctx.fillStyle = getColor(bar, stateColor);
                sctx.beginPath();
                sctx.roundRect(x, y, barWidth, barHeight, 2);
                sctx.fill();
            }
        }
    }
    sctx.restore();
    if (isExperimental) {
        sctx.save();
        if (expGlitchBurst) {
            sctx.globalCompositeOperation = 'lighter';
            sctx.globalAlpha = 0.28;
            sctx.drawImage(simCanvas, -4, 0);
            sctx.drawImage(simCanvas, 4, 0);
            sctx.globalAlpha = 1;
            sctx.globalCompositeOperation = 'source-over';
            const sliceCount = Math.floor(Math.random() * 4) + 2;
            for (let i = 0; i < sliceCount; i++) {
                const sliceY = Math.random() * (canvasHeight - 16);
                const sliceH = 4 + Math.random() * 14;
                const shiftX = (Math.random() - 0.5) * 26;
                sctx.drawImage(
                    simCanvas,
                    0,
                    sliceY,
                    canvasWidth,
                    sliceH,
                    shiftX,
                    sliceY,
                    canvasWidth,
                    sliceH
                );
            }
            for (let i = 0; i < 3; i++) {
                sctx.fillStyle = Math.random() > 0.5 ? 'rgba(0, 240, 255, 0.2)' : 'rgba(210, 168, 255, 0.2)';
                sctx.fillRect(
                    Math.random() * canvasWidth * 0.6,
                    Math.random() * canvasHeight,
                    50 + Math.random() * 140,
                    2 + Math.random() * 3
                );
            }
        }
        sctx.fillStyle = 'rgba(0, 0, 0, 0.14)';
        for (let y = 0; y < canvasHeight; y += 4) {
            sctx.fillRect(0, y, canvasWidth, 1);
        }
        const badgeText = expGlitchBurst && Math.random() > 0.5 ? 'EXP3R1M3NT4L M0D3' : 'EXPERIMENTAL MODE';
        sctx.font = '700 11px "SF Mono", "Fira Code", Consolas, monospace';
        const textWidth = sctx.measureText(badgeText).width;
        const padX = 10;
        const badgeH = 22;
        const badgeW = textWidth + padX * 2;
        const jitterX = expGlitchBurst ? (Math.random() - 0.5) * 5 : 0;
        const jitterY = expGlitchBurst ? (Math.random() - 0.5) * 3 : 0;
        const badgeX = canvasWidth - badgeW - 12 + jitterX;
        const badgeY = 12 + jitterY;
        sctx.fillStyle = 'rgba(13, 17, 23, 0.82)';
        sctx.beginPath();
        sctx.roundRect(badgeX, badgeY, badgeW, badgeH, 5);
        sctx.fill();
        sctx.lineWidth = 1;
        sctx.strokeStyle = expGlitchBurst ? 'rgba(0, 240, 255, 0.85)' : 'rgba(210, 168, 255, 0.55)';
        sctx.stroke();
        sctx.textAlign = 'right';
        sctx.textBaseline = 'middle';
        const textX = badgeX + badgeW - padX;
        const textY = badgeY + badgeH / 2;
        if (expGlitchBurst) {
            sctx.fillStyle = 'rgba(0, 240, 255, 0.8)';
            sctx.fillText(badgeText, textX - 2, textY);
            sctx.fillStyle = 'rgba(255, 0, 110, 0.8)';
            sctx.fillText(badgeText, textX + 2, textY);
        }
        sctx.fillStyle = '#d2a8ff';
        sctx.fillText(badgeText, textX, textY);
        sctx.restore();
    }
}
async function drawBars(canvasWidth, canvasHeight) {
    renderBarsFrame(canvasWidth, canvasHeight);
    await new Promise((resolve) => setTimeout(resolve, window.delay));
}
window.drawBars = drawBars;
function getValue(array, idx) {
    window.readCount++;
    return array[idx].height;
}
function getObject(array, idx) {
    window.readCount++;
    return array[idx];
}
function setValue(array, idx, newValue) {
    window.writeCount++;
    return (array[idx].height = newValue);
}
function setObject(array, idx, newObject) {
    window.writeCount++;
    return (array[idx] = newObject);
}
function highlightCurrentBar(bar) {
    bar.tempC = bar.color;
    bar.color = SWAP_COLOR;
}
function highlightReadBar(bar) {
    bar.tempsC = bar.color;
    bar.color = READ_COLOR;
}
function returnReadBar(bar) {
    bar.color = bar.tempsC;
}
function returnCurrentBar(bar) {
    bar.color = bar.tempC;
}
async function swap(array, a, b) {
    if (!checkSort()) return;
    let valA = getObject(array, a);
    let valB = getObject(array, b);
    highlightCurrentBar(valA);
    highlightCurrentBar(valB);
    setObject(array, a, valB);
    setObject(array, b, valA);
    sendSwap();
    await drawBars(simCanvas.width, simCanvas.height);
    returnCurrentBar(valA);
    returnCurrentBar(valB);
}
async function swapS(array, a, b) {
    let valA = getObject(array, a);
    let valB = getObject(array, b);
    highlightCurrentBar(valA);
    highlightCurrentBar(valB);
    setObject(array, a, valB);
    setObject(array, b, valA);
    sendSwap();
    await drawBars(simCanvas.width, simCanvas.height);
    returnCurrentBar(valA);
    returnCurrentBar(valB);
}
function stopSort() {
    if (window.isSorting) {
        window.isSorting = false;
        consoles.system("Sorting engine stopped.");
    }
}
function checkSort() {
    return Boolean(window.isSorting);
}
async function shuffle(array) {
    let bar;
    for (let j = array.length - 1; j > 0; j--) {
        bar = array[j];
        let tempC = bar.color;
        bar.color = SWAP_COLOR;
        const randomIdx = Math.floor(Math.random() * (j + 1));
        await swapS(array, j, randomIdx);
        bar.color = tempC;
        await drawBars(simCanvas.width, simCanvas.height);
    }
    for (let j = array.length - 1; j >= 0; j--) {
        bar = array[j];
        bar.pos = j;
    }
}
shuffleBtn.addEventListener('click', async () => {
    await shuffle(barArray);
});
duplicateSlider.addEventListener("input", async (e) => {
    duplicateGroups = parseInt(e.target.value, 10);
    duplicateValue.textContent = duplicateGroups === 0 ? "Off (Unique)" : duplicateGroups;
    createBars();
    await drawBars(simCanvas.width, simCanvas.height);
});
let oldBars = barAmount;
let wasVisExperimental = false;
function updateBars() {
    barAmount = window.bars;
    const isExperimental = Boolean(window.experimentalMode);
    if (oldBars !== barAmount) {
        oldBars = barAmount;
        duplicateSlider.max = Math.max(2, Math.floor(barAmount / 2));
        createBars();
        renderBarsFrame(simCanvas.width, simCanvas.height);
        wasVisExperimental = isExperimental;
    } else if (isExperimental || wasVisExperimental) {
        renderBarsFrame(simCanvas.width, simCanvas.height);
        wasVisExperimental = isExperimental;
    }
    requestAnimationFrame(updateBars);
}
createBars();
updateBars();
drawBars(simCanvas.width, simCanvas.height);