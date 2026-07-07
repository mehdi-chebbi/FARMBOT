import i18n from "i18next";
import { initReactI18next } from "react-i18next";
import * as Localization from "expo-localization";
import { I18nManager } from "react-native";

import en from "./locales/en.json";
import fr from "./locales/fr.json";
import ar from "./locales/ar.json";

const resources = {
  en: { translation: en },
  fr: { translation: fr },
  ar: { translation: ar },
};

const languageTag = Localization.locale?.split("-")[0]; // "en", "fr", "ar"
const isRTL = languageTag === "ar";

I18nManager.allowRTL(true);
I18nManager.forceRTL(isRTL);

i18n.use(initReactI18next).init({
  resources,
  lng: languageTag,
  fallbackLng: "en",
  interpolation: { escapeValue: false },
});

export default i18n;
