import React, { useEffect, useState } from "react";
import {
  View,
  Text,
  TouchableOpacity,
  Image,
  StyleSheet,
  Dimensions,
  ActivityIndicator,
  Alert,
  I18nManager,
} from "react-native";
import { WebView } from "react-native-webview";
import DateTimePickerModal from "react-native-modal-datetime-picker";
import moment from "moment";
import axios from "axios";
import { BASE_URL } from "@env";
import { useAuth } from "@/context/AuthContext";
import { useTranslation } from "react-i18next";

// Circular Date Picker
const CircularDatePicker = ({
  onDateChange,
}: {
  onDateChange?: (date: Date) => void;
}) => {
  const [selectedDate, setSelectedDate] = useState(new Date());
  const [isPickerVisible, setPickerVisible] = useState(false);

  const handleConfirm = (date: Date) => {
    setSelectedDate(date);
    setPickerVisible(false);
    if (onDateChange) onDateChange(date);
  };

  return (
    <View style={pickerStyles.container}>
      <TouchableOpacity
        style={pickerStyles.circleButton}
        onPress={() => setPickerVisible(true)}
      >
        <Text style={pickerStyles.dayText}>
          {moment(selectedDate).format("D")}
        </Text>
      </TouchableOpacity>

      <DateTimePickerModal
        isVisible={isPickerVisible}
        mode="date"
        date={selectedDate}
        onConfirm={handleConfirm}
        onCancel={() => setPickerVisible(false)}
        maximumDate={new Date()}
      />
    </View>
  );
};

const pickerStyles = StyleSheet.create({
  container: { alignItems: "center", marginBottom: 10 },
  circleButton: {
    width: 33,
    height: 33,
    borderRadius: 18,
    backgroundColor: "#29B2C4",
    justifyContent: "center",
    alignItems: "center",
  },
  dayText: { color: "#fff", fontWeight: "bold", fontSize: 16 },
});

// ParcelPreview
const ParcelPreview = ({ farm }: { farm?: any }) => {
  const { user } = useAuth();
  const { i18n } = useTranslation();
  const isRTL = I18nManager.isRTL || i18n.language === "ar";
  const screenHeight = Dimensions.get("window").height;

  const [coordinates, setCoordinates] = useState<number[][]>([]);
  const [selectedDate, setSelectedDate] = useState(new Date());
  const [satellitesImages, setSatellitesImages] = useState<any[]>([]);
  const [selectedImage, setSelectedImage] = useState<any | null>({ 
    type: "terrain", 
    image_url: "" 
  });
  const [selectedImageUrl, setSelectedImageUrl] = useState<any | null>(null);
  const [loading, setLoading] = useState(false);

  // Image configuration with display names
  const images = [
    { 
      key: "terrain", 
      src: require("../../assets/terrain.png"),
      name: "Terrain" 
    },
    { 
      key: "ndvi", 
      src: require("../../assets/NDVI.png"),
      name: "NDVI" 
    },
    { 
      key: "ndwi", 
      src: require("../../assets/NDWI.png"),
      name: "NDWI" 
    },
    { 
      key: "moisture", 
      src: require("../../assets/MOISTURE-INDEX.png"),
      name: "Moisture Index" 
    },
    { 
      key: "swir", 
      src: require("../../assets/SWIR.png"),
      name: "SWIR" 
    },
  ];

  useEffect(() => {
    if (farm) setCoordinates(JSON.parse(farm?.coordinates));
  }, [farm]);

  useEffect(() => {
    if (!farm || !selectedDate) return;

    const fetchSatelliteImages = async () => {
      try {
        setLoading(true);
        const res = await axios.post(
          `${BASE_URL}/satellite-images/${user?.userId}/${farm?.farmId}`,
          {
            date: moment(selectedDate).format("YYYY-MM-DD"),
            coordinates: JSON.parse(farm.coordinates),
          }
        );
        setSatellitesImages(res.data.images || []);
        // Don't reset selectedImage to maintain terrain as default
        setSelectedImageUrl(null);
      } catch (error: any) {
        console.log("Error fetching images:", error.message);
        Alert.alert("Error fetching satellite images", error.message);
      } finally {
        setLoading(false);
      }
    };

    fetchSatelliteImages();
  }, [selectedDate, farm]);

  const handleSelectImage = (image: any) => {
    setSelectedImage(image);
    const found = satellitesImages.find((s) => s.type == image?.type);
    if (found) {
      setSelectedImageUrl(found);
    } else {
      setSelectedImageUrl(null);
    }
  };

  const getSelectedImageName = () => {
    if (!selectedImage) return "";
    const imageConfig = images.find(img => img.key === selectedImage.type);
    return imageConfig ? imageConfig.name : "";
  };

  const htmlContent = `
    <!DOCTYPE html>
    <html dir="${isRTL ? 'rtl' : 'ltr'}">
      <head>
        <meta name="viewport" content="width=device-width, initial-scale=1.0">
        <link rel="stylesheet" href="https://unpkg.com/leaflet/dist/leaflet.css"/>
        <script src="https://unpkg.com/leaflet/dist/leaflet.js"></script>
        <style>
          html, body, #map { width: 100%; height: 100%; margin: 0; padding: 0; }
        </style>
      </head>
      <body>
        <div id="map"></div>
        <script>
          var map = L.map('map');
          L.tileLayer('https://api.maptiler.com/maps/hybrid/{z}/{x}/{y}.png?key=LVjpNxTBzZ7xhmDIPA39', {
            attribution: '&copy; MapTiler &copy; OpenStreetMap contributors'
          }).addTo(map);

          var polygonCoords = ${JSON.stringify(coordinates)};
          var polygon = L.polygon(polygonCoords, { color: 'blue' }).addTo(map);
          map.fitBounds(polygon.getBounds());

          ${
            selectedImageUrl
              ? `
            var imgBounds = polygon.getBounds();
            L.imageOverlay("${BASE_URL}${selectedImageUrl.imageUrl}", imgBounds).addTo(map);
          `
              : ""
          }
        </script>
      </body>
    </html>
  `;

  return (
    <View style={[
      styles.container, 
      { 
        height: screenHeight / 3,
        flexDirection: isRTL ? "row-reverse" : "row"
      }
    ]}>
      {/* Left/Right Column based on RTL */}
      <View style={[
        styles.controlColumn,
        {
          paddingLeft: isRTL ? 10 : 0,
          paddingRight: isRTL ? 0 : 10,
        }
      ]}>
        <CircularDatePicker onDateChange={setSelectedDate} />
        <View style={styles.selectedNameContainer}>
          <Text style={styles.selectedNameText} numberOfLines={2}>
            {getSelectedImageName()}
          </Text>
        </View>
        {loading ? (
          <ActivityIndicator
            size="small"
            color="#29B2C4"
            style={{ marginTop: 10 }}
          />
        ) : (
          images.map((img) => (
            <TouchableOpacity
              key={img.key}
              style={[
                styles.imageButton,
                selectedImage?.type === img.key && {
                  backgroundColor: "#29B2C4",
                },
              ]}
              onPress={() =>
                handleSelectImage({
                  type: img.key,
                  image_url: img.key === "terrain" ? "" : img.src,
                })
              }
            >
              <Image source={img.src} style={styles.icon} />
            </TouchableOpacity>
          ))
        )}
      </View>
      
      {/* Map */}
      <WebView
        originWhitelist={["*"]}
        source={{ html: htmlContent }}
        javaScriptEnabled
        domStorageEnabled
        style={styles.webView}
      />
    </View>
  );
};

const styles = StyleSheet.create({
  container: { 
    width: "100%",
  },
  controlColumn: {
    alignItems: "center",
    paddingVertical: 5,
    width: 60, 
  },
  selectedNameContainer: {
    backgroundColor: "#29B2C4",
    borderRadius: 6,
    paddingHorizontal: 4,
    paddingVertical: 4,
    marginBottom: 8,
    width: 55,
    minHeight: 20, 
    justifyContent: 'center',
    alignItems: 'center',
  },
  selectedNameText: {
    color: "#fff",
    fontSize: 9,
    fontWeight: "bold",
    textAlign: "center",
  },
  imageButton: {
    width: 33,
    height: 33,
    borderRadius: 20,
    backgroundColor: "#f5f5f5",
    justifyContent: "center",
    alignItems: "center",
    marginVertical: 5,
  },
  icon: { 
    width: 30, 
    height: 30, 
    borderRadius: 16 
  },
  webView: { 
    flex: 1 
  },
});

export default ParcelPreview;