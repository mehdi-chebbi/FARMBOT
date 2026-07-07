import React, { useContext, useEffect, useState } from "react";
import {
  View,
  Text,
  TouchableOpacity,
  ScrollView,
  I18nManager,
  ActivityIndicator,
} from "react-native";
import { useLocalSearchParams } from "expo-router";
import axios from "axios";
import { WheatherContext } from "@/app/(home)/_layout";
import { BASE_URL } from "@env";
import ParcelPreview from "./ParcelPreview";
import { useTranslation } from "react-i18next";
import {
  ChartColumn,
  Sprout,
  Droplets,
  Calendar,
  CheckCircle,
  AlertTriangle,
  Leaf,
  Check,
  X,
  Brain,
  ThumbsUp,
  ThumbsDown,
} from "lucide-react-native";

export default function PredictionPage() {
  const { currentWeatherData } = useContext(WheatherContext);
  const { t, i18n } = useTranslation();
  const isRTL = I18nManager.isRTL || i18n.language === "ar";
  const [selected, setSelected] = useState<any>({ irrigation: false });
  const { farmId } = useLocalSearchParams();
  const [farm, setFarm] = useState<any>();
  const [diseaseId, setDiseaseId] = useState<number | null>(null);
  const [diseaseCrop, setDiseaseCrop] = useState<any>(null);
  const [diseaseContent, setDiseaseContent] = useState<any>(true);
  const [loading, setLoading] = useState(false);
  const [aiLoading, setAiLoading] = useState(false);
  const [aiPrediction, setAiPrediction] = useState<any>(null);
  const [farmLoading, setFarmLoading] = useState(true);
  const [aiFeedback, setAiFeedback] = useState<"LIKE" | "DISLIKE" | "NOTHING">(
    "NOTHING"
  );
  const [diseaseFeedback, setDiseaseFeedback] = useState<
    "LIKE" | "DISLIKE" | "NOTHING"
  >("NOTHING");

  useEffect(() => {
    const fetchFarm = async () => {
      try {
        setFarmLoading(true);
        const response = await axios.get(`${BASE_URL}/farms/get-one/${farmId}`);
        setFarm(response.data);
      } catch (error) {
        console.error("Error loading farm:", error);
      } finally {
        setFarmLoading(false);
      }
    };

    fetchFarm();
  }, [farmId]);

  const handleChange = (name: string, value: any) => {
    setSelected({ ...selected, [name]: value });
  };

  const handleSubmit = async () => {
    if (!selected?.stage || selected?.irrigation === undefined) return;

    setLoading(true);
    setDiseaseCrop(null);
    setDiseaseFeedback(null); // Reset feedback when new prediction is made
    try {
      const aux = {
        ...selected,
        temperature: +currentWeatherData.temp,
        humidity: +currentWeatherData.humidity,
        parcelId: farm?.parcels[0]?.parcelId,
      };

      const response = await axios.post(`${BASE_URL}/predictions`, aux);
      console.log("ggg", response.data, "<<<");
      if (response.data.diseaseCrop) {
        console.log(">>>", response.data.diseaseCrop, "<<<");
        setDiseaseCrop(response.data.diseaseCrop);
        setDiseaseId(response.data.predictionId);
        setDiseaseContent(true);
      } else if (!response.data.id && response.status == 201) {
        setDiseaseContent(false);
        setDiseaseCrop(null);
      }
    } catch (err) {
      console.error("Prediction error:", err);
    } finally {
      setLoading(false);
    }
  };

  const handleAIPrediction = async () => {
    if (!selected?.stage || selected?.irrigation === undefined) return;

    setAiLoading(true);
    setAiPrediction(null);
    setAiFeedback(null); // Reset feedback when new prediction is made
    console.log("hi", farm.parcels[0].cropParcels[0]?.harvestingDate);

    let auxData = {
      crop_type: farm.parcels[0].cropParcels[0]?.crop.cropName,

      growth_stage: selected.stage,

      air_temperature: currentWeatherData.temp,

      humidity: `${currentWeatherData.humidity}`,

      planting_date: farm?.parcels[0]?.cropParcels[0]?.plantingDate
        ? farm.parcels[0].cropParcels[0]?.plantingDate.slice(0, 10)
        : null,

      harvesting_date: farm?.parcels[0]?.cropParcels[0]?.harvestingDate
        ? farm.parcels[0].cropParcels[0]?.harvestingDate.slice(0, 10)
        : null,

      area_hectares: farm.farmArea,

      irrigation_type: farm?.irrigation?.irrigationName || "N/A",
    };

    console.log("hello", auxData);

    try {
      const response = await axios.post(`${BASE_URL}/predictions/ai`, auxData);
      setAiPrediction(response.data.explanation);
    } catch (err) {
      console.error("AI Prediction error:", err);
    } finally {
      setAiLoading(false);
    }
  };

  const handleFeedback = async (
    type: "LIKE" | "DISLIKE" | "NOTHING",
    predictionType: "ai" | "disease"
  ) => {
    let newReaction = type;
    if (diseaseFeedback === type) {
      newReaction = "NOTHING";
    }
    // Set local state first for immediate UI feedback
    if (predictionType === "ai") {
      setAiFeedback(newReaction);
    } else {
      setDiseaseFeedback(newReaction);
    }

    // Here you can send the feedback to your backend
    try {
      if (predictionType === "disease") {
        await axios.patch(`${BASE_URL}/predictions/${diseaseId}/reaction`, {
          reaction: type,
        });
      }
      console.log(`Feedback ${type} sent for ${predictionType} prediction`);
    } catch (error) {
      console.error("Error sending feedback:", error);
    }
  };

  const isDisabled =
    !selected?.stage ||
    selected?.irrigation === undefined ||
    loading ||
    aiLoading;

  // Stage configuration with icons and colors
  const stages = [
    {
      key: "init",
      label: t("prediction.init"),
      icon: Sprout,
      color: "#10B981",
      borderColor: "border-green-500",
      bgColor: "bg-green-50",
      textColor: "text-green-700",
    },
    {
      key: "grow",
      label: t("prediction.grow"),
      icon: Leaf,
      color: "#3B82F6",
      borderColor: "border-blue-500",
      bgColor: "bg-blue-50",
      textColor: "text-blue-700",
    },
    {
      key: "harvest",
      label: t("prediction.harvest"),
      icon: Calendar,
      color: "#F59E0B",
      borderColor: "border-yellow-500",
      bgColor: "bg-yellow-50",
      textColor: "text-yellow-700",
    },
    {
      key: "late",
      label: t("prediction.late"),
      icon: AlertTriangle,
      color: "#EF4444",
      borderColor: "border-red-500",
      bgColor: "bg-red-50",
      textColor: "text-red-700",
    },
  ];

  // Irrigation options with better labels and icons
  const irrigationOptions = [
    {
      value: true,
      label: t("true"),
      description: t("prediction.irrigated"),
      icon: Check,
      color: "#10B981",
      bgColor: "bg-green-50",
      borderColor: "border-green-200",
      selectedBgColor: "bg-green-500",
    },
    {
      value: false,
      label: t("false"),
      description: t("prediction.notIrrigated"),
      icon: X,
      color: "#EF4444",
      bgColor: "bg-red-50",
      borderColor: "border-red-200",
      selectedBgColor: "bg-red-500",
    },
  ];

  // Loading state for farm data
  if (farmLoading) {
    return (
      <View className="flex-1 bg-gradient-to-b from-blue-50 to-white justify-center items-center">
        <View className="items-center">
          <View className="w-16 h-16 bg-blue-100 rounded-full items-center justify-center mb-4">
            <ChartColumn size={32} color="#3B82F6" />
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
      <ScrollView
        className="flex-1"
        contentContainerStyle={{ flexGrow: 1, paddingBottom: 30 }}
      >
        <View className="p-6">
          <View className="mb-8">
            <ParcelPreview farm={farm} />
          </View>

          <View className="mb-8">
            <View
              className={`flex-row ${
                isRTL ? "flex-row-reverse" : "flex-row"
              } items-center mb-4`}
            >
              <View className="w-8 h-8 bg-purple-100 rounded-lg items-center justify-center">
                <Calendar size={16} color="#8B5CF6" />
              </View>
              <Text
                className={`text-lg font-bold text-gray-900 ${
                  isRTL ? "mr-3" : "ml-3"
                }`}
              >
                {t("prediction.stage")}
              </Text>
            </View>

            <View
              className={`${
                isRTL ? "flex-row-reverse" : "flex-row"
              } flex-wrap justify-between`}
              style={{ gap: 12 }}
            >
              {stages.map((stage) => {
                const IconComponent = stage.icon;
                const isSelected = selected?.stage === stage.key;
                return (
                  <TouchableOpacity
                    key={stage.key}
                    onPress={() => handleChange("stage", stage.key)}
                    className={`rounded-xl p-4 border-2 min-w-[48%] ${
                      isSelected
                        ? `${stage.borderColor} ${stage.bgColor}`
                        : "border-gray-200 bg-white"
                    }`}
                    style={{
                      shadowColor: isSelected ? stage.color : "#000",
                      shadowOffset: { width: 0, height: 2 },
                      shadowOpacity: isSelected ? 0.1 : 0.05,
                      shadowRadius: 4,
                      elevation: isSelected ? 3 : 1,
                    }}
                  >
                    <View
                      className={`${
                        isRTL ? "flex-row-reverse" : "flex-row"
                      } items-center justify-between`}
                    >
                      <View
                        className={`${
                          isRTL ? "flex-row-reverse" : "flex-row"
                        } items-center flex-1`}
                      >
                        <View
                          className="w-8 h-8 rounded-full items-center justify-center"
                          style={{
                            backgroundColor: isSelected
                              ? stage.color
                              : "#F3F4F6",
                          }}
                        >
                          <IconComponent
                            size={16}
                            color={isSelected ? "#FFFFFF" : stage.color}
                          />
                        </View>
                        <Text
                          className={`font-semibold text-sm ${
                            isRTL ? "text-right mr-3" : "ml-2"
                          } flex-1 ${
                            isSelected ? stage.textColor : "text-gray-900"
                          }`}
                        >
                          {stage.label}
                        </Text>
                      </View>
                      {isSelected && (
                        <CheckCircle size={16} color={stage.color} />
                      )}
                    </View>
                  </TouchableOpacity>
                );
              })}
            </View>
          </View>

          <View className="mb-8">
            <View
              className={`${
                isRTL ? "flex-row-reverse" : "flex-row"
              } items-center mb-4`}
            >
              <View className="w-8 h-8 bg-blue-100 rounded-lg items-center justify-center">
                <Droplets size={16} color="#3B82F6" />
              </View>
              <Text
                className={`text-lg font-bold text-gray-900 ${
                  isRTL ? "mr-3" : "ml-3"
                }`}
              >
                {t("prediction.irrigation")}
              </Text>
            </View>

            <View
              className={`${
                isRTL ? "flex-row-reverse" : "flex-row"
              } justify-between`}
              style={{ gap: 12 }}
            >
              {irrigationOptions.map((option) => {
                const IconComponent = option.icon;
                const isSelected = selected?.irrigation === option.value;
                return (
                  <TouchableOpacity
                    key={String(option.value)}
                    onPress={() => handleChange("irrigation", option.value)}
                    className={`flex-1 rounded-xl p-4 border-2 ${
                      isSelected
                        ? `${option.borderColor} ${option.bgColor} border-2`
                        : "border-gray-200 bg-white"
                    }`}
                    style={{
                      borderLeftColor: isSelected ? option.color : "#D1D5DB",
                      borderLeftWidth: isSelected ? 4 : 2,
                      shadowColor: isSelected ? option.color : "#000",
                      shadowOffset: { width: 0, height: 2 },
                      shadowOpacity: isSelected ? 0.1 : 0.05,
                      shadowRadius: 4,
                      elevation: isSelected ? 3 : 1,
                    }}
                  >
                    <View
                      className={`${
                        isRTL ? "flex-row-reverse" : "flex-row"
                      } items-center justify-between`}
                    >
                      <View
                        className={`${
                          isRTL ? "flex-row-reverse" : "flex-row"
                        } items-center flex-1`}
                      >
                        <View
                          className="w-10 h-10 rounded-full items-center justify-center"
                          style={{
                            backgroundColor: isSelected
                              ? option.color
                              : "#F3F4F6",
                            marginRight: isRTL ? 0 : 8,
                            marginLeft: isRTL ? 8 : 0,
                          }}
                        >
                          <IconComponent
                            size={20}
                            color={isSelected ? "#FFFFFF" : option.color}
                          />
                        </View>
                        <View className="flex-1 mx-2">
                          <Text
                            className={`font-bold text-lg ${
                              isRTL ? "text-right" : "text-left"
                            } ${
                              isSelected
                                ? option.value
                                  ? "text-green-700"
                                  : "text-red-700"
                                : "text-gray-900"
                            }`}
                          >
                            {option.label}
                          </Text>
                          <Text
                            className={`text-sm ${
                              isRTL ? "text-right" : "text-left"
                            } ${
                              isSelected ? "text-gray-600" : "text-gray-500"
                            }`}
                          >
                            {option.description}
                          </Text>
                        </View>
                      </View>
                    </View>
                  </TouchableOpacity>
                );
              })}
            </View>
          </View>

          {/* Two buttons in the same line */}
          <View
            className={`flex-row ${
              isRTL ? "flex-row-reverse" : "flex-row"
            } mt-4`}
            style={{ gap: 12 }}
          >
            {/* Existing Check Button */}
            <TouchableOpacity
              disabled={isDisabled}
              onPress={handleSubmit}
              className={`flex-1 py-4 rounded-xl shadow-lg ${
                isDisabled ? "bg-gray-400" : "bg-[#00B050]"
              }`}
              style={{
                shadowColor: isDisabled ? "#9CA3AF" : "#3B82F6",
                shadowOffset: { width: 0, height: 4 },
                shadowOpacity: isDisabled ? 0 : 0.3,
                shadowRadius: 8,
                elevation: isDisabled ? 0 : 4,
              }}
            >
              {loading ? (
                <ActivityIndicator color="#fff" size="small" />
              ) : (
                <View
                  className={`flex-row ${
                    isRTL ? "flex-row-reverse" : "flex-row"
                  } justify-center items-center`}
                >
                  <Leaf size={20} color="#FFFFFF" />
                  <Text className="text-white font-bold text-lg ml-2">
                    {t("prediction.click")}
                  </Text>
                </View>
              )}
            </TouchableOpacity>

            {/* New AI Prediction Button */}
            <TouchableOpacity
              disabled={isDisabled}
              onPress={handleAIPrediction}
              className={`flex-1 py-4 rounded-xl shadow-lg ${
                isDisabled ? "bg-gray-400" : "bg-purple-500"
              }`}
              style={{
                shadowColor: isDisabled ? "#9CA3AF" : "#8B5CF6",
                shadowOffset: { width: 0, height: 4 },
                shadowOpacity: isDisabled ? 0 : 0.3,
                shadowRadius: 8,
                elevation: isDisabled ? 0 : 4,
              }}
            >
              {aiLoading ? (
                <ActivityIndicator color="#fff" size="small" />
              ) : (
                <View
                  className={`flex-row ${
                    isRTL ? "flex-row-reverse" : "flex-row"
                  } justify-center items-center`}
                >
                  <Brain size={20} color="#FFFFFF" />
                  <Text className="text-white font-bold text-lg ml-2">
                    {t("prediction.aiButton")}
                  </Text>
                </View>
              )}
            </TouchableOpacity>
          </View>

          {/* AI Prediction Results Section */}
          {aiPrediction && (
            <View className="mt-8">
              <View
                className="bg-white rounded-2xl p-6 border-l-4 border-purple-500 shadow-sm"
                style={{
                  shadowColor: "#000",
                  shadowOffset: { width: 0, height: 2 },
                  shadowOpacity: 0.1,
                  shadowRadius: 6,
                  elevation: 3,
                }}
              >
                <View
                  className={`flex-row ${
                    isRTL ? "flex-row-reverse" : "flex-row"
                  } items-center mb-4`}
                >
                  <View className="w-12 h-12 bg-purple-100 rounded-full items-center justify-center">
                    <Brain size={24} color="#8B5CF6" />
                  </View>
                  <View className={`${isRTL ? "mr-4" : "ml-4"}`}>
                    <Text
                      className={`text-lg font-bold text-purple-700 ${
                        isRTL ? "text-right" : "text-left"
                      }`}
                    >
                      {t("prediction.aiResultsTitle")}
                    </Text>
                    <Text
                      className={`text-purple-600 text-sm ${
                        isRTL ? "text-right" : "text-left"
                      }`}
                    >
                      {t("prediction.aiResultsSubtitle")}
                    </Text>
                  </View>
                </View>

                <View className="bg-purple-50 rounded-xl p-4 border border-purple-200 mb-4">
                  <Text
                    className={`text-gray-800 font-medium ${
                      isRTL ? "text-right" : "text-left"
                    }`}
                  >
                    {aiPrediction}
                  </Text>
                </View>

                <View
                  className={`flex-row ${
                    isRTL ? "flex-row-reverse" : "flex-row"
                  } justify-end items-center space-x-3 ${
                    isRTL ? "space-x-reverse" : ""
                  }`}
                >
                  <View
                    className={`flex-row ${
                      isRTL ? "flex-row-reverse" : "flex-row"
                    } space-x-2 ${isRTL ? "space-x-reverse" : ""}`}
                  >
                    <TouchableOpacity
                      onPress={() => handleFeedback("LIKE", "ai")}
                      className={`p-2 rounded-full ${
                        aiFeedback === "LIKE" ? "bg-green-100" : "bg-gray-100"
                      }`}
                    >
                      <ThumbsUp
                        size={20}
                        color={aiFeedback === "LIKE" ? "#10B981" : "#6B7280"}
                        fill={aiFeedback === "LIKE" ? "#10B981" : "none"}
                      />
                    </TouchableOpacity>
                    <TouchableOpacity
                      onPress={() => handleFeedback("DISLIKE", "ai")}
                      className={`p-2 rounded-full ${
                        aiFeedback === "DISLIKE" ? "bg-red-100" : "bg-gray-100"
                      }`}
                    >
                      <ThumbsDown
                        size={20}
                        color={aiFeedback === "DISLIKE" ? "#EF4444" : "#6B7280"}
                        fill={aiFeedback === "DISLIKE" ? "#EF4444" : "none"}
                      />
                    </TouchableOpacity>
                  </View>
                </View>
              </View>
            </View>
          )}

          {/* Results Section */}
          {(diseaseCrop || !diseaseContent) && (
            <View className="mt-8">
              {diseaseCrop ? (
                <View
                  className="bg-white rounded-2xl p-6 border-l-4 border-red-500 shadow-sm"
                  style={{
                    shadowColor: "#000",
                    shadowOffset: { width: 0, height: 2 },
                    shadowOpacity: 0.1,
                    shadowRadius: 6,
                    elevation: 3,
                  }}
                >
                  <View
                    className={`flex-row ${
                      isRTL ? "flex-row-reverse" : "flex-row"
                    } items-center mb-4`}
                  >
                    <View className="w-12 h-12 bg-red-100 rounded-full items-center justify-center">
                      <AlertTriangle size={24} color="#EF4444" />
                    </View>
                    <View className={`${isRTL ? "mr-4" : "ml-4"}`}>
                      <Text
                        className={`text-lg font-bold text-red-700 ${
                          isRTL ? "text-right" : "text-left"
                        }`}
                      >
                        {t("prediction.diseaseDetected")}
                      </Text>
                      <Text
                        className={`text-red-600 text-sm ${
                          isRTL ? "text-right" : "text-left"
                        }`}
                      >
                        {t("prediction.actionRequired")}
                      </Text>
                    </View>
                  </View>

                  <View className="bg-red-50 rounded-xl p-4 border border-red-200 mb-4">
                    <Text
                      className={`text-gray-800 font-medium mb-2 ${
                        isRTL ? "text-right" : "text-left"
                      }`}
                    >
                      {t("prediction.diseaseInCrop")}
                    </Text>
                    <Text
                      className={`text-lg font-bold text-red-700 ${
                        isRTL ? "text-right" : "text-left"
                      }`}
                    >
                      {diseaseCrop.Disease?.diseaseName}
                    </Text>
                    <Text
                      className={`text-md text-red-700 ${
                        isRTL ? "text-right" : "text-left"
                      }`}
                    >
                      {diseaseCrop.Disease?.diseaseDescription}
                    </Text>
                  </View>

                  {/* LIKE/DISLIKE Buttons for Disease Prediction */}
                  <View
                    className={`flex-row ${
                      isRTL ? "flex-row-reverse" : "flex-row"
                    } justify-end items-center space-x-3 ${
                      isRTL ? "space-x-reverse" : ""
                    }`}
                  >
                    <View
                      className={`flex-row ${
                        isRTL ? "flex-row-reverse" : "flex-row"
                      } space-x-2 ${isRTL ? "space-x-reverse" : ""}`}
                    >
                      <TouchableOpacity
                        onPress={() => handleFeedback("LIKE", "disease")}
                        className={`p-2 rounded-full ${
                          diseaseFeedback === "LIKE"
                            ? "bg-green-100"
                            : "bg-gray-100"
                        }`}
                      >
                        <ThumbsUp
                          size={20}
                          color={
                            diseaseFeedback === "LIKE" ? "#10B981" : "#6B7280"
                          }
                          fill={diseaseFeedback === "LIKE" ? "#10B981" : "none"}
                        />
                      </TouchableOpacity>
                      <TouchableOpacity
                        onPress={() => handleFeedback("DISLIKE", "disease")}
                        className={`p-2 rounded-full ${
                          diseaseFeedback === "DISLIKE"
                            ? "bg-red-100"
                            : "bg-gray-100"
                        }
                        }`}
                      >
                        <ThumbsDown
                          size={20}
                          color={
                            diseaseFeedback === "DISLIKE"
                              ? "#EF4444"
                              : "#6B7280"
                          }
                          fill={
                            diseaseFeedback === "DISLIKE" ? "#EF4444" : "none"
                          }
                        />
                      </TouchableOpacity>
                    </View>
                  </View>
                </View>
              ) : (
                <View
                  className="bg-white rounded-2xl p-6 border-l-4 border-green-500 shadow-sm"
                  style={{
                    shadowColor: "#000",
                    shadowOffset: { width: 0, height: 2 },
                    shadowOpacity: 0.1,
                    shadowRadius: 6,
                    elevation: 3,
                  }}
                >
                  <View
                    className={`flex-row ${
                      isRTL ? "flex-row-reverse" : "flex-row"
                    } items-center mb-4`}
                  >
                    <View className="w-12 h-12 bg-green-100 rounded-full items-center justify-center">
                      <CheckCircle size={24} color="#10B981" />
                    </View>
                    <View className={`${isRTL ? "mr-4" : "ml-4"}`}>
                      <Text
                        className={`text-lg font-bold text-green-700 ${
                          isRTL ? "text-right" : "text-left"
                        }`}
                      >
                        {t("prediction.noDiseaseDetected")}
                      </Text>
                      <Text
                        className={`text-green-600 text-sm ${
                          isRTL ? "text-right" : "text-left"
                        }`}
                      >
                        {t("prediction.healthyCrop")}
                      </Text>
                    </View>
                  </View>

                  <View className="bg-green-50 rounded-xl p-4 border border-green-200 mb-4">
                    <Text
                      className={`text-gray-800 font-medium ${
                        isRTL ? "text-right" : "text-left"
                      }`}
                    >
                      {t("prediction.goodCondition")}
                    </Text>
                  </View>
                </View>
              )}
            </View>
          )}
        </View>
      </ScrollView>
    </View>
  );
}
