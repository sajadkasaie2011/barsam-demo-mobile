/* ==========================================================================
   BARSAM | برسام — Centralized Theme System (Dark Mode First + Light Mode)
   Prevents flash via inline head script; synchronizes desktop & mobile toggles.
   ========================================================================== */
(function () {
  const STORAGE_KEY = 'barsam-theme';

  function getPreferredTheme() {
    try {
      const saved = localStorage.getItem(STORAGE_KEY);
      if (saved === 'light' || saved === 'dark') return saved;
    } catch (_) {
      // Ignore storage access errors
    }
    if (window.matchMedia && window.matchMedia('(prefers-color-scheme: light)').matches) {
      return 'light';
    }
    return 'dark';
  }

  function applyTheme(theme, persist) {
    const normalized = theme === 'light' ? 'light' : 'dark';
    document.documentElement.setAttribute('data-theme', normalized);
    if (persist) {
      try {
        localStorage.setItem(STORAGE_KEY, normalized);
      } catch (_) {
        // Ignore storage access errors
      }
    }
    updateToggleIcons(normalized);
  }

  const SUN_SVG = '<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true"><circle cx="12" cy="12" r="4"/><path d="M12 2v2M12 20v2M4.93 4.93l1.41 1.41M17.66 17.66l1.41 1.41M2 12h2M20 12h2M6.34 17.66l-1.41 1.41M19.07 4.93l-1.41 1.41"/></svg>';
  const MOON_SVG = '<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true"><path d="M21 12.79A9 9 0 1 1 11.21 3 7 7 0 0 0 21 12.79z"/></svg>';

  function updateToggleIcons(theme) {
    const buttons = document.querySelectorAll('[data-theme-toggle]');
    buttons.forEach(btn => {
      const isLight = theme === 'light';
      btn.innerHTML = isLight ? MOON_SVG : SUN_SVG;
      btn.setAttribute('aria-pressed', String(isLight));
      btn.setAttribute('aria-label', isLight ? 'تغییر به حالت تیره' : 'تغییر به حالت روشن');
      btn.setAttribute('title', isLight ? 'حالت تیره' : 'حالت روشن');
    });
    const mobileLabel = document.getElementById('mobileThemeLabel');
    if (mobileLabel) {
      mobileLabel.textContent = theme === 'light' ? 'حالت فعلی: روشن' : 'حالت فعلی: تیره';
    }
  }

  // Apply immediately to prevent FOUC
  applyTheme(getPreferredTheme(), false);

  document.addEventListener('DOMContentLoaded', () => {
    updateToggleIcons(document.documentElement.getAttribute('data-theme') || 'dark');

    document.querySelectorAll('[data-theme-toggle]').forEach(btn => {
      btn.addEventListener('click', () => {
        const current = document.documentElement.getAttribute('data-theme') || 'dark';
        const next = current === 'dark' ? 'light' : 'dark';
        applyTheme(next, true);
      });
    });

    // Sync across tabs
    window.addEventListener('storage', (e) => {
      if (e.key === STORAGE_KEY && (e.newValue === 'light' || e.newValue === 'dark')) {
        applyTheme(e.newValue, false);
      }
    });
  });
})();

/* بستن منوی کناری پنل‌ها با لمس بیرون از منو (موبایل) */
document.addEventListener('click', (e) => {
  const side = document.querySelector('.admin-sidebar.open, .dev-sidebar.open');
  if (side && !side.contains(e.target) && !e.target.closest('#sidebarToggle, #devMenu')) {
    side.classList.remove('open');
  }
});
