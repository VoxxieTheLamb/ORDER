let barAmount = window.bars;
const gap = 2;
let barArray = [];
let duplicateGroups = 0;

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

async function drawBars(canvasWidth, canvasHeight) {
    sctx.clearRect(0, 0, canvasWidth, canvasHeight);
    const style = window.barStyle || 'bars';
    const theme = window.getThemeColors ? window.getThemeColors() : { accent: '#0088ff', surface: '#111827', text: '#ffffff', border: '#334155' };
    const defaultColor = theme.accent;
    const n = barArray.length;
    const barWidth = (canvasWidth - gap * (n - 1)) / n;
    
    const getColor = (bar, isHighlighted, alpha = 1) => {
        if (isHighlighted) return '#00ff00';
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
                const isHighlighted = bar.color === '#00ff00';
                
                sctx.beginPath();
                sctx.moveTo(x, y);
                sctx.lineTo(x, canvasHeight);
                sctx.strokeStyle = isHighlighted ? '#00ff00' : theme.border;
                sctx.lineWidth = 1;
                sctx.stroke();
                
                sctx.beginPath();
                sctx.arc(x, y, 3, 0, Math.PI * 2);
                sctx.fillStyle = isHighlighted ? '#00ff00' : defaultColor;
                sctx.fill();
            }
        } else {
            for (let i = 0; i < n; i++) {
                if (barArray[i].color === '#00ff00') {
                    const barHeight = (barArray[i].height / 100) * (canvasHeight - 20);
                    const x = barWidth * i + gap * i + barWidth / 2;
                    const y = canvasHeight - barHeight;
                    sctx.beginPath();
                    sctx.arc(x, y, 4.5, 0, Math.PI * 2);
                    sctx.fillStyle = '#00ff00';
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
            const isHighlighted = bar.color === '#00ff00';
            const color = getColor(bar, isHighlighted);
            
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
                sctx.fillStyle = isHighlighted ? '#00ff00' : `hsl(${Math.round((bar.height / 100) * 300)}, 85%, 55%)`;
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
                sctx.strokeStyle = isHighlighted ? '#00ff00' : `hsla(${Math.round((bar.height / 100) * 300)}, 80%, 55%, 0.65)`;
                sctx.lineWidth = isHighlighted ? 2.5 : 1.25;
                sctx.stroke();
            } else if (style === 'polar-rose') {
                const petals = Math.abs(Math.cos(angle * 4));
                const r = innerRadius * 0.4 + (bar.height / 100) * maxRadius * 0.9 * (0.35 + 0.65 * petals);
                const x = cx + Math.cos(angle) * r;
                const y = cy + Math.sin(angle) * r;
                
                sctx.beginPath();
                sctx.arc(x, y, Math.max(2.5, Math.min(5, (maxRadius / n) * 1.6)), 0, Math.PI * 2);
                sctx.fillStyle = isHighlighted ? '#00ff00' : `hsl(${Math.round((bar.height / 100) * 300)}, 85%, 58%)`;
                sctx.fill();
            } else if (style === 'vortex') {
                const twist = (bar.height / 100) * Math.PI * 1.5;
                const r = (i / n) * maxRadius;
                const x = cx + Math.cos(angle + twist) * r;
                const y = cy + Math.sin(angle + twist) * r;
                
                sctx.beginPath();
                sctx.arc(x, y, Math.max(2.5, Math.min(5.5, (maxRadius / n) * 1.8)), 0, Math.PI * 2);
                sctx.fillStyle = isHighlighted ? '#00ff00' : `hsl(${Math.round((bar.height / 100) * 300)}, 85%, 55%)`;
                sctx.fill();
            } else if (style === 'radar') {
                const r = (bar.height / 100) * maxRadius;
                const x = cx + Math.cos(angle) * r;
                const y = cy + Math.sin(angle) * r;
                
                sctx.beginPath();
                sctx.moveTo(cx, cy);
                sctx.lineTo(x, y);
                sctx.strokeStyle = isHighlighted ? '#00ff00' : defaultColor;
                sctx.globalAlpha = isHighlighted ? 1 : 0.45;
                sctx.lineWidth = isHighlighted ? 2.5 : 1.5;
                sctx.stroke();
                sctx.globalAlpha = 1;
                
                sctx.beginPath();
                sctx.arc(x, y, isHighlighted ? 4.5 : 2.5, 0, Math.PI * 2);
                sctx.fillStyle = isHighlighted ? '#00ff00' : defaultColor;
                sctx.fill();
            } else if (style === 'hoops') {
                const ringRadius = ((i + 1) / n) * maxRadius;
                sctx.beginPath();
                sctx.arc(cx, cy, ringRadius, 0, Math.PI * 2);
                sctx.strokeStyle = isHighlighted ? '#00ff00' : `hsl(${Math.round((bar.height / 100) * 300)}, 80%, 52%)`;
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
            const isHighlighted = bar.color === '#00ff00';
            
            sctx.beginPath();
            sctx.roundRect(x, y, tileW, tileH, 3);
            if (isHighlighted) {
                sctx.fillStyle = '#00ff00';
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
            const isHighlighted = bar.color === '#00ff00';
            
            sctx.beginPath();
            sctx.roundRect(x, y, rowWidth, Math.max(1.5, rowHeight), 2);
            sctx.fillStyle = isHighlighted ? '#00ff00' : `hsl(${Math.round((bar.height / 100) * 300)}, 80%, 55%)`;
            sctx.fill();
        }
    } else {
        for (let i = 0; i < n; i++) {
            const bar = barArray[i];
            const barHeight = (bar.height / 100) * canvasHeight;
            const x = barWidth * i + gap * i;
            const y = canvasHeight - barHeight;
            const isHighlighted = bar.color === '#00ff00';
            
            if (style === 'dots') {
                const radius = Math.max(2.5, Math.min(barWidth / 2, 6));
                sctx.beginPath();
                sctx.arc(x + barWidth / 2, y + radius, radius, 0, Math.PI * 2);
                sctx.fillStyle = getColor(bar, isHighlighted);
                sctx.fill();
            } else if (style === 'floating-caps') {
                const capH = 5;
                sctx.globalAlpha = 0.28;
                sctx.fillStyle = getColor(bar, isHighlighted);
                sctx.fillRect(x, y, barWidth, barHeight);
                sctx.globalAlpha = 1;
                sctx.beginPath();
                sctx.roundRect(x, y, barWidth, capH, 2);
                sctx.fillStyle = isHighlighted ? '#00ff00' : theme.text;
                sctx.fill();
            } else if (style === 'neon-beams') {
                const color = getColor(bar, isHighlighted);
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
                sctx.strokeStyle = isHighlighted ? '#00ff00' : theme.border;
                sctx.lineWidth = 1;
                sctx.beginPath();
                sctx.moveTo(pivotX, 0);
                sctx.lineTo(bobX, bobY);
                sctx.stroke();
                sctx.fillStyle = getColor(bar, isHighlighted);
                sctx.beginPath();
                sctx.arc(bobX, bobY, Math.max(3, Math.min(barWidth / 2, 6)), 0, Math.PI * 2);
                sctx.fill();
            } else if (style === 'equalizer') {
                const blockH = 6;
                const blockGap = 3;
                const step = blockH + blockGap;
                const blocks = Math.floor(barHeight / step);
                sctx.fillStyle = getColor(bar, isHighlighted);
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
                sctx.strokeStyle = isHighlighted ? '#00ff00' : theme.border;
                sctx.lineWidth = 1;
                sctx.beginPath();
                sctx.moveTo(x + barWidth / 2, y1);
                sctx.lineTo(x + barWidth / 2, y2);
                sctx.stroke();
                sctx.fillStyle = isHighlighted ? '#00ff00' : defaultColor;
                sctx.beginPath();
                sctx.arc(x + barWidth / 2, y1, radius, 0, Math.PI * 2);
                sctx.fill();
                sctx.fillStyle = isHighlighted ? '#00ff00' : `hsl(${Math.round((bar.height / 100) * 300)}, 80%, 55%)`;
                sctx.beginPath();
                sctx.arc(x + barWidth / 2, y2, radius, 0, Math.PI * 2);
                sctx.fill();
            } else if (style === 'gradient') {
                const grad = sctx.createLinearGradient(0, y, 0, canvasHeight);
                if (isHighlighted) {
                    grad.addColorStop(0, '#00ff00');
                    grad.addColorStop(1, '#064e3b');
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
                const baseColor = getColor(bar, isHighlighted);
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
                sctx.fillStyle = getColor(bar, isHighlighted);
                sctx.beginPath();
                sctx.roundRect(x, centerY, barWidth, barHeight, 2);
                sctx.fill();
            } else {
                sctx.fillStyle = getColor(bar, isHighlighted);
                sctx.beginPath();
                sctx.roundRect(x, y, barWidth, barHeight, 2);
                sctx.fill();
            }
        }
    }
    await new Promise((resolve) => setTimeout(resolve, window.delay));
}
window.drawBars = drawBars;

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