import React, { useEffect, useState, useRef } from "react";
import {
  View,
  ActivityIndicator,
  Alert,
  TouchableOpacity,
  Text,
  StyleSheet,
  TextInput,
  FlatList,
} from "react-native";
import { Asset } from "expo-asset";
import * as FileSystem from "expo-file-system";
import * as Location from "expo-location";
import { WebView } from "react-native-webview";
import { Ionicons } from "@expo/vector-icons";
import { MAPTILER_KEY } from "@env";

const DEFAULT_LOCATION = { latitude: -24.0, longitude: 15.0 };

const AreaEdit = ({ coordinates, setCoordinates }) => {
  const [webViewContent, setWebViewContent] = useState<string | null>(null);
  const [location, setLocation] = useState(coordinates[0]||DEFAULT_LOCATION);
  const [search, setSearch] = useState("");
  const [suggestions, setSuggestions] = useState<any[]>([]);
  const [loading, setLoading] = useState(false);
  const [showSearch, setShowSearch] = useState(false);
  const webViewRef = useRef<WebView>(null);

  // Load HTML
  useEffect(() => {
    let isMounted = true;
    const loadHtml = async () => {
      try {
        const path = require("../../assets/map.html");
        const asset = Asset.fromModule(path);
        await asset.downloadAsync();
        const htmlContent = await FileSystem.readAsStringAsync(asset.localUri!);
        if (isMounted) setWebViewContent(htmlContent);
      } catch (error) {
        Alert.alert("Error loading HTML", JSON.stringify(error));
      }
    };
    loadHtml();
    console.log("co",coordinates);
    return () => { isMounted = false; };
  }, []);

  // Get current location
  const getCurrentLocation = async () => {
    try {
      let { status } = await Location.requestForegroundPermissionsAsync();
      if (status !== "granted") {
        Alert.alert("Permission denied", "Location permission is required");
        return;
      }
      setLoading(true);
      let location = await Location.getCurrentPositionAsync({});
      const { latitude, longitude } = location.coords;
      setLocation({ latitude, longitude });
      webViewRef.current?.injectJavaScript(`
        window.setMapCenter(${latitude}, ${longitude});
        window.setCurrentLocationMarker(${latitude}, ${longitude});
      `);
    } catch (error: any) {
      Alert.alert("Error getting location", error.message);
    } finally {
      setLoading(false);
    }
  };

  // Handle WebView messages
  const handleWebViewMessage = (event: any) => {
    try {
      const data = JSON.parse(event.nativeEvent.data);
      if (data.type === "polygon") {
        setCoordinates(data.coordinates);
        Alert.alert("Area Selected", "The area has been successfully selected.");
      } else if (data.type === "polygonDeleted") {
        setCoordinates([]);
        Alert.alert("Area Cleared", "The selected area has been cleared.");
      }
    } catch (error) {
      console.error("Error parsing WebView message:", error);
    }
  };

  // Fetch search suggestions
  const fetchSuggestions = async (query: string) => {
    setSearch(query);
    if (query.length < 3) return setSuggestions([]);
    setLoading(true);
    try {
      const url = `https://api.maptiler.com/geocoding/${encodeURIComponent(
        query
      )}.json?key=${MAPTILER_KEY}`;
      const res = await fetch(url);
      const data = await res.json();
      setSuggestions(data.features || []);
    } catch (error) {
      console.error("Search error:", error);
    } finally {
      setLoading(false);
    }
  };

  // Handle suggestion selection
  const handleSelectSuggestion = (place: any) => {
    let lat, lng;
    if (place.center) {
      [lng, lat] = place.center;
    } else if (place.geometry?.coordinates) {
      [lng, lat] = place.geometry.coordinates;
    } else {
      Alert.alert("Error", "No coordinates for selected place");
      return;
    }
    setLocation({ latitude: lat, longitude: lng });
    webViewRef.current?.injectJavaScript(`
      window.setMapCenter(${lat}, ${lng});
      window.removeCurrentLocationMarker();
    `);
    setSearch(place.place_name || place.text || "Selected place");
    setSuggestions([]);
    setShowSearch(false);
  };

  // Inject MapTiler key + polygons on load
  const handleWebViewLoad = () => {
    webViewRef.current?.injectJavaScript(
      `window.setMaptilerKey("${MAPTILER_KEY}");`
    );
    if (coordinates && coordinates.length > 0) {
      webViewRef.current?.injectJavaScript(
        `window.addPolygon(${JSON.stringify(coordinates)});`
      );
    }
  };

  if (!webViewContent) return <ActivityIndicator size="large" />;

  return (
    <View style={styles.container}>
      {/* 🔎 Search */}
      <View style={styles.searchContainer}>
        {showSearch ? (
          <>
            <TextInput
              style={styles.input}
              placeholder="Search places..."
              value={search}
              onChangeText={fetchSuggestions}
              autoFocus
            />
            {loading && <ActivityIndicator size="small" style={styles.searchLoading} />}
            <TouchableOpacity onPress={() => setShowSearch(false)}>
              <Ionicons name="close" size={24} color="black" />
            </TouchableOpacity>
          </>
        ) : (
          <TouchableOpacity style={styles.searchButton} onPress={() => setShowSearch(true)}>
            <Ionicons name="search" size={20} color="white" />
          </TouchableOpacity>
        )}
      </View>

      {/* Suggestions */}
      {showSearch && suggestions.length > 0 && (
        <FlatList
          data={suggestions}
          keyExtractor={(_, i) => i.toString()}
          style={styles.suggestionsList}
          renderItem={({ item }) => (
            <TouchableOpacity style={styles.suggestionItem} onPress={() => handleSelectSuggestion(item)}>
              <Text>{item.place_name}</Text>
            </TouchableOpacity>
          )}
        />
      )}

      {/* WebView */}
      <WebView
        ref={webViewRef}
        originWhitelist={["*"]}
        source={{ html: webViewContent }}
        onMessage={handleWebViewMessage}
        onLoad={handleWebViewLoad}
        style={styles.map}
        javaScriptEnabled
        domStorageEnabled
        startInLoadingState
        renderLoading={() => <ActivityIndicator size="large" />}
      />

      {/* 📍 Current location button */}
      <TouchableOpacity style={styles.currentLocationBtn} onPress={getCurrentLocation}>
        <Ionicons name="locate" size={24} color="white" />
      </TouchableOpacity>
    </View>
  );
};

const styles = StyleSheet.create({
  container: { flex: 1 },
  map: { flex: 1 },
  searchContainer: {
    position: "absolute",
    top: 30,
    left: 40,
    borderRadius: 8,
    padding: 8,
    flexDirection: "row",
    alignItems: "center",
    zIndex: 10,
    width: "75%",
  },
  input: { backgroundColor: "#fff", fontSize: 16, flex: 1, borderRadius: 6 },
  searchLoading: { marginLeft: 8 },
  searchButton: {
    flexDirection: "row",
    alignItems: "center",
    backgroundColor: "#007bff",
    paddingVertical: 6,
    paddingHorizontal: 12,
    borderRadius: 6,
  },
  suggestionsList: {
    position: "absolute",
    top: 85,
    left: 20,
    right: 20,
    backgroundColor: "#fff",
    borderRadius: 8,
    zIndex: 20,
    maxHeight: 200,
    shadowColor: "#000",
    shadowOffset: { width: 0, height: 2 },
    shadowOpacity: 0.25,
    shadowRadius: 3.84,
    elevation: 5,
  },
  suggestionItem: { padding: 10, borderBottomWidth: 1, borderColor: "#eee" },
  currentLocationBtn: {
    position: "absolute",
    bottom: 20,
    right: 20,
    backgroundColor: "#007bff",
    padding: 12,
    borderRadius: 30,
    zIndex: 30,
    shadowColor: "#000",
    shadowOffset: { width: 0, height: 2 },
    shadowOpacity: 0.25,
    shadowRadius: 3.84,
    elevation: 5,
  },
});

export default AreaEdit;
