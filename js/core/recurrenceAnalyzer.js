(function initRecurrenceAnalyzer() {
    const openBtn = document.getElementById('recurrenceBtn');
    const modal = document.getElementById('recurrenceModal');
    const closeBtn = document.getElementById('closeRecurrenceBtn');
    const algoSelect = document.getElementById('recAlgoSelect');
    const aInput = document.getElementById('recAInput');
    const bInput = document.getElementById('recBInput');
    const dInput = document.getElementById('recDInput');
    const solveBtn = document.getElementById('solveRecurrenceBtn');
    const cardsEl = document.getElementById('recurrenceCards');
    const canvas = document.getElementById('recurrenceCanvas');
    const noteEl = document.getElementById('recurrenceNote');
    
    if (
        !openBtn ||
        !modal ||
        !closeBtn ||
        !algoSelect ||
        !aInput ||
        !bInput ||
        !dInput ||
        !solveBtn ||
        !cardsEl ||
        !canvas ||
        !noteEl
    ) {
        return;
    }
    
    const ctx = canvas.getContext('2d');
    
    const PRESETS = {
        Merge: {
            label: 'Merge Sort',
            mode: 'master',
            a: 2,
            b: 2,
            d: 1,
            note: 'Splits into 2 equal halves and merges in linear Θ(n) time at every level.'
        },
        QuickBalanced: {
            label: 'Quick Sort (Balanced Partition)',
            mode: 'master',
            a: 2,
            b: 2,
            d: 1,
            note: 'Idealized 50/50 split model; real average-case partitioning averages over all pivot ranks.'
        },
        QuickAvg: {
            label: 'Quick Sort (True Average Case)',
            mode: 'custom',
            equation: 'T(n) = (2/n) Σ T(k) + Θ(n)',
            closedForm: 'Θ(n log n)',
            caseLabel: 'Expectation Recurrence',
            critExp: 1,
            workExp: 1,
            leafLabel: 'Linear Reference Θ(n)',
            workLabel: 'Partition Work Θ(n)',
            growthFn: (n) => n * Math.log2(Math.max(2, n)),
            leafFn: (n) => n,
            rootFn: (n) => n,
            note: 'Averages over all n equally likely pivot positions k = 0..n-1, solving to ~2n ln n = Θ(n log n).'
        },
        QuickWorst: {
            label: 'Quick Sort (Worst Case)',
            mode: 'linear',
            equation: 'T(n) = T(n - 1) + Θ(n)',
            closedForm: 'Θ(n²)',
            caseLabel: 'Linear Subtraction',
            critExp: 1,
            workExp: 1,
            leafLabel: 'Base Reference Θ(1)',
            workLabel: 'Step Work Θ(n)',
            growthFn: (n) => n * n,
            leafFn: (n) => 1,
            rootFn: (n) => n,
            note: 'Extreme pivot leaves partitions of size n - 1 and 0, summing n + (n - 1) + ... + 1 = Θ(n²).'
        },
        Bitonic: {
            label: 'Bitonic Sort',
            mode: 'custom',
            equation: 'T(n) = 2T(n/2) + Θ(n log n)',
            closedForm: 'Θ(n log² n)',
            caseLabel: 'Extended Case 2 (k = 1)',
            critExp: 1,
            workExp: 1,
            leafLabel: 'Leaf Reference Θ(n)',
            workLabel: 'Bitonic Merge Θ(n log n)',
            growthFn: (n) => n * Math.pow(Math.log2(Math.max(2, n)), 2),
            leafFn: (n) => n,
            rootFn: (n) => n * Math.log2(Math.max(2, n)),
            note: 'Builds two n/2 bitonic halves recursively and merges with an O(n log n) bitonic merge network.'
        },
        Heap: {
            label: 'Heap Sort',
            mode: 'custom',
            equation: 'Θ(n) + [T(n) = T(n - 1) + Θ(log n)]',
            closedForm: 'Θ(n log n)',
            caseLabel: 'Two-Phase Build + Extract',
            critExp: 0,
            workExp: 0,
            leafLabel: 'Construction Reference Θ(n)',
            workLabel: 'Per-Extract Sift Θ(log n)',
            growthFn: (n) => n * Math.log2(Math.max(2, n)),
            leafFn: (n) => n,
            rootFn: (n) => Math.log2(Math.max(2, n)),
            note: 'Phase 1 builds the max-heap in Θ(n); Phase 2 performs n - 1 extractions costing Θ(log n) each, giving Θ(n) + Θ(n log n) = Θ(n log n).'
        },
        Bubble: {
            label: 'Bubble / Selection / Insertion',
            mode: 'linear',
            equation: 'T(n) = T(n - 1) + Θ(n)',
            closedForm: 'Θ(n²)',
            caseLabel: 'Linear Subtraction',
            critExp: 1,
            workExp: 1,
            leafLabel: 'Base Reference Θ(1)',
            workLabel: 'Pass Work Θ(n)',
            growthFn: (n) => n * n,
            leafFn: (n) => 1,
            rootFn: (n) => n,
            note: 'Reduces the unsorted region by 1 element per outer pass with up to n inner operations.'
        },
        Custom: {
            label: 'Custom T(n) = aT(n/b) + Θ(n^d)',
            mode: 'master',
            a: 2,
            b: 2,
            d: 1,
            note: 'Adjust parameters a, b, and d above and click Solve Recurrence.'
        }
    };
    
    function formatExp(val) {
        return Number.isInteger(val) ? String(val) : val.toFixed(3);
    }
    
    function formatPowerTerm(exp) {
        if (Math.abs(exp) < 1e-6) return '1';
        if (Math.abs(exp - 1) < 1e-6) return 'n';
        return `n^${formatExp(exp)}`;
    }
    
    function parseValidParams() {
        const rawA = Number(aInput.value);
        const rawB = Number(bInput.value);
        const rawD = Number(dInput.value);
        
        if (!Number.isFinite(rawA) || !Number.isInteger(rawA) || rawA < 1 || rawA > 64) {
            throw new Error('Parameter "a" must be a positive integer between 1 and 64.');
        }
        if (!Number.isFinite(rawB) || rawB <= 1 || rawB > 64) {
            throw new Error('Parameter "b" must be a finite number greater than 1 (up to 64).');
        }
        if (!Number.isFinite(rawD) || rawD < 0 || rawD > 6) {
            throw new Error('Parameter "d" must be a non-negative number between 0 and 6.');
        }
        
        return { a: rawA, b: rawB, d: rawD };
    }
    
    function solveMasterTheorem(a, b, d) {
        const critExp = Math.log(a) / Math.log(b);
        const eps = 1e-5;
        const leafStr = formatPowerTerm(critExp);
        const rootStr = formatPowerTerm(d);
        
        if (critExp > d + eps) {
            return {
                equation: `T(n) = ${a}T(n/${b}) + Θ(${rootStr})`,
                closedForm: `Θ(${leafStr})`,
                caseLabel: 'Master Theorem Case 1 (Leaf-Heavy)',
                critExp,
                workExp: d,
                leafLabel: 'Leaf Reference n^(log_b a)',
                workLabel: 'Work Reference f(n)',
                growthFn: (n) => Math.pow(n, critExp),
                leafFn: (n) => Math.pow(n, critExp),
                rootFn: (n) => Math.pow(n, d),
                note: `Subproblem branching (n^log_${b}(${a}) = ${leafStr}) dominates root merge work (${rootStr}).`
            };
        }
        
        if (Math.abs(critExp - d) <= eps) {
            const closed = Math.abs(d) < eps ? 'Θ(log n)' : `Θ(${rootStr} log n)`;
            return {
                equation: `T(n) = ${a}T(n/${b}) + Θ(${rootStr})`,
                closedForm: closed,
                caseLabel: 'Master Theorem Case 2 (Balanced)',
                critExp,
                workExp: d,
                leafLabel: 'Leaf Reference n^(log_b a)',
                workLabel: 'Work Reference f(n)',
                growthFn: (n) => Math.pow(n, d) * Math.log2(Math.max(2, n)),
                leafFn: (n) => Math.pow(n, critExp),
                rootFn: (n) => Math.pow(n, d),
                note: `Work is balanced evenly across all log_${b}(n) recursion levels (${rootStr} per level).`
            };
        }
        
        const regRatio = a / Math.pow(b, d);
        if (!(regRatio < 1)) {
            throw new Error(`Regularity condition failed: a·f(n/b) / f(n) = ${regRatio.toFixed(4)} is not < 1.`);
        }
        
        return {
            equation: `T(n) = ${a}T(n/${b}) + Θ(${rootStr})`,
            closedForm: `Θ(${rootStr})`,
            caseLabel: `Master Theorem Case 3 (c = ${regRatio.toFixed(3)} < 1)`,
            critExp,
            workExp: d,
            leafLabel: 'Leaf Reference n^(log_b a)',
            workLabel: 'Work Reference f(n)',
            growthFn: (n) => Math.pow(n, d),
            leafFn: (n) => Math.pow(n, critExp),
            rootFn: (n) => Math.pow(n, d),
            note: `Root work (${rootStr}) dominates leaf branching (${leafStr}), and regularity holds with a·f(n/b) ≤ ${regRatio.toFixed(3)}·f(n).`
        };
    }
    
    function renderInvalidState(message) {
        cardsEl.replaceChildren();
        const box = document.createElement('div');
        box.style.cssText = 'background:#1E2433; border:1px solid #991b1b; border-radius:6px; padding:10px 12px;';
        
        const tEl = document.createElement('div');
        tEl.style.cssText = 'font-size:11px; color:#f87171;';
        tEl.textContent = 'INVALID RECURRENCE PARAMETERS';
        
        const vEl = document.createElement('div');
        vEl.style.cssText = 'font-size:14px; font-weight:bold; color:#f87171; margin-top:4px;';
        vEl.textContent = message;
        
        box.appendChild(tEl);
        box.appendChild(vEl);
        cardsEl.appendChild(box);
        
        noteEl.style.color = '#f87171';
        noteEl.textContent = `Validation error: ${message}`;
        
        const dpr = window.devicePixelRatio || 1;
        const rect = canvas.getBoundingClientRect();
        const width = Math.max(320, Math.floor(rect.width || 820));
        const height = Math.max(180, Math.floor(rect.height || 240));
        
        canvas.width = width * dpr;
        canvas.height = height * dpr;
        ctx.setTransform(dpr, 0, 0, dpr, 0, 0);
        
        const theme = window.getThemeColors ? window.getThemeColors() : { bg: '#0F121A' };
        ctx.fillStyle = theme.bg;
        ctx.fillRect(0, 0, width, height);
        
        ctx.fillStyle = '#f87171';
        ctx.font = "12px 'Cascadia Code', monospace";
        ctx.textAlign = 'center';
        ctx.textBaseline = 'middle';
        ctx.fillText('Fix invalid input parameters above to plot growth references.', width / 2, height / 2);
    }
    function populatePresets() {
        algoSelect.replaceChildren();
        Object.entries(PRESETS).forEach(([key, spec]) => {
            const opt = document.createElement('option');
            opt.value = key;
            opt.textContent = spec.label;
            algoSelect.appendChild(opt);
        });
        const current = window.chosenSort || window.currentSort || '';
        if (current.includes('Merge')) algoSelect.value = 'Merge';
        else if (current.includes('Quick') || current.includes('Intro')) algoSelect.value = 'QuickAvg';
        else if (current.includes('Bitonic')) algoSelect.value = 'Bitonic';
        else if (current.includes('Heap')) algoSelect.value = 'Heap';
        else if (current.includes('Bubble') || current.includes('Selection') || current.includes('Insertion')) {
            algoSelect.value = 'Bubble';
        } else {
            algoSelect.value = 'Merge';
        }
        syncInputsFromPreset();
    }
    function syncInputsFromPreset() {
        const preset = PRESETS[algoSelect.value] || PRESETS.Custom;
        const isMaster = preset.mode === 'master';
        aInput.disabled = !isMaster;
        bInput.disabled = !isMaster;
        dInput.disabled = !isMaster;
        if (preset.a !== undefined) aInput.value = preset.a;
        if (preset.b !== undefined) bInput.value = preset.b;
        if (preset.d !== undefined) dInput.value = preset.d;
    }
    function renderSolution() {
        const preset = PRESETS[algoSelect.value] || PRESETS.Custom;
        let result;
        try {
            if (preset.mode === 'master') {
                const { a, b, d } = parseValidParams();
                result = solveMasterTheorem(a, b, d);
                if (algoSelect.value !== 'Custom') {
                    result.note = `${preset.note} ${result.note}`;
                }
            } else {
                result = preset;
            }
        } catch (err) {
            renderInvalidState(err.message);
            return;
        }
        noteEl.style.color = '#94a3b8';
        cardsEl.replaceChildren();
        const cardSpecs = Array.of(
            { title: 'RECURRENCE RELATION', value: result.equation, sub: result.caseLabel, color: '#38bdf8' },
            { title: 'ASYMPTOTIC SOLUTION', value: result.closedForm, sub: 'Closed-form tight bound', color: '#4ade80' },
            { title: 'CRITICAL EXPONENT', value: `c_crit = ${formatExp(result.critExp)}`, sub: `vs. work exponent d = ${formatExp(result.workExp)}`, color: '#c084fc' }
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
        noteEl.textContent = result.note;
        const dpr = window.devicePixelRatio || 1;
        const rect = canvas.getBoundingClientRect();
        const width = Math.max(320, Math.floor(rect.width || 820));
        const height = Math.max(180, Math.floor(rect.height || 240));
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
        const maxN = Math.max(64, Math.min(512, window.bars || 128));
        const maxY = Math.max(10, result.growthFn(maxN), result.leafFn(maxN), result.rootFn(maxN)) * 1.12;
        const pad = { top: 32, right: 24, bottom: 36, left: 68 };
        const plotW = width - pad.left - pad.right;
        const plotH = height - pad.top - pad.bottom;
        const toX = (n) => pad.left + (n / maxN) * plotW;
        const toY = (y) => pad.top + plotH - (y / maxY) * plotH;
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
        const drawCurve = (fn, color, dash = Array.of()) => {
            ctx.save();
            ctx.strokeStyle = color;
            ctx.lineWidth = 2;
            ctx.setLineDash(dash);
            ctx.beginPath();
            for (let s = 0; s <= 70; s++) {
                const n = 1 + ((maxN - 1) * s) / 70;
                const px = toX(n);
                const py = toY(fn(n));
                if (s === 0) ctx.moveTo(px, py);
                else ctx.lineTo(px, py);
            }
            ctx.stroke();
            ctx.restore();
        };
        drawCurve(result.growthFn, '#4ade80');
        drawCurve(result.leafFn, '#c084fc', Array.of(5, 4));
        drawCurve(result.rootFn, '#38bdf8', Array.of(3, 3));
        const legend = Array.of(
            { label: `Total Bound ${result.closedForm}`, color: '#4ade80', x: pad.left + 8 },
            { label: result.leafLabel || 'Leaf Reference n^(log_b a)', color: '#c084fc', x: pad.left + 210 },
            { label: result.workLabel || 'Work Reference f(n)', color: '#38bdf8', x: pad.left + 445 }
        );
        ctx.font = "bold 11px 'Cascadia Code', monospace";
        ctx.textAlign = 'left';
        ctx.textBaseline = 'middle';
        legend.forEach((item) => {
            ctx.fillStyle = item.color;
            ctx.fillRect(item.x, 14, 14, 3);
            ctx.fillText(item.label, item.x + 20, 15);
        });
    }
    openBtn.addEventListener('click', () => {
        populatePresets();
        modal.classList.remove('hidden');
        renderSolution();
    });
    closeBtn.addEventListener('click', () => modal.classList.add('hidden'));
    modal.addEventListener('click', (e) => {
        if (e.target === modal) modal.classList.add('hidden');
    });
    algoSelect.addEventListener('change', () => {
        syncInputsFromPreset();
        renderSolution();
    });
    solveBtn.addEventListener('click', renderSolution);
})();