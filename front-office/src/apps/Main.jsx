import { useContext, useEffect, useState } from 'react';
import { Box, Typography, Divider, Menu, MenuItem, ListItemIcon } from '@mui/material';
import LogoutIcon from '@mui/icons-material/Logout';
import { CircleUserRound, ScanEye, OctagonAlert, SquareKanban } from 'lucide-react';

import asa1 from '../assets/ASA1.png';
import en from '../assets/au-logo-white-color-en.png';
import gmespng from '../assets/GMESPNG.png';
import union from '../assets/LOGOUNIONEUROPEENE blanc.png';
import oss from '../assets/ossLogo.png';
import whiteFarmBot from '../assets/whiteFarmBot.png';
import { Outlet, useLocation, useNavigate, useParams } from 'react-router-dom';
import { useTranslation } from 'react-i18next';
import LanguageSelector from '@/components/common/LanguageSelector';
import {
  Dialog,
  DialogBackdrop,
  DialogPanel,
  DialogTitle,
  TransitionChild,
} from '@headlessui/react';

import { CiMenuBurger } from 'react-icons/ci';
import { IoIosCloseCircle } from 'react-icons/io';
import { WheatherContext } from '@/pages/Home/sections/FarmSection';
import { IoOpenOutline } from 'react-icons/io5';
import api, { API_URL } from '@/constants/api';
export default function Main({ user, setUser, setOpenDrawer, openDrawer }) {
  const { farmId } = useParams();
  const navigate = useNavigate();
  const { pathname } = useLocation();

  const [anchorEl, setAnchorEl] = useState(null);
  const menuOpen = Boolean(anchorEl);
  const [mobileMenuOpen, setMobileMenuOpen] = useState(false);
  const [open, setOpen] = useState(false);

  const { t, i18n } = useTranslation();

  const handleMenuClick = (event) => {
    setAnchorEl(event.currentTarget);
  };
  // Weather states
  const [coord, setCoord] = useState(null);
  const [currentWeatherData, setCurrentWeatherData] = useState({});
  const [weatherData, setWeatherData] = useState([]);
  const [isLoading, setIsLoading] = useState(true);

  // Fetch farm coordinates
  useEffect(() => {
    const fetchFarmData = async () => {
      if (!farmId) return;
      try {
        const farmData = await api.get(`/farms/get-one/${farmId}`);
        setCoord({
          lat: Number(farmData.data.latitude),
          lon: Number(farmData.data.longitude),
        });
      } catch (err) {
        console.error('Error fetching farm:', err);
      }
    };
    fetchFarmData();
  }, [farmId]);

  // Fetch current weather + forecast
  useEffect(() => {
    if (!coord) return;

    const fetchWeather = async () => {
      try {
        // Current weather
        const currentRes = await api.post(`/weathers`, {
          type: 'day',
          lat: coord.lat,
          lon: coord.lon,
        });
        const data = currentRes.data;

        const today = {
          city: data.name,
          wind: data.wind.speed,
          windDirection: data.wind.deg,
          date: new Date(data.dt * 1000),
          temp: data.main.feels_like.toFixed(1),
          tempMax: data.main.temp_max.toFixed(1),
          tempMin: data.main.temp_min.toFixed(1),
          main: data.weather[0].main,
          description: data.weather[0].description,
          icon: data.weather[0].icon,
          humidity: data.main.humidity,
          pressure: data.main.pressure,
          visibility: data.visibility,
          rain: data.rain?.['1h'] || 0,
        };
        setCurrentWeatherData(today);

        // Forecast
        const forecastRes = await api.post(`/weathers`, {
          type: 'forecast',
          lat: coord.lat,
          lon: coord.lon,
        });

        const listForecast = forecastRes.data.list || [];
        const days = [];

        for (let i = 0; i < listForecast.length; i += 8) {
          const temp = {
            date: new Date(listForecast[i + 5]?.dt_txt || listForecast[i].dt_txt),
            temp: listForecast[i].main.feels_like.toFixed(0),
            temp_max: listForecast[i].main.temp_max.toFixed(0),
            temp_min: listForecast[i].main.temp_min.toFixed(0),
            humidity: listForecast[i].main.humidity,
            wind: listForecast[i].wind.speed,
            pressure: listForecast[i].main.pressure,
            main: listForecast[i].weather[0].main,
            description:
              listForecast[i + 3]?.weather[0].description || listForecast[i].weather[0].description,
            icon: listForecast[i].weather[0].icon,
          };
          days.push(temp);
        }

        setWeatherData(days);
      } catch (err) {
        console.error('Error fetching weather:', err);
      } finally {
        setIsLoading(false);
      }
    };

    fetchWeather();
  }, [coord]);

  const handleMenuClose = () => {
    setAnchorEl(null);
  };

  const changeLanguage = (lng) => {
    i18n.changeLanguage(lng);
    if (lng === 'ar') {
      document.body.dir = 'rtl';
    } else {
      document.body.dir = 'ltr';
    }
  };

  return (
    <div className="min-h-screen bg-[#F9FBFB] text-gray-900 flex flex-col">
      {/* NAVBAR */}
      <nav className="fixed top-0 left-0 w-full z-50 bg-ossGreen border-b border-white/10">
        <div className="flex items-center justify-between h-16  md:px-6">
          <button
            onClick={() => setOpenDrawer(true)}
            className="p-2 text-white hover:text-gray-200 lg:hidden"
          >
            <IoOpenOutline className="w-6 h-6 text-white cursor-pointer " />
          </button>

          <div className="flex gap-10">
            <div className="hidden lg:flex items-center gap-2">
              <img src={whiteFarmBot} alt="OSS Logo" className="h-10 w-auto" />
            </div>
            <div className="flex items-center gap-1 bg-green-700 px-1 md:px-2 py-1 rounded-full">
              <button
                className={`flex px-1 md:px-3 py-2 md:py-2 gap-1 md:gap-1.5 rounded-full ${
                  i18n.language === 'ar' ? 'text-[13px]' : 'text-[9px]'
                } md:text-sm font-medium ${
                  pathname.includes('chat')
                    ? 'bg-yellow-400 text-black'
                    : 'text-white/70 hover:bg-white/10'
                } items-center`}
                onClick={() => navigate(`/${farmId}/chat`)}
              >
                <ScanEye className="w-3 h-3 md:w-5 md:h-5" /> {t('navbar.detection')}
              </button>

              <button
                className={`flex px-1 md:px-3 py-2 md:py-2 gap-1 md:gap-1.5 rounded-full ${
                  i18n.language === 'ar' ? 'text-[13px]' : 'text-[9px]'
                } md:text-sm ${
                  pathname.includes('prediction')
                    ? 'bg-yellow-400 text-black'
                    : 'text-white/70 hover:bg-white/10'
                } items-center`}
                onClick={() => navigate(`/${farmId}/prediction`)}
              >
                <SquareKanban className="w-3 h-3 md:w-5 md:h-5" /> {t('navbar.prediction')}
              </button>

              <button
                className={`flex px-1 md:px-3 py-2 md:py-2 gap-1 md:gap-1.5 rounded-full ${
                  i18n.language === 'ar' ? 'text-[13px]' : 'text-[9px]'
                } md:text-sm ${
                  pathname.includes('recommendation')
                    ? 'bg-yellow-400 text-black'
                    : 'text-white/70 hover:bg-white/10'
                } items-center`}
                onClick={() => navigate(`/${farmId}/recommendation`)}
              >
                <OctagonAlert className="w-3 h-3 md:w-5 md:h-5" /> {t('navbar.recommendation')}
              </button>
            </div>
          </div>

          <div className="flex gap-6 items-center">
            {/* Language Switcher */}
            <div className="hidden lg:block">
              <LanguageSelector />
            </div>

            <div className="lg:hidden mx-2 lg:mx-0">
              <CiMenuBurger
                onClick={() => setOpen(true)}
                className="w-6 h-6 text-white cursor-pointer"
              />
            </div>

            {/* Logos */}

            <div className="hidden lg:flex items-center gap-10">
              <div className='text-center'>

              <img src={oss} alt="sponsor-union" className="md:h-5 h-2 object-contain" />
              </div>
              <div className='flex items-center gap-3'>

              <img src={gmespng} alt="sponsor-gmes" className="sm:h-5 h-2 object-contain" />
              <img src={en} alt="sponsor-en" className="md:h-5 h-2 object-contain" />
              <img src={asa1} alt="sponsor-asa1" className="md:h-5 h-2  object-contain" />
              <img src={union} alt="sponsor-union" className="md:h-5 h-2 object-contain" />
              </div>
            </div>

            {/* User Menu */}
            <div className="hidden lg:flex items-center gap-2 text-white/80">
              <span className="hidden md:block text-sm">{user?.fullName || t('common.user')}</span>
              <img
                src={
                  user.profileImageUrl
                    ? API_URL + user.profileImageUrl
                    : 'https://static.vecteezy.com/system/resources/previews/008/442/086/non_2x/illustration-of-human-icon-user-symbol-icon-modern-design-on-blank-background-free-vector.jpg'
                }
                alt="user"
                className="w-8 h-8 rounded-full cursor-pointer"
                onClick={handleMenuClick}
              />
              <Menu
                anchorEl={anchorEl}
                open={menuOpen}
                onClose={handleMenuClose}
                anchorOrigin={{ vertical: 'bottom', horizontal: 'right' }}
                transformOrigin={{ vertical: 'top', horizontal: 'right' }}
              >
                <Box sx={{ px: 4, py: 4, textAlign: 'center' }}>
                  <div className="flex items-center gap-2 justify-center">
                    <Typography variant="h5" fontWeight="bold" sx={{ mb: 1 }}>
                      {user?.fullName || t('common.user')}
                    </Typography>
                    <Typography variant="body1" color="text.secondary" sx={{ fontSize: '1rem' }}>
                      {'('} {user?.role} {')'}
                    </Typography>
                  </div>
                  <Typography variant="body1" color="text.secondary" sx={{ fontSize: '1rem' }}>
                    {user?.email}
                  </Typography>
                </Box>

                <Divider />

                <MenuItem onClick={() => navigate('/profile')}>
                  <ListItemIcon>
                    <CircleUserRound fontSize="small" />
                  </ListItemIcon>
                  {t('common.profile')}
                </MenuItem>

                <MenuItem
                  onClick={() => {
                    localStorage.clear();
                    setUser(null);
                    navigate('/');
                  }}
                >
                  <ListItemIcon>
                    <LogoutIcon
                      fontSize="small"
                      style={{ transform: i18n.language === 'ar' ? 'scaleX(-1)' : 'none' }}
                    />
                  </ListItemIcon>
                  {t('common.logout')}
                </MenuItem>

                <Divider />

                {/* Language Switcher inside Menu */}
                <Box sx={{ display: 'flex', flexDirection: 'column', px: 2, py: 1 }}>
                  <Typography variant="subtitle2" sx={{ mb: 1 }}>
                    🌍 {t('common.language')}
                  </Typography>
                  <div className="flex flex-col gap-1">
                    <button
                      className="px-3 py-1 rounded bg-gray-100 hover:bg-gray-200 text-sm text-left"
                      onClick={() => changeLanguage('en')}
                    >
                      🇺🇸 English
                    </button>
                    <button
                      className="px-3 py-1 rounded bg-gray-100 hover:bg-gray-200 text-sm text-left"
                      onClick={() => changeLanguage('fr')}
                    >
                      🇫🇷 Français
                    </button>
                    <button
                      className="px-3 py-1 rounded bg-gray-100 hover:bg-gray-200 text-sm text-left"
                      onClick={() => changeLanguage('ar')}
                    >
                      🇹🇳 العربية
                    </button>
                  </div>
                </Box>
              </Menu>
            </div>
          </div>
        </div>
      </nav>
      <div>
        {/* Mobile Drawer */}
        <Dialog open={open} onClose={() => setOpen(false)} className="lg:hidden relative z-50">
          <DialogBackdrop className="fixed inset-0 bg-black/50" />
          <div className="fixed inset-0 flex justify-end">
            <DialogPanel className="w-3/4 max-w-xs bg-white h-full flex flex-col shadow-xl">
              {/* Drawer Header: Language selector left, close right */}
              <div className="flex items-center justify-between px-4 pb-4 border-b border-gray-200 mt-4">
                {/* Language Selector as green select */}
                <h6 className="text-xl text-green-700">{t('weatherSidebar.title')}</h6>

                {/* <LanguageSelector /> */}
                {/* Close Button */}
                <button
                  onClick={() => setOpen(false)}
                  className="text-ossGreen hover:text-ossGreen focus:outline-none"
                >
                  <IoIosCloseCircle className="w-8 h-8" />
                </button>
              </div>

              {/* Menu Buttons */}

              <div className="w-full max-w-xs p-4 mt-2 overflow-y-auto">
                {/* Today's Weather */}
                <h6 className="mb-2">*{t('weatherSidebar.todayForecast')}</h6>

                {currentWeatherData && !isLoading && (
                  <div className="flex flex-col space-y-2 bg-ossGreen text-white p-3 rounded-lg shadow-md mb-4 text-sm">
                    {/* Date */}
                    <div className="flex justify-between items-center gap-2">
                      <span className="font-semibold text-base whitespace-nowrap">
                        {currentWeatherData.date.toLocaleDateString('en-US', {
                          weekday: 'long',
                          day: 'numeric',
                          month: 'short',
                        })}
                      </span>

                      <img
                        src={`https://openweathermap.org/img/w/${currentWeatherData.icon}.png`}
                        alt="weather"
                        className="w-8 h-8 mr-3"
                      />
                    </div>

                    <div className="grid grid-cols-2 gap-2 text-xs">
                      <div>
                        {t('weatherSidebar.tempAvg')}:{' '}
                        {currentWeatherData.tempMoy ?? currentWeatherData.temp}°C
                      </div>
                      <div>
                        {t('weatherSidebar.humidity')}: {currentWeatherData.humidity}%
                      </div>
                      <div>
                        {t('weatherSidebar.pressure')}: {currentWeatherData.pressure} Pa
                      </div>
                      <div>
                        {t('weatherSidebar.wind')}: {currentWeatherData.wind} Km/h
                      </div>
                      <div>
                        {t('weatherSidebar.rain')}: {currentWeatherData.rain ?? 0} mm
                      </div>
                    </div>
                  </div>
                )}
                <h6 className=" mt-4 mb-2">*{t('weatherSidebar.upcomingDays')}</h6>

                {/* Forecast */}
                <div className="flex flex-col space-y-2 bg-white p-4 rounded-xl shadow-md">
                  {!isLoading && weatherData.length > 0 ? (
                    weatherData.map((day, index) => (
                      <div
                        key={index}
                        className="flex flex-col gap-2 bg-green-50 p-3 rounded-md shadow-sm"
                      >
                        {/* Day & Icon */}
                        <div className="flex items-center justify-between">
                          <span className="font-semibold">
                            {day.date.toLocaleDateString('en-US', {
                              weekday: 'short',
                              day: 'numeric',
                              month: 'short',
                            })}
                          </span>
                          {day.icon && (
                            <img
                              src={`https://openweathermap.org/img/w/${day.icon}.png`}
                              alt="weather icon"
                              className="w-8 h-8"
                            />
                          )}
                        </div>

                        {/* Info in two columns */}
                        <div className="grid grid-cols-2 gap-2 text-xs text-gray-700">
                          <div>
                            {' '}
                            {t('weatherSidebar.max')}: {day.tempMax ?? day.temp_max}°C
                          </div>
                          <div>
                            {t('weatherSidebar.min')}: {day.tempMin ?? day.temp_min}°C
                          </div>
                          <div>
                            {t('weatherSidebar.humidity')}: {day.humidity}%
                          </div>
                          <div>
                            {t('weatherSidebar.wind')}: {Math.floor(day.wind)} km/h
                          </div>
                          {/* <div>Pression: {day.pressure} Pa</div> */}
                        </div>
                        <div className=" text-xs text-gray-700">
                          {t('weatherSidebar.temperature')}: {day.temp}°C
                        </div>
                      </div>
                    ))
                  ) : (
                    <div>Loading forecast...</div>
                  )}
                </div>
              </div>

              {/* Logos at Bottom */}
            </DialogPanel>
          </div>
        </Dialog>
      </div>
      <Outlet />
    </div>
  );
}
