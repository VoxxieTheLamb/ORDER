const settingsBtn = document.getElementById('settingsBtn');
const settingsMenu = document.getElementById('settingsMenu');
const submenuTriggers = settingsMenu.querySelectorAll('.submenu-trigger');
const themeLinks = settingsMenu.querySelectorAll('a[data-theme]');
const styleLinks = settingsMenu.querySelectorAll('a[data-style]');
const systemMediaQuery = window.matchMedia('(prefers-color-scheme: dark)');
window.getThemeColors = function () {
  const styles = getComputedStyle(document.documentElement);
  return {
    bg: styles.getPropertyValue('--bg').trim() || '#111827',
    surface: styles.getPropertyValue('--surface').trim() || '#171B26',
    surfaceElevated: styles.getPropertyValue('--surface-elevated').trim() || '#1E2433',
    surfaceHover: styles.getPropertyValue('--surface-hover').trim() || '#334155',
    text: styles.getPropertyValue('--text').trim() || '#e2e8f0',
    textMuted: styles.getPropertyValue('--text-muted').trim() || '#94a3b8',
    border: styles.getPropertyValue('--border').trim() || '#2E374D',
    accent: styles.getPropertyValue('--accent').trim() || '#0088ff',
    danger: styles.getPropertyValue('--danger').trim() || '#f87171'
  };
};
window.barStyle = localStorage.getItem('selected-style') || 'bars';

function redrawCanvas() {
  const canvas = window.simCanvas || document.getElementById('simulationCanvas');
  if (typeof window.drawBars === 'function' && canvas) {
    window.drawBars(canvas.width, canvas.height);
  }
}

function applyTheme(theme) {
  const resolvedTheme = theme === 'system'
    ? (systemMediaQuery.matches ? 'dark' : 'light')
    : theme;

  document.documentElement.setAttribute('data-theme', resolvedTheme);
  localStorage.setItem('selected-theme', theme);

  themeLinks.forEach((link) => {
    link.classList.toggle('active-theme', link.dataset.theme === theme);
  });

  if (typeof window.drawConsoleBox === 'function') window.drawConsoleBox();
  redrawCanvas();
}

function applyStyle(style) {
  window.barStyle = style;
  localStorage.setItem('selected-style', style);

  styleLinks.forEach((link) => {
    link.classList.toggle('active-style', link.dataset.style === style);
  });

  redrawCanvas();
}

applyTheme(localStorage.getItem('selected-theme') || 'system');
applyStyle(window.barStyle);

systemMediaQuery.addEventListener('change', () => {
  if (localStorage.getItem('selected-theme') === 'system') {
    applyTheme('system');
  }
});

settingsBtn.addEventListener('click', (event) => {
  event.stopPropagation();
  const isExpanded = settingsBtn.getAttribute('aria-expanded') === 'true';
  toggleMenu(!isExpanded);
});

document.addEventListener('click', (event) => {
  if (!settingsMenu.contains(event.target) && !settingsBtn.contains(event.target)) {
    toggleMenu(false);
  }
});

document.addEventListener('keydown', (event) => {
  if (event.key === 'Escape') {
    toggleMenu(false);
    settingsBtn.focus();
  }
});

submenuTriggers.forEach((trigger) => {
  const submenu = trigger.nextElementSibling;

  trigger.addEventListener('click', (event) => {
    event.stopPropagation();
    const isExpanded = trigger.getAttribute('aria-expanded') === 'true';
    closeAllSubmenus();
    trigger.setAttribute('aria-expanded', !isExpanded);
    submenu.hidden = isExpanded;
  });
});

settingsMenu.addEventListener('click', (event) => {
  const themeLink = event.target.closest('a[data-theme]');
  if (themeLink) {
    event.preventDefault();
    applyTheme(themeLink.dataset.theme);
    toggleMenu(false);
    return;
  }

  const styleLink = event.target.closest('a[data-style]');
  if (styleLink) {
    event.preventDefault();
    applyStyle(styleLink.dataset.style);
    toggleMenu(false);
  }
});

function closeAllSubmenus() {
  submenuTriggers.forEach((trigger) => {
    trigger.setAttribute('aria-expanded', 'false');
    if (trigger.nextElementSibling) {
      trigger.nextElementSibling.hidden = true;
    }
  });
}

function toggleMenu(show) {
  settingsBtn.setAttribute('aria-expanded', show);
  settingsMenu.hidden = !show;
  if (!show) {
    closeAllSubmenus();
  }
}