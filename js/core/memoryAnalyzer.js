(function initMemoryAnalyzer() {
    const openBtn = document.getElementById('memoryBtn');
    const modal = document.getElementById('memoryModal');
    const closeBtn = document.getElementById('closeMemoryBtn');
    const algoSelect = document.getElementById('memoryAlgoSelect');
    const cardsEl = document.getElementById('memoryCards');
    const canvas = document.getElementById('memoryCanvas');
    const footerEl = document.getElementById('memoryFooter');
    if (!openBtn || !modal || !canvas) return;
    
    const ctx = canvas.getContext('2d');
    
    const SPACE_SPECS = {
        Bubble:          { class: 'O(1)',       type: 'In-Place',     desc: 'Swaps adjacent bars directly with zero auxiliary buffers.' },
        Cocktail:        { class: 'O(1)',       type: 'In-Place',     desc: 'Bidirectional sweeps using fixed index bounds.' },
        Selection:       { class: 'O(1)',       type: 'In-Place',     desc: 'Tracks min/max index in scalar variables.' },
        DoubleSelection: { class: 'O(1)',       type: 'In-Place',     desc: 'Tracks dual endpoints in fixed registers.' },
        Insertion:       { class: 'O(1)',       type: 'In-Place',     desc: 'Holds a single temporary bar reference while shifting.' },
        Gnome:           { class: 'O(1)',       type: 'In-Place',     desc: 'Single index pointer walking back and forth.' },
        Shell:           { class: 'O(1)',       type: 'In-Place',     desc: 'Gapped insertion passes using constant local state.' },
        Heap:            { class: 'O(1)',       type: 'In-Place',     desc: 'Iterative sift-down heapification without recursion.' },
        Stalin:          { class: 'O(1)',       type: 'In-Place',     desc: 'Single pass elimination with constant state.' },
        SolarBitflip:    { class: 'O(1)',       type: 'In-Place',     desc: 'Mutates bar heights in place via XOR bitflips.' },
        Bogo:            { class: 'O(1)',       type: 'In-Place',     desc: 'Fisher-Yates in-place shuffles.' },
        AdvancedBogo:    { class: 'O(1)',       type: 'In-Place',     desc: 'Locked-prefix Fisher-Yates in-place shuffles.' },
        Quick:           { class: 'O(log n)',   type: 'Recursive',    desc: 'In-place partitioning; uses O(log n) avg / O(n) worst call stack.' },
        Intro:           { class: 'O(log n)',   type: 'Hybrid Stack', desc: 'Caps recursion depth at 2⌊log₂ n⌋ before falling back to HeapSort.' },
        Bitonic:         { class: 'O(log² n)',  type: 'Network',      desc: 'Compare-exchange wire stages with O(log² n) recursion depth.' },
        Merge:           { class: 'O(n)',       type: 'Out-of-Place', desc: 'Allocates temporary merge buffers proportional to partition size.' },
        Radix:           { class: 'O(n + k)',   type: 'Out-of-Place', desc: 'Allocates 10 digit buckets holding all n bar references per pass.' }
    };
    
    function getSpaceSpec(algoName) {
        const clean = String(algoName || '').replace(/^l(?=[A-Z])/, '');
        return SPACE_SPECS[clean] || {
            class: 'O(1)',
            type: 'In-Place',
            desc: 'Operates directly on the primary bar array.'
        };
    }
    
    function formatBytes(bytes) {
        if (bytes < 1024) return `${Math.round(bytes)} B`;
        if (bytes < 1024 * 1024) return `${(bytes / 1024).toFixed(2)} KB`;
        return `${(bytes / (1024 * 1024)).toFixed(2)} MB`;
    }
    
    function populateAlgoSelect() {
        const mainSelect = document.getElementById('sortSelect');
        const dropdownAlgos = mainSelect
        ? Array.from(mainSelect.options).map(o => o.value).filter(Boolean)
        : [];
        const recorded = Object.keys(window.sessionSolves || {});
        const allOptions = Array.from(new Set([...dropdownAlgos, ...recorded]));
        
        if (allOptions.length === 0) {
            algoSelect.innerHTML = `<option value="Bubble">Bubble</option>`;
            return;
        }
        
        const prevSelected = algoSelect.value;
        algoSelect.innerHTML = allOptions
        .map(name => {
            const count = window.sessionSolves?.[name]?.length || 0;
            return `<option value="${name}">${name}${count > 0 ? ` (${count})` : ''}</option>`;
        })
        .join('');
        
        const preferred = window.chosenSort || window.currentSort || prevSelected;
        if (preferred && allOptions.includes(preferred)) {
            algoSelect.value = preferred;
        }
    }
    
    function renderMemoryAnalyzer() {
        const algo = algoSelect.value || 'Bubble';
        const spec = getSpaceSpec(algo);
        const runs = (window.sessionSolves && window.sessionSolves[algo]) || [];
        const latest = runs.length > 0 ? runs[runs.length - 1] : null;
        
        const n = latest ? latest.bars : (window.bars || 65);
        const baseArrayBytes = n * 8;
        const measuredPeakBytes = latest ? (latest.peakMemory || 0) : 0;
        const measuredDepth = latest ? (latest.maxDepth || 0) : 0;
        const overheadPct = baseArrayBytes > 0
        ? ((measuredPeakBytes / baseArrayBytes) * 100).toFixed(1)
        : '0.0';
        
        cardsEl.innerHTML = `
            <div style="background:#1E2433; border:1px solid #2E374D; border-radius:6px; padding:10px 12px;">
                <div style="font-size:11px; color:#94a3b8;">THEORETICAL SPACE</div>
                <div style="font-size:18px; font-weight:bold; color:#c084fc; margin-top:4px;">${spec.class}</div>
                <div style="font-size:11px; color:#64748b; margin-top:2px;">${spec.type}</div>
            </div>
            <div style="background:#1E2433; border:1px solid #2E374D; border-radius:6px; padding:10px 12px;">
                <div style="font-size:11px; color:#94a3b8;">MEASURED PEAK AUX</div>
                <div style="font-size:18px; font-weight:bold; color:#4ade80; margin-top:4px;">${latest ? formatBytes(measuredPeakBytes) : '—'}</div>
                <div style="font-size:11px; color:#64748b; margin-top:2px;">${latest ? `${overheadPct}% of input array` : 'No run recorded yet'}</div>
            </div>
            <div style="background:#1E2433; border:1px solid #2E374D; border-radius:6px; padding:10px 12px;">
                <div style="font-size:11px; color:#94a3b8;">MAX CALL STACK</div>
                <div style="font-size:18px; font-weight:bold; color:#38bdf8; margin-top:4px;">${latest ? `${measuredDepth} frames` : '—'}</div>
                <div style="font-size:11px; color:#64748b; margin-top:2px;">${latest ? `~${formatBytes(measuredDepth * 48)} stack` : 'Iterative / unmeasured'}</div>
            </div>
            <div style="background:#1E2433; border:1px solid #2E374D; border-radius:6px; padding:10px 12px;">
                <div style="font-size:11px; color:#94a3b8;">PRIMARY ARRAY (n=${n})</div>
                <div style="font-size:18px; font-weight:bold; color:#facc15; margin-top:4px;">${formatBytes(baseArrayBytes)}</div>
                <div style="font-size:11px; color:#64748b; margin-top:2px;">${n} pointer slots × 8 B</div>
            </div>
        `;
        
        const dpr = window.devicePixelRatio || 1;
        const rect = canvas.getBoundingClientRect();
        const width = Math.max(320, Math.floor(rect.width || 760));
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
        
        const pad = { top: 28, right: 24, bottom: 38, left: 68 };
        const plotW = width - pad.left - pad.right;
        const plotH = height - pad.top - pad.bottom;
        
        if (runs.length === 0) {
            ctx.fillStyle = theme.textMuted;
            ctx.font = "12px 'Cascadia Code', monospace";
            ctx.textAlign = 'center';
            ctx.textBaseline = 'middle';
            ctx.fillText(
                `Complete a run with "${algo}" to plot measured peak auxiliary memory across runs.`,
                width / 2,
                height / 2
            );
            footerEl.innerHTML = `<span>${spec.desc}</span>`;
            return;
        }
        
        const recentRuns = runs.slice(-12);
        const maxBytes = Math.max(64, ...recentRuns.map(r => Math.max(r.peakMemory || 0, r.bars * 8))) * 1.15;
        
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
            ctx.fillText(formatBytes(maxBytes * ratio), pad.left - 8, py);
        }
        
        const slotW = plotW / recentRuns.length;
        const barW = Math.min(36, slotW * 0.34);
        
        recentRuns.forEach((r, idx) => {
            const cx = pad.left + slotW * idx + slotW / 2;
            const inputH = ((r.bars * 8) / maxBytes) * plotH;
            const auxH = ((r.peakMemory || 0) / maxBytes) * plotH;
            
            ctx.fillStyle = 'rgba(250, 204, 21, 0.35)';
            ctx.fillRect(cx - barW - 2, pad.top + plotH - inputH, barW, inputH);
            
            ctx.fillStyle = '#4ade80';
            ctx.fillRect(cx + 2, pad.top + plotH - Math.max(2, auxH), barW, Math.max(2, auxH));
            
            ctx.fillStyle = theme.textMuted;
            ctx.textAlign = 'center';
            ctx.textBaseline = 'top';
            ctx.fillText(`n=${r.bars}`, cx, pad.top + plotH + 8);
        });
        
        ctx.font = "bold 11px 'Cascadia Code', monospace";
        ctx.textAlign = 'left';
        ctx.textBaseline = 'middle';
        ctx.fillStyle = 'rgba(250, 204, 21, 0.7)';
        ctx.fillRect(pad.left + 6, 12, 12, 10);
        ctx.fillText('Input Array (n × 8B)', pad.left + 24, 17);
        ctx.fillStyle = '#4ade80';
        ctx.fillRect(pad.left + 195, 12, 12, 10);
        ctx.fillText('Peak Auxiliary Memory', pad.left + 213, 17);
        footerEl.innerHTML = `<span>${spec.desc}</span><span>Showing last ${recentRuns.length} run(s)</span>`;
    }
    openBtn.addEventListener('click', () => {
        populateAlgoSelect();
        modal.classList.remove('hidden');
        renderMemoryAnalyzer();
    });
    closeBtn.addEventListener('click', () => modal.classList.add('hidden'));
    modal.addEventListener('click', (e) => {
        if (e.target === modal) modal.classList.add('hidden');
    });
    algoSelect.addEventListener('change', renderMemoryAnalyzer);
})();