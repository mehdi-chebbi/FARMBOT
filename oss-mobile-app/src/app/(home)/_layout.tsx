import React, { createContext, useEffect, useState } from "react";
import {
  View,
  Text,
  TouchableOpacity,
  Dimensions,
  I18nManager,
  Image,
} from "react-native";
import { Provider } from "react-native-paper";
import Modal from "react-native-modal";
import {
  FolderPlus,
  Focus,
  SquareKanban,
  OctagonAlert,
  ChartColumn,
  X,
  ChartNoAxesGantt,
  Sprout,
  Trees,
  Warehouse,
} from "lucide-react-native";
import {
  Slot,
  useLocalSearchParams,
  usePathname,
  useRouter,
} from "expo-router";
import FarmsList from "@/components/FarmList";
import WeatherPage from "@/components/WeatherPage";
import { useAuth } from "@/context/AuthContext";
import axios from "axios";
import { BASE_URL } from "@env";
import { logout } from "@/api/auth";
import { useTranslation } from "react-i18next";
import LanguageSelector from "@/components/common/LanguageSelector";

const { width, height } = Dimensions.get("window");

export type WeatherContextType = {
  isLoading: boolean;
  currentWeatherData: Record<string, any>;
  weatherData: any[];
  todayWeatherForecast: any[];
};

export const WheatherContext = createContext<WeatherContextType>({
  isLoading: true,
  currentWeatherData: {},
  weatherData: [],
  todayWeatherForecast: [],
});

export default function HomeLayout() {
  const { t, i18n } = useTranslation();
  const isRTL = I18nManager.isRTL || i18n.language === "ar";

  const [dropdownVisible, setDropdownVisible] = useState(false);
  const [selected, setSelected] = useState("Select Option");
  const [refresh, setRefresh] = useState(false);
  const [farmsArray, setFarms] = useState([]);
  const [coord, setCoord] = useState(null);
  const [weatherData, setWeatherData] = useState([]);
  const [currentWeatherData, setCurrentWeatherData] = useState({});
  const [todayWeatherForecast, setTodayWeatherForecast] = useState([]);
  const { farmId } = useLocalSearchParams();
  const [error, setError] = useState(false);
  const [isLoading, setIsLoading] = useState(false);
  const [activeFarm, setActiveFarm] = useState(farmId);
  const { user, setUser } = useAuth();
  const route = useRouter();
  const pathname = usePathname();

  // Add state for the no farms modal
  const [noFarmsModalVisible, setNoFarmsModalVisible] = useState(false);

  const options = [
    {
      title: "detection",
      label: t("navbar.detection"),
      icon: (
        <Focus
          size={18}
          color={
            pathname.includes("detection") ? "black" : "rgba(255,255,255,0.7)"
          }
        />
      ),
    },
    {
      title: "prediction",
      label: t("navbar.prediction"),
      icon: (
        <SquareKanban
          size={18}
          color={
            pathname.includes("prediction") ? "black" : "rgba(255,255,255,0.7)"
          }
        />
      ),
    },
    {
      title: "recommendation",
      label: t("navbar.recommendation"),
      icon: (
        <OctagonAlert
          size={18}
          color={
            pathname.includes("recommendation")
              ? "black"
              : "rgba(255,255,255,0.7)"
          }
        />
      ),
    },
  ];

  useEffect(() => {
    const fetchFarm = async () => {
      try {
        if (farmId) {
          const response = await axios.get(
            `${BASE_URL}/farms/get-one/${farmId}`
          );
          setCoord({
            lat: response.data.latitude,
            lon: response.data.longitude,
          });
        }
      } catch (error) {
        console.error("Error fetching farm:", error);
      }
    };
    fetchFarm();
  }, [farmId]);

  useEffect(() => {
    if (user) {
      axios
        .get(`${BASE_URL}/farms/get-farms-user/${user?.userId}`)
        .then((res) => {
          const farms = res.data || [];
          setFarms(farms);
          
          // Safe check for active farm
          if (farms.length > 0) {
            const firstFarm = farms[0];
            if (firstFarm && firstFarm.farmId) {
              setActiveFarm(firstFarm.farmId);
              setNoFarmsModalVisible(false);
            } else {
              setActiveFarm(null);
              setNoFarmsModalVisible(true);
            }
          } else {
            setActiveFarm(null);
            setNoFarmsModalVisible(true);
          }
        })
        .catch(error => {
          console.error("Error fetching farms:", error);
          setFarms([]);
          setActiveFarm(null);
          setNoFarmsModalVisible(true);
        });
    }
  }, [user, refresh]);

  // Effect to monitor farms array changes and show modal when empty
  useEffect(() => {
    if ((farmsArray.length === 0 || !activeFarm) && user) {
      setNoFarmsModalVisible(true);
    } else {
      setNoFarmsModalVisible(false);
    }
  }, [farmsArray, activeFarm, user]);

  useEffect(() => {
    const fetchWeather = () => {
      if (!coord) return;

      axios
        .post(`${BASE_URL}/weathers`, {
          type: "day",
          lat: coord.lat,
          lon: coord.lon,
        })
        .then((response) => {
          const weatherData = response.data;
          const today = {
            city: weatherData?.name,
            wind: weatherData?.wind?.speed,
            windDirection: weatherData?.wind?.deg,
            date: new Date(weatherData?.dt * 1000),
            temp: weatherData?.main?.feels_like?.toFixed(1),
            tempMax: weatherData?.main?.temp_max?.toFixed(1),
            tempMin: weatherData?.main?.temp_min?.toFixed(1),
            main: weatherData?.weather[0]?.main,
            description: weatherData?.weather[0]?.description,
            icon: weatherData?.weather[0]?.icon,
            humidity: weatherData?.main?.humidity,
            pressure: weatherData?.main?.pressure,
            visibility: weatherData?.visibility,
            rain: weatherData?.rain ? weatherData.rain["1h"] : 0,
          };
          setCurrentWeatherData(today);
        });

      axios
        .post(`${BASE_URL}/weathers`, {
          type: "forecast",
          lat: coord.lat,
          lon: coord.lon,
        })
        .then((response) => {
          const listForecast = response.data?.list || [];
          const days = [];
          for (let i = 0; i < listForecast.length; i += 8) {
            days.push({
              date: new Date(listForecast[i + 5]?.dt_txt),
              temp: listForecast[i]?.main?.feels_like?.toFixed(0),
              temp_max: listForecast[i]?.main?.temp_max?.toFixed(0),
              temp_min: listForecast[i]?.main?.temp_min?.toFixed(0),
              humidity: listForecast[i]?.main?.humidity,
              pressure: listForecast[i]?.main?.pressure,
              wind: listForecast[i]?.wind?.speed,
              main: listForecast[i]?.weather[0]?.main,
              description: listForecast[i + 3]?.weather[0]?.description,
              icon: listForecast[i]?.weather[0]?.icon,
            });
          }
          setWeatherData(days);
          setTodayWeatherForecast(listForecast.slice(0, 4));
        })
        .finally(() => setTimeout(() => setIsLoading(false), 1500));
    };
    fetchWeather();
  }, [coord]);

  const handleAddProject = () => {
    route.push("/account-setup/location");
    // Don't close the modal here - it will close automatically when farms are created
  };

  const handleNavigateToFeature = (featurePath: string) => {
    if (activeFarm) {
      route.push(`/${activeFarm}/${featurePath}`);
    } else {
      setNoFarmsModalVisible(true);
    }
  };

  const [leftVisible, setLeftVisible] = useState(false);
  const [rightVisible, setRightVisible] = useState(false);

  const handleLogout = async () => {
    try {
      await logout();
    } catch (err) {
      // console.error("Logout failed:", err);
    } finally {
      setUser(null);
      route.push("/");
    }
  };

  return (
    <Provider>
      <WheatherContext.Provider
        value={{
          isLoading,
          currentWeatherData,
          weatherData,
          todayWeatherForecast,
        }}
      >
        <View className="bg-[#00B050] pb-2 mt-10">
          <View
            className={`flex ${
              isRTL ? "flex-row-reverse" : "flex-row"
            } justify-between items-center mt-2`}
          >
            <TouchableOpacity
              className="text-white p-2 rounded"
              onPress={() => setLeftVisible(true)}
            >
              <ChartNoAxesGantt size={24} color="white" />
            </TouchableOpacity>

            <View
              className={`flex ${
                isRTL ? "flex-row-reverse" : "flex-row"
              } items-center bg-[#1b864b] p-1 rounded-full`}
            >
              {options.map((option) => (
                <TouchableOpacity
                  key={option.label}
                  className={`flex-row p-2 gap-1.5 rounded-full items-center ${
                    pathname.includes(option.title.toLowerCase())
                      ? "bg-[#F8AA29]"
                      : "bg-transparent"
                  } ${!activeFarm ? "opacity-70" : ""}`}
                  onPress={() => handleNavigateToFeature(option.title.toLowerCase())}
                  disabled={!activeFarm}
                >
                  {option.icon}
                  <Text
                    className={`text-sm font-medium ${
                      pathname.includes(option.title.toLowerCase())
                        ? "text-black"
                        : "text-white/70"
                    }`}
                  >
                    {option.label}
                  </Text>
                </TouchableOpacity>
              ))}
            </View>

            <TouchableOpacity
              className=" px-4 py-2 rounded"
              onPress={() => setRightVisible(true)}
            >
              <ChartColumn size={22} color="white" />
            </TouchableOpacity>
          </View>

          {/* Enhanced No Farms Modal */}
          <Modal
            isVisible={noFarmsModalVisible}
            backdropOpacity={0.9}
            animationIn="zoomIn"
            animationOut="zoomOut"
            style={{ 
              margin: 0, 
              justifyContent: 'center', 
              alignItems: 'center' 
            }}
          >
            <View
              style={{
                width: width * 0.9,
                maxWidth: 400,
                backgroundColor: "white",
                borderRadius: 24,
                padding: 32,
                alignItems: "center",
                shadowColor: "#000",
                shadowOffset: {
                  width: 0,
                  height: 10,
                },
                shadowOpacity: 0.25,
                shadowRadius: 20,
                elevation: 10,
                borderWidth: 1,
                borderColor: '#f0f0f0',
              }}
            >
              {/* Enhanced Icon/Image Section */}
              <View className="relative mb-6">
                <View className="w-24 h-24 bg-gradient-to-br from-green-100 to-emerald-200 rounded-full items-center justify-center shadow-lg">
                  <View className="absolute -top-2 -right-2 w-10 h-10 bg-amber-500 rounded-full items-center justify-center shadow-md">
                    <Sprout size={20} color="white" />
                  </View>
                  <View className="w-16 h-16 bg-green-500 rounded-full items-center justify-center">
                    <Trees size={32} color="white" />
                  </View>
                </View>
              </View>
              
              {/* Content Section */}
              <View className="items-center mb-8">
                <Text className="text-3xl font-bold text-center text-gray-800 mb-3">
                  {t("home.no_farms_title") || "No Farms Yet"}
                </Text>
                
                <Text className="text-gray-600 text-center text-base leading-7 mb-2">
                  {t("home.no_farms_message") || "Start your agricultural journey by creating your first farm. Track crops, monitor weather, and get AI-powered insights."}
                </Text>
                
                <View className={`${isRTL?"flex-row-reverse":"flex-row"} items-center mt-4 bg-amber-50 px-4 py-3 gap-2 rounded-2xl border border-amber-200`}>
                  <Warehouse size={18} color="#F8AA29" />
                  <Text className="text-amber-800 text-sm ml-2 font-medium">
                    {t("home.no_farms_note") || "All farm management features will be available after setup"}
                  </Text>
                </View>
              </View>
              
              {/* Action Buttons */}
              <View className="w-full">
                <TouchableOpacity
                  onPress={handleAddProject}
                  className="bg-[#00B050] py-5 rounded-2xl w-full items-center shadow-lg mb-4"
                  style={{
                    shadowColor: '#00B050',
                    shadowOffset: { width: 0, height: 8 },
                    shadowOpacity: 0.3,
                    shadowRadius: 16,
                  }}
                >
                  <Text className="text-white text-lg font-bold">
                    {t("home.create_first_farm") || "Create Your First Farm"}
                  </Text>
                </TouchableOpacity>
                
                {/* Optional: Add a learn more button */}
                <TouchableOpacity
                  onPress={() => {
                    handleLogout()
                  }}
                  className="py-3 rounded-2xl w-full items-center border border-red-300"
                >
                  <Text className="text-red-600 text-sm font-medium">
                    {t("common.logout") || "Learn About Farm Management"}
                  </Text>
                </TouchableOpacity>
              </View>
            </View>
          </Modal>

          {/* Left Sidebar Modal */}
          <Modal
            isVisible={leftVisible}
            onBackdropPress={() => setLeftVisible(false)}
            animationIn={isRTL ? "slideInRight" : "slideInLeft"}
            animationOut={isRTL ? "slideOutRight" : "slideOutLeft"}
            style={{ margin: 0, alignItems: isRTL ? "flex-end" : "flex-start" }}
          >
            <View
              style={{
                width: width * 0.7,
                height: "100%",
                backgroundColor: "white",
                padding: 15,
                flexDirection: "column",
              }}
            >
              <View
                className={`flex ${
                  isRTL ? "flex-row-reverse" : "flex-row"
                } justify-between items-center mt-2`}
              >
                <Text className="text-2xl font-bold">{t("home.farms")}</Text>
                <TouchableOpacity onPress={() => setLeftVisible(false)}>
                  <X size={20} />
                </TouchableOpacity>
              </View>

              <TouchableOpacity
                onPress={handleAddProject}
                className="mt-8 flex-row p-2 mx-5 rounded-lg items-center gap-3 bg-[#00B050] justify-center "
              >
                <FolderPlus color={"white"} />
                <Text style={{ color: "white", fontWeight: "bold" }}>
                  {t("home.new_project")}
                </Text>
              </TouchableOpacity>
              <View style={{ flex: 1, marginTop: 5 }}>
                <FarmsList
                  handleNavigate={(id) => {
                    if (id) {
                      setActiveFarm(id);
                      route.push(`/${id}/detection`);
                    }
                  }}
                  farms={farmsArray}
                  refresh={refresh}
                  setRefresh={setRefresh}
                />
              </View>
              <LanguageSelector />
              <TouchableOpacity
                onPress={handleLogout}
                style={{
                  paddingVertical: 12,
                  borderTopWidth: 1,
                  borderColor: "#eee",
                  marginTop: "auto",
                }}
              >
                <Text style={{ color: "red", fontWeight: "bold" }}>
                  {t("common.logout")}
                </Text>
              </TouchableOpacity>
              <TouchableOpacity
                onPress={() => route.push("/profile")}
                style={{
                  flexDirection: "row",
                  alignItems: "center",
                  paddingVertical: 12,
                  borderTopWidth: 1,
                  borderColor: "#eee",
                  marginTop: "auto",
                  paddingHorizontal: 16,
                }}
              >
                <Image
                  source={
                    user?.profileImageUrl
                      ? { uri: BASE_URL + user.profileImageUrl }
                      : require("../../../assets/user.png")
                  }
                  style={{
                    width: 40,
                    height: 40,
                    borderRadius: 20,
                    marginRight: 12,
                  }}
                />
                <View>
                  <Text style={{ fontWeight: "bold", fontSize: 16 }}>
                    {user?.fullName}
                  </Text>
                  <Text style={{ color: "gray", fontSize: 14 }}>
                    {user?.email||user?.phoneNumber}
                  </Text>
                </View>
              </TouchableOpacity>
            </View>
          </Modal>

          {/* Right Sidebar Modal - FIXED FOR RTL */}
          <Modal
            isVisible={rightVisible}
            onBackdropPress={() => setRightVisible(false)}
            animationIn={isRTL ? "slideInLeft" : "slideInRight"}
            animationOut={isRTL ? "slideOutLeft" : "slideOutRight"}
            style={{ 
              margin: 0, 
              alignItems: isRTL ? "flex-start" : "flex-end" 
            }}
          >
            <View
              style={{
                width: width * 0.7,
                height: "100%",
                backgroundColor: "white",
                paddingVertical: 10,
              }}
            >
              <View
                className={`flex ${
                  isRTL ? "flex-row-reverse" : "flex-row"
                } gap-3 items-center mt-2 pb-4 px-3 border-gray-200 border-b-2`}
              >
                <TouchableOpacity onPress={() => setRightVisible(false)}>
                  <X size={20} />
                </TouchableOpacity>
                <Text className="text-2xl font-bold">
                  {t("weatherSidebar.title")}
                </Text>
              </View>
              
            
              <View style={{ flex: 1 }}>
                <WeatherPage />
              </View>
            </View>
          </Modal>
        </View>
        <Slot />
      </WheatherContext.Provider>
    </Provider>
  );
}