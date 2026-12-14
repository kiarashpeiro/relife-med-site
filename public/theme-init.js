// Runs synchronously in <head> before first paint (external file because the
// server CSP is script-src 'self'), so the saved/system theme applies with no
// flash. Keep the storage key in sync with src/components/ThemeToggle.tsx.
(function () {
  try {
    var saved = localStorage.getItem('relife_theme');
    var dark =
      saved === 'dark' ||
      (saved !== 'light' &&
        window.matchMedia('(prefers-color-scheme: dark)').matches);
    if (dark) document.documentElement.classList.add('dark');
    document.documentElement.style.colorScheme = dark ? 'dark' : 'light';
  } catch (e) {
    /* localStorage unavailable: fall through to the light default */
  }
})();
