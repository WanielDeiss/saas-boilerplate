import { useTranslation } from "react-i18next";

export function useLanguage() {
  const { i18n } = useTranslation();

  const changeLanguage = async (lang: "en" | "de") => {
    await i18n.changeLanguage(lang);
    // Language is automatically saved to localStorage by i18next
  };

  return {
    currentLanguage: i18n.language as "en" | "de",
    changeLanguage,
    t: i18n.t,
  };
}
