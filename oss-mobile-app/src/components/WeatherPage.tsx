import React, { useContext, useState } from "react";
import {
  View,
  Text,
  Image,
  ScrollView,
  TouchableOpacity,
  ActivityIndicator,
  I18nManager,
  Dimensions,
} from "react-native";
import { WheatherContext } from "../app/(home)/_layout";
import moment from "moment";
import { 
  ChevronDown, 
  ChevronUp, 
  MapPin, 
  Droplets, 
  Wind, 
  Gauge, 
  Thermometer, 
  Eye,
  Cloud,
  CloudRain,
  CloudSnow,
  CloudDrizzle,
  Sun,
  Cloudy
} from "lucide-react-native";
import { useTranslation } from "react-i18next";
import { LinearGradient } from 'expo-linear-gradient';
import { ColorValue } from 'react-native';

const { width: screenWidth } = Dimensions.get('window');

export default function WeatherPage() {
  const { t, i18n } = useTranslation();
  const isRTL = I18nManager.isRTL || i18n.language === "ar";

  const { isLoading, currentWeatherData, weatherData } =
    useContext(WheatherContext);

  const [showForecast, setShowForecast] = useState(true);
  const [showLiveDetails, setShowLiveDetails] = useState(false);

  // Modern weather icon mapping
  const getWeatherIcon = (iconCode, size = 24, color = "#FFFFFF") => {
    if (!iconCode) return <Cloud size={size} color={color} />;
    
    const iconMap = {
      // Clear
      "01d": <Sun size={size} color={color} />,
      "01n": <Sun size={size} color={color} />,
      
      // Few clouds
      "02d": <Cloudy size={size} color={color} />,
      "02n": <Cloudy size={size} color={color} />,
      
      // Scattered clouds
      "03d": <Cloud size={size} color={color} />,
      "03n": <Cloud size={size} color={color} />,
      
      // Broken clouds
      "04d": <Cloud size={size} color={color} />,
      "04n": <Cloud size={size} color={color} />,
      
      // Shower rain
      "09d": <CloudDrizzle size={size} color={color} />,
      "09n": <CloudDrizzle size={size} color={color} />,
      
      // Rain
      "10d": <CloudRain size={size} color={color} />,
      "10n": <CloudRain size={size} color={color} />,
      
      // Thunderstorm
      "11d": <CloudRain size={size} color={color} />,
      "11n": <CloudRain size={size} color={color} />,
      
      // Snow
      "13d": <CloudSnow size={size} color={color} />,
      "13n": <CloudSnow size={size} color={color} />,
      
      // Mist
      "50d": <Cloud size={size} color={color} />,
      "50n": <Cloud size={size} color={color} />,
    };

    return iconMap[iconCode] || <Cloud size={size} color={color} />;
  };

  // Get gradient colors based on weather condition
  const getGradientColors =(iconCode?: string): readonly [ColorValue, ColorValue] => {
    if (!iconCode) return ['#4F46E5', '#7E22CE'];
    
    if (iconCode.includes('01')) return ['#FFD700', '#FF8C00']; // Sunny
    if (iconCode.includes('02') || iconCode.includes('03')) return ['#6366F1', '#8B5CF6']; // Cloudy
    if (iconCode.includes('09') || iconCode.includes('10')) return ['#3B82F6', '#1D4ED8']; // Rainy
    if (iconCode.includes('13')) return ['#E0E7FF', '#C7D2FE']; // Snow
    if (iconCode.includes('11')) return ['#374151', '#1F2937']; // Storm
    
    return ['#4F46E5', '#7E22CE']; // Default
  };

  // Fixed date formatting with proper TypeScript types
  const formatDate = (dateString: string, formatType: "full" | "short" = "full") => {
    const date = new Date(dateString);
    
    if (formatType === "full") {
      if (isRTL) {
        const options: Intl.DateTimeFormatOptions = { 
          weekday: 'long', 
          day: 'numeric', 
          month: 'long', 
          year: 'numeric' 
        };
        return date.toLocaleDateString('ar', options);
      } else {
        return moment(date).format("dddd, MMM D YYYY");
      }
    } else {
      if (isRTL) {
        const options: Intl.DateTimeFormatOptions = { 
          weekday: 'long', 
          day: 'numeric', 
          month: 'short' 
        };
        return date.toLocaleDateString('ar-EG', options);
      } else {
        return moment(date).format("ddd, MMM D");
      }
    }
  };

  // Safe date formatting with fallback
  const getFormattedDate = (dateString: string, formatType: "full" | "short" = "full") => {
    try {
      return formatDate(dateString, formatType);
    } catch (error) {
      return isRTL ? "تاريخ غير متاح" : "Date not available";
    }
  };

  const currentDateParts = currentWeatherData?.date ? 
    { 
      weekday: getFormattedDate(currentWeatherData.date, "full").split(',')[0],
      datePart: getFormattedDate(currentWeatherData.date, "full").split(',').slice(1).join(',')
    } : 
    { weekday: isRTL ? "اليوم" : "Today", datePart: "" };

  if (isLoading) {
    return (
      <View className="flex-1 justify-center items-center bg-gradient-to-b from-blue-50 to-white">
        <View className="bg-white rounded-3xl p-8 shadow-lg items-center">
          <ActivityIndicator size="large" color="#4F46E5" />
          <Text className="text-gray-600 mt-4 text-lg">
            {t("common.loading")}
          </Text>
        </View>
      </View>
    );
  }

  return (
    <ScrollView
      className="bg-gradient-to-b from-blue-50 to-white"
      showsVerticalScrollIndicator={false}
      style={{ direction: isRTL ? "rtl" : "ltr" }}
    >
      <View className="w-full pb-6">
        {/* Current Weather Hero Section */}
        <LinearGradient
          colors={getGradientColors(currentWeatherData?.icon) as [ColorValue, ColorValue]} 
          className="mx-4 mt-4 rounded-3xl shadow-2xl overflow-hidden"
        >
          <View className="p-6">
            {/* Location and Date */}
            <View className={`flex-row justify-between items-start mb-6 ${
              isRTL ? "flex-row-reverse" : "flex-row"
            }`}>
              <View className={`flex-1 ${isRTL ? "items-end" : "items-start"}`}>
                <View className={`flex-row items-center mb-2 ${
                  isRTL ? "flex-row-reverse" : "flex-row"
                }`}>
                  <MapPin size={20} color="#FFFFFF" />
                  <Text className="text-white text-lg font-semibold ml-2 mr-2">
                    {currentWeatherData?.city || t("common.unknownLocation")}
                  </Text>
                </View>
                <Text className="text-white text-2xl font-bold">
                  {currentDateParts.weekday}
                </Text>
                <Text className="text-blue-100 text-base">
                  {currentDateParts.datePart}
                </Text>
              </View>
              
              {/* Modern Weather Icon */}
              <View className="bg-white/20 rounded-2xl p-3">
                {getWeatherIcon(currentWeatherData?.icon, 32, "#FFFFFF")}
              </View>
            </View>

            {/* Temperature and Condition */}
            <View className={`flex-row items-center justify-between ${
              isRTL ? "flex-row-reverse" : "flex-row"
            }`}>
              <View>
                <View className={`flex-row items-baseline ${
                  isRTL ? "flex-row-reverse" : "flex-row"
                }`}>
                  <Text className="text-7xl font-light text-white">
                    {parseFloat(currentWeatherData?.temp || "0").toFixed(0)}
                  </Text>
                  <Text className="text-4xl text-white/80 ml-1 mr-1">°C</Text>
                </View>
                <Text className={`text-xl text-white/90 capitalize mt-2 ${
                  isRTL ? "text-right" : "text-left"
                }`}>
                  {currentWeatherData?.description || ""}
                </Text>
              </View>
              
              {/* Weather Image */}
              <Image
                source={{
                  uri: `https://openweathermap.org/img/wn/${currentWeatherData?.icon}@4x.png`,
                }}
                className="w-32 h-32"
                resizeMode="contain"
              />
            </View>
          </View>
        </LinearGradient>

        {/* Quick Stats Bar */}
        <View className="mx-4 mt-6 bg-white rounded-2xl shadow-lg p-4">
          <View className="flex-row justify-around">
            <View className="items-center">
              <Wind size={20} color="#4F46E5" />
              <Text className="text-gray-600 text-sm mt-1">{t("weatherSidebar.wind")}</Text>
              <Text className="text-gray-900 font-bold text-lg">
                {currentWeatherData?.wind || 0} km/h
              </Text>
            </View>
            
            <View className="items-center">
              <Droplets size={20} color="#4F46E5" />
              <Text className="text-gray-600 text-sm mt-1">{t("weatherSidebar.humidity")}</Text>
              <Text className="text-gray-900 font-bold text-lg">
                {currentWeatherData?.humidity || 0}%
              </Text>
            </View>
            
            <View className="items-center">
              <Gauge size={20} color="#4F46E5" />
              <Text className="text-gray-600 text-sm mt-1">{t("weatherSidebar.pressure")}</Text>
              <Text className="text-gray-900 font-bold text-lg">
                {currentWeatherData?.pressure || 0} hPa
              </Text>
            </View>
          </View>
        </View>

        {/* Upcoming Forecast Section */}
        <View className="mt-6">
          <TouchableOpacity
            onPress={() => setShowForecast(!showForecast)}
            className={`flex-row justify-between items-center mx-6 mb-4 ${
              isRTL ? "flex-row-reverse" : "flex-row"
            }`}
          >
            <Text className="text-2xl font-bold text-gray-900">
              {t("weatherSidebar.upcomingDays")}
            </Text>
            {showForecast ? (
              <ChevronUp size={24} color="#4B5563" />
            ) : (
              <ChevronDown size={24} color="#4B5563" />
            )}
          </TouchableOpacity>

          {showForecast && weatherData && weatherData.length > 0 && (
            <ScrollView
              horizontal
              showsHorizontalScrollIndicator={false}
              contentContainerStyle={{
                paddingHorizontal: 16,
                flexDirection: isRTL ? "row-reverse" : "row",
              }}
            >
              {weatherData.map((forecast, idx) => (
                <View
                  key={idx}
                  className="bg-white rounded-2xl shadow-lg p-4 mx-2 min-w-[120px] items-center"
                >
                  <Text
                    className={`font-semibold text-gray-800 text-center mb-3 ${
                      isRTL ? "text-right" : "text-left"
                    }`}
                    style={{ height: 40 }}
                  >
                    {getFormattedDate(forecast.date, "short")}
                  </Text>
                  
                  {/* Modern forecast icon */}
                  <View className="bg-blue-50 rounded-full p-2 mb-2">
                    {getWeatherIcon(forecast.icon, 28, "#4F46E5")}
                  </View>
                  
                  <View
                    className={`flex-row items-baseline mt-2 ${
                      isRTL ? "flex-row-reverse" : "flex-row"
                    }`}
                  >
                    <Text className="text-xl font-bold text-gray-900">
                      {forecast.temp}
                    </Text>
                    <Text className="text-gray-600 text-sm ml-1 mr-1">°C</Text>
                  </View>
                </View>
              ))}
            </ScrollView>
          )}
        </View>

        {/* Detailed Insights Section */}
        <View className="bg-white mx-4 mt-6 rounded-3xl shadow-lg overflow-hidden">
          <TouchableOpacity
            onPress={() => setShowLiveDetails(!showLiveDetails)}
            className={`py-5 flex justify-between items-center px-6 ${
              isRTL ? "flex-row-reverse" : "flex-row"
            }`}
          >
            <Text className="text-2xl font-bold text-gray-800 flex-1">
              {t("weatherSidebar.live_insights")}
            </Text>
            {showLiveDetails ? (
              <ChevronUp size={24} color="#4B5563" />
            ) : (
              <ChevronDown size={24} color="#4B5563" />
            )}
          </TouchableOpacity>

          {showLiveDetails && currentWeatherData && (
            <View className="px-6 pb-6">
              <View className="grid grid-cols-2 gap-4">
                {/* Temperature Range */}
                <View className="bg-gradient-to-br from-orange-50 to-orange-100 rounded-2xl p-4">
                  <View
                    className={`flex-row items-center mb-3 ${
                      isRTL ? "flex-row-reverse" : "flex-row"
                    }`}
                  >
                    <Thermometer size={20} color="#EA580C" />
                    <Text
                      className={`font-semibold text-gray-800 ml-2 mr-2 ${
                        isRTL ? "text-right" : "text-left"
                      }`}
                    >
                      {t("weatherSidebar.tempAvg")}
                    </Text>
                  </View>
                  <Text className="text-2xl font-bold text-gray-900">
                    {currentWeatherData.tempMax && currentWeatherData.tempMin
                      ? (
                          (Number(currentWeatherData.tempMax) +
                            Number(currentWeatherData.tempMin)) /
                          2
                        ).toFixed(1)
                      : "0.0"}
                    °C
                  </Text>
                  <View className={`flex-row justify-between mt-2 ${
                    isRTL ? "flex-row-reverse" : "flex-row"
                  }`}>
                    <Text className="text-orange-600 text-sm">↑{currentWeatherData.tempMax}°</Text>
                    <Text className="text-blue-600 text-sm">↓{currentWeatherData.tempMin}°</Text>
                  </View>
                </View>

                {/* Humidity */}
                <View className="bg-gradient-to-br from-blue-50 to-blue-100 rounded-2xl p-4">
                  <View
                    className={`flex-row items-center mb-3 ${
                      isRTL ? "flex-row-reverse" : "flex-row"
                    }`}
                  >
                    <Droplets size={20} color="#2563EB" />
                    <Text
                      className={`font-semibold text-gray-800 ml-2 mr-2 ${
                        isRTL ? "text-right" : "text-left"
                      }`}
                    >
                      {t("weatherSidebar.humidity")}
                    </Text>
                  </View>
                  <Text className="text-2xl font-bold text-gray-900">
                    {currentWeatherData.humidity || 0}%
                  </Text>
                  <View className="w-full bg-blue-200 rounded-full h-2 mt-2">
                    <View 
                      className="bg-blue-600 h-2 rounded-full" 
                      style={{ width: `${Math.min(currentWeatherData.humidity || 0, 100)}%` }}
                    />
                  </View>
                </View>

                {/* Pressure */}
                <View className="bg-gradient-to-br from-purple-50 to-purple-100 rounded-2xl p-4">
                  <View
                    className={`flex-row items-center mb-3 ${
                      isRTL ? "flex-row-reverse" : "flex-row"
                    }`}
                  >
                    <Gauge size={20} color="#7C3AED" />
                    <Text
                      className={`font-semibold text-gray-800 ml-2 mr-2 ${
                        isRTL ? "text-right" : "text-left"
                      }`}
                    >
                      {t("weatherSidebar.pressure")}
                    </Text>
                  </View>
                  <Text className="text-2xl font-bold text-gray-900">
                    {currentWeatherData.pressure || 0}
                  </Text>
                  <Text className="text-purple-600 text-sm mt-1">hPa</Text>
                </View>

                {/* Wind */}
                <View className="bg-gradient-to-br from-cyan-50 to-cyan-100 rounded-2xl p-4">
                  <View
                    className={`flex-row items-center mb-3 ${
                      isRTL ? "flex-row-reverse" : "flex-row"
                    }`}
                  >
                    <Wind size={20} color="#0891B2" />
                    <Text
                      className={`font-semibold text-gray-800 ml-2 mr-2 ${
                        isRTL ? "text-right" : "text-left"
                      }`}
                    >
                      {t("weatherSidebar.wind")}
                    </Text>
                  </View>
                  <Text className="text-2xl font-bold text-gray-900">
                    {currentWeatherData.wind || 0}
                  </Text>
                  <Text className="text-cyan-600 text-sm mt-1">km/h</Text>
                </View>

                {/* Rain */}
                <View className="bg-gradient-to-br from-indigo-50 to-indigo-100 rounded-2xl p-4 col-span-2">
                  <View
                    className={`flex-row items-center mb-3 ${
                      isRTL ? "flex-row-reverse" : "flex-row"
                    }`}
                  >
                    <CloudRain size={20} color="#4F46E5" />
                    <Text
                      className={`font-semibold text-gray-800 ml-2 mr-2 ${
                        isRTL ? "text-right" : "text-left"
                      }`}
                    >
                      {t("weatherSidebar.rain")}
                    </Text>
                  </View>
                  <Text className="text-2xl font-bold text-gray-900">
                    {currentWeatherData.rain ? currentWeatherData.rain : 0} mm
                  </Text>
                  <Text className="text-indigo-600 text-sm mt-1">
                    {currentWeatherData.rain > 0 ? "Rain expected" : "No rain expected"}
                  </Text>
                </View>
              </View>
            </View>
          )}
        </View>
      </View>
    </ScrollView>
  );
}