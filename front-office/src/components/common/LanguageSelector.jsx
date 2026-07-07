import React from "react";
import { useTranslation } from "react-i18next";

const LanguageSelector = () => {
  const { i18n } = useTranslation();

  const changeLanguage = (lng) => {
    i18n.changeLanguage(lng);
    if (lng === 'ar') {
      document.body.dir = 'rtl';
    } else {
      document.body.dir = 'ltr';
    }
  };

  return (
    <select
      value={i18n.language}
      onChange={(e) => changeLanguage(e.target.value)}
      className="p-2 rounded-md"
    >
  <option value="en">🇺🇸 English</option>
  <option value="fr">🇫🇷 Français</option>
  <option value="ar">🇹🇳 العربية</option>
    </select>
  );
};

export default LanguageSelector;
