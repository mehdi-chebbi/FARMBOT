import React, { useState, useEffect } from 'react';
import { Crop, Trash, Plus, MoveLeft, MoveRight } from 'lucide-react';
import { useNavigate } from 'react-router-dom';
import axios from 'axios';
import { useTranslation } from 'react-i18next';
import api from '@/constants/api';

const CropParcel = () => {
  const { t, i18n } = useTranslation();
  const navigate = useNavigate();
  

  const [cropList, setCropList] = useState([]);
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState(false);
  const [parcelErrors, setParcelErrors] = useState({});

  const [farms, setFarms] = useState(() => {
    const saved = localStorage.getItem('farms');
    if (saved) {
      const parsed = JSON.parse(saved);
      return parsed.map((farm) => ({
        ...farm,
        parcels: farm.parcels?.length
          ? farm.parcels
          : [{ cropId: 0, plantingDate: '', harvestingDate: '' }],
      }));
    }
    return [
      {
        id: 1,
        farmName: 'Farm #1',
        parcels: [{ cropId: 0, plantingDate: '', harvestingDate: '' }],
      },
    ];
  });

  const [activeFarmIndex, setActiveFarmIndex] = useState(0);

  useEffect(() => {
    localStorage.setItem('farms', JSON.stringify(farms));
  }, [farms]);

  useEffect(() => {
    const fetchCropList = async () => {
      try {
        setLoading(true);
        const res = await api.get(`/crops/get-all`);
        setCropList(res.data);
      } catch {
        setError(true);
      } finally {
        setLoading(false);
      }
    };
    fetchCropList();
  }, []);

  const handleContinue = () => {
    let errors = {};
    activeFarm.parcels.forEach((p, i) => {
      if (!p.cropId) errors[`cropId_${i}`] = t('cropParcel.cropRequired');
      if (!p.plantingDate) errors[`plantingDate_${i}`] = t('cropParcel.plantingDateRequired');
    });

    if (Object.keys(errors).length > 0) {
      setParcelErrors(errors);
      return; // stop
    }

    navigate('/account-setup/configuration');
  };
  const handleGoBack = () => navigate('/account-setup/farm-details');
  const getCropLabel = (crop) => {
    if (i18n.language === 'ar') return crop.cropNameAr || crop.cropName;
    if (i18n.language === 'fr') return crop.cropNameFr || crop.cropName;
    return crop.cropName;
  };

  const addParcel = () => {
    setFarms((prev) => {
      const updated = [...prev];
      updated[activeFarmIndex] = {
        ...updated[activeFarmIndex],
        parcels: [
          ...(updated[activeFarmIndex].parcels || []),
          { cropId: 0, plantingDate: '', harvestingDate: '' },
        ],
      };
      return updated;
    });
  };

  const deleteParcel = (index) => {
    setFarms((prev) => {
      const updated = [...prev];
      const parcels = [...(updated[activeFarmIndex].parcels || [])];
      if (parcels.length > 1) parcels.splice(index, 1);
      updated[activeFarmIndex] = { ...updated[activeFarmIndex], parcels };
      return updated;
    });
  };

  const updateParcel = (index, field, value) => {
    setFarms((prev) => {
      const updated = [...prev];
      const parcels = [...(updated[activeFarmIndex].parcels || [])];
      parcels[index] = { ...parcels[index], [field]: value };
      updated[activeFarmIndex] = { ...updated[activeFarmIndex], parcels };
      return updated;
    });
  };

  const activeFarm = farms[activeFarmIndex];

  return (
    <div className="w-full lg:w-1/2 bg-white rounded-[24px] lg:ml-6 p-3 lg:p-6 flex flex-col">
      <div className="flex-1 overflow-y-auto px-4">
        <div className="mb-6">
          <h2 className="text-lg lg:text-xl font-bold text-[#111827] mb-2">
            {t('cropParcel.title')}
          </h2>
          <p className="text-sm text-[#374151]">{t('cropParcel.description')}</p>
        </div>

        <div className="flex mb-4 flex-wrap gap-2">
          {farms.map((farm, i) => (
            <button
              key={i}
              className={`text-sm px-3 py-2 rounded-lg border focus:outline-none ${
                i === activeFarmIndex
                  ? 'text-green-600 bg-green-100 border-green-600'
                  : 'text-gray-900 bg-white border-gray-200 hover:bg-gray-100'
              }`}
              onClick={() => setActiveFarmIndex(i)}
            >
              {t('cropParcel.farm')} #{i + 1}
            </button>
          ))}
        </div>

        <div className="flex flex-col bg-gray-50 p-3 border border-gray-200 rounded-xl">
          <div className="flex justify-between items-center p-2 mb-4">
            <div className="flex gap-3 items-center">
              <Crop className="w-5 h-5" />
              <div>
                <p className="text-sm">{t('cropParcel.parcel')}</p>
                <p className="text-xs text-gray-600">{t('cropParcel.addParcel')}</p>
              </div>
            </div>
            {/* <button
              type="button"
              className="flex gap-2 text-gray-900 bg-white hover:bg-gray-100 border border-gray-200 font-medium rounded-lg text-sm px-2.5 py-2 items-center"
              onClick={addParcel}
            >
              <Plus className="w-4 h-4" /> {t('cropParcel.addParcel')}
            </button> */}
          </div>

          {activeFarm?.parcels?.map((parcel, idx) => (
            <div
              key={idx}
              className="w-full border border-gray-200 bg-white rounded-lg px-3 py-2 mb-5"
            >
              <div className="flex justify-between items-center p-2">
                <p className="text-sm">
                  {t('cropParcel.parcel')} 
                  {/* #{idx + 1} */}
                </p>
                {/* <button
                  type="button"
                  disabled={activeFarm.parcels.length === 1}
                  className="flex gap-2 text-gray-900 hover:text-red-600 bg-white hover:bg-gray-100 border border-gray-200 font-medium rounded-lg text-sm px-2.5 py-2 items-center disabled:opacity-50 disabled:cursor-not-allowed"
                  onClick={() => deleteParcel(idx)}
                >
                  <Trash className="w-4 h-4" /> {t('cropParcel.parcel')}
                </button> */}
              </div>
              <form className="mb-5">
                <label className="block text-sm mb-1.5">
                  {t('cropParcel.crop')} <span className="text-red-600">*</span>
                </label>
                <select
                  value={parcel.cropId}
                  onChange={(e) => {
                    updateParcel(idx, 'cropId', e.target.value);
                    if (parcelErrors[`cropId_${idx}`])
                      setParcelErrors({ ...parcelErrors, [`cropId_${idx}`]: '' });
                  }}
                  className={`bg-gray-50 border text-gray-900 text-sm rounded-lg block w-full p-2.5 focus:ring-2 outline-none ${
                    parcelErrors[`cropId_${idx}`]
                      ? 'border-red-500 focus:ring-red-500'
                      : 'border-gray-300 focus:ring-green-500'
                  }`}
                >
                  <option value="">{t('cropParcel.selectCrop')}</option>

                  {cropList?.map((crop) => (
                    <option key={crop.cropId} value={crop.cropId}>
                      {getCropLabel(crop)}
                    </option>
                  ))}
                </select>
                {parcelErrors[`cropId_${idx}`] && (
                  <p className="text-red-500 text-xs mt-1">{parcelErrors[`cropId_${idx}`]}</p>
                )}
              </form>
              <div className="flex gap-5 w-full">
                <div className="w-1/2">
                  <label className="block text-sm mb-1.5">
                    {t('cropParcel.plantingDate')} <span className="text-red-600">*</span>
                  </label>
                  <input
                    type="date"
                    value={parcel.plantingDate}
                    onChange={(e) => {
                      updateParcel(idx, 'plantingDate', e.target.value);
                      if (parcelErrors[`plantingDate_${idx}`])
                        setParcelErrors({ ...parcelErrors, [`plantingDate_${idx}`]: '' });
                    }}
                    className={`w-full border rounded-lg px-3 py-2 mb-1 focus:ring-2 outline-none text-sm ${
                      parcelErrors[`plantingDate_${idx}`]
                        ? 'border-red-500 focus:ring-red-500'
                        : 'border-gray-300 focus:ring-green-500'
                    }`}
                  />
                  {parcelErrors[`plantingDate_${idx}`] && (
                    <p className="text-red-500 text-xs mb-2">
                      {parcelErrors[`plantingDate_${idx}`]}
                    </p>
                  )}
                </div>
                <div className="w-1/2">
                  <label className="block text-sm mb-1.5">{t('cropParcel.harvestingDate')} </label>
                  <input
                    type="date"
                    value={parcel.harvestingDate}
                    onChange={(e) => updateParcel(idx, 'harvestingDate', e.target.value)}
                    className="w-full border rounded-lg px-3 py-2 mb-4 focus:ring-2 focus:ring-green-500 outline-none text-sm"
                  />
                </div>
              </div>
            </div>
          ))}
        </div>
      </div>

      <div className="flex gap-3 p-4 border-t bg-white sticky bottom-0">
        <button
          onClick={handleGoBack}
          className="w-full flex bg-gray-100 text-sm items-center justify-center gap-5 rounded-lg py-3 hover:bg-gray-200 transition"
        >
          <MoveLeft
            className="w-6 h-6"
            style={{ transform: i18n.language === 'ar' ? 'scaleX(-1)' : 'none' }}
          />{' '}
          {t('cropParcel.goBack')}
        </button>
        <button
          onClick={handleContinue}
          className="w-full flex bg-ossGreen text-sm items-center justify-center gap-5 text-white rounded-lg py-3 hover:bg-green-700 transition"
        >
          {t('cropParcel.continue')}{' '}
          <MoveRight
            className="w-6 h-6"
            style={{ transform: i18n.language === 'ar' ? 'scaleX(-1)' : 'none' }}
          />
        </button>
      </div>
    </div>
  );
};

export default CropParcel;
