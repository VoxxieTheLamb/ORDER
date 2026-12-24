async function optimizedHeapSort(array) {
    const len = array.length;
    if (isGrThan(len, 1)) {
        let sorted = true;
        let prev = getValue(array, 0);
        for (let i = 1; i < len; i++) {
            window.loopCount++;
            if (!checkSort()) return;
            const curr = getValue(array, i);
            if (isGrThan(prev, curr)) {
                sorted = false;
                break;
            }
            prev = curr;
        }
        if (sorted) {
            await endSort(array);
            return;
        }
    }

    for (let i = (len >> 1) - 1; i >= 0; i--) {
        window.loopCount++;
        if (!await optimizedHeapify(array, len, i)) return;
    }

    for (let end = len - 1; end > 0; end--) {
        window.loopCount++;
        if (!checkSort()) return;
        const maxBar = getObject(array, 0);
        await shift(array, end, 0);
        setObject(array, end, maxBar);
        await drawBars(simCanvas.width, simCanvas.height);
        if (isEqTo(maxBar && maxBar.color, SWAP_COLOR)) delete maxBar.color;
        if (!await optimizedHeapify(array, end, 0)) return;
    }

    await endSort(array);
}

async function optimizedHeapify(array, size, root) {
    let left = (root << 1) + 1;
    const isLeaf = isGEQTo(left, size);
    pushTreeNode(`sift [${root}/${size}]`, root, size - 1, isLeaf ? 'base' : 'heap');
    try {
        if (isLeaf) return true;

        const rootBar = getObject(array, root);
        const rootVal = rootBar.height;
        let hole = root;

        while (isLeThan(left, size)) {
            window.loopCount++;
            if (!checkSort()) return false;
            let largest = left;
            let largestVal = getValue(array, left);

            const right = left + 1;
            if (isLeThan(right, size)) {
                const rightVal = getValue(array, right);
                if (isGrThan(rightVal, largestVal)) {
                    largest = right;
                    largestVal = rightVal;
                }
            }

            if (isLEQTo(largestVal, rootVal)) break;

            pushTreeNode(`node [${hole}→${largest}]`, largest, size - 1, 'split');
            await shift(array, largest, hole);
            hole = largest;
            left = (hole << 1) + 1;
        }

        if (isNEQTo(hole, root)) {
            if (!checkSort()) return false;
            setObject(array, hole, rootBar);
            await drawBars(simCanvas.width, simCanvas.height);
            if (isEqTo(rootBar && rootBar.color, SWAP_COLOR)) delete rootBar.color;
        }

        return true;
    } finally {
        while (window.recursionActiveStack.length > 0) {
            popTreeNode();
        }
    }
}