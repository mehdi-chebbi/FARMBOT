import HomeScreen from "@/components/Home";
import ProfileSetup from "@/components/ProfileSetup";
import { useAuth } from "@/context/AuthContext";
import React from "react";


export default function ProfilePage() {
  const { user } = useAuth();
  console.log(user);
  
  if (!user) return null; 
  return <ProfileSetup />;
}