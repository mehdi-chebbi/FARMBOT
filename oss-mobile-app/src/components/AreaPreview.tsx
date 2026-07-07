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
} from "react-native";
import { WebView } from "react-native-webview";
import DateTimePickerModal from "react-native-modal-datetime-picker";
import moment from "moment";
import axios from "axios";
import { BASE_URL } from "@env";
import { useAuth } from "@/context/AuthContext";

const AreaPreview = ({ farm }: { farm?: any }) => {
  const { user } = useAuth();
  const screenHeight = Dimensions.get("window").height;

  const [coordinates, setCoordinates] = useState<number[][]>([]);
  const [selectedDate, setSelectedDate] = useState(new Date());
  const [satellitesImages, setSatellitesImages] = useState<any[]>([]);
  const [selectedImage, setSelectedImage] = useState<any | null>(null);
  const [selectedImageUrl, setSelectedImageUrl] = useState<any | null>(null);
  const [loading, setLoading] = useState(false);



  useEffect(() => {
    if (farm?.coordinates) setCoordinates(JSON.parse(farm?.coordinates));
  }, [farm]);

  const htmlContent = `
    <!DOCTYPE html>
    <html>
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
    <View style={[styles.container, { height: screenHeight / 3 }]}>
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
  container: { flexDirection: "row", width: "100%"  },
  imageButton: {
    width: 33,
    height: 33,
    borderRadius: 20,
    backgroundColor: "#f5f5f5",
    justifyContent: "center",
    alignItems: "center",
    marginVertical: 5,
  },
  webView: { flex: 1 },
});

export default AreaPreview;
