import es from "./locales/es.json";
import en from "./locales/en.json";
import {createI18n} from "vue-i18n";

const i18n = createI18n({
    legacy: false,
    locale: "es",
    fallbackLocale: "en",
    globalInjection: true,
    messages: {
        es,
        en
    }
});

export default i18n;