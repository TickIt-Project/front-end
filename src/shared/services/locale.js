// Language of the UI. Saved in the browser: the backend has no endpoint to update it yet.
const STORAGE_KEY = 'locale';
export const SUPPORTED_LOCALES = ['es', 'en'];
const DEFAULT_LOCALE = 'es';

const normalize = (code) => {
    const c = (code ?? '').toString().toLowerCase();
    return SUPPORTED_LOCALES.includes(c) ? c : null;
};

export function getInitialLocale() {
    return normalize(localStorage.getItem(STORAGE_KEY)) ?? DEFAULT_LOCALE;
}

export function hasStoredLocale() {
    return !!normalize(localStorage.getItem(STORAGE_KEY));
}

/** Switch the UI language now and remember it. `i18n` is the instance from createI18n. */
export function applyLocale(i18n, code) {
    const locale = normalize(code);
    if (!locale) return;
    i18n.global.locale.value = locale;
    localStorage.setItem(STORAGE_KEY, locale);
    document.documentElement.lang = locale;
}
