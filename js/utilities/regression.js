(function initPerformanceRegressionDetector() {
    const openBtn = document.getElementById('regressionBtn');
    const modal = document.getElementById('regressionModal');
    const closeBtn = document.getElementById('closeRegressionBtn');
    const metricSelect = document.getElementById('regMetricSelect');
    const thresholdInput = document.getElementById('regThresholdInput');
    const uploadBtn = document.getElementById('uploadBaselineBtn');
    const clearBaselineBtn = document.getElementById('clearBaselineBtn');
    const fileInput = document.getElementById('baselineJsonInput');
    const cardsEl = document.getElementById('regCards');
    const canvas = document.getElementById('regressionCanvas');
    const tableWrap = document.getElementById('regTableWrap');
    
    if (
        !openBtn ||
        !modal ||
        !closeBtn ||
        !metricSelect ||
        !thresholdInput ||
        !uploadBtn ||
        !clearBaselineBtn ||
        !fileInput ||
        !cardsEl ||
        !canvas ||
        !tableWrap
    ) {
        return;
    }
    
    const ctx = canvas.getContext('2d');
    if (!ctx) return;
    
    let baselineSolves = null;
    let baselineLabel = '';
    
    function isValidPositiveInt(raw) {
        if (raw === null || raw === undefined || raw === '') return false;
        const num = Number(raw);
        return Number.isInteger(num) && num >= 1;
    }
    
    function isValidNonNegativeNumber(raw) {
        if (raw === null || raw === undefined || raw === '') return false;
        const num = Number(raw);
        return Number.isFinite(num) && num >= 0;
    }
    
    function formatAdaptiveNumber(val) {
        if (!Number.isFinite(val)) return '—';
        const abs = Math.abs(val);
        if (abs === 0 || Number.isInteger(val)) {
            return Math.round(val).toLocaleString();
        }
        if (abs < 0.01) return val.toFixed(4);
        if (abs < 1) return val.toFixed(3);
        if (abs < 100) return val.toFixed(2);
        return Math.round(val).toLocaleString();
    }
    
    function extractValidRuns(solvesMap, algo, metricKey) {
        const runs = solvesMap?.[algo];
        if (!Array.isArray(runs)) return new Map();
        
        const byBars = new Map();
        runs.forEach((r) => {
            if (!r || typeof r !== 'object') return;
            if (!isValidPositiveInt(r.bars)) return;
            
            let rawMetric = r[metricKey];
            if (rawMetric === undefined && metricKey === 'total') {
                if (isValidNonNegativeNumber(r.reads) && isValidNonNegativeNumber(r.writes)) {
                    rawMetric = Number(r.reads) + Number(r.writes);
                }
            }
            if (!isValidNonNegativeNumber(rawMetric)) return;
            
            const bars = Number(r.bars);
            const val = Number(rawMetric);
            if (!byBars.has(bars)) byBars.set(bars, Array.of());
            byBars.get(bars).push(val);
        });
        
        return byBars;
    }
    
    function classifyDelta(deltaPct, currMean, thresholdPct) {
        if (deltaPct === null) {
            if (currMean > 0) {
                return { label: 'Zero-Baseline Increase', color: '#fb923c', code: 'zero_increase' };
            }
            return { label: 'Zero Baseline', color: '#facc15', code: 'zero' };
        }
        if (deltaPct > thresholdPct) {
            return { label: 'Regression', color: '#f87171', code: 'regression' };
        }
        if (deltaPct < -thresholdPct) {
            return { label: 'Improvement', color: '#4ade80', code: 'improvement' };
        }
        return { label: 'Within Tolerance', color: '#38bdf8', code: 'neutral' };
    }
    
    function buildComparisons(metricKey, thresholdPct) {
        const currentSolves = window.sessionSolves && typeof window.sessionSolves === 'object'
        ? window.sessionSolves
        : {};
        const comparisons = Array.of();
        
        if (baselineSolves) {
            const algos = Array.from(new Set(Array.of(...Object.keys(baselineSolves), ...Object.keys(currentSolves))));
            algos.forEach((algo) => {
                const baseMap = extractValidRuns(baselineSolves, algo, metricKey);
                const currMap = extractValidRuns(currentSolves, algo, metricKey);
                
                baseMap.forEach((baseVals, bars) => {
                    const currVals = currMap.get(bars);
                    if (!currVals || currVals.length === 0 || baseVals.length === 0) return;
                    
                    const baseMean = baseVals.reduce((a, b) => a + b, 0) / baseVals.length;
                    const currMean = currVals.reduce((a, b) => a + b, 0) / currVals.length;
                    
                    let deltaPct = null;
                    if (baseMean > 0) {
                        deltaPct = ((currMean - baseMean) / baseMean) * 100;
                    } else if (currMean === 0) {
                        deltaPct = 0;
                    }
                    
                    comparisons.push({
                        algo,
                        bars,
                        baseMean,
                        currMean,
                        baseCount: baseVals.length,
                        currCount: currVals.length,
                        deltaPct,
                        status: classifyDelta(deltaPct, currMean, thresholdPct)
                    });
                });
            });
        } else {
            Object.keys(currentSolves).forEach((algo) => {
                const currMap = extractValidRuns(currentSolves, algo, metricKey);
                currMap.forEach((vals, bars) => {
                    if (vals.length < 2) return;
                    const prior = vals.slice(0, -1);
                    const latest = vals[vals.length - 1];
                    const baseMean = prior.reduce((a, b) => a + b, 0) / prior.length;
                    
                    let deltaPct = null;
                    if (baseMean > 0) {
                        deltaPct = ((latest - baseMean) / baseMean) * 100;
                    } else if (latest === 0) {
                        deltaPct = 0;
                    }
                    
                    comparisons.push({
                        algo,
                        bars,
                        baseMean,
                        currMean: latest,
                        baseCount: prior.length,
                        currCount: 1,
                        deltaPct,
                        status: classifyDelta(deltaPct, latest, thresholdPct)
                    });
                });
            });
        }
        
        return comparisons.sort((a, b) => {
            const rank = { regression: 4, zero_increase: 3, improvement: 2, neutral: 1, zero: 0 };
            if (rank[a.status.code] !== rank[b.status.code]) {
                return rank[b.status.code] - rank[a.status.code];
            }
            const da = a.deltaPct === null ? -Infinity : a.deltaPct;
            const db = b.deltaPct === null ? -Infinity : b.deltaPct;
            return db - da;
        });
    }
    
    function renderRegression() {
        const metricKey = metricSelect.value || 'total';
        let thresholdPct = Number(thresholdInput.value);
        if (!Number.isFinite(thresholdPct)) thresholdPct = 5;
        thresholdPct = Math.max(1, Math.min(100, thresholdPct));
        thresholdInput.value = thresholdPct;
        
        const rows = buildComparisons(metricKey, thresholdPct);
        const regressions = rows.filter((r) => r.status.code === 'regression');
        const zeroIncreases = rows.filter((r) => r.status.code === 'zero_increase');
        const improvements = rows.filter((r) => r.status.code === 'improvement');
        const worst = regressions.length > 0 ? regressions[0] : null;
        
        let regressionSub = `Exceeded +${thresholdPct}% threshold`;
        if (zeroIncreases.length > 0) {
            regressionSub += ` · ${zeroIncreases.length} zero-baseline increase(s)`;
        }
        
        let largestSub = 'No quantifiable regressions detected';
        if (worst) {
            largestSub = `At n=${worst.bars} (${formatAdaptiveNumber(worst.baseMean)} → ${formatAdaptiveNumber(worst.currMean)})`;
        } else if (zeroIncreases.length > 0) {
            largestSub = `${zeroIncreases.length} unquantifiable 0 → >0 increase(s) flagged`;
        }
        
        cardsEl.replaceChildren();
        const cardSpecs = Array.of(
            {
                title: 'COMPARISON SCOPE',
                value: baselineSolves ? 'Baseline JSON Diff' : 'In-Session History',
                sub: `${baselineSolves ? baselineLabel : 'Latest vs. prior at same n'} (input-agnostic)`,
                color: '#c084fc'
            },
            {
                title: 'QUANTIFIED REGRESSIONS',
                value: `${regressions.length} / ${rows.length}`,
                sub: regressionSub,
                color: regressions.length > 0 ? '#f87171' : (zeroIncreases.length > 0 ? '#fb923c' : '#4ade80')
            },
            {
                title: 'IMPROVEMENTS DETECTED',
                value: `${improvements.length} / ${rows.length}`,
                sub: `Reduced metric by >${thresholdPct}%`,
                color: '#4ade80'
            },
            {
                title: 'LARGEST QUANTIFIED SHIFT',
                value: worst ? `${worst.algo} (+${worst.deltaPct.toFixed(1)}%)` : 'None',
                sub: largestSub,
                color: worst ? '#f87171' : '#38bdf8'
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
        const width = Math.max(320, Math.floor(rect.width || 840));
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
        const finiteRows = rows.filter((r) => r.deltaPct !== null);
        if (finiteRows.length === 0) {
            ctx.fillStyle = theme.textMuted;
            ctx.font = "12px 'Cascadia Code', monospace";
            ctx.textAlign = 'center';
            ctx.textBaseline = 'middle';
            let emptyMsg;
            if (rows.length > 0) {
                emptyMsg = `${rows.length} matched pair(s) exist, but all have a zero baseline (percentage delta is undefined). See table below.`;
            } else if (baselineSolves) {
                emptyMsg = 'No matching (algorithm, barCount) pairs found between the uploaded baseline and current session.';
            } else {
                emptyMsg = 'Run an algorithm 2+ times at the same bar count, or load a Baseline JSON file to compare runs.';
            }
            ctx.fillText(emptyMsg, width / 2, height / 2);
            renderTable(rows);
            return;
        }
        const visible = finiteRows.slice(0, 12);
        const maxAbsDelta = Math.max(
            thresholdPct * 1.5,
            ...visible.map((r) => Math.abs(r.deltaPct))
        ) * 1.15;
        const pad = { top: 28, right: 24, bottom: 42, left: 60 };
        const plotW = width - pad.left - pad.right;
        const plotH = height - pad.top - pad.bottom;
        const zeroY = pad.top + plotH / 2;
        const toY = (delta) => zeroY - (delta / maxAbsDelta) * (plotH / 2);
        ctx.strokeStyle = theme.border;
        ctx.lineWidth = 1;
        ctx.font = "11px 'Cascadia Code', monospace";
        Array.of(maxAbsDelta, maxAbsDelta / 2, 0, -maxAbsDelta / 2, -maxAbsDelta).forEach((tick) => {
            const py = toY(tick);
            ctx.beginPath();
            ctx.moveTo(pad.left, py);
            ctx.lineTo(pad.left + plotW, py);
            ctx.stroke();
            ctx.fillStyle = theme.textMuted;
            ctx.textAlign = 'right';
            ctx.textBaseline = 'middle';
            const prefix = tick > 0 ? '+' : '';
            ctx.fillText(`${prefix}${Math.round(tick)}%`, pad.left - 8, py);
        });
        ctx.save();
        ctx.strokeStyle = 'rgba(248, 113, 113, 0.55)';
        ctx.setLineDash(Array.of(4, 4));
        const upperThreshY = toY(thresholdPct);
        ctx.beginPath();
        ctx.moveTo(pad.left, upperThreshY);
        ctx.lineTo(pad.left + plotW, upperThreshY);
        ctx.stroke();
        ctx.strokeStyle = 'rgba(74, 222, 128, 0.55)';
        const lowerThreshY = toY(-thresholdPct);
        ctx.beginPath();
        ctx.moveTo(pad.left, lowerThreshY);
        ctx.lineTo(pad.left + plotW, lowerThreshY);
        ctx.stroke();
        ctx.restore();
        const slotW = plotW / visible.length;
        const barW = Math.min(40, slotW * 0.55);
        visible.forEach((item, idx) => {
            const cx = pad.left + slotW * idx + slotW / 2;
            const targetY = toY(item.deltaPct);
            const barTop = Math.min(zeroY, targetY);
            const barH = Math.max(2, Math.abs(targetY - zeroY));
            ctx.fillStyle = item.status.color;
            ctx.fillRect(cx - barW / 2, barTop, barW, barH);
            ctx.fillStyle = '#e2e8f0';
            ctx.font = "bold 10px 'Cascadia Code', monospace";
            ctx.textAlign = 'center';
            const sign = item.deltaPct > 0 ? '+' : '';
            if (item.deltaPct >= 0) {
                ctx.textBaseline = 'bottom';
                ctx.fillText(`${sign}${item.deltaPct.toFixed(1)}%`, cx, barTop - 3);
            } else {
                ctx.textBaseline = 'top';
                ctx.fillText(`${item.deltaPct.toFixed(1)}%`, cx, barTop + barH + 3);
            }
            ctx.fillStyle = theme.textMuted;
            ctx.font = "10px 'Cascadia Code', monospace";
            ctx.textBaseline = 'top';
            const label = `${item.algo.slice(0, 7)}@${item.bars}`;
            ctx.fillText(label, cx, pad.top + plotH + 8);
        });
        renderTable(rows);
    }
    function renderTable(rows) {
        tableWrap.replaceChildren();
        if (rows.length === 0) return;
        const captionNote = document.createElement('div');
        captionNote.style.cssText = 'font-size:11px; color:#64748b; margin-bottom:6px;';
        captionNote.textContent = 'Note: Pairs are matched by (algorithm, n) only; differences in initial shuffling or duplicate groups can also shift metrics.';
        tableWrap.appendChild(captionNote);
        const table = document.createElement('table');
        table.style.cssText = 'width:100%; border-collapse:collapse; font-size:13px; text-align:left; background:#1E2433; border:1px solid #2E374D;';
        const thead = document.createElement('thead');
        const headRow = document.createElement('tr');
        headRow.style.cssText = 'color:#94a3b8; border-bottom:1px solid #334155;';
        Array.of(
'Algorithm',
'Bars (n)',
'Baseline Mean',
'Current Mean',
'Delta %',
'Observed Shift'
        ).forEach((h) => {
            const th = document.createElement('th');
            th.style.padding = '8px';
            th.textContent = h;
            headRow.appendChild(th);
        });
        thead.appendChild(headRow);
        table.appendChild(thead);
        const tbody = document.createElement('tbody');
        rows.forEach((r) => {
            const tr = document.createElement('tr');
            tr.style.borderBottom = '1px solid #2E374D';
            let deltaStr;
            if (r.deltaPct === null) {
                deltaStr = r.currMean > 0 ? `N/A (+${formatAdaptiveNumber(r.currMean)})` : 'N/A (0 → 0)';
            } else {
                deltaStr = `${r.deltaPct > 0 ? '+' : ''}${r.deltaPct.toFixed(2)}%`;
            }
            Array.of(
                { text: r.algo, color: '#c084fc', bold: true },
                { text: String(r.bars), color: '#e2e8f0', bold: false },
                { text: `${formatAdaptiveNumber(r.baseMean)} (${r.baseCount})`, color: '#94a3b8', bold: false },
                { text: `${formatAdaptiveNumber(r.currMean)} (${r.currCount})`, color: '#38bdf8', bold: false },
                { text: deltaStr, color: r.status.color, bold: true },
                { text: r.status.label, color: r.status.color, bold: true }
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
    uploadBtn.addEventListener('click', () => {
        fileInput.value = '';
        fileInput.click();
    });
    fileInput.addEventListener('change', (event) => {
        const file = event.target.files?.[0];
        if (!file) return;
        const reader = new FileReader();
        reader.onload = (e) => {
            try {
                const parsed = JSON.parse(e.target.result);
                const incoming = parsed?.solves || parsed;
                if (!incoming || typeof incoming !== 'object' || Array.isArray(incoming)) {
                    throw new Error('Invalid baseline JSON structure.');
                }
                baselineSolves = incoming;
                baselineLabel = parsed?.exportedAt
                ? `${file.name} (${String(parsed.exportedAt).slice(0, 10)})`
                : file.name;
                clearBaselineBtn.classList.remove('hidden');
                renderRegression();
            } catch (err) {
                consoles.error(`Failed to load baseline JSON: ${err.message}`);
            }
        };
        reader.readAsText(file);
    });
    clearBaselineBtn.addEventListener('click', () => {
        baselineSolves = null;
        baselineLabel = '';
        clearBaselineBtn.classList.add('hidden');
        renderRegression();
    });
    openBtn.addEventListener('click', () => {
        modal.classList.remove('hidden');
        renderRegression();
    });
    closeBtn.addEventListener('click', () => modal.classList.add('hidden'));
    modal.addEventListener('click', (e) => {
        if (e.target === modal) modal.classList.add('hidden');
    });
    metricSelect.addEventListener('change', renderRegression);
    thresholdInput.addEventListener('change', renderRegression);
    window.addEventListener('resize', () => {
        if (!modal.classList.contains('hidden')) {
            renderRegression();
        }
    });
})();