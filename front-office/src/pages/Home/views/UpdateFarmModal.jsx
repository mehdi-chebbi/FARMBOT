import { useEffect, useState, useMemo } from 'react';
import axios from 'axios';
import { useTranslation } from 'react-i18next';
import Swal from 'sweetalert2';
import EditFarmMap from '@/components/ui/EditFarmMap';
import api from '@/constants/api';

export default function UpdateFarmModal({ farm, open, onClose, onUpdated }) {
  const { t, i18n } = useTranslation();


  const [cropList, setCropList] = useState([]);
  const [irrigations, setIrrigations] = useState([]);
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState(false);
  const [editMode, setEditMode] = useState(false);
  
  const [form, setForm] = useState({
    farmName: '',
    farmDescription: '',
    farmArea: '',
    irrigationId: '',
    latitude: '',
    longitude: '',
    cropId: '',
    plantingDate: '',
    harvestingDate: '',
    coordinates: null,
  });

  const [errors, setErrors] = useState({});

  const formatDate = (dateString) => (dateString ? dateString.split('T')[0] : '');

  // Populate form when farm changes
  useEffect(() => {
    if (open && farm) {
      setForm({
        farmName: farm.farmName || '',
        farmDescription: farm.farmDescription || '',
        farmArea: farm.farmArea || '',
        irrigationId: farm.irrigationId || '',
        latitude: farm.latitude || '',
        longitude: farm.longitude || '',
        cropId: farm.parcels?.[0]?.cropParcels?.[0]?.cropId || '',
        plantingDate: formatDate(farm.parcels?.[0]?.cropParcels?.[0]?.plantingDate),
        harvestingDate: formatDate(farm.parcels?.[0]?.cropParcels?.[0]?.harvestingDate),
        coordinates: farm.coordinates ? JSON.parse(farm.coordinates) : null,
      });
    }
  }, [open, farm]);

  // Fetch crops and irrigations
  useEffect(() => {
    const fetchData = async () => {
      try {
        setLoading(true);
        const [cropRes, irrigRes] = await Promise.all([
          api.get(`/crops/get-all`),
          api.get(`/irrigation/get-all`),
        ]);
        setCropList(cropRes.data);
        setIrrigations(irrigRes.data);
      } catch (err) {
        setError(true);
        console.error(err);
      } finally {
        setLoading(false);
      }
    };
    fetchData();
  }, []);

  const handleChange = (e) => {
    const { name, value } = e.target;
    setForm((prev) => ({ ...prev, [name]: value }));
    setErrors((prev) => ({ ...prev, [name]: '' }));
  };

  const handleCoordinatesChange = (coords) => {
    setForm((prev) => ({ ...prev, coordinates: coords }));
    setErrors((prev) => ({ ...prev, coordinates: '' }));
  };

  const validate = () => {
    const newErrors = {};
    if (!form.farmName.trim()) newErrors.farmName = t('farm.required');
    if (!form.cropId) newErrors.cropId = t('farm.crop_required');
    if (!form.plantingDate) newErrors.plantingDate = t('farm.planting_required');
    if (!form.coordinates || !form.coordinates.length)
      newErrors.coordinates = t('farm.coordinates_required');
    setErrors(newErrors);
    return Object.keys(newErrors).length === 0;
  };

  const handleSubmit = async (e) => {
    e.preventDefault();
    if (!validate()) return;

    try {
          setLoading(true);
      const payload = {
        farmName: form.farmName,
        farmDescription: form.farmDescription || null,
        farmArea: form.farmArea || null,
        irrigationId: form.irrigationId ? Number(form.irrigationId) : null,
        latitude: form.latitude || null,
        longitude: form.longitude || null,
        coordinates: JSON.stringify(form.coordinates),
        parcels: [
          {
            parcelId: farm.parcels[0].parcelId,
            cropParcels: [
              {
                cropId: Number(form.cropId),
                plantingDate: form.plantingDate,
                harvestingDate: form.harvestingDate || null,
              },
            ],
          },
        ],
      };

      await api.patch(`/farms/${farm.farmId}`, payload);

      Swal.fire({
        icon: 'success',
        title: t('alert.updated') || 'Updated!',
        text: t('alert.farm_updated') || 'The farm has been updated successfully.',
        timer: 1500,
        showConfirmButton: false,
      });

      onUpdated();
      setEditMode(false);
      onClose();
    } catch (err) {
      console.error(err);
      Swal.fire({
        icon: 'error',
        title: t('alert.error') || 'Error',
        text: t('alert.update_failed') || 'Failed to update the farm.',
      });
    } finally {
    setLoading(false); // stop loading
  }
  };

  if (!open) return null;

  return (
    <div className="fixed inset-0 bg-black bg-opacity-50 flex items-center justify-center z-[10000] mt-12">
      <div
        className={`bg-white rounded-xl shadow-lg p-6 w-[95%] max-w-3xl max-h-[90vh] overflow-y-auto ${
          i18n.language === 'ar' ? 'rtl text-right' : 'ltr text-left'
        }`}
      >
        <h2 className="text-lg font-semibold mb-4">{t('farmDetails.update_farm')}</h2>

        <form onSubmit={handleSubmit} className="space-y-4">
          <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
            {/* Farm Name */}
            <div>
              <label className="block text-gray-700 text-sm font-medium mb-1">
                {t('farmInfo.field')} <span className="text-red-600">*</span>
              </label>
              <input
                type="text"
                name="farmName"
                className="w-full border rounded p-2"
                value={form.farmName}
                onChange={handleChange}
              />
              {errors.farmName && <p className="text-red-500 text-xs mt-1">{errors.farmName}</p>}
            </div>

            {/* Farm Area */}
            <div>
              <label className="block text-gray-700 text-sm font-medium mb-1">
                {t('farmInfo.area')}
              </label>
              <input
                type="number"
                name="farmArea"
                className="w-full border rounded p-2"
                value={form.farmArea}
                onChange={handleChange}
              />
            </div>
            {/* Map */}
            <div className="md:col-span-2">
              <label className="block text-gray-700 text-sm font-medium mb-1">
                {t('location')} <span className="text-red-600">*</span>
              </label>

              <div className="w-full h-64 border rounded">
                <div className="w-full h-64 border rounded">
                  <EditFarmMap
                    // key={farm?.farmId}
                    initialCoordinates={form.coordinates}
                    setCoordinates={(coords) =>
                      setForm((prev) => ({ ...prev, coordinates: coords }))
                    }
                    editable={editMode}
                  />
                </div>
              </div>

              {errors.coordinates && (
                <p className="text-red-500 text-xs mt-1">{errors.coordinates}</p>
              )}

              {/* Show the Edit button only when not in edit mode */}
              {!editMode && (
                <button
                  type="button"
                  className="mt-2 bg-blue-500 text-white px-3 py-1 rounded"
                  onClick={() => setEditMode(true)} // enable edit mode
                >
                  {t('farmDetails.update_farm_location')}
                </button>
              )}
            </div>

            {/* Irrigation Type */}
            <div className={`${editMode ? 'mt-10' : ''}`}>
              <label className="block text-gray-700 text-sm font-medium mb-1">
                {t('prediction.irrigation')}
              </label>
              <select
                name="irrigationId"
                className="w-full border rounded p-2"
                value={form.irrigationId}
                onChange={handleChange}
              >
                <option value="">{t('prediction.select')}</option>
                {irrigations.map((irrig) => (
                  <option key={irrig.irrigationId} value={irrig.irrigationId}>
                    {i18n.language === 'ar'
                      ? irrig.irrigationNameAr
                      : i18n.language === 'fr'
                        ? irrig.irrigationNameFr
                        : irrig.irrigationName}
                  </option>
                ))}
              </select>
            </div>

            {/* Crop */}
            <div className={`${editMode ? 'mt-10' : ''}`}>
              <label className="block text-gray-700 text-sm font-medium mb-1">
                {t('cropParcel.crop')} <span className="text-red-600">*</span>
              </label>
              <select
                name="cropId"
                className="w-full border rounded p-2"
                value={form.cropId}
                onChange={handleChange}
              >
                <option value="">{t('prediction.select')}</option>
                {cropList.map((crop) => (
                  <option key={crop.cropId} value={crop.cropId}>
                    {i18n.language === 'ar'
                      ? crop.cropNameAr
                      : i18n.language === 'fr'
                        ? crop.cropNameFr
                        : crop.cropName}
                  </option>
                ))}
              </select>
              {errors.cropId && <p className="text-red-500 text-xs mt-1">{errors.cropId}</p>}
            </div>

            {/* Planting Date */}
            <div>
              <label className="block text-gray-700 text-sm font-medium mb-1">
                {t('cropParcel.plantingDate')} <span className="text-red-600">*</span>
              </label>
              <input
                type="date"
                name="plantingDate"
                className="w-full border rounded p-2"
                value={form.plantingDate}
                onChange={handleChange}
              />
              {errors.plantingDate && (
                <p className="text-red-500 text-xs mt-1">{errors.plantingDate}</p>
              )}
            </div>

            {/* Harvesting Date */}
            <div>
              <label className="block text-gray-700 text-sm font-medium mb-1">
                {t('cropParcel.harvestingDate')}
              </label>
              <input
                type="date"
                name="harvestingDate"
                className="w-full border rounded p-2"
                value={form.harvestingDate}
                onChange={handleChange}
              />
            </div>

            {/* Farm Description */}
            <div className="md:col-span-2">
              <label className="block text-gray-700 text-sm font-medium mb-1">
                {t('farmInfo.description')}
              </label>
              <textarea
                name="farmDescription"
                className="w-full border rounded p-2"
                value={form.farmDescription}
                onChange={handleChange}
              />
            </div>
          </div>

          <div className="flex justify-end gap-2 mt-4">
            <button
              type="button"
              onClick={() => {
                onClose();
                setEditMode(false);
              }}
              className="bg-gray-300 px-4 py-2 rounded"
            >
              {t('Cancel')}
            </button>

           <button
  type="submit"
  className={`bg-ossGreen text-white px-4 py-2 rounded flex items-center justify-center ${
    loading ? 'opacity-50 cursor-not-allowed' : ''
  }`}
  disabled={loading} // prevent multiple submissions
>
  {loading ? (
    <svg
      className="animate-spin h-5 w-5 mr-2 text-white"
      xmlns="http://www.w3.org/2000/svg"
      fill="none"
      viewBox="0 0 24 24"
    >
      <circle
        className="opacity-25"
        cx="12"
        cy="12"
        r="10"
        stroke="currentColor"
        strokeWidth="4"
      ></circle>
      <path
        className="opacity-75"
        fill="currentColor"
        d="M4 12a8 8 0 018-8v8H4z"
      ></path>
    </svg>
  ) : null}
  {loading ? t('Saving...') : t('Save')}
</button>

          </div>
        </form>
      </div>
    </div>
  );
}
