import React, { useState, useEffect } from "react";
import {
  View,
  Text,
  TouchableOpacity,
  I18nManager,
  ScrollView,
  Alert,
  Dimensions,
  StatusBar,
} from "react-native";
import axios from "axios";
import {
  LandPlot,
  Droplets,
  MapPin,
  Calendar,
  Sprout,
  ArrowLeft,
  Edit3,
  BarChart3,
  ArrowRight,
} from "lucide-react-native";
import { BASE_URL } from "@env";
import { useTranslation } from "react-i18next";
import { useRouter, useLocalSearchParams } from "expo-router";
import AreaPreview from "@/components/AreaPreview";
import AsyncStorage from "@react-native-async-storage/async-storage";

const { width: screenWidth } = Dimensions.get("window");

export default function FarmDetails() {
  const router = useRouter();
  const { t, i18n } = useTranslation();
  const isRTL = I18nManager.isRTL || i18n.language === "ar";
  const { farmId } = useLocalSearchParams();

  const [farm, setFarm] = useState<any>(null);
  const [irrigationList, setIrrigationList] = useState<any[]>([]);
  const [cropList, setCropList] = useState<any[]>([]);

  // Load farm
  useEffect(() => {
    const loadFarm = async () => {
      try {
        const res = await axios.get(`${BASE_URL}/farms/get-one/${farmId}`);
        setFarm(res.data);
      } catch (err) {
        console.error("Error loading farm:", err);
        Alert.alert(t("farmPreview.error"), t("farmPreview.loadError"));
      }
    };
    loadFarm();
  }, [farmId]);

  // Load irrigation & crops
  useEffect(() => {
    const fetchIrrigation = async () => {
      try {
        const res = await fetch(`${BASE_URL}/irrigation/get-all`);
        const data = await res.json();
        setIrrigationList(data);
      } catch (err) {
        console.error("Error loading irrigation:", err);
      }
    };
    const fetchCrops = async () => {
      try {
        const res = await fetch(`${BASE_URL}/crops/get-all`);
        const data = await res.json();
        setCropList(data);
      } catch (err) {
        console.error("Error loading crops:", err);
      }
    };
    fetchIrrigation();
    fetchCrops();
  }, []);

  const getIrrigationName = (irrigationId: string) => {
    const irrigation = irrigationList.find(
      (item) => item.irrigationId === irrigationId
    );
    return irrigation
      ? irrigation.irrigationName
      : t("farmPreview.notSpecified");
  };

  const getCropName = (cropId: string) => {
    const crop = cropList.find((item) => item.cropId === cropId);
    return crop ? crop.cropName : t("farmPreview.notSpecified");
  };

  const formatDate = (dateStr: string | undefined) => {
    if (!dateStr) return t("farmPreview.notSpecified");

    try {
      const date = new Date(dateStr);
      if (isNaN(date.getTime())) return t("farmPreview.notSpecified");

      const day = String(date.getDate()).padStart(2, "0");
      const month = String(date.getMonth() + 1).padStart(2, "0");
      const year = date.getFullYear();
      return `${day}-${month}-${year}`;
    } catch {
      return t("farmPreview.notSpecified");
    }
  };

  const handleEditFarm = () => {
    router.push(`/farm/${farmId}/farm-edit`);
  };

  // Stats cards
  const statsData = [
    {
      icon: LandPlot,
      label: t("farmPreview.totalArea"),
      value: `${farm?.farmArea || 0} ${t("farmPreview.hectares")}`,
      color: "#10B981",
      bgColor: "#D1FAE5",
    },
    {
      icon: Sprout,
      label: t("farmPreview.totalCrops"),
      value: farm?.parcels?.length || 0,
      color: "#8B5CF6",
      bgColor: "#EDE9FE",
    },
    {
      icon: BarChart3,
      label: t("farmPreview.activeParcels"),
      value: farm?.parcels?.length || 0,
      color: "#3B82F6",
      bgColor: "#DBEAFE",
    },
  ];

  if (!farm) {
    return (
      <View className="flex-1 bg-gradient-to-b from-blue-50 to-white justify-center items-center">
        <View className="items-center">
          <View className="w-16 h-16 bg-blue-100 rounded-full items-center justify-center mb-4">
            <Sprout size={32} color="#3B82F6" />
          </View>
          <Text className="text-lg text-gray-600 font-medium">
            {t("farmPreview.loading")}
          </Text>
        </View>
      </View>
    );
  }

  return (
    <View className="flex-1 bg-gray-50">
      <StatusBar barStyle="dark-content" backgroundColor="#F9FAFB" />

      {/* Header */}
      <View className="bg-white pt-12 pb-4 px-6 border-b border-gray-200">
        <View
          className={`flex-row ${
            isRTL ? "flex-row-reverse" : "flex-row"
          } items-center justify-between mb-4`}
        >
          <TouchableOpacity
            onPress={() => router.push(`/(home)/${farmId}/detection`)}
            className={`flex-row ${
              isRTL ? "flex-row-reverse" : "flex-row"
            } items-center`}
          >
            {isRTL ? (
              <ArrowRight size={24} color="#374151" />
            ) : (
              <ArrowLeft size={24} color="#374151" />
            )}
            <Text
              className={`text-gray-700 font-medium ${isRTL ? "mr-2" : "ml-2"}`}
            >
              {t("farmPreview.back")}
            </Text>
          </TouchableOpacity>

          <TouchableOpacity
            onPress={handleEditFarm}
            className="flex-row items-center bg-blue-50 px-4 py-2 rounded-full border border-blue-200"
          >
            <Edit3 size={16} color="#3B82F6" />
            <Text className="text-blue-600 font-medium ml-2">
              {t("farmPreview.edit")}
            </Text>
          </TouchableOpacity>
        </View>

        <View className="mb-2">
          <View className="mb-3">
            <Text
              className={`${
                isRTL ? "text-right" : "text-left"
              } text-sm text-gray-500 font-medium uppercase tracking-wide`}
            >
              {t("farmPreview.parcel")}
            </Text>
            <Text
              className={`text-2xl font-bold text-gray-900 mt-1 ${
                isRTL ? "text-right" : "text-left"
              }`}
            >
              {farm.farmName}
            </Text>
          </View>

          {farm.farmDescription && (
            <View>
              <Text
                className={`${
                  isRTL ? "text-right" : "text-left"
                } text-sm text-gray-500 font-medium uppercase tracking-wide`}
              >
                {t("farmPreview.overview")}
              </Text>
              <Text
                className={`text-gray-600 mt-1 ${
                  isRTL ? "text-right" : "text-left"
                }`}
              >
                {farm.farmDescription}
              </Text>
            </View>
          )}
        </View>
      </View>

      <ScrollView
        showsVerticalScrollIndicator={false}
        className="flex-1"
        contentContainerStyle={{ paddingHorizontal: 24, paddingVertical: 20 }}
      >
        {/* Stats */}
        <View className="mb-8">
          <Text
            className={`text-lg font-bold text-gray-900 mb-4 ${
              isRTL ? "text-right" : "text-left"
            }`}
          >
            {t("farmPreview.overview")}
          </Text>
          <ScrollView horizontal showsHorizontalScrollIndicator={false}>
            <View
              className={`flex-row ${
                isRTL ? "flex-row-reverse" : "flex-row"
              } gap-3`}
            >
              {statsData.map((stat, index) => (
                <View
                  key={index}
                  className="bg-white rounded-xl p-4 shadow-sm min-w-[130px] border border-gray-100"
                >
                  <View
                    className="w-10 h-10 rounded-lg items-center justify-center mb-2"
                    style={{ backgroundColor: stat.bgColor }}
                  >
                    <stat.icon size={20} color={stat.color} />
                  </View>
                  <Text className="text-xl font-bold text-gray-900 mb-1">
                    {stat.value}
                  </Text>
                  <Text className="text-gray-600 text-xs font-medium">
                    {stat.label}
                  </Text>
                </View>
              ))}
            </View>
          </ScrollView>
        </View>

        {/* Location */}
        <View className="mb-8">
          <View
            className={`${
              isRTL ? "flex-row-reverse" : "flex-row"
            } justify-between mb-4`}
          >
            <Text
              className={`text-lg font-bold text-gray-900 ${
                isRTL ? "text-right" : "text-left"
              }`}
            >
              {t("farmPreview.location")}
            </Text>
          </View>
          <View className="bg-white rounded-xl p-3 border border-gray-200">
            <AreaPreview farm={farm} />
          </View>
        </View>

        {/* Irrigation */}
        <View className="mb-8">
          <Text
            className={`text-lg font-bold text-gray-900 mb-4 ${
              isRTL ? "text-right" : "text-left"
            }`}
          >
            {t("farmPreview.irrigationSystem")}
          </Text>
          <View className="bg-white rounded-xl p-5 border border-gray-200">
            <View
              className={`${
                isRTL ? "flex-row-reverse" : "flex-row"
              } items-center mb-3`}
            >
              <View className="w-10 h-10 bg-blue-100 rounded-lg items-center justify-center">
                <Droplets size={20} color="#3B82F6" />
              </View>
              <View className="ml-3 mr-4 flex-1">
                <Text
                  className={`${
                    isRTL ? "text-right" : "text-left"
                  } text-base font-semibold text-gray-900`}
                >
                  {getIrrigationName(farm.irrigationId)}
                </Text>
                <Text
                  className={`${
                    isRTL ? "text-right" : "text-left"
                  } text-gray-500 text-xs mt-1`}
                >
                  {t("farmPreview.irrigationType")}
                </Text>
              </View>
            </View>
            {farm.irrigationDescription && (
              <View className="bg-gray-50 rounded-lg p-3 mt-2">
                <Text className="text-gray-700 text-sm leading-5">
                  {farm.irrigationDescription}
                </Text>
              </View>
            )}
          </View>
        </View>

        {/* Parcels & Crops */}
        <View className="mb-8">
          <View
            className={`${
              isRTL ? "flex-row-reverse" : "flex-row"
            } items-center justify-between mb-4`}
          >
            <Text className="text-lg font-bold text-gray-900">
              {t("farmPreview.title")}
            </Text>
            <View className="bg-green-100 px-2 py-1 rounded-full">
              <Text className="text-green-800 text-xs font-medium">
                {farm.parcels?.length || 0} {t("farmPreview.parcels")}
              </Text>
            </View>
          </View>

          {!farm.parcels || farm.parcels.length === 0 ? (
            <View className="bg-white rounded-xl p-6 items-center border border-gray-200">
              <View className="w-12 h-12 bg-gray-100 rounded-full items-center justify-center mb-3">
                <Sprout size={20} color="#9CA3AF" />
              </View>
              <Text className="text-gray-500 text-center font-medium">
                {t("farmPreview.noParcels")}
              </Text>
              <Text className="text-gray-400 text-center text-sm mt-1">
                {t("farmPreview.addParcelsHint")}
              </Text>
            </View>
          ) : (
            <View className="space-y-3">
              {farm.parcels.map((parcel: any, idx: number) => (
                <View
                  key={idx}
                  className="bg-white rounded-xl p-4 border border-green-500 border-l-4 border-x-green-500"
                >
                  <Text
                    className={`${
                      isRTL ? "text-right" : "text-left"
                    } text-base font-bold text-gray-900 mb-2`}
                  >
                    {t("farmPreview.parcel")} #{idx + 1}
                  </Text>

                  {parcel.cropParcels?.map(
                    (cropParcel: any, cropIdx: number) => (
                      <View
                        key={cropIdx}
                        className="bg-gray-50 rounded-lg p-3 mb-2"
                      >
                        <Text
                          className={`${
                            isRTL ? "text-right" : "text-left"
                          }  font-semibold text-gray-900 text-sm`}
                        >
                          {getCropName(cropParcel.cropId)}
                        </Text>
                        <Text
                          className={`${
                            isRTL ? "text-right" : "text-left"
                          } text-gray-500 text-xs`}
                        >
                          {t("farmPreview.currentCrop")}
                        </Text>
                        <View
                          className={`${
                            isRTL ? "flex-row-reverse" : "flex-row"
                          } gap-3 mt-2`}
                        >
                          <Text className="text-xs text-gray-500">
                            {t("farmPreview.plantingDate")}:{" "}
                            {formatDate(cropParcel.plantingDate)}
                          </Text>
                          <Text className="text-xs text-gray-500">
                            {t("farmPreview.harvestingDate")}:{" "}
                            {formatDate(cropParcel.harvestingDate)}
                          </Text>
                        </View>
                      </View>
                    )
                  )}
                </View>
              ))}
            </View>
          )}
        </View>
      </ScrollView>
    </View>
  );
}
