import React, { useEffect, useState } from "react";
import { View, Text, TouchableOpacity, I18nManager } from "react-native";
import { useTranslation } from "react-i18next";
import { useAuth } from "@/context/AuthContext";
import { useRouter, useLocalSearchParams } from "expo-router";
import AsyncStorage from "@react-native-async-storage/async-storage";
import axios from "axios";
import { BASE_URL } from "@env";
import AreaEdit from "@/components/AreaEdit";

export default function AreaModification() {
  const [coordinates, setCoordinates] = useState<any>([]);

  const { user } = useAuth();
  const { t, i18n } = useTranslation();
  const router = useRouter();
  const { farmId } = useLocalSearchParams();
  const isRTL = I18nManager.isRTL || i18n.language === "ar";

  // ✅ load coordinates only once (not on every update)
  useEffect(() => {
    const getCoordinates = async () => {
      try {
        const coor = await AsyncStorage.getItem("areaCoordinates");
        if (coor) {
          setCoordinates(JSON.parse(coor));
          console.log("Loaded coordinates:", JSON.parse(coor));
        }
      } catch (err) {
        console.error("Error loading coordinates:", err);
      }
    };
    getCoordinates();
  }, []);

  const handleCancel = async () => {
    await AsyncStorage.removeItem("areaCoordinates");
    router.push(`/farm/${farmId}`);
  };

  const handleSave = async () => {
    try {
      const areaUpdate = await axios.patch(`${BASE_URL}/farms/${farmId}`, {
        coordinates: JSON.stringify(coordinates),
      });
      if (areaUpdate.status === 200) {
        await AsyncStorage.setItem("areaCoordinates", JSON.stringify(coordinates));
        router.push(`/farm/${farmId}`);
      }
    } catch (err) {
      console.error("Error saving coordinates:", err);
    }
  };

  return (
    <View className="flex-1 bg-white">
      <AreaEdit coordinates={coordinates} setCoordinates={setCoordinates} />
      <View
        className={`flex-row gap-3 p-4 absolute bottom-0 left-0 right-0 bg-white border-t border-gray-200 ${
          isRTL ? "flex-row-reverse" : "flex-row"
        }`}
      >
        <TouchableOpacity
          className={`flex-1 ${
            isRTL ? "flex-row-reverse" : "flex-row"
          } items-center justify-center bg-gray-200 py-3 rounded-lg`}
          onPress={handleCancel}
        >
          <Text className={`ml-2 ${isRTL ? "mr-2 ml-0" : ""}`}>
            {t("Cancel")}
          </Text>
        </TouchableOpacity>
        <TouchableOpacity
          className={`flex-1 ${
            isRTL ? "flex-row-reverse" : "flex-row"
          } items-center justify-center gap-2 bg-[#00B050] py-3 rounded-lg`}
          onPress={handleSave}
        >
          <Text className="text-white mr-2">{t("Save")}</Text>
        </TouchableOpacity>
      </View>
    </View>
  );
}
