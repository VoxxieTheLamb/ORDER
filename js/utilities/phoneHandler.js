function isPhoneDevice() {
    if (typeof navigator.userAgentData?.mobile === 'boolean') {
        return navigator.userAgentData.mobile;
    }
    
    const isNarrow = window.matchMedia('(max-width: 768px)').matches;
    const hasTouch = navigator.maxTouchPoints > 0;
    const isCoarsePointer = window.matchMedia('(pointer: coarse)').matches;
    
    return isNarrow && hasTouch && isCoarsePointer;
}
if(document.readyState === 'loading'){
    document.addEventListener('DOMContentLoaded', () => {
        if (isPhoneDevice()) {
            initMaintenanceScreen();
        }
    });
} else {
    if (isPhoneDevice()) {
        initMaintenanceScreen();
    }
}
sessionStorage.setItem('afcs_maint_bypass', 'meow');
function initMaintenanceScreen() {
    const button = document.getElementById('button-mobile');
    if (!window.MAINTENANCE_MODE) return;
    
    const params = new URLSearchParams(window.location.search);
    if (params.get('dev') === 'psalms' || sessionStorage.getItem('afcs_maint_bypass') === 'true') {
        sessionStorage.setItem('afcs_maint_bypass', 'true');
        return;
    }
    function closeAll() {
        sessionStorage.setItem('afcs_maint_bypass', 'true');
        overlay.classList.remove('is-active');
        overlay.setAttribute('aria-hidden', 'true');
        document.body.classList.remove('maintenance-locked');
    };
    const overlay = document.getElementById('order-mobile-overlay');
    if (!overlay) return;
    
    overlay.classList.add('is-active');
    overlay.setAttribute('aria-hidden', 'false');
    document.body.classList.add('maintenance-locked');
    
    const handleKeydown = (e) => {
        if (e.ctrlKey && e.shiftKey && e.key.toLowerCase() === 'm') {
            closeAll();
            window.removeEventListener('keydown', handleKeydown);
        }
    };
    const handleButton = () => {
        closeAll();
        
    };
    
    button.addEventListener('click', handleButton);
    window.addEventListener('keydown', handleKeydown);
}
