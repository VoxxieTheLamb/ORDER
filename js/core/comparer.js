window.sessionSolves = {};

const statsBtn = document.getElementById('statsBtn');
const statsModal = document.getElementById('statsModal');
const closeStatsBtn = document.getElementById('closeStatsBtn');
const clearStatsBtn = document.getElementById('clearStatsBtn');
const statsModalBody = document.getElementById('statsModalBody');

function getRollingAverage(numbers, size) {
    if (numbers.length < size) return null;
    const slice = numbers.slice(-size);
    return Math.round(average(slice));
}
function getBestAverage(numbers, size) {
    if (numbers.length < size) return null;
    let best = Infinity;
    for (let i = 0; i <= numbers.length - size; i++) {
        const avg = average(numbers.slice(i, i + size));
        if (avg < best) best = avg;
    }
    return Math.round(best);
}

function renderStatsModal() {
    const algorithms = Object.keys(window.sessionSolves);
    if (algorithms.length === 0) {
        statsModalBody.innerHTML = `<p style="color:#64748b; text-align:center;">Complete a sort to start tracking Mo3, Mo5, and Mo12.</p>`;
        return;
    }

    statsModalBody.innerHTML = algorithms.map(algo => {
        const runs = window.sessionSolves[algo];
        const readsArr = runs.map(r => r.reads);
        const writesArr = runs.map(r => r.writes);
        const totalArr = runs.map(r => r.total);

        const formatStat = (arr, size) => {
            const curr = getRollingAverage(arr, size);
            const best = getBestAverage(arr, size);
            if (curr === null) return `<span style="color:#475569;">Need ${size - arr.length} more</span>`;
            return `<strong>${curr.toLocaleString()}</strong> <span style="color:#4ade80; font-size:11px;">(Best: ${best.toLocaleString()})</span>`;
        };

        return `
            <div style="margin-bottom: 20px; background: #1E2433; padding: 12px; border-radius: 6px; border: 1px solid #2E374D;">
                <div style="display:flex; justify-content:space-between; margin-bottom:8px;">
                    <span style="color:#c084fc; font-weight:bold; font-size:14px;">${algo.toUpperCase()}</span>
                    <span style="color:#94a3b8; font-size:12px;">Solves: ${runs.length} | Last Bars: ${runs[runs.length - 1].bars}</span>
                </div>
                <table style="width:100%; border-collapse:collapse; font-size:13px; text-align:left;">
                    <thead>
                        <tr style="color:#94a3b8; border-bottom:1px solid #334155;">
                            <th style="padding:6px;">Metric</th>
                            <th style="padding:6px;">Last</th>
                            <th style="padding:6px;">Mo3</th>
                            <th style="padding:6px;">Mo5</th>
                            <th style="padding:6px;">Mo12</th>
                        </tr>
                    </thead>
                    <tbody>
                        <tr style="border-bottom:1px solid #2E374D;">
                            <td style="padding:6px; color:#facc15;">Reads</td>
                            <td style="padding:6px;">${readsArr[readsArr.length - 1].toLocaleString()}</td>
                            <td style="padding:6px;">${formatStat(readsArr, 3)}</td>
                            <td style="padding:6px;">${formatStat(readsArr, 5)}</td>
                            <td style="padding:6px;">${formatStat(readsArr, 12)}</td>
                        </tr>
                        <tr style="border-bottom:1px solid #2E374D;">
                            <td style="padding:6px; color:#f87171;">Writes</td>
                            <td style="padding:6px;">${writesArr[writesArr.length - 1].toLocaleString()}</td>
                            <td style="padding:6px;">${formatStat(writesArr, 3)}</td>
                            <td style="padding:6px;">${formatStat(writesArr, 5)}</td>
                            <td style="padding:6px;">${formatStat(writesArr, 12)}</td>
                        </tr>
                        <tr>
                            <td style="padding:6px; color:#38bdf8;">Total Ops</td>
                            <td style="padding:6px;">${totalArr[totalArr.length - 1].toLocaleString()}</td>
                            <td style="padding:6px;">${formatStat(totalArr, 3)}</td>
                            <td style="padding:6px;">${formatStat(totalArr, 5)}</td>
                            <td style="padding:6px;">${formatStat(totalArr, 12)}</td>
                        </tr>
                    </tbody>
                </table>
            </div>
        `;
    }).join('');
}


statsBtn.addEventListener('click', () => {
    renderStatsModal();
    statsModal.classList.remove('hidden');
});

closeStatsBtn.addEventListener('click', () => statsModal.classList.add('hidden'));
statsModal.addEventListener('click', (e) => {
    if (e.target === statsModal) statsModal.classList.add('hidden');
});

clearStatsBtn.addEventListener('click', () => {
    window.sessionSolves = {};
    statsBtn.innerText = `Sort Averages (0)`;
    renderStatsModal();
});
const exportStatsBtn = document.getElementById('exportStatsBtn');
const importStatsBtn = document.getElementById('importStatsBtn');
const importStatsInput = document.getElementById('importStatsInput');

function updateStatsButtonCount() {
    const totalRuns = Object.values(window.sessionSolves).reduce((acc, arr) => acc + arr.length, 0);
    statsBtn.innerText = `Sort Averages (${totalRuns})`;
}

exportStatsBtn.addEventListener('click', () => {
    const totalRuns = Object.values(window.sessionSolves).reduce((acc, arr) => acc + arr.length, 0);
    if (totalRuns === 0) {
        consoles.warn("No sort solves recorded yet to download.");
        return;
    }

    const payload = {
        exportedAt: new Date().toISOString(),
        solves: window.sessionSolves
    };

    const blob = new Blob([JSON.stringify(payload, null, 2)], { type: 'application/json' });
    const url = URL.createObjectURL(blob);
    const link = document.createElement('a');
    link.href = url;
    link.download = `sort-averages-${new Date().toISOString().slice(0, 10)}.json`;
    document.body.appendChild(link);
    link.click();
    document.body.removeChild(link);
    URL.revokeObjectURL(url);

    consoles.system(`Exported ${totalRuns} sort runs to JSON.`);
});

importStatsBtn.addEventListener('click', () => {
    importStatsInput.value = '';
    importStatsInput.click();
});

importStatsInput.addEventListener('change', (event) => {
    const file = event.target.files[0];
    if (!file) return;

    const reader = new FileReader();
    reader.onload = (e) => {
        try {
            const parsed = JSON.parse(e.target.result);
            const incomingSolves = parsed.solves || parsed;

            if (typeof incomingSolves !== 'object' || Array.isArray(incomingSolves) || incomingSolves === null) {
                throw new Error("Invalid session format.");
            }

            let importedCount = 0;

            for (const [algo, runs] of Object.entries(incomingSolves)) {
                if (!Array.isArray(runs)) continue;

                const validRuns = runs.filter(r =>
                    typeof r === 'object' &&
                    typeof r.reads === 'number' &&
                    typeof r.writes === 'number'
                ).map(r => ({
                    bars: typeof r.bars === 'number' ? r.bars : window.bars,
                    reads: r.reads,
                    writes: r.writes,
                    total: typeof r.total === 'number' ? r.total : (r.reads + r.writes),
                    delay: typeof r.delay === 'number' ? r.delay : window.delay
                }));

                if (validRuns.length > 0) {
                    if (!window.sessionSolves[algo]) window.sessionSolves[algo] = [];
                    window.sessionSolves[algo].push(...validRuns);
                    importedCount += validRuns.length;
                }
            }

            if (importedCount === 0) {
                consoles.warn("No valid sort runs found in the uploaded file.");
                return;
            }

            updateStatsButtonCount();
            renderStatsModal();
            consoles.success(`Uploaded and merged ${importedCount} sort runs. Mo3/Mo5/Mo12 updated.`);
        } catch (err) {
            consoles.error(`Failed to upload session JSON: ${err.message}`);
        }
    };

    reader.readAsText(file);
});