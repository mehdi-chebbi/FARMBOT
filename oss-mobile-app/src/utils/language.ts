import { I18nManager } from "react-native";
import AsyncStorage from "@react-native-async-storage/async-storage";

const LANGUAGE_KEY = "appLanguage";

export const setAppLanguage = async (lang: string) => {
  await AsyncStorage.setItem(LANGUAGE_KEY, lang);

  // Set RTL dynamically
  // const isRTL = lang === "ar";
  // I18nManager.allowRTL(isRTL);
  // I18nManager.forceRTL(isRTL);
};

export const getAppLanguage = async (): Promise<string> => {
  
  return (await AsyncStorage.getItem(LANGUAGE_KEY)) || "en";
};
