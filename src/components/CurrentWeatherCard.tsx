import React from "react";
import { Wind, Droplets, CloudRain, Star, ShieldAlert, Heart } from "lucide-react";
import { City, WeatherData } from "../types";
import { getWeatherDetails, formatDate } from "../utils";

interface CurrentWeatherCardProps {
  city: City;
  weatherData: WeatherData;
  isFavorite: boolean;
  onToggleFavorite: () => void;
}

export default function CurrentWeatherCard({
  city,
  weatherData,
  isFavorite,
  onToggleFavorite,
}: CurrentWeatherCardProps) {
  const current = weatherData.current;
  const isDay = current.is_day === 1;
  const weatherDetails = getWeatherDetails(current.weather_code, isDay);
  const WeatherIcon = weatherDetails.icon;

  // Find today's min and max from forecast
  const todayMax = weatherData.daily.temperature_2m_max[0];
  const todayMin = weatherData.daily.temperature_2m_min[0];

  return (
    <div
      id="current-weather-card"
      className={`relative overflow-hidden rounded-2xl border ${weatherDetails.borderColor} shadow-2xl bg-gradient-to-br ${weatherDetails.bgColor} text-white p-6 md:p-8 transition-all duration-500`}
    >
      {/* Decorative Blur Accent */}
      <div className="absolute -right-12 -top-12 w-48 h-48 bg-white/10 rounded-full blur-2xl pointer-events-none"></div>

      <div className="flex justify-between items-start relative z-10">
        <div>
          <div className="flex items-center space-x-1 text-xs md:text-sm font-mono tracking-wider opacity-85 uppercase">
            <span>Current Conditions</span>
            <span>•</span>
            <span>{formatDate(new Date().toISOString(), "full")}</span>
          </div>
          <h2 id="current-city-name" className="text-2xl md:text-4xl font-sans font-bold tracking-tight mt-1">
            {city.name}
          </h2>
          <p id="current-country-name" className="text-sm md:text-base opacity-90 font-sans mt-0.5">
            {city.admin1 ? `${city.admin1}, ` : ""}{city.country || city.country_code}
          </p>
        </div>

        <button
          id="favorite-toggle-btn"
          onClick={onToggleFavorite}
          className="p-3 bg-white/10 hover:bg-white/20 active:scale-95 border border-white/15 rounded-xl transition-all shadow-md group"
          title={isFavorite ? "Remove from favorites" : "Save to favorites"}
        >
          <Heart
            className={`h-5 w-5 transition-transform group-hover:scale-110 ${
              isFavorite ? "fill-rose-500 text-rose-500" : "text-white"
            }`}
          />
        </button>
      </div>

      <div className="mt-8 flex flex-col md:flex-row items-center justify-between gap-6 relative z-10">
        <div className="flex items-center space-x-5 md:space-x-8">
          <div className="p-4 bg-white/10 backdrop-blur-md border border-white/20 rounded-2xl shadow-inner">
            <WeatherIcon className={`h-16 w-16 ${weatherDetails.iconColor} animate-pulse`} />
          </div>
          <div>
            <div className="flex items-start">
              <span id="current-temp" className="text-5xl md:text-7xl font-sans font-extrabold tracking-tighter">
                {Math.round(current.temperature_2m)}
              </span>
              <span className="text-2xl md:text-4xl font-sans font-semibold mt-1">°C</span>
            </div>
            <p id="current-desc" className="text-lg md:text-xl font-sans font-medium capitalize opacity-90 mt-1">
              {weatherDetails.description}
            </p>
          </div>
        </div>

        <div className="w-full md:w-auto bg-slate-900/45 backdrop-blur-md rounded-2xl p-4 border border-white/10 flex flex-row md:flex-col justify-around gap-4 md:min-w-[180px] shadow-lg">
          <div className="text-center md:text-left">
            <p className="text-xs font-mono opacity-80 uppercase tracking-wide">Feels Like</p>
            <p id="apparent-temp" className="text-lg md:text-2xl font-sans font-bold">
              {Math.round(current.apparent_temperature)}°C
            </p>
          </div>
          <div className="h-8 w-px bg-white/15 md:hidden"></div>
          <div className="text-center md:text-left">
            <p className="text-xs font-mono opacity-80 uppercase tracking-wide">Day's Range</p>
            <p id="temp-range" className="text-sm md:text-lg font-sans font-semibold">
              H: {Math.round(todayMax)}°C <span className="opacity-60 font-normal">L: {Math.round(todayMin)}°C</span>
            </p>
          </div>
        </div>
      </div>

      {/* Weather Metrics Grid */}
      <div id="weather-metrics-grid" className="grid grid-cols-3 gap-3 md:gap-4 mt-8 pt-6 border-t border-white/15 relative z-10">
        <div className="bg-white/10 rounded-xl p-3 text-center border border-white/5 shadow-sm">
          <div className="flex justify-center mb-1 text-sky-200">
            <Droplets className="h-5 w-5" />
          </div>
          <span className="block text-xs font-mono opacity-85 uppercase">Humidity</span>
          <span id="humidity-metric" className="text-sm md:text-lg font-sans font-bold mt-0.5 block">
            {current.relative_humidity_2m}%
          </span>
        </div>

        <div className="bg-white/10 rounded-xl p-3 text-center border border-white/5 shadow-sm">
          <div className="flex justify-center mb-1 text-emerald-200">
            <Wind className="h-5 w-5" />
          </div>
          <span className="block text-xs font-mono opacity-85 uppercase">Wind Speed</span>
          <span id="wind-metric" className="text-sm md:text-lg font-sans font-bold mt-0.5 block">
            {current.wind_speed_10m} <span className="text-xs font-normal">km/h</span>
          </span>
        </div>

        <div className="bg-white/10 rounded-xl p-3 text-center border border-white/5 shadow-sm">
          <div className="flex justify-center mb-1 text-blue-200">
            <CloudRain className="h-5 w-5" />
          </div>
          <span className="block text-xs font-mono opacity-85 uppercase">Precip.</span>
          <span id="precipitation-metric" className="text-sm md:text-lg font-sans font-bold mt-0.5 block">
            {current.precipitation} <span className="text-xs font-normal">mm</span>
          </span>
        </div>
      </div>
    </div>
  );
}
