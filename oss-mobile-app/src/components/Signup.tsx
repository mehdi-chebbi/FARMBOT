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
  ActivityIndicator,
} from "react-native";
import {
  Eye,
  EyeOff,
  MoveRight,
  MoveLeft,
  AtSign,
  PhoneCall,
} from "lucide-react-native";
import { register, registerPhone } from "../api/auth";
import { useAuth } from "../context/AuthContext";
import { useRouter } from "expo-router";
import { navigate } from "expo-router/build/global-state/routing";
import { useTranslation } from "react-i18next";
import LanguageSelector from "./common/LanguageSelector";
import PhoneInput from "@linhnguyen96114/react-native-phone-input";

export default function SignUpScreen() {
  const { t, i18n } = useTranslation();
  const { setUser } = useAuth();
  const router = useRouter();
  const ossLogo = require("../../assets/oss-blue-text.png");
  const farmBotLogo = require("../../assets/farmBotLogo.png")

  const [option, setOption] = useState<"email" | "phone">("email");
  const [showPassword, setShowPassword] = useState(false);
  const [email, setEmail] = useState("");
  const [phoneNumber, setPhoneNumber] = useState("");
  const [formattedPhoneNumber, setFormattedPhoneNumber] = useState("");
  const [password, setPassword] = useState("");
  const [confirmPassword, setConfirmPassword] = useState("");
  const [error, setError] = useState("");
  const [message, setMessage] = useState("");
  const [loading, setLoading] = useState(false); // ⬅️ New loading state

  const [isRTL, setIsRTL] = useState(I18nManager.isRTL);

  useEffect(() => {
    setIsRTL(i18n.language === "ar");
  }, [i18n.language]);

  const handleSubmit = async () => {
    setError("");
    setMessage("");
    setLoading(true); // start loading

    try {
      if (option === "email") {
        if (!email.trim()) return setError(t("errors.emailRequired"));
        if (!password.trim()) return setError(t("errors.passwordRequired"));
        if (password.length < 6) return setError(t("errors.passwordShort"));
        if (password !== confirmPassword)
          return setError(t("errors.passwordMismatch"));

        const res = await register(email, password);
        setMessage(res.message);
        99;
        if (res.message === "User registered successfully") {
          router.push("/(confirmation-code)/email");
        }
      } else {
        if (!phoneNumber.trim())
          return setError(t("errors.phoneNumberRequired"));
        if (!password.trim()) return setError(t("errors.passwordRequired"));
        if (password.length < 6) return setError(t("errors.passwordShort"));
        if (password !== confirmPassword)
          return setError(t("errors.passwordMismatch"));

        const res = await registerPhone(formattedPhoneNumber, password);
        setMessage(res.message);
        if (res.message === "User registered successfully") {
          router.push("/(confirmation-code)/phone");
        }
      }
    } catch (err: any) {
      const msg = err.response?.data?.message || err.message;
      if (msg === "User already exists") {
        setError(t("userExist"));
      } else {
        setError(msg);
      }
    } finally {
      setLoading(false); 
    }
  };

  return (
    <KeyboardAvoidingView
      behavior={Platform.OS === "ios" ? "padding" : undefined}
      className="flex-1 bg-white"
    >
      <View className="flex-1 justify-between py-6">
        <ScrollView className="flex-1">
          {/* Header */}
             <View
                     className={`flex-row ${
                       isRTL ? "flex-row-reverse" : "flex-row"
                     } justify-between items-center m-4`}
                   >
                     <View className={`flex-row items-center`}>
                        <Image
                       source={farmBotLogo}
                       className="w-14 h-14"
                       resizeMode="contain"
                     />
                     </View>
                     <LanguageSelector />
                   </View>

          <View className="border-b border-gray-300 mb-7" />

          {/* Content */}
          <View className="mx-7 flex-col ">
            <Text
              className={`text-xl font-bold mb-2 ${
                isRTL ? "text-right" : "text-left"
              }`}
            >
              {t("signup.title")}
            </Text>
            <Text
              className={`text-gray-600 mb-4 ${
                isRTL ? "text-right" : "text-left"
              }`}
            >
              {t("signup.subtitle")}
            </Text>

            {/* Toggle buttons */}
            <View className="flex-1 items-center justify-center pb-4 px-4 mb-14">
              <View className="flex-row w-full max-w-md rounded-3xl shadow-md overflow-hidden">
                {/* Email button */}
                <TouchableOpacity
                  onPress={() => {
                    setOption("email");
                    setPhoneNumber("")
                    setFormattedPhoneNumber("")
                    setError("");
                  }}
                  className={`flex-1 flex-row items-center justify-center gap-x-2 py-4 transition-all duration-300 ${
                    option === "email" ? "bg-[#00B050]" : "bg-green-100"
                  }`}
                >
                  <AtSign
                    size={20}
                    color={option === "email" ? "white" : "black"}
                  />
                  <Text
                    className={`text-sm font-semibold ${
                      option === "email" ? "text-white" : "text-gray-700"
                    }`}
                  >
                    Email
                  </Text>
                </TouchableOpacity>

                {/* Phone button */}
                <TouchableOpacity
                  onPress={() => {
                    setOption("phone");
                    setEmail("");
                    setError("");
                  }}
                  className={`flex-1 flex-row items-center justify-center gap-x-2 py-4 transition-all duration-300 ${
                    option === "phone" ? "bg-[#00B050]" : "bg-green-100"
                  }`}
                >
                  <PhoneCall
                    size={20}
                    color={option === "phone" ? "white" : "black"}
                  />
                  <Text
                    className={`text-sm font-semibold ${
                      option === "phone" ? "text-white" : "text-gray-700"
                    }`}
                  >
                    Phone
                  </Text>
                </TouchableOpacity>
              </View>
            </View>

            {/* Error / message */}
            {error ? (
              <Text
                className={`text-red-600 mb-2 ${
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

            {/* Email form */}
            {option === "email" ? (
              <>
                <Text
                  className={`text-gray-700 mb-2 ${
                    isRTL ? "text-right" : "text-left"
                  }`}
                >
                  {t("signup.email")} <Text className="text-red-600">*</Text>
                </Text>
                <TextInput
                  value={email}
                  onChangeText={setEmail}
                  placeholder={t("signup.emailPlaceholder")}
                  className={`border border-gray-300 rounded-lg p-3 mb-4 ${
                    isRTL ? "text-right" : "text-left"
                  }`}
                  keyboardType="email-address"
                  autoCapitalize="none"
                />

                {/* Password */}
                <Text
                  className={`text-gray-700 mb-2 ${
                    isRTL ? "text-right" : "text-left"
                  }`}
                >
                  {t("signup.password")} <Text className="text-red-600">*</Text>
                </Text>
                <View className="flex-row items-center border border-gray-300 rounded-lg mb-6">
                  <TextInput
                    value={password}
                    onChangeText={setPassword}
                    placeholder={t("signup.password")}
                    secureTextEntry={!showPassword}
                    className={`flex-1 p-3 ${
                      isRTL ? "text-right" : "text-left"
                    }`}
                  />
                  <TouchableOpacity
                    onPress={() => setShowPassword(!showPassword)}
                    className="p-3"
                  >
                    {showPassword ? <EyeOff size={18} /> : <Eye size={18} />}
                  </TouchableOpacity>
                </View>

                {/* Confirm password */}
                <Text
                  className={`text-gray-700 mb-2 ${
                    isRTL ? "text-right" : "text-left"
                  }`}
                >
                  {t("signup.confirmPassword")}{" "}
                  <Text className="text-red-600">*</Text>
                </Text>
                <View className="flex-row items-center border border-gray-300 rounded-lg mb-6">
                  <TextInput
                    value={confirmPassword}
                    onChangeText={setConfirmPassword}
                    placeholder={t("signup.confirmPassword")}
                    secureTextEntry={!showPassword}
                    className={`flex-1 p-3 ${
                      isRTL ? "text-right" : "text-left"
                    }`}
                  />
                  <TouchableOpacity
                    onPress={() => setShowPassword(!showPassword)}
                    className="p-3"
                  >
                    {showPassword ? <EyeOff size={18} /> : <Eye size={18} />}
                  </TouchableOpacity>
                </View>
              </>
            ) : (
              <>
                {/* Phone form */}
                <View className="mb-4">
                  <Text
                    className={`text-gray-700 text-base mb-2 ${
                      isRTL ? "text-right" : "text-left"
                    }`}
                  >
                    {t("signup.phone")} <Text className="text-red-600">*</Text>
                  </Text>
                  <View className="w-full border border-gray-300 rounded-lg">
                    <PhoneInput
                      defaultValue={phoneNumber}
                      defaultCode="TN"
                      layout="first"
                      withShadow
                      autoFocus
                      onChangeText={setPhoneNumber}
                      onChangeFormattedText={setFormattedPhoneNumber}
                    />
                  </View>
                </View>

                {/* Password */}
                <Text
                  className={`text-gray-700 mb-2 ${
                    isRTL ? "text-right" : "text-left"
                  }`}
                >
                  {t("signup.password")} <Text className="text-red-600">*</Text>
                </Text>
                <View className="flex-row items-center border border-gray-300 rounded-lg mb-6">
                  <TextInput
                    value={password}
                    onChangeText={setPassword}
                    placeholder={t("signup.password")}
                    secureTextEntry={!showPassword}
                    className={`flex-1 p-3 ${
                      isRTL ? "text-right" : "text-left"
                    }`}
                  />
                  <TouchableOpacity
                    onPress={() => setShowPassword(!showPassword)}
                    className="p-3"
                  >
                    {showPassword ? <EyeOff size={18} /> : <Eye size={18} />}
                  </TouchableOpacity>
                </View>

                {/* Confirm password */}
                <Text
                  className={`text-gray-700 mb-2 ${
                    isRTL ? "text-right" : "text-left"
                  }`}
                >
                  {t("signup.confirmPassword")}{" "}
                  <Text className="text-red-600">*</Text>
                </Text>
                <View className="flex-row items-center border border-gray-300 rounded-lg mb-6">
                  <TextInput
                    value={confirmPassword}
                    onChangeText={setConfirmPassword}
                    placeholder={t("signup.confirmPassword")}
                    secureTextEntry={!showPassword}
                    className={`flex-1 p-3 ${
                      isRTL ? "text-right" : "text-left"
                    }`}
                  />
                  <TouchableOpacity
                    onPress={() => setShowPassword(!showPassword)}
                    className="p-3"
                  >
                    {showPassword ? <EyeOff size={18} /> : <Eye size={18} />}
                  </TouchableOpacity>
                </View>
              </>
            )}
          </View>
        </ScrollView>

        {/* Sticky footer */}
        <View className="bg-white mx-5">
          <TouchableOpacity
            onPress={handleSubmit}
            disabled={loading}
            className={`w-full flex-row ${
              isRTL ? "flex-row-reverse" : "flex-row"
            } bg-[#00B050] py-3 rounded-lg items-center justify-center mb-3 ${
              loading ? "opacity-70" : ""
            }`}
          >
            {loading ? (
              <ActivityIndicator color="white" />
            ) : (
              <>
                <Text className="text-white font-bold mx-2">
                  {t("signup.continue")}
                </Text>
                {isRTL ? (
                  <MoveLeft size={18} color="white" />
                ) : (
                  <MoveRight size={18} color="white" />
                )}
              </>
            )}
          </TouchableOpacity>

          <View
            className={`flex-row ${
              isRTL ? "flex-row-reverse" : "flex-row"
            } justify-center`}
          >
            <Text className="text-gray-600">{t("signup.haveAccount")} </Text>
            <TouchableOpacity onPress={() => navigate("/login")}>
              <Text className="text-green-700 font-bold">
                {t("signup.login")}
              </Text>
            </TouchableOpacity>
          </View>
        </View>
      </View>
    </KeyboardAvoidingView>
  );
}
