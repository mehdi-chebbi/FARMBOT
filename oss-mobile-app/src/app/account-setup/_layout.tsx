import Stepper from "@/components/Stepper";
import LanguageSelector from "@/components/common/LanguageSelector";
import { Slot } from "expo-router";
import { View, Image, I18nManager } from "react-native";
import { useTranslation } from "react-i18next";
import { useEffect, useState } from "react";

export default function AccountSetupLayout() {
  const { i18n } = useTranslation();
  const [isRTL, setIsRTL] = useState(I18nManager.isRTL);

  useEffect(() => {
    setIsRTL(i18n.language === "ar");
  }, [i18n.language]);

  return (
    <>
      {/* Fixed Header */}
      <View
        className={`flex-row justify-between items-center m-6 px-2 mb-1 mt-2 ${
          isRTL ? "flex-row-reverse" : "flex-row"
        }`}
      >
        <Image
          source={require("../../../assets/farmBotLogo.png")}
          className="w-20 h-20"
          resizeMode="contain"
        />
        {/* Language Selector on the right (or left in RTL) */}
        <LanguageSelector />
      </View>

      {/* Divider */}
      <View className="border-b border-gray-300 mb-5" />
      <Slot />
    </>
  );
}
