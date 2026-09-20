import { useContext } from 'react';
import { WheatherContext } from './FarmSection';
import moment from 'moment';
import { useTranslation } from 'react-i18next';

export default function WeatherSidebar() {
  const { t } = useTranslation();
  const { isLoading, currentWeatherData, weatherData } = useContext(WheatherContext);

  return (
    <aside className="w-80 shrink-0 space-y-4 right-4 h-screen overflow-y-scroll bg-[#F9FBFB]">
      <div className="w-full px-4 py-2 ">
        {/* Page Header */}
        <div className="py-4 flex justify-between items-center">
          <h2 className="text-xl font-semibold">{t('weatherSidebar.title')}</h2>
        </div>

        <h5 className="font-medium mb-2">{t('weatherSidebar.todayForecast')}</h5>

        <div className="w-full mb-4">
          <div className="bg-white rounded-xl shadow p-4">
            {isLoading ? (
              <div className="flex justify-center py-10">{t('weatherSidebar.loading')}</div>
            ) : (
              <div className="flex flex-col lg:flex-row gap-6 p-4">
                {/* Current Weather */}
                <div className="flex-1 p-4 rounded-2xl shadow border bg-white">
                  <h5 className="text-center font-bold text-xl">
                    {moment(currentWeatherData.date).locale('en').format('dddd, D MMM')}
                  </h5>
                  <h6 className="text-center uppercase text-gray-500">
                    {currentWeatherData.description}
                  </h6>

                  <div className="flex items-center justify-center mt-3">
                    <img
                      src={`https://openweathermap.org/img/w/${currentWeatherData.icon}.png`}
                      alt="weather"
                      className="w-24"
                    />
                    <h2 className="text-6xl font-bold ml-2">
                      {parseFloat(currentWeatherData.temp).toFixed(0)}
                    </h2>
                    <span className="text-2xl ml-1">°C</span>
                  </div>

                  <div className="grid grid-cols-2 gap-2 text-sm mt-4">
                    <p>
                      {t('weatherSidebar.tempAvg')}:{' '}
                      {(
                        (Number(currentWeatherData.tempMax) + Number(currentWeatherData.tempMin)) /
                        2
                      )}{' '}
                      °C
                    </p>
                    <p>
                      {t('weatherSidebar.humidity')}: {currentWeatherData.humidity} %
                    </p>
                    <p>
                      {t('weatherSidebar.pressure')}: {currentWeatherData.pressure} Pa
                    </p>
                    <p>
                      {t('weatherSidebar.wind')}: {currentWeatherData.wind} Km/h
                    </p>
                    <p>
                      {t('weatherSidebar.rain')}: {currentWeatherData.rain ? currentWeatherData.rain : 0} mm
                    </p>
                  </div>
                </div>
              </div>
            )}
          </div>
        </div>

        <h5 className="font-medium mt-4 mb-2">{t('weatherSidebar.upcomingDays')}</h5>

        <div className="bg-white rounded-xl shadow p-4 ">
          <div>
            {weatherData &&
              weatherData.map((forecast, idx) => {
                let date = moment(forecast.date).locale('en').format('dddd, MMM D');
                return (
                  <div key={idx} className="p-2 border rounded-lg shadow-sm m-2">
                    <div className="flex flex-col items-center ">
                      <img
                        src={`https://openweathermap.org/img/w/${forecast.icon}.png`}
                        alt="icon"
                        className="w-12"
                      />
                    </div>
                    <h5 className="text-center font-bold text-xl">{date}</h5>
                    <p>
                      {t('weatherSidebar.temperature')}: {forecast.temp} °C
                    </p>
                    <p>
                      {t('weatherSidebar.max')}: {forecast.temp_max} °C
                    </p>
                    <p>
                      {t('weatherSidebar.min')}: {forecast.temp_min} °C
                    </p>
                    <p>
                      {t('weatherSidebar.humidity')}: {forecast.humidity}%
                    </p>
                    <p>
                      {t('weatherSidebar.wind')}: {forecast.wind} km/h
                    </p>
                  </div>
                );
              })}
          </div>
        </div>
      </div>
    </aside>
  );
}
