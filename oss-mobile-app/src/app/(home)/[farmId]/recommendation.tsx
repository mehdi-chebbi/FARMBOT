import React from "react";
import HomeScreen from "@/components/Home";
import { useAuth } from "@/context/AuthContext";
import { View , Text} from "react-native";
import Recommendation from "@/components/Recommendation";




export default function recommendation() {
  const { user } = useAuth();
  console.log(user);
  
  return <>
    <Recommendation />
  </>;
}
