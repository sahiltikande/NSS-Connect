import { useEffect, useState } from 'react';

const KEY = 'nss.theme';

/** Light/dark theme, defaulting to the operating system preference. */
export default function useTheme() {
  const [theme, setTheme] = useState(() =>
    localStorage.getItem(KEY) || (window.matchMedia?.('(prefers-color-scheme: dark)').matches ? 'dark' : 'light'));

  useEffect(() => {
    document.documentElement.dataset.theme = theme;
    localStorage.setItem(KEY, theme);
  }, [theme]);

  return [theme, () => setTheme((t) => (t === 'dark' ? 'light' : 'dark'))];
}
