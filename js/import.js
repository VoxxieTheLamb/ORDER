(function () {
    const scripts = [
        'js/utilities/loader.js', // NOTE FOR FUTURE VOXXIE: Keep this on top, this loads all 'dependencies' for the rest of the application
        'js/utilities/phoneHandler.js',
        'js/utilities/sound.js',
        'js/utilities/settings.js',
        'js/utilities/popup.js',
        'js/utilities/experiments.js',
        'js/utilities/bar.js',
        'js/utilities/lowerEnd.js',
        'js/utilities/consistency.js',
        'js/utilities/prediction.js',
        'js/utilities/regression.js',
        
        'js/core/barCreator.js',
        'js/core/sortHelpers.js',
        'js/core/helper.js',
        'js/utilities/resizer.js', // NOTE: This should only load once, it handles resizing both canvases to the correct dimensions
        'js/core/console.js',
        'js/core/slider.js',
        'js/core/comparer.js',
        'js/core/stability.js',
        'js/core/terminal.js',
        'js/core/split.js',
        'js/core/comparisons.js',
        'js/core/complexity.js',
        'js/core/memoryAnalyzer.js',
        'js/core/caseLab.js',
        'js/core/recursionTree.js',
        'js/core/recurrenceAnalyzer.js',
        
        'js/algorithms/legacy/bubble.js',
        'js/algorithms/legacy/cocktail.js',
        'js/algorithms/legacy/selection.js',
        'js/algorithms/legacy/doubleSelection.js',
        'js/algorithms/legacy/insertion.js',
        'js/algorithms/legacy/shell.js',
        'js/algorithms/legacy/quick.js',
        'js/algorithms/legacy/heap.js',
        'js/algorithms/legacy/intro.js',
        'js/algorithms/legacy/CHAOS.js',
        'js/algorithms/legacy/merge.js',

        'js/algorithms/meme/bogo.js',
        'js/algorithms/meme/advBogo.js',
        'js/algorithms/meme/gnome.js',
        'js/algorithms/meme/stalin.js',
        'js/algorithms/meme/solarBitflip.js',
        
        'js/algorithms/main/optimizedBubble.js',
        'js/algorithms/main/optimizedCocktail.js',
        'js/algorithms/main/optimizedSelection.js',
        'js/algorithms/main/optimizedInsertion.js',
        'js/algorithms/main/optimizedQuick.js',
        'js/algorithms/main/optimizedHeap.js',
        'js/algorithms/main/optimizedIntro.js',
        'js/algorithms/main/optimizedDoubleSelection.js',
        'js/algorithms/main/optimizedMerge.js',
        'js/algorithms/main/radix.js',
        'js/algorithms/main/bitonic.js',
        
        
    ];
    const target = document.head || document.documentElement;
    scripts.forEach((src) => {
        const s = document.createElement('script');
        s.onerror = () => {
            console.error(`Failed to load: ${src}`);
        };
        s.src = src;
        s.async = false;
        target.appendChild(s);
    });
})();