import React, { useState, useEffect } from "react";
import {
  View,
  Text,
  TextInput,
  TouchableOpacity,
  I18nManager,
  Platform,
  KeyboardAvoidingView,
  Alert,
} from "react-native";
import axios from "axios";
import {
  Pencil,
  Droplets,
  Plus,
  Trash,
  MapPinPen,
} from "lucide-react-native";
import { BASE_URL } from "@env";
import { useTranslation } from "react-i18next";
import { useRouter, useLocalSearchParams } from "expo-router";
import { Picker } from "@react-native-picker/picker";
import { KeyboardAwareScrollView } from "react-native-keyboard-aware-scroll-view";
import DateTimePickerModal from "react-native-modal-datetime-picker";
import AreaPreview from "@/components/AreaPreview";
import AsyncStorage from "@react-native-async-storage/async-storage";

export default function FarmModification() {
  const router = useRouter();
  const { t, i18n } = useTranslation();
  const isRTL = I18nManager.isRTL || i18n.language === "ar";
  const { farmId } = useLocalSearchParams();

  const [farm, setFarm] = useState<any>(null);
  const [irrigationList, setIrrigationList] = useState<any[]>([]);
  const [cropList, setCropList] = useState<any[]>([]);
  const [datePicker, setDatePicker] = useState({
    visible: false,
    parcelIdx: 0,
    field: "",
  });
  const [errors, setErrors] = useState<{[key: string]: string}>({});

  // Load farm
  useEffect(() => {
    const loadFarm = async () => {
      try {
        const res = await axios.get(`${BASE_URL}/farms/get-one/${farmId}`);
        const cleaned = cleanFarm(res.data);
        setFarm(cleaned);
      } catch (err) {
        console.error(err);
      }
    };
    loadFarm();
  }, [farmId]);

  const cleanFarm = (farm: any) => {
    const { Conversation, farmId, ...rest } = farm;
    return {
      ...rest,
      parcels: rest.parcels?.map((p: any) => ({
        ...p,
        cropParcels: p.cropParcels?.map(({ crop, ...cp }: any) => ({
          ...cp,
        })) || [],
      })) || [],
    };
  };

  // Load irrigation & crops
  useEffect(() => {
    const fetchIrrigation = async () => {
      try {
        const res = await fetch(`${BASE_URL}/irrigation/get-all`);
        const data = await res.json();
        setIrrigationList(data);
      } catch (err) {
        console.error(err);
      }
    };
    const fetchCrops = async () => {
      try {
        const res = await fetch(`${BASE_URL}/crops/get-all`);
        const data = await res.json();
        setCropList(data);
      } catch (err) {
        console.error(err);
      }
    };
    fetchIrrigation();
    fetchCrops();
  }, []);

  // Validation function
  const validateForm = () => {
    const newErrors: {[key: string]: string} = {};

    // Check farm name
    if (!farm.farmName || farm.farmName.trim() === "") {
      newErrors.farmName = t("validation.farmNameRequired");
    }

    // Check farm area
    if (!farm.farmArea || farm.farmArea.trim() === "") {
      newErrors.farmArea = t("validation.farmAreaRequired");
    } else if (isNaN(parseFloat(farm.farmArea)) || parseFloat(farm.farmArea) <= 0) {
      newErrors.farmArea = t("validation.farmAreaInvalid");
    }

    // Check irrigation
    if (!farm.irrigationId) {
      newErrors.irrigationId = t("validation.irrigationRequired");
    }

    // Check parcels
    if (!farm.parcels || farm.parcels.length === 0) {
      newErrors.parcels = t("validation.atLeastOneParcel");
    } else {
      farm.parcels.forEach((parcel: any, index: number) => {
        // Check crop selection
        if (!parcel.cropParcels[0]?.cropId || parcel.cropParcels[0].cropId === 0) {
          newErrors[`parcel${index}Crop`] = t("validation.cropRequired", { parcel: index + 1 });
        }

        // Check planting date
        if (!parcel.cropParcels[0]?.plantingDate || parcel.cropParcels[0].plantingDate.trim() === "") {
          newErrors[`parcel${index}PlantingDate`] = t("validation.plantingDateRequired", { parcel: index + 1 });
        }
      });
    }

    setErrors(newErrors);
    return Object.keys(newErrors).length === 0;
  };

  // Handlers
  const handleInputChange = (field: string, value: any) => {
    setFarm((prev: any) => ({ ...prev, [field]: value }));
    // Clear error when user starts typing
    if (errors[field]) {
      setErrors(prev => ({ ...prev, [field]: "" }));
    }
  };

  const updateParcel = (
    parcelIdx: number,
    cropParcelIdx: number,
    field: string,
    value: any
  ) => {
    const updatedParcels = farm.parcels.map((parcel: any, pIdx: number) => {
      if (pIdx !== parcelIdx) return parcel;

      const updatedCropParcels = parcel.cropParcels.map(
        (cp: any, cIdx: number) => {
          if (cIdx !== cropParcelIdx) return cp;
          return { ...cp, [field]: value };
        }
      );

      return { ...parcel, cropParcels: updatedCropParcels };
    });

    setFarm((prev: any) => ({ ...prev, parcels: updatedParcels }));

    // Clear related errors when user makes a selection
    if (field === "cropId" && errors[`parcel${parcelIdx}Crop`]) {
      setErrors(prev => ({ ...prev, [`parcel${parcelIdx}Crop`]: "" }));
    }
    if (field === "plantingDate" && errors[`parcel${parcelIdx}PlantingDate`]) {
      setErrors(prev => ({ ...prev, [`parcel${parcelIdx}PlantingDate`]: "" }));
    }
  };

  const addParcel = () => {
    const newParcel = {
      parcelId: null,
      cropParcels: [{ cropId: 0, plantingDate: "", harvestingDate: "" }],
    };
    setFarm((prev: any) => ({
      ...prev,
      parcels: [...prev.parcels, newParcel],
    }));
    // Clear parcels error if it exists
    if (errors.parcels) {
      setErrors(prev => ({ ...prev, parcels: "" }));
    }
  };

  const deleteParcel = (idx: number) => {
    const updatedParcels = farm.parcels.filter(
      (_: any, i: number) => i !== idx
    );
    setFarm((prev: any) => ({ ...prev, parcels: updatedParcels }));
    
    // Remove related errors
    const newErrors = { ...errors };
    delete newErrors[`parcel${idx}Crop`];
    delete newErrors[`parcel${idx}PlantingDate`];
    setErrors(newErrors);
  };

  const showDatePicker = (parcelIdx: number, field: string) => {
    setDatePicker({ visible: true, parcelIdx, field });
  };

  const hideDatePicker = () => setDatePicker({ ...datePicker, visible: false });

  const handleConfirm = (date: Date) => {
    updateParcel(datePicker.parcelIdx, 0, datePicker.field, date.toISOString());
    hideDatePicker();
  };

  const handleUpdate = async () => {
    // Validate form before sending request
    if (!validateForm()) {
      Alert.alert(t("validation.validationError"), t("validation.pleaseFillAllRequired"));
      return;
    }

    try {
      console.log("farms", farm.parcels[0].cropParcels);
      
      let updated = await axios.patch(`${BASE_URL}/farms/${farmId}`, farm);
      if (updated.status === 200) {
        router.push(`(home)/${farmId}/detection`);
      }
    } catch (error) {
      console.error("Update error:", error);
      Alert.alert(t("error"), t("validation.updateFailed"));
    }
  };

  const handleMapNavigation = async () => {
    console.log("coordinates", farm?.coordinates);
    await AsyncStorage.setItem("areaCoordinates", farm.coordinates);
    router.push(`/farm/${farmId}/area-modification`);
  };

  const formatDate = (dateStr: string | undefined) => {
    if (!dateStr) return "";
    // If already formatted, just return it
    if (/^\d{2}-\d{2}-\d{4}$/.test(dateStr)) return dateStr;

    const date = new Date(dateStr);
    const day = String(date.getDate()).padStart(2, "0");
    const month = String(date.getMonth() + 1).padStart(2, "0");
    const year = date.getFullYear();
    return `${day}-${month}-${year}`;
  };

  // Loading state - matching the FarmDetails component style
  if (!farm) {
    return (
      <View className="flex-1 bg-gradient-to-b from-blue-50 to-white justify-center items-center">
        <View className="items-center">
          <View className="w-16 h-16 bg-blue-100 rounded-full items-center justify-center mb-4">
            <Pencil size={32} color="#3B82F6" />
          </View>
          <Text className="text-lg text-gray-600 font-medium">
            {t("farmPreview.loading")}
          </Text>
        </View>
      </View>
    );
  }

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
            {/* Farm Info */}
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

            {/* Farm Fields */}
            <View className="mb-5">
              <Text
                className={`text-gray-700 text-md mb-2 ${
                  isRTL ? "text-right" : "text-left"
                }`}
              >
                {t("farmDetails.farmName")}{" "}
                <Text className="text-red-600">*</Text>
              </Text>
              <TextInput
                value={farm.farmName}
                onChangeText={(text) => handleInputChange("farmName", text)}
                placeholder={t("farmDetails.farmNamePlaceholder")}
                className={`border ${
                  errors.farmName ? "border-red-500" : "border-gray-300"
                } bg-white rounded-lg p-3 mb-1`}
                textAlign={isRTL ? "right" : "left"}
              />
              {errors.farmName && (
                <Text className="text-red-500 text-sm mb-3">
                  {errors.farmName}
                </Text>
              )}

              <Text
                className={`text-gray-700 text-md mb-2 ${
                  isRTL ? "text-right" : "text-left"
                }`}
              >
                {t("farmDetails.totalHectares")}{" "}
                <Text className="text-red-600">*</Text>
              </Text>
              <TextInput
                value={farm.farmArea}
                onChangeText={(text) => handleInputChange("farmArea", text)}
                placeholder={t("farmDetails.totalHectaresPlaceholder")}
                keyboardType="numeric"
                className={`border ${
                  errors.farmArea ? "border-red-500" : "border-gray-300"
                } bg-white rounded-lg p-3 mb-1`}
                textAlign={isRTL ? "right" : "left"}
              />
              {errors.farmArea && (
                <Text className="text-red-500 text-sm mb-3">
                  {errors.farmArea}
                </Text>
              )}

              <Text
                className={`text-gray-700 text-md mb-2 ${
                  isRTL ? "text-right" : "text-left"
                }`}
              >
                {t("farmDetails.description")}
              </Text>
              <TextInput
                value={farm.farmDescription}
                onChangeText={(text) => handleInputChange("farmDescription", text)}
                placeholder={t("farmDetails.descriptionPlaceholder")}
                className="border border-gray-300 bg-white rounded-lg p-3 mb-4"
                textAlign={isRTL ? "right" : "left"}
              />

              <View className="border border-gray-300 rounded-lg p-3 mb-4">
                 <TouchableOpacity
                    className={`${isRTL?"flex-row-reverse":"flex-row"} gap-2 w-2/5 items-center p-2 bg-white border border-gray-200 rounded-lg mb-2`}
                    onPress={handleMapNavigation}
                  >
                    <MapPinPen size={16} />
                    <Text>{t("farmDetails.selectOnMap")}</Text>
                  </TouchableOpacity>
                <AreaPreview farm={farm} />
              </View>

              {/* Irrigation */}
              <View className={`border ${
                errors.irrigationId ? "border-red-500" : "border-gray-300"
              } rounded-lg p-3 mb-4`}>
                <View
                  className={`items-center mb-3 ${
                    isRTL ? "flex-row-reverse" : "flex-row"
                  }`}
                >
                  <Droplets className="w-2 h-2 text-gray-700" />
                  <Text className="text-gray-700 text-md font-semibold ml-2">
                    {t("farmDetails.irrigationSystem")} <Text className="text-red-600">*</Text>
                  </Text>
                </View>

                <Picker
                  selectedValue={farm.irrigationId}
                  onValueChange={(val) =>
                    handleInputChange("irrigationId", val)
                  }
                  style={{ textAlign: isRTL ? "right" : "left" }}
                >
                  <Picker.Item
                    label={t("farmDetails.selectIrrigationType")}
                    value=""
                  />
                  {irrigationList.map((item) => (
                    <Picker.Item
                      key={item.irrigationId}
                      label={item.irrigationName}
                      value={item.irrigationId}
                    />
                  ))}
                </Picker>
                {errors.irrigationId && (
                  <Text className="text-red-500 text-sm mt-1">
                    {errors.irrigationId}
                  </Text>
                )}

                <TextInput
                  value={farm.irrigationDescription}
                  onChangeText={(text) =>
                    handleInputChange("irrigationDescription", text)
                  }
                  placeholder={t(
                    "farmDetails.irrigationDescriptionPlaceholder"
                  )}
                  className="border border-gray-300 bg-white rounded-lg p-3 mt-2"
                  textAlign={isRTL ? "right" : "left"}
                />
              </View>

              {/* Parcels */}
              <View className={`bg-white p-3 border ${
                errors.parcels ? "border-red-500" : "border-gray-200"
              } rounded-xl mb-6`}>
                <View className={`${isRTL?"flex-row-reverse":"flex-row"} justify-between items-center mb-3`}>
                  <Text className="text-base font-semibold">
                    {t("cropParcel.title")} <Text className="text-red-600">*</Text>
                  </Text>
                </View>

                {errors.parcels && (
                  <Text className="text-red-500 text-sm mb-3">
                    {errors.parcels}
                  </Text>
                )}

                {farm.parcels.map((parcel: any, idx: number) => (
                  <View
                    key={idx}
                    className="border border-gray-200 bg-white rounded-lg p-3 mb-4"
                  >
                    <View className={`${isRTL?"flex-row-reverse":"flex-row"} justify-between items-center mb-2`}>
                      <Text className="text-base font-semibold">
                        {t("cropParcel.parcel")} #{idx + 1}
                      </Text>
                      <TouchableOpacity
                        disabled={farm.parcels.length === 1}
                        className={`flex-row gap-2 items-center px-2 py-1 bg-white border border-gray-200 rounded-lg ${
                          farm.parcels.length === 1 ? "opacity-50" : ""
                        }`}
                        onPress={() => deleteParcel(idx)}
                      >
                        <Trash size={16} />
                        <Text>{t("common.remove", "Delete")}</Text>
                      </TouchableOpacity>
                    </View>

                    <View className={`border ${
                      errors[`parcel${idx}Crop`] ? "border-red-500" : "border-transparent"
                    } rounded-lg mb-2`}>
                      <Picker
                        selectedValue={parcel.cropParcels[0].cropId}
                        onValueChange={(val) =>
                          updateParcel(idx, 0, "cropId", val)
                        }
                      >
                        <Picker.Item
                          label={t("cropParcel.selectCrop")}
                          value={0}
                        />
                        {cropList.map((crop) => (
                          <Picker.Item
                            key={crop.cropId}
                            label={crop.cropName}
                            value={crop.cropId}
                          />
                        ))}
                      </Picker>
                      {errors[`parcel${idx}Crop`] && (
                        <Text className="text-red-500 text-sm px-2">
                          {errors[`parcel${idx}Crop`]}
                        </Text>
                      )}
                    </View>

                    <View
                      className={`flex-row gap-4 mt-2 ${
                        isRTL ? "flex-row-reverse" : ""
                      }`}
                    >
                      <View className="flex-1">
                        <Text className="text-gray-600 mb-1">
                          {t("cropParcel.plantingDate")} <Text className="text-red-600">*</Text>
                        </Text>
                        <TouchableOpacity
                          className={`border ${
                            errors[`parcel${idx}PlantingDate`] ? "border-red-500" : "border-gray-200"
                          } bg-white rounded-lg px-3 py-2`}
                          onPress={() => showDatePicker(idx, "plantingDate")}
                        >
                          <Text className={errors[`parcel${idx}PlantingDate`] ? "text-red-500" : ""}>
                            {parcel.cropParcels[0].plantingDate
                              ? formatDate(parcel.cropParcels[0].plantingDate)
                              : t("common.selectDate", "Select date")}
                          </Text>
                        </TouchableOpacity>
                        {errors[`parcel${idx}PlantingDate`] && (
                          <Text className="text-red-500 text-sm mt-1">
                            {errors[`parcel${idx}PlantingDate`]}
                          </Text>
                        )}
                      </View>

                      <View className="flex-1">
                        <Text className="text-gray-600 mb-1">
                          {t("cropParcel.harvestingDate")}
                        </Text>
                        <TouchableOpacity
                          className="border border-gray-200 bg-white rounded-lg px-3 py-2"
                          onPress={() => showDatePicker(idx, "harvestingDate")}
                        >
                          <Text>
                            {parcel.cropParcels[0].harvestingDate
                              ? formatDate(parcel.cropParcels[0].harvestingDate)
                              : t("common.selectDate", "Select date")}
                          </Text>
                        </TouchableOpacity>
                      </View>
                    </View>
                  </View>
                ))}
              </View>

              <DateTimePickerModal
                isVisible={datePicker.visible}
                mode="date"
                onConfirm={handleConfirm}
                onCancel={hideDatePicker}
              />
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
          className={`flex-1 flex-row items-center justify-center bg-gray-200 py-3 gap-2 rounded-lg`}
          onPress={() => router.push(`(home)/${farmId}/detection`)}
        >
          <Text className={isRTL ? "mr-2" : "ml-2"}>
            {t("Cancel")}
          </Text>
        </TouchableOpacity>

        <TouchableOpacity
          className={`flex-1 flex-row items-center justify-center bg-[#00B050] py-3 gap-2 rounded-lg`}
          onPress={handleUpdate}
        >
          <Text className="text-white mr-2">{t("Save")}</Text>
        </TouchableOpacity>
      </View>
    </>
  );
}