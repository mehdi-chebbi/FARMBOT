import React from "react";
import { View, Image, I18nManager } from "react-native";
import { useTranslation } from "react-i18next";

type StepperProps = {
  currentStep: number; 
};

export default function Stepper({ currentStep }: StepperProps) {
  const steps = [
    require("../../assets/img_icon_container.png"),
    require("../../assets/img_icon_container_black_900.png"),
    require("../../assets/img_icon_container_black_900_56x56.png"),
    require("../../assets/img_icon_container_56x56.png"),
    require("../../assets/img_icon_container_1.png"),
  ];
  const { i18n } = useTranslation();
  const isRTL = i18n.language === "ar";
  const displayedSteps = isRTL ? [...steps].reverse() : steps;
  return (
    <View className="flex-row items-center w-full justify-between px-4">
      {displayedSteps.map((img, index) => {
        const stepNumber = isRTL ? steps.length - index : index + 1;

        return (
          <React.Fragment key={index}>
            <View className="flex items-center">
              <View
                className={`w-12 h-12 rounded-full flex items-center justify-center ${
                  stepNumber < currentStep
                    ? "bg-[#00B050]" 
                    : stepNumber === currentStep
                    ? "bg-[#F8AA29]" 
                    : "bg-gray-100 dark:bg-gray-700" 
                }`}
              >
                <Image source={img} className="w-6 h-6" resizeMode="contain" />
              </View>
            </View>

            {/* Connector line, skip after last step */}
            {index !== displayedSteps.length - 1 && (
              <View
                className={`flex-1 h-1 ${
                  stepNumber < currentStep
                    ? "bg-blue-100 dark:bg-blue-800"
                    : "bg-gray-100 dark:bg-gray-700"
                } mx-1`}
              />
            )}
          </React.Fragment>
        );
      })}
    </View>
  );
}
