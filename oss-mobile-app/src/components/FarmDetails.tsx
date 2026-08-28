import React, { useState, useEffect } from "react";
import {
  View,
  Text,
  TextInput,
  TouchableOpacity,
  Alert,
  KeyboardAvoidingView,
  Platform,
  I18nManager,
} from "react-native";
import {
  Database,
  LandPlot,
  Droplets,
  MoveLeft,
  MoveRight,
} from "lucide-react-native";
import AsyncStorage from "@react-native-async-storage/async-storage";
import { useRouter } from "expo-router";
import { Picker } from "@react-native-picker/picker";
import { KeyboardAwareScrollView } from "react-native-keyboard-aware-scroll-view";
import { BASE_URL } from "@env";
import { useTranslation } from "react-i18next";

const FarmDetails = () => {
  const router = useRouter();
  const { t, i18n } = useTranslation();
  const isRTL = I18nManager.isRTL || i18n.language === "ar";

  const [farms, setFarms] = useState<any[]>([]);
  const [activeFarmIndex, setActiveFarmIndex] = useState(0);
  const [selectedGoals, setSelectedGoals] = useState<number[]>([]);
  const [irrigationList, setIrrigationList] = useState<any[]>([]);
  const [loading, setLoading] = useState(false);

  // Load farms from storage
  useEffect(() => {
    const loadFarms = async () => {
      try {
        const savedFarms = await AsyncStorage.getItem("farms");
        if (savedFarms) setFarms(JSON.parse(savedFarms));
        else setFarms([createEmptyFarm()]);
      } catch {
        setFarms([createEmptyFarm()]);
      }
    };
    loadFarms();
  }, []);

  // Fetch irrigation types
  useEffect(() => {
    const fetchIrrigationData = async () => {
      setLoading(true);
      try {
        const res = await fetch(`${BASE_URL}/irrigation/get-all`);
        const data = await res.json();
        setIrrigationList(data);
      } catch (err) {
        console.error(err);
      } finally {
        setLoading(false);
      }
    };
    fetchIrrigationData();
  }, []);

  // Save farms to storage on change
  useEffect(() => {
    AsyncStorage.setItem("farms", JSON.stringify(farms));
  }, [farms]);

  const createEmptyFarm = () => ({
    farmName: "",
    totalHectares: "",
    description: "",
    irrigationType: "",
    irrigationDescription: "",
    availableDataSources: [],
  });

  const handleFarmChange = (index: number) => {
    setActiveFarmIndex(index);
    setSelectedGoals(farms[index]?.availableDataSources || []);
  };

  const handleInputChange = (field: string, value: any) => {
    const updatedFarms = [...farms];
    updatedFarms[activeFarmIndex][field] = value;
    setFarms(updatedFarms);
  };

  const handleCheckboxChange = (dataSourceId: number) => {
    const updatedFarms = [...farms];
    const farm = updatedFarms[activeFarmIndex];
    if (!farm.availableDataSources) farm.availableDataSources = [];
    if (farm.availableDataSources.includes(dataSourceId)) {
      farm.availableDataSources = farm.availableDataSources.filter(
        (id) => id !== dataSourceId
      );
    } else {
      farm.availableDataSources.push(dataSourceId);
    }
    setFarms(updatedFarms);
    setSelectedGoals(farm.availableDataSources);
  };

  const handleContinue = () => {
    const farm = farms[activeFarmIndex];
    if (!farm.farmName.trim()) {
      Alert.alert(t("farmDetails.title"), t("farmDetails.farmName"));
      return;
    }
    if (!farm.totalHectares || isNaN(Number(farm.totalHectares))) {
      Alert.alert(t("farmDetails.title"), t("farmDetails.totalHectares"));
      return;
    }
    if (!farm.irrigationType) {
      Alert.alert(t("farmDetails.title"), t("farmDetails.selectIrrigationType"));
      return;
    }
    router.push("/account-setup/crop-parcels");
  };

  const handleGoBack = () => router.push("/account-setup/location");

  const activeFarm = farms[activeFarmIndex];

  return (
    <>
      <KeyboardAvoidingView
        style={{ flex: 1, backgroundColor: "white" }}
        behavior={Platform.OS === "ios" ? "padding" : "height"}
      >
        <KeyboardAwareScrollView
          enableOnAndroid
          extraScrollHeight={80}
          keyboardShouldPersistTaps="handled"
          contentContainerStyle={{ flexGrow: 1, paddingBottom: 200 }}
        >
          <View className="flex-1 bg-white rounded-xl p-4">
            {/* Title */}
            <View className="mb-6">
              <Text
                className={`text-lg font-bold mb-2 ${
                  isRTL ? "text-right" : "text-left"
                }`}
              >
                {t("farmDetails.title")}
              </Text>
              <Text
                className={`text-sm text-gray-700 ${
                  isRTL ? "text-right" : "text-left"
                }`}
              >
                {t("farmDetails.descriptionTitle")}
              </Text>
            </View>

            <View className="flex flex-col bg-gray-50 p-3 border border-gray-200 rounded-xl">
              {/* Farm Tabs */}
              <View
                className={`flex-wrap gap-2 mb-4 ${
                  isRTL ? "flex-row-reverse" : "flex-row"
                }`}
              >
                {farms.map((_, i) => (
                  <TouchableOpacity
                    key={i}
                    className={`px-4 py-2 rounded-lg border ${
                      i === activeFarmIndex
                        ? "bg-green-100 border-green-600"
                        : "bg-white border-gray-200"
                    }`}
                    onPress={() => handleFarmChange(i)}
                  >
                    <Text
                      className={
                        i === activeFarmIndex
                          ? "text-green-600"
                          : "text-gray-900"
                      }
                    >
                      {t("farmDetails.farm")} #{i + 1}
                    </Text>
                  </TouchableOpacity>
                ))}
              </View>

              {/* Farm Form */}
              <View className="mb-5">
                {/* Farm Name */}
                <Text
                  className={`text-gray-700 text-md mb-2 ${
                    isRTL ? "text-right" : "text-left"
                  }`}
                >
                  {t("farmDetails.farmName")}{" "}
                  <Text className="text-red-600">*</Text>
                </Text>
                <TextInput
                  value={activeFarm?.farmName}
                  onChangeText={(text) => handleInputChange("farmName", text)}
                  placeholder={t("farmDetails.farmNamePlaceholder")}
                  className="border border-gray-300 bg-white rounded-lg p-3 mb-4"
                  textAlign={isRTL ? "right" : "left"}
                />

                {/* Location & Area */}
                <View className="border border-gray-300 rounded-lg p-3 mb-4">
                  <View
                    className={`items-center mb-4 ${
                      isRTL ? "flex-row-reverse" : "flex-row"
                    }`}
                  >
                    <LandPlot className="w-2 h-2 text-gray-700" />
                    <Text className="text-gray-700 text-md font-semibold ml-2">
                      {t("farmDetails.locationArea")}
                    </Text>
                  </View>

                  <Text
                    className={`text-gray-700 text-md mb-2 ${
                      isRTL ? "text-right" : "text-left"
                    }`}
                  >
                    {t("farmDetails.totalHectares")}{" "}
                    <Text className="text-red-600">*</Text>
                  </Text>
                  <TextInput
                    value={activeFarm?.totalHectares}
                    onChangeText={(text) =>
                      handleInputChange("totalHectares", text)
                    }
                    placeholder={t("farmDetails.totalHectaresPlaceholder")}
                    keyboardType="numeric"
                    className="border border-gray-300 bg-white rounded-lg p-3 mb-4"
                    textAlign={isRTL ? "right" : "left"}
                  />

                  <Text
                    className={`text-gray-700 text-md mb-2 ${
                      isRTL ? "text-right" : "text-left"
                    }`}
                  >
                    {t("farmDetails.description")}
                  </Text>
                  <TextInput
                    value={activeFarm?.description}
                    onChangeText={(text) =>
                      handleInputChange("description", text)
                    }
                    placeholder={t("farmDetails.descriptionPlaceholder")}
                    className="border border-gray-300 bg-white rounded-lg p-3 mb-4"
                    textAlign={isRTL ? "right" : "left"}
                  />
                </View>

                {/* Irrigation */}
                <View className="border border-gray-300 rounded-lg p-3 mb-4">
                  <View
                    className={`items-center mb-3 ${
                      isRTL ? "flex-row-reverse" : "flex-row"
                    }`}
                  >
                    <Droplets className="w-2 h-2 text-gray-700" />
                    <Text className="text-gray-700 text-md font-semibold ml-2">
                      {t("farmDetails.irrigationSystem")}
                    </Text>
                  </View>

                  <Text
                    className={`text-gray-700 text-md mb-2 ${
                      isRTL ? "text-right" : "text-left"
                    }`}
                  >
                    {t("farmDetails.irrigationType")}{" "}
                    <Text className="text-red-600">*</Text>
                  </Text>
                  <View className="border border-gray-300 bg-white rounded-lg mb-4">
                    <Picker
                      selectedValue={activeFarm?.irrigationType}
                      onValueChange={(val) =>
                        handleInputChange("irrigationType", val)
                      }
                      mode="dropdown"
                      style={{ textAlign: isRTL ? "right" : "left" }}
                    >
                      <Picker.Item
                        label={t("farmDetails.selectIrrigationType")}
                        value=""
                      />
                      {irrigationList?.map((item) => (
                        <Picker.Item
                          key={item.irrigationId}
                          label={item.irrigationName}
                          value={item.irrigationId}
                        />
                      ))}
                    </Picker>
                  </View>

                  <Text
                    className={`text-gray-700 text-md mb-2 ${
                      isRTL ? "text-right" : "text-left"
                    }`}
                  >
                    {t("farmDetails.irrigationDescription")}
                  </Text>
                  <TextInput
                    value={activeFarm?.irrigationDescription}
                    onChangeText={(text) =>
                      handleInputChange("irrigationDescription", text)
                    }
                    placeholder={t(
                      "farmDetails.irrigationDescriptionPlaceholder"
                    )}
                    className="border border-gray-300 bg-white rounded-lg p-3 mb-4"
                    textAlign={isRTL ? "right" : "left"}
                  />
                </View>

                {/* Data Sources */}
                {/* <View className="border border-gray-300 rounded-lg p-3 mb-4">
                  <View
                    className={`items-center mb-3 ${
                      isRTL ? "flex-row-reverse" : "flex-row"
                    }`}
                  >
                    <Database className="w-2 h-2 text-gray-700" />
                    <Text className="text-gray-700 text-md font-semibold ml-2">
                      {t("farmDetails.availableDataSources")}
                    </Text>
                  </View>
                  <View
                    className={`flex-wrap gap-2 ${
                      isRTL ? "flex-row-reverse" : "flex-row"
                    }`}
                  >
                    {[1, 2, 3].map((id) => (
                      <TouchableOpacity
                        key={id}
                        className={`flex-row items-center px-3 py-2 border rounded-lg w-5/12 ${
                          selectedGoals.includes(id)
                            ? "bg-blue-100 border-blue-600"
                            : "bg-white border-gray-200"
                        }`}
                        onPress={() => handleCheckboxChange(id)}
                      >
                        <Text className="mr-2">{id}</Text>
                        <Text>{t("farmDetails.source")}</Text>
                      </TouchableOpacity>
                    ))}
                  </View>
                </View> */}
              </View>
            </View>
          </View>
        </KeyboardAwareScrollView>
      </KeyboardAvoidingView>

      {/* Bottom Buttons */}
      <View
        className={`gap-3 p-4 absolute bottom-0 left-0 right-0 bg-white border-t border-gray-200 ${
          isRTL ? "flex-row-reverse" : "flex-row"
        }`}
      >
        <TouchableOpacity
          className={`flex-1 ${
            isRTL ? "flex-row-reverse" : "flex-row"
          } items-center justify-center bg-gray-200 py-3 gap-2 rounded-lg`}
          onPress={handleGoBack}
        >
          {isRTL ? <MoveRight size={20} /> : <MoveLeft size={20} />}
          <Text className={isRTL ? "mr-2" : "ml-2"}>
            {t("farmDetails.goBack")}
          </Text>
        </TouchableOpacity>

        <TouchableOpacity
          className={`flex-1 ${
            isRTL ? "flex-row-reverse" : "flex-row"
          } items-center justify-center bg-[#00B050] py-3 gap-2 rounded-lg`}
          onPress={handleContinue}
        >
          <Text className="text-white mr-2">{t("farmDetails.continue")}</Text>
          {isRTL ? (
            <MoveLeft color="white" size={20} />
          ) : (
            <MoveRight color="white" size={20} />
          )}
        </TouchableOpacity>
      </View>
    </>
  );
};

export default FarmDetails;
