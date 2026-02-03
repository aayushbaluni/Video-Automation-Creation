export function ThemeScript() {
  return (
    <script
      dangerouslySetInnerHTML={{
        __html: `
          (function() {
            try {
              var storageKey = 'video-ai-theme';
              var defaultTheme = 'system';
              var theme = localStorage.getItem(storageKey) || defaultTheme;
              var systemTheme = window.matchMedia('(prefers-color-scheme: dark)').matches ? 'dark' : 'light';
              
              var computedTheme = theme === 'system' ? systemTheme : theme;
              
              var root = document.documentElement;
              root.classList.remove('light', 'dark');
              root.classList.add(computedTheme);
            } catch (e) {}
          })();
        `,
      }}
    />
  );
}
