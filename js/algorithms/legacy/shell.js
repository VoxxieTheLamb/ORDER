async function shellSort(array){
    let gap = Math.floor(array.length / 2);
    while(isGEQTo(gap, 1)){
        window.loopCount++;
        for(let i = gap; i < array.length ; i++){
            window.loopCount++;
            let temp = array[i];
            
            for (let j = i - gap; j >= 0; j -= gap){
                window.loopCount++;
                let jVal = getValue(array, j);
                let iVal = temp.height;
                if(!checkSort()) return;
                if(isLeThan(iVal, jVal)){
                    await swap(array, j, j + gap);
                } else break;
            }
            if(!checkSort()) return;
        }
        if(!checkSort()) return;
        gap = Math.floor(gap / 2);
    }
    await endSort(array);
}