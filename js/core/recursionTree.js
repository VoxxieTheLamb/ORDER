(function initRecursionTreeViewer() {
    const openBtn = document.getElementById('recursionTreeBtn');
    const modal = document.getElementById('recursionTreeModal');
    const closeBtn = document.getElementById('closeTreeBtn');
    const dockBtn = document.getElementById('toggleTreeDockBtn');
    const fitBtn = document.getElementById('toggleTreeFitBtn');
    const leavesBtn = document.getElementById('toggleTreeLeavesBtn');
    const canvas = document.getElementById('recursionTreeCanvas');
    const metaBadge = document.getElementById('treeMetaBadge');
    const footerEl = document.getElementById('recursionTreeFooter');
    
    if (
        !openBtn ||
        !modal ||
        !closeBtn ||
        !dockBtn ||
        !fitBtn ||
        !leavesBtn ||
        !canvas ||
        !metaBadge ||
        !footerEl
    ) {
        return;
    }
    
    const ctx = canvas.getContext('2d');
    const modalCard = modal.querySelector('.modal-content');
    let fitToModal = true;
    let showBaseLeaves = false;
    let isDocked = false;
    let liveRafId = null;
    let lastRenderedCount = -1;
    let lastActiveSignature = '';
    
    const TAG_COLORS = {
        split:     '#38bdf8',
        partition: '#c084fc',
        quick:     '#c084fc',
        network:   '#2dd4bf',
        insertion: '#facc15',
        heap:      '#f87171',
        base:      '#4ade80',
        call:      '#94a3b8'
    };
    
    function getVisibleNodes() {
        const raw = Array.isArray(window.recursionTreeNodes) ? window.recursionTreeNodes : Array.of();
        if (showBaseLeaves) return raw;
        return raw.filter((n) => n.tag !== 'base');
    }
    
    function layoutTree(nodes) {
        const childrenMap = new Map();
        nodes.forEach((n) => childrenMap.set(n.id, Array.of()));
        
        const roots = Array.of();
        nodes.forEach((n) => {
            if (n.parentId !== null && childrenMap.has(n.parentId)) {
                childrenMap.get(n.parentId).push(n);
            } else {
                roots.push(n);
            }
        });
        
        let leafCursor = 0;
        const coords = new Map();
        let maxDepth = 0;
        
        function assignX(node) {
            if (node.depth > maxDepth) maxDepth = node.depth;
            const kids = childrenMap.get(node.id) || Array.of();
            if (kids.length === 0) {
                const x = leafCursor;
                leafCursor += 1;
                coords.set(node.id, { xUnits: x, depth: node.depth });
                return x;
            }
            const childXs = kids.map(assignX);
            const midX = (childXs[0] + childXs[childXs.length - 1]) / 2;
            coords.set(node.id, { xUnits: midX, depth: node.depth });
            return midX;
        }
        
        roots.forEach(assignX);
        return { coords, leafCount: Math.max(1, leafCursor), maxDepth };
    }
    
    function renderRecursionTree() {
        const allNodes = Array.isArray(window.recursionTreeNodes) ? window.recursionTreeNodes : Array.of();
        const activeStack = Array.isArray(window.recursionActiveStack) ? window.recursionActiveStack : Array.of();
        const activeSet = new Set(activeStack);
        const nodes = getVisibleNodes();
        
        const theme = window.getThemeColors ? window.getThemeColors() : {
            bg: '#0F121A',
            surface: '#1E2433',
            border: '#2E374D',
            text: '#e2e8f0',
            textMuted: '#94a3b8'
        };
        
        const dpr = window.devicePixelRatio || 1;
        const containerW = Math.max(360, (canvas.parentElement?.clientWidth || 860) - 4);
        
        if (nodes.length === 0) {
            const h = isDocked ? 210 : 300;
            canvas.style.width = `${containerW}px`;
            canvas.style.height = `${h}px`;
            canvas.width = containerW * dpr;
            canvas.height = h * dpr;
            ctx.setTransform(dpr, 0, 0, dpr, 0, 0);
            
            ctx.fillStyle = theme.bg;
            ctx.fillRect(0, 0, containerW, h);
            ctx.strokeStyle = theme.border;
            ctx.lineWidth = 1.5;
            ctx.strokeRect(0.75, 0.75, containerW - 1.5, h - 1.5);
            
            ctx.fillStyle = theme.textMuted;
            ctx.font = "12px 'Cascadia Code', monospace";
            ctx.textAlign = 'center';
            ctx.textBaseline = 'middle';
            ctx.fillText(
                'Waiting for recursive calls... Start Merge, Quick, Intro, or Bitonic Sort.',
                containerW / 2,
                h / 2
            );
            metaBadge.textContent = window.isSorting ? 'LIVE | 0 calls' : '0 calls';
            footerEl.textContent = 'Iterative sorts (Bubble, Insertion, Heap, Radix) execute without recursion.';
            return;
        }
        
        const { coords, leafCount, maxDepth } = layoutTree(nodes);
        const baseNodeW = 82;
        const baseNodeH = 22;
        const baseColGap = 88;
        const rowGap = isDocked ? 36 : 48;
        const padX = 24;
        const padY = 20;
        
        const naturalW = padX * 2 + leafCount * baseColGap;
        const naturalH = Math.max(isDocked ? 210 : 280, padY * 2 + (maxDepth + 1) * rowGap);
        
        const scaleX = fitToModal ? Math.min(1, containerW / naturalW) : 1;
        const width = fitToModal ? containerW : Math.max(containerW, naturalW);
        const height = naturalH;
        
        canvas.style.width = `${width}px`;
        canvas.style.height = `${height}px`;
        canvas.width = width * dpr;
        canvas.height = height * dpr;
        ctx.setTransform(dpr, 0, 0, dpr, 0, 0);
        
        ctx.fillStyle = theme.bg;
        ctx.fillRect(0, 0, width, height);
        ctx.strokeStyle = theme.border;
        ctx.lineWidth = 1.5;
        ctx.strokeRect(0.75, 0.75, width - 1.5, height - 1.5);
        
        const nodeW = Math.max(8, baseNodeW * scaleX);
        const nodeH = baseNodeH;
        const colGap = baseColGap * scaleX;
        const scaledPadX = padX * scaleX;
        
        const getCenter = (nodeId) => {
            const pos = coords.get(nodeId) || { xUnits: 0, depth: 0 };
            return {
                x: scaledPadX + pos.xUnits * colGap + nodeW / 2,
                y: padY + pos.depth * rowGap + nodeH / 2
            };
        };
        
        nodes.forEach((node) => {
            if (node.parentId === null || !coords.has(node.parentId)) return;
            const p = getCenter(node.parentId);
            const c = getCenter(node.id);
            const midY = (p.y + c.y) / 2;
            const isEdgeActive = activeSet.has(node.id) && activeSet.has(node.parentId);
            
            ctx.strokeStyle = isEdgeActive ? '#ffffff' : theme.border;
            ctx.lineWidth = isEdgeActive ? 2.2 : (scaleX < 0.5 ? 1 : 1.4);
            ctx.beginPath();
            ctx.moveTo(p.x, p.y + nodeH / 2);
            ctx.bezierCurveTo(p.x, midY, c.x, midY, c.x, c.y - nodeH / 2);
            ctx.stroke();
        });
        
        const showLabels = nodeW >= 54;
        ctx.font = "bold 10px 'Cascadia Code', monospace";
        ctx.textAlign = 'center';
        ctx.textBaseline = 'middle';
        
        nodes.forEach((node) => {
            const c = getCenter(node.id);
            const x = c.x - nodeW / 2;
            const y = c.y - nodeH / 2;
            const accent = TAG_COLORS[node.tag] || '#38bdf8';
            const isActive = activeSet.has(node.id);
            
            ctx.fillStyle = isActive ? accent : (showLabels ? theme.surface : accent);
            ctx.beginPath();
            ctx.roundRect(x, y, nodeW, nodeH, Math.min(4, nodeW / 3));
            ctx.fill();
            
            ctx.strokeStyle = isActive ? '#ffffff' : (showLabels ? accent : theme.bg);
            ctx.lineWidth = isActive ? 2 : 1.5;
            ctx.stroke();
            
            if (showLabels) {
                ctx.fillStyle = isActive ? '#090a0f' : accent;
                const compactLabel = node.label.replace(/^[a-z]+\s+/i, '');
                ctx.fillText(compactLabel, c.x, c.y);
            }
        });
        
        const livePrefix = window.isSorting ? 'LIVE | ' : '';
        metaBadge.textContent = `${livePrefix}${nodes.length}/${allNodes.length} nodes | Depth ${maxDepth}`;
        dockBtn.textContent = isDocked ? 'Center Modal' : 'Dock HUD';
        fitBtn.textContent = fitToModal ? 'Expand 1:1' : 'Fit to Modal';
        leavesBtn.textContent = showBaseLeaves ? 'Hide Base Leaves' : 'Show Base Leaves';
        footerEl.innerHTML = '<span><strong style="color:#38bdf8;">split</strong> · <strong style="color:#c084fc;">partition</strong> · <strong style="color:#facc15;">insertion</strong> · <strong style="color:#f87171;">heap</strong> · <strong style="color:#4ade80;">base</strong></span><span>Active call stack highlighted in white</span>';
    }
    
    function applyDockStyle() {
        if (!modalCard) return;
        const theme = window.getThemeColors ? window.getThemeColors() : {
            accent: '#38bdf8',
            border: '#334155'
        };
        
        if (isDocked) {
            modal.style.background = 'transparent';
            modal.style.pointerEvents = 'none';
            modal.style.alignItems = 'flex-end';
            modal.style.justifyContent = 'flex-end';
            modal.style.padding = '16px';
            modalCard.style.pointerEvents = 'auto';
            modalCard.style.maxWidth = '540px';
            modalCard.style.border = `1.5px solid ${theme.accent}`;
            modalCard.style.boxShadow = '0 14px 40px rgba(0, 0, 0, 0.9)';
        } else {
            modal.style.background = '';
            modal.style.pointerEvents = '';
            modal.style.alignItems = '';
            modal.style.justifyContent = '';
            modal.style.padding = '';
            modalCard.style.maxWidth = '920px';
            modalCard.style.border = '';
            modalCard.style.boxShadow = '';
        }
    }
    
    function startLiveLoop() {
        if (liveRafId !== null) return;
        const tick = () => {
            if (modal.classList.contains('hidden')) {
                liveRafId = null;
                return;
            }
            const count = Array.isArray(window.recursionTreeNodes) ? window.recursionTreeNodes.length : 0;
            const sig = Array.isArray(window.recursionActiveStack) ? window.recursionActiveStack.join(',') : '';
            if (count !== lastRenderedCount || sig !== lastActiveSignature) {
                lastRenderedCount = count;
                lastActiveSignature = sig;
                renderRecursionTree();
            }
            liveRafId = requestAnimationFrame(tick);
        };
        liveRafId = requestAnimationFrame(tick);
    }
    function stopLiveLoop() {
        if (liveRafId !== null) {
            cancelAnimationFrame(liveRafId);
            liveRafId = null;
        }
    }
    dockBtn.addEventListener('click', () => {
        isDocked = !isDocked;
        applyDockStyle();
        renderRecursionTree();
    });
    fitBtn.addEventListener('click', () => {
        fitToModal = !fitToModal;
        renderRecursionTree();
    });
    leavesBtn.addEventListener('click', () => {
        showBaseLeaves = !showBaseLeaves;
        renderRecursionTree();
    });
    openBtn.addEventListener('click', () => {
        lastRenderedCount = -1;
        lastActiveSignature = '';
        applyDockStyle();
        modal.classList.remove('hidden');
        renderRecursionTree();
        startLiveLoop();
    });
    closeBtn.addEventListener('click', () => {
        stopLiveLoop();
        modal.classList.add('hidden');
    });
    modal.addEventListener('click', (e) => {
        if (!isDocked && e.target === modal) {
            stopLiveLoop();
            modal.classList.add('hidden');
        }
    });
})();