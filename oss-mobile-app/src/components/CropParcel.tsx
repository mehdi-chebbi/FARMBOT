import React, { useState, useEffect } from "react";
import {
  View,
  Text,
  ScrollView,
  TouchableOpacity,
  I18nManager,
} from "react-native";
import { Crop, Trash, Plus, MoveLeft, MoveRight } from "lucide-react-native";
import AsyncStorage from "@react-native-async-storage/async-storage";
import { Picker } from "@react-native-picker/picker";
import { useRouter } from "expo-router";
import axios from "axios";
import DateTimePickerModal from "react-native-modal-datetime-picker";
import { BASE_URL } from "@env";
import { useTranslation } from "react-i18next";

const CropParcel = () => {
  const { t, i18n } = useTranslation();
  const isRTL = I18nManager.isRTL || i18n.language === "ar";
  const router = useRouter();

  const [cropList, setCropList] = useState<any[]>([]);
  const [farms, setFarms] = useState<any[]>([]);
  const [activeFarmIndex, setActiveFarmIndex] = useState(0);

  const [datePicker, setDatePicker] = useState<{
    visible: boolean;
    field: string;
    index: number;
  }>({
    visible: false,
    field: "",
    index: 0,
  });

  useEffect(() => {
    const loadFarms = async () => {
      const saved = await AsyncStorage.getItem("farms");
      if (saved) {
        const parsed = JSON.parse(saved);
        setFarms(
          parsed.map((farm: any) => ({
            ...farm,
            parcels: farm.parcels?.length
              ? farm.parcels
              : [{ cropId: 0, plantingDate: "", harvestingDate: "" }],
          }))
        );
      } else {
        setFarms([
          {
            id: 1,
            farmName: "Farm #1",
            parcels: [{ cropId: 0, plantingDate: "", harvestingDate: "" }],
          },
        ]);
      }
    };
    loadFarms();
  }, []);

  useEffect(() => {
    AsyncStorage.setItem("farms", JSON.stringify(farms));
  }, [farms]);

  useEffect(() => {
    const fetchCrops = async () => {
      try {
        const res = await axios.get(`${BASE_URL}/crops/get-all`);
        setCropList(res.data);
      } catch (err) {
        console.error(err);
      }
    };
    fetchCrops();
  }, []);

  const addParcel = () => {
    const updated = [...farms];
    updated[activeFarmIndex] = {
      ...updated[activeFarmIndex],
      parcels: [
        ...(updated[activeFarmIndex].parcels || []),
        { cropId: 0, plantingDate: "", harvestingDate: "" },
      ],
    };
    setFarms(updated);
  };

  const deleteParcel = (index: number) => {
    const updated = [...farms];
    const parcels = [...(updated[activeFarmIndex].parcels || [])];
    if (parcels.length > 1) parcels.splice(index, 1);
    updated[activeFarmIndex] = { ...updated[activeFarmIndex], parcels };
    setFarms(updated);
  };

  const updateParcel = (index: number, field: string, value: any) => {
    const updated = [...farms];
    const parcels = [...(updated[activeFarmIndex].parcels || [])];
    parcels[index] = { ...parcels[index], [field]: value };
    updated[activeFarmIndex] = { ...updated[activeFarmIndex], parcels };
    setFarms(updated);
  };

  const showDatePicker = (
    index: number,
    field: "plantingDate" | "harvestingDate"
  ) => {
    setDatePicker({ visible: true, field, index });
  };

  const hideDatePicker = () =>
    setDatePicker({ ...datePicker, visible: false });

  const handleConfirm = (date: Date) => {
    const day = String(date.getDate()).padStart(2, "0");
    const month = String(date.getMonth() + 1).padStart(2, "0");
    const year = date.getFullYear();
    const formatted = `${day}-${month}-${year}`;
    updateParcel(datePicker.index, datePicker.field, formatted);
    hideDatePicker();
  };

  const activeFarm = farms[activeFarmIndex];

  const isActiveFarmValid = () => {
    if (!activeFarm?.parcels?.length) return false;
    return activeFarm.parcels.every(
      (parcel) => parcel.cropId && parcel.plantingDate
    );
  };

  const handleContinue = () => {
    if (!isActiveFarmValid()) {
      alert("Please fill all required fields in all parcels before continuing.");
      return;
    }
    router.push("/account-setup/configuration");
  };

  const handleGoBack = () => router.push("/account-setup/farm-details");

  return (
    <View className="flex-1 bg-white rounded-xl p-4">
      <ScrollView contentContainerStyle={{ paddingBottom: 120 }}>
        <View className="mb-6">
          <Text className={`text-lg font-bold mb-2 ${isRTL ? "text-right" : "text-left"}`}>
            {t("cropParcel.title")}
          </Text>
          <Text className={`text-sm text-gray-700 ${isRTL ? "text-right" : "text-left"}`}>
            {t("cropParcel.description")}
          </Text>
        </View>

        {/* Farm selector */}
        <View className={`flex-wrap gap-2 mb-4 flex-row ${isRTL ? "flex-row-reverse" : ""}`}>
          {farms.map((farm, i) => (
            <TouchableOpacity
              key={i}
              className={`px-3 py-2 rounded-lg border ${
                i === activeFarmIndex
                  ? "bg-green-100 border-green-600"
                  : "bg-white border-gray-200"
              }`}
              onPress={() => setActiveFarmIndex(i)}
            >
              <Text className={i === activeFarmIndex ? "text-green-600" : "text-gray-900"}>
                {t("cropParcel.farm")} #{i + 1}
              </Text>
            </TouchableOpacity>
          ))}
        </View>

        {/* Parcels */}
        <View className="bg-white p-3 border border-gray-200 rounded-xl">
          <View className={`flex items-center p-2 mb-4 justify-between gap-5 ${isRTL ? "flex-row-reverse" : "flex-row"}`}>
            <View className={`flex ${isRTL ? "flex-row-reverse" : "flex-row"} gap-3 items-center w-1/2`}>
              <Crop size={20} />
              <View className="flex justify-end">
                <Text className={`text-base ${isRTL ? "text-right" : "text-left"}`}>{t("cropParcel.parcel")}</Text>
                <Text className={`text-xs ${isRTL ? "text-right" : "text-left"} text-gray-600`}>{t("cropParcel.description")}</Text>
              </View>
            </View>
            {/* <TouchableOpacity
              className="flex-row gap-2 items-center p-2 bg-white border border-gray-200 rounded-lg"
              onPress={addParcel}
            >
              <Plus size={16} />
              <Text>{t("cropParcel.addParcel")}</Text>
            </TouchableOpacity> */}
          </View>

          {activeFarm?.parcels?.map((parcel, idx) => (
            <View
              key={idx}
              className="border border-gray-200 bg-white rounded-lg px-3 py-2 mb-5"
            >
              <View className={`flex justify-between items-center p-2 mb-2 ${isRTL ? "flex-row-reverse" : "flex-row"}`}>
                <Text className="text-base font-semibold">
                  {t("cropParcel.parcel")} #{idx + 1}
                </Text>
                <TouchableOpacity
                  disabled={activeFarm.parcels.length === 1}
                  className={`flex-row gap-2 items-center px-2 py-1 bg-white border border-gray-200 rounded-lg ${
                    activeFarm.parcels.length === 1 ? "opacity-50" : ""
                  }`}
                  onPress={() => deleteParcel(idx)}
                >
                  <Trash size={16} />
                  <Text>{t("common.remove", "Delete")}</Text>
                </TouchableOpacity>
              </View>

              {/* Crop Picker */}
              <Text className={`text-base mb-1 ${isRTL ? "text-right" : "text-left"}`}>
                {t("cropParcel.crop")} <Text className="color-red-600">*</Text>
              </Text>
              <View className="border border-gray-300 bg-white rounded-lg mb-4">
                <Picker
                  selectedValue={parcel.cropId}
                  onValueChange={(val) => updateParcel(idx, "cropId", val)}
                  style={{ textAlign: isRTL ? "right" : "left" }}
                >
                  <Picker.Item label={t("cropParcel.selectCrop")} value={0} />
                  {cropList.map((crop) => (
                    <Picker.Item key={crop.cropId} label={crop.cropName} value={crop.cropId} />
                  ))}
                </Picker>
              </View>

              <View className={`flex-row gap-4 ${isRTL ? "flex-row-reverse" : ""}`}>
                <View className="flex-1">
                  <Text className={`text-sm mb-1 ${isRTL ? "text-right" : "text-left"}`}>
                    {t("cropParcel.plantingDate")} <Text className="color-red-600">*</Text>
                  </Text>
                  <TouchableOpacity
                    className="border border-gray-200 bg-white rounded-lg px-3 py-2 mb-4"
                    onPress={() => showDatePicker(idx, "plantingDate")}
                  >
                    <Text>{parcel.plantingDate || t("common.selectDate", "Select date")}</Text>
                  </TouchableOpacity>
                </View>
                <View className="flex-1">
                  <Text className={`text-sm mb-1 ${isRTL ? "text-right" : "text-left"}`}>
                    {t("cropParcel.harvestingDate")}
                  </Text>
                  <TouchableOpacity
                    className="border border-gray-200 bg-white rounded-lg px-3 py-2 mb-4"
                    onPress={() => showDatePicker(idx, "harvestingDate")}
                  >
                    <Text>{parcel.harvestingDate || t("common.selectDate", "Select date")}</Text>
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
      </ScrollView>

      {/* Footer buttons */}
      <View className={`gap-3 p-4 absolute bottom-0 left-0 right-0 bg-white border-t border-gray-200 flex-row ${isRTL ? "flex-row-reverse" : ""}`}>
        <TouchableOpacity
          className={`flex-1 flex-row items-center justify-center bg-gray-200 py-3 gap-2 rounded-lg ${isRTL ? "flex-row-reverse" : ""}`}
          onPress={handleGoBack}
        >
          {isRTL ? <MoveRight size={20} /> : <MoveLeft size={20} />}
          <Text className={isRTL ? "mr-2" : "ml-2"}>{t("cropParcel.goBack")}</Text>
        </TouchableOpacity>

        <TouchableOpacity
          className={`flex-1 flex-row items-center justify-center bg-[#00B050] py-3 gap-2 rounded-lg ${isRTL ? "flex-row-reverse" : ""}`}
          onPress={handleContinue}
        >
          <Text className="text-white mr-2">{t("cropParcel.continue")}</Text>
          {isRTL ? <MoveLeft color="white" size={20} /> : <MoveRight color="white" size={20} />}
        </TouchableOpacity>
      </View>
    </View>
  );
};

export default CropParcel;
