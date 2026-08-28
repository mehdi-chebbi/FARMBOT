// hooks/useNetworkStatus.ts
import { useEffect, useState } from "react";
import NetInfo from "@react-native-community/netinfo";

export function useNetworkStatus() {
  const [isConnected, setIsConnected] = useState(true);

  useEffect(() => {
    const unsubscribe = NetInfo.addEventListener((state) => {
      setIsConnected(!!state.isConnected);
    });

    return () => unsubscribe();
  }, []);

  // Function to manually check connection
  const checkConnection = async () => {
    const state = await NetInfo.fetch();
    setIsConnected(!!state.isConnected);
    return state.isConnected;
  };

  return { isConnected, checkConnection };
}
