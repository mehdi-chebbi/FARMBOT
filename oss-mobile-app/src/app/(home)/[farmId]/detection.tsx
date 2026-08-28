import React from "react";
import HomeScreen from "@/components/Home";
import { useAuth } from "@/context/AuthContext";




export default function HomePage() {
  const { user } = useAuth();
  console.log(user);
  
  if (!user) return null; 
  return <HomeScreen />;
}
