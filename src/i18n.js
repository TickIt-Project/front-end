import es from "./locales/es.json";
import en from "./locales/en.json";
import {createI18n} from "vue-i18n";
import {getInitialLocale} from "./shared/services/locale.js";

const initialLocale = getInitialLocale();
document.documentElement.lang = initialLocale;

const i18n = createI18n({
    legacy: false,
    locale: initialLocale,
    fallbackLocale: "en",
    globalInjection: true,
    messages: {
        es,
        en
    }
});

export default i18n;