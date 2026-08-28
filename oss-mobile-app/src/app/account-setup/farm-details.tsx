import React from "react";
import Stepper from "@/components/Stepper";
import FarmDetails from "@/components/FarmDetails";

export default function FarmDetailsPage() {
  return (
    <>
      <Stepper currentStep={3}/>
      <FarmDetails />
    </>
  );
}
