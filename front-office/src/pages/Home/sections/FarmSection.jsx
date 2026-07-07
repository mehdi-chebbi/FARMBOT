import React, { useContext, useState, useEffect, createContext } from 'react';
import {
  LayoutDashboard,
  FolderPlus,
  Map,
  FileText,
  ShieldCheck,
  Image as ImageIcon,
  AudioLines,
  Paperclip,
  ArrowUp,
  Bell,
  Droplet,
  Activity,
  Folder,
  MapPin,
  TreePine,
  LandPlot,
  ScanEye,
  OctagonAlert,
  SquareKanban,
  ThumbsUp,
  ThumbsDown,
} from 'lucide-react';
import { Outlet, useParams } from 'react-router-dom';
import RightSection from './WeatherSidebar';
import axios from 'axios';
import api from '@/constants/api';

export const WheatherContext = createContext();
function FarmSection() {
  const [activeFarm, setActiveFarm] = useState('Farm Saida');
  const { farmId } = useParams();
  const farms = ['Farm Saida', 'Farm Mabrouka', 'Farm Kairouan', 'Farm Olive'];
  const folderColors = ['#F59E0B', '#14B8A6', '#EC4899', '#3B82F6'];

  const [coord, setCoord] = useState(null);
  const [weatherData, setWeatherData] = useState([]);
  const [isLoading, setIsLoading] = useState(true);
  const [currentWeatherData, setCurrentWeatherData] = useState({});
  const [todayWeatherForecast, setTodayWeatherForecast] = useState([]);



  useEffect(() => {
    const fetchFarmData = async()=>{ 
    
    if(farmId){
    const farmData= await api.get(`/farms/get-one/${farmId}`)
    
    setCoord({ lat: Number(farmData.data.latitude), lon: Number(farmData.data.longitude) })
    
    }}
    fetchFarmData()
  }, [farmId]);
  useEffect(() => {
    const weather = () => {
       api
        .post(`/weathers`, {
          type: 'day',
          lat: coord.lat,
          lon: coord.lon,
        })

        .then((response) => {
          var today = {};
          let weatherData = response.data;
          

          today.city = weatherData?.name;
          today.wind = weatherData?.wind.speed;
          today.windDirection = weatherData?.wind.deg;
          today.date = new Date(weatherData?.dt * 1000);
          today.temp = weatherData?.main.feels_like.toFixed(1);
          today.tempMax = weatherData?.main.temp_max.toFixed(1);
          today.tempMin = weatherData?.main.temp_min.toFixed(1);
          today.main = weatherData?.weather[0].main;
          today.description = weatherData.weather[0].description;
          today.icon = weatherData.weather[0].icon;
          today.humidity = weatherData.main.humidity;
          today.pressure = weatherData.main.pressure;
          today.visibility = weatherData.visibility;
          if (typeof weatherData.rain !== 'undefined') {
            today.rain = weatherData.rain['1h'];
          }
          setCurrentWeatherData(today);
        })
        .catch(function (error) {
          console.log(error);
        });
    };

    const weatherForecast =  () => {
      let data = {
        type: 'forecast',
        lat: coord.lat,
        lon: coord.lon,
      };
       api
        .post(`/weathers`, data)
        .then((response) => {
          

          let weatherData = response.data;
          let listForecast = weatherData?.list;
          let days = [];
          for (let i = 0; i < listForecast.length; i += 8) {
            var temp = {};
            temp.date = new Date(listForecast[i + 5].dt_txt);
            temp.temp = listForecast[i].main.feels_like.toFixed(0);
            temp.temp_max = listForecast[i].main.temp_max.toFixed(0);
            temp.temp_min = listForecast[i].main.temp_min.toFixed(0);
            temp.humidity = listForecast[i].main.humidity;
            temp.pressure = listForecast[i].main.pressure;
            temp.wind = listForecast[i].wind.speed;
            temp.main = listForecast[i].weather[0].main;
            temp.description = listForecast[i + 3].weather[0].description;
            temp.icon = listForecast[i].weather[0].icon;
            days.push(temp);
          }
          setWeatherData(days);
          setTodayWeatherForecast(listForecast.slice(0, 4));
        })
        .catch(function (error) {
          console.log(error);
        })
        .finally(() =>
          setTimeout(() => {
            setIsLoading(false);
          }, 1500)
        );
    };
    if (coord?.lat && coord?.lon) {
      weather();
      weatherForecast();
    }
  }, [coord?.lat, coord?.lon]);

  return (
    <div className="flex h-screen w-screen">
      <WheatherContext.Provider value={{ isLoading, currentWeatherData, weatherData,todayWeatherForecast }}>
        <main className="flex-1 flex flex-col space-y-4 ">
          {/* CARDS */}
          {/* <div className="sm:grid sm:grid-cols-1 md:grid-cols-3 gap-3 flex md:flex-2 p-4 flex-row">
          <div className="rounded-xl bg-white p-4 shadow-sm">
            <div className="md:flex items-start gap-3 ">
              <FileText className="w-5 h-5 text-blue-600" />
              <div>
                <div className="md:font-semibold font-normal">Early Blight Analysis</div>
                <div className="text-xs text-gray-500 hidden md:block">
                  AI-powered visual diagnosis with 85% confidence
                </div>
              </div>
            </div>
          </div>
          <div className="rounded-xl bg-white p-4 shadow-sm">
            <div className="md:flex items-start gap-3">
              <Map className="w-5 h-5 text-green-600" />
              <div>
                <div className="md:font-semibold font-normal  ">Annotated Disease Map</div>
                <div className="text-xs text-gray-500 hidden md:block">
                  Highlighted affected areas on your plant
                </div>
              </div>
            </div>
          </div>
          <div className="rounded-xl bg-white p-4 shadow-sm">
            <div className="md:flex items-start gap-3">
              <ShieldCheck className="w-5 h-5 text-purple-600" />
              <div>
                <div className="md:font-semibold font-normal">Early Blight Treatment Guide</div>
                <div className="text-xs text-gray-500 hidden md:block">Fungicide options and application</div>
              </div>
            </div>
          </div>
        </div> */}

          {/* {Views and Outlets} */}
          <Outlet />
        </main>
        <aside className="hidden xl:block w-80 ">
          <RightSection />
        </aside>
      </WheatherContext.Provider>
    </div>
  );
}

export default FarmSection;
