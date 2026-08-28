import { useState, useRef, useEffect, useContext } from 'react';
import { FolderPlus, Folder, LandPlot } from 'lucide-react';
import { CiMenuBurger } from 'react-icons/ci';
import { IoIosCloseCircle } from 'react-icons/io';
import { Outlet, useLocation, useNavigate, useParams } from 'react-router-dom';
import { userContext } from '@/Routes';

import { useTranslation } from 'react-i18next';
import { BsThreeDotsVertical } from 'react-icons/bs';
import logo from '../../../public/images/favi.png';
import {
  Dialog,
  DialogBackdrop,
  DialogPanel,
  DialogTitle,
  TransitionChild,
} from '@headlessui/react';
import UpdateFarmModal from './views/UpdateFarmModal';
import { createContext } from 'react';
export const FarmContext = createContext();
import LogoutIcon from '@mui/icons-material/Logout';

import asa1 from '../../assets/ASA1.png';
import en from '../../assets/au-logo-white-color-en.png';
import gmespng from '../../assets/GMESPNG.png';
import union from '../../assets/LOGOUNIONEUROPEENE blanc.png';
import oss from '../../assets/ossLogo.png';
import api, { API_URL } from '@/constants/api';
export default function HomeScreen({ setOpenDrawer, openDrawer }) {
  const { user, setUser } = useContext(userContext);
  const { farmId } = useParams();
  const { pathname } = useLocation();
  const [activeFarm, setActiveFarm] = useState(farmId);
  const [farmsArray, setFarms] = useState([]);
  const [refreshFarms, setRefreshFarms] = useState(false);
  const [selectedFarm, setSelectedFarm] = useState(null);
  const [showUpdateModal, setShowUpdateModal] = useState(false);

  const [openMenu, setOpenMenu] = useState(null);


  const menuRef = useRef(null);

  const handleMenuToggle = (farmId, e) => {
    e.stopPropagation(); // prevent farm button click
    setOpenMenu(openMenu === farmId ? null : farmId);
  };

  const handleUpdate = (farmId, e) => {
    e.stopPropagation();
    const farmToEdit = farmsArray.find((f) => f.farmId === farmId);
    setSelectedFarm(farmToEdit);
    setShowUpdateModal(true);
    setOpenMenu(null);
  };

  const handleDelete = async (farmId, e) => {
    e.stopPropagation();

    const confirmed = await Swal.fire({
      title: t('confirm.delete_title') || 'Are you sure?',
      text: t('confirm.delete_text') || 'This action cannot be undone!',
      icon: 'warning',
      showCancelButton: true,
      confirmButtonColor: '#d33',
      cancelButtonColor: '#3085d6',
      confirmButtonText: t('common.delete') || 'Delete',
      cancelButtonText: t('Cancel') || 'Cancel',
    });

    if (!confirmed.isConfirmed) return;

    try {
      const res = await api.delete(`/farms/${farmId}`);
      console.log('Delete response:', res); // ✅ check what the API returns

      Swal.fire({
        icon: 'success',
        title: t('alert.deleted') || 'Deleted!',
        text: t('alert.farm_deleted') || 'The farm has been deleted successfully.',
        timer: 1500,
        showConfirmButton: false,
      });

      setOpenMenu(null);
      setRefreshFarms((prev) => !prev);
    } catch (err) {
      console.error('Delete failed:', err);
      Swal.fire({
        icon: 'error',
        title: t('alert.error') || 'Error!',
        text: t('alert.delete_failed') || 'Failed to delete the farm.',
      });
    }
  };

  const navigate = useNavigate();
  const { t, i18n } = useTranslation(); // i18n hook

  const folderColors = ['#F59E0B', '#14B8A6', '#EC4899', '#3B82F6'];

  useEffect(() => {
    if (farmId) setActiveFarm(farmId);
  }, [pathname]);

  useEffect(() => {
    if (user)
      api.get(`/farms/get-farms-user/${user?.userId}`).then((res) => {
        setFarms(res.data);
        if (!activeFarm) setActiveFarm(res.data[0]?.farmId);
      });
  }, [user, refreshFarms]);
  useEffect(() => {
    const handleClickOutside = (e) => {
      if (menuRef.current && !menuRef.current.contains(e.target)) {
        setOpenMenu(null);
      }
    };
    document.addEventListener('click', handleClickOutside);
    return () => document.removeEventListener('click', handleClickOutside);
  }, []);

  useEffect(() => {
    if (activeFarm) {
      if (pathname.includes('chat')) navigate(`/${activeFarm}/chat`);
      else if (pathname.includes('prediction')) navigate(`/${activeFarm}/prediction`);
      else if (pathname.includes('recommendation')) navigate(`/${activeFarm}/recommendation`);
      else if (pathname === '/') navigate(`/${activeFarm}/chat`);
    }
  }, [activeFarm, pathname]);

  useEffect(() => {
    if (farmId) setActiveFarm(farmId);
  }, [pathname]);

  useEffect(() => {
    if (user)
      api.get(`/farms/get-farms-user/${user?.userId}`).then((res) => {
        setFarms(res.data);
        if (!activeFarm) setActiveFarm(res.data[0]?.farmId);
      });
  }, [user]);

  useEffect(() => {
    if (activeFarm) {
      if (pathname.includes('chat')) navigate(`/${activeFarm}/chat`);
      else if (pathname.includes('prediction')) navigate(`/${activeFarm}/prediction`);
      else if (pathname.includes('recommendation')) navigate(`/${activeFarm}/recommendation`);
      else if (pathname === '/') navigate(`/${activeFarm}/chat`);
    }
  }, [activeFarm, pathname]);
  const changeLanguage = (lng) => {
    i18n.changeLanguage(lng);
    if (lng === 'ar') {
      document.body.dir = 'rtl';
    } else {
      document.body.dir = 'ltr';
    }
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
    <div>
      <Dialog open={openDrawer} onClose={() => setOpenDrawer(false)} className=" relative z-50">
        <DialogBackdrop className="fixed inset-0 bg-black/50" />
        <div className="fixed inset-0 flex ">
          <DialogPanel className="w-3/4 max-w-xs bg-white h-full flex flex-col shadow-xl">
            {/* Drawer Header: Language selector left, close right */}
            <div className="flex items-center justify-between px-4 pb-2 border-b border-gray-200 mt-2">
              {/* Language Selector as green select */}
              <div className="flex items-center gap-2">
                <img src={logo} alt="OSS Logo" className="h-10 w-auto" />
              </div>

              {/* <LanguageSelector /> */}
              {/* Close Button */}
              <button
                onClick={() => setOpenDrawer(false)}
                className="text-ossGreen hover:text-ossGreen focus:outline-none"
              >
                <IoIosCloseCircle className="w-8 h-8" />
              </button>
            </div>
            <div className="p-3 mx-4 border-b ">
              <button
                className="w-full flex items-center justify-center gap-2 rounded-lg bg-ossGreen text-white py-2 text-sm"
                onClick={() => navigate('/account-setup')}
              >
                <FolderPlus className="w-4 h-4" /> {t('home.new_project')}
              </button>
            </div>

            <div className="flex-1 overflow-y-auto p-3 mb-12">
              <div className="mt-3 text-xs font-semibold text-gray-500 uppercase">
                {t('home.farms')}
              </div>

              <div className="mt-2 space-y-2">
                {farmsArray?.map((farm, index) => (
                  <button
                    key={farm.farmId}
                    onClick={() => {
                      setActiveFarm(farm.farmId);
                      setOpenDrawer(false);
                    }}
                    className={`w-full text-left rounded-lg relative border p-4 text-sm shadow-sm transition ${
                      activeFarm === farm.farmId
                        ? 'border-gray-800 bg-gray-100'
                        : 'hover:bg-gray-50'
                    }`}
                  >
                    {/* Three Dots Icon */}
                    <div
                      className={`absolute top-3 ${i18n.language === 'ar' ? 'left-2' : 'right-2'}`}
                      ref={menuRef}
                    >
                      <BsThreeDotsVertical
                        onClick={(e) => handleMenuToggle(farm.farmId, e)}
                        className="cursor-pointer text-gray-600 hover:text-gray-900"
                      />

                      {/* Dropdown Menu */}
                      {openMenu === farm.farmId && (
                        <div
                          className={`absolute mt-1 w-28 bg-white border border-gray-200 rounded-lg shadow-md z-50 ${
                            i18n.language === 'ar' ? 'left-0' : 'right-0'
                          }`}
                          onClick={(e) => e.stopPropagation()}
                        >
                          <button
                            onClick={(e) => handleUpdate(farm.farmId, e)}
                            className="block w-full text-left px-3 py-2 text-sm hover:bg-gray-100"
                          >
                            {t('common.update')}
                          </button>
                          <button
                            onClick={(e) => handleDelete(farm.farmId, e)}
                            className="block w-full text-left px-3 py-2 text-sm text-red-600 hover:bg-gray-100"
                          >
                            {t('common.delete')}
                          </button>
                        </div>
                      )}
                    </div>

                    <div className="flex items-center justify-between">
                      <div className="flex items-center gap-2">
                        <Folder
                          className="w-5 h-5 text-transparent"
                          fill={folderColors[index % folderColors.length]}
                        />
                        <span className="font-medium text-gray-800">{farm.farmName}</span>
                      </div>
                    </div>

                    <div className="mt-3 flex flex-wrap gap-2 text-xs">
                      <span className="flex items-center gap-1 rounded-lg border px-2 py-1 text-gray-600">
                        🌱 {farm?.parcels[0]?.cropParcels[0]?.crop?.cropName || t('home.no_crop')}
                      </span>
                      <span className="flex items-center gap-1 rounded-lg border px-2 py-1 text-gray-600">
                        <LandPlot className="w-3 h-3" /> {farm?.farmArea} {t('home.hectares')}
                      </span>
                    </div>
                  </button>
                ))}
              </div>
            </div>

            {/* Menu Buttons */}
            <div className="p-3 mx-2">
              <select
                className="bg-gray-100 w-full rounded-full text-gray-700 text-sm p-2  focus:outline-none"
                value={i18n.language}
                onChange={(e) => changeLanguage(e.target.value)}
              >
                <option
                  value="en"
                  className={`${i18n.language === 'en' ? 'bg-ossGreen text-white' : 'bg-white text-ossGreen'}`}
                >
                  🇺🇸 English
                </option>
                <option
                  value="fr"
                  className={`${i18n.language === 'fr' ? 'bg-ossGreen text-white' : 'bg-white text-ossGreen'}`}
                >
                  🇫🇷 Français
                </option>
                <option
                  value="ar"
                  className={`${i18n.language === 'ar' ? 'bg-ossGreen text-white' : 'bg-white text-ossGreen'}`}
                >
                  🇹🇳 العربية
                </option>
              </select>
            </div>
            {/* Logos at Bottom */}
            <div className="border-t border-gray-200">
              {/* Profile Row */}
              <div className="mx-4">
                <div
                  className="w-full bg-green-100 flex gap-2 items-center px-3 py-1 cursor-pointer rounded-full mt-3"
                  onClick={() => navigate('/profile')}
                >
                  {/* Column 1: Photo */}
                  <div className="flex-shrink-0">
                    <img
                      src={
                        user.profileImageUrl
                          ? API_URL + user.profileImageUrl
                          : 'https://static.vecteezy.com/system/resources/previews/008/442/086/non_2x/illustration-of-human-icon-user-symbol-icon-modern-design-on-blank-background-free-vector.jpg'
                      }
                      alt="profile"
                      className="w-8 h-8 rounded-full object-cover"
                    />
                  </div>

                  {/* Column 2: Name & Role */}
                  <div className="ml-3 flex flex-col">
                    <span className="text-sm font-medium text-gray-800">{user?.fullName}</span>
                    <span className="text-xs text-green-700">
                      {' '}
                      {t(`profileSetup.roles.${user?.role}.title`)}
                    </span>
                  </div>
                </div>
                {/* Logout Button */}
                <button
                  onClick={() => {
                    localStorage.clear();
                    setUser(null);
                    navigate('/');
                  }}
                  className="w-full flex items-center gap-2 px-3 bg-gray-100  py-2 text-gray-700 rounded-full mt-2 hover:text-gray-900 hover:bg-gray-50 transition"
                >
                  <LogoutIcon
                    fontSize="small"
                    style={{ transform: i18n.language === 'ar' ? 'scaleX(-1)' : 'none' }}
                  />
                  {t('common.logout')}
                </button>
              </div>

              {/* Partners Logos */}
              <div className="bg-ossGreen py-4 flex flex-wrap justify-center gap-3 mt-3">
                <img src={union} alt="union" className="h-4 object-contain" />
                <img src={oss} alt="oss" className="h-4 object-contain" />
                <img src={gmespng} alt="gmes" className="h-4 object-contain" />
                <img src={en} alt="en" className="h-4 object-contain" />
                <img src={asa1} alt="asa1" className="h-4 object-contain" />
              </div>
            </div>
          </DialogPanel>
        </div>
      </Dialog>

      <div
        className={`min-h-screen text-gray-900 fixed w-screen ${i18n.language === 'ar' ? 'rtl' : 'ltr'} bg-[#F9FBFB]`}
      >
        {/* CONTENT */}

        <div className="flex flex-1 pt-20 px-2 md:px-4 lg:px-6 gap-4 h-screen">
          <aside className="hidden lg:flex flex-col w-72 shrink-0 rounded-xl bg-white border border-[#EFF0F2] h-screen">
            {/* Fixed top button */}
            <div className="p-3 border-b">
              <button
                className="w-full flex items-center justify-center gap-2 rounded-lg bg-ossGreen text-white py-2 text-sm"
                onClick={() => navigate('/account-setup')}
              >
                <FolderPlus className="w-4 h-4" /> {t('home.new_project')}
              </button>
            </div>

            {/* Scrollable content */}
            <div className="flex-1 overflow-y-auto p-3 mb-12">
              <div className="mt-3 text-xs font-semibold text-gray-500 uppercase">
                {t('home.farms')}
              </div>

              <div className="mt-2 space-y-2">
                {farmsArray?.map((farm, index) => (
                  <button
                    key={farm.farmId}
                    onClick={() => setActiveFarm(farm.farmId)}
                    className={`w-full text-left rounded-lg relative border p-4 text-sm shadow-sm transition ${
                      activeFarm === farm.farmId
                        ? 'border-gray-800 bg-gray-100'
                        : 'hover:bg-gray-50'
                    }`}
                  >
                    {/* Three Dots Icon */}
                    <div
                      className={`absolute top-3 ${i18n.language === 'ar' ? 'left-2' : 'right-2'}`}
                      ref={menuRef}
                    >
                      <BsThreeDotsVertical
                        onClick={(e) => handleMenuToggle(farm.farmId, e)}
                        className="cursor-pointer text-gray-600 hover:text-gray-900"
                      />

                      {/* Dropdown Menu */}
                      {openMenu === farm.farmId && (
                        <div
                          className={`absolute mt-1 w-28 bg-white border border-gray-200 rounded-lg shadow-md z-50 ${
                            i18n.language === 'ar' ? 'left-0' : 'right-0'
                          }`}
                          onClick={(e) => e.stopPropagation()}
                        >
                          <button
                            onClick={(e) => handleUpdate(farm.farmId, e)}
                            className="block w-full text-left px-3 py-2 text-sm hover:bg-gray-100"
                          >
                            {t('common.update')}
                          </button>
                          <button
                            onClick={(e) => handleDelete(farm.farmId, e)}
                            className="block w-full text-left px-3 py-2 text-sm text-red-600 hover:bg-gray-100"
                          >
                            {t('common.delete')}
                          </button>
                        </div>
                      )}
                    </div>

                    <div className="flex items-center justify-between">
                      <div className="flex items-center gap-2">
                        <Folder
                          className="w-5 h-5 text-transparent"
                          fill={folderColors[index % folderColors.length]}
                        />
                        <span className="font-medium text-gray-800">{farm.farmName}</span>
                      </div>
                    </div>

                    <div className="mt-3 flex flex-wrap gap-2 text-xs">
                      <span className="flex items-center gap-1 rounded-lg border px-2 py-1 text-gray-600">
                        🌱 {farm?.parcels[0]?.cropParcels[0]?.crop?.cropName || t('home.no_crop')}
                      </span>
                      <span className="flex items-center gap-1 rounded-lg border px-2 py-1 text-gray-600">
                        <LandPlot className="w-3 h-3" /> {farm?.farmArea} {t('home.hectares')}
                      </span>
                    </div>
                  </button>
                ))}
              </div>
            </div>
          </aside>
          <UpdateFarmModal
            open={showUpdateModal}
            onClose={() => setShowUpdateModal(false)}
            farm={selectedFarm}
            onUpdated={() => setRefreshFarms((p) => !p)}
          />
          <FarmContext.Provider value={{ refreshFarms }}>
            <Outlet />
          </FarmContext.Provider>
        </div>
      </div>
    </div>
  );
}
