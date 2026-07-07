import React, { useState, useEffect } from 'react';
import { MoveRight } from 'lucide-react';
import { useNavigate } from 'react-router-dom';
import { useTranslation } from 'react-i18next';

const ProfileSetup = () => {
  const { t, i18n } = useTranslation();
  const navigate = useNavigate();

  const [fullName, setFullName] = useState(() => {
    const savedData = JSON.parse(localStorage.getItem('profileSetup') || '{}');
    return savedData?.fullName || '';
  });

  const [selectedRole, setSelectedRole] = useState(() => {
    const savedData = JSON.parse(localStorage.getItem('profileSetup') || '{}');
    return savedData?.selectedRole || '';
  });

  const [organization, setOrganization] = useState(() => {
    const savedData = JSON.parse(localStorage.getItem('profileSetup') || '{}');
    return savedData?.organization || '';
  });

  const [errors, setErrors] = useState({});

  useEffect(() => {
    const data = { fullName, selectedRole, organization };
    localStorage.setItem('profileSetup', JSON.stringify(data));
  }, [fullName, selectedRole, organization]);

  const handleContinue = () => {
    const newErrors = {};

    if (!fullName.trim()) {
      newErrors.fullName = t('profileSetup.errors.fullName');
    }

    if (!selectedRole) {
      newErrors.role = t('profileSetup.errors.role');
    }

    setErrors(newErrors);
    if (Object.keys(newErrors).length > 0) return;

    navigate('/account-setup/location');
  };

  const handleRoleSelect = (roleId) => {
    setSelectedRole(roleId);
    setErrors((prev) => ({ ...prev, role: undefined }));
  };

  const roles = [
    {
      id: 'Farmer',
      title: t('profileSetup.roles.Farmer.title'),
      description: t('profileSetup.roles.Farmer.description'),
      icon: '/images/img_icon_container_56x56.svg',
    },
    {
      id: 'Agronomist',
      title: t('profileSetup.roles.Agronomist.title'),
      description: t('profileSetup.roles.Agronomist.description'),
      icon: '/images/img_icon_container_blue_gray_800.svg',
    },
    {
      id: 'Consultant',
      title: t('profileSetup.roles.Consultant.title'),
      description: t('profileSetup.roles.Consultant.description'),
      icon: '/images/img_icon_container_blue_gray_800_56x56.svg',
    },
    {
      id: 'Researcher',
      title: t('profileSetup.roles.Researcher.title'),
      description: t('profileSetup.roles.Researcher.description'),
      icon: '/images/img_icon_container_2.svg',
    },
    {
      id: 'Other',
      title: t('profileSetup.roles.Other.title'),
      description: t('profileSetup.roles.Other.description'),
      icon: '/images/img_icon_container_3.svg',
    },
  ];

  return (
    <div className="w-full lg:w-[60%] bg-white rounded-[24px] lg:ml-6 p-3 lg:p-6 flex flex-col">
      {/* Scrollable content */}
      <div className="flex-1 overflow-y-auto scrollbar-hide p-4">
        <div className="mb-6">
          <h2 className="text-md sm:text-lg lg:text-xl font-bold text-[#111827] mb-2">
            {t('profileSetup.title')}
          </h2>
          <p className="text-xs sm:text-sm text-[#374151]">{t('profileSetup.description')}</p>
        </div>

        <div className="flex flex-col">
          {/* Full name */}
          <label className="block text-sm font-medium mb-1">
            {t('profileSetup.fullName')} <span className="text-red-600 text-sm">*</span>
          </label>
          <input
            type="text"
            required
            placeholder={t('profileSetup.fullNamePlaceholder')}
            className={`w-full border rounded-lg px-3 py-2 mb-1 focus:ring-2 outline-none text-sm 
              ${errors.fullName ? 'border-red-500 focus:ring-red-400' : 'border-gray-300 focus:ring-green-500'}`}
            value={fullName}
            onChange={(e) => {
              setFullName(e.target.value);
              if (errors.fullName) setErrors({ ...errors, fullName: undefined });
            }}
          />
          {errors.fullName && <p className="text-red-600 text-xs mb-3">{errors.fullName}</p>}

          {/* Role selection */}
          <div>
            <label className="text-sm sm:text-base text-[#111827] mb-1 block">
              {t('profileSetup.role')}
            </label>
            {errors.role && <p className="text-red-600 text-xs mt-1">{errors.role}</p>}
            <div className="flex flex-col gap-2">
              {roles.map((role) => (
                <div
                  key={role.id}
                  onClick={() => handleRoleSelect(role.id)}
                  className={`flex items-center gap-4 p-2.5 rounded-lg cursor-pointer transition-all border 
                    ${
                      selectedRole === role.id
                        ? 'bg-green-100 border-ossGreen'
                        : 'bg-gray-50 hover:bg-gray-100 border-gray-200'
                    }`}
                >
                  <div
                    className={`w-8 h-8 sm:w-10 sm:h-10 rounded-md flex items-center justify-center 
                      ${selectedRole === role.id ? 'bg-ossGreen' : 'bg-gray-100'}`}
                  >
                    <img
                      src={role.icon}
                      alt={`${role.id} icon`}
                      className="w-4 h-4 sm:w-5 sm:h-5"
                    />
                  </div>
                  <div className="flex-1">
                    <h3 className="text-xs sm:text-sm font-semibold text-[#111827]">
                      {role.title}
                    </h3>
                    <p className="text-xs text-gray-700">{role.description}</p>
                  </div>
                  {selectedRole === role.id && (
                    <div className="w-4 h-4 bg-ossGreen rounded flex items-center justify-center">
                      <img src="/images/img_icon.svg" alt="selected" className="w-3 h-3" />
                    </div>
                  )}
                </div>
              ))}
            </div>
          </div>

          {/* Organization */}
          <div className="mt-4">
            <label className="block text-sm font-medium mb-1">
              {t('profileSetup.organization')}
            </label>
            <input
              type="text"
              placeholder={t('profileSetup.organizationPlaceholder')}
              className="w-full border rounded-lg px-3 py-2 mb-2 focus:ring-2 focus:ring-green-500 outline-none text-sm"
              value={organization}
              onChange={(e) => setOrganization(e.target.value)}
            />
          </div>
        </div>
      </div>

      {/* Sticky Button */}
      <div className="p-4 border-t bg-white sticky bottom-0">
        <button
          onClick={handleContinue}
          className="w-full flex bg-ossGreen text-sm items-center justify-center gap-5 text-white rounded-lg py-3 
            hover:bg-green-700 transition"
        >
          {t('profileSetup.continue')}
          <MoveRight
            className="w-5 h-5"
            style={{ transform: i18n.language === 'ar' ? 'scaleX(-1)' : 'none' }}
          />
        </button>
      </div>
    </div>
  );
};

export default ProfileSetup;
