import React, { useContext, useState } from 'react';
import { MapPin, MoveLeft, MoveRight } from 'lucide-react';
import { useNavigate } from 'react-router-dom';
import MapComponent from '@/components/ui/Map';
import { userContext } from '@/Routes';
import { useTranslation } from 'react-i18next';

const FarmLocationSetup = () => {
  const { t, i18n } = useTranslation();
  const [useCurrentLocation, setUseCurrentLocation] = useState(true);
  const [address, setAddress] = useState('');
  const [coordinates, setCoordinates] = useState(null);
  const navigate = useNavigate();
  const { user } = useContext(userContext);
  const [error, setError] = useState('');

  const handleContinue = async () => {
    if (!coordinates || coordinates.length === 0) {
      setError(t('farmLocation.errorMessage')); 
      return;
    }
    localStorage.setItem('coordinates', JSON.stringify(coordinates));

    navigate('/account-setup/farm-details');
  };

  const handleGoBack = () => {
    navigate('/account-setup');
  };

  const handleLocationToggle = (checked) => {
    setUseCurrentLocation(checked);
  };

  const handleAddressChange = (e) => {
    setAddress(e?.target?.value);
  };

  const handleCoordinatesChange = (coords) => {
  setCoordinates(coords);
  if (coords && coords.length > 0) setError(''); // Clear error
};


  return (
    <div className="w-full lg:w-1/2 bg-white rounded-[24px] lg:ml-6 p-3 lg:p-6 flex flex-col">
      {/* Scrollable content */}
      <div className="flex-1 overflow-y-auto scrollbar-hide px-4">
        <div className="mb-6">
          <h2 className="text-sm sm:text-md lg:text-xl font-bold text-[#111827] mb-2">
            {t('farmLocation.title')}
          </h2>
          <p className="text-xs sm:text-sm text-[#374151]">{t('farmLocation.description')}</p>
        </div>

        <div className="flex flex-col">
          <div className="bg-green-100 border border-solid border-ossGreen rounded-[12px] p-3 w-full">
            <div className="flex flex-row gap-[12px] sm:gap-[14px] lg:gap-[16px] items-center w-full">
              <div className="flex justify-center items-center w-10 h-10 bg-ossGreen rounded-[8px] text-white">
                <MapPin className="w-2/3" />
              </div>
              <div className="flex flex-col gap-[6px] sm:gap-[7px] lg:gap-[8px] flex-1">
                <h3 className="text-[12px] sm:text-[13px] lg:text-[14px] font-inter font-semibold leading-[15px] sm:leading-[16px] lg:leading-[17px] text-global-3">
                  {t('farmLocation.useCurrentLocation')}
                </h3>
                <p className="text-[10px] sm:text-[11px] lg:text-[12px] font-inter font-normal leading-[13px] sm:leading-[14px] lg:leading-[15px] text-global-5">
                  {t('farmLocation.allowAccess')}
                </p>
              </div>
              <div className="flex items-center">
                <label className="inline-flex justify-center items-center cursor-pointer">
                  <input type="checkbox" value="" className="sr-only peer" />
                  <div className="relative w-9 h-5 bg-gray-200 peer-focus:outline-none peer-focus:ring-4 peer-focus:ring-blue-300 dark:peer-focus:ring-blue-800 rounded-full peer dark:bg-gray-700 peer-checked:after:translate-x-full rtl:peer-checked:after:-translate-x-full peer-checked:after:border-white after:content-[''] after:absolute after:top-[2px] after:start-[2px] after:bg-white after:border-gray-300 after:border after:rounded-full after:h-4 after:w-4 after:transition-all dark:border-gray-600 peer-checked:bg-ossGreen dark:peer-checked:bg-ossGreen"></div>
                </label>
              </div>
            </div>
          </div>

          <div className="flex flex-col gap-[14px] w-full mt-10">
            <div className="flex flex-row justify-center items-center w-full px-[28px] sm:px-[42px] lg:px-[56px]">
              <p className="text-md sm:text-base lg:text-base font-inter font-normal leading-[18px] sm:leading-[19px] lg:leading-[20px] text-global-2 text-center">
                {t('farmLocation.orSetManually')}
              </p>
            </div>

            <div className="w-full h-[300px] sm:h-[360px] lg:h-[432px] rounded-[8px] overflow-hidden">
              <MapComponent setCoordinates={handleCoordinatesChange} />
       
            </div>
          </div>
        </div>
      </div>
           {error && (
  <p className="text-red-500 text-sm mt-2 text-center">{error}</p>
)}
      {/* Sticky Button */}
      <div className="flex gap-3 p-4 border-t bg-white sticky bottom-0">
        {!user?.farms[0] && (
          <button
            onClick={handleGoBack}
            className="w-full flex bg-gray-100 text-sm items-center justify-center gap-5 rounded-lg py-3 hover:bg-gray-200 transition"
          >
            <MoveLeft
              className="w-6 h-6"
              style={{ transform: i18n.language === 'ar' ? 'scaleX(-1)' : 'none' }}
            />{' '}
            {t('farmLocation.goBack')}
          </button>
        )}
        <button
          onClick={handleContinue}
          className="w-full flex bg-ossGreen text-sm items-center justify-center gap-5 text-white rounded-lg py-3 hover:bg-green-700 transition"
        >
          {t('farmLocation.continue')}{' '}
          <MoveRight
            className="w-6 h-6"
            style={{ transform: i18n.language === 'ar' ? 'scaleX(-1)' : 'none' }}
          />
        </button>
    

      </div>
    </div>
  );
};

export default FarmLocationSetup;
