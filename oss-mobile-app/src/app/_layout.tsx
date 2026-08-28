import "../global.css";
import React, { useEffect, useState } from "react";
import { Slot, useRouter } from "expo-router";
import { useAuth, AuthProvider } from "../context/AuthContext";
import { I18nextProvider } from "react-i18next";
import i18n from "../i18n";
import { useNetworkStatus } from "../hooks/useNetworkStatus";
import { NoInternetPopup } from "../components/common/NoInternetPopup";

const LayoutWrapper = () => {
  const { user } = useAuth();
  const router = useRouter();
  const [isReady, setIsReady] = useState(false);
  const { isConnected, checkConnection } = useNetworkStatus();

  useEffect(() => {
    setIsReady(true);
  }, []);

  useEffect(() => {
    if (!isReady) return;

    if (!user) {
      router.replace("/(auth)/login");
    } else if (user?.fullName.length == 0) {
      router.replace("/account-setup/profile");
    } else {
      if (user.farms && user.farms.length > 0) {
      router.replace(`/${user?.farms[0].farmId}/detection`);
    }
    else {
            router.replace(`/${0}/detection`);

    }
  }

  }, [user, isReady]);

  const handleReconnect = async () => {
    await checkConnection();
  };

  return (
    <>
      <NoInternetPopup 
        visible={!isConnected} 
        onReconnect={handleReconnect}
      />
      <Slot />
    </>
  );
};

export default function RootLayout() {
  return (
    <AuthProvider>
      <I18nextProvider i18n={i18n}>
        <LayoutWrapper />
      </I18nextProvider>
    </AuthProvider>
  );
}