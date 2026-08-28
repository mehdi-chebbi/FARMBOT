import React from "react";
import Stepper from "@/components/Stepper";
import CropParcel from "@/components/CropParcel";

export default function CropParcelsPage() {
  return (
    <>
      <Stepper currentStep={4}/>
      <CropParcel />
    </>
  );
}
