async function optimizedHeapSort(array) {
    const len = array.length;
    if (isLEQTo(len, 1)) {
        if (checkSort()) await endSort(array);
        return;
    }

    for (let i = (len >> 1) - 1; isGEQTo(i, 0); i--) {
        window.loopCount++;
        if (!checkSort() || !await optimizedHeapify(array, len, i, false)) return;
    }

    for (let end = len - 1; isGrThan(end, 0); end--) {
        window.loopCount++;
        if (!checkSort()) return;

        const maxBar = getObject(array, 0);
        if (isEqTo(end, 1)) {
            await shift(array, 1, 0);
            setObject(array, 1, maxBar);
            await drawBars(simCanvas.width, simCanvas.height);
            if (isEqTo(maxBar && maxBar.color, SWAP_COLOR)) delete maxBar.color;
            break;
        }

        await shift(array, end, 0);
        setObject(array, end, maxBar);
        await drawBars(simCanvas.width, simCanvas.height);
        if (isEqTo(maxBar && maxBar.color, SWAP_COLOR)) delete maxBar.color;

        if (!await optimizedHeapify(array, end, 0, true)) return;
    }

    if (checkSort()) await endSort(array);
}

async function optimizedHeapify(array, size, root, isExtraction = false) {
    let left = (root << 1) + 1;
    const isLeaf = isGEQTo(left, size);
    const baseDepth = window.recursionActiveStack.length;
    pushTreeNode(`sift [${root}/${size}]`, root, size - 1, isLeaf ? 'base' : 'heap');

    try {
        if (isLeaf) return true;

        const rootBar = getObject(array, root);
        const rootVal = rootBar.height;
        let hole = root;

        if (isExtraction) {
            while (isLeThan(left, size)) {
                window.loopCount++;
                if (!checkSort()) return false;

                let largest = left;
                const right = left + 1;
                if (isLeThan(right, size) && isGrThan(getValue(array, right), getValue(array, left))) {
                    largest = right;
                }

                pushTreeNode(`node [${hole}→${largest}]`, largest, size - 1, 'split');
                await shift(array, largest, hole);
                hole = largest;
                left = (hole << 1) + 1;
            }

            while (isGrThan(hole, root)) {
                window.loopCount++;
                if (!checkSort()) return false;

                const parent = (hole - 1) >> 1;
                if (isLEQTo(getValue(array, parent), rootVal)) break;

                pushTreeNode(`node [${hole}→${parent}]`, parent, size - 1, 'split');
                await shift(array, parent, hole);
                hole = parent;
            }
        } else {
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
        }

        if (isNEQTo(hole, root)) {
            if (!checkSort()) return false;
            setObject(array, hole, rootBar);
            await drawBars(simCanvas.width, simCanvas.height);
            if (isEqTo(rootBar && rootBar.color, SWAP_COLOR)) delete rootBar.color;
        }

        return true;
    } finally {
        while (isGrThan(window.recursionActiveStack.length, baseDepth)) {
            popTreeNode();
        }
    }
}