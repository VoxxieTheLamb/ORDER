class SplitPopup {
    constructor() {
        this.overlay = document.createElement('div');
        this.overlay.className = 'sp-overlay';
        this.overlay.setAttribute('role', 'dialog');
        this.overlay.setAttribute('aria-modal', 'true');
        
        this.overlay.innerHTML = `
      <div class="sp-box">
        <button class="sp-btn" data-sp-left>
          <h3></h3>
          <span></span>
        </button>
        <div class="sp-guide">
          <div class="sp-guide-item">
            <span class="sp-desc" data-sp-right-desc></span>
            <svg viewBox="0 0 24 24" fill="none" stroke-width="2.2" stroke-linecap="round" stroke-linejoin="round">
              <line x1="5" y1="12" x2="19" y2="12"></line>
              <polyline points="12 5 19 12 12 19"></polyline>
            </svg>
          </div>
          <div class="sp-guide-item">
            <span class="sp-desc" data-sp-left-desc></span>
            <svg viewBox="0 0 24 24" fill="none" stroke-width="2.2" stroke-linecap="round" stroke-linejoin="round">
              <line x1="19" y1="12" x2="5" y2="12"></line>
              <polyline points="12 19 5 12 12 5"></polyline>
            </svg>
          </div>
        </div>
        <button class="sp-btn" data-sp-right>
          <h3></h3>
          <span></span>
        </button>
      </div>
    `;
        
        document.body.appendChild(this.overlay);
        
        this.leftBtn = this.overlay.querySelector('[data-sp-left]');
        this.rightBtn = this.overlay.querySelector('[data-sp-right]');
        this.leftDesc = this.overlay.querySelector('[data-sp-left-desc]');
        this.rightDesc = this.overlay.querySelector('[data-sp-right-desc]');
        
        this.overlay.addEventListener('click', (e) => {
            if (e.target === this.overlay) this.close();
        });
        
        document.addEventListener('keydown', (e) => {
            if (e.key === 'Escape' && this.overlay.classList.contains('active')) {
                this.close();
            }
        });
    }
    
    open({ left, right }) {
        this.leftBtn.querySelector('h3').textContent = left?.title || '';
        this.leftBtn.querySelector('span').textContent = left?.subtitle || '';
        this.leftDesc.textContent = left?.desc || 'desc';
        this.leftBtn.onclick = () => {
            this.close();
            if (left?.onClick) left.onClick();
        };
        
        this.rightBtn.querySelector('h3').textContent = right?.title || '';
        this.rightBtn.querySelector('span').textContent = right?.subtitle || '';
        this.rightDesc.textContent = right?.desc || 'desc';
        this.rightBtn.onclick = () => {
            this.close();
            if (right?.onClick) right.onClick();
        };
        
        requestAnimationFrame(() => {
            this.overlay.classList.add('active');
        });
    }
    
    close() {
        this.overlay.classList.remove('active');
    }
}

window.splitPopup = new SplitPopup();

document.addEventListener('click', (e) => {
    const trigger = e.target.closest('[data-split-popup]');
    if (!trigger) return;
    
    window.splitPopup.open({
        left: {
            title: 'Read Tournaments',
            subtitle: 'Algorithms compete to read from the main array as few times as possible.',
            desc: 'Read Tournament',
            onClick: () => callReadTournament()
        },
        right: {
            title: 'Write Tournaments',
            subtitle: 'Algorithms compete to write to the main array as few times as possible.',
            desc: 'Write Tournament',
            onClick: () => console.log('Right selected')
        }
    });
});

function callReadTournament(){
    window.setupBounds = { min: 8, max: 512, step: 8 };
    launchSetup({
        steps: [
            {
                id: 'name',
                summaryLabel: 'Read Tournament',
                title: 'Read Tournament',
                subtitle: 'Algorithms fight for least reads in preset areas.',
                type: 'input',
                placeholder: 'e.g. Grand Sorting Cup',
                required: true
            },
            {
                id: 'bars',
                summaryLabel: 'Bar Count',
                title: 'Set bar count',
                subtitle: 'Must be a multiple of 8 between 8 and 512.',
                type: 'number',
                defaultValue: 64,
                required: true
            },
            {
                id: 'format',
                summaryLabel: 'Format',
                title: 'Select tournament format',
                type: 'select',
                required: true,
                options: [
                    { value: 1, label: 'Single Elimination', desc: 'Head-to-head knockout rounds' },
                    { value: 2, label: 'Round Robin', desc: 'Every algorithm plays every other' },
                    { value: 3, label: 'Double Elimination', desc: 'Two losses required for elimination' },
                    { value: 4, label: 'Swiss System', desc: 'Players face opponents with similar records' },
                    { value: 5, label: 'Group Stage + Knockout', desc: 'Groups first, then top performers advance' },
                    { value: 6, label: 'Best-of Series', desc: 'Multiple runs per matchup; best result wins' }
                ]
            },
            {
                id: 'algorithms',
                summaryLabel: 'Algorithms',
                title: 'Select competitors',
                type: 'multi',
                required: true,
                options: [
                    { value: 'quick', label: 'Quick Sort', desc: 'Pivot partitioning' },
                    { value: 'merge', label: 'Merge Sort', desc: 'Recursive divide and conquer' },
                    { value: 'heap', label: 'Heap Sort', desc: 'Binary heap extraction' }
                ]
            },
            {
                id: 'delay',
                summaryLabel: 'Step Delay',
                title: 'Adjust animation delay',
                type: 'range',
                rangeLabel: 'Speed',
                min: 1,
                max: 100,
                step: 1,
                defaultValue: 15,
                unit: 'ms'
            },
            {
                id: 'review',
                title: 'Review tournament settings',
                subtitle: 'Confirm your configuration before starting.',
                type: 'summary'
            }
        ],
        onComplete: (results) => {
            console.log(results);
        }
    });
}