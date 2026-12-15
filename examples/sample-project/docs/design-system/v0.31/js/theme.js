import { createLocalStorage, createPreference } from '../ui/core.js';

const root = document.documentElement;
const prefersDark = matchMedia('(prefers-color-scheme: dark)');
const values = ['auto', 'light', 'dark'];
const start = root.getAttribute('data-theme');

export const theme = createPreference({
  values,
  defaultValue: values.includes(start) ? start : 'light',
  attribute: 'data-theme',
  global: true,
  storage: createLocalStorage('tema'),
});

export const isDark = () => {
  const { value } = theme.get();
  return value === 'dark' || (value === 'auto' && prefersDark.matches);
};

export const toggleTheme = (event) => theme.set(isDark() ? 'light' : 'dark', { event });

const label = () => (isDark() ? 'Cambiar a tema claro' : 'Cambiar a tema oscuro');

const paint = () => {
  root.setAttribute('data-theme', theme.get().value);
  for (const button of document.querySelectorAll('.theme')) button.setAttribute('aria-label', label());
};

theme.subscribe(() => {
  paint();
  root.dispatchEvent(new CustomEvent('delphos:theme', { detail: theme.get().value }));
});
prefersDark.addEventListener('change', paint);
paint();

document.addEventListener('click', (event) => {
  if (event.target instanceof Element && event.target.closest('.doc-theme, .theme')) toggleTheme(event);
});
