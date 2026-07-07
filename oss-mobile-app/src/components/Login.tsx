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
  Alert,
} from "react-native";
import {
  Eye,
  EyeOff,
  MoveRight,
  MoveLeft,
  AtSign,
  PhoneCall,
  WifiOff,
  Server,
  AlertCircle,
} from "lucide-react-native";
import { login } from "../api/auth";
import { useAuth } from "../context/AuthContext";
import { navigate } from "expo-router/build/global-state/routing";
import LanguageSelector from "./common/LanguageSelector";
import { useTranslation } from "react-i18next";
import PhoneInput from "@linhnguyen96114/react-native-phone-input";
import NetInfo from "@react-native-community/netinfo";

// Error types for better categorization
const ErrorType = {
  NETWORK_ERROR: 'NETWORK_ERROR',
  SERVER_ERROR: 'SERVER_ERROR',
  CLIENT_ERROR: 'CLIENT_ERROR',
  UNKNOWN_ERROR: 'UNKNOWN_ERROR',
  VALIDATION_ERROR: 'VALIDATION_ERROR'
};

export default function LoginScreen() {
  const { t, i18n } = useTranslation();
  const [option, setOption] = useState<"email" | "phone">("email");
  const [phoneNumber, setPhoneNumber] = useState("");
  const [formattedPhoneNumber, setFormattedPhoneNumber] = useState("");
  const [email, setEmail] = useState("");
  const [password, setPassword] = useState("");
  const [showPassword, setShowPassword] = useState(false);
  const [error, setError] = useState("");
  const [message, setMessage] = useState("");
  const [loading, setLoading] = useState(false);
  const [retryCount, setRetryCount] = useState(0);

  const { setUser } = useAuth();
  const farmBotLogo = require("../../assets/farmBotLogo.png");

  const [isRTL, setIsRTL] = useState(I18nManager.isRTL);

  useEffect(() => {
    setIsRTL(i18n.language === "ar");
  }, [i18n.language]);


  // Enhanced error handler
  const handleError = (error) => {
    let errorType = ErrorType.UNKNOWN_ERROR;
    let userMessage = t('errors.generic');
    let isRetryable = false;

    // Network errors (no response)
    if (!error.response) {
      errorType = ErrorType.NETWORK_ERROR;
      userMessage = t('errors.network');
      isRetryable = true;
    } 
    // Server errors (5xx)
    else if (error.response.status >= 500) {
      errorType = ErrorType.SERVER_ERROR;
      
      switch (error.response.status) {
        case 500:
          userMessage = t('errors.server500');
          break;
        case 502:
        case 503:
          userMessage = t('errors.serverUnavailable');
          break;
        case 504:
          userMessage = t('errors.timeout');
          break;
        default:
          userMessage = t('errors.serverGeneric');
      }
      isRetryable = true;
    }
    // Client errors (4xx)
    else if (error.response.status >= 400) {
      errorType = ErrorType.CLIENT_ERROR;
      
      // Extract server message if available
      const serverMessage = error.response?.data?.message?.toLowerCase() || '';
      
      if (serverMessage.includes('email') && option === "email") {
        userMessage = t('invalid_email');
      } else if (serverMessage.includes('phone') && option === "phone") {
        userMessage = t('invalid_phone');
      } else if (serverMessage.includes('password')) {
        userMessage = t('invalid_password');
      } else if (error.response.status === 401) {
        userMessage = t('errors.unauthorized');
      } else if (error.response.status === 404) {
        userMessage = t('errors.notFound');
      } else {
        userMessage = t('login_failed');
      }
      isRetryable = false;
    }

    console.log('API Error:', {
      type: errorType,
      status: error.response?.status,
      message: error.message,
      retryable: isRetryable
    });

    return { userMessage, isRetryable, errorType };
  };

  // Retry mechanism with exponential backoff
  const retryWithBackoff = async (operation, maxRetries = 3) => {
    for (let attempt = 0; attempt <= maxRetries; attempt++) {
      try {
        await operation();
        setRetryCount(0); // Reset on success
        return;
      } catch (error) {
        const { isRetryable } = handleError(error);
        
        if (!isRetryable || attempt === maxRetries) {
          throw error; // Don't retry non-retryable errors or after max retries
        }

        // Exponential backoff: 1s, 2s, 4s, etc.
        const delay = Math.pow(2, attempt) * 1000;
        console.log(`Retry attempt ${attempt + 1} after ${delay}ms`);
        
        await new Promise(resolve => setTimeout(resolve, delay));
        setRetryCount(attempt + 1);
      }
    }
  };

  const handleSubmit = async () => {
    setError("");
    setMessage("");
    setLoading(true);

    // Validation checks
    if (option === "email" && !email.trim()) {
      setError(t("errors.emailRequired"));
      setLoading(false);
      return;
    }
    if (option === "phone" && !phoneNumber.trim()) {
      setError(t("errors.phoneNumberRequired"));
      setLoading(false);
      return;
    }
    if (!password.trim()) {
      setError(t("errors.passwordRequired"));
      setLoading(false);
      return;
    }
    if (password.length < 6) {
      setError(t("errors.passwordShort"));
      setLoading(false);
      return;
    }

    try {
      await retryWithBackoff(async () => {
        await login(email, formattedPhoneNumber, password, setUser);
        setMessage(t("welcome_back"));
      });
    } catch (err) {
      const { userMessage, isRetryable, errorType } = handleError(err);
      
      setError(userMessage);
      
      // Show retry prompt for retryable errors
      if (isRetryable && retryCount === 0) {
        setTimeout(() => {
          Alert.alert(
            t('errors.retryTitle'),
            t('errors.retryMessage'),
            [
              { text: t('cancel'), style: 'cancel' },
              { 
                text: t('retry'), 
                onPress: handleSubmit 
              }
            ]
          );
        }, 500);
      }
    } finally {
      setLoading(false);
    }
  };

  const getErrorIcon = () => {
    if (!error) return null;

    if (error.includes('server') || error.includes('timeout')) {
      return <Server size={16} color="#EF4444" />;
    } else {
      return <AlertCircle size={16} color="#EF4444" />;
    }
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

          <View className="mx-7">
            <Text
              className={`text-xl font-bold mb-2 ${
                isRTL ? "text-right" : "text-left"
              }`}
            >
              {t("welcome_back")}
            </Text>
            <Text
              className={`text-gray-600 mb-10 ${
                isRTL ? "text-right" : "text-left"
              }`}
            >
              {t("login_subtitle")}
            </Text>


            {/* Retry Indicator */}
            {retryCount > 0 && (
              <View className={`flex-row items-center mb-4 p-3 bg-blue-50 border border-blue-200 rounded-lg ${isRTL ? 'flex-row-reverse' : ''}`}>
                <Text className={`text-blue-800 ${isRTL ? 'text-right' : 'text-left'}`}>
                  {t('errors.retrying', { count: retryCount })}
                </Text>
              </View>
            )}

            {/* Switch between Email and Phone */}
            <View className="flex-1 items-center justify-center pb-4 px-4 mb-14">
              <View className="flex-row w-full max-w-md rounded-3xl shadow-md overflow-hidden">
                {/* Email Button */}
                <TouchableOpacity
                  onPress={() => {
                    setPhoneNumber("");
                    setPassword("");
                    setError("");
                    setRetryCount(0);
                    setOption("email");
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
                {/* Phone Button */}
                <TouchableOpacity
                  onPress={() => {
                    setEmail("");
                    setPassword("");
                    setError("");
                    setRetryCount(0);
                    setOption("phone");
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

            {/* Error Display */}
            {error ? (
              <View className={`flex-row items-center mb-4 p-3 bg-red-50 border border-red-200 rounded-lg ${isRTL ? 'flex-row-reverse' : ''}`}>
                {getErrorIcon()}
                <Text className={`text-red-800 mx-2 flex-1 ${isRTL ? 'text-right' : 'text-left'}`}>
                  {error}
                </Text>
              </View>
            ) : null}

            {/* Success Message */}
            {message ? (
              <View className={`flex-row items-center mb-4 p-3 bg-green-50 border border-green-200 rounded-lg ${isRTL ? 'flex-row-reverse' : ''}`}>
                <Text className={`text-green-800 ${isRTL ? 'text-right' : 'text-left'}`}>
                  {message}
                </Text>
              </View>
            ) : null}

            {/* Email Form */}
            {option === "email" ? (
              <>
                <Text
                  className={`mb-2 ${isRTL ? "text-right" : "text-left"}`}
                >
                  {t("email_label")} <Text className="text-red-500">*</Text>
                </Text>
                <TextInput
                  value={email}
                  onChangeText={(text) => {
                    setEmail(text);
                    setError(""); // Clear error when user starts typing
                  }}
                  placeholder={t("email_placeholder")}
                  keyboardType="email-address"
                  autoCapitalize="none"
                  className={`border border-gray-300 rounded-xl p-3 mb-4 ${
                    isRTL ? "text-right" : "text-left"
                  }`}
                />

                <Text
                  className={`text-gray-800 mb-2 ${
                    isRTL ? "text-right" : "text-left"
                  }`}
                >
                  {t("password_label")} <Text className="text-red-500">*</Text>
                </Text>
                <View
                  className={`flex-row ${
                    isRTL ? "flex-row-reverse" : "flex-row"
                  } items-center border border-gray-300 rounded-xl mb-6`}
                >
                  <TextInput
                    value={password}
                    onChangeText={(text) => {
                      setPassword(text);
                      setError(""); // Clear error when user starts typing
                    }}
                    placeholder={t("password_label")}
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
                <View className="mb-4">
                  <Text
                    className={`text-gray-700 text-base mb-2 ${
                      isRTL ? "text-right" : "text-left"
                    }`}
                  >
                    {t("signup.phone")}{""}
                    <Text className="text-red-600">*</Text>
                  </Text>

                  <View className="w-full border border-gray-300 rounded-lg">
                    <PhoneInput
                      defaultValue={phoneNumber}
                      defaultCode="TN"
                      layout="first"
                      withShadow
                      autoFocus
                      onChangeText={(text) => {
                        setPhoneNumber(text);
                        setError(""); // Clear error when user starts typing
                      }}
                      onChangeFormattedText={(text) => {
                        setFormattedPhoneNumber(text);
                      }}
                    />
                  </View>
                </View>

                <Text
                  className={`text-gray-800 mb-2 ${
                    isRTL ? "text-right" : "text-left"
                  }`}
                >
                  {t("password_label")} <Text className="text-red-500">*</Text>
                </Text>
                <View
                  className={`flex-row ${
                    isRTL ? "flex-row-reverse" : "flex-row"
                  } items-center border border-gray-300 rounded-xl mb-6`}
                >
                  <TextInput
                    value={password}
                    onChangeText={(text) => {
                      setPassword(text);
                      setError(""); // Clear error when user starts typing
                    }}
                    placeholder={t("password_label")}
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

        {/* Footer Buttons */}
        <View className="bg-white py-4 mx-5 mb-10">
          <TouchableOpacity
            onPress={handleSubmit}
            disabled={loading}
            className={`w-full ${
              isRTL ? "flex-row-reverse" : "flex-row"
            } bg-[#00B050] py-3 rounded-xl items-center justify-center mb-3 ${
              (loading) ? "opacity-70" : ""
            }`}
          >
            {loading ? (
              <ActivityIndicator color="white" />
            ) : (
              <>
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
            <Text className="text-gray-600">{t("no_account")} </Text>
            <TouchableOpacity onPress={() => navigate("/signup")}>
              <Text className="text-green-700 font-bold ">
                {t("create_account")}
              </Text>
            </TouchableOpacity>
          </View>
        </View>
      </View>
    </KeyboardAvoidingView>
  );
}