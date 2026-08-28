import axios from 'axios';
import React, { useContext, useEffect, useState } from 'react';
import { useParams } from 'react-router-dom';
import { WheatherContext } from '../sections/FarmSection';
import { useTranslation } from 'react-i18next';
import Confetti from 'react-confetti';

import { useLocation } from 'react-router-dom';

// import PageTitle from "../components/common/PageTitle";

// import LeafletMap from "./map";
// import { Line } from "react-chartjs-2";
import SatteliteMap from './SatteliteMap';
import moment from 'moment';
// import api from "../api/api";
import { FarmContext } from '../index';
import CircularProgress from '@mui/material/CircularProgress';
import { Box } from '@mui/material';

import 'react-calendar/dist/Calendar.css';
import ndvi from '../../../assets/NDVI.png';
import ndwi from '../../../assets/NDWI.png';
import moisture from '../../../assets/MOISTURE-INDEX.png';
import swir from '../../../assets/SWIR.png';
import terrain from '../../../assets/terrain.png';
import Swal from 'sweetalert2';
import { userContext } from '@/Routes';
import api from '@/constants/api';

export default function Prediction() {
  const { t, i18n } = useTranslation(); // translation hook
  const { currentWeatherData } = useContext(WheatherContext);
  const { refreshFarms } = useContext(FarmContext);
  const [selected, setSelected] = useState(null);
  const [iaPrediction, setIaPrediction] = useState('');
  const { farmId } = useParams();
  const [farm, setFarm] = useState(null);
  const [diseaseCrop, setDiseaseCrop] = useState(null);
  const [loading, setLoading] = useState(false);
  const [coords, setCoords] = useState({
    Latitude: '',
    Longitude: '',
    zoom: '',
    center: [],
    fromAction: false,
  });
  const [mapConfig, setMapConfig] = useState({
    zoom: '',
    center: [],
    fromAction: false,
    draw: {
      polygon: false,
      circle: false,
      rectangle: false,
      polyline: false,
      marker: false,
      circlemarker: false,
    },
  });

  const [satellitesImages, setSatellitesImages] = useState([]);

  const [dataDisplayed, setDataDisplayed] = useState([]);
  const [polygonDisplayed, setPolygonDisplayed] = useState([]);
  const [loadingImages, setLoadingImages] = useState(false);
  const { user } = useContext(userContext);

  const [selectedImageUrl, setSelectedImageUrl] = useState(null);
  const [selectedDate, setSelectedDate] = useState(moment().format('D MMM YYYY'));
  const [message, setMessage] = useState('');
  const [currentPrediction, setCurrentPrediction] = useState(null);

  const [selectedImageType, setSelectedImageType] = useState(null);
  const location = useLocation();
  const showConfetti = location.state?.showConfetti || false;
  console.log(refreshFarms, 'refresh from predi');

  useEffect(() => {
    setSelectedImageUrl(null); // Reset selected image URL

    api.get(`/farms/get-one/${farmId}`).then((response) => {
      setFarm(response.data);
      // setSelectedField([{ ...response.data }]);
    });
  }, [farmId, refreshFarms]);
  useEffect(() => {
    if (farm) {
      getSatelliteImages();
    }
  }, [farm]);

  const handleChange = (e) => {
    let { name, value } = e.target;
    if (name === 'irrigation') value = value === 'true';
    setSelected({ ...selected, [name]: value });
  };

  const handleReaction = async (predictionId, reaction) => {
    try {
      await api.patch(`/predictions/${predictionId}/reaction`, { reaction });

      if (reaction === 'LIKE') setMessage(t('prediction.liked'));
      else if (reaction === 'DISLIKE') setMessage(t('prediction.disliked'));
      else setMessage(t('prediction.reactionRemoved'));
    } catch (error) {
      console.error(error);
      setMessage(t('prediction.errorR'));
    }
  };

  const handleSubmit = async (e) => {
    e.preventDefault();

    setCurrentPrediction(null);
    setMessage('');

    const aux = {
      ...selected,
      temperature: +currentWeatherData.temp,
      humidity: +currentWeatherData.humidity,
      parcelId: farm.parcels[0].parcelId,
    };

    try {
      const response = await api.post(`/predictions`, aux);
      const data = response.data;

      if (data) {
        setCurrentPrediction({
          predictionId: data.predictionId, // used for reactions
          diseaseCrop: data.diseaseCrop, // used for display
        });
        setMessage(t('prediction.diseaseFound'));
      } else {
        setCurrentPrediction(null);
        setMessage(t('prediction.noDisease'));
      }
    } catch (error) {
      console.error(error);
      setCurrentPrediction(null);
      setMessage(t('prediction.error'));
    }
  };

  const handleAiPrediction = async () => {
    if (!text) return;
    setLoading(true);
    let system_language = 'english';
    if (i18n.language === 'ar') system_language = 'arabic';
    else if (i18n.language === 'fr') system_language = 'french';
    let auxData = {
      crop_type: farm.parcels[0].cropParcels[0]?.crop.cropName,
      growth_stage: selected.stage,
      air_temperature: currentWeatherData.temp,
      humidity: `${currentWeatherData.humidity}`,
      planting_date: farm?.parcels[0]?.cropParcels[0]?.plantingDate
        ? farm.parcels[0].cropParcels[0]?.plantingDate.slice(0, 10)
        : null,
      harvesting_date: farm?.parcels[0]?.cropParcels[0]?.harvestingDate
        ? farm.parcels[0].cropParcels[0]?.harvestingDate.slice(0, 10)
        : null,
      area_hectares: farm.farmArea,
      system_language,
      irrigation_type: farm?.irrigation?.irrigationName || 'N/A',
    };
    try {
      const response = await api.post(`/predictions/ai`, auxData);
      setIaPrediction(response.data.explanation);
    } catch (error) {
      console.error(error);
    } finally {
      setLoading(false); // stop loading
    }
  };

  function tryExtractMessage(errorString) {
    try {
      if (!errorString) return 'Unknown error.';

      const clean = errorString.replace('Sentinel API error: ', '');

      // Try JSON parsing first
      const jsonMatch = clean.match(/\{.*\}/s);
      if (jsonMatch) {
        const parsed = JSON.parse(jsonMatch[0]);
        return parsed.error?.message || parsed.message || 'An unknown error occurred.';
      }

      // Check for common raw HTML/server message
      if (clean.includes('HTTP ERROR 500')) {
        return 'The Sentinel service encountered an internal error while processing the image. Try again later or adjust the parameters.';
      }

      // Default cleanup
      const lines = clean
        .split('\n')
        .map((l) => l.trim())
        .filter(
          (l) => l && !l.startsWith('URI:') && !l.startsWith('STATUS:') && !l.startsWith('SERVLET:')
        );

      return lines.join(' ');
    } catch (err) {
      return 'An unknown error occurred.';
    }
  }

  const getSatelliteImages = async () => {
    const token = localStorage.getItem('token');

    const selected = new Date(selectedDate);
    const now = new Date();
    console.log(selected, 'selected5');

    if (selected > now) {
      Swal.fire({
        icon: 'warning',
        title: 'Invalid Date',
        text: 'You cannot select a future date for satellite imagery.',
      });
      return;
    }

    try {
      setLoadingImages(true);

      let userId = user?.userId;

      // Safe parsing of coordinates
      let coordinates = [];
      try {
        if (farm.coordinates) {
          coordinates = JSON.parse(farm.coordinates);
        } else {
          Swal.fire({
            icon: 'warning',
            title: 'No Coordinates',
            text: 'This field has no coordinates data.',
          });
          setLoadingImages(false);
          return;
        }
      } catch (err) {
        console.error('Invalid coordinates JSON', err);
        Swal.fire({
          icon: 'error',
          title: 'Invalid Coordinates',
          text: 'Cannot parse the coordinates for this field.',
        });
        setLoadingImages(false);
        return;
      }

      const apiUrl = `/satellite-images/${userId}/${farmId}`;
      const response = await api.post(
        apiUrl,
        {
          date: formatDate(selectedDate),
          coordinates,
        },
        {
          headers: {
            Authorization: `Bearer ${token}`,
          },
        }
      );
      console.log(response.data, 'response.data');

      setSatellitesImages(response.data.images);

      const { images, type, message } = response.data;

      const failed = images.filter((img) => img.error);
      const blanks = images.filter((img) => img.isBlank);
      const lowQuality = images.filter((img) => img.qualityFlag === 'low');

      if (
        (failed.length || blanks.length || lowQuality.length) &&
        images.filter((img) => img.id).length === 0
      ) {
        let html = '';

        if (failed.length) {
          html += `<b>❌ Failed Images:</b><ul>${failed
            .map((f) => `<li>${f.type.toUpperCase()}: ${f.error}</li>`)
            .join('')}</ul>`;
        }

        if (blanks.length) {
          html += `<b>⚠️ Blank Images:</b><ul>${blanks
            .map((f) => `<li>${f.type.toUpperCase()}: No visual data (e.g., full cloud cover)</li>`)
            .join('')}</ul>`;
        }

        if (lowQuality.length) {
          html += `<b>⚠️ Low-Quality Images:</b><ul>${lowQuality
            .map(
              (f) => `<li>${f.type.toUpperCase()}: May be unclear due to clouds or weak signal</li>`
            )
            .join('')}</ul>`;
        }

        Swal.fire({
          icon: 'warning',
          title: 'Some Satellite Images Are Not Ideal',
          html: html,
          confirmButtonText: 'Understood',
        });
      }

      if (response.data.type !== 'success') {
        console.warn('Image fetching not fully successful:', response.data.message);
      }

      setLoadingImages(false);
    } catch (error) {
      console.error('API error:', error);

      if (error.response?.data?.images?.length) {
        const failed = error.response.data.images;

        const html = failed
          .map((f) => {
            const msg = tryExtractMessage(f.error);
            return `<div><b>${f.type.toUpperCase()}</b>: ${msg}</div>`;
          })
          .join('<hr>');

        Swal.fire({
          icon: 'error',
          title: 'Failed to Fetch Satellite Images',
          html: html,
          confirmButtonText: 'OK',
        });
      } else {
        Swal.fire({
          icon: 'error',
          title: 'Unexpected Error',
          text: 'Something went wrong while fetching satellite images.',
          confirmButtonText: 'OK',
        });
      }

      setLoadingImages(false);
    }
  };

  const formatDate = (dateString) => {
    // Parse the input date string using Moment.js
    const parsedDate = moment(dateString, 'D MMM YYYY');

    // Format the date in the desired format (YYYY-MM-DD)
    const formattedDate = parsedDate.format('YYYY-MM-DD');

    return formattedDate;
  };
  const getIrrigationLabel = (irrigation) => {
    if (!irrigation) return '-';
    if (i18n.language === 'ar') return irrigation.irrigationNameAr || irrigation.irrigationName;
    if (i18n.language === 'fr') return irrigation.irrigationNameFr || irrigation.irrigationName;
    return irrigation.irrigationName;
  };

  const handleClick = (image) => {
    if (image) {
      const imageUrl = `${import.meta.env.VITE_BASE_URL}${image.imageUrl}`; // Use import.meta.env instead of process.env
      setSelectedImageUrl(imageUrl); // Save the full image URL
      setDataDisplayed(image.data || []); // Save data for the selected image (e.g., coordinates or metadata)
      setPolygonDisplayed(image.polygon || []); // Save polygon data if applicable
      setSelectedImageType(image.type);
    }
  };
  const getCropLabel = (crop) => {
    if (!crop) return t('farm.noParcels');
    if (i18n.language === 'ar') return crop.cropNameAr || crop.cropName;
    if (i18n.language === 'fr') return crop.cropNameFr || crop.cropName;
    return crop.cropName;
  };

  const designationImageMap = {
    ndvi: 'Santé de végétation',
    ndwi: 'Irrigation index',
    moisture: 'humidité a la végétation',
    swir: 'stress hydrique',
  };
  const typeIcons = {
    ndvi,
    ndwi,
    moisture,
    swir,
  };

  const renderImageGallery = () => {
    if (loadingImages) {
      return (
        <Box display="flex" justifyContent="center" my={2}>
          <CircularProgress />
        </Box>
      );
    }

    // Remove duplicates by 'type'
    const uniqueImages = Array.from(
      new Map(satellitesImages.filter((img) => img.id).map((img) => [img.type, img])).values()
    );

    return (
      <div className="flex gap-4 justify-center flex-wrap overflow-y-auto max-h-[400px] p-2">
        {uniqueImages.map((image, index) => (
          <div
            key={index}
            onClick={() => handleClick(image)}
            className={`relative w-70 p-2 rounded-lg transition-all duration-300 ease-in-out transform hover:scale-105 cursor-pointer ${
              selectedImageUrl !== image.imageUrl
                ? 'bg-white border border-gray-300'
                : 'bg-green-500 text-white'
            } shadow-md hover:shadow-xl`}
          >
            {/* Image Icon */}
            <div className="flex justify-center mb-2">
              <img
                src={typeIcons[image.type]}
                alt={image.type}
                className="h-6 w-6 rounded-full object-cover"
              />
            </div>

            {/* Badges */}
            {image.isBlank && (
              <span className="absolute top-1 right-1 px-1 py-1 text-xs bg-red-500 text-white rounded-full">
                Blank
              </span>
            )}
            {image.qualityFlag === 'low' && !image.isBlank && (
              <span className="absolute top-1 right-1 px-1 py-1 text-xs bg-yellow-500 text-black rounded-full">
                Low
              </span>
            )}

            {/* Description */}
            <p className="mt-1 text-center text-xs font-light tracking-wide text-gray-700">
              {designationImageMap[image.type]}
            </p>
          </div>
        ))}

        {/* Terrain Button */}
        <div
          className={`relative w-20 p-2 rounded-lg transition-all duration-300 ease-in-out transform hover:scale-105 cursor-pointer ${
            selectedImageUrl === 'terrain'
              ? 'bg-green-500 text-white'
              : 'bg-white border border-gray-300'
          } shadow-md hover:shadow-xl`}
          onClick={() => {
            setSelectedImageUrl('');
            setDataDisplayed([]);
            setSelectedImageType(null);
            setPolygonDisplayed([]);
          }}
        >
          <div className="flex justify-center mb-2">
            <img src={terrain} alt="Terrain" className="h-6 w-6 rounded-full object-cover" />
          </div>
          <p className="mt-1 text-center text-xs font-light tracking-wide text-gray-700">Terrain</p>
        </div>
      </div>
    );
  };

  let lg = '';
  console.log(i18n.language, 'langue prédiction');

  if (i18n.language === 'ar') lg = 'arabe';
  else if (i18n.language === 'en') lg = 'anglais';
  if (i18n.language === 'fr') lg = 'français';
  const text = `Ma culture est au stade du ${selected?.stage}. 
  Elle est irriguée par ${farm?.irrigation?.irrigationName} 
  Je prévois une augmentation de la température, jusqu’à 
  ${currentWeatherData?.temp}°C, et de l'humidité de l'air, 
  jusqu'à ${currentWeatherData?.humidity}%. Quelles sont les trois maladies
   les plus dangereuses qui peuvent apparaître. Donner uniquement les noms 
   des maladies . 
   merci de me répondre en ${lg}.`;

  return (
    <div className="h-screen flex flex-col overflow-hidden">
      <div className="flex-1 overflow-y-auto pb-48">
        {/* Prediction Form */}
        {showConfetti && <Confetti recycle={false} numberOfPieces={400} />}

        <form
          className="flex flex-wrap gap-5 justify-center items-end mb-6"
          onSubmit={handleSubmit}
        >
          <div className="w-64">
            <label htmlFor="options" className="block text-sm font-medium text-gray-700 mb-2">
              {t('prediction.stage')}
            </label>
            <select
              name="stage"
              required
              value={selected?.stage}
              onChange={handleChange}
              className="block w-full rounded-lg border border-gray-300 bg-white px-3 py-2 text-sm shadow-sm focus:border-blue-500 focus:ring focus:ring-blue-200 focus:ring-opacity-50"
            >
              <option value={null}>{t('prediction.select')}</option>
              {['init', 'grow', 'harvest', 'late'].map((elem, i) => (
                <option value={elem} key={i}>
                  {elem}
                </option>
              ))}
            </select>
          </div>

          <div className="w-64">
            <label className="block text-sm font-medium text-gray-700 mb-2">
              {t('prediction.irrigation')}
            </label>
            <select
              name="irrigation"
              required
              value={selected?.irrigation}
              onChange={handleChange}
              className="block w-full rounded-lg border border-gray-300 bg-white px-3 py-2 text-sm shadow-sm focus:border-blue-500 focus:ring focus:ring-blue-200 focus:ring-opacity-50"
            >
              <option value={null}>{t('prediction.select')}</option>
              {[true, false].map((elem, i) => (
                <option value={elem} key={i}>
                  {JSON.stringify(elem)}
                </option>
              ))}
            </select>
          </div>

          <button
            className="bg-green-500 hover:bg-green-600 text-white font-medium px-4 rounded-lg shadow-md transition h-10"
            type="submit"
          >
            {t('prediction.predict')}
          </button>
        </form>

        {/* Prediction Result */}
        <div className="my-6 flex flex-col items-center text-center space-y-3">
          {/* ✅ Message box */}
          {message && (
            <div
              className={`px-4 py-2 rounded-lg text-sm md:text-base font-medium shadow-md transition-all duration-300 ${
                message.includes('✅')
                  ? 'bg-green-100 text-green-700 border border-green-300'
                  : message.includes('⚠️')
                    ? 'bg-red-100 text-red-700 border border-red-300'
                    : 'bg-yellow-100 text-yellow-700 border border-yellow-300'
              }`}
              dir={i18n.language === 'ar' ? 'rtl' : 'ltr'}
            >
              {message}
            </div>
          )}

          {/* 🦠 Disease result (only if found) */}
          {currentPrediction && (
            <div className="flex flex-col md:flex-row justify-center items-center gap-3 p-5 bg-white rounded-xl shadow-md border border-gray-200">
              <h5 className="font-semibold text-lg md:text-xl text-gray-800">
                {t('prediction.result')}:
              </h5>
              <p className="text-base md:text-lg font-medium text-green-700">
                {currentPrediction.diseaseCrop.Disease.diseaseName}
              </p>

              <div className="flex gap-3 mt-3">
                <button
                  onClick={() => handleReaction(currentPrediction.predictionId, 'LIKE')}
                  className="px-3 py-1 bg-green-100 hover:bg-green-200 text-green-700 rounded-full border border-green-300"
                >
                  👍 {t('prediction.like')}
                </button>
                <button
                  onClick={() => handleReaction(currentPrediction.predictionId, 'DISLIKE')}
                  className="px-3 py-1 bg-red-100 hover:bg-red-200 text-red-700 rounded-full border border-red-300"
                >
                  👎 {t('prediction.dislike')}
                </button>
              </div>
            </div>
          )}
        </div>

        <div className="p-4 bg-white shadow-lg rounded-md mb-4 w-full">
          {/* Field Info */}
          {farm ? (
            <>
              {/* Farm Info */}

              <div className="flex flex-wrap gap-4 justify-start">
                {/* Field Name */}
                <div className="flex items-center gap-2 p-3 bg-green-50 rounded-lg shadow-sm transform hover:scale-105 transition-all ease-in-out w-full sm:w-auto">
                  <i className="fas fa-map-marker-alt text-green-500 text-sm"></i>
                  <div className="text-xs text-gray-700">
                    <span className="font-medium">{t('farmInfo.field')}: </span>
                    <span>{farm?.farmName}</span>
                  </div>
                </div>

                {/* Description */}
                <div className="flex items-center gap-2 p-3 bg-green-50 rounded-lg shadow-sm transform hover:scale-105 transition-all ease-in-out w-full sm:w-auto">
                  <i className="fas fa-map-marker-alt text-green-500 text-sm"></i>
                  <div className="text-xs text-gray-700">
                    <span className="font-medium">{t('farmInfo.description')}: </span>
                    <span>{farm?.farmDescription}</span>
                  </div>
                </div>

                {/* Area */}
                <div className="flex items-center gap-2 p-3 bg-green-50 rounded-lg shadow-sm transform hover:scale-105 transition-all ease-in-out w-full sm:w-auto">
                  <i className="fas fa-arrows-alt text-green-500 text-sm"></i>
                  <div className="text-xs text-gray-700">
                    <span className="font-medium">{t('farmInfo.area')}: </span>
                    <span>
                      {farm?.farmArea} {t('farmInfo.hectares')}
                    </span>
                  </div>
                </div>

                {/* Smart Irrigation */}
                <div className="flex items-center gap-2 p-3 bg-yellow-50 rounded-lg shadow-sm transform hover:scale-105 transition-all ease-in-out w-full sm:w-auto">
                  <i className="fas fa-tint text-yellow-500 text-sm"></i>
                  <div className="text-xs text-gray-700">
                    <span className="font-medium">{t('farmInfo.smartIrrigation')}: </span>
                    <span>
                      {farm?.smartIrregation ? t('farmInfo.enabled') : t('farmInfo.disabled')}
                    </span>
                  </div>
                </div>
                {/* Irrigation Type */}
                <div className="flex items-center gap-2 p-3 bg-blue-50 rounded-lg shadow-sm transform hover:scale-105 transition-all ease-in-out w-full sm:w-auto">
                  <i className="fas fa-tint text-blue-500 text-sm"></i>
                  <div className="text-xs text-gray-700">
                    <span className="font-medium">{t('farmInfo.irrigationType')}: </span>
                    <span>{getIrrigationLabel(farm?.irrigation)}</span>
                  </div>
                </div>

                {/* Parcels */}
                {farm?.parcels && farm.parcels.length > 0 ? (
                  <div className="flex flex-wrap gap-4 justify-start">
                    {farm.parcels.map((parcel, index) => (
                      <div
                        key={index}
                        className="flex gap-4 items-center bg-gray-50 p-3 rounded-lg shadow-sm transform hover:scale-105 transition-all ease-in-out w-full sm:w-auto"
                      >
                        {/* Crop */}
                        <div className="flex items-center gap-2">
                          <i className="fas fa-leaf text-green-500 text-sm"></i>
                          <div className="text-xs text-gray-700">
                            <span className="font-medium">{t('farmInfo.crop')}: </span>
                            <span>{getCropLabel(parcel.cropParcels[0]?.crop)}</span>
                          </div>
                        </div>

                        {/* Planting */}
                        <div className="flex items-center gap-2">
                          <i className="fas fa-calendar-alt text-blue-500 text-sm"></i>
                          <div className="text-xs text-gray-700">
                            <span className="font-medium">{t('farmInfo.planting')}: </span>
                            <span>{parcel.cropParcels[0]?.plantingDate?.slice(0, 10) || '-'}</span>
                          </div>
                        </div>

                        {/* Harvesting */}
                        <div className="flex items-center gap-2">
                          <i className="fas fa-calendar-check text-purple-500 text-sm"></i>
                          <div className="text-xs text-gray-700">
                            <span className="font-medium">{t('farmInfo.harvesting')}: </span>
                            <span>
                              {parcel.cropParcels[0]?.harvestingDate?.slice(0, 10) ||
                                t('farmInfo.noHarvestingDate')}
                            </span>
                          </div>
                        </div>
                      </div>
                    ))}
                  </div>
                ) : (
                  <p className="text-xs text-gray-600">{t('farm.noParcels')}</p>
                )}
              </div>
            </>
          ) : (
            <p className="text-xs text-gray-600">No field selected</p>
          )}
        </div>
        {/* Satellite Map & Info */}
        {farm?.coordinates ? (
          <div className="w-full p-3 border bg-gray-100 rounded overflow-y-auto">
            <SatteliteMap
              data={[farm]}
              satellitesImages={satellitesImages}
              selectedData={dataDisplayed}
              drawn={polygonDisplayed}
              draw={mapConfig.draw}
              edit={mapConfig.edit}
              zoom={coords.zoom}
              center={coords.center}
              fromAction={coords.fromAction}
              selectedImageUrl={selectedImageUrl}
              renderImageGallery={renderImageGallery}
              selectedImageType={selectedImageType}
            />
          </div>
        ) : (
          <div className="w-full p-3 bg-gray-100 rounded text-center text-gray-600">
            <p>Coordonnées non disponibles pour ce champ.</p>
          </div>
        )}

        <div className="max-w-3xl mx-auto mt-6 mb-6 p-5 bg-white dark:bg-gray-800 rounded-xl shadow-lg flex flex-col gap-4">
          {/* AI Prediction Button */}
          {!iaPrediction && (
            <button
              disabled={!(selected?.irrigation !== undefined && selected?.stage) || loading}
              onClick={handleAiPrediction}
              className="bg-[#fbbf24] hover:bg-green-600 text-white font-medium px-4 py-2 rounded-lg shadow-md transition mx-24"
              type="button"
            >
              {loading ? t('aiPrediction.loading') : t('aiPrediction.button')}
            </button>
          )}

          {/* Prediction Result */}
          {iaPrediction && (
            <div className="bg-gray-50 dark:bg-gray-700 p-4 rounded-lg shadow-inner flex flex-col items-center">
              <h5 className="text-center font-bold text-lg mb-2">{t('prediction.result')}:</h5>
              <p className="text-center text-gray-800 dark:text-gray-200 break-words">
                {iaPrediction}
              </p>
            </div>
          )}
        </div>
      </div>
    </div>
  );
}
