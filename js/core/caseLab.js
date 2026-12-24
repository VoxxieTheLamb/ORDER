function verifySorted(array, expectedLength = array.length) {
    if (!Array.isArray(array) || array.length !== expectedLength) {
        throw new Error(`Array length changed (${array ? array.length : 0} vs ${expectedLength}).`);
    }
    for (let i = 0; i < array.length - 1; i++) {
        if (!array[i] || !array[i + 1] || array[i].height > array[i + 1].height) {
            throw new Error(`Array failed verification at index ${i} (${array[i]?.height} > ${array[i + 1]?.height}).`);
        }
    }
    return true;
}

(function initStandaloneCaseLab() {
    const openBtn = document.getElementById('caseLabBtn');
    const modal = document.getElementById('caseLabModal');
    const closeBtn = document.getElementById('closeCaseLabBtn');
    const algoSelect = document.getElementById('caseAlgoSelect');
    const datasetSelect = document.getElementById('caseDatasetSelect');
    const barInput = document.getElementById('caseBarInput');
    const runBtn = document.getElementById('runCaseLabBtn');
    const canvas = document.getElementById('caseLabCanvas');
    const resultsWrap = document.getElementById('caseResultsWrap');
    
    if (
        !openBtn ||
        !modal ||
        !closeBtn ||
        !algoSelect ||
        !datasetSelect ||
        !barInput ||
        !runBtn ||
        !canvas ||
        !resultsWrap
    ) {
        return;
    }
    
    const ctx = canvas.getContext('2d');
    let lastResults = Array.of();
    let isBenchmarking = false;
    
    const DATASET_META = {
        sorted:       { label: 'Sorted',     color: '#4ade80' },
        random:       { label: 'Random',     color: '#38bdf8' },
        reversed:     { label: 'Reversed',   color: '#f87171' },
        'few-unique': { label: 'Few Unique', color: '#facc15' }
    };
    
    function populateAlgos() {
        const mainSelect = document.getElementById('sortSelect');
        const excluded = new Set(Array.of('Bogo', 'AdvancedBogo', 'SolarBitflip', 'Stalin'));
        const options = mainSelect
        ? Array.from(mainSelect.options)
        .map((o) => o.value)
        .filter((v) => v && !excluded.has(v))
        : Array.of('Quick', 'Bubble', 'Insertion', 'Heap');
        
        const prev = algoSelect.value;
        algoSelect.innerHTML = options
        .map((name) => `<option value="${name}">${name}</option>`)
        .join('');
        
        const preferred = window.chosenSort || prev;
        if (preferred && options.includes(preferred)) {
            algoSelect.value = preferred;
        }
    }
    
    function buildDataset(profile, n) {
        const arr = Array.of();
        if (profile === 'sorted') {
            for (let i = 0; i < n; i++) {
                arr.push({ height: ((i + 1) / n) * 100, pos: i });
            }
            return arr;
        }
        if (profile === 'reversed') {
            for (let i = 0; i < n; i++) {
                arr.push({ height: 100 - ((100 * i) / n), pos: i });
            }
            return arr;
        }
        if (profile === 'few-unique') {
            const groups = Math.max(2, Math.min(5, Math.floor(n / 4) || 2));
            for (let i = 0; i < n; i++) {
                const step = i % groups;
                arr.push({ height: 100 - ((100 * step) / groups), pos: i });
            }
            for (let i = n - 1; i > 0; i--) {
                const j = Math.floor(Math.random() * (i + 1));
                const tmp = arr[i];
                arr[i] = arr[j];
                arr[j] = tmp;
            }
            for (let i = 0; i < n; i++) arr[i].pos = i;
            return arr;
        }
        for (let i = 0; i < n; i++) {
            arr.push({ height: ((i + 1) / n) * 100, pos: i });
        }
        for (let i = n - 1; i > 0; i--) {
            const j = Math.floor(Math.random() * (i + 1));
            const tmp = arr[i];
            arr[i] = arr[j];
            arr[j] = tmp;
        }
        for (let i = 0; i < n; i++) arr[i].pos = i;
        return arr;
    }
    
    function resolveSortFunction(algoKey) {
        const camel = algoKey ? algoKey[0].toLowerCase() + algoKey.slice(1) : '';
        const fnName = (typeof sortAlgorithms !== 'undefined' && sortAlgorithms[camel])
        ? sortAlgorithms[camel]
        : camel + 'Sort';
        return window[fnName];
    }
    
    async function measureSingleCase(algoKey, profile, n) {
        const sortFn = resolveSortFunction(algoKey);
        if (typeof sortFn !== 'function') {
            throw new Error(`Function for "${algoKey}" is not loaded.`);
        }
        
        const testArray = buildDataset(profile, n);
        
        const savedState = {
            isSorting: window.isSorting,
            delay: window.delay,
            reads: window.readCount,
            writes: window.writeCount,
            swaps: window.swapCount,
            comparisons: window.comparisonCount,
            loops: window.loopCount,
            drawBars: window.drawBars,
            endSort: window.endSort,
            sendSwap: window.sendSwap,
            sendClick: window.sendClick
        };
        
        window.readCount = 0;
        window.writeCount = 0;
        window.swapCount = 0;
        window.comparisonCount = 0;
        window.loopCount = 0;
        window.delay = 0;
        window.isSorting = true;
        
        window.drawBars = async () => {};
        window.endSort = async () => {};
        window.sendSwap = () => {};
        window.sendClick = () => {};
        
        const t0 = performance.now();
        try {
            await sortFn(testArray);
            const elapsedMs = performance.now() - t0;
            
            verifySorted(testArray, n);
            
            return {
                profile,
                label: DATASET_META[profile].label,
                color: DATASET_META[profile].color,
                bars: n,
                reads: window.readCount,
                writes: window.writeCount,
                comparisons: window.comparisonCount,
                totalOps: window.readCount + window.writeCount,
                elapsedMs
            };
        } finally {
            window.isSorting = savedState.isSorting;
            window.delay = savedState.delay;
            window.readCount = savedState.reads;
            window.writeCount = savedState.writes;
            window.swapCount = savedState.swaps;
            window.comparisonCount = savedState.comparisons;
            window.loopCount = savedState.loops;
            window.drawBars = savedState.drawBars;
            window.endSort = savedState.endSort;
            window.sendSwap = savedState.sendSwap;
            window.sendClick = savedState.sendClick;
        }
    }
    
    function renderChart(results) {
        const dpr = window.devicePixelRatio || 1;
        const rect = canvas.getBoundingClientRect();
        const width = Math.max(320, Math.floor(rect.width || 840));
        const height = Math.max(200, Math.floor(rect.height || 260));
        
        canvas.width = width * dpr;
        canvas.height = height * dpr;
        ctx.setTransform(dpr, 0, 0, dpr, 0, 0);
        
        const theme = window.getThemeColors ? window.getThemeColors() : {
            bg: '#0F121A',
            border: '#2E374D',
            text: '#e2e8f0',
            textMuted: '#94a3b8'
        };
        
        ctx.fillStyle = theme.bg;
        ctx.fillRect(0, 0, width, height);
        
        if (!results || results.length === 0) {
            ctx.fillStyle = theme.textMuted;
            ctx.font = "12px 'Cascadia Code', monospace";
            ctx.textAlign = 'center';
            ctx.textBaseline = 'middle';
            ctx.fillText('Select an algorithm, input profile, and bar count above, then click Run Benchmark.', width / 2, height / 2);
            return;
        }
        
        const pad = { top: 34, right: 24, bottom: 42, left: 68 };
        const plotW = width - pad.left - pad.right;
        const plotH = height - pad.top - pad.bottom;
        
        const maxVal = Math.max(
            10,
            ...results.map((r) => Math.max(r.reads, r.writes, r.comparisons))
        ) * 1.15;
        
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
            ctx.fillText(Math.round(maxVal * ratio).toLocaleString(), pad.left - 8, py);
        }
        
        const groupW = plotW / results.length;
        const barW = Math.min(28, (groupW * 0.68) / 3);
        
        results.forEach((r, idx) => {
            const cx = pad.left + groupW * idx + groupW / 2;
            const series = Array.of(
                { val: r.reads, color: '#facc15' },
                { val: r.writes, color: '#f87171' },
                { val: r.comparisons, color: '#38bdf8' }
            );
            
            series.forEach((s, sIdx) => {
                const h = (s.val / maxVal) * plotH;
                const x = cx - (barW * 1.5) + sIdx * (barW + 2);
                const y = pad.top + plotH - Math.max(2, h);
                ctx.fillStyle = s.color;
                ctx.fillRect(x, y, barW, Math.max(2, h));
            });
            
            ctx.fillStyle = r.color;
            ctx.font = "bold 11px 'Cascadia Code', monospace";
            ctx.textAlign = 'center';
            ctx.textBaseline = 'top';
            ctx.fillText(r.label, cx, pad.top + plotH + 8);
        });
        
        const legend = Array.of(
            { label: 'Reads', color: '#facc15', x: pad.left + 8 },
            { label: 'Writes', color: '#f87171', x: pad.left + 95 },
            { label: 'Comparisons', color: '#38bdf8', x: pad.left + 190 }
        );
        
        ctx.font = "bold 11px 'Cascadia Code', monospace";
        ctx.textAlign = 'left';
        ctx.textBaseline = 'middle';
        legend.forEach((item) => {
            ctx.fillStyle = item.color;
            ctx.fillRect(item.x, 14, 12, 10);
            ctx.fillText(item.label, item.x + 18, 19);
        });
    }
    function renderTable(results) {
        resultsWrap.replaceChildren();
        if (!results || results.length === 0) return;
        
        const minOps = Math.min(...results.map((r) => r.totalOps));
        const maxOps = Math.max(...results.map((r) => r.totalOps));
        const showTags = results.length > 1 && minOps !== maxOps;
        
        const table = document.createElement('table');
        table.style.cssText = 'width:100%; border-collapse:collapse; font-size:13px; text-align:left;';
        
        const thead = document.createElement('thead');
        const headRow = document.createElement('tr');
        headRow.style.cssText = 'color:#94a3b8; border-bottom:1px solid #334155; background:#1E2433;';
        
        const headers = Array.of(
            `Input Profile (n=${results[0].bars})`,
            'Reads',
            'Writes',
            'Comparisons',
            'Elapsed Time'
        );
        
        headers.forEach((text) => {
            const th = document.createElement('th');
            th.style.padding = '8px';
            th.textContent = text;
            headRow.appendChild(th);
        });
        
        thead.appendChild(headRow);
        table.appendChild(thead);
        
        const tbody = document.createElement('tbody');
        
        results.forEach((r) => {
            const tr = document.createElement('tr');
            tr.style.borderBottom = '1px solid #2E374D';
            
            let tag = '';
            if (showTags && r.totalOps === minOps) {
                tag = ' [Observed Best]';
            } else if (showTags && r.totalOps === maxOps) {
                tag = ' [Observed Worst]';
            }
            
            const cells = Array.of(
                { text: `${r.label}${tag}`, color: r.color, bold: true },
                { text: r.reads.toLocaleString(), color: '#facc15', bold: false },
                { text: r.writes.toLocaleString(), color: '#f87171', bold: false },
                { text: r.comparisons.toLocaleString(), color: '#38bdf8', bold: false },
                { text: `${r.elapsedMs.toFixed(2)} ms`, color: '#4ade80', bold: false }
            );
            
            cells.forEach((cell) => {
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
        resultsWrap.appendChild(table);
    }
    async function runBenchmark() {
        if (isBenchmarking) return;
        if (window.isSorting) {
            consoles.warn('Stop the main visualizer sort before running Case Lab.');
            return;
        }
        const algo = algoSelect.value;
        const mode = datasetSelect.value;
        let n = parseInt(barInput.value, 10);
        if (isNaN(n)) n = 64;
        n = Math.max(4, Math.min(512, n));
        barInput.value = n;
        const profiles = mode === 'all'
        ? Array.of('sorted', 'random', 'reversed', 'few-unique')
        : Array.of(mode);
        isBenchmarking = true;
        runBtn.disabled = true;
        runBtn.textContent = 'Running...';
        try {
            const results = Array.of();
            for (const profile of profiles) {
                const metrics = await measureSingleCase(algo, profile, n);
                results.push(metrics);
            }
            lastResults = results;
            renderChart(lastResults);
            renderTable(lastResults);
        } catch (err) {
            consoles.error(`Case Lab error: ${err.message}`);
        } finally {
            isBenchmarking = false;
            runBtn.disabled = false;
            runBtn.textContent = 'Run Benchmark';
        }
    }
    openBtn.addEventListener('click', () => {
        populateAlgos();
        barInput.value = Math.max(4, Math.min(512, window.bars || 64));
        modal.classList.remove('hidden');
        renderChart(lastResults);
        renderTable(lastResults);
    });
    closeBtn.addEventListener('click', () => modal.classList.add('hidden'));
    modal.addEventListener('click', (e) => {
        if (e.target === modal) modal.classList.add('hidden');
    });
    runBtn.addEventListener('click', runBenchmark);
})();