function checkStability(array){
    if (window.stableState !== null) return;
    else{
        const map = new Map();
        for(let idx = 0; idx < array.length; idx++){
            if(map.has(array[idx].height)){
                if(array[idx].pos < map.get(array[idx].height)){
                    window.stableState = 2;
                    return;
                }
            }
            map.set(array[idx].height, array[idx].pos);
        }
        window.stableState = 1;
    }
}