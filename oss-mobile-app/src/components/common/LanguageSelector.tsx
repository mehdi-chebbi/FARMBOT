// components/common/LanguageSelector.tsx
import React, { useEffect, useState } from "react";
import { View,  Platform } from "react-native";
import { Picker } from "@react-native-picker/picker";
import { useTranslation } from "react-i18next";
import { setAppLanguage, getAppLanguage } from "../../utils/language";

export default function LanguageSelector() {
  const { i18n } = useTranslation();
  const [currentLang, setCurrentLang] = useState("en");

  useEffect(() => {
    (async () => {
      const savedLang = await getAppLanguage();
      setCurrentLang(savedLang);
      i18n.changeLanguage(savedLang);
    })();
  }, []);

  const changeLanguage = async (lang: string) => {
    setCurrentLang(lang);
    i18n.changeLanguage(lang);
    await setAppLanguage(lang);
  };

  return (
    <View style={{ width: 140, borderWidth: 1, borderColor: "#ccc", borderRadius: 8, overflow: "hidden" }}>
      <Picker
        selectedValue={currentLang}
        onValueChange={changeLanguage}
        style={{ height: 55, width: 150 }}
        mode={Platform.OS === "ios" ? "dropdown" : "dialog"}
      >
        <Picker.Item label="US English" value="en" />
        <Picker.Item label="FR Français" value="fr" />
        <Picker.Item label="AR العربية" value="ar" />
      </Picker>
    </View>
  );
}
