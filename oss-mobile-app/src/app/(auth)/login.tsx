import React from "react";
import { Stack } from "expo-router";
import ProfileSetup from "@/components/ProfileSetup";
import FarmLocationSetup from "@/components/LocationSetup";
import FarmDetails from "@/components/FarmDetails";
import ConfigurationPage from "@/components/Configuration";
import CropParcel from "@/components/CropParcel";
import { useAuth } from "@/context/AuthContext";
import LoginScreen from "@/components/Login";

export default function LoginPage() {
  const { user } = useAuth();

  return <>{!user && <LoginScreen />}</>;
}
