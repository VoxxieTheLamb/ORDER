(function initConsistencyAnalyzer() {
    const openBtn = document.getElementById('consistencyBtn');
    const modal = document.getElementById('consistencyModal');
    const closeBtn = document.getElementById('closeConsistencyBtn');
    const metricSelect = document.getElementById('consistencyMetricSelect');
    const cardsEl = document.getElementById('consistencyCards');
    const canvas = document.getElementById('consistencyCanvas');
    const tableWrap = document.getElementById('consistencyTableWrap');
    
    if (
        !openBtn ||
        !modal ||
        !closeBtn ||
        !metricSelect ||
        !cardsEl ||
        !canvas ||
        !tableWrap
    ) {
        return;
    }
    
    const ctx = canvas.getContext('2d');
    if (!ctx) return;
    
    function isValidNonNegativeNumber(raw) {
        if (raw === null || raw === undefined || raw === '') return false;
        const num = Number(raw);
        return Number.isFinite(num) && num >= 0;
    }
    
    function isValidPositiveInt(raw) {
        if (raw === null || raw === undefined || raw === '') return false;
        const num = Number(raw);
        return Number.isInteger(num) && num >= 1;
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
    
    function drawRoundedTopBar(x, y, w, h, r) {
        const radius = Math.min(r, w / 2, h / 2);
        ctx.beginPath();
        ctx.moveTo(x, y + h);
        ctx.lineTo(x, y + radius);
        ctx.quadraticCurveTo(x, y, x + radius, y);
        ctx.lineTo(x + w - radius, y);
        ctx.quadraticCurveTo(x + w, y, x + w, y + radius);
        ctx.lineTo(x + w, y + h);
        ctx.closePath();
    }
    
    function computeGroupStats(values) {
        const count = values.length;
        const mean = values.reduce((acc, v) => acc + v, 0) / count;
        if (count < 2) {
            return { count, mean, stdDev: 0, cv: null, min: mean, max: mean };
        }
        let sqDiffSum = 0;
        let min = Infinity;
        let max = -Infinity;
        for (let i = 0; i < count; i++) {
            const v = values[i];
            const diff = v - mean;
            sqDiffSum += diff * diff;
            if (v < min) min = v;
            if (v > max) max = v;
        }
        const stdDev = Math.sqrt(sqDiffSum / (count - 1));
        const cv = mean > 0 ? stdDev / mean : null;
        return { count, mean, stdDev, cv, min, max };
    }
    
    function cvToScoreOutOf10(cv) {
        if (cv === null || !Number.isFinite(cv) || cv < 0) return null;
        return 10 / (1 + 5 * cv);
    }
    
    function getScoreBand(score) {
        if (score >= 9.95) return { label: 'Identical Metrics', color: '#4ade80' };
        if (score >= 8.5) return { label: 'Highly Repeatable', color: '#38bdf8' };
        if (score >= 6.0) return { label: 'Moderate Spread', color: '#facc15' };
        return { label: 'High Spread', color: '#f87171' };
    }
    
    function analyzeAllAlgorithms(metricKey) {
        const allSolves = window.sessionSolves;
        if (!allSolves || typeof allSolves !== 'object') return Array.of();
        
        const summaries = Array.of();
        
        Object.entries(allSolves).forEach(([algo, runs]) => {
            if (!Array.isArray(runs) || runs.length === 0) return;
            
            const byBars = new Map();
            runs.forEach((r) => {
                if (!r || typeof r !== 'object') return;
                if (!isValidPositiveInt(r.bars) || !isValidNonNegativeNumber(r[metricKey])) return;
                const bars = Number(r.bars);
                const val = Number(r[metricKey]);
                if (!byBars.has(bars)) byBars.set(bars, Array.of());
                byBars.get(bars).push(val);
            });
            
            if (byBars.size === 0) return;
            
            let bestMultiGroup = null;
            let bestSingleGroup = null;
            
            byBars.forEach((vals, bars) => {
                const stats = computeGroupStats(vals);
                const entry = { bars, ...stats };
                
                if (vals.length >= 2) {
                    if (
                        !bestMultiGroup ||
                        entry.count > bestMultiGroup.count ||
                        (entry.count === bestMultiGroup.count && entry.bars > bestMultiGroup.bars)
                    ) {
                        bestMultiGroup = entry;
                    }
                }
                
                if (
                    !bestSingleGroup ||
                    entry.count > bestSingleGroup.count ||
                    (entry.count === bestSingleGroup.count && entry.bars > bestSingleGroup.bars)
                ) {
                    bestSingleGroup = entry;
                }
            });
            
            if (bestMultiGroup) {
                const score = cvToScoreOutOf10(bestMultiGroup.cv);
                const isZeroMean = bestMultiGroup.cv === null;
                summaries.push({
                    algo,
                    hasEnoughSamples: true,
                    hasDefinedScore: score !== null,
                    isZeroMean,
                    score,
                    cv: bestMultiGroup.cv,
                    primaryGroup: bestMultiGroup
                });
            } else if (bestSingleGroup) {
                summaries.push({
                    algo,
                    hasEnoughSamples: false,
                    hasDefinedScore: false,
                    isZeroMean: false,
                    score: null,
                    cv: null,
                    primaryGroup: bestSingleGroup
                });
            }
        });
        
        return summaries.sort((a, b) => {
            if (a.hasDefinedScore !== b.hasDefinedScore) {
                return a.hasDefinedScore ? -1 : 1;
            }
            if (a.hasDefinedScore && b.hasDefinedScore) {
                return b.score - a.score;
            }
            if (a.isZeroMean !== b.isZeroMean) {
                return a.isZeroMean ? -1 : 1;
            }
            return a.algo.localeCompare(b.algo);
        });
    }
    
    function renderConsistency() {
        const metricKey = metricSelect.value || 'total';
        const summaries = analyzeAllAlgorithms(metricKey);
        const scored = summaries.filter((s) => s.hasDefinedScore);
        const zeroMeanCount = summaries.filter((s) => s.isZeroMean).length;
        
        cardsEl.replaceChildren();
        
        const topScored = scored.length > 0 ? scored[0] : null;
        const leastScored = scored.length > 0 ? scored[scored.length - 1] : null;
        const avgScore = scored.length > 0
        ? scored.reduce((acc, s) => acc + s.score, 0) / scored.length
        : null;
        
        const emptySub = zeroMeanCount > 0
        ? `All ${zeroMeanCount} repeated group(s) have zero mean (CV undefined)`
        : 'Need ≥ 2 runs with positive mean at same n';
        
        const cardSpecs = Array.of(
            {
                title: 'MOST REPEATABLE',
                value: topScored ? `${topScored.algo} (${topScored.score.toFixed(1)}/10)` : '—',
                sub: topScored
                ? `CV ${(topScored.cv * 100).toFixed(2)}% at n=${topScored.primaryGroup.bars} (${topScored.primaryGroup.count} runs)`
                : emptySub,
                color: '#4ade80'
            },
            {
                title: 'HIGHEST SPREAD',
                value: leastScored ? `${leastScored.algo} (${leastScored.score.toFixed(1)}/10)` : '—',
                sub: leastScored
                ? `CV ${(leastScored.cv * 100).toFixed(2)}% at n=${leastScored.primaryGroup.bars} (${leastScored.primaryGroup.count} runs)`
                : emptySub,
                color: '#f87171'
            },
            {
                title: 'UNWEIGHTED ALGO MEAN',
                value: avgScore !== null ? `${avgScore.toFixed(1)} / 10` : '—',
                sub: zeroMeanCount > 0
                ? `${scored.length} scored · ${zeroMeanCount} N/A (zero mean)`
                : `Equal-weighted across ${scored.length} scored algorithm(s)`,
                color: '#38bdf8'
            },
            {
                title: 'CONSISTENCY SCORE SCALE',
                value: '10 / (1 + 5·CV)',
                sub: 'Computed from largest repeated n group',
                color: '#c084fc'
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
        if (scored.length === 0) {
            ctx.fillStyle = theme.textMuted;
            ctx.font = "12px 'Cascadia Code', monospace";
            ctx.textAlign = 'center';
            ctx.textBaseline = 'middle';
            const emptyCanvasMsg = zeroMeanCount > 0
            ? `All ${zeroMeanCount} repeated algorithm(s) have a zero mean for "${metricKey}" (CV is undefined).`
            : 'Run an algorithm at least twice at the same bar count with a positive mean to compute a 0–10 Consistency Score.';
            ctx.fillText(emptyCanvasMsg, width / 2, height / 2);
            renderTable(summaries);
            return;
        }
        const pad = { top: 32, right: 24, bottom: 42, left: 54 };
        const plotW = width - pad.left - pad.right;
        const plotH = height - pad.top - pad.bottom;
        const toY = (score) => pad.top + plotH - (Math.max(0, Math.min(10, score)) / 10) * plotH;
        ctx.strokeStyle = theme.border;
        ctx.lineWidth = 1;
        ctx.font = "11px 'Cascadia Code', monospace";
        for (let s = 0; s <= 10; s += 2) {
            const py = toY(s);
            ctx.beginPath();
            ctx.moveTo(pad.left, py);
            ctx.lineTo(pad.left + plotW, py);
            ctx.stroke();
            ctx.fillStyle = theme.textMuted;
            ctx.textAlign = 'right';
            ctx.textBaseline = 'middle';
            ctx.fillText(`${s}/10`, pad.left - 8, py);
        }
        const visible = scored.slice(0, 12);
        if (scored.length > 12) {
            ctx.fillStyle = theme.textMuted;
            ctx.font = "11px 'Cascadia Code', monospace";
            ctx.textAlign = 'right';
            ctx.textBaseline = 'middle';
            ctx.fillText(`Showing top 12 of ${scored.length} scored algorithms`, pad.left + plotW, 14);
        }
        const slotW = plotW / visible.length;
        const barW = Math.min(42, slotW * 0.55);
        visible.forEach((item, idx) => {
            const band = getScoreBand(item.score);
            const cx = pad.left + slotW * idx + slotW / 2;
            const topY = toY(item.score);
            const barH = Math.max(3, pad.top + plotH - topY);
            ctx.fillStyle = band.color;
            drawRoundedTopBar(cx - barW / 2, topY, barW, barH, 4);
            ctx.fill();
            ctx.fillStyle = '#e2e8f0';
            ctx.font = "bold 11px 'Cascadia Code', monospace";
            ctx.textAlign = 'center';
            ctx.textBaseline = 'bottom';
            ctx.fillText(item.score.toFixed(1), cx, topY - 4);
            ctx.fillStyle = theme.textMuted;
            ctx.font = "11px 'Cascadia Code', monospace";
            ctx.textBaseline = 'top';
            const shortName = item.algo.length > 10 ? `${item.algo.slice(0, 9)}…` : item.algo;
            ctx.fillText(shortName, cx, pad.top + plotH + 8);
        });
        renderTable(summaries);
    }
    function renderTable(summaries) {
        tableWrap.replaceChildren();
        if (summaries.length === 0) {
            const empty = document.createElement('div');
            empty.style.cssText = 'font-size:12px; color:#94a3b8; text-align:center; padding:8px;';
            empty.textContent = 'No valid session solves recorded yet.';
            tableWrap.appendChild(empty);
            return;
        }
        const table = document.createElement('table');
        table.style.cssText = 'width:100%; border-collapse:collapse; font-size:13px; text-align:left; background:#1E2433; border:1px solid #2E374D;';
        const thead = document.createElement('thead');
        const headRow = document.createElement('tr');
        headRow.style.cssText = 'color:#94a3b8; border-bottom:1px solid #334155;';
        Array.of(
'Algorithm',
'Consistency Score (0–10)',
'Observed Rating',
'Group CV',
'Evaluated Group (n)',
'Group Mean ± StdDev'
        ).forEach((h) => {
            const th = document.createElement('th');
            th.style.padding = '8px';
            th.textContent = h;
            headRow.appendChild(th);
        });
        thead.appendChild(headRow);
        table.appendChild(thead);
        const tbody = document.createElement('tbody');
        summaries.forEach((s) => {
            const tr = document.createElement('tr');
            tr.style.borderBottom = '1px solid #2E374D';
            let band;
            if (s.hasDefinedScore) {
                band = getScoreBand(s.score);
            } else if (s.isZeroMean) {
                band = { label: 'N/A (Zero Mean)', color: '#facc15' };
            } else {
                band = { label: 'Need ≥ 2 runs at same n', color: '#64748b' };
            }
            const pg = s.primaryGroup;
            const meanStr = `${formatAdaptiveNumber(pg.mean)} ± ${formatAdaptiveNumber(pg.stdDev)}`;
            Array.of(
                { text: s.algo, color: '#c084fc', bold: true },
                { text: s.hasDefinedScore ? `${s.score.toFixed(2)} / 10` : '—', color: band.color, bold: true },
                { text: band.label, color: band.color, bold: false },
                { text: s.hasDefinedScore ? `${(s.cv * 100).toFixed(2)}%` : '—', color: '#e2e8f0', bold: false },
                { text: `n=${pg.bars} (${pg.count} runs)`, color: '#94a3b8', bold: false },
                { text: meanStr, color: '#38bdf8', bold: false }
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
        modal.classList.remove('hidden');
        renderConsistency();
    });
    closeBtn.addEventListener('click', () => modal.classList.add('hidden'));
    modal.addEventListener('click', (e) => {
        if (e.target === modal) modal.classList.add('hidden');
    });
    metricSelect.addEventListener('change', renderConsistency);
    window.addEventListener('resize', () => {
        if (!modal.classList.contains('hidden')) {
            renderConsistency();
        }
    });
})();