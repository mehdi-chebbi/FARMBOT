import React, { useState, useEffect } from "react";
import {
  View,
  Text,
  TextInput,
  TouchableOpacity,
  Image,
  ScrollView,
  KeyboardAvoidingView,
  Platform,
  I18nManager,
} from "react-native";
import { MoveRight, MoveLeft, RefreshCcw } from "lucide-react-native";
import { useAuth } from "../context/AuthContext";
import { navigate } from "expo-router/build/global-state/routing";
import LanguageSelector from "./common/LanguageSelector";
import { useTranslation } from "react-i18next";
import AsyncStorage from "@react-native-async-storage/async-storage";
import { confirmCode, confirmCodeSmS } from "@/api/auth";
import { useRouter } from "expo-router";

type Props = {
  type: "email" | "phone";
};

export default function CodeConfirmation({ type }: Props) {
  const { t, i18n } = useTranslation();
  const [code, setCode] = useState("");
  const [error, setError] = useState("");
  const [message, setMessage] = useState("");
  const [isRTL, setIsRTL] = useState(I18nManager.isRTL);
 
  const router = useRouter()
  const { setUser } = useAuth();
  const ossLogo = require("../../assets/oss-blue-text.png");

  useEffect(() => {
    setIsRTL(i18n.language === "ar");
  }, [i18n.language]);

  const handleConfirm = async () => {
    setError("");
    setMessage("");

    if (!code.trim()) {
      return setError(t("errors.codeRequired"));
    }

    try {
      if (type === "email") {
        const email = await AsyncStorage.getItem("email");
        console.log("email", email);
        const res = await confirmCode(email, code, setUser);
        console.log("res", res);
      } else {
        const phoneNumber = await AsyncStorage.getItem("phoneNumber");
        console.log("phoneNumber", phoneNumber);
        const res = await confirmCodeSmS(phoneNumber, code, setUser);
        console.log("res", res);
      }

      setMessage(t("code_verified"));
      router.push("/account-setup");
    } catch (err: any) {
      const msg = err.response?.data?.message || err.message;
      if (msg === "Invalid code") {
        setError(t("errors.invalidCode") || err.message);
      } else {
        setError(msg);
      }
    }
  };

  const handleResend = () => {
    setMessage(t("code_resent"));
  };

  return (
    <KeyboardAvoidingView
      behavior={Platform.OS === "ios" ? "padding" : undefined}
      className="flex-1 bg-white"
    >
      <View className="flex-1 justify-between">
        <ScrollView className="flex-1">
          {/* Logo + Language Selector */}
          <View
            className={`flex-row ${
              isRTL ? "flex-row-reverse" : "flex-row"
            } justify-between items-center m-4`}
          >
            <Image
              source={ossLogo}
              className="w-36 h-20"
              resizeMode="contain"
            />
            <LanguageSelector />
          </View>

          <View className="border-b border-gray-300 mb-7" />

          <View className="mx-7">
            <Text
              className={`text-xl font-bold mb-2 ${
                isRTL ? "text-right" : "text-left"
              }`}
            >
              {t("confirm_code_title")}
            </Text>
            <Text
              className={`text-gray-600 mb-10 ${
                isRTL ? "text-right" : "text-left"
              }`}
            >
              {t("confirm_code_subtitle")}
            </Text>

            {error ? (
              <Text
                className={`text-red-500 mb-2 ${
                  isRTL ? "text-right" : "text-left"
                }`}
              >
                {error}
              </Text>
            ) : null}

            {message ? (
              <Text
                className={`text-green-600 mb-2 ${
                  isRTL ? "text-right" : "text-left"
                }`}
              >
                {message}
              </Text>
            ) : null}

            {/* Code Input */}
            <Text className={`mb-2 ${isRTL ? "text-right" : "text-left"}`}>
              {t("code_label")} <Text className="text-red-500">*</Text>
            </Text>
            <TextInput
              value={code}
              onChangeText={setCode}
              placeholder={t("code_placeholder")}
              keyboardType="numeric"
              className={`border border-gray-300 rounded-xl p-3 mb-6 ${
                isRTL ? "text-right" : "text-left"
              }`}
            />

            {/* Resend Code */}
            <TouchableOpacity
              onPress={handleResend}
              className="flex-row items-center justify-center mb-6"
            >
              <RefreshCcw size={16} color="blue" />
              <Text className="text-blue-600 font-bold ml-2">
                {t("resend_code")}
              </Text>
            </TouchableOpacity>
          </View>
        </ScrollView>

        {/* Footer Buttons */}
                       <View
                         className={`gap-3 p-4 absolute bottom-0 left-0 right-0 bg-white border-t border-gray-200 ${
                           isRTL ? "flex-row-reverse" : "flex-row"
                         }`}
                       >
                         <TouchableOpacity
                           className={`flex-1 ${
                             isRTL ? "flex-row-reverse" : "flex-row"
                           } items-center justify-center bg-gray-200 py-3 rounded-lg`}
                           onPress={()=>router.push("/signup")}
                         >
                           {isRTL ? <MoveRight size={20} /> : <MoveLeft size={20} />}
                           <Text className={isRTL ? "mr-2" : "ml-2"}>
                             {t("configurationPage.goBack")}
                           </Text>
                         </TouchableOpacity>
             
                         <TouchableOpacity
                           className={`flex-1 ${
                             isRTL ? "flex-row-reverse" : "flex-row"
                           } items-center justify-center bg-[#00B050] py-3 gap-2 rounded-lg`}
                           onPress={handleConfirm}
                         >
                           <Text className="text-white mr-2">{t("configurationPage.continue")}</Text>
                           {isRTL ? (
                             <MoveLeft color="white" size={20} />
                           ) : (
                             <MoveRight color="white" size={20} />
                           )}
                         </TouchableOpacity>
                       </View>
      </View>
    </KeyboardAvoidingView>
  );
}
