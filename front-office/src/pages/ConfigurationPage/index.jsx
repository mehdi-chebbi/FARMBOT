import React, { useEffect, useState, useContext } from 'react';
import Switch from '../../components/ui/Switch';
import axios from 'axios';
import {
  Database,
  LandPlot,
  MapPin,
  MapPinned,
  MoveLeft,
  MoveRight,
  Plus,
  Droplets,
  Crop,
  Trash,
  Bug,
  Goal,
} from 'lucide-react';
import Swal from 'sweetalert2';
import withReactContent from 'sweetalert2-react-content';
import { useNavigate } from 'react-router-dom';
import { userContext } from '@/Routes';
import { getMe } from '@/api/auth';
import { useTranslation } from 'react-i18next';
import api from '@/constants/api';
const MySwal = withReactContent(Swal);
const ConfigurationPage = () => {
  const { t, i18n } = useTranslation();
  const { user, setUser } = useContext(userContext);
  // const [diseases, setDiseases] = useState([]);
  const [cropDiseases, setCropDiseases] = useState([]);
  const [goals, setGoals] = useState([]);
  const [selectedDiseases, setSelectedDiseases] = useState([]);
  const [selectedGoals, setSelectedGoals] = useState([]);
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState(null);
  const [showConfetti, setShowConfetti] = useState(false);
  const navigate = useNavigate();

  const farms = JSON.parse(localStorage.getItem('farms') || '[]');
  const activeFarm = farms[0]; // or whichever farm index you want
  const activeParcel = activeFarm?.parcels?.[0]; // or whichever parcel index
  const selectedCropId = activeParcel?.cropId;
  console.log(farms,"farms");
  
  useEffect(() => {
    fetchData();
  }, []);
  useEffect(() => {
    const fetchDiseasesByCrop = async () => {
      if (!selectedCropId) return;
      try {
        setLoading(true);
        const res = await api.get(`/disease-crops/by-crop/${selectedCropId}`);
        const diseasesList = res.data.map((dc) => ({
          diseaseId: dc.diseaseId,
          diseaseName: dc.Disease?.diseaseName,
          diseaseNameAr: dc.Disease?.diseaseNameAr,
          diseaseNameFr: dc.Disease?.diseaseNameFr,
        }));
        setCropDiseases(diseasesList);
      } catch (err) {
        setError('Failed to fetch diseases 😢');
      } finally {
        setLoading(false);
      }
    };

    fetchDiseasesByCrop();
  }, [selectedCropId]);

  const fetchData = async () => {
    try {
      setLoading(true);
      const [diseasesRes, goalsRes] = await Promise.all([
        api.get(`/diseases/get-all`),
        api.get(`/goals/get-all`),
      ]);
      // setDiseases(diseasesRes.data);
      setGoals(goalsRes.data);
    } catch {
      setError('Failed to fetch data 😢');
    } finally {
      setLoading(false);
    }
  };

  const handleContinue = async () => {
    const profile = localStorage.getItem('profileSetup');
    if (profile && !user.fullName) {
      const { fullName, selectedRole, organization } = JSON.parse(profile);
      await api.patch(`/users/update-user/${user?.userId}`, {
        fullName,
        role: selectedRole,
        organization,
      });
    }

    const coordinates = JSON.parse(localStorage.getItem('coordinates') || '[]');
    const rawFarms = JSON.parse(localStorage.getItem('farms') || '[]');

    const farmsToSend = rawFarms.map((farm, index) => ({
      farmName: farm.farmName || `Farm ${index + 1}`,
      farmDescription: farm.description || 'No description',
      farmArea: farm.totalHectares || '0',
      irrigationId: +farm.irrigationType || null,
      smartIrregation: farm.irrigationDescription ? true : false,
      latitude: coordinates[0]?.[0]?.toString() || '',
      longitude: coordinates[0]?.[1]?.toString() || '',
      coordinates: JSON.stringify(coordinates),
      mapLink: '',
      parcels: [
        {
          cropParcels:
            farm.parcels?.map((p) => ({
              cropId: Number(p.cropId),
              plantingDate: new Date(p.plantingDate).toISOString(),
              harvestingDate: p.harvestingDate ? new Date(p.harvestingDate).toISOString() : null,
            })) || [],
        },
      ],
    }));
console.log(farmsToSend,"farmstosend");

    const farmsData = await api.post(`/farms/create-many`, farmsToSend, {
      headers: { Authorization: `Bearer ${localStorage.getItem('token')}` },
    });

    setUser(await getMe());
    if (farmsData.status === 201) {
      localStorage.removeItem('farms');
      localStorage.removeItem('profileSetup');
      localStorage.removeItem('coordinates');
      navigate('/', { state: { showConfetti: true } });

      setShowConfetti(true);
      MySwal.fire({
        title: (
          <p className="text-green-600 text-lg font-bold">
            {' '}
            {t('configurationPage.congrats', 'Congrats!')}
          </p>
        ),
        html: (
          <p className="text-gray-800">
            {' '}
            {t('configurationPage.farmCreated', 'Your farm has been created successfully.')}
          </p>
        ),
        icon: 'success',
        timer: 3000,
        confirmButtonText: t('configurationPage.ok', 'OK'),
        background: '#f0fdf4',
        iconColor: '#16a34a',
        didClose: () => setShowConfetti(false),
        customClass: {
          popup: 'rounded-2xl shadow-lg p-6',
          title: 'text-2xl',
          htmlContainer: 'text-center text-sm mt-2',
          confirmButton: 'bg-green-600 hover:bg-green-700 text-white px-4 py-2 rounded-lg mt-4',
        },
      });
    } else {
      Swal.fire({
        icon: 'error',
        title: t('configurationPage.errorTitle', 'Oops!'),
        text: t('configurationPage.errorText', 'Something went wrong, please try again.'),
        confirmButtonText: t('configurationPage.ok', 'OK'),
      });
    }
  };
  const getDiseaseLabel = (disease) => {
    if (i18n.language === 'ar') return disease.diseaseNameAr || disease.diseaseName;
    if (i18n.language === 'fr') return disease.diseaseNameFr || disease.diseaseName;
    return disease.diseaseName;
  };

  const handleGoBack = () => navigate('/account-setup/crop-parcels');

  const handleCheckboxDiseasesChange = (diseaseId) => {
    setSelectedDiseases((prev) =>
      prev.includes(diseaseId) ? prev.filter((id) => id !== diseaseId) : [...prev, diseaseId]
    );
  };

  const handleCheckboxGoalsChange = (goalId) => {
    setSelectedGoals((prev) =>
      prev.includes(goalId) ? prev.filter((id) => id !== goalId) : [...prev, goalId]
    );
  };

  return (
    <div className="w-full lg:w-1/2 bg-white rounded-[24px] lg:ml-6 p-3 lg:p-6 flex flex-col">
      <div className="flex-1 overflow-y-auto scrollbar-hide px-4">
        <div className="mb-6">
          <h2 className="text-sm sm:text-md lg:text-xl font-bold text-[#111827] mb-2">
            {t('configurationPage.title')}
          </h2>
          <p className="text-xs sm:text-sm text-[#374151]">{t('configurationPage.description')}</p>
        </div>

        <div className="flex flex-col my-5 bg-gray-50 p-3 border border-gray-200 rounded-xl">
          <div className="flex gap-3 justify-center items-center mb-3">
            <Bug className="w-5 h-5" />
            <div>
              <p className="text-sm">{t('configurationPage.commonDiseases')}</p>
              <p className="text-xs text-gray-600">{t('configurationPage.commonDiseasesDesc')}</p>
            </div>
          </div>
          <div className="grid grid-cols-3 gap-4">
            {cropDiseases.map((disease, i) => (
              <div
                key={disease.diseaseId || i}
                className="flex items-center justify-between gap-2 text-gray-900 hover:text-red-600 bg-white hover:bg-gray-100 border border-gray-200 font-medium rounded-lg text-sm px-3 py-3.5"
              >
                <label htmlFor={`checkbox-${i}`} className="text-gray-700 text-xs">
                  {getDiseaseLabel(disease)}
                </label>
                <input
                  id={`checkbox-${i}`}
                  type="checkbox"
                  checked={selectedDiseases.includes(disease.diseaseId)}
                  onChange={() => handleCheckboxDiseasesChange(disease.diseaseId)}
                  className="h-4 w-4 rounded border-gray-300 text-blue-600 focus:ring-blue-500"
                />
              </div>
            ))}
          </div>
        </div>

        {/* <div className="flex flex-col my-5 bg-gray-50 p-3 border border-gray-200 rounded-xl">
          <div className="flex gap-3 justify-center items-center mb-3">
            <Goal className="w-5 h-5" />
            <div>
              <p className="text-sm">{t('configurationPage.farmGoals')}</p>
              <p className="text-xs text-gray-600">{t('configurationPage.farmGoalsDesc')}</p>
            </div>
          </div>
          <div className="grid grid-cols-3 gap-4">
            {goals.map((goal, i) => (
              <div
                key={goal.goalId || i}
                className="flex items-center justify-between gap-2 text-gray-900 hover:text-red-600 bg-white hover:bg-gray-100 border border-gray-200 font-medium rounded-lg text-sm px-3 py-3.5"
              >
                <label htmlFor={`goal-${i}`} className="text-gray-700 text-xs">
                  {goal.goalName}
                </label>
                <input
                  id={`goal-${i}`}
                  type="checkbox"
                  checked={selectedGoals.includes(goal.goalId)}
                  onChange={() => handleCheckboxGoalsChange(goal.goalId)}
                  className="h-4 w-4 rounded border-gray-300 text-blue-600 focus:ring-blue-500"
                />
              </div>
            ))}
          </div>
        </div> */}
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
          {t('configurationPage.goBack')}
        </button>
        <button
          onClick={handleContinue}
          className="w-full flex bg-ossGreen text-sm items-center justify-center gap-5 text-white rounded-lg py-3 hover:bg-green-700 transition"
        >
          {t('configurationPage.continue')}{' '}
          <MoveRight
            className="w-6 h-6"
            style={{ transform: i18n.language === 'ar' ? 'scaleX(-1)' : 'none' }}
          />
        </button>
      </div>
    </div>
  );
};

export default ConfigurationPage;
