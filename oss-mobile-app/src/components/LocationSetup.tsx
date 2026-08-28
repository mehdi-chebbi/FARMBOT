import React, { useState, useEffect } from "react";
import { View, Text, TouchableOpacity, I18nManager } from "react-native";
import { MoveLeft, MoveRight } from "lucide-react-native";
import { useRouter } from "expo-router";
import AsyncStorage from "@react-native-async-storage/async-storage";
import MapPage from "./Map";
import { useAuth } from "@/context/AuthContext";
import { useTranslation } from "react-i18next";

const FarmLocationSetup = () => {
  const { t, i18n } = useTranslation();
  const [coordinates, setCoordinates] = useState<any[]>([24.0, 15.0]);
  const router = useRouter();
  const { user } = useAuth();

  const isRTL = I18nManager.isRTL || i18n.language === "ar";

  // Load saved coordinates on mount
  useEffect(() => {
    const loadCoordinates = async () => {
      const saved = await AsyncStorage.getItem("coordinates");
      if (saved) setCoordinates(JSON.parse(saved));
    };
    loadCoordinates();
  }, []);

  const handleContinue = async () => {
    try {
      if (!coordinates || coordinates.length < 3) {
        alert(t("farmLocation.description") || "Please set an area first!");
        return;
      }

      await AsyncStorage.setItem("coordinates", JSON.stringify(coordinates));
      router.push("/account-setup/farm-details");
    } catch (error) {
      console.error("Failed to save coordinates", error);
    }
  };

  const handleGoBack = () => router.push("/account-setup/profile");

  return (
    <View className="flex-1 bg-white">
      {/* Header */}
      <View className="p-4">
        <Text
          className={`text-lg font-bold mb-2 ${
            isRTL ? "text-right" : "text-left"
          }`}
        >
          {t("farmLocation.title") || "Location"}
        </Text>
        <Text
          className={`text-sm text-gray-700 ${
            isRTL ? "text-right" : "text-left"
          }`}
        >
          {t("farmLocation.description") ||
            "Set your location to receive localized agricultural insights, weather data, and region-specific recommendations."}
        </Text>
      </View>

      {/* Map */}
      <View className="flex-1 rounded-lg mx-4 mb-20">
        <MapPage coordinates={coordinates} setCoordinates={setCoordinates} />
      </View>

      {/* Bottom buttons */}
      <View
        className={`flex-row gap-3 p-4 absolute bottom-0 left-0 right-0 bg-white border-t border-gray-200 ${
          isRTL ? "flex-row-reverse" : "flex-row"
        }`}
      >
        {!user?.farms?.[0] && (
          <TouchableOpacity
            className={`flex-1 ${isRTL?"flex-row-reverse":"flex-row"} items-center justify-center bg-gray-200 py-3 rounded-lg`}
            onPress={handleGoBack}
          >
            {isRTL ? <MoveRight size={20} /> : <MoveLeft size={20} />}
            <Text className={`ml-2 ${isRTL ? "mr-2 ml-0" : ""}`}>
              {t("farmLocation.goBack") || "Go Back"}
            </Text>
          </TouchableOpacity>
        )}

        <TouchableOpacity
          className={`flex-1 ${isRTL?"flex-row-reverse":"flex-row"} items-center justify-center gap-2 bg-[#00B050] py-3 rounded-lg`}
          onPress={handleContinue}
        >
          <Text className="text-white mr-2">
            {t("farmLocation.continue") || "Continue"}
          </Text>
          {isRTL ? <MoveLeft color="white" size={20} /> : <MoveRight color="white" size={20} />}
        </TouchableOpacity>
      </View>
    </View>
  );
};

export default FarmLocationSetup;
