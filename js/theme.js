/* ============================
   THEME.JS — Dark / Light Mode
   ============================ */

function applyTheme(theme) {
  document.documentElement.setAttribute('data-theme', theme);
  AppState.theme = theme;
  localStorage.setItem('bl_theme', theme);
  const toggle = document.getElementById('themeToggle');
  if (toggle) {
    toggle.setAttribute('aria-checked', theme === 'dark');
  }
}

function toggleTheme() {
  const next = AppState.theme === 'dark' ? 'light' : 'dark';
  applyTheme(next);
}

// Apply on load immediately
applyTheme(AppState.theme);
