const STORAGE_KEY = 'theme';
const THEME_COLORS = { dark: '#0b0f0e', light: '#f3f6f4' };

/**
 * Light/dark toggle. The initial theme is set by the inline script in <head>;
 * this persists the visitor's choice and follows the OS setting until they make one.
 * Dispatches `themechange` on document after every switch.
 */
export function initTheme() {
    const root = document.documentElement;
    const toggle = document.querySelector('[data-theme-toggle]');
    const meta = document.querySelector('meta[name="theme-color"]');
    const systemLight = window.matchMedia('(prefers-color-scheme: light)');

    const apply = (theme) => {
        root.dataset.theme = theme;
        toggle.setAttribute('aria-pressed', String(theme === 'light'));
        meta.setAttribute('content', THEME_COLORS[theme]);
        document.dispatchEvent(new CustomEvent('themechange', { detail: { theme } }));
    };

    toggle.addEventListener('click', () => {
        const next = root.dataset.theme === 'light' ? 'dark' : 'light';
        storeTheme(next);
        apply(next);
    });

    systemLight.addEventListener('change', (event) => {
        if (readStoredTheme() === null) {
            apply(event.matches ? 'light' : 'dark');
        }
    });

    apply(root.dataset.theme);
    toggle.hidden = false;
}

function readStoredTheme() {
    try {
        const value = localStorage.getItem(STORAGE_KEY);
        return value === 'light' || value === 'dark' ? value : null;
    } catch (error) {
        console.warn('Theme preference storage is unavailable.', error);
        return null;
    }
}

function storeTheme(theme) {
    try {
        localStorage.setItem(STORAGE_KEY, theme);
    } catch (error) {
        console.warn('Theme preference could not be saved; it will reset on reload.', error);
    }
}
