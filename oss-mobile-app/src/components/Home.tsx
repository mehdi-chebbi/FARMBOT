import React, { useState, useRef, useEffect } from "react";
import {
  View,
  Text,
  TextInput,
  Image,
  ScrollView,
  TouchableOpacity,
  KeyboardAvoidingView,
  Platform,
  Alert,
  ActionSheetIOS,
  I18nManager,
  ActivityIndicator,
  Modal,
  Animated,
} from "react-native";
import {
  ArrowUp,
  AudioLines,
  Image as ImageIcon,
  ThumbsUp,
  ThumbsDown,
  X,
  AlertTriangle,
  AlertCircle,
} from "lucide-react-native";
import * as ImagePicker from "expo-image-picker";
import { Audio } from "expo-av";
import { useRoute } from "@react-navigation/native";
import axios from "axios";
import { BASE_URL } from "@env";
import TypingDots from "./TypingDots";
import { useTranslation } from "react-i18next";
import { useAuth } from "@/context/AuthContext";

// Custom Alert Component
const CustomAlert = ({
  visible,
  onClose,
  title,
  message,
  type = "error",
}: {
  visible: boolean;
  onClose: () => void;
  title: string;
  message: string;
  type?: "error" | "warning";
}) => {
  const scaleValue = useRef(new Animated.Value(0)).current;
  const { t } = useTranslation();

  useEffect(() => {
    if (visible) {
      Animated.spring(scaleValue, {
        toValue: 1,
        damping: 15,
        mass: 1,
        stiffness: 200,
        useNativeDriver: true,
      }).start();
    } else {
      scaleValue.setValue(0);
    }
  }, [visible, scaleValue]);

  const handleClose = () => {
    Animated.timing(scaleValue, {
      toValue: 0,
      duration: 200,
      useNativeDriver: true,
    }).start(() => onClose());
  };

  if (!visible) return null;

  const getIcon = () => {
    const iconProps = {
      size: 32,
      color: type === "error" ? "#EF4444" : "#F59E0B",
    };
    return type === "error" ? (
      <AlertCircle {...iconProps} />
    ) : (
      <AlertTriangle {...iconProps} />
    );
  };

  const getBackgroundColor = () => {
    return type === "error" ? "bg-red-50" : "bg-amber-50";
  };

  const getBorderColor = () => {
    return type === "error" ? "border-red-200" : "border-amber-200";
  };

  const getButtonColor = () => {
    return type === "error" ? "bg-red-500" : "bg-amber-500";
  };

  return (
    <Modal
      transparent
      visible={visible}
      animationType="fade"
      onRequestClose={handleClose}
    >
      <View className="flex-1 justify-center items-center bg-black/50 px-6">
        <Animated.View
          style={{ transform: [{ scale: scaleValue }] }}
          className={`w-full max-w-sm rounded-2xl ${getBackgroundColor()} ${getBorderColor()} border-2 p-6 shadow-lg`}
        >
          {/* Header */}
          <View className="flex-row items-center justify-between mb-4">
            <View className="flex-row items-center flex-1">
              {getIcon()}
              <Text className="text-xl font-bold text-gray-900 ml-3 flex-1">
                {title}
              </Text>
            </View>
            <TouchableOpacity
              onPress={handleClose}
              className="p-1 rounded-full bg-gray-100"
            >
              <X size={20} color="#6B7280" />
            </TouchableOpacity>
          </View>

          {/* Message */}
          <Text className="text-base text-gray-700 mb-6 leading-6">
            {message}
          </Text>

          {/* Button */}
          <TouchableOpacity
            onPress={handleClose}
            className={`py-3 px-6 rounded-xl ${getButtonColor()} items-center shadow-sm`}
          >
            <Text className="text-white font-semibold text-base">
              {t("common.ok")}
            </Text>
          </TouchableOpacity>
        </Animated.View>
      </View>
    </Modal>
  );
};

export default function Chat() {
  const { t, i18n } = useTranslation();
  const isRTL = I18nManager.isRTL || i18n.language === "ar";

  const route = useRoute();
  const { farmId } = route.params as { farmId: string };
  const { user } = useAuth();
  const [farm, setFarm] = useState<any>(null);
  const [inputText, setInputText] = useState("");
  const [selectedImages, setSelectedImages] = useState<{ uri: string }[]>([]);
  const [audioUri, setAudioUri] = useState<string | null>(null);
  const [recording, setRecording] = useState<Audio.Recording | null>(null);
  const [messages, setMessages] = useState<any[]>([]);
  const [refresh, setRefresh] = useState(false);
  const [botLoadingMessage, setBotLoadingMessage] = useState(false);
  const scrollViewRef = useRef<ScrollView>(null);

  // Alert states
  const [alertVisible, setAlertVisible] = useState(false);
  const [alertTitle, setAlertTitle] = useState("");
  const [alertMessage, setAlertMessage] = useState("");
  const [alertType, setAlertType] = useState<"error" | "warning">("error");

  useEffect(() => {
    axios.get(`${BASE_URL}/farms/get-one/${farmId}`).then((res) => {
      setFarm(res.data);
    });
  }, [farmId]);

  useEffect(() => {
    if (farm) {
      axios
        .get(
          `${BASE_URL}/chatbot/messages/${farm?.Conversation[0]?.conversationId}`
        )
        .then((res) => {
          setMessages(res.data);
          setTimeout(() => scrollToBottom(), 500);
        });
    }
  }, [farm, refresh]);

  const scrollToBottom = () => {
    scrollViewRef.current?.scrollToEnd({ animated: true });
  };

  // ---- ALERT HANDLING ----
  const showAlert = (
    title: string,
    message: string,
    type: "error" | "warning" = "error"
  ) => {
    setAlertTitle(title);
    setAlertMessage(message);
    setAlertType(type);
    setAlertVisible(true);
  };

  const hideAlert = () => {
    setAlertVisible(false);
  };

  // ---- IMAGE VALIDATION ----
  const isValidImageType = (uri: string): boolean => {
    const allowedExtensions = [
      ".jpg",
      ".jpeg",
      ".png",
      ".gif",
      ".bmp",
      ".tiff",
      ".webp",
    ];
    const extension = uri.toLowerCase().substring(uri.lastIndexOf("."));
    return allowedExtensions.includes(extension);
  };

  const showImageTypeError = () => {
    showAlert(
      t("errors.invalidImageType"),
      t("errors.invalidImageTypeMessage"),
      "warning"
    );
  };

  const showImageSizeError = () => {
    showAlert(
      t("errors.imageTooLarge"),
      t("errors.imageTooLargeMessage"),
      "error"
    );
  };

  // ---- IMAGE HANDLING ----
  const pickFromGallery = async () => {
    const result = await ImagePicker.launchImageLibraryAsync({
      mediaTypes: ImagePicker.MediaTypeOptions.Images,
      quality: 0.7,
      allowsMultipleSelection: true,
    });

    if (!result.canceled) {
      // Validate image types
      const invalidImages = result.assets.filter(
        (asset) => !isValidImageType(asset.uri)
      );

      if (invalidImages.length > 0) {
        showImageTypeError();
        // Only add valid images
        const validImages = result.assets.filter((asset) =>
          isValidImageType(asset.uri)
        );
        const imgs = validImages.map((a) => ({ uri: a.uri }));
        setSelectedImages((prev) => [...prev, ...imgs]);
      } else {
        const imgs = result.assets.map((a) => ({ uri: a.uri }));
        setSelectedImages((prev) => [...prev, ...imgs]);
      }
    }
  };

  const takePhoto = async () => {
    const perm = await ImagePicker.requestCameraPermissionsAsync();
    if (perm.status !== "granted") {
      showAlert(t("errors.somethingWrong"), t("chat.image"), "error");
      return;
    }

    const result = await ImagePicker.launchCameraAsync({
      mediaTypes: ImagePicker.MediaTypeOptions.Images,
      quality: 0.5,
    });

    if (!result.canceled) {
      // Validate image type for camera photos too
      const invalidImages = result.assets.filter(
        (asset) => !isValidImageType(asset.uri)
      );

      if (invalidImages.length > 0) {
        showImageTypeError();
        // Only add valid images
        const validImages = result.assets.filter((asset) =>
          isValidImageType(asset.uri)
        );
        const imgs = validImages.map((a) => ({ uri: a.uri }));
        setSelectedImages((prev) => [...prev, ...imgs]);
      } else {
        const imgs = result.assets.map((a) => ({ uri: a.uri }));
        setSelectedImages((prev) => [...prev, ...imgs]);
      }
    }
  };

  const handleImageOption = () => {
    if (Platform.OS === "ios") {
      ActionSheetIOS.showActionSheetWithOptions(
        {
          options: [
            t("common.cancel"),
            t("chat.image"),
            t("chat.input_placeholder"),
          ],
          cancelButtonIndex: 0,
        },
        (buttonIndex) => {
          if (buttonIndex === 1) pickFromGallery();
          if (buttonIndex === 2) takePhoto();
        }
      );
    } else {
      // For Android, we'll use our custom alert style
      showAlert(t("chat.image"), t("chat.input_placeholder"), "warning");
      // Note: You might want to create a custom action sheet for Android as well
      // For now, I'll keep the basic Alert for the action options
      Alert.alert(t("chat.image"), t("chat.input_placeholder"), [
        { text: t("Choose from Gallery"), onPress: pickFromGallery },
        { text: t("Take Photo"), onPress: takePhoto },
        { text: t("Cancel"), style: "cancel" },
      ]);
    }
  };

  // ---- AUDIO HANDLING ----
  const sendAudioToApi = async (uri: string) => {
    try {
      const fileUri = uri.startsWith("file://") ? uri : "file://" + uri;
      const formData = new FormData();
      formData.append("file", {
        uri: fileUri,
        type: "audio/m4a",
        name: "recording.m4a",
      } as any);

      const response = await fetch(`${BASE_URL}/chatbot/audio`, {
        method: "POST",
        body: formData,
        headers: { "Content-Type": "multipart/form-data" },
      });

      const data = await response.json();
      return data.transcription;
    } catch (err) {
      console.error("Error sending audio:", err);
      return "";
    }
  };

  const handleAudioRecord = async () => {
    try {
      if (recording) {
        await recording.stopAndUnloadAsync();
        const uri = recording.getURI();
        setAudioUri(uri || null);
        setRecording(null);

        if (uri) {
          const transcription = await sendAudioToApi(uri);
          setInputText(transcription);
        }
      } else {
        const perm = await Audio.requestPermissionsAsync();
        if (perm.status !== "granted") {
          showAlert(
            t("errors.permissionDenied"),
            t("errors.audioPermissionMessage"),
            "error"
          );
          return;
        }

        await Audio.setAudioModeAsync({
          allowsRecordingIOS: true,
          playsInSilentModeIOS: true,
        });

        const { recording } = await Audio.Recording.createAsync(
          Audio.RecordingOptionsPresets.HIGH_QUALITY
        );
        setRecording(recording);
      }
    } catch (err) {
      console.error("Audio record error:", err);
      showAlert(
        t("errors.somethingWrong"),
        t("errors.audioRecordError"),
        "error"
      );
    }
  };

  // ---- SEND MESSAGE ----
  const handleSend = async () => {
    if (!inputText.trim() && selectedImages.length === 0) return;
    let language = "";
    if (i18n.language === "fr") language = "French";
    else if (i18n.language === "ar") language = "Arabic";
    else if (i18n.language === "en") language = "English";
    const userMessage = {
      id: Date.now(),
      text: inputText,
      images: selectedImages.map((img) => img.uri),
      sender: "User",
      language,
    };

    setMessages((prev) => [...prev, userMessage]);
    setInputText("");
    setSelectedImages([]);
    setBotLoadingMessage(true);
    scrollToBottom();

    try {
      const formData = new FormData();
      if (userMessage.text) {
        formData.append("text", userMessage.text);
        formData.append("language",language);
      }

      selectedImages.forEach((img, index) => {
        formData.append("image", {
          uri: img.uri,
          type: "image/jpeg",
          name: `photo_${Date.now()}_${index}.jpg`,
        } as any);
      });
      console.log(formData);

      const response = await axios.post(
        `${BASE_URL}/chatbot/message/${farm.Conversation[0].conversationId}`,
        formData,
        { headers: { "Content-Type": "multipart/form-data" } }
      );

      setMessages((prev) => [
        ...prev,
        {
          text: response.data.analysis,
          id: Date.now(),
          sender: "bot",
          messageId: response.data.messageId,
          reaction: "NOTHING",
        },
      ]);
    } catch (err: any) {
      console.error("Bot error:", err);

      // Handle 403 error - Image size too large
      if (err.response?.status === 403) {
        showImageSizeError();
      } else {
        showAlert(
          t("errors.somethingWrong"),
          t("errors.sendMessageError"),
          "error"
        );
      }
    } finally {
      setBotLoadingMessage(false);
    }
  };

  // ---- REACTIONS ----
  const handleLike = async (messageId, currentReaction) => {
    try {
      let reaction = "LIKE";
      if (currentReaction === "LIKE") reaction = "NOTHING";

      setMessages((prev) =>
        prev.map((msg) =>
          msg.messageId === messageId ? { ...msg, reaction } : msg
        )
      );

      await axios.patch(`${BASE_URL}/chatbot/message/${messageId}`, {
        reaction,
      });
    } catch (err) {
      console.error("Error liking message:", err);
      showAlert(t("errors.somethingWrong"), t("errors.reactionError"), "error");
    }
  };

  const handleDislike = async (messageId, currentReaction) => {
    try {
      let reaction = "DISLIKE";
      if (currentReaction === "DISLIKE") reaction = "NOTHING";

      setMessages((prev) =>
        prev.map((msg) =>
          msg.messageId === messageId ? { ...msg, reaction } : msg
        )
      );

      await axios.patch(`${BASE_URL}/chatbot/message/${messageId}`, {
        reaction,
      });
    } catch (err) {
      console.error("Error disliking message:", err);
      showAlert(t("errors.somethingWrong"), t("errors.reactionError"), "error");
    }
  };

  return (
    <>
      <KeyboardAvoidingView
        className="flex-1 bg-white"
        behavior={Platform.OS === "ios" ? "padding" : undefined}
        keyboardVerticalOffset={80}
      >
        {/* MESSAGES */}
        <ScrollView
          ref={scrollViewRef}
          contentContainerStyle={{ paddingBottom: 12, padding: 14 }}
          onContentSizeChange={() => scrollToBottom()}
        >
          {messages.map((msg) =>
            msg.sender === "User" ? (
              <View
                key={msg.messageId || msg.id.toString()}
                style={[
                  { flexDirection: isRTL ? "row-reverse" : "row" },
                  { marginBottom: 16 },
                ]}
              >
                <Image
                  source={
                    user?.profileImageUrl
                      ? { uri: BASE_URL + user.profileImageUrl }
                      : require("../../assets/user.png")
                  }
                  className="w-8 h-8 rounded-full mx-2"
                />
                <View className="bg-gray-100 rounded-2xl p-2 max-w-[70%]">
                  {msg?.images?.length > 0 && (
                    <Image
                      key={msg.messageId}
                      source={{ uri: msg?.images[0] }}
                      className="w-40 h-28 rounded-lg mb-1"
                    />
                  )}
                  {msg?.mediaUrl?.length > 0 && (
                    <Image
                      key={msg.messageId}
                      source={{ uri: `${BASE_URL}${msg.mediaUrl}` }}
                      className="w-40 h-28 rounded-lg mb-1"
                    />
                  )}
                  <Text
                    className="text-sm text-gray-800"
                    style={{ textAlign: isRTL ? "right" : "left" }}
                  >
                    {msg.text || msg.content}
                  </Text>
                </View>
              </View>
            ) : (
              <View
                key={msg.messageId || msg.id.toString()}
                style={{
                  marginBottom: 24,
                  alignItems: isRTL ? "flex-start" : "flex-end",
                }}
              >
                <View className="bg-white border border-gray-300 rounded-xl p-3 max-w-[80%]">
                  <Text
                    className="text-sm text-gray-700"
                    style={{ textAlign: isRTL ? "right" : "left" }}
                  >
                    {msg.text || msg.content}
                  </Text>

                  {/* LIKE / DISLIKE BUTTONS */}
                  <View
                    style={{
                      flexDirection: "row",
                      justifyContent: isRTL ? "flex-start" : "flex-end",
                      marginTop: 8,
                      gap: 16,
                    }}
                  >
                    <TouchableOpacity
                      onPress={() => handleLike(msg.messageId, msg.reaction)}
                    >
                      <ThumbsUp
                        size={20}
                        color={msg.reaction === "LIKE" ? "#00B050" : "gray"}
                      />
                    </TouchableOpacity>

                    <TouchableOpacity
                      onPress={() => handleDislike(msg.messageId, msg.reaction)}
                    >
                      <ThumbsDown
                        size={20}
                        color={msg.reaction === "DISLIKE" ? "red" : "gray"}
                      />
                    </TouchableOpacity>
                  </View>
                </View>
              </View>
            )
          )}
        </ScrollView>

        <View className="px-1">
      {botLoadingMessage ? (
        <TypingDots />
      ) : (
        <Text className="text-white">{t("chat.agent_waiting")}</Text>
      )}
    </View>

        {/* INPUT BAR */}
        <View className="border-t border-gray-300 p-2 bg-white">
          {selectedImages.length > 0 && (
            <ScrollView horizontal className="mb-2">
              {selectedImages.map((img) => (
                <Image
                  key={img.uri}
                  source={{ uri: img.uri }}
                  className="w-20 h-20 mr-2 rounded-lg border border-gray-300"
                />
              ))}
            </ScrollView>
          )}

          <View className="rounded-2xl border border-[#00B050] bg-[#00B050] p-2">
            <Text className="text-white px-1">
              {botLoadingMessage ? <TypingDots /> : t("chat.agent_waiting")}
            </Text>

            <View className="bg-white rounded-xl p-2 mt-2">
              <TextInput
                className="w-full text-base mb-1"
                placeholder={t("chat.input_placeholder")}
                value={inputText}
                onChangeText={setInputText}
                style={{ textAlign: isRTL ? "right" : "left" }}
              />

              <View
                style={{
                  flexDirection: isRTL ? "row-reverse" : "row",
                  justifyContent: "space-between",
                  alignItems: "center",
                }}
              >
                <View
                  style={{
                    flexDirection: isRTL ? "row-reverse" : "row",
                    gap: 5,
                  }}
                >
                  <TouchableOpacity
                    className={`flex-row items-center px-2 py-1 border gap-1 rounded-md ${
                      recording ? "bg-red-100" : "bg-white"
                    }`}
                    onPress={handleAudioRecord}
                    style={{ flexDirection: isRTL ? "row-reverse" : "row" }}
                  >
                    <AudioLines size={18} />
                    <Text className="ml-1 text-xs">
                      {recording ? t("chat.stop") : t("chat.audio")}
                    </Text>
                  </TouchableOpacity>

                  <TouchableOpacity
                    className="flex-row items-center px-2 py-1 border gap-1 rounded-md ml-2"
                    onPress={handleImageOption}
                    style={{ flexDirection: isRTL ? "row-reverse" : "row" }}
                  >
                    <ImageIcon size={18} />
                    <Text className="ml-1 text-xs">{t("chat.image")}</Text>
                  </TouchableOpacity>
                </View>

                <TouchableOpacity
                  className={`p-2 rounded-full ${
                    botLoadingMessage ? "bg-gray-300" : "bg-[#00B050]"
                  }`}
                  onPress={handleSend}
                  disabled={botLoadingMessage}
                >
                  {botLoadingMessage ? (
                    <ActivityIndicator size="small" color="#fff" />
                  ) : (
                    <ArrowUp size={18} color="white" />
                  )}
                </TouchableOpacity>
              </View>
            </View>
          </View>
        </View>
      </KeyboardAvoidingView>

      <CustomAlert
        visible={alertVisible}
        onClose={hideAlert}
        title={alertTitle}
        message={alertMessage}
        type={alertType}
      />
    </>
  );
}
