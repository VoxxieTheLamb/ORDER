(function initLowerBoundReference() {
    const openBtn = document.getElementById('lowerBoundBtn');
    const modal = document.getElementById('lowerBoundModal');
    const closeBtn = document.getElementById('closeLowerBoundBtn');
    const barInput = document.getElementById('lbBarInput');
    const cardsEl = document.getElementById('lbCards');
    const canvas = document.getElementById('lowerBoundCanvas');
    const tableWrap = document.getElementById('lbTableWrap');
    
    if (
        !openBtn ||
        !modal ||
        !closeBtn ||
        !barInput ||
        !cardsEl ||
        !canvas ||
        !tableWrap
    ) {
        return;
    }
    
    const ctx = canvas.getContext('2d');
    if (!ctx) return;
    
    function exactLog2Factorial(n) {
        let sum = 0;
        for (let k = 2; k <= n; k++) {
            sum += Math.log2(k);
        }
        return sum;
    }
    
    function exactMinComparisons(n) {
        if (n <= 1) return 0;
        return Math.ceil(exactLog2Factorial(n));
    }
    
    function stirlingApprox(n) {
        if (n <= 1) return 0;
        return n * Math.log2(n) - n * Math.LOG2E + 0.5 * Math.log2(2 * Math.PI * n);
    }
    
    function collectValidLatestRuns() {
        const allSolves = window.sessionSolves;
        if (!allSolves || typeof allSolves !== 'object') return Array.of();
        
        const points = Array.of();
        Object.entries(allSolves).forEach(([algo, runs]) => {
            if (!Array.isArray(runs) || runs.length === 0) return;
            
            for (let i = runs.length - 1; i >= 0; i--) {
                const candidate = runs[i];
                if (!candidate || typeof candidate !== 'object') continue;
                
                const bars = Number(candidate.bars);
                const comparisons = Number(candidate.comparisons);
                
                if (
                    Number.isInteger(bars) &&
                    bars >= 2 &&
                    Number.isFinite(comparisons) &&
                    comparisons >= 0
                ) {
                    points.push({ algo, bars, comparisons });
                    break;
                }
            }
        });
        
        return points;
    }
    
    function drawDynamicLegend(items, startX, y, maxWidth) {
        ctx.font = "bold 11px 'Cascadia Code', monospace";
        ctx.textAlign = 'left';
        ctx.textBaseline = 'middle';
        
        let cursorX = startX;
        let cursorY = y;
        const swatchW = 14;
        const textGap = 6;
        const itemGap = 18;
        
        items.forEach((item) => {
            const labelW = ctx.measureText(item.label).width;
            const totalItemW = swatchW + textGap + labelW;
            
            if (cursorX > startX && cursorX + totalItemW > startX + maxWidth) {
                cursorX = startX;
                cursorY += 16;
            }
            
            ctx.fillStyle = item.color;
            ctx.fillRect(cursorX, cursorY - 1.5, swatchW, 3);
            ctx.fillText(item.label, cursorX + swatchW + textGap, cursorY);
            
            cursorX += totalItemW + itemGap;
        });
        
        return cursorY;
    }
    
    function renderLowerBound() {
        let n = parseInt(barInput.value, 10);
        if (!Number.isFinite(n)) n = window.bars || 64;
        n = Math.max(2, Math.min(512, n));
        barInput.value = n;
        
        const minComps = exactMinComparisons(n);
        const stirling = stirlingApprox(n);
        const nLogN = n * Math.log2(n);
        
        cardsEl.replaceChildren();
        const cardSpecs = Array.of(
            {
                title: 'DECISION-TREE LOWER BOUND',
                value: `${minComps.toLocaleString()} comps`,
                sub: `⌈log₂(${n}!)⌉ over distinct keys (duplicates allow fewer)`,
                color: '#4ade80'
            },
            {
                title: 'STIRLING EXPANSION',
                value: `${stirling.toFixed(1)} comps`,
                sub: 'n·log₂(n) − 1.4427n + ½·log₂(2πn)',
                color: '#38bdf8'
            },
            {
                title: 'ASYMPTOTIC REFERENCE',
                value: `${Math.round(nLogN).toLocaleString()} comps`,
                sub: 'Pure n·log₂(n) reference',
                color: '#c084fc'
            },
            {
                title: 'NON-COMPARISON SORTS',
                value: 'Bound: Not Applicable',
                sub: 'Key-structure assumptions bypass pairwise Ω(n log n)',
                color: '#facc15'
            }
        );
        
        cardSpecs.forEach((c) => {
            const box = document.createElement('div');
            box.style.cssText = 'background:#1E2433; border:1px solid #2E374D; border-radius:6px; padding:10px 12px;';
            
            const tEl = document.createElement('div');
            tEl.style.cssText = 'font-size:11px; color:#94a3b8;';
            tEl.textContent = c.title;
            
            const vEl = document.createElement('div');
            vEl.style.cssText = `font-size:15px; font-weight:bold; color:${c.color}; margin-top:4px;`;
            vEl.textContent = c.value;
            
            const sEl = document.createElement('div');
            sEl.style.cssText = 'font-size:11px; color:#64748b; margin-top:2px;';
            sEl.textContent = c.sub;
            
            box.appendChild(tEl);
            box.appendChild(vEl);
            box.appendChild(sEl);
            cardsEl.appendChild(box);
        });
        
        const recordedPoints = collectValidLatestRuns();
        const maxRecordedN = recordedPoints.reduce((acc, p) => Math.max(acc, p.bars), 0);
        const maxN = Math.max(n, maxRecordedN, 16);
        const maxRecordedComps = recordedPoints.reduce((acc, p) => Math.max(acc, p.comparisons), 0);
        const maxY = Math.max(10, exactMinComparisons(maxN) * 2.2, maxRecordedComps) * 1.12;
        
        const dpr = window.devicePixelRatio || 1;
        const rect = canvas.getBoundingClientRect();
        const width = Math.max(320, Math.floor(rect.width || 820));
        const height = Math.max(190, Math.floor(rect.height || 250));
        
        canvas.width = width * dpr;
        canvas.height = height * dpr;
        ctx.setTransform(dpr, 0, 0, dpr, 0, 0);
        
        const theme = window.getThemeColors ? window.getThemeColors() : {
            bg: '#0F121A',
            border: '#2E374D',
            textMuted: '#94a3b8'
        };
        
        ctx.fillStyle = theme.bg;
        ctx.fillRect(0, 0, width, height);
        
        const pad = { top: 42, right: 24, bottom: 36, left: 68 };
        const plotW = width - pad.left - pad.right;
        const plotH = height - pad.top - pad.bottom;
        
        const legendItems = Array.of(
            { label: 'Lower Bound ⌈log₂(n!)⌉ (Distinct Keys)', color: '#4ade80' },
            { label: 'Quadratic n(n-1)/2', color: '#f87171' },
            { label: `Latest Valid Run (${recordedPoints.length})`, color: '#38bdf8' }
        );
        drawDynamicLegend(legendItems, pad.left + 4, 14, plotW);
        
        const toX = (xVal) => pad.left + (xVal / maxN) * plotW;
        const toY = (yVal) => pad.top + plotH - (yVal / maxY) * plotH;
        
        ctx.strokeStyle = theme.border;
        ctx.lineWidth = 1;
        ctx.font = "11px 'Cascadia Code', monospace";
        
        for (let i = 0; i <= 4; i++) {
            const ratio = i / 4;
            const py = pad.top + plotH - ratio * plotH;
            ctx.beginPath();
            ctx.moveTo(pad.left, py);
            ctx.lineTo(pad.left + plotW, py);
            ctx.stroke();
            
            ctx.fillStyle = theme.textMuted;
            ctx.textAlign = 'right';
            ctx.textBaseline = 'middle';
            ctx.fillText(Math.round(maxY * ratio).toLocaleString(), pad.left - 8, py);
        }
        
        for (let i = 0; i <= 4; i++) {
            const nVal = Math.round((maxN * i) / 4);
            const px = pad.left + (i / 4) * plotW;
            ctx.beginPath();
            ctx.moveTo(px, pad.top);
            ctx.lineTo(px, pad.top + plotH);
            ctx.stroke();
            
            ctx.fillStyle = theme.textMuted;
            ctx.textAlign = 'center';
            ctx.textBaseline = 'top';
            ctx.fillText(`${nVal}`, px, pad.top + plotH + 8);
        }
        
        ctx.save();
        ctx.beginPath();
        ctx.rect(pad.left, pad.top, plotW, plotH);
        ctx.clip();
        
        ctx.fillStyle = 'rgba(74, 222, 128, 0.08)';
        ctx.beginPath();
        ctx.moveTo(toX(1), toY(0));
        const step = Math.max(1, Math.floor(maxN / 80));
        for (let x = 2; x <= maxN; x += step) {
            ctx.lineTo(toX(x), toY(exactMinComparisons(x)));
        }
        ctx.lineTo(toX(maxN), toY(exactMinComparisons(maxN)));
        ctx.lineTo(toX(maxN), toY(0));
        ctx.closePath();
        ctx.fill();
        
        const drawCurve = (fn, color, dash = Array.of()) => {
            ctx.save();
            ctx.strokeStyle = color;
            ctx.lineWidth = 2;
            ctx.setLineDash(dash);
            ctx.beginPath();
            let started = false;
            for (let s = 0; s <= 120; s++) {
                const xVal = 2 + ((maxN - 2) * s) / 120;
                const yVal = fn(xVal);
                const px = toX(xVal);
                const py = toY(yVal);
                if (!started) {
                    ctx.moveTo(px, py);
                    started = true;
                } else {
                    ctx.lineTo(px, py);
                }
                if (yVal > maxY) break;
            }
            ctx.stroke();
            ctx.restore();
        };
        
        drawCurve((x) => (x * (x - 1)) / 2, '#f87171', Array.of(5, 4));
        drawCurve((x) => exactLog2Factorial(x), '#4ade80');
        
        recordedPoints.forEach((pt) => {
            const px = toX(pt.bars);
            const py = toY(pt.comparisons);
            const isBelowBound = pt.comparisons < exactMinComparisons(pt.bars);
            ctx.beginPath();
            ctx.arc(px, py, 5, 0, Math.PI * 2);
            ctx.fillStyle = isBelowBound ? '#facc15' : '#38bdf8';
            ctx.fill();
            ctx.strokeStyle = theme.bg;
            ctx.lineWidth = 1.5;
            ctx.stroke();
        });
        ctx.restore();
        renderTable(recordedPoints);
    }
    function renderTable(recordedPoints) {
        tableWrap.replaceChildren();
        if (recordedPoints.length === 0) {
            const empty = document.createElement('div');
            empty.style.cssText = 'font-size:12px; color:#94a3b8; text-align:center; padding:8px;';
            empty.textContent = 'Run any sorting algorithm in the visualizer to compare its latest valid run against ⌈log₂(n!)⌉ (distinct-key pairwise bound).';
            tableWrap.appendChild(empty);
            return;
        }
        const table = document.createElement('table');
        table.style.cssText = 'width:100%; border-collapse:collapse; font-size:13px; text-align:left; background:#1E2433; border:1px solid #2E374D;';
        const thead = document.createElement('thead');
        const headRow = document.createElement('tr');
        headRow.style.cssText = 'color:#94a3b8; border-bottom:1px solid #334155;';
        Array.of(
'Algorithm (Latest Valid Run)',
'Bars (n)',
'Measured Comps',
'Lower Bound ⌈log₂(n!)⌉',
'Ratio vs. Bound'
        ).forEach((h) => {
            const th = document.createElement('th');
            th.style.padding = '8px';
            th.textContent = h;
            headRow.appendChild(th);
        });
        thead.appendChild(headRow);
        table.appendChild(thead);
        const tbody = document.createElement('tbody');
        recordedPoints.forEach((pt) => {
            const bound = exactMinComparisons(pt.bars);
            const ratio = bound > 0 ? (pt.comparisons / bound).toFixed(2) + 'x' : '—';
            const tr = document.createElement('tr');
            tr.style.borderBottom = '1px solid #2E374D';
            const isBelowBound = pt.comparisons < bound;
            const note = isBelowBound ? ' (Below distinct-key comparison bound)' : '';
            Array.of(
                { text: pt.algo, color: '#c084fc', bold: true },
                { text: String(pt.bars), color: '#e2e8f0', bold: false },
                { text: pt.comparisons.toLocaleString(), color: '#38bdf8', bold: false },
                { text: bound.toLocaleString(), color: '#4ade80', bold: false },
                { text: `${ratio}${note}`, color: isBelowBound ? '#facc15' : '#94a3b8', bold: false }
            ).forEach((cell) => {
                const td = document.createElement('td');
                td.style.padding = '8px';
                td.style.color = cell.color;
                if (cell.bold) td.style.fontWeight = 'bold';
                td.textContent = cell.text;
                tr.appendChild(td);
            });
            tbody.appendChild(tr);
        });
        table.appendChild(tbody);
        tableWrap.appendChild(table);
    }
    openBtn.addEventListener('click', () => {
        barInput.value = Math.max(2, Math.min(512, window.bars || 64));
        modal.classList.remove('hidden');
        renderLowerBound();
    });
    closeBtn.addEventListener('click', () => modal.classList.add('hidden'));
    modal.addEventListener('click', (e) => {
        if (e.target === modal) modal.classList.add('hidden');
    });
    barInput.addEventListener('change', renderLowerBound);
})();