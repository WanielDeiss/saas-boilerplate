import i18n from "i18next";
import { initReactI18next } from "react-i18next";
import LanguageDetector from "i18next-browser-languagedetector";

// Import translation files
import enCommon from "@/locales/en/common.json";
import deCommon from "@/locales/de/common.json";

const resources = {
  en: {
    common: enCommon,
  },
  de: {
    common: deCommon,
  },
};

i18n
  .use(LanguageDetector)
  .use(initReactI18next)
  .init({
    resources,
    defaultNS: "common",
    fallbackLng: "en",
    supportedLngs: ["en", "de"],

    interpolation: {
      escapeValue: false, // React already escapes
    },

    detection: {
      // Order of detection methods
      order: ["localStorage", "navigator"],
      // Keys to look for in localStorage
      lookupLocalStorage: "i18nextLng",
      // Cache user language preference
      caches: ["localStorage"],
    },
  });

export default i18n;
