import React, { createContext, useState, useEffect } from "react";
import en from "../locales/en.json";
import fr from "../locales/fr.json";
import ar from "../locales/ar.json";

export const LanguageContext = createContext();

const languages = { en, fr, ar };

export const LanguageProvider = ({ children }) => {
  const [lang, setLang] = useState("en");
  const [messages, setMessages] = useState(languages.en);

  useEffect(() => {
    setMessages(languages[lang]);
  }, [lang]);

  const changeLanguage = (newLang) => {
    if (languages[newLang]) setLang(newLang);
  };

  return (
    <LanguageContext.Provider value={{ lang, messages, changeLanguage }}>
      {children}
    </LanguageContext.Provider>
  );
};
