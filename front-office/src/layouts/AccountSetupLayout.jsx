import React, { useState, useContext } from 'react';
import ossLogo from '../assets/whiteFarmBotWithoutSpaces.png';
import { Outlet, useLocation } from 'react-router-dom';
import { userContext } from '@/Routes';
import LanguageSelector from '../components/common/LanguageSelector';
import { useTranslation } from 'react-i18next';
import logo from '../../public/images/favi.png';

const AccountSetup = () => {
  const { user } = useContext(userContext);
  const { t, i18n } = useTranslation();

  const [fullName, setFullName] = useState('');
  const [selectedRole, setSelectedRole] = useState('Farmer');
  const [organization, setOrganization] = useState('');

  const location = useLocation();

  const steps = [
    {
      path: '/account-setup',
      icon: '/images/img_icon_container.svg',
      title: t('profile_identification'),
      description: t('profile_desc'),
    },
    {
      path: user.fullName ? '/account-setup' : '/account-setup/location',
      icon: '/images/img_icon_container_black_900.svg',
      title: t('location'),
      description: t('location_desc'),
    },
    {
      path: '/account-setup/farm-details' || 'farm-details',
      icon: '/images/img_icon_container_black_900_56x56.svg',
      title: t('farm_details'),
      description: t('farm_desc'),
    },
    {
      path: '/account-setup/crop-parcels' || 'crop-parcels',
      icon: '/images/img_icon_container_56x56.svg',
      title: t('crop_parcels'),
      description: t('crop_desc'),
    },
    {
      path: '/account-setup/configuration' || 'configuration',
      icon: '/images/img_icon_container_1.svg',
      title: t('configuration'),
      description: t('config_desc'),
    },
  ];

  return (
    <div
      className={`w-full h-screen bg-[#ffffff] flex flex-col lg:flex-row gap-5 ${i18n.language === 'ar' ? 'rtl' : 'ltr'}`}
    >
     <div className="flex flex-col lg:hidden w-full px-4 mt-2">
  {/* Logo */}
  <div className="flex justify-center mb-2">
    <img src={logo} alt="OSS Logo" className="h-14 w-auto" />
  </div>

  {/* Horizontal line under logo */}
  <div className="border-b border-gray-300 mb-4 w-full"></div>

  {/* Steps with dashed path */}
  <div className="relative flex items-center justify-between h-10 px-3">
    {/* Step icons */}
    {steps.map((step, index) => {
      // skip profile if needed
      if (user?.farms?.length && index === 0) return null;

      const currentStepIndex = steps.findIndex((s) => location.pathname === s.path);
      const isActive = location.pathname === step.path;
      const isDone = index < currentStepIndex;

      let bgColor = 'bg-gray-300';
      if (isActive) bgColor = 'bg-[#fbbf24]';
      else if (isDone) bgColor = 'bg-green-500';

      // Icon color: white if done, normal opacity if active/gray
      const iconClass = isDone
        ? 'w-5 h-5 filter brightness-0 invert' // makes icon white
        : isActive
        ? 'w-5 h-5 opacity-100'
        : 'w-5 h-5 opacity-70';

      return (
        <div
          key={step.id}
          className={`w-10 h-10 rounded-full flex items-center justify-center z-10 transition-colors duration-200 ${bgColor}`}
        >
          <img src={step.icon} alt="step icon" className={iconClass} />
        </div>
      );
    })}

    {/* Dashed line between icons */}
    <div
      className="absolute top-1/2 border-t-2 border-dashed border-gray-300 transform -translate-y-1/2 z-0"
      style={{
        left: 'calc(0.5rem + 20px)',
        right: 'calc(0.5rem + 20px)',
      }}
    ></div>
  </div>
</div>


      {/* Left Side */}
      <div className="relative hidden lg:flex lg:flex-col lg:w-[35%] bg-green-600 rounded-[24px] m-3 lg:m-3 lg:mr-0 px-7 py-4 lg:px-14 lg:py-8 overflow-hidden ">
        <div className="absolute inset-0">
          <img
            src="/images/img_rectangle_1.png"
            alt="background"
            className="w-full h-full object-cover"
          />
        </div>

        <div className="relative z-10 flex flex-col flex-1">
          {/* Logo + Language selector */}
          <div className="flex items-start mb-4 sm:mb-7">
            <img src={ossLogo} alt="logo" className="h-28 w-auto block" />{' '}
            {/* maintain aspect ratio, no extra spacing */}
            <div className="ml-auto">
              <LanguageSelector />
            </div>
          </div>

          {/* Title */}
          <h1 className="text-lg sm:text-xl lg:text-[24px] font-hanken font-semibold text-white mb-4 lg:mb-6">
            {t('setup_title')}
          </h1>

          {/* Steps */}
          <div className="flex flex-col gap-2 sm:gap-3 lg:gap-4 flex-1">
            {steps.map((step, index) => {
              const isActive = location.pathname === step.path;
              if (user?.farms?.length && index === 0) return null; // Skip Profile step if already set

              return (
                <div
                  key={index}
                  className={`flex items-center gap-3 sm:gap-4 p-2 sm:p-3 rounded-full ${
                    isActive ? 'bg-[#fbbf24]' : 'bg-transparent'
                  }`}
                >
                  <div className="w-6 h-6 sm:w-9 sm:h-9 bg-[#fbbf24] rounded-full flex items-center justify-center">
                    <img src={step.icon} alt="step icon" className="w-3 h-3 sm:w-5 sm:h-5" />
                  </div>
                  <div>
                    <h3
                      className={`text-sm sm:text-base font-semibold ${isActive ? 'text-black' : 'text-white'}`}
                    >
                      {step.title}
                    </h3>
                    <p className={`text-xs sm:text-sm ${isActive ? 'text-black' : 'text-white'}`}>
                      {step.description}
                    </p>
                  </div>
                </div>
              );
            })}
          </div>

          {/* Footer */}
          <div className="mt-auto">
            <div className="flex flex-col sm:flex-row justify-between items-start sm:items-center gap-4">
              <p className="text-xs text-white">© All rights reserved OSS 2025</p>
              <div className="flex items-center gap-2">
                <img src="/images/img_mail_02.svg" alt="email" className="w-3 h-3 sm:w-4 sm:h-4" />
                <p className="text-xs text-white">boc@oss.org.tn</p>
              </div>
            </div>
          </div>
        </div>
      </div>

      <Outlet />
    </div>
  );
};

export default AccountSetup;
