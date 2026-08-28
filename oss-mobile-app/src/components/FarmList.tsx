import React, { useEffect, useState } from "react";
import { View, Text, TouchableOpacity, FlatList, Alert, I18nManager } from "react-native";
import {
  Folder,
  LandPlot,
  Sprout,
  MoreVertical,
  Trash,
  Settings,
  ListCollapse,
} from "lucide-react-native";
import { useLocalSearchParams, usePathname, useRouter } from "expo-router";
import { useAuth } from "@/context/AuthContext";
import axios from "axios";
import { BASE_URL } from "@env";
import { getMe } from "@/api/auth";
import { useTranslation } from "react-i18next";

type Crop = {
  cropName: string;
};

type CropParcel = {
  crop: Crop;
};

type Parcel = {
  cropParcels: CropParcel[];
};

type Farm = {
  farmId: string;
  farmName: string;
  parcels: Parcel[];
  farmArea?: number;
};

const folderColors = ["#F87171", "#34D399", "#60A5FA", "#FBBF24"];

interface FarmsListProps {
  farms: Farm[];
  handleNavigate: (farmId: string) => void;
  refresh: boolean;
  setRefresh: (refresh: boolean) => void;
}

const FarmsList = ({ farms, handleNavigate, refresh, setRefresh }: FarmsListProps) => {
  const { t, i18n } = useTranslation();
  const { farmId } = useLocalSearchParams();
  const { user, setUser } = useAuth();
  
  const [isRTL, setIsRTL] = useState(I18nManager.isRTL);
  const [activeFarm, setActiveFarm] = useState(farmId);
  const [farmsArray, setFarms] = useState<Farm[]>([]);
  const [menuVisible, setMenuVisible] = useState<string | null>(null);

  const router = useRouter();
  const pathname = usePathname();
  const segments = pathname?.split("/").filter(Boolean);

  useEffect(() => {
    setIsRTL(i18n.language === "ar");
  }, [i18n.language]);

  useEffect(() => {
    if (farmId) {
      setActiveFarm(segments[0]);
      setFarms(farms);
    }
  }, [pathname, farms]);

  const handleDelete = (id: string) => {
    Alert.alert(
      t("farms.delete_farm"),
      t("farms.delete_confirmation"),
      [
        { 
          text: t("common.cancel"), 
          style: "cancel" 
        },
        {
          text: t("common.delete"),
          style: "destructive",
          onPress: async () => {
            try {
              await axios.delete(`${BASE_URL}/farms/${id}`);
              setFarms((prev) => prev.filter((farm) => farm.farmId !== id));
              setUser(await getMe());
              setMenuVisible(null);
              setRefresh(!refresh);
              console.log("Farm deleted:", id);
            } catch (error) {
              console.error("Error deleting farm:", error);
              Alert.alert(
                t("common.error"),
                t("farms.delete_error")
              );
            }
          },
        },
      ]
    );
  };

  const handleModify = (id: string) => {
    router.push(`/farm/${id}/farm-edit`);
    console.log("Modify farm:", id);
    setMenuVisible(null);
  };

  return (
    <View className="mt-3 flex-1">
      <FlatList
        data={farmsArray}
        keyExtractor={(item) => item.farmId}
        renderItem={({ item, index }) => (
          <View>
            <TouchableOpacity
              onPress={() => handleNavigate(item.farmId)}
              className={`w-full rounded-lg border p-4 mt-2 bg-[#F9FAFB] ${
                activeFarm == item.farmId ? "border-gray-800" : "border-gray-300"
              }`}
            >
              <View 
                className={`items-center justify-between ${
                  isRTL ? "flex-row-reverse" : "flex-row"
                }`}
              >
              <View 
              >
              <View 
                className={`items-center justify-between ${
                  isRTL ? "flex-row-reverse" : "flex-row"
                }`}
              >
                <View 
                  className={`flex-row items-center gap-2 ${
                    isRTL ? "flex-row-reverse" : "flex-row"
                  }`}
                >
                  <Folder
                    size={20}
                    color="transparent"
                    fill={folderColors[index % folderColors.length]}
                  />
                  <Text 
                    className={`font-medium text-gray-800 ${
                      isRTL ? "text-right" : "text-left"
                    }`}
                  >
                    {item.farmName}
                  </Text>
                </View>
              </View>

              {/* Info Badges */}
              <View 
                className={`mt-3 flex-row flex-wrap gap-2 ${
                  isRTL ? "flex-row-reverse" : "flex-row"
                }`}
              >
                <View 
                  className={`flex-row items-center gap-1 rounded-lg border bg-white border-gray-300 px-2 py-1 ${
                    isRTL ? "flex-row-reverse" : "flex-row"
                  }`}
                >
                  <Sprout size={12} color="gray" />
                  <Text 
                    className={`text-gray-600 text-xs ${
                      isRTL ? "text-right" : "text-left"
                    }`}
                  >
                    {item.parcels[0]?.cropParcels[0]?.crop?.cropName || t("farms.no_crop")}
                  </Text>
                </View>
                <View 
                  className={`flex-row items-center gap-1 rounded-lg border bg-white border-gray-300 px-2 py-1 ${
                    isRTL ? "flex-row-reverse" : "flex-row"
                  }`}
                >
                  <LandPlot size={12} color="gray" />
                  <Text 
                    className={`text-gray-600 text-xs ${
                      isRTL ? "text-right" : "text-left"
                    }`}
                  >
                    {item?.farmArea} {t("farms.hectares")}
                  </Text>
                </View>
              </View>
              </View>
              <View className="flex-col justify-between gap-y-6">
                <TouchableOpacity
                  onPress={() =>
                    setMenuVisible(menuVisible === item.farmId ? null : item.farmId)
                  }
                >
                  <MoreVertical size={20} color="gray" />
                </TouchableOpacity>
                <TouchableOpacity
                  onPress={() =>
                    router.push(`/farm/${item?.farmId}/`)
                  }
                >
<ListCollapse size={18} color="gray" style={isRTL ?{transform: [{ rotate: '180deg' }] }:{}} />
                </TouchableOpacity>
              </View>
              </View>
            </TouchableOpacity>

            {/* Action Menu */}
            {menuVisible === item.farmId && (
              <>
                {/* Transparent overlay to close menu on outside press */}
                <TouchableOpacity
                  className="absolute top-0 left-0 right-0 bottom-0"
                  onPress={() => setMenuVisible(null)}
                />

                {/* Popup menu */}
                <View 
                  className={`absolute ${
                    isRTL ? "left-5" : "right-5"
                  } top-2 bg-white border border-gray-300 rounded-lg shadow p-2 z-10`}
                >
                  <TouchableOpacity
                    onPress={() => handleModify(item.farmId)}
                    className={`flex-row gap-2 px-3 py-2 ${
                      isRTL ? "flex-row-reverse" : "flex-row"
                    }`}
                  >
                    <Settings size={20} />
                    <Text 
                      className={`text-gray-800 font-semibold ${
                        isRTL ? "text-right" : "text-left"
                      }`}
                    >
                      {t("farms.modify")}
                    </Text>
                  </TouchableOpacity>
                  <TouchableOpacity
                    onPress={() => handleDelete(item.farmId)}
                    className={`flex-row gap-2 px-3 py-2 ${
                      isRTL ? "flex-row-reverse" : "flex-row"
                    }`}
                  >
                    <Trash size={20} color={"red"} />
                    <Text 
                      className={`text-red-600 font-semibold ${
                        isRTL ? "text-right" : "text-left"
                      }`}
                    >
                      {t("common.delete")}
                    </Text>
                  </TouchableOpacity>
                </View>
              </>
            )}
          </View>
        )}
      />
    </View>
  );
};

export default FarmsList;