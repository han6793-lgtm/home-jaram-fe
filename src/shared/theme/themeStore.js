import { createThemeStore } from './theme.mjs';

export const themeStore = createThemeStore(window);
if (import.meta.hot) import.meta.hot.dispose(() => themeStore.dispose());
