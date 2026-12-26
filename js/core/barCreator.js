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

let cachedScanlines = null;
let lastScanlineDims = "";

function getScanlinesCanvas(width, height) {
    const dims = `${width}x${height}`;
    if (cachedScanlines && lastScanlineDims === dims) return cachedScanlines;
    
    cachedScanlines = document.createElement('canvas');
    cachedScanlines.width = width;
    cachedScanlines.height = height;
    const ctx = cachedScanlines.getContext('2d');
    ctx.fillStyle = 'rgba(0, 0, 0, 0.14)';
    for (let y = 0; y < height; y += 4) {
        ctx.fillRect(0, y, width, 1);
    }
    lastScanlineDims = dims;
    return cachedScanlines;
}

const sleep = (ms) => ms <= 0 
? new Promise(r => requestAnimationFrame(r)) 
: new Promise(r => setTimeout(r, ms));

async function drawBars(canvasWidth, canvasHeight) {
    if (!overhead) {
        renderBarsFrame(canvasWidth, canvasHeight);
        await sleep(window.delay);
    }
}

function renderBarsFrame(canvasWidth, canvasHeight) {
    sctx.clearRect(0, 0, canvasWidth, canvasHeight);
    const style = window.barStyle || 'bars';
    const isExperimental = Boolean(window.experimentalMode);
    const expGlitchBurst = isExperimental && Math.random() > 0.85;
    const theme = window.getThemeColors ? window.getThemeColors() : { accent: NORMAL_COLOR, surface: '#111827', text: '#ffffff', border: '#334155' };
    const defaultColor = NORMAL_COLOR;
    const n = barArray.length;
    if (n === 0) return;
    
    const barWidth = (canvasWidth - gap * (n - 1)) / n;
    const stepX = barWidth + gap;
    const useRoundRect = barWidth > 3.5 && sctx.roundRect; 
    
    sctx.save();
    if (expGlitchBurst) {
        sctx.translate((Math.random() - 0.5) * 8, (Math.random() - 0.5) * 4);
    }
    
    const getBarStateColor = (bar) => (bar.color === SWAP_COLOR || bar.color === READ_COLOR) ? bar.color : null;
    
    const getColor = (bar, stateColor) => {
        if (stateColor) return stateColor;
        if (style === 'spectrum') {
            return `hsl(${(bar.height * 3) | 0}, 85%, 55%)`;
        }
        return defaultColor;
    };
    
    if (style === 'lines' || style === 'wave' || style === 'horizon') {
        const usableH = canvasHeight - 20;
        const halfBar = barWidth / 2;
        
        sctx.beginPath();
        for (let i = 0; i < n; i++) {
            const x = stepX * i + halfBar;
            const y = canvasHeight - (barArray[i].height / 100) * usableH;
            if (i === 0) {
                if (style === 'wave') sctx.moveTo(x, canvasHeight);
                sctx.lineTo(x, y);
            } else {
                sctx.lineTo(x, y);
            }
        }
        
        if (style === 'wave') {
            sctx.lineTo(stepX * (n - 1) + halfBar, canvasHeight);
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
            sctx.beginPath();
            sctx.strokeStyle = theme.border;
            sctx.lineWidth = 1;
            for (let i = 0; i < n; i++) {
                if (!getBarStateColor(barArray[i])) {
                    const x = stepX * i + halfBar;
                    const y = canvasHeight - (barArray[i].height / 100) * usableH;
                    sctx.moveTo(x, y);
                    sctx.lineTo(x, canvasHeight);
                }
            }
            sctx.stroke();
            
            sctx.beginPath();
            sctx.fillStyle = defaultColor;
            for (let i = 0; i < n; i++) {
                if (!getBarStateColor(barArray[i])) {
                    const x = stepX * i + halfBar;
                    const y = canvasHeight - (barArray[i].height / 100) * usableH;
                    sctx.moveTo(x + 3, y);
                    sctx.arc(x, y, 3, 0, Math.PI * 2);
                }
            }
            sctx.fill();
        }
        
        const dotRadius = style === 'horizon' ? 3 : 4.5;
        for (let i = 0; i < n; i++) {
            const stateColor = getBarStateColor(barArray[i]);
            if (stateColor) {
                const x = stepX * i + halfBar;
                const y = canvasHeight - (barArray[i].height / 100) * usableH;
                if (style === 'horizon') {
                    sctx.beginPath();
                    sctx.moveTo(x, y);
                    sctx.lineTo(x, canvasHeight);
                    sctx.strokeStyle = stateColor;
                    sctx.lineWidth = 1;
                    sctx.stroke();
                }
                sctx.beginPath();
                sctx.arc(x, y, dotRadius, 0, Math.PI * 2);
                sctx.fillStyle = stateColor;
                sctx.fill();
            }
        }
    } else if (
        style === 'radial' || style === 'circular-dots' || style === 'spiral' ||
        style === 'hoops' || style === 'disparity-chords' || style === 'polar-rose' ||
        style === 'vortex' || style === 'radar'
    ) {
        const cx = canvasWidth / 2;
        const cy = canvasHeight / 2;
        const maxRadius = Math.min(cx, cy) - 16;
        const innerRadius = maxRadius * 0.22;
        const twoPiOverN = (Math.PI * 2) / n;
        const halfPi = Math.PI / 2;
        
        if (style === 'radar') {
            sctx.strokeStyle = theme.border;
            sctx.lineWidth = 1;
            sctx.beginPath();
            for (let r = 0.25; r <= 1; r += 0.25) {
                const rad = maxRadius * r;
                sctx.moveTo(cx + rad, cy);
                sctx.arc(cx, cy, rad, 0, Math.PI * 2);
            }
            sctx.stroke();
        }
        
        for (let i = 0; i < n; i++) {
            const bar = barArray[i];
            const angle = i * twoPiOverN - halfPi;
            const cosA = Math.cos(angle);
            const sinA = Math.sin(angle);
            const normH = bar.height / 100;
            const len = normH * (maxRadius - innerRadius);
            const stateColor = getBarStateColor(bar);
            
            if (style === 'radial') {
                sctx.beginPath();
                sctx.moveTo(cx + cosA * innerRadius, cy + sinA * innerRadius);
                sctx.lineTo(cx + cosA * (innerRadius + len), cy + sinA * (innerRadius + len));
                sctx.strokeStyle = getColor(bar, stateColor);
                sctx.lineWidth = Math.max(2, (Math.PI * 2 * innerRadius) / n - 1);
                sctx.stroke();
            } else if (style === 'spiral') {
                const expectedAngle = normH * Math.PI * 2 - halfPi;
                const diff = Math.abs(Math.atan2(Math.sin(angle - expectedAngle), Math.cos(angle - expectedAngle)));
                const r = maxRadius * 0.15 + (1 - diff / Math.PI) * (maxRadius * 0.85);
                sctx.beginPath();
                sctx.arc(cx + cosA * r, cy + sinA * r, Math.max(2.5, Math.min(5, (maxRadius / n) * 1.6)), 0, Math.PI * 2);
                sctx.fillStyle = stateColor || `hsl(${(normH * 300) | 0}, 85%, 55%)`;
                sctx.fill();
            } else if (style === 'disparity-chords') {
                const targetAngle = (1 - normH) * Math.PI * 2 - halfPi;
                sctx.beginPath();
                sctx.moveTo(cx + cosA * maxRadius, cy + sinA * maxRadius);
                sctx.quadraticCurveTo(cx, cy, cx + Math.cos(targetAngle) * maxRadius, cy + Math.sin(targetAngle) * maxRadius);
                sctx.strokeStyle = stateColor || `hsla(${(normH * 300) | 0}, 80%, 55%, 0.65)`;
                sctx.lineWidth = stateColor ? 2.5 : 1.25;
                sctx.stroke();
            } else if (style === 'polar-rose') {
                const r = innerRadius * 0.4 + normH * maxRadius * 0.9 * (0.35 + 0.65 * Math.abs(Math.cos(angle * 4)));
                sctx.beginPath();
                sctx.arc(cx + cosA * r, cy + sinA * r, Math.max(2.5, Math.min(5, (maxRadius / n) * 1.6)), 0, Math.PI * 2);
                sctx.fillStyle = stateColor || `hsl(${(normH * 300) | 0}, 85%, 58%)`;
                sctx.fill();
            } else if (style === 'vortex') {
                const twist = normH * Math.PI * 1.5;
                const r = (i / n) * maxRadius;
                sctx.beginPath();
                sctx.arc(cx + Math.cos(angle + twist) * r, cy + Math.sin(angle + twist) * r, Math.max(2.5, Math.min(5.5, (maxRadius / n) * 1.8)), 0, Math.PI * 2);
                sctx.fillStyle = stateColor || `hsl(${(normH * 300) | 0}, 85%, 55%)`;
                sctx.fill();
            } else if (style === 'radar') {
                const r = normH * maxRadius;
                const x = cx + cosA * r;
                const y = cy + sinA * r;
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
                sctx.beginPath();
                sctx.arc(cx, cy, ((i + 1) / n) * maxRadius, 0, Math.PI * 2);
                sctx.strokeStyle = stateColor || `hsl(${(normH * 300) | 0}, 80%, 52%)`;
                sctx.lineWidth = Math.max(1.5, (maxRadius / n) * 0.75);
                sctx.stroke();
            } else {
                const r = innerRadius + len;
                sctx.beginPath();
                sctx.arc(cx + cosA * r, cy + sinA * r, Math.max(2.5, Math.min(5, (maxRadius / n) * 1.5)), 0, Math.PI * 2);
                sctx.fillStyle = getColor(bar, stateColor);
                sctx.fill();
            }
        }
    } else if (style === 'tiles') {
        
        const cols = Math.ceil(Math.sqrt(n * (canvasWidth / canvasHeight)));
        const rows = Math.ceil(n / cols);
        const tileW = (canvasWidth - gap * (cols - 1)) / cols;
        const tileH = (canvasHeight - gap * (rows - 1)) / rows;
        const roundTiles = tileW > 4 && tileH > 4 && sctx.roundRect;
        for (let i = 0; i < n; i++) {
            const bar = barArray[i];
            const x = (i % cols) * (tileW + gap);
            const y = Math.floor(i / cols) * (tileH + gap);
            const stateColor = getBarStateColor(bar);
            sctx.fillStyle = stateColor || `hsl(${(bar.height * 2.8) | 0}, 80%, 52%)`;
            if (roundTiles) {
                sctx.beginPath();
                sctx.roundRect(x, y, tileW, tileH, 3);
                sctx.fill();
            } else {
                sctx.fillRect(x, y, tileW, tileH);
            }
        }
    } else if (style === 'pyramid') {
        const rowHeight = (canvasHeight - gap * (n - 1)) / n;
        const usableW = canvasWidth - 20;
        const h = Math.max(1.5, rowHeight);
        for (let i = 0; i < n; i++) {
            const bar = barArray[i];
            const rowWidth = (bar.height / 100) * usableW;
            const x = (canvasWidth - rowWidth) / 2;
            const y = i * (rowHeight + gap);
            const stateColor = getBarStateColor(bar);
            sctx.fillStyle = stateColor || `hsl(${(bar.height * 3) | 0}, 80%, 55%)`;
            if (h > 3 && sctx.roundRect) {
                sctx.beginPath();
                sctx.roundRect(x, y, rowWidth, h, 2);
                sctx.fill();
            } else {
                sctx.fillRect(x, y, rowWidth, h);
            }
        }
    } else if (style === 'bars') {
        sctx.fillStyle = defaultColor;
        sctx.beginPath();
        for (let i = 0; i < n; i++) {
            const bar = barArray[i];
            if (!getBarStateColor(bar)) {
                const barHeight = (bar.height / 100) * canvasHeight;
                const x = stepX * i;
                const y = canvasHeight - barHeight;
                if (useRoundRect) {
                    sctx.roundRect(x, y, barWidth, barHeight, 2);
                } else {
                    sctx.rect(x, y, barWidth, barHeight);
                }
            }
        }
        sctx.fill();
        for (let i = 0; i < n; i++) {
            const bar = barArray[i];
            const stateColor = getBarStateColor(bar);
            if (stateColor) {
                const barHeight = (bar.height / 100) * canvasHeight;
                const x = stepX * i;
                const y = canvasHeight - barHeight;
                sctx.fillStyle = stateColor;
                if (useRoundRect) {
                    sctx.beginPath();
                    sctx.roundRect(x, y, barWidth, barHeight, 2);
                    sctx.fill();
                } else {
                    sctx.fillRect(x, y, barWidth, barHeight);
                }
            }
        }
    } else {
        for (let i = 0; i < n; i++) {
            const bar = barArray[i];
            const barHeight = (bar.height / 100) * canvasHeight;
            const x = stepX * i;
            const y = canvasHeight - barHeight;
            const stateColor = getBarStateColor(bar);
            if (style === 'dots') {
                const radius = Math.max(2.5, Math.min(barWidth / 2, 6));
                sctx.beginPath();
                sctx.arc(x + barWidth / 2, y + radius, radius, 0, Math.PI * 2);
                sctx.fillStyle = getColor(bar, stateColor);
                sctx.fill();
            } else if (style === 'floating-caps') {
                sctx.globalAlpha = 0.28;
                sctx.fillStyle = getColor(bar, stateColor);
                sctx.fillRect(x, y, barWidth, barHeight);
                sctx.globalAlpha = 1;
                sctx.fillStyle = stateColor || theme.text;
                sctx.fillRect(x, y, barWidth, 5);
            } else if (style === 'neon-beams') {
                const color = getColor(bar, stateColor);
                sctx.shadowColor = color;
                sctx.shadowBlur = 12;
                sctx.fillStyle = color;
                sctx.fillRect(x, y, barWidth, barHeight);
                sctx.shadowBlur = 0;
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
                const step = 9;
                const blocks = (barHeight / step) | 0;
                sctx.fillStyle = getColor(bar, stateColor);
                for (let b = 0; b < blocks; b++) {
                    sctx.fillRect(x, canvasHeight - (b + 1) * step + 3, barWidth, 6);
                }
            } else if (style === 'dna') {
                const phase = (i / n) * Math.PI * 4;
                const amplitude = (bar.height / 100) * (canvasHeight * 0.42);
                const y1 = canvasHeight / 2 + Math.sin(phase) * amplitude;
                const y2 = canvasHeight / 2 - Math.sin(phase) * amplitude;
                const radius = Math.max(2.5, Math.min(barWidth / 2, 5));
                const midX = x + barWidth / 2;
                sctx.strokeStyle = stateColor || theme.border;
                sctx.lineWidth = 1;
                sctx.beginPath();
                sctx.moveTo(midX, y1);
                sctx.lineTo(midX, y2);
                sctx.stroke();
                sctx.fillStyle = stateColor || defaultColor;
                sctx.beginPath();
                sctx.arc(midX, y1, radius, 0, Math.PI * 2);
                sctx.fill();
                sctx.fillStyle = stateColor || `hsl(${(bar.height * 3) | 0}, 80%, 55%)`;
                sctx.beginPath();
                sctx.arc(midX, y2, radius, 0, Math.PI * 2);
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
                sctx.fillRect(x, y, barWidth, barHeight);
            } else if (style === '3d-blocks') {
                const depth = Math.min(8, barWidth * 0.45);
                const topY = Math.max(depth, y);
                sctx.fillStyle = getColor(bar, stateColor);
                sctx.fillRect(x, topY, barWidth, canvasHeight - topY);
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
                if (useRoundRect) {
                    sctx.beginPath();
                    sctx.roundRect(x, centerY, barWidth, barHeight, 2);
                    sctx.fill();
                } else {
                    sctx.fillRect(x, centerY, barWidth, barHeight);
                }
            } else {
                sctx.fillStyle = getColor(bar, stateColor);
                if (useRoundRect) {
                    sctx.beginPath();
                    sctx.roundRect(x, y, barWidth, barHeight, 2);
                    sctx.fill();
                } else {
                    sctx.fillRect(x, y, barWidth, barHeight);
                }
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
            const sliceCount = ((Math.random() * 4) | 0) + 2;
            for (let i = 0; i < sliceCount; i++) {
                const sliceY = Math.random() * (canvasHeight - 16);
                const sliceH = 4 + Math.random() * 14;
                const shiftX = (Math.random() - 0.5) * 26;
                sctx.drawImage(simCanvas, 0, sliceY, canvasWidth, sliceH, shiftX, sliceY, canvasWidth, sliceH);
            }
            for (let i = 0; i < 3; i++) {
                sctx.fillStyle = Math.random() > 0.5 ? 'rgba(0, 240, 255, 0.2)' : 'rgba(210, 168, 255, 0.2)';
                sctx.fillRect(Math.random() * canvasWidth * 0.6, Math.random() * canvasHeight, 50 + Math.random() * 140, 2 + Math.random() * 3);
            }
        }
        sctx.drawImage(getScanlinesCanvas(canvasWidth, canvasHeight), 0, 0);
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
window.drawBars = drawBars;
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