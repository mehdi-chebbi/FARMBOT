import React, { useEffect, useState } from "react";
import {
  View,
  Text,
  ScrollView,
  TouchableOpacity,
  I18nManager,
  ActivityIndicator,
} from "react-native";
import { Bug, Goal, MoveLeft, MoveRight, AlertCircle } from "lucide-react-native";
import AsyncStorage from "@react-native-async-storage/async-storage";
import axios from "axios";
import { useAuth } from "@/context/AuthContext";
import { getMe } from "@/api/auth";
import { useRouter } from "expo-router";
import { BASE_URL } from "@env";
import { useTranslation } from "react-i18next";

const Configuration = () => {
  const { user, setUser } = useAuth();
  const router = useRouter();
  const { t, i18n } = useTranslation();
  const isRTL = I18nManager.isRTL || i18n.language === "ar";

  const [diseases, setDiseases] = useState<any[]>([]);
  const [goals, setGoals] = useState<any[]>([]);
  const [selectedDiseases, setSelectedDiseases] = useState<number[]>([]);
  const [selectedGoals, setSelectedGoals] = useState<number[]>([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState(false);

  useEffect(() => {
    const fetchData = async () => {
      setLoading(true);
      const rawFarms = JSON.parse(
        (await AsyncStorage.getItem("farms")) || "[]"
      );
      let cropId = rawFarms[0]?.parcels[0]?.cropId 
      console.log("raw",rawFarms[0].parcels[0].cropId);
      
      try {
        const [diseasesRes, goalsRes] = await Promise.all([
          axios.get(`${BASE_URL}/disease-crops/${cropId}`),
          axios.get(`${BASE_URL}/goals/get-all`),
        ]);
        setDiseases(Array.isArray(diseasesRes.data) ? diseasesRes.data : []);
        setGoals(Array.isArray(goalsRes.data) ? goalsRes.data : []);
        setError(false);
      } catch (err) {
        console.error("fetchData error:", err);
        setError(true);
      } finally {
        setLoading(false);
      }
    };
    fetchData();
  }, []);

  const toggleSelection = (id: number, type: "disease" | "goal") => {
    if (type === "disease") {
      setSelectedDiseases((prev) =>
        prev.includes(id) ? prev.filter((i) => i !== id) : [...prev, id]
      );
    } else {
      setSelectedGoals((prev) =>
        prev.includes(id) ? prev.filter((i) => i !== id) : [...prev, id]
      );
    }
  };

  const handleContinue = async () => {
    try {
      const token = await AsyncStorage.getItem("token");
      const profile = await AsyncStorage.getItem("profileSetup");

      if (profile) {
        const { fullName, selectedRole, organization } = JSON.parse(profile);
        if (!user.fullName) {
          await axios.patch(`${BASE_URL}/users/update-user/${user?.userId}`, {
            fullName: fullName || user?.fullName,
            role: selectedRole || user?.role,
            organization: organization || user?.organization,
          });
        }
      }

      const coordinates = JSON.parse(
        (await AsyncStorage.getItem("coordinates")) || "[]"
      );
      const rawFarms = JSON.parse(
        (await AsyncStorage.getItem("farms")) || "[]"
      );

      const farmsToSend = rawFarms.map((farm: any, index: number) => ({
        farmName: farm.farmName || `Farm ${index + 1}`,
        farmDescription: farm.description || "No description",
        farmArea: farm.totalHectares || "0",
        irrigationId: farm.irrigationType,
        smartIrregation: Boolean(farm.irrigationDescription),
        latitude: coordinates[0]?.[0]?.toString() || "0",
        longitude: coordinates[0]?.[1]?.toString() || "0",
        coordinates: JSON.stringify(coordinates),
        mapLink: "",
        parcels: [
          {
            cropParcels: (farm.parcels || []).map((p: any) => ({
              cropId: Number(p.cropId),
              plantingDate: p.plantingDate
                ? new Date(p.plantingDate).toISOString()
                : new Date().toISOString(),
              harvestingDate: p.harvestingDate
                ? new Date(p.harvestingDate).toISOString()
                : null,
            })),
          },
        ],
      }));

      console.log("farmsToSend", farmsToSend);

      const farmsData = await axios.post(
        `${BASE_URL}/farms/create-many`,
        farmsToSend,
        { headers: { Authorization: `Bearer ${token}` } }
      );

      if (farmsData.status === 201) {
        await AsyncStorage.multiRemove(["farms", "profileSetup", "coordinates"]);
        setUser(await getMe());
      }
    } catch (error) {
      console.error("handleContinue error:", error);
    }
  };

  const handleGoBack = () => router.back();

  return (
    <View className="flex-1 bg-white rounded-xl p-4">
      {loading ? (
        <View className="flex-1 items-center justify-center">
          <ActivityIndicator size="large" color="#2563eb" />
          <Text className="text-gray-600 mt-3">{t("loading", "Loading...")}</Text>
        </View>
      ) : error ? (
        <View className="flex-1 items-center justify-center">
          <AlertCircle size={40} color="red" />
          <Text className="text-red-600 mt-2">
            {t("error.fetchFailed", "Failed to load configuration")}
          </Text>
          <TouchableOpacity
            onPress={() => router.back()}
            className="mt-4 bg-gray-200 px-4 py-2 rounded-lg"
          >
            <Text className="text-gray-800">{t("goBack", "Go Back")}</Text>
          </TouchableOpacity>
        </View>
      ) : (
        <>
          <ScrollView contentContainerStyle={{ paddingBottom: 120 }}>
            {/* Header */}
            <View className="mb-6">
              <Text
                className={`text-lg font-bold text-gray-900 mb-2 ${
                  isRTL ? "text-right" : "text-left"
                }`}
              >
                {t("configurationPage.title")}
              </Text>
              <Text
                className={`text-sm text-gray-700 ${
                  isRTL ? "text-right" : "text-left"
                }`}
              >
                {t("configurationPage.description")}
              </Text>
            </View>

            {/* Diseases */}
            <View className="bg-gray-50 p-3 border border-gray-200 rounded-xl mb-5">
              <View
                className={`items-center mb-3 ${
                  isRTL ? "flex-row-reverse" : "flex-row"
                }`}
              >
                <Bug size={20} />
                <Text className="text-sm font-semibold ml-2">
                  {t("configurationPage.commonDiseases", "Common Diseases Faced")}
                </Text>
              </View>

              {diseases.length === 0 ? (
                <Text className="text-gray-500 text-sm">
                  {t("noDiseases", "No diseases available")}
                </Text>
              ) : (
                <View
                  className={`flex-row flex-wrap ${
                    isRTL ? "flex-row-reverse" : ""
                  }`}
                >
                  {diseases.map((disease) => {
                    const isSelected = selectedDiseases.includes(disease.diseaseId);
                    return (
                      <TouchableOpacity
                        key={disease.diseaseId}
                        className={`flex-row items-center justify-center rounded-lg px-3 py-2 m-1 w-[30%] ${
                          isSelected
                            ? "bg-green-200 border-green-600"
                            : "bg-white border border-gray-200"
                        }`}
                        onPress={() => toggleSelection(disease.diseaseId, "disease")}
                      >
                        <Text
                          className={`text-xs font-medium ${
                            isSelected ? "text-green-800" : "text-gray-700"
                          }`}
                        >
                          {disease.diseaseName}
                        </Text>
                      </TouchableOpacity>
                    );
                  })}
                </View>
              )}
            </View>

            {/* Goals */}
            {/* <View className="bg-gray-50 p-3 border border-gray-200 rounded-xl mb-5">
              <View
                className={`items-center mb-3 ${
                  isRTL ? "flex-row-reverse" : "flex-row"
                }`}
              >
                <Goal size={20} />
                <Text className="text-sm font-semibold ml-2">
                  {t("configurationPage.farmGoals", "Farm Goals")}
                </Text>
              </View>

              {goals.length === 0 ? (
                <Text className="text-gray-500 text-sm">
                  {t("noGoals", "No goals available")}
                </Text>
              ) : (
                <View
                  className={`flex-row flex-wrap ${
                    isRTL ? "flex-row-reverse" : ""
                  }`}
                >
                  {goals.map((goal) => {
                    const isSelected = selectedGoals.includes(goal.goalId);
                    return (
                      <TouchableOpacity
                        key={goal.goalId}
                        className={`flex-row items-center justify-center rounded-lg px-3 py-2 m-1 w-[30%] ${
                          isSelected
                            ? "bg-green-200 border-green-600"
                            : "bg-white border border-gray-200"
                        }`}
                        onPress={() => toggleSelection(goal.goalId, "goal")}
                      >
                        <Text
                          className={`text-xs font-medium ${
                            isSelected ? "text-green-800" : "text-gray-700"
                          }`}
                        >
                          {goal.goalName}
                        </Text>
                      </TouchableOpacity>
                    );
                  })}
                </View>
              )}
            </View> */}
          </ScrollView>

          {/* Footer */}
          <View
            className={`gap-3 p-4 absolute bottom-0 left-0 right-0 bg-white border-t border-gray-200 ${
              isRTL ? "flex-row-reverse" : "flex-row"
            }`}
          >
            <TouchableOpacity
              className={`flex-1 ${
                isRTL ? "flex-row-reverse" : "flex-row"
              } items-center justify-center bg-gray-200 py-3 rounded-lg`}
              onPress={handleGoBack}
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
              onPress={handleContinue}
            >
              <Text className="text-white mr-2">{t("configurationPage.continue")}</Text>
              {isRTL ? (
                <MoveLeft color="white" size={20} />
              ) : (
                <MoveRight color="white" size={20} />
              )}
            </TouchableOpacity>
          </View>
        </>
      )}
    </View>
  );
};

export default Configuration;
