import React, { createContext, useState, useContext, ReactNode, useEffect } from "react";
import { getMe } from "../api/auth"; // adjust the path to your API call

interface User {
  email: string;
  [key: string]: any;
}

interface AuthContextType {
  user: User | null;
  setUser: (user: User | null) => void;
  refreshUser: () => Promise<void>;
}

const AuthContext = createContext<AuthContextType>({
  user: null,
  setUser: () => {},
  refreshUser: async () => {},
});

export const AuthProvider = ({ children }: { children: ReactNode }) => {
  const [user, setUserState] = useState<User | null>(null);

  // Fetch user from backend
  const loadUser = async () => {
    try {
      const fetchedUser = await getMe(); // your API call
      setUserState(fetchedUser);
    } catch (error) {
      console.log("Failed to fetch user:", error);
      setUserState(null);
    }
  };

  useEffect(() => {
    loadUser();
  }, []);

  const setUser = (user: User | null) => {
    setUserState(user); // only set in state, no AsyncStorage
  };

  return (
    <AuthContext.Provider value={{ user, setUser, refreshUser: loadUser }}>
      {children}
    </AuthContext.Provider>
  );
};

export const useAuth = () => useContext(AuthContext);
