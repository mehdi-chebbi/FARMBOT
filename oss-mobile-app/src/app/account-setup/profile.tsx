import React from "react";
import ProfileSetup from "@/components/ProfileSetup";
import Stepper from "@/components/Stepper";

export default function ProfileSetupPage() {
  return (
    <>
      <Stepper currentStep={1}/>
      <ProfileSetup />
    </>
  );
}
