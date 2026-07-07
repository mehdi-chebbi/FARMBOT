import React, { useState, useEffect } from "react";
import {
  View,
  Text,
  TextInput,
  TouchableOpacity,
  Image,
  I18nManager,
} from "react-native";
import { MoveRight } from "lucide-react-native";
import AsyncStorage from "@react-native-async-storage/async-storage";
import { KeyboardAwareScrollView } from "react-native-keyboard-aware-scroll-view";
import { Keyboard, KeyboardEvent } from "react-native";
import { useRouter } from "expo-router";
import { useTranslation } from "react-i18next";

type Errors = {
  fullName?: string;
  role?: string;
};

const ProfileSetup = () => {
  const { t, i18n } = useTranslation();
  const [isRTL, setIsRTL] = useState(I18nManager.isRTL);

  const [fullName, setFullName] = useState("");
  const [selectedRole, setSelectedRole] = useState("");
  const [organization, setOrganization] = useState("");
  const [errors, setErrors] = useState<Errors>({});
  const router = useRouter();

  useEffect(() => {
    setIsRTL(i18n.language === "ar");
  }, [i18n.language]);

  // Load saved profile
  useEffect(() => {
    const loadProfile = async () => {
      const savedData = await AsyncStorage.getItem("profileSetup");
      if (savedData) {
        const data = JSON.parse(savedData);
        setFullName(data.fullName || "");
        setSelectedRole(data.selectedRole || "");
        setOrganization(data.organization || "");
      }
    };
    loadProfile();
  }, []);

  // Save profile on change
  useEffect(() => {
    const saveProfile = async () => {
      const data = { fullName, selectedRole, organization };
      await AsyncStorage.setItem("profileSetup", JSON.stringify(data));
    };
    saveProfile();
  }, [fullName, selectedRole, organization]);

  // Keyboard height handling
  const [keyboardHeight, setKeyboardHeight] = useState(0);
  useEffect(() => {
    const showSub = Keyboard.addListener("keyboardDidShow", (e: KeyboardEvent) =>
      setKeyboardHeight(e.endCoordinates.height)
    );
    const hideSub = Keyboard.addListener("keyboardDidHide", () => setKeyboardHeight(0));
    return () => {
      showSub.remove();
      hideSub.remove();
    };
  }, []);

  const roles = [
    { id: "Farmer", title: t("profileSetup.roles.Farmer.title"), description: t("profileSetup.roles.Farmer.description"), icon: require("../../assets/img_icon_container_56x56.png") },
    { id: "Agronomist", title: t("profileSetup.roles.Agronomist.title"), description: t("profileSetup.roles.Agronomist.description"), icon: require("../../assets/img_icon_container_blue_gray_800.png") },
    { id: "Consultant", title: t("profileSetup.roles.Consultant.title"), description: t("profileSetup.roles.Consultant.description"), icon: require("../../assets/img_icon_container_blue_gray_800_56x56.png") },
    { id: "Researcher", title: t("profileSetup.roles.Researcher.title"), description: t("profileSetup.roles.Researcher.description"), icon: require("../../assets/img_icon_container_2.png") },
    { id: "Other", title: t("profileSetup.roles.Other.title"), description: t("profileSetup.roles.Other.description"), icon: require("../../assets/img_icon_container_3.png") },
  ];

  const handleRoleSelect = (roleId: string) => {
    setSelectedRole(roleId);
    setErrors((prev) => ({ ...prev, role: undefined }));
  };

  const handleContinue = () => {
    const newErrors: Errors = {};
    if (!fullName.trim()) newErrors.fullName = t("profileSetup.errors.fullName");
    if (!selectedRole) newErrors.role = t("profileSetup.errors.role");
    setErrors(newErrors);
    if (Object.keys(newErrors).length > 0) return;
    router.push("/account-setup/location");
  };

  return (
    <>
      <KeyboardAwareScrollView
        style={{ flex: 1, backgroundColor: "white" }}
        contentContainerStyle={{ paddingHorizontal: 16, paddingTop: 16, paddingBottom: 24 }}
        enableOnAndroid={true}
        extraScrollHeight={180}
        keyboardOpeningTime={0}
      >
        {/* Header */}
        <View className="mb-6">
          <Text className="text-lg font-bold text-gray-900 mt-3 mb-1" style={{ textAlign: isRTL ? "right" : "left" }}>
            {t("profileSetup.title")}
          </Text>
          <Text className="text-sm text-gray-700" style={{ textAlign: isRTL ? "right" : "left" }}>
            {t("profileSetup.description")}
          </Text>
        </View>

        {/* Full Name */}
        <View className="mb-4">
          <Text className="text-sm font-medium mb-1" style={{ textAlign: isRTL ? "right" : "left" }}>
            {t("profileSetup.fullName")} <Text className="text-red-600">*</Text>
          </Text>
          <TextInput
            placeholder={t("profileSetup.fullNamePlaceholder")}
            value={fullName}
            onChangeText={(text) => {
              setFullName(text);
              if (errors.fullName) setErrors({ ...errors, fullName: undefined });
            }}
            className={`border rounded-lg px-3 py-2 mb-1 text-sm ${
              errors.fullName ? "border-red-500" : "border-gray-300"
            }`}
            style={{ textAlign: isRTL ? "right" : "left" }}
          />
          {errors.fullName && <Text className="text-red-600 text-xs">{errors.fullName}</Text>}
        </View>

        {/* Role Selection */}
        <View className="mb-4">
          <Text className="text-sm font-medium mb-1" style={{ textAlign: isRTL ? "right" : "left" }}>
            {t("profileSetup.role")}
          </Text>
          {errors.role && <Text className="text-red-600 text-xs mb-1">{errors.role}</Text>}
          <View className="flex-col gap-y-3">
            {roles.map((role) => (
              <TouchableOpacity
                key={role.id}
                onPress={() => handleRoleSelect(role.id)}
                className={`flex items-center p-3 rounded-lg border ${
                  selectedRole === role.id
                    ? "bg-blue-100 border-blue-600"
                    : "bg-gray-50 border-gray-200"
                }
                ${isRTL ? "flex-row-reverse" : "flex-row"}`}
              >
                <View
                  className={`w-12 h-12 rounded-md flex items-center justify-center ${
                    selectedRole === role.id ? "bg-blue-600" : "bg-gray-100"
                  }`}
                >
                  <Image source={role.icon} className="w-6 h-6" />
                </View>
                <View className="flex-1 mx-3 gap-y-1" >
                  <Text className="text-base font-semibold text-gray-900">{role.title}</Text>
                  <Text className="text-sm text-gray-700">{role.description}</Text>
                </View>
                {selectedRole === role.id && (
                  <View className="w-5 h-5 bg-blue-600 rounded flex items-center justify-center">
                    <Text className="text-white text-xs">✓</Text>
                  </View>
                )}
              </TouchableOpacity>
            ))}
          </View>
        </View>

        {/* Organization */}
        <View className="mb-4">
          <Text className="text-sm font-medium mb-1" style={{ textAlign: isRTL ? "right" : "left" }}>
            {t("profileSetup.organization")}
          </Text>
          <TextInput
            placeholder={t("profileSetup.organizationPlaceholder")}
            value={organization}
            onChangeText={setOrganization}
            className="border rounded-lg px-3 py-2 text-sm border-gray-300"
            style={{ textAlign: isRTL ? "right" : "left" }}
          />
        </View>
      </KeyboardAwareScrollView>

      {/* Sticky Continue Button */}
      <View className="sticky mb-2 p-4 border-t border-gray-200">
        <TouchableOpacity
          onPress={handleContinue}
          className="w-full bg-[#00B050] flex-row items-center justify-center gap-2 py-3 rounded-lg"
          style={{ flexDirection: isRTL ? "row-reverse" : "row" }}
        >
          <Text className="text-white mr-2">{t("profileSetup.continue")}</Text>
          <MoveRight color="white" size={20} style={{ transform: [{ scaleX: isRTL ? -1 : 1 }] }} />
        </TouchableOpacity>
      </View>
    </>
  );
};

export default ProfileSetup;
