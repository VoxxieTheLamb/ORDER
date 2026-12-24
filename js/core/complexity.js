(function initComplexityAnalyzer() {
    const openBtn = document.getElementById('complexityBtn');
    const modal = document.getElementById('complexityModal');
    const closeBtn = document.getElementById('closeComplexityBtn');
    const algoSelect = document.getElementById('complexityAlgoSelect');
    const metricSelect = document.getElementById('complexityMetricSelect');
    const canvas = document.getElementById('complexityCanvas');
    const summaryEl = document.getElementById('complexitySummary');
    if (!openBtn || !modal || !canvas) return;
    
    const ctx = canvas.getContext('2d');
    
    const THEORETICAL_SPECS = {
        Bubble:          { label: 'O(n²)',       fn: (n) => n * n },
        Cocktail:        { label: 'O(n²)',       fn: (n) => n * n },
        Selection:       { label: 'O(n²)',       fn: (n) => n * n },
        DoubleSelection: { label: 'O(n²)',       fn: (n) => n * n },
        Insertion:       { label: 'O(n²)',       fn: (n) => n * n },
        Gnome:           { label: 'O(n²)',       fn: (n) => n * n },
        Shell:           { label: 'O(n^1.3)',    fn: (n) => Math.pow(n, 1.3) },
        Quick:           { label: 'O(n log n)',  fn: (n) => n * Math.log2(Math.max(2, n)) },
        Heap:            { label: 'O(n log n)',  fn: (n) => n * Math.log2(Math.max(2, n)) },
        Intro:           { label: 'O(n log n)',  fn: (n) => n * Math.log2(Math.max(2, n)) },
        Merge:           { label: 'O(n log n)',  fn: (n) => n * Math.log2(Math.max(2, n)) },
        Bitonic:         { label: 'O(n log² n)', fn: (n) => n * Math.pow(Math.log2(Math.max(2, n)), 2) },
        Radix:           { label: 'O(n · k)',    fn: (n) => n * 6 },
        Stalin:          { label: 'O(n)',        fn: (n) => n },
        Bogo:            { label: 'O((n+1)!)',   fn: (n) => n * n * n },
        AdvancedBogo:    { label: 'O(n · n!)',   fn: (n) => n * n * n }
    };
    
    function getSpec(algoName) {
        const clean = String(algoName || '').replace(/^l(?=[A-Z])/, '');
        return THEORETICAL_SPECS[clean] || {
            label: 'O(n log n)',
            fn: (n) => n * Math.log2(Math.max(2, n))
        };
    }
    
    function estimateEmpiricalExponent(points) {
        const valid = points.filter(p => p.n > 1 && p.y > 0);
        if (valid.length < 2) return null;
        
        let sumX = 0, sumY = 0, sumXY = 0, sumXX = 0;
        for (const p of valid) {
            const lx = Math.log(p.n);
            const ly = Math.log(p.y);
            sumX += lx;
            sumY += ly;
            sumXY += lx * ly;
            sumXX += lx * lx;
        }
        const m = valid.length;
        const denom = m * sumXX - sumX * sumX;
        if (Math.abs(denom) < 1e-9) return null;
        return (m * sumXY - sumX * sumY) / denom;
    }
    
    function populateAlgoSelect() {
        const recorded = Object.keys(window.sessionSolves || {});
        const current = window.chosenSort || window.currentSort;
        const allOptions = Array.from(new Set([...(current ? [current] : []), ...recorded]));
        
        if (allOptions.length === 0) {
            algoSelect.innerHTML = `<option value="Quick">Quick (Preview)</option>`;
            return;
        }
        
        algoSelect.innerHTML = allOptions
        .map(name => `<option value="${name}">${name}</option>`)
        .join('');
        
        if (current && allOptions.includes(current)) {
            algoSelect.value = current;
        }
    }
    
    function renderComplexityCanvas() {
        const dpr = window.devicePixelRatio || 1;
        const rect = canvas.getBoundingClientRect();
        const width = Math.max(320, Math.floor(rect.width || 800));
        const height = Math.max(240, Math.floor(rect.height || 340));
        
        canvas.width = width * dpr;
        canvas.height = height * dpr;
        ctx.setTransform(dpr, 0, 0, dpr, 0, 0);
        
        const theme = window.getThemeColors ? window.getThemeColors() : {
            bg: '#0F121A',
            surface: '#171B26',
            border: '#2E374D',
            text: '#e2e8f0',
            textMuted: '#94a3b8',
            accent: '#38bdf8'
        };
        
        const algo = algoSelect.value || 'Quick';
        const metric = metricSelect.value || 'total';
        const spec = getSpec(algo);
        const runs = (window.sessionSolves && window.sessionSolves[algo]) || [];
        
        const grouped = new Map();
        for (const r of runs) {
            const val = Number(r[metric] ?? 0);
            if (!grouped.has(r.bars)) grouped.set(r.bars, []);
            grouped.get(r.bars).push(val);
        }
        
        const points = Array.from(grouped.entries())
        .map(([n, vals]) => ({
            n: Number(n),
            y: vals.reduce((a, b) => a + b, 0) / vals.length,
            samples: vals.length
        }))
        .sort((a, b) => a.n - b.n);
        
        const maxMeasuredN = points.length ? Math.max(...points.map(p => p.n)) : 0;
        const maxN = Math.max(window.bars || 100, maxMeasuredN, 32);
        
        let scaleC = 1;
        if (points.length > 0) {
            const ratios = points
            .map(p => p.y / Math.max(1, spec.fn(p.n)))
            .filter(v => Number.isFinite(v) && v > 0);
            if (ratios.length > 0) {
                scaleC = ratios.reduce((a, b) => a + b, 0) / ratios.length;
            }
        }
        
        const maxTheoY = scaleC * spec.fn(maxN);
        const maxEmpY = points.length ? Math.max(...points.map(p => p.y)) : 0;
        const maxY = Math.max(10, maxTheoY, maxEmpY) * 1.15;
        
        ctx.fillStyle = theme.bg;
        ctx.fillRect(0, 0, width, height);
        
        const pad = { top: 38, right: 28, bottom: 44, left: 68 };
        const plotW = width - pad.left - pad.right;
        const plotH = height - pad.top - pad.bottom;
        
        const toX = (n) => pad.left + (n / maxN) * plotW;
        const toY = (y) => pad.top + plotH - (y / maxY) * plotH;
        
        ctx.font = "11px 'Cascadia Code', monospace";
        ctx.strokeStyle = theme.border;
        ctx.lineWidth = 1;
        
        const ySteps = 5;
        for (let i = 0; i <= ySteps; i++) {
            const ratio = i / ySteps;
            const yVal = Math.round(maxY * ratio);
            const py = pad.top + plotH - ratio * plotH;
            
            ctx.beginPath();
            ctx.moveTo(pad.left, py);
            ctx.lineTo(pad.left + plotW, py);
            ctx.stroke();
            
            ctx.fillStyle = theme.textMuted;
            ctx.textAlign = 'right';
            ctx.textBaseline = 'middle';
            ctx.fillText(yVal.toLocaleString(), pad.left - 8, py);
        }
        
        const xSteps = 5;
        for (let i = 0; i <= xSteps; i++) {
            const nVal = Math.round((maxN * i) / xSteps);
            const px = pad.left + (i / xSteps) * plotW;
            
            ctx.beginPath();
            ctx.moveTo(px, pad.top);
            ctx.lineTo(px, pad.top + plotH);
            ctx.stroke();
            
            ctx.fillStyle = theme.textMuted;
            ctx.textAlign = 'center';
            ctx.textBaseline = 'top';
            ctx.fillText(`${nVal}`, px, pad.top + plotH + 8);
        }
        
        ctx.fillStyle = theme.text;
        ctx.font = "bold 11px 'Cascadia Code', monospace";
        ctx.textAlign = 'center';
        ctx.fillText('Bar Count (n)', pad.left + plotW / 2, height - 14);
        
        ctx.save();
        ctx.translate(16, pad.top + plotH / 2);
        ctx.rotate(-Math.PI / 2);
        ctx.fillText(metric.toUpperCase(), 0, 0);
        ctx.restore();
        
        ctx.save();
        ctx.strokeStyle = '#c084fc';
        ctx.lineWidth = 2.2;
        ctx.setLineDash([6, 5]);
        ctx.beginPath();
        const samples = 80;
        for (let s = 0; s <= samples; s++) {
            const n = 1 + ((maxN - 1) * s) / samples;
            const y = scaleC * spec.fn(n);
            const px = toX(n);
            const py = toY(y);
            if (s === 0) ctx.moveTo(px, py);
            else ctx.lineTo(px, py);
        }
        ctx.stroke();
        ctx.restore();
        
        if (points.length > 0) {
            ctx.strokeStyle = '#4ade80';
            ctx.lineWidth = 2.5;
            ctx.beginPath();
            points.forEach((p, idx) => {
                const px = toX(p.n);
                const py = toY(p.y);
                if (idx === 0) ctx.moveTo(px, py);
                else ctx.lineTo(px, py);
            });
            ctx.stroke();
            
            points.forEach((p) => {
                const px = toX(p.n);
                const py = toY(p.y);
                ctx.beginPath();
                ctx.arc(px, py, 4.5, 0, Math.PI * 2);
                ctx.fillStyle = '#4ade80';
                ctx.fill();
                ctx.strokeStyle = theme.bg;
                ctx.lineWidth = 1.5;
                ctx.stroke();
            });
        } else {
            ctx.fillStyle = theme.textMuted;
            ctx.font = "12px 'Cascadia Code', monospace";
            ctx.textAlign = 'center';
            ctx.textBaseline = 'middle';
            ctx.fillText(
                `No recorded runs for "${algo}" yet — showing normalized ${spec.label} reference curve.`,
                pad.left + plotW / 2,
                pad.top + plotH / 2
            );
        }
        
        ctx.font = "bold 11px 'Cascadia Code', monospace";
        ctx.textAlign = 'left';
        ctx.textBaseline = 'middle';
        
        ctx.fillStyle = '#c084fc';
        ctx.fillRect(pad.left + 8, 14, 16, 3);
        ctx.fillText(`Theoretical ${spec.label} (c=${scaleC.toFixed(2)})`, pad.left + 30, 15);
        
        ctx.fillStyle = '#4ade80';
        ctx.fillRect(pad.left + 295, 14, 16, 3);
        ctx.fillText(`Measured (${runs.length} runs across ${points.length} sizes)`, pad.left + 317, 15);
        
        const k = estimateEmpiricalExponent(points);
        const empiricalFit = k !== null
        ? `Empirical Growth Fit: <strong style="color:#4ade80;">O(n^${k.toFixed(2)})</strong>`
        : `Empirical Growth Fit: <span style="color:#64748b;">Run at 2+ different bar counts to compute slope</span>`;
        summaryEl.innerHTML = `<span>Theoretical Class: <strong style="color:#c084fc;">${spec.label}</strong></span> <span>${empiricalFit}</span> <span>Distinct Sizes Tested: <strong style="color:#38bdf8;">${points.length}</strong></span>`;
    }
    openBtn.addEventListener('click', () => {
        populateAlgoSelect();
        modal.classList.remove('hidden');
        renderComplexityCanvas();
    });
    closeBtn.addEventListener('click', () => modal.classList.add('hidden'));
    modal.addEventListener('click', (e) => {
        if (e.target === modal) modal.classList.add('hidden');
    });
    algoSelect.addEventListener('change', renderComplexityCanvas);
    metricSelect.addEventListener('change', renderComplexityCanvas);
})();