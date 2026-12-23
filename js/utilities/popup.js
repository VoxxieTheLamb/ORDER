let activeSetupClose = null;

function launchSetup({ steps = [], onComplete } = {}) {
    if (!Array.isArray(steps) || steps.length === 0) return;
    
    const seenIds = new Set();
    for (const step of steps) {
        if (!step || typeof step.id !== 'string' || !step.id.trim()) {
            throw new Error('Every setup step must have a non-empty string id.');
        }
        if (seenIds.has(step.id)) {
            throw new Error(`Duplicate setup step id: "${step.id}"`);
        }
        seenIds.add(step.id);
    }
    
    if (activeSetupClose) {
        activeSetupClose(true);
    }
    
    let current = 0;
    const answers = {};
    
    const escapeHTML = (str) =>
        String(str ?? '').replace(/[&<>"']/g, (ch) => ({
        '&': '&amp;',
        '<': '&lt;',
        '>': '&gt;',
        '"': '&quot;',
        "'": '&#39;'
    }[ch]));
    
    const getBounds = (step) => {
        const globals = window.setupBounds || {};
        const rawMin = step.min ?? globals.min;
        const rawMax = step.max ?? globals.max;
        const rawStep = step.step ?? globals.step;
        
        if (step.type === 'range') {
            return {
                min: rawMin !== undefined && rawMin !== '' ? Number(rawMin) : 0,
                max: rawMax !== undefined && rawMax !== '' ? Number(rawMax) : 100,
                step: rawStep !== undefined && rawStep !== '' ? rawStep : 1
            };
        }
        
        return {
            min: rawMin !== undefined && rawMin !== '' ? Number(rawMin) : undefined,
            max: rawMax !== undefined && rawMax !== '' ? Number(rawMax) : undefined,
            step: rawStep !== undefined && rawStep !== '' ? rawStep : 1
        };
    };
    
    steps.forEach((step) => {
        const bounds = getBounds(step);
        if (step.type === 'range') {
            const probe = document.createElement('input');
            probe.type = 'range';
            probe.min = String(bounds.min);
            probe.max = String(bounds.max);
            probe.step = String(bounds.step);
            probe.value = String(step.defaultValue ?? bounds.min);
            answers[step.id] = Number(probe.value);
        } else if (step.type === 'number') {
            if (step.defaultValue !== undefined && step.defaultValue !== null && step.defaultValue !== '') {
                const parsed = Number(step.defaultValue);
                answers[step.id] = Number.isFinite(parsed) ? parsed : '';
            }
        } else if (step.defaultValue !== undefined) {
            answers[step.id] = step.defaultValue;
        } else if (step.type === 'multi') {
            answers[step.id] = [];
        }
    });
    
    const overlay = document.createElement('div');
    overlay.className = 'sm-overlay';
    overlay.setAttribute('role', 'dialog');
    overlay.setAttribute('aria-modal', 'true');
    
    const onKey = (e) => {
        if (e.key === 'Escape') close();
    };
    
    const close = (immediate = false) => {
        document.removeEventListener('keydown', onKey);
        if (activeSetupClose === close) activeSetupClose = null;
        if (immediate) {
            overlay.remove();
            return;
        }
        overlay.classList.remove('active');
        setTimeout(() => overlay.remove(), 250);
    };
    
    activeSetupClose = close;
    
    const isStepAligned = (num, base, stepVal) => {
        if (stepVal === 'any') return true;
        const s = Number(stepVal);
        if (!Number.isFinite(s) || s <= 0) return true;
        const b = Number.isFinite(Number(base)) ? Number(base) : 0;
        const getDecimals = (n) => {
            const str = String(n).toLowerCase();
            if (str.includes('e-')) return Number(str.split('e-')[1]);
            return (str.split('.')[1] || '').length;
        };
        const scale = Math.pow(10, Math.max(getDecimals(num), getDecimals(b), getDecimals(s)));
        const diff = Math.round((num - b) * scale);
        const stepScaled = Math.round(s * scale);
        return stepScaled === 0 || diff % stepScaled === 0;
    };
    
    const isValid = (step) => {
        if (step.type === 'summary') return true;
        const val = answers[step.id];
        
        if (step.type === 'number' || step.type === 'range') {
            const isEmpty = val === undefined || val === null || val === '';
            if (isEmpty) return !step.required;
            const num = Number(val);
            if (!Number.isFinite(num)) return false;
            const { min, max, step: stepVal } = getBounds(step);
            if (min !== undefined && num < min) return false;
            if (max !== undefined && num > max) return false;
            if (!isStepAligned(num, min, stepVal)) return false;
            return true;
        }
        
        if (!step.required) return true;
        if (step.type === 'multi') return Array.isArray(val) && val.length > 0;
        if (step.type === 'select') return val !== undefined && val !== null && val !== '';
        return Boolean(val && String(val).trim());
    };
    
    const formatDisplayValue = (step, val) => {
        if (val === undefined || val === null || val === '' || (Array.isArray(val) && val.length === 0)) {
            return '—';
        }
        if (step.type === 'select' && step.options) {
            const match = step.options.find((o) => o.value === val);
            return match ? match.label : String(val);
        }
        if (step.type === 'multi' && step.options) {
            return val
            .map((v) => step.options.find((o) => o.value === v)?.label ?? String(v))
            .join(', ');
        }
        if (step.type === 'range' && step.unit) {
            return val + ' ' + step.unit;
        }
        return String(val);
    };
    
    const render = () => {
        const step = steps[current];
        const isLast = current === steps.length - 1;
        const saved = answers[step.id];
        const bounds = getBounds(step);
        
        const dots = steps
        .map((_, i) => {
            const cls = i === current ? 'active' : i < current ? 'done' : '';
            return '<div class="sm-dot ' + cls + '"></div>';
        })
        .join('');
        
        let bodyHTML = '';
        
        if (step.type === 'input') {
            bodyHTML = '<input class="sm-input" type="text" placeholder="' + escapeHTML(step.placeholder) + '" value="' + escapeHTML(saved) + '" />';
        } else if (step.type === 'number') {
            bodyHTML = '<input class="sm-input" type="number" min="' + escapeHTML(bounds.min) + '" max="' + escapeHTML(bounds.max) + '" step="' + escapeHTML(bounds.step) + '" placeholder="' + escapeHTML(step.placeholder) + '" value="' + escapeHTML(saved) + '" />';
        } else if (step.type === 'select') {
            bodyHTML = (step.options || [])
            .map(
                (opt, idx) =>
                    '<button type="button" class="sm-option ' + (saved === opt.value ? 'selected' : '') + '" data-idx="' + idx + '" data-multi="false">' +
                '<div class="sm-option-text">' +
                '<strong>' + escapeHTML(opt.label) + '</strong>' +
                (opt.desc ? '<span>' + escapeHTML(opt.desc) + '</span>' : '') +
                '</div>' +
                '<div class="sm-indicator"></div>' +
                '</button>'
            )
            .join('');
        } else if (step.type === 'multi') {
            const selectedList = Array.isArray(saved) ? saved : [];
            bodyHTML = (step.options || [])
            .map(
                (opt, idx) =>
                    '<button type="button" class="sm-option ' + (selectedList.includes(opt.value) ? 'selected' : '') + '" data-idx="' + idx + '" data-multi="true">' +
                '<div class="sm-option-text">' +
                '<strong>' + escapeHTML(opt.label) + '</strong>' +
                (opt.desc ? '<span>' + escapeHTML(opt.desc) + '</span>' : '') +
                '</div>' +
                '<div class="sm-indicator"></div>' +
                '</button>'
            )
            .join('');
        } else if (step.type === 'range') {
            const currentVal = saved ?? bounds.min;
            bodyHTML =
            '<div class="sm-range-wrap">' +
            '<div class="sm-range-header">' +
            '<span>' + escapeHTML(step.rangeLabel || 'Value') + '</span>' +
            '<span class="sm-range-val">' + escapeHTML(currentVal) + (step.unit ? ' ' + escapeHTML(step.unit) : '') + '</span>' +
            '</div>' +
            '<input class="sm-range" type="range" min="' + escapeHTML(bounds.min) + '" max="' + escapeHTML(bounds.max) + '" step="' + escapeHTML(bounds.step) + '" value="' + escapeHTML(currentVal) + '" />' +
            '</div>';
        } else if (step.type === 'summary') {
            const rows = steps
            .filter((s) => s.type !== 'summary')
            .map(
                (s) =>
                    '<div class="sm-summary-row">' +
                '<span class="sm-summary-label">' + escapeHTML(s.summaryLabel || s.title) + '</span>' +
                '<span class="sm-summary-value">' + escapeHTML(formatDisplayValue(s, answers[s.id])) + '</span>' +
                '</div>'
            )
            .join('');
            bodyHTML = '<div class="sm-summary-list">' + rows + '</div>';
        }
        
        overlay.innerHTML =
        '<div class="sm-card">' +
        '<div class="sm-header">' +
        '<div class="sm-dots">' + dots + '</div>' +
        '<button type="button" class="sm-close" aria-label="Close">&times;</button>' +
        '</div>' +
        '<h2 class="sm-title">' + escapeHTML(step.title) + '</h2>' +
        '<p class="sm-subtitle">' + escapeHTML(step.subtitle) + '</p>' +
        '<div class="sm-body">' + bodyHTML + '</div>' +
        '<div class="sm-footer">' +
        (current > 0 ? '<button type="button" class="sm-btn sm-btn-back">Back</button>' : '') +
        '<button type="button" class="sm-btn sm-btn-next" ' + (!isValid(step) ? 'disabled' : '') + '>' +
        escapeHTML(step.nextLabel || (isLast ? 'Start Tournament' : 'Continue')) +
        '</button>' +
        '</div>' +
        '</div>';
        
        overlay.querySelector('.sm-close').onclick = () => close();
        
        const nextBtn = overlay.querySelector('.sm-btn-next');
        const backBtn = overlay.querySelector('.sm-btn-back');
        if (backBtn) {
            backBtn.onclick = () => {
                current--;
                render();
            };
        }
        
       if (step.type === 'input') {
      const input = overlay.querySelector('.sm-input');
      input.focus();
      input.oninput = (e) => {
        answers[step.id] = e.target.value;
        nextBtn.disabled = !isValid(step);
      };
    } else if (step.type === 'number') {
      const input = overlay.querySelector('.sm-input');
      input.focus();
      input.oninput = (e) => {
        answers[step.id] = e.target.value === '' ? '' : Number(e.target.value);
        nextBtn.disabled = !isValid(step);
      };
    } else if (step.type === 'select') {
      overlay.querySelectorAll('.sm-option').forEach((btn) => {
        btn.onclick = () => {
          const opt = step.options[Number(btn.dataset.idx)];
          answers[step.id] = opt.value;
          render();
        };
      });
    } else if (step.type === 'multi') {
      overlay.querySelectorAll('.sm-option').forEach((btn) => {
        btn.onclick = () => {
          const opt = step.options[Number(btn.dataset.idx)];
          const val = opt.value;
          const list = Array.isArray(answers[step.id]) ? answers[step.id].slice() : new Array();
          const idx = list.indexOf(val);
          if (idx > -1) list.splice(idx, 1);
          else list.push(val);
          answers[step.id] = list;
          render();
        };
      });
    } else if (step.type === 'range') {
      const slider = overlay.querySelector('.sm-range');
      const valLabel = overlay.querySelector('.sm-range-val');
      answers[step.id] = Number(slider.value);
      valLabel.textContent = answers[step.id] + (step.unit ? ' ' + step.unit : '');
      nextBtn.disabled = !isValid(step);
      slider.oninput = (e) => {
        const num = Number(e.target.value);
        answers[step.id] = num;
        valLabel.textContent = num + (step.unit ? ' ' + step.unit : '');
        nextBtn.disabled = !isValid(step);
      };
    }

    nextBtn.onclick = () => {
      if (isLast) {
        const snapshot = { ...answers };
        close();
        if (onComplete) onComplete(snapshot);
      } else {
        current++;
        render();
      }
    };
  };

  overlay.addEventListener('click', (e) => {
    if (e.target === overlay) close();
  });

  document.addEventListener('keydown', onKey);
  document.body.appendChild(overlay);
  render();

  requestAnimationFrame(() => overlay.classList.add('active'));
}

window.launchSetup = launchSetup;