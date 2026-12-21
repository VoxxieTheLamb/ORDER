async function shellSort(array){
    let gap = Math.floor(array.length / 2);
    while(gap >= 1){
        for(let i = gap; i < array.length ; i++){
            let temp = array[i];
            
            for (let j = i - gap; j >= 0; j -= gap){
                let jVal = getValue(array, j);
                let iVal = temp.height;
                if(!checkSort()) return;
                if(iVal < jVal){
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