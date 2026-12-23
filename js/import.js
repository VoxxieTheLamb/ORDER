(function () {
    const scripts = [
        'js/utilities/loader.js', // NOTE FOR FUTURE VOXXIE: Keep this on top, this loads all 'dependencies' for the rest of the application
        'js/utilities/phoneHandler.js',
        'js/utilities/sound.js',
        'js/utilities/settings.js',
        'js/utilities/popup.js',
        'js/utilities/experiments.js',
        'js/utilities/bar.js',
        
        'js/core/barCreator.js',
        'js/core/helper.js',
        'js/utilities/resizer.js', // NOTE: This should only load once, it handles resizing both canvases to the correct dimensions
        'js/core/console.js',
        'js/core/slider.js',
        'js/core/comparer.js',
        'js/core/stability.js',
        'js/core/terminal.js',
        'js/core/split.js',
        
        'js/algorithms/bubble.js',
        'js/algorithms/cocktail.js',
        'js/algorithms/selection.js',
        'js/algorithms/doubleSelection.js',
        'js/algorithms/insertion.js',
        'js/algorithms/shell.js',
        'js/algorithms/quick.js',
        'js/algorithms/heap.js',
        'js/algorithms/bogo.js',
        'js/algorithms/advBogo.js',
        'js/algorithms/intro.js',
        'js/algorithms/optimizedBubble.js',
        'js/algorithms/optimizedCocktail.js',
        'js/algorithms/optimizedSelection.js',
        'js/algorithms/optimizedInsertion.js',
        'js/algorithms/optimizedQuick.js',
        'js/algorithms/optimizedIntro.js'
        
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