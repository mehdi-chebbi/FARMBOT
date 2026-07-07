import React, { useState, useRef, useEffect } from "react";
import {
  View,
  Text,
  TextInput,
  TouchableOpacity,
  Image,
  ScrollView,
  I18nManager,
  Alert,
  Animated,
  Easing,
  ActivityIndicator,
  Modal,
  FlatList,
} from "react-native";
import * as ImagePicker from "expo-image-picker";
import axios from "axios";
import { useAuth } from "@/context/AuthContext";
import {
  CheckCircle2,
  X,
  Key,
  ArrowLeft,
  Eye,
  EyeOff,
  Camera,
  Image as ImageIcon,
  User,
  Mail,
  Building,
  Save,
  Edit3,
  Phone,
  Contact,
  Plus,
  ChevronDown,
  Search,
  Trash2,
} from "lucide-react-native";
import { BASE_URL } from "@env";
import { useTranslation } from "react-i18next";
import { useRouter, useLocalSearchParams } from "expo-router";
import { getMe } from "@/api/auth";
import AsyncStorage from "@react-native-async-storage/async-storage";

// Country codes data
const countryCodes = [
  { code: '+1', flag: '🇺🇸', name: 'United States' },
  { code: '+44', flag: '🇬🇧', name: 'United Kingdom' },
  { code: '+91', flag: '🇮🇳', name: 'India' },
  { code: '+86', flag: '🇨🇳', name: 'China' },
  { code: '+81', flag: '🇯🇵', name: 'Japan' },
  { code: '+49', flag: '🇩🇪', name: 'Germany' },
  { code: '+33', flag: '🇫🇷', name: 'France' },
  { code: '+39', flag: '🇮🇹', name: 'Italy' },
  { code: '+34', flag: '🇪🇸', name: 'Spain' },
  { code: '+7', flag: '🇷🇺', name: 'Russia' },
  { code: '+55', flag: '🇧🇷', name: 'Brazil' },
  { code: '+52', flag: '🇲🇽', name: 'Mexico' },
  { code: '+61', flag: '🇦🇺', name: 'Australia' },
  { code: '+64', flag: '🇳🇿', name: 'New Zealand' },
  { code: '+27', flag: '🇿🇦', name: 'South Africa' },
  { code: '+20', flag: '🇪🇬', name: 'Egypt' },
  { code: '+971', flag: '🇦🇪', name: 'UAE' },
  { code: '+966', flag: '🇸🇦', name: 'Saudi Arabia' },
  { code: '+212', flag: '🇲🇦', name: 'Morocco' },
  { code: '+216', flag: '🇹🇳', name: 'Tunisia' },
  { code: '+213', flag: '🇩🇿', name: 'Algeria' },
  { code: '+962', flag: '🇯🇴', name: 'Jordan' },
  { code: '+963', flag: '🇸🇾', name: 'Syria' },
  { code: '+964', flag: '🇮🇶', name: 'Iraq' },
  { code: '+965', flag: '🇰🇼', name: 'Kuwait' },
  { code: '+966', flag: '🇸🇦', name: 'Saudi Arabia' },
  { code: '+968', flag: '🇴🇲', name: 'Oman' },
  { code: '+974', flag: '🇶🇦', name: 'Qatar' },
  { code: '+961', flag: '🇱🇧', name: 'Lebanon' },
  { code: '+970', flag: '🇵🇸', name: 'Palestine' },
];

export default function Profile() {
  const { t, i18n } = useTranslation();
  const isRTL = I18nManager.isRTL || i18n.language === "ar";

  const [file, setFile] = useState<any>(null);
  const [editProfile, setEditProfile] = useState(false);
  const [editContact, setEditContact] = useState(false);
  const [editPassword, setEditPassword] = useState(false);
  const [showImageOptions, setShowImageOptions] = useState(false);
  const [loading, setLoading] = useState(false);
  const [profileLoading, setProfileLoading] = useState(false);
  const [contactLoading, setContactLoading] = useState(false);
  const [passwordLoading, setPasswordLoading] = useState(false);
  const [addingEmail, setAddingEmail] = useState(false);
  const [addingPhone, setAddingPhone] = useState(false);

  // Country code selection states
  const [showCountryCodes, setShowCountryCodes] = useState(false);
  const [selectedCountry, setSelectedCountry] = useState(countryCodes[0]);
  const [searchQuery, setSearchQuery] = useState("");

  const [showOldPassword, setShowOldPassword] = useState(false);
  const [showNewPassword, setShowNewPassword] = useState(false);
  const [showConfirmPassword, setShowConfirmPassword] = useState(false);

  const { user, setUser } = useAuth();
  const router = useRouter();
  const { farmId } = useLocalSearchParams();

  const [profileData, setProfileData] = useState({
    fullName: "",
    organization: "",
  });

  const [contactData, setContactData] = useState({
    email: "",
    phoneNumber: "",
  });

  const [passwords, setPasswords] = useState({
    oldPassword: "",
    newPassword: "",
    confirmPassword: "",
  });

  const [errors, setErrors] = useState<any>({});
  const [popupMessage, setPopupMessage] = useState<string | null>(null);
  const popupAnim = useRef(new Animated.Value(0)).current;
  const progressAnim = useRef(new Animated.Value(1)).current;

  useEffect(() => {
    if (user) {
      setProfileData({
        fullName: user?.fullName || "",
        organization: user?.organization || "",
      });
      setContactData({
        email: user?.email || "",
        phoneNumber: user?.phoneNumber || "",
      });
      
      // Try to detect country code from existing phone number
      if (user?.phoneNumber) {
        const detectedCountry = detectCountryCode(user.phoneNumber);
        if (detectedCountry) {
          setSelectedCountry(detectedCountry);
        }
      }
    }
  }, [user]);

  // Function to detect country code from phone number
  const detectCountryCode = (phoneNumber: string) => {
    for (const country of countryCodes) {
      if (phoneNumber.startsWith(country.code)) {
        return country;
      }
    }
    return countryCodes[0]; // Default to first country if not detected
  };

  const showPopup = (msg: string) => {
    setPopupMessage(msg);
    progressAnim.setValue(1);

    Animated.timing(popupAnim, {
      toValue: 1,
      duration: 400,
      easing: Easing.out(Easing.cubic),
      useNativeDriver: true,
    }).start();

    Animated.timing(progressAnim, {
      toValue: 0,
      duration: 4000,
      easing: Easing.linear,
      useNativeDriver: false,
    }).start();

    setTimeout(() => {
      hidePopup();
    }, 4000);
  };

  const hidePopup = () => {
    Animated.timing(popupAnim, {
      toValue: 0,
      duration: 300,
      easing: Easing.in(Easing.cubic),
      useNativeDriver: true,
    }).start(() => {
      setPopupMessage(null);
    });
  };

  // Filter countries based on search
  const filteredCountries = countryCodes.filter(country =>
    country.name.toLowerCase().includes(searchQuery.toLowerCase()) ||
    country.code.includes(searchQuery)
  );

  // Request camera permissions
  const requestCameraPermission = async () => {
    const { status } = await ImagePicker.requestCameraPermissionsAsync();
    if (status !== "granted") {
      Alert.alert(t("cameraPermissionRequired"), t("cameraPermissionMessage"), [
        { text: t("OK") },
      ]);
      return false;
    }
    return true;
  };

  // Request gallery permissions
  const requestGalleryPermission = async () => {
    const { status } = await ImagePicker.requestMediaLibraryPermissionsAsync();
    if (status !== "granted") {
      Alert.alert(
        t("galleryPermissionRequired"),
        t("galleryPermissionMessage"),
        [{ text: t("OK") }]
      );
      return false;
    }
    return true;
  };

  // Open camera
  const takePhoto = async () => {
    const hasPermission = await requestCameraPermission();
    if (!hasPermission) return;

    try {
      const result = await ImagePicker.launchCameraAsync({
        mediaTypes: ImagePicker.MediaTypeOptions.Images,
        allowsEditing: true,
        aspect: [1, 1],
        quality: 0.5,
      });

      if (!result.canceled) {
        setFile(result.assets[0]);
        setShowImageOptions(false);
      }
    } catch (error) {
      console.error("Error taking photo:", error);
      Alert.alert(t("error"), t("failedToTakePhoto"));
    }
  };

  // Open gallery
  const pickFromGallery = async () => {
    const hasPermission = await requestGalleryPermission();
    if (!hasPermission) return;

    try {
      const result = await ImagePicker.launchImageLibraryAsync({
        mediaTypes: ImagePicker.MediaTypeOptions.Images,
        allowsEditing: true,
        aspect: [1, 1],
        quality: 0.7,
      });

      if (!result.canceled) {
        setFile(result.assets[0]);
        setShowImageOptions(false);
      }
    } catch (error) {
      console.error("Error picking image:", error);
      Alert.alert(t("error"), t("failedToPickImage"));
    }
  };

  // Show image source options
  const showImageSourceOptions = () => {
    setShowImageOptions(true);
  };

  const removeImage = () => {
    setFile(null);
    setShowImageOptions(false);
  };

  const handleProfileSave = async () => {
    setErrors({});
    const tempErrors: any = {};
    if (!profileData.fullName.trim())
      tempErrors.fullName = t("profileSetup.errors.fullName");

    if (Object.keys(tempErrors).length > 0) {
      setErrors(tempErrors);
      return;
    }

    setProfileLoading(true);
    try {
      const data = new FormData();
      data.append("fullName", profileData.fullName);
      data.append("organization", profileData.organization || "");
      if (file) {
        data.append("avatar", {
          uri: file.uri,
          name: file.fileName || "avatar.jpg",
          type: "image/jpeg",
        } as any);
      }
      
      let updated = await axios.patch(`${BASE_URL}/users/update-user/${user.userId}`, data, {
        headers: { "Content-Type": "multipart/form-data" },
      });
       
      await AsyncStorage.setItem('token', updated?.data?.access_token)
      const updatedUser = await getMe();
      setUser(updatedUser);
      setEditProfile(false);
      setFile(null);
      setShowImageOptions(false);
      showPopup(t("Profile updated successfully"));
    } catch (err: any) {
      console.log("Update error:", err.response?.data);
      setErrors({ global: err.response?.data?.message || t("Update failed") });
    } finally {
      setProfileLoading(false);
    }
  };

  const handleContactSave = async () => {
    setErrors({});
    const tempErrors: any = {};
    
    // Email validation
    if (!contactData.email.trim()) {
      tempErrors.email = t("errors.emailRequired");
    } else if (!/\S+@\S+\.\S+/.test(contactData.email)) {
      tempErrors.email = t("errors.emailInvalid");
    }

    // Phone validation (only if phone number is being added/edited)
    if (addingPhone || user?.phoneNumber) {
      const phoneWithoutSpaces = contactData.phoneNumber.replace(/\s/g, '');
      const phoneWithoutCountryCode = phoneWithoutSpaces.replace(selectedCountry.code, '');
      
      if (!phoneWithoutCountryCode.trim()) {
        tempErrors.phoneNumber = t("errors.phoneRequired");
      } else if (phoneWithoutCountryCode.length < 7) {
        tempErrors.phoneNumber = t("errors.phoneInvalid");
      }
    }

    if (Object.keys(tempErrors).length > 0) {
      setErrors(tempErrors);
      return;
    }

    setContactLoading(true);
    try {
      const data = new FormData();
      data.append("email", contactData.email);
      
      // Only append phoneNumber if it has a value and user is adding/editing phone
      if ((addingPhone || user?.phoneNumber) && contactData.phoneNumber.trim()) {
        // Combine country code with phone number
        const fullPhoneNumber = selectedCountry.code + contactData.phoneNumber.replace(/\s/g, '');
        data.append("phoneNumber", fullPhoneNumber);
      } else if (!contactData.phoneNumber.trim() && user?.phoneNumber) {
        // If phone number is empty but user previously had one, remove it
        data.append("phoneNumber", "");
      }
      
      let updated = await axios.patch(`${BASE_URL}/users/update-user/${user.userId}`, data, {
        headers: { "Content-Type": "multipart/form-data" },
      });
       
      await AsyncStorage.setItem('token', updated?.data?.access_token)
      const updatedUser = await getMe();
      setUser(updatedUser);
      setEditContact(false);
      setAddingEmail(false);
      setAddingPhone(false);
      showPopup(t("Contact information updated successfully"));
    } catch (err: any) {
      console.log("Update error:", err.response?.data);
      setErrors({ global: err.response?.data?.message || t("Update failed") });
    } finally {
      setContactLoading(false);
    }
  };

  const handlePasswordSave = async () => {
    setErrors({});
    const tempErrors: any = {};
    if (!passwords.oldPassword.trim())
      tempErrors.oldPassword = t("errors.passwordRequired");
    if (!passwords.newPassword.trim())
      tempErrors.newPassword = t("errors.passwordRequired");
    if (passwords.newPassword !== passwords.confirmPassword)
      tempErrors.confirmPassword = t("errors.passwordMismatch");

    if (Object.keys(tempErrors).length > 0) {
      setErrors(tempErrors);
      return;
    }

    setPasswordLoading(true);
    try {
      await axios.patch(`${BASE_URL}/users/update-password/${user.userId}`, {
        oldPassword: passwords.oldPassword,
        newPassword: passwords.newPassword,
      });
      setEditPassword(false);
      setPasswords({ oldPassword: "", newPassword: "", confirmPassword: "" });
      showPopup(t("Password updated successfully"));
      setUser(await getMe())
    } catch (err: any) {
      setErrors({
        global: err.response?.data?.message || t("Password update failed"),
      });
    } finally {
      setPasswordLoading(false);
    }
  };

  // Get farm ID for navigation
  const getFarmId = () => {
    return farmId || user?.farms?.[0]?.farmId || user?.farms?.[0]?.id;
  };

  // Format phone number for display (remove country code for display)
  const formatPhoneNumberForDisplay = (phone: string) => {
    if (!phone) return "";
    
    // Remove country code for display in input
    for (const country of countryCodes) {
      if (phone.startsWith(country.code)) {
        return phone.substring(country.code.length).trim();
      }
    }
    
    return phone;
  };

  // Handle adding email
  const handleAddEmail = () => {
    setAddingEmail(true);
    setEditContact(true);
  };

  // Handle adding phone
  const handleAddPhone = () => {
    setAddingPhone(true);
    setEditContact(true);
    // Reset phone number when adding new
    setContactData(prev => ({ ...prev, phoneNumber: "" }));
  };

  // Handle removing phone
  const handleRemovePhone = () => {
    setContactData(prev => ({ ...prev, phoneNumber: "" }));
    setAddingPhone(false);
    // If no other fields are being edited, exit edit mode
    if (!addingEmail && !user?.email) {
      setEditContact(false);
    }
  };

  // Cancel adding contact
  const handleCancelContact = () => {
    setEditContact(false);
    setAddingEmail(false);
    setAddingPhone(false);
    setErrors({});
  };

  // Handle country code selection
  const handleCountrySelect = (country: any) => {
    setSelectedCountry(country);
    setShowCountryCodes(false);
    setSearchQuery("");
  };

  // Loading state for user data
  if (!user) {
    return (
      <View className="flex-1 bg-gradient-to-b from-blue-50 to-white justify-center items-center">
        <View className="items-center">
          <View className="w-16 h-16 bg-blue-100 rounded-full items-center justify-center mb-4">
            <User size={32} color="#3B82F6" />
          </View>
          <Text className="text-lg text-gray-600 font-medium">
            {t("Loading profile...")}
          </Text>
        </View>
      </View>
    );
  }

  return (
    <View className="flex-1 bg-gray-50">
      {/* Success Popup */}
      {popupMessage && (
        <Animated.View
          style={{
            transform: [
              {
                translateY: popupAnim.interpolate({
                  inputRange: [0, 1],
                  outputRange: [-100, 0],
                }),
              },
            ],
            opacity: popupAnim,
          }}
          className="absolute top-20 left-4 right-4 z-50"
        >
          <View className="bg-white rounded-2xl shadow-2xl border border-green-100 p-4 mx-4">
            <View className="flex-row items-center">
              <View className="bg-green-50 p-2 rounded-full">
                <CheckCircle2 size={24} color="#10B981" />
              </View>
              <View className="flex-1 ml-3">
                <Text className="text-green-800 font-semibold text-base">
                  {t("Success")}
                </Text>
                <Text className="text-green-600 text-sm mt-1">
                  {popupMessage}
                </Text>
              </View>
              <TouchableOpacity
                onPress={hidePopup}
                className="p-1"
                hitSlop={{ top: 10, bottom: 10, left: 10, right: 10 }}
              >
                <X size={18} color="#6B7280" />
              </TouchableOpacity>
            </View>

            {/* Progress bar */}
            <View className="h-1 bg-green-200 rounded-full mt-3 overflow-hidden">
              <Animated.View
                style={{
                  width: progressAnim.interpolate({
                    inputRange: [0, 1],
                    outputRange: ["0%", "100%"],
                  }),
                }}
                className="h-full bg-green-500 rounded-full"
              />
            </View>
          </View>
        </Animated.View>
      )}

      {/* Country Codes Modal */}
      <Modal
        visible={showCountryCodes}
        animationType="slide"
        transparent={true}
        onRequestClose={() => setShowCountryCodes(false)}
      >
        <View className="flex-1 bg-black bg-opacity-50 justify-center p-4">
          <View className="bg-white rounded-2xl max-h-3/4">
            <View className="p-4 border-b border-gray-200">
              <View className={`flex-row items-center ${isRTL ? "flex-row-reverse" : "flex-row"} justify-between`}>
                <Text className="text-lg font-bold text-gray-900">
                  {t("Select Country Code")}
                </Text>
                <TouchableOpacity onPress={() => setShowCountryCodes(false)}>
                  <X size={24} color="#6B7280" />
                </TouchableOpacity>
              </View>
              
              {/* Search Bar */}
              <View className={`flex-row items-center bg-gray-100 rounded-lg px-3 py-2 mt-3 ${isRTL ? "flex-row-reverse" : "flex-row"}`}>
                <Search size={20} color="#6B7280" />
                <TextInput
                  placeholder={t("Search countries...")}
                  value={searchQuery}
                  onChangeText={setSearchQuery}
                  className={`flex-1 ${isRTL ? "text-right mr-2" : "ml-2"} text-gray-700`}
                  placeholderTextColor="#9CA3AF"
                />
              </View>
            </View>

            <FlatList
              data={filteredCountries}
              keyExtractor={(item) => item.code}
              renderItem={({ item }) => (
                <TouchableOpacity
                  className={`flex-row items-center px-4 py-3 border-b border-gray-100 ${
                    isRTL ? "flex-row-reverse" : "flex-row"
                  }`}
                  onPress={() => handleCountrySelect(item)}
                >
                  <Text className="text-xl mr-3">{item.flag}</Text>
                  <Text className="text-gray-700 font-medium flex-1">
                    {item.name}
                  </Text>
                  <Text className="text-gray-500">{item.code}</Text>
                </TouchableOpacity>
              )}
              className="max-h-96"
            />
          </View>
        </View>
      </Modal>

      {/* Header */}
      <View className="bg-white pt-12 pb-4 px-6 shadow-sm border-b border-gray-200">
        <View className={`flex-row ${isRTL ? "flex-row-reverse" : "flex-row"} items-center justify-between`}>
          <TouchableOpacity
            onPress={() => {
              const targetFarmId = getFarmId();
              if (targetFarmId) {
                router.push(`/(home)/${targetFarmId}/detection`);
              } else {
                router.push("/(home)");
              }
            }}
            className="w-10 h-10 bg-gray-100 rounded-full items-center justify-center"
          >
            <ArrowLeft size={20} color="#374151" />
          </TouchableOpacity>
          <Text className="text-xl font-bold text-gray-900">
            {t("Profile")}
          </Text>
          <View className="w-10" />
        </View>
      </View>

      <ScrollView className="flex-1 pt-6">
        <View className="px-6 pb-8">
          {/* Profile Section */}
          <View className="bg-white rounded-2xl p-6 mb-6 shadow-sm border border-gray-200">
            <View className={`${isRTL ? "flex-row-reverse" : "flex-row"} justify-between items-center mb-6`}>
              <View className={`${isRTL ? "flex-row-reverse" : "flex-row"} items-center`}>
                <View className="w-10 h-10 bg-purple-100 rounded-lg items-center justify-center">
                  <User size={20} color="#8B5CF6" />
                </View>
                <Text className={`text-lg font-bold text-gray-900 ${isRTL ? "mr-3" : "ml-3"}`}>
                  {t("personalInformation")}
                </Text>
              </View>
              {!editProfile && (
                <TouchableOpacity
                  className="bg-[#00B050] px-4 py-2 rounded-lg flex-row items-center"
                  onPress={() => setEditProfile(true)}
                >
                  <Edit3 size={16} color="white" />
                  <Text className="text-white font-semibold ml-2">
                    {t("Edit")}
                  </Text>
                </TouchableOpacity>
              )}
            </View>

            {editProfile ? (
              <>
                {/* Profile Image */}
                <View className="items-center mb-6">
                  <TouchableOpacity onPress={showImageSourceOptions}>
                    <Image
                      source={
                        file
                          ? { uri: file.uri }
                          : user?.profileImageUrl
                          ? { uri: BASE_URL + user.profileImageUrl }
                          : require("../../../assets/user.png")
                      }
                      className="h-32 w-32 rounded-full border-4 border-white shadow-lg"
                    />
                  </TouchableOpacity>
                  <TouchableOpacity
                    onPress={showImageSourceOptions}
                    className="mt-3 bg-indigo-100 px-4 py-2 rounded-full flex-row items-center"
                  >
                    <Camera size={16} color="#4F46E5" />
                    <Text className="text-indigo-700 font-medium ml-2">
                      {t("Change Photo")}
                    </Text>
                  </TouchableOpacity>
                </View>

                {/* Image Source Options Modal */}
                {showImageOptions && (
                  <View className="absolute top-0 left-0 right-0 bottom-0 bg-black bg-opacity-50 justify-center items-center z-50">
                    <View className="bg-white rounded-2xl p-6 m-4 w-80">
                      <Text className="text-lg font-bold text-center mb-4 text-gray-900">
                        {t("Choose Photo Source")}
                      </Text>

                      <TouchableOpacity
                        className="flex-row items-center p-4 border-b border-gray-200"
                        onPress={takePhoto}
                      >
                        <Camera size={24} color="#4F46E5" />
                        <Text className="ml-3 text-lg text-gray-700">{t("Take Photo")}</Text>
                      </TouchableOpacity>

                      <TouchableOpacity
                        className="flex-row items-center p-4 border-b border-gray-200"
                        onPress={pickFromGallery}
                      >
                        <ImageIcon size={24} color="#4F46E5" />
                        <Text className="ml-3 text-lg text-gray-700">
                          {t("Choose from Gallery")}
                        </Text>
                      </TouchableOpacity>

                      <TouchableOpacity
                        className="flex-row items-center p-4 justify-center mt-2"
                        onPress={() => setShowImageOptions(false)}
                      >
                        <Text className="text-red-600 text-lg font-medium">
                          {t("Cancel")}
                        </Text>
                      </TouchableOpacity>
                    </View>
                  </View>
                )}

                {/* Form Fields */}
                {[
                  { key: "fullName", icon: User, placeholder: t("Full name"), required: true },
                  { key: "organization", icon: Building, placeholder: t("Organization"), required: false },
                ].map(({ key, icon: Icon, placeholder, required }) => (
                  <View key={key} className="mb-4">
                    <View className={`flex-row items-center border border-gray-300 rounded-xl p-4 bg-white ${
                      errors[key] ? "border-red-500" : ""
                    }`}>
                      <Icon size={20} color="#6B7280" />
                      <TextInput
                        value={profileData[key as keyof typeof profileData]}
                        onChangeText={(text) =>
                          setProfileData({ ...profileData, [key]: text })
                        }
                        placeholder={placeholder}
                        className={`flex-1 p-0 ${isRTL ? "text-right mr-3" : "ml-3"}`}
                        placeholderTextColor="#9CA3AF"
                      />
                    </View>
                    {errors[key] && (
                      <Text className="text-red-600 mt-2 text-sm">
                        {errors[key]}
                      </Text>
                    )}
                  </View>
                ))}

                {errors.global && (
                  <Text className="text-red-600 mb-4 text-sm text-center">
                    {errors.global}
                  </Text>
                )}

                {/* Actions */}
                <View className={`flex-row ${isRTL ? "flex-row-reverse" : "flex-row"} justify-end gap-3 mt-4`}>
                  <TouchableOpacity
                    onPress={() => {
                      setEditProfile(false);
                      setShowImageOptions(false);
                      setFile(null);
                      setErrors({});
                    }}
                    className="px-6 py-3 border border-gray-300 rounded-xl"
                  >
                    <Text className="text-gray-700 font-semibold">
                      {t("Cancel")}
                    </Text>
                  </TouchableOpacity>
                  <TouchableOpacity
                    className="bg-indigo-600 px-6 py-3 rounded-xl flex-row items-center"
                    onPress={handleProfileSave}
                    disabled={profileLoading}
                  >
                    {profileLoading ? (
                      <ActivityIndicator color="#fff" size="small" />
                    ) : (
                      <>
                        <Save size={16} color="white" />
                        <Text className="text-white font-semibold ml-2">
                          {t("Save")}
                        </Text>
                      </>
                    )}
                  </TouchableOpacity>
                </View>
              </>
            ) : (
              /* Profile Display */
              <View className={`${isRTL ? "flex-row-reverse" : "flex-row"} items-start`}>
                <Image
                  source={
                    user?.profileImageUrl
                      ? { uri: BASE_URL + user.profileImageUrl }
                      : require("../../../assets/user.png")
                  }
                  className="h-20 w-20 rounded-full border-4 border-white shadow-lg"
                />
                <View className={`flex-1 ${isRTL ? "mr-4 items-end" : "ml-4"}`}>
                  <Text className="text-xl font-bold text-gray-900">
                    {user?.fullName}
                  </Text>
                  
                  {/* Role - Always shows */}
                  <View className={`flex-row items-center mt-1 ${isRTL ? "flex-row-reverse" : "flex-row"}`}>
                    <User size={16} color="#6B7280" />
                    <Text className={`text-blue-600 font-medium ${isRTL ? "mr-2" : "ml-2"}`}>
                      {user?.role}
                    </Text>
                  </View>

                  {/* Organization - Only shows if exists */}
                  {user?.organization && (
                    <View className={`flex-row items-center mt-1 ${isRTL ? "flex-row-reverse" : "flex-row"}`}>
                      <Building size={16} color="#6B7280" />
                      <Text className={`text-gray-600 ${isRTL ? "mr-2" : "ml-2"}`}>
                        {user.organization}
                      </Text>
                    </View>
                  )}
                </View>
              </View>
            )}
          </View>

          {/* Contact Information Section */}
          <View className="bg-white rounded-2xl p-6 mb-6 shadow-sm border border-gray-200">
            <View className={`${isRTL ? "flex-row-reverse" : "flex-row"} justify-between items-center mb-6`}>
              <View className={`${isRTL ? "flex-row-reverse" : "flex-row"} items-center`}>
                <View className="w-10 h-10 bg-green-100 rounded-lg items-center justify-center">
                  <Contact size={20} color="#10B981" />
                </View>
                <Text className={`text-lg font-bold text-gray-900 ${isRTL ? "mr-3" : "ml-3"}`}>
                  {t("contactInformation")}
                </Text>
              </View>
              {!editContact && (user?.email || user?.phoneNumber) && (
                <TouchableOpacity
                  className="bg-[#00B050] px-4 py-2 rounded-lg flex-row items-center"
                  onPress={() => setEditContact(true)}
                >
                  <Edit3 size={16} color="white" />
                  <Text className="text-white font-semibold ml-2">
                    {t("Edit")}
                  </Text>
                </TouchableOpacity>
              )}
            </View>

            {editContact ? (
              <>
                {/* Contact Form Fields - Only show fields that are being added or already exist */}
                <View className="space-y-4">
                  {/* Email Field - Show if adding email or email already exists */}
                  {(addingEmail || user?.email) && (
                    <View className="mb-4">
                      <View className={`flex-row items-center border border-gray-300 rounded-xl p-4 bg-white ${
                        errors.email ? "border-red-500" : ""
                      }`}>
                        <Mail size={20} color="#6B7280" />
                        <TextInput
                          value={contactData.email}
                          onChangeText={(text) =>
                            setContactData({ ...contactData, email: text })
                          }
                          placeholder={t("Email address")}
                          className={`flex-1 p-0 ${isRTL ? "text-right mr-3" : "ml-3"}`}
                          keyboardType="email-address"
                          placeholderTextColor="#9CA3AF"
                          autoFocus={addingEmail}
                        />
                      </View>
                      {errors.email && (
                        <Text className="text-red-600 mt-2 text-sm">
                          {errors.email}
                        </Text>
                      )}
                    </View>
                  )}

                  {/* Phone Field - Show if adding phone or phone already exists */}
                  {(addingPhone || user?.phoneNumber) && (
                    <View className="mb-4">
                      <Text className="text-sm text-gray-700 mb-2 font-medium">
                        {t("Phone number")}
                      </Text>
                      <View className={`flex-row items-center border border-gray-300 rounded-xl p-2 bg-white ${
                        errors.phoneNumber ? "border-red-500" : ""
                      }`}>
                        {/* Country Code Selector */}
                        <TouchableOpacity
                          className={`flex-row items-center px-3 py-2 border-r border-gray-300 ${
                            isRTL ? "flex-row-reverse" : "flex-row"
                          }`}
                          onPress={() => setShowCountryCodes(true)}
                        >
                          <Text className="text-lg mr-1">{selectedCountry.flag}</Text>
                          <Text className="text-gray-700 font-medium">
                            {selectedCountry.code}
                          </Text>
                          <ChevronDown size={16} color="#6B7280" className="ml-1" />
                        </TouchableOpacity>

                        {/* Phone Number Input */}
                        <TextInput
                          value={contactData.phoneNumber}
                          onChangeText={(text) => {
                            // Allow only numbers and spaces
                            const cleanedText = text.replace(/[^\d\s]/g, '');
                            setContactData({ ...contactData, phoneNumber: cleanedText });
                          }}
                          placeholder={t("Phone number")}
                          className={`flex-1 p-3 ${isRTL ? "text-right" : "text-left"}`}
                          keyboardType="phone-pad"
                          placeholderTextColor="#9CA3AF"
                          autoFocus={addingPhone && !addingEmail}
                        />

                        {/* Remove Phone Button */}
                        <TouchableOpacity
                          onPress={handleRemovePhone}
                          className="p-2"
                        >
                          <Trash2 size={20} color="#EF4444" />
                        </TouchableOpacity>
                      </View>
                      {errors.phoneNumber && (
                        <Text className="text-red-600 mt-2 text-sm">
                          {errors.phoneNumber}
                        </Text>
                      )}
                    </View>
                  )}

                  {/* Add More Buttons - Only show if not all fields are being edited */}
                  {!(user?.email && user?.phoneNumber) && (
                    <View className={`flex-row ${isRTL ? "flex-row-reverse" : "flex-row"} gap-3 mb-4`}>
                      {!user?.email && !addingEmail && (
                        <TouchableOpacity
                          className="flex-1 bg-gray-100 border border-dashed border-gray-300 rounded-xl p-4 flex-row items-center justify-center"
                          onPress={handleAddEmail}
                        >
                          <Plus size={16} color="#6B7280" />
                          <Text className="text-gray-700 font-medium ml-2">
                            {t("Add Email")}
                          </Text>
                        </TouchableOpacity>
                      )}
                      {!user?.phoneNumber && !addingPhone && (
                        <TouchableOpacity
                          className="flex-1 bg-gray-100 border border-dashed border-gray-300 rounded-xl p-4 flex-row items-center justify-center"
                          onPress={handleAddPhone}
                        >
                          <Plus size={16} color="#6B7280" />
                          <Text className="text-gray-700 font-medium ml-2">
                            {t("Add Phone")}
                          </Text>
                        </TouchableOpacity>
                      )}
                    </View>
                  )}
                </View>

                {errors.global && (
                  <Text className="text-red-600 mb-4 text-sm text-center">
                    {errors.global}
                  </Text>
                )}

                {/* Actions - Only show if at least one field is being edited */}
                {(addingEmail || addingPhone || user?.email || user?.phoneNumber) && (
                  <View className={`flex-row ${isRTL ? "flex-row-reverse" : "flex-row"} justify-end gap-3 mt-4`}>
                    <TouchableOpacity
                      onPress={handleCancelContact}
                      className="px-6 py-3 border border-gray-300 rounded-xl"
                    >
                      <Text className="text-gray-700 font-semibold">
                        {t("Cancel")}
                      </Text>
                    </TouchableOpacity>
                    <TouchableOpacity
                      className="bg-indigo-600 px-6 py-3 rounded-xl flex-row items-center"
                      onPress={handleContactSave}
                      disabled={contactLoading}
                    >
                      {contactLoading ? (
                        <ActivityIndicator color="#fff" size="small" />
                      ) : (
                        <>
                          <Save size={16} color="white" />
                          <Text className="text-white font-semibold ml-2">
                            {t("Save")}
                          </Text>
                        </>
                      )}
                    </TouchableOpacity>
                  </View>
                )}
              </>
            ) : (
              /* Contact Information Display */
              <View className="space-y-4">
                {/* Email - Show if exists, otherwise show Add button */}
                {user?.email ? (
                  <View className={`flex-row items-center ${isRTL ? "flex-row-reverse" : "flex-row"}`}>
                    <View className="w-10 h-10 bg-blue-100 rounded-full items-center justify-center">
                      <Mail size={20} color="#3B82F6" />
                    </View>
                    <View className={`flex-1 ${isRTL ? "mr-3 items-end" : "ml-3"}`}>
                      <Text className="text-sm text-gray-500">{t("email")}</Text>
                      <Text className="text-gray-900 font-medium">{user?.email}</Text>
                    </View>
                  </View>
                ) : (
                  <TouchableOpacity
                    className={`flex-row items-center ${isRTL ? "flex-row-reverse" : "flex-row"} bg-gray-50 rounded-xl p-4 border border-dashed border-gray-300`}
                    onPress={handleAddEmail}
                  >
                    <View className="w-10 h-10 bg-blue-100 rounded-full items-center justify-center">
                      <Plus size={20} color="#3B82F6" />
                    </View>
                    <View className={`flex-1 ${isRTL ? "mr-3 items-end" : "ml-3"}`}>
                      <Text className="text-sm text-gray-500">{t("email")}</Text>
                      <Text className="text-indigo-600 font-medium">{t("Add Email")}</Text>
                    </View>
                  </TouchableOpacity>
                )}

                {/* Phone - Show if exists, otherwise show Add button */}
                {user?.phoneNumber ? (
                  <View className={`flex-row items-center ${isRTL ? "flex-row-reverse" : "flex-row"}`}>
                    <View className="w-10 h-10 bg-green-100 rounded-full items-center justify-center">
                      <Phone size={20} color="#10B981" />
                    </View>
                    <View className={`flex-1 ${isRTL ? "mr-3 items-end" : "ml-3"}`}>
                      <Text className="text-sm text-gray-500">{t("Phone number")}</Text>
                      <Text className="text-gray-900 font-medium">
                        {user.phoneNumber}
                      </Text>
                    </View>
                  </View>
                ) : (
                  <TouchableOpacity
                    className={`flex-row items-center ${isRTL ? "flex-row-reverse" : "flex-row"} bg-gray-50 rounded-xl p-4 border border-dashed border-gray-300`}
                    onPress={handleAddPhone}
                  >
                    <View className="w-10 h-10 bg-green-100 rounded-full items-center justify-center">
                      <Plus size={20} color="#10B981" />
                    </View>
                    <View className={`flex-1 ${isRTL ? "mr-3 items-end" : "ml-3"}`}>
                      <Text className="text-sm text-gray-500">{t("Phone number")}</Text>
                      <Text className="text-indigo-600 font-medium">{t("Add Phone")}</Text>
                    </View>
                  </TouchableOpacity>
                )}
              </View>
            )}
          </View>

          {/* Password Section */}
          <View className="bg-white rounded-2xl p-6 shadow-sm border border-gray-200">
            <View className={`${isRTL ? "flex-row-reverse" : "flex-row"} items-center mb-6`}>
              <View className="w-10 h-10 bg-blue-100 rounded-lg items-center justify-center">
                <Key size={20} color="#3B82F6" />
              </View>
              <Text className={`text-lg font-bold text-gray-900 ${isRTL ? "mr-3" : "ml-3"}`}>
                {t("Change Password")}
              </Text>
            </View>

            {editPassword ? (
              <>
                {[
                  { key: "oldPassword", show: showOldPassword, setShow: setShowOldPassword, placeholder: t("Old Password") },
                  { key: "newPassword", show: showNewPassword, setShow: setShowNewPassword, placeholder: t("New Password") },
                  { key: "confirmPassword", show: showConfirmPassword, setShow: setShowConfirmPassword, placeholder: t("Confirm New Password") },
                ].map(({ key, show, setShow, placeholder }) => (
                  <View key={key} className="mb-4">
                    <View className={`flex-row items-center border border-gray-300 rounded-xl p-4 bg-white ${
                      errors[key] ? "border-red-500" : ""
                    }`}>
                      <Key size={20} color="#6B7280" />
                      <TextInput
                        value={passwords[key as keyof typeof passwords]}
                        onChangeText={(text) =>
                          setPasswords({ ...passwords, [key]: text })
                        }
                        placeholder={placeholder}
                        secureTextEntry={!show}
                        className={`flex-1 p-0 ${isRTL ? "text-right mr-3" : "ml-3"}`}
                        placeholderTextColor="#9CA3AF"
                      />
                      <TouchableOpacity onPress={() => setShow(!show)}>
                        {show ? <EyeOff size={20} color="#6B7280" /> : <Eye size={20} color="#6B7280" />}
                      </TouchableOpacity>
                    </View>
                    {errors[key] && (
                      <Text className="text-red-600 mt-2 text-sm">
                        {errors[key]}
                      </Text>
                    )}
                  </View>
                ))}

                {errors.global && (
                  <Text className="text-red-600 mb-4 text-sm text-center">
                    {errors.global}
                  </Text>
                )}

                <View className={`flex-row ${isRTL ? "flex-row-reverse" : "flex-row"} justify-end gap-3 mt-4`}>
                  <TouchableOpacity
                    onPress={() => {
                      setEditPassword(false);
                      setPasswords({ oldPassword: "", newPassword: "", confirmPassword: "" });
                      setErrors({});
                    }}
                    className="px-6 py-3 border border-gray-300 rounded-xl"
                  >
                    <Text className="text-gray-700 font-semibold">
                      {t("Cancel")}
                    </Text>
                  </TouchableOpacity>
                  <TouchableOpacity
                    className="bg-indigo-600 px-6 py-3 rounded-xl flex-row items-center"
                    onPress={handlePasswordSave}
                    disabled={passwordLoading}
                  >
                    {passwordLoading ? (
                      <ActivityIndicator color="#fff" size="small" />
                    ) : (
                      <>
                        <Save size={16} color="white" />
                        <Text className="text-white font-semibold ml-2">
                          {t("Save")}
                        </Text>
                      </>
                    )}
                  </TouchableOpacity>
                </View>
              </>
            ) : (
              <TouchableOpacity
                className="bg-[#00B050] px-6 py-3 rounded-xl flex-row items-center justify-center"
                onPress={() => setEditPassword(true)}
              >
                <Key size={20} color="white" />
                <Text className="text-white font-semibold ml-2">
                  {t("Change Password")}
                </Text>
              </TouchableOpacity>
            )}
          </View>
        </View>
      </ScrollView>
    </View>
  );
}