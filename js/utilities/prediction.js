(function initScalingPredictor() {
    const openBtn = document.getElementById('scalingBtn');
    const modal = document.getElementById('scalingModal');
    const closeBtn = document.getElementById('closeScalingBtn');
    const algoSelect = document.getElementById('scalingAlgoSelect');
    const metricSelect = document.getElementById('scalingMetricSelect');
    const targetInput = document.getElementById('scalingTargetInput');
    const predictBtn = document.getElementById('predictScalingBtn');
    const cardsEl = document.getElementById('scalingCards');
    const canvas = document.getElementById('scalingCanvas');
    const tableWrap = document.getElementById('scalingTableWrap');
    
    if (
        !openBtn ||
        !modal ||
        !closeBtn ||
        !algoSelect ||
        !metricSelect ||
        !targetInput ||
        !predictBtn ||
        !cardsEl ||
        !canvas ||
        !tableWrap
    ) {
        return;
    }
    
    const ctx = canvas.getContext('2d');
    if (!ctx) return;
    
    const MAX_SAFE_PREDICTION = 1e15;
    
    function isValidPositiveInt(raw) {
        if (raw === null || raw === undefined || raw === '') return false;
        const num = Number(raw);
        return Number.isInteger(num) && num >= 2;
    }
    
    function isValidNonNegativeNumber(raw) {
        if (raw === null || raw === undefined || raw === '') return false;
        const num = Number(raw);
        return Number.isFinite(num) && num >= 0;
    }
    
    function formatCompactOps(val) {
        if (val === null || !Number.isFinite(val)) return 'Overflow';
        if (val >= 1e12) return `${(val / 1e12).toFixed(2)}T`;
        if (val >= 1e9) return `${(val / 1e9).toFixed(2)}B`;
        if (val >= 1e6) return `${(val / 1e6).toFixed(2)}M`;
        if (val >= 1e4) return `${(val / 1e3).toFixed(1)}K`;
        return Math.round(val).toLocaleString();
    }
    
    function formatDurationEstimate(ms) {
        if (ms === null || !Number.isFinite(ms) || ms < 0) return '—';
        if (ms < 1000) return `${Math.round(ms)} ms`;
        const sec = ms / 1000;
        if (sec < 60) return `${sec.toFixed(1)} s`;
        const min = sec / 60;
        if (min < 60) return `${min.toFixed(1)} min`;
        const hr = min / 60;
        if (hr < 24) return `${hr.toFixed(1)} hr`;
        return `${(hr / 24).toFixed(1)} days`;
    }
    
    function getSampleCoverageTier(pointCount) {
        if (pointCount <= 2) {
            return { label: '2-Size Sample', detail: 'exact 2-pt line', color: '#facc15' };
        }
        if (pointCount <= 4) {
            return { label: '3–4 Size Sample', detail: `${pointCount} distinct sizes`, color: '#38bdf8' };
        }
        return { label: '5+ Size Sample', detail: `${pointCount} distinct sizes`, color: '#4ade80' };
    }
    
    function populateAlgoSelect() {
        const mainSelect = document.getElementById('sortSelect');
        const dropdownAlgos = mainSelect
        ? Array.from(mainSelect.options).map((o) => o.value).filter(Boolean)
        : Array.of();
        const recorded = window.sessionSolves && typeof window.sessionSolves === 'object'
        ? Object.keys(window.sessionSolves)
        : Array.of();
        const allOptions = Array.from(new Set(Array.of(...dropdownAlgos, ...recorded)));
        
        const prev = algoSelect.value;
        algoSelect.replaceChildren();
        
        if (allOptions.length === 0) {
            const opt = document.createElement('option');
            opt.value = 'Quick';
            opt.textContent = 'Quick';
            algoSelect.appendChild(opt);
            return;
        }
        
        allOptions.forEach((name) => {
            const opt = document.createElement('option');
            opt.value = name;
            const count = Array.isArray(window.sessionSolves?.[name]) ? window.sessionSolves[name].length : 0;
            opt.textContent = count > 0 ? `${name} (${count})` : name;
            algoSelect.appendChild(opt);
        });
        
        const preferred = window.chosenSort || window.currentSort || prev;
        if (preferred && allOptions.includes(preferred)) {
            algoSelect.value = preferred;
        }
    }
    
    function getGroupedPoints(algo, metricKey) {
        const runs = window.sessionSolves?.[algo];
        if (!Array.isArray(runs) || runs.length === 0) return Array.of();
        
        const byBars = new Map();
        runs.forEach((r) => {
            if (!r || typeof r !== 'object') return;
            if (!isValidPositiveInt(r.bars) || !isValidNonNegativeNumber(r[metricKey])) return;
            const bars = Number(r.bars);
            const val = Number(r[metricKey]);
            if (!byBars.has(bars)) byBars.set(bars, Array.of());
            byBars.get(bars).push(val);
        });
        
        return Array.from(byBars.entries())
        .map(([n, vals]) => ({
            n,
            mean: vals.reduce((acc, v) => acc + v, 0) / vals.length,
            samples: vals.length
        }))
        .sort((a, b) => a.n - b.n);
    }
    
    function fitPowerLawModel(points) {
        const positive = points.filter((p) => p.n > 1 && p.mean > 0);
        if (positive.length < 2) return null;
        
        let sumX = 0;
        let sumY = 0;
        let sumXY = 0;
        let sumXX = 0;
        
        positive.forEach((p) => {
            const lx = Math.log(p.n);
            const ly = Math.log(p.mean);
            sumX += lx;
            sumY += ly;
            sumXY += lx * ly;
            sumXX += lx * lx;
        });
        
        const m = positive.length;
        const denom = m * sumXX - sumX * sumX;
        if (Math.abs(denom) < 1e-9) return null;
        
        const k = (m * sumXY - sumX * sumY) / denom;
        const intercept = (sumY - k * sumX) / m;
        const c = Math.exp(intercept);
        if (!Number.isFinite(c) || !Number.isFinite(k)) return null;
        
        const meanLy = sumY / m;
        let ssTot = 0;
        let ssRes = 0;
        positive.forEach((p) => {
            const lx = Math.log(p.n);
            const ly = Math.log(p.mean);
            const predLy = intercept + k * lx;
            ssTot += (ly - meanLy) * (ly - meanLy);
            ssRes += (ly - predLy) * (ly - predLy);
        });
        
        const rSquared = ssTot > 1e-12 ? Math.max(0, 1 - ssRes / ssTot) : null;
        
        const predict = (n) => {
            const raw = c * Math.pow(n, k);
            if (!Number.isFinite(raw) || raw > MAX_SAFE_PREDICTION) return null;
            return raw;
        };
        
        return {
            c,
            k,
            rSquared,
            pointCount: positive.length,
            coverage: getSampleCoverageTier(positive.length),
            predict
        };
    }
    
    function renderScaling() {
        const algo = algoSelect.value || 'Quick';
        const metricKey = metricSelect.value || 'total';
        
        let targetN = parseInt(targetInput.value, 10);
        if (!Number.isFinite(targetN)) targetN = 1000;
        targetN = Math.max(10, Math.min(1000000, targetN));
        targetInput.value = targetN;
        
        const points = getGroupedPoints(algo, metricKey);
        const model = fitPowerLawModel(points);
        const stepDelay = Math.max(1, Number(window.delay) || 15);
        
        cardsEl.replaceChildren();
        
        const predictedOps = model ? model.predict(targetN) : null;
        const isOverflow = model !== null && predictedOps === null;
        const pacingHeuristicMs = predictedOps !== null ? predictedOps * 0.5 * stepDelay : null;
        
        let fitSubText = 'Insufficient multi-size data';
        if (model) {
            const r2Text = model.rSquared !== null ? `R² = ${model.rSquared.toFixed(3)}` : 'R² = N/A (constant Y)';
            fitSubText = `${model.coverage.label} (${model.coverage.detail}) · ${r2Text}`;
        }
        
        const cardSpecs = Array.of(
            {
                title: `PREDICTED AT n = ${targetN.toLocaleString()}`,
                value: isOverflow ? 'Overflow (>1e15)' : (predictedOps !== null ? `${formatCompactOps(predictedOps)} ops` : '—'),
                sub: isOverflow
                ? 'Fitted exponent exceeds safe display range'
                : (predictedOps !== null ? `Exact: ${Math.round(predictedOps).toLocaleString()}` : 'Need ≥ 2 distinct positive sizes'),
                color: isOverflow ? '#f87171' : '#4ade80'
            },
            {
                title: 'FITTED SCALING LAW',
                value: model ? `${model.c.toFixed(2)} · n^${model.k.toFixed(2)}` : '—',
                sub: fitSubText,
                color: model ? model.coverage.color : '#c084fc'
            },
            {
                title: `DELAY-SCALE HEURISTIC (${stepDelay}ms)`,
                value: pacingHeuristicMs !== null ? `~${formatDurationEstimate(pacingHeuristicMs)}` : '—',
                sub: '0.5 × ops × delay (pacing heuristic, not runtime)',
                color: '#38bdf8'
            },
            {
                title: 'OBSERVED RANGE',
                value: points.length > 0 ? `n = ${points[0].n} → ${points[points.length - 1].n}` : 'No runs',
                sub: `${points.length} distinct bar size(s) recorded`,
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
        const dpr = window.devicePixelRatio || 1;
        const rect = canvas.getBoundingClientRect();
        const width = Math.max(320, Math.floor(rect.width || 820));
        const height = Math.max(190, Math.floor(rect.height || 240));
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
        if (!model || isOverflow) {
            ctx.fillStyle = isOverflow ? '#f87171' : theme.textMuted;
            ctx.font = "12px 'Cascadia Code', monospace";
            ctx.textAlign = 'center';
            ctx.textBaseline = 'middle';
            const msg = isOverflow
            ? `Prediction at n=${targetN.toLocaleString()} overflows safe numeric range (k=${model.k.toFixed(2)}). Lower Target n.`
            : `Run "${algo}" at 2 or more distinct bar counts with positive "${metricKey}" to extrapolate scaling.`;
            ctx.fillText(msg, width / 2, height / 2);
            renderTable(model, targetN, stepDelay);
            return;
        }
        const maxObsN = points[points.length - 1].n;
        const maxPlotN = Math.max(targetN, maxObsN);
        const maxObsY = points.reduce((acc, p) => Math.max(acc, p.mean), 0);
        const maxPlotY = Math.max(10, predictedOps, maxObsY) * 1.12;
        const pad = { top: 34, right: 24, bottom: 36, left: 72 };
        const plotW = width - pad.left - pad.right;
        const plotH = height - pad.top - pad.bottom;
        const toX = (n) => pad.left + (n / maxPlotN) * plotW;
        const toY = (y) => pad.top + plotH - (y / maxPlotY) * plotH;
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
            ctx.fillText(formatCompactOps(maxPlotY * ratio), pad.left - 8, py);
        }
        for (let i = 0; i <= 4; i++) {
            const nVal = Math.round((maxPlotN * i) / 4);
            const px = pad.left + (i / 4) * plotW;
            ctx.beginPath();
            ctx.moveTo(px, pad.top);
            ctx.lineTo(px, pad.top + plotH);
            ctx.stroke();
            ctx.fillStyle = theme.textMuted;
            ctx.textAlign = 'center';
            ctx.textBaseline = 'top';
            ctx.fillText(formatCompactOps(nVal), px, pad.top + plotH + 8);
        }
        const boundaryX = toX(maxObsN);
        ctx.save();
        ctx.fillStyle = 'rgba(56, 189, 248, 0.05)';
        ctx.fillRect(boundaryX, pad.top, pad.left + plotW - boundaryX, plotH);
        ctx.restore();
        ctx.save();
        ctx.strokeStyle = '#c084fc';
        ctx.lineWidth = 2.2;
        ctx.setLineDash(Array.of(6, 4));
        ctx.beginPath();
        let started = false;
        for (let s = 0; s <= 90; s++) {
            const nVal = 2 + ((maxPlotN - 2) * s) / 90;
            const yVal = model.predict(nVal);
            if (yVal === null) break;
            const px = toX(nVal);
            const py = toY(yVal);
            if (!started) {
                ctx.moveTo(px, py);
                started = true;
            } else {
                ctx.lineTo(px, py);
            }
        }
        ctx.stroke();
        ctx.restore();
        points.forEach((p) => {
            const px = toX(p.n);
            const py = toY(p.mean);
            ctx.beginPath();
            ctx.arc(px, py, 4.5, 0, Math.PI * 2);
            ctx.fillStyle = '#38bdf8';
            ctx.fill();
            ctx.strokeStyle = theme.bg;
            ctx.lineWidth = 1.5;
            ctx.stroke();
        });
        const tx = toX(targetN);
        const ty = toY(predictedOps);
        ctx.beginPath();
        ctx.arc(tx, ty, 6, 0, Math.PI * 2);
        ctx.fillStyle = '#4ade80';
        ctx.fill();
        ctx.strokeStyle = '#ffffff';
        ctx.lineWidth = 1.5;
        ctx.stroke();
        ctx.font = "bold 11px 'Cascadia Code', monospace";
        ctx.textAlign = 'left';
        ctx.textBaseline = 'middle';
        ctx.fillStyle = '#38bdf8';
        ctx.fillRect(pad.left + 6, 14, 10, 10);
        ctx.fillText('Observed Means', pad.left + 22, 19);
        ctx.fillStyle = '#c084fc';
        ctx.fillRect(pad.left + 145, 17, 14, 3);
        ctx.fillText(`Extrapolated Fit (${model.coverage.label})`, pad.left + 165, 19);
        ctx.fillStyle = '#4ade80';
        ctx.fillRect(pad.left + 390, 14, 10, 10);
        ctx.fillText(`Target n=${targetN.toLocaleString()}`, pad.left + 406, 19);
        renderTable(model, targetN, stepDelay);
    }
    function renderTable(model, targetN, stepDelay) {
        tableWrap.replaceChildren();
        if (!model) return;
        const milestones = Array.from(new Set(Array.of(100, 500, 1000, 5000, 10000, targetN)))
        .sort((a, b) => a - b);
        const table = document.createElement('table');
        table.style.cssText = 'width:100%; border-collapse:collapse; font-size:13px; text-align:left; background:#1E2433; border:1px solid #2E374D;';
        const thead = document.createElement('thead');
        const headRow = document.createElement('tr');
        headRow.style.cssText = 'color:#94a3b8; border-bottom:1px solid #334155;';
        Array.of(
'Target Bar Count (n)',
'Predicted Metric Value',
'Compact Scale',
            `Delay-Scale Heuristic (${stepDelay}ms)`
        ).forEach((h) => {
            const th = document.createElement('th');
            th.style.padding = '8px';
            th.textContent = h;
            headRow.appendChild(th);
        });
        thead.appendChild(headRow);
        table.appendChild(thead);
        const tbody = document.createElement('tbody');
        milestones.forEach((nVal) => {
            const pred = model.predict(nVal);
            const heuristicMs = pred !== null ? pred * 0.5 * stepDelay : null;
            const isTarget = nVal === targetN;
            const tr = document.createElement('tr');
            tr.style.borderBottom = '1px solid #2E374D';
            if (isTarget) tr.style.background = 'rgba(74, 222, 128, 0.08)';
            Array.of(
                { text: isTarget ? `${nVal.toLocaleString()} (Target)` : nVal.toLocaleString(), color: isTarget ? '#4ade80' : '#e2e8f0', bold: isTarget },
                { text: pred !== null ? Math.round(pred).toLocaleString() : 'Overflow (>1e15)', color: pred !== null ? '#c084fc' : '#f87171', bold: isTarget },
                { text: formatCompactOps(pred), color: pred !== null ? '#38bdf8' : '#f87171', bold: false },
                { text: heuristicMs !== null ? `~${formatDurationEstimate(heuristicMs)}` : '—', color: '#94a3b8', bold: false }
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
        populateAlgoSelect();
        modal.classList.remove('hidden');
        renderScaling();
    });
    closeBtn.addEventListener('click', () => modal.classList.add('hidden'));
    modal.addEventListener('click', (e) => {
        if (e.target === modal) modal.classList.add('hidden');
    });
    algoSelect.addEventListener('change', renderScaling);
    metricSelect.addEventListener('change', renderScaling);
    predictBtn.addEventListener('click', renderScaling);
    window.addEventListener('resize', () => {
        if (!modal.classList.contains('hidden')) {
            renderScaling();
        }
    });
})();