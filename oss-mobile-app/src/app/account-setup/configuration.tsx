import React from "react";
import Stepper from "@/components/Stepper";
import Configuration from "@/components/Configuration";

export default function ConfigurationPage() {
  return (
    <>
      <Stepper currentStep={5}/>
      <Configuration />
    </>
  );
}
