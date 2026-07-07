import React from "react";
import Stepper from "@/components/Stepper";
import FarmLocationSetup from "@/components/LocationSetup";

export default function LocationPage() {
  return (
    <>
      <Stepper currentStep={2}/>
      <FarmLocationSetup />
    </>
  );
}
