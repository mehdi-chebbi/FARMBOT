import React, { useState, useEffect } from 'react';
import { Database, LandPlot, MapPinned, MoveLeft, MoveRight, Plus, Droplets } from 'lucide-react';
import { useNavigate } from 'react-router-dom';
import axios from 'axios';
import { useTranslation } from 'react-i18next';
import api from '@/constants/api';

const FarmDetails = () => {
  const { t, i18n } = useTranslation();
  const navigate = useNavigate();

  const [farms, setFarms] = useState(() => {
    const savedFarms = JSON.parse(localStorage.getItem('farms'));
    return savedFarms || [];
  });
  const [activeFarmIndex, setActiveFarmIndex] = useState(0);
  const [selectedGoals, setSelectedGoals] = useState([]);
  const [irrigationList, setIrrigationList] = useState([]);
  const [fieldErrors, setFieldErrors] = useState({});

  const [loading, setLoading] = useState([]);
  const [error, setError] = useState([]);



  useEffect(() => {
    const savedFarms = JSON.parse(localStorage.getItem('farms')) || [];
    if (savedFarms.length > 0) {
      setFarms(savedFarms);
    } else {
      setFarms([createEmptyFarm()]);
    }
  }, []);

  useEffect(() => {
    const fetchIrrigationData = async () => {
      try {
        const irrigationRes = await api.get(`/irrigation/get-all`);
        setIrrigationList(irrigationRes.data);
      } catch (error) {
        setError(true);
      } finally {
        setLoading(false);
      }
    };
    fetchIrrigationData();
  }, []);

  useEffect(() => {
    localStorage.setItem('farms', JSON.stringify(farms));
  }, [farms]);

  const createEmptyFarm = () => ({
    farmName: '',
    totalHectares: '',
    description: '',
    irrigationType: '',
    irrigationDescription: '',
    availableDataSources: [],
  });

  const addFarm = () => {
    setFarms([...farms, createEmptyFarm()]);
    setActiveFarmIndex(farms.length);
  };

  const handleFarmChange = (index) => {
    setActiveFarmIndex(index);
    setSelectedGoals(farms[index]?.availableDataSources || []);
  };

  const handleInputChange = (field, value) => {
    const updatedFarms = [...farms];
    updatedFarms[activeFarmIndex][field] = value;
    setFarms(updatedFarms);
  };

  const handleCheckboxChange = (dataSourceId) => {
    const updatedFarms = [...farms];
    const farm = updatedFarms[activeFarmIndex];
    if (!farm.availableDataSources) farm.availableDataSources = [];
    if (farm.availableDataSources.includes(dataSourceId)) {
      farm.availableDataSources = farm.availableDataSources.filter((id) => id !== dataSourceId);
    } else {
      farm.availableDataSources.push(dataSourceId);
    }
    setFarms(updatedFarms);
    setSelectedGoals(farm.availableDataSources);
  };

  const handleContinue = () => {
    const errors = {};

    if (!activeFarm.farmName?.trim()) errors.farmName = t('farmDetails.requiredField');
    if (!activeFarm.totalHectares?.trim()) errors.totalHectares = t('farmDetails.requiredField');
    if (!activeFarm.irrigationType?.trim()) errors.irrigationType = t('farmDetails.requiredField');

    setFieldErrors(errors);

    if (Object.keys(errors).length > 0) return; // stop navigation
    navigate('/account-setup/crop-parcels');
  };
  const handleGoBack = () => {
    navigate('/account-setup/location');
  };

  const activeFarm = farms[activeFarmIndex];
  const getIrrigationLabel = (irrigation) => {
  if (i18n.language === 'ar') return irrigation.irrigationNameAr || irrigation.irrigationName;
  if (i18n.language === 'fr') return irrigation.irrigationNameFr || irrigation.irrigationName;
  return irrigation.irrigationName;
};


  return (
    <div className="w-full lg:w-1/2 bg-white rounded-[24px] lg:ml-6 p-3 lg:p-6 flex flex-col">
      <div className="flex-1 overflow-y-auto scrollbar-hide px-4">
        <div className="mb-6">
          <h2 className="text-sm sm:text-md lg:text-xl font-bold text-[#111827] mb-2">
            {t('farmDetails.title')}
          </h2>
          <p className="text-xs sm:text-sm text-[#374151]">{t('farmDetails.descriptionTitle')}</p>
        </div>

        <div className="flex flex-col bg-gray-50 p-3 border border-gray-200 rounded-xl">
          {/* Farm buttons */}
          {/* <div className="flex justify-between items-start">
            <div className="flex flex-wrap gap-2 max-w-[calc(100%-100px)]">
              {farms.map((_, i) => (
                <button
                  key={i}
                  type="button"
                  className={`text-sm px-5 py-2.5 rounded-lg border focus:outline-none ${
                    i === activeFarmIndex
                      ? 'text-green-600 bg-green-100 border-green-600'
                      : 'text-gray-900 bg-white border-gray-200 hover:bg-gray-100'
                  }`}
                  onClick={() => handleFarmChange(i)}
                >
                  {t('farmDetails.farm')} #{i + 1}
                </button>
              ))}
            </div>
            <button
              type="button"
              className="flex gap-2 text-gray-900 bg-white hover:bg-gray-100 border border-gray-200 rounded-lg text-sm px-2.5 py-2 items-center shrink-0"
              onClick={addFarm}
            >
              <Plus className="w-4 h-4" /> {t('farmDetails.addFarm')}
            </button>
          </div> */}

          {/* Farm Name */}
          <div className="mb-4">
            <label className="block text-sm font-medium mb-1 mt-4">
              {t('farmDetails.farmName')} <span className="text-red-600 text-sm">*</span>
            </label>
            <input
              type="text"
              placeholder={t('farmDetails.farmNamePlaceholder')}
              className={`w-full border rounded-lg px-3 py-2  text-sm  
               ${fieldErrors.farmName ? 'border-red-500 focus:ring-red-500' : 'focus:ring-2 focus:ring-green-500 outline-none '}`}
              value={activeFarm?.farmName || ''}
              onChange={(e) => {
                handleInputChange('farmName', e.target.value);
                if (fieldErrors.farmName) setFieldErrors({ ...fieldErrors, farmName: '' });
              }}
            />
            {fieldErrors.farmName && (
              <p className="text-red-500 text-xs mt-2">{t('farmDetails.farmNameRequired')}</p>
            )}
          </div>

          {/* Location & Area */}
          <div className="w-full border border-gray-200 bg-white rounded-lg px-3 py-2 mb-5">
            <div className="flex justify-between items-center p-2">
              <div className="flex gap-3">
                <LandPlot className="w-5 h-5" />
                <p className="text-sm">{t('farmDetails.locationArea')}</p>
              </div>
              {/* <button className="flex gap-2 text-gray-900 bg-white hover:bg-gray-100 border border-gray-200 rounded-lg text-sm px-2.5 py-2 items-center">
                <MapPinned className="w-4 h-4" /> {t('farmDetails.selectOnMap')}
              </button> */}
            </div>
            <div className="my-4">
              <label className="block text-sm font-medium mb-1">
                {t('farmDetails.totalHectares')} <span className="text-red-600 text-sm">*</span>
              </label>
              <input
                type="number"
                min={0}
                placeholder={t('farmDetails.totalHectaresPlaceholder')}
                className={`w-full border rounded-lg px-3 py-2  text-sm  
               ${fieldErrors.farmName ? 'border-red-500 focus:ring-red-500' : 'focus:ring-2 focus:ring-green-500 outline-none '}`}
                value={activeFarm?.totalHectares || ''}
                onChange={(e) => {
                  handleInputChange('totalHectares', e.target.value);
                  if (fieldErrors.totalHectares)
                    setFieldErrors((prev) => ({ ...prev, totalHectares: '' }));
                }}
              />
              {fieldErrors.totalHectares && (
                <p className="text-red-500 text-xs my-2">{t('farmDetails.hectaresRequired')}</p>
              )}
            </div>
            <label className="block text-sm font-medium mb-1">{t('farmDetails.description')}</label>
            <input
              type="text"
              placeholder={t('farmDetails.descriptionPlaceholder')}
              className="w-full border rounded-lg px-3 py-2 mb-4 focus:ring-2 focus:ring-green-500 outline-none text-sm"
              value={activeFarm?.description || ''}
              onChange={(e) => handleInputChange('description', e.target.value)}
            />
          </div>

          {/* Irrigation */}
          <div className="w-full border border-gray-200 bg-white rounded-lg px-3 py-2 mb-5">
            <div className="flex gap-3 mb-4">
              <Droplets className="w-5 h-5" />{' '}
              <p className="text-sm">{t('farmDetails.irrigationSystem')}</p>
            </div>
            <form className="mb-5">
              <label className="block text-sm mb-1.5">
                {t('farmDetails.irrigationType')} <span className="text-red-600 text-sm">*</span>
              </label>
              <select
                className={`bg-gray-50 border text-gray-900 text-sm rounded-lg block w-full p-2.5 focus:ring-2 outline-none ${
                  fieldErrors.irrigationType
                    ? 'border-red-500 focus:ring-red-500'
                    : 'border-gray-300 focus:ring-green-500'
                }`}
                value={activeFarm?.irrigationType || ''}
                onChange={(e) => {
                  handleInputChange('irrigationType', e.target.value);
                  if (fieldErrors.irrigationType)
                    setFieldErrors((prev) => ({ ...prev, irrigationType: '' }));
                }}
              >
                <option value={null}>{t('farmDetails.selectIrrigationType')}</option>
                {irrigationList.map((el) => (
                  <option key={el.irrigationId} value={el.irrigationId}>
                    {getIrrigationLabel(el)}
                  </option>
                ))}
              </select>
              {fieldErrors.irrigationType && (
                <p className="text-red-500 text-xs mt-2">{t('farmDetails.irrigationRequired')}</p>
              )}
            </form>

            <label className="block text-sm font-medium mb-1">
              {t('farmDetails.irrigationDescription')}
            </label>
            <input
              type="text"
              placeholder={t('farmDetails.irrigationDescriptionPlaceholder')}
              className="w-full border rounded-lg px-3 py-2 mb-4 focus:ring-2 focus:ring-green-500 outline-none text-sm"
              value={activeFarm?.irrigationDescription || ''}
              onChange={(e) => handleInputChange('irrigationDescription', e.target.value)}
            />
          </div>

          {/* Data Sources */}
          {/* <div className="w-full border border-gray-200 bg-white rounded-lg px-3 py-2 mb-5">
            <div className="flex gap-3 mb-4">
              <Database className="w-5 h-5" />{' '}
              <p className="text-sm">{t('farmDetails.availableDataSources')}</p>
            </div>
            <div className="grid grid-cols-2 gap-4">
              {[1, 2, 3].map((dataSourceId, i) => (
                <div
                  key={i}
                  className="flex items-center justify-between gap-2 text-gray-900 hover:text-red-600 bg-white hover:bg-gray-100 border border-gray-200 focus:ring-4 focus:outline-none focus:ring-gray-100 font-medium rounded-lg text-sm px-3 py-3.5"
                >
                  <input
                    id={`checkbox-${i}`}
                    type="checkbox"
                    checked={selectedGoals.includes(dataSourceId)}
                    onChange={() => handleCheckboxChange(dataSourceId)}
                    className="h-4 w-4 rounded border-gray-300 text-green-600 focus:ring-green-500"
                  />
                  <label htmlFor={`checkbox-${i}`} className="text-gray-700 text-xs">
                    {t('farmDetails.source')} {dataSourceId}
                  </label>
                </div>
              ))}
            </div>
          </div> */}
        </div>
      </div>

      {/* Sticky Buttons */}
      <div className="flex gap-3 p-4 border-t bg-white sticky bottom-0">
        <button
          onClick={handleGoBack}
          className="w-full flex bg-gray-100 text-sm items-center justify-center gap-5 rounded-lg py-3 hover:bg-gray-200 transition"
        >
          <MoveLeft
            className="w-6 h-6"
            style={{ transform: i18n.language === 'ar' ? 'scaleX(-1)' : 'none' }}
          />{' '}
          {t('farmDetails.goBack')}
        </button>
        <button
          onClick={handleContinue}
          className="w-full flex bg-ossGreen text-sm items-center justify-center gap-5 text-white rounded-lg py-3 hover:bg-green-700 transition"
        >
          {t('farmDetails.continue')}{' '}
          <MoveRight
            className="w-6 h-6"
            style={{ transform: i18n.language === 'ar' ? 'scaleX(-1)' : 'none' }}
          />
        </button>
      </div>
    </div>
  );
};

export default FarmDetails;
