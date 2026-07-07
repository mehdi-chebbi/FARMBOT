import React, { useEffect, useState } from "react";
import {
  View,
  Text,
  Pressable,
  ActivityIndicator,
  I18nManager,
  ScrollView,
  TouchableOpacity,
  Image,
  Linking,
  Modal,
  Dimensions,
} from "react-native";
import axios from "axios";
import { Picker } from "@react-native-picker/picker";
import { useLocalSearchParams } from "expo-router";
import { BASE_URL } from "@env";
import { useTranslation } from "react-i18next";
import { 
  Brain, 
  Leaf, 
  ThumbsUp, 
  ThumbsDown, 
  File, 
  X, 
  Download,
  Image as ImageIcon,
  FileText
} from "lucide-react-native";
import { useAuth } from "@/context/AuthContext";

const { width: screenWidth } = Dimensions.get('window');

export default function Recommendation() {
  const { t, i18n } = useTranslation();
  const isRTL = I18nManager.isRTL || i18n.language === "ar";

  const { farmId } = useLocalSearchParams();

  const [diseasesCrops, setDiseasesCrops] = useState<any[]>([]);
  const [cropId, setCropId] = useState<string | null>(null);
  const [recommendation, setRecommendation] = useState<any>(null);
  const [selected, setSelected] = useState<any>({});
  const [loading, setLoading] = useState(false);
  const [aiLoading, setAiLoading] = useState(false);
  const [aiRecommendation, setAiRecommendation] = useState<any>(null);
  const [recoContent, setRecoContent] = useState(true);
  const [farm, setFarm] = useState<any>(null);
  const [userReaction, setUserReaction] = useState<
    "LIKE" | "DISLIKE" | "NOTHING"
  >("NOTHING");
  const [feedbackCounts, setFeedbackCounts] = useState({ LIKE: 0, DISLIKE: 0 });
  const [imageModalVisible, setImageModalVisible] = useState(false);
  const [selectedImage, setSelectedImage] = useState<string | null>(null);
  const { user } = useAuth();

  // Get farm data
  useEffect(() => {
    axios
      .get(`${BASE_URL}/farms/get-one/${farmId}`)
      .then((response) => {
        setFarm(response.data);
        if (response.data?.parcels?.length) {
          const firstCrop =
            response.data.parcels[0]?.cropParcels?.[0]?.cropId ?? null;
          setCropId(firstCrop);
        }
      })
      .catch((err) => console.error("Error fetching farm:", err));
  }, [farmId]);

  // Get disease crops for that cropId
  useEffect(() => {
    if (cropId) {
      axios
        .get(`${BASE_URL}/disease-crops/by-crop/${cropId}`)
        .then((res) => setDiseasesCrops(res.data))
        .catch((err) => console.error("Error fetching disease crops:", err));
    }
  }, [cropId]);

  const handleChange = (value: string) => {
    setSelected({ diseaseCropId: value });
    setRecommendation(null);
    setAiRecommendation(null);
    setUserReaction("NOTHING");
    setFeedbackCounts({ LIKE: 0, DISLIKE: 0 });
  };

  const handleSubmit = async () => {
    if (!selected?.diseaseCropId) return;

    setLoading(true);
    setRecommendation(null);
    setAiRecommendation(null);
    setUserReaction("NOTHING");
    setFeedbackCounts({ LIKE: 0, DISLIKE: 0 });

    try {
      const response = await axios.get(
        `${BASE_URL}/recommendations/by-disease-crop/${selected.diseaseCropId}`
      );

      const data = response.data;
      if (data[0]?.id) {
        setRecommendation(data);
        setRecoContent(true);
        fetchFeedbackCountsAndReaction(data[0].id);
      } else {
        setRecoContent(false);
        setRecommendation(null);
      }
    } catch (err) {
      console.error("Error fetching recommendation:", err);
      setRecoContent(false);
    } finally {
      setLoading(false);
    }
  };

  const handleReaction = async (reaction: "LIKE" | "DISLIKE" | "NOTHING") => {
    if (!recommendation?.[0]?.id) return;
    const recId = recommendation[0].id;

    let newReaction = reaction;
    if (userReaction === reaction) {
      newReaction = "NOTHING";
    }

    try {
      await axios.post(`${BASE_URL}/recommendation-feedbacks`, {
        userUserId: user.userId,
        recommendationId: recId,
        reaction: newReaction,
      });

      fetchFeedbackCountsAndReaction(recId);
    } catch (err) {
      console.error("Error submitting reaction:", err);
    }
  };

  const fetchFeedbackCountsAndReaction = async (recommendationId: string) => {
    try {
      // Counts
      const countsRes = await axios.get(
        `${BASE_URL}/recommendation-feedbacks/count/${recommendationId}`
      );
      const counts = { LIKE: 0, DISLIKE: 0 };
      countsRes.data.forEach(
        (item: any) => (counts[item.reaction] = item._count.reaction)
      );
      setFeedbackCounts(counts);

      // User reaction
      const userRes = await axios.get(
        `${BASE_URL}/recommendation-feedbacks/user/${recommendationId}?userId=${user.userId}`
      );
      setUserReaction(userRes.data?.reaction || "NOTHING");
    } catch (err) {
      console.error("Error fetching feedback data:", err);
    }
  };

  const handleAIRecommendation = async () => {
    if (!selected?.diseaseCropId) return;

    setAiLoading(true);
    setAiRecommendation(null);
    setRecommendation(null);
    setUserReaction("NOTHING");
    setFeedbackCounts({ LIKE: 0, DISLIKE: 0 });

    try {
      const selectedDisease = diseasesCrops.find(
        (elem) => elem.id === selected.diseaseCropId
      );

      if (!selectedDisease) return;

      let prompt = `Quelle est la meilleure substance active pour traiter la maladie ${selectedDisease?.Disease?.diseaseName}, en un seul mot, sans autre texte, au format JSON. 
Quelle est la concentration de cette substance active à utiliser en une seule valeur au format JSON. 
Ajouter l'unité de la concentration, au format JSON. 
Quel Volume en litres de la solution finale pour le traitement (bouilli), avec unité. 
Avec quelle fréquence il faut traiter. 
Quelle partie de la plante il faut traiter.`;
      let language = "";
      if (i18n.language === "ar") language = "Arabic";
      else if (i18n.language === "en") language = "English";
      else if (i18n.language === "fr") language = "French";

      const response = await axios.post(
        `${BASE_URL}/chatbot/message/${farm?.Conversation[0]?.conversationId}`,
        {
          text: prompt,
          language,
        }
      );

      try {
        const jsonResponse = JSON.parse(response.data.analysis);
        setAiRecommendation(jsonResponse);
      } catch (parseError) {
        const analysis = response.data.analysis;
        if (typeof analysis === "string") {
          try {
            const fallbackParsed = eval(`(${analysis})`);
            setAiRecommendation(fallbackParsed);
          } catch {
            setAiRecommendation(analysis);
          }
        } else {
          setAiRecommendation(
            "AI recommendation unavailable. Please try again later."
          );
        }
      }
    } catch (err) {
      console.error("Error fetching AI recommendation:", err);
    } finally {
      setAiLoading(false);
    }
  };

  const openFile = async (fileUrl: string) => {
    const fullUrl = `${BASE_URL}${fileUrl}`;
    const supported = await Linking.canOpenURL(fullUrl);
    
    if (supported) {
      await Linking.openURL(fullUrl);
    } else {
      console.error("Cannot open URL:", fullUrl);
    }
  };

  const openImagePreview = (imageUrl: string) => {
    const fullUrl = `${BASE_URL}${imageUrl}`;
    setSelectedImage(fullUrl);
    setImageModalVisible(true);
  };

  const getFileExtension = (filename: string) => {
    return filename.split('.').pop()?.toLowerCase() || '';
  };

  const renderFilePreview = () => {
    if (!recommendation?.[0]?.fileUrl) return null;

    const fileUrl = recommendation[0].fileUrl;
    const ext = getFileExtension(fileUrl);
    const fullUrl = `${BASE_URL}${fileUrl}`;

    // Image files
    if (['jpg', 'jpeg', 'png', 'gif', 'webp'].includes(ext)) {
      return (
        <View className="mt-6">
          <View className="flex-row items-center mb-3">
            <ImageIcon size={20} color="#6B7280" />
            <Text className={`text-gray-700 font-semibold ml-2 ${isRTL ? 'text-right' : ''}`}>
              {t("recommendation.attachment") || "Attachment"}
            </Text>
          </View>
          <TouchableOpacity 
            onPress={() => openImagePreview(fileUrl)}
            className="bg-white rounded-2xl p-4 border border-gray-200 shadow-sm"
          >
            <View className="flex-row items-center justify-between">
              <View className="flex-row items-center flex-1">
                <View className="bg-blue-50 p-3 rounded-xl">
                  <ImageIcon size={24} color="#3B82F6" />
                </View>
                <View className="ml-3 flex-1">
                  <Text className="text-gray-900 font-medium text-base">
                    {t("recommendation.image_file") || "Image File"}
                  </Text>
                  <Text className="text-gray-500 text-sm mt-1">
                    {t("recommendation.tap_to_view") || "Tap to view full image"}
                  </Text>
                </View>
              </View>
              <View className="bg-gray-100 p-2 rounded-lg">
                <Text className="text-gray-600 text-xs font-medium uppercase">
                  {ext}
                </Text>
              </View>
            </View>
            <Image 
              source={{ uri: fullUrl }}
              className="w-full h-48 rounded-xl mt-3"
              resizeMode="cover"
            />
          </TouchableOpacity>
        </View>
      );
    }

    // PDF files
    if (ext === 'pdf') {
      return (
        <View className="mt-6">
          <View className="flex-row items-center mb-3">
            <FileText size={20} color="#6B7280" />
            <Text className={`text-gray-700 font-semibold ml-2 ${isRTL ? 'text-right' : ''}`}>
              {t("recommendation.document") || "Document"}
            </Text>
          </View>
          <TouchableOpacity 
            onPress={() => openFile(fileUrl)}
            className="bg-white rounded-2xl p-5 border border-gray-200 shadow-sm"
          >
            <View className="flex-row items-center justify-between">
              <View className="flex-row items-center flex-1">
                <View className="bg-red-50 p-3 rounded-xl">
                  <FileText size={24} color="#DC2626" />
                </View>
                <View className="ml-3 flex-1">
                  <Text className="text-gray-900 font-medium text-base">
                    {t("recommendation.pdf_document") || "PDF Document"}
                  </Text>
                  <Text className="text-gray-500 text-sm mt-1">
                    {t("recommendation.tap_to_open") || "Tap to open PDF file"}
                  </Text>
                </View>
              </View>
              <View className="bg-red-100 p-2 rounded-lg">
                <Text className="text-red-700 text-xs font-medium uppercase">
                  PDF
                </Text>
              </View>
            </View>
            <View className="flex-row items-center mt-4 bg-red-50 rounded-lg p-3">
              <Download size={16} color="#DC2626" />
              <Text className="text-red-700 text-sm font-medium ml-2">
                {t("recommendation.open_pdf") || "Open PDF Document"}
              </Text>
            </View>
          </TouchableOpacity>
        </View>
      );
    }

    // Other files
    return (
      <View className="mt-6">
        <View className="flex-row items-center mb-3">
          <File size={20} color="#6B7280" />
          <Text className={`text-gray-700 font-semibold ml-2 ${isRTL ? 'text-right' : ''}`}>
            {t("recommendation.file") || "File"}
          </Text>
        </View>
        <TouchableOpacity 
          onPress={() => openFile(fileUrl)}
          className="bg-white rounded-2xl p-5 border border-gray-200 shadow-sm"
        >
          <View className="flex-row items-center justify-between">
            <View className="flex-row items-center flex-1">
              <View className="bg-blue-50 p-3 rounded-xl">
                <File size={24} color="#2563EB" />
              </View>
              <View className="ml-3 flex-1">
                <Text className="text-gray-900 font-medium text-base">
                  {t("recommendation.downloadable_file") || "Downloadable File"}
                </Text>
                <Text className="text-gray-500 text-sm mt-1">
                  {t("recommendation.tap_to_download") || "Tap to download file"}
                </Text>
              </View>
            </View>
            <View className="bg-blue-100 p-2 rounded-lg">
              <Text className="text-blue-700 text-xs font-medium uppercase">
                {ext}
              </Text>
            </View>
          </View>
          <View className="flex-row items-center mt-4 bg-blue-50 rounded-lg p-3">
            <Download size={16} color="#2563EB" />
            <Text className="text-blue-700 text-sm font-medium ml-2">
              {t("recommendation.download_file") || "Download File"}
            </Text>
          </View>
        </TouchableOpacity>
      </View>
    );
  };

  const isButtonDisabled = !selected?.diseaseCropId || loading || aiLoading;

  return (
    <ScrollView className="flex-1 bg-gray-50" showsVerticalScrollIndicator={false}>
      <View className="flex-1 p-5">
        {/* Header Section */}
        <View className="mb-8">
          <Text className="text-2xl font-bold text-gray-900 text-center mb-2">
            {t("recommendation.title") || "Treatment Recommendations"}
          </Text>
          <Text className="text-gray-600 text-center text-base">
            {t("recommendation.subtitle") || "Get expert recommendations for crop diseases"}
          </Text>
        </View>

        {/* Disease Picker */}
        <View className="mb-8">
          <View className="flex-row items-center mb-3">
            <View className="w-1.5 h-5 bg-[#00B050] rounded-full mr-2" />
            <Text
              className="text-base font-semibold text-gray-800"
              style={{ textAlign: isRTL ? "right" : "left" }}
            >
              {t("recommendation.disease")}
            </Text>
          </View>
          <View className="border-2 border-gray-200 rounded-2xl bg-white shadow-sm overflow-hidden">
            <Picker
              selectedValue={selected?.diseaseCropId}
              onValueChange={handleChange}
              style={{ 
                textAlign: isRTL ? "right" : "left",
                paddingHorizontal: 16,
              }}
              dropdownIconColor="#6B7280"
            >
              <Picker.Item 
                label={t("recommendation.select")} 
                value={null}
                color="#9CA3AF"
              />
              {diseasesCrops.map((elem, i) => (
                <Picker.Item
                  key={i}
                  label={elem?.Disease?.diseaseName}
                  value={elem.id}
                  color="#111827"
                />
              ))}
            </Picker>
          </View>
        </View>

        {/* Buttons Row */}
        <View
          className={`flex-row ${isRTL ? "flex-row-reverse" : "flex-row"} mb-8`}
          style={{ gap: 16 }}
        >
          {/* Regular Recommendation Button */}
          <Pressable
            onPress={handleSubmit}
            disabled={isButtonDisabled}
            className={`flex-1 py-4 rounded-xl shadow-lg ${
              isButtonDisabled ? "bg-gray-400" : "bg-[#00B050]"
            }`}
            style={{
              shadowColor: isButtonDisabled ? "#9CA3AF" : "#00B050",
              shadowOffset: { width: 0, height: 4 },
              shadowOpacity: isButtonDisabled ? 0 : 0.3,
              shadowRadius: 8,
              elevation: isButtonDisabled ? 0 : 4,
            }}
          >
            <View
              className={`flex-row ${
                isRTL ? "flex-row-reverse" : "flex-row"
              } justify-center items-center`}
            >
              <Leaf size={22} color="#FFFFFF" />
              <Text className="text-white font-semibold text-lg ml-3">
                {t("recommendation.click")}
              </Text>
            </View>
          </Pressable>

          {/* AI Recommendation Button */}
          <Pressable
            onPress={handleAIRecommendation}
            disabled={isButtonDisabled}
            className={`flex-1 py-4 rounded-xl shadow-lg ${
              isButtonDisabled ? "bg-gray-400" : "bg-purple-500"
            }`}
            style={{
              shadowColor: isButtonDisabled ? "#9CA3AF" : "#8B5CF6",
              shadowOffset: { width: 0, height: 4 },
              shadowOpacity: isButtonDisabled ? 0 : 0.3,
              shadowRadius: 8,
              elevation: isButtonDisabled ? 0 : 4,
            }}
          >
            <View
              className={`flex-row ${
                isRTL ? "flex-row-reverse" : "flex-row"
              } justify-center items-center`}
            >
              <Brain size={22} color="#FFFFFF" />
              <Text className="text-white font-semibold text-lg ml-3">
                {t("recommendation.ai_recommendation")}
              </Text>
            </View>
          </Pressable>
        </View>

        {/* Loading Spinner */}
        {(loading || aiLoading) && (
          <View className="items-center py-12">
            <ActivityIndicator size="large" color="#00B050" />
            <Text className="text-gray-600 mt-4 text-lg font-medium">
              {loading
                ? t("recommendation.loading")
                : t("recommendation.ai_loading")}
            </Text>
          </View>
        )}

        {/* Regular Recommendation Results */}
        {recommendation && (
          <View className="mt-2 mb-8">
            <View className="bg-white rounded-2xl shadow-sm border border-gray-100 overflow-hidden">
              {/* Header */}
              <View className="bg-[#00B050] px-6 py-4">
                <Text className="text-white text-xl font-bold text-center">
                  {t("recommendation.treatment_plan")}
                </Text>
              </View>

              {/* Content */}
              <View className="p-6 space-y-6">
                <EnhancedInfoCard
                  isRTL={isRTL}
                  label={t("recommendation.active_ingredient")}
                  value={recommendation[0]?.Substance?.substanceName}
                  icon="💊"
                  backgroundColor="bg-blue-50"
                  borderColor="border-blue-100"
                />

                <View
                  className="flex-row space-x-4"
                  style={{ flexDirection: isRTL ? "row-reverse" : "row" }}
                >
                  <EnhancedInfoCard
                    isRTL={isRTL}
                    label={t("recommendation.dose")}
                    value={recommendation[0]?.dose+ ' ' + recommendation[0]?.doseUnit}
                    icon="📊"
                    flex={1}
                    backgroundColor="bg-green-50"
                    borderColor="border-green-100"
                  />
                  <EnhancedInfoCard
                    isRTL={isRTL}
                    label={t("recommendation.frequence")}
                    value={recommendation[0]?.frequence}
                    icon="🔄"
                    flex={1}
                    backgroundColor="bg-purple-50"
                    borderColor="border-purple-100"
                  />
                </View>

                <EnhancedInfoCard
                  isRTL={isRTL}
                  label={t("recommendation.soil_management")}
                  value={recommendation[0]?.tasks}
                  icon="🌱"
                  backgroundColor="bg-amber-50"
                  borderColor="border-amber-100"
                />

                {/* Description Card */}
                <View className="bg-gradient-to-br from-blue-50 to-blue-100 rounded-2xl p-5 border border-blue-200">
                  <View
                    className="flex-row items-start mb-3 gap-3"
                    style={{ flexDirection: isRTL ? "row-reverse" : "row" }}
                  >
                    <View className="bg-blue-500 p-2 rounded-xl">
                      <Text className="text-white text-lg">📝</Text>
                    </View>
                    <Text
                      className={`font-bold text-blue-900 text-lg flex-1 ${
                        isRTL ? "text-right" : ""
                      }`}
                    >
                      {t("recommendation.description")}
                    </Text>
                  </View>
                  <Text className="text-blue-800 leading-7 text-justify text-base">
                    {recommendation[0]?.recommendationText}
                  </Text>
                </View>

                {/* File Preview Section */}
                {renderFilePreview()}

                {/* Reaction Section */}
                <View className="pt-6 border-t border-gray-200">
                  <Text
                    className="text-gray-700 font-semibold text-center mb-4 text-lg"
                    style={{ textAlign: isRTL ? "right" : "left" }}
                  >
                    {t("recommendation.was_helpful")}
                  </Text>
                  <View
                    className={`flex-row justify-center ${
                      isRTL ? "flex-row-reverse" : "flex-row"
                    }`}
                    style={{ gap: 24 }}
                  >
                    <TouchableOpacity
                      onPress={() => handleReaction("LIKE")}
                      className={`flex-row items-center px-8 py-4 rounded-2xl shadow-sm ${
                        userReaction === "LIKE" 
                          ? "bg-green-500 shadow-green-200" 
                          : "bg-gray-100 border border-gray-200"
                      }`}
                      style={{
                        shadowOffset: { width: 0, height: 4 },
                        shadowOpacity: userReaction === "LIKE" ? 0.3 : 0.1,
                        shadowRadius: 8,
                        elevation: userReaction === "LIKE" ? 6 : 2,
                      }}
                    >
                      <ThumbsUp
                        size={24}
                        color={userReaction === "LIKE" ? "#FFFFFF" : "#6B7280"}
                      />
                      <Text
                        className={`font-semibold text-lg ml-3 ${
                          userReaction === "LIKE"
                            ? "text-white"
                            : "text-gray-600"
                        }`}
                      >
                        {feedbackCounts.LIKE}
                      </Text>
                    </TouchableOpacity>

                    <TouchableOpacity
                      onPress={() => handleReaction("DISLIKE")}
                      className={`flex-row items-center px-8 py-4 rounded-2xl shadow-sm ${
                        userReaction === "DISLIKE"
                          ? "bg-red-500 shadow-red-200"
                          : "bg-gray-100 border border-gray-200"
                      }`}
                      style={{
                        shadowOffset: { width: 0, height: 4 },
                        shadowOpacity: userReaction === "DISLIKE" ? 0.3 : 0.1,
                        shadowRadius: 8,
                        elevation: userReaction === "DISLIKE" ? 6 : 2,
                      }}
                    >
                      <ThumbsDown
                        size={24}
                        color={
                          userReaction === "DISLIKE" ? "#FFFFFF" : "#6B7280"
                        }
                      />
                      <Text
                        className={`font-semibold text-lg ml-3 ${
                          userReaction === "DISLIKE"
                            ? "text-white"
                            : "text-gray-600"
                        }`}
                      >
                        {feedbackCounts.DISLIKE}
                      </Text>
                    </TouchableOpacity>
                  </View>
                </View>
              </View>
            </View>
          </View>
        )}

        {/* AI Recommendation Results */}
        {aiRecommendation && (
          <View className="mt-2 mb-8">
            <View className="bg-white rounded-3xl shadow-lg border border-gray-100 overflow-hidden">
              {/* Header */}
              <View className="bg-purple-500 px-6 py-4">
                <View
                  className={`flex-row ${
                    isRTL ? "flex-row-reverse" : "flex-row"
                  } items-center justify-center`}
                >
                  <Brain size={24} color="#FFFFFF" />
                  <Text className="text-white text-2xl font-bold ml-3">
                    {t("recommendation.ai_treatment_plan")}
                  </Text>
                </View>
                <Text className="text-purple-100 text-center mt-1">
                  {t("recommendation.ai_generated") || "AI-powered recommendations"}
                </Text>
              </View>

              {/* Content */}
              <View className="p-6 space-y-6">
                {typeof aiRecommendation === "object" ? (
                  // Structured JSON response
                  <>
                    <EnhancedInfoCard
                      isRTL={isRTL}
                      label={t("recommendation.active_ingredient")}
                      value={aiRecommendation.active_substance}
                      icon="💊"
                      backgroundColor="bg-blue-50"
                      borderColor="border-blue-100"
                    />

                    <View
                      className="flex-row space-x-4"
                      style={{ flexDirection: isRTL ? "row-reverse" : "row" }}
                    >
                      <EnhancedInfoCard
                        isRTL={isRTL}
                        label={t("recommendation.concentration")}
                        value={`${aiRecommendation.concentration} ${aiRecommendation.unit}`}
                        icon="📊"
                        flex={1}
                        backgroundColor="bg-green-50"
                        borderColor="border-green-100"
                      />
                      <EnhancedInfoCard
                        isRTL={isRTL}
                        label={t("recommendation.volume")}
                        value={aiRecommendation.volume}
                        icon="💧"
                        flex={1}
                        backgroundColor="bg-cyan-50"
                        borderColor="border-cyan-100"
                      />
                    </View>

                    <View
                      className="flex-row space-x-4"
                      style={{ flexDirection: isRTL ? "row-reverse" : "row" }}
                    >
                      <EnhancedInfoCard
                        isRTL={isRTL}
                        label={t("recommendation.frequence")}
                        value={aiRecommendation.frequency}
                        icon="🔄"
                        flex={1}
                        backgroundColor="bg-purple-50"
                        borderColor="border-purple-100"
                      />
                      <EnhancedInfoCard
                        isRTL={isRTL}
                        label={t("recommendation.plant_part")}
                        value={aiRecommendation.plant_part}
                        icon="🌿"
                        flex={1}
                        backgroundColor="bg-emerald-50"
                        borderColor="border-emerald-100"
                      />
                    </View>
                  </>
                ) : (
                  // Raw text response (fallback)
                  <View className="bg-gradient-to-br from-purple-50 to-purple-100 rounded-2xl p-5 border border-purple-200">
                    <View className="flex-row items-center mb-3">
                      <View className="bg-purple-500 p-2 rounded-xl mr-3">
                        <Brain size={20} color="#FFFFFF" />
                      </View>
                      <Text className="text-purple-900 font-bold text-lg">
                        AI Recommendation
                      </Text>
                    </View>
                    <Text className="text-black leading-7 text-justify text-base">
                      {aiRecommendation}
                    </Text>
                  </View>
                )}
              </View>
            </View>
          </View>
        )}

        {/* No Recommendation */}
        {!loading &&
          !aiLoading &&
          !recoContent &&
          !recommendation &&
          !aiRecommendation && (
            <View className="items-center justify-center py-16">
              <View className="bg-gradient-to-br from-blue-50 to-blue-100 border border-blue-200 rounded-3xl py-12 px-8 items-center max-w-sm">
                <View className="bg-blue-500 p-4 rounded-2xl mb-4">
                  <Text className="text-white text-3xl">💡</Text>
                </View>
                <Text className="font-bold text-blue-900 text-xl text-center mb-2">
                  {t("recommendation.no_reco_title")}
                </Text>
                <Text className="text-blue-700 text-center text-base leading-6">
                  {t("recommendation.no_reco_desc")}
                </Text>
              </View>
            </View>
          )}
      </View>

      {/* Image Preview Modal */}
      <Modal
        visible={imageModalVisible}
        transparent={true}
        animationType="fade"
        onRequestClose={() => setImageModalVisible(false)}
      >
        <View className="flex-1 bg-black/95 justify-center items-center">
          <TouchableOpacity 
            className="absolute top-14 right-6 z-10 bg-white/20 p-3 rounded-full"
            onPress={() => setImageModalVisible(false)}
          >
            <X size={28} color="#FFFFFF" />
          </TouchableOpacity>
          
          {selectedImage && (
            <Image 
              source={{ uri: selectedImage }}
              className="w-full h-3/4"
              resizeMode="contain"
            />
          )}
          
          <TouchableOpacity 
            className="mt-6 bg-white px-8 py-4 rounded-2xl shadow-lg"
            onPress={() => setImageModalVisible(false)}
            style={{
              shadowColor: "#000",
              shadowOffset: { width: 0, height: 4 },
              shadowOpacity: 0.3,
              shadowRadius: 8,
              elevation: 6,
            }}
          >
            <Text className="text-gray-800 font-semibold text-base">
              {t("recommendation.close") || "Close"}
            </Text>
          </TouchableOpacity>
        </View>
      </Modal>
    </ScrollView>
  );
}

// Enhanced Info Card Component
const EnhancedInfoCard = ({
  isRTL,
  label,
  value,
  icon,
  flex,
  backgroundColor = "bg-gray-50",
  borderColor = "border-gray-200",
}: {
  isRTL: boolean;
  label: string;
  value: string;
  icon: string;
  flex?: number;
  backgroundColor?: string;
  borderColor?: string;
}) => (
<View
    className="bg-gray-50 rounded-xl p-4 border border-gray-200"
    style={{ flex: flex }}
  >
    <View
      className="flex-row items-center mb-2 gap-2"
      style={{ flexDirection: isRTL ? "row-reverse" : "row" }}
    >
      <Text className="text-gray-600 text-base mr-2">{icon}</Text>
      <Text
        className={`font-semibold text-gray-700 text-sm flex-1 ${
          isRTL ? "text-right" : ""
        }`}
      >
        {label}
      </Text>
    </View>
    <Text
      className={`text-gray-900 text-base font-medium ${
        isRTL ? "text-right" : ""
      }`}
    >
      {value}
    </Text>
  </View>
);