import React, { useState } from "react";
import { Sunrise, Sunset, ShieldAlert, Wind, CloudRain, Sun, HelpCircle } from "lucide-react";
import { WeatherData } from "../types";
import { getWeatherDetails, formatDate } from "../utils";

interface ForecastCardProps {
  weatherData: WeatherData;
}

export default function ForecastCard({ weatherData }: ForecastCardProps) {
  const [selectedDayIdx, setSelectedDayIdx] = useState<number>(0);
  const daily = weatherData.daily;

  // Selected Day Details
  const selectedDate = daily.time[selectedDayIdx];
  const selectedWeatherCode = daily.weather_code[selectedDayIdx];
  const selectedMaxTemp = daily.temperature_2m_max[selectedDayIdx];
  const selectedMinTemp = daily.temperature_2m_min[selectedDayIdx];
  const selectedSunrise = daily.sunrise[selectedDayIdx];
  const selectedSunset = daily.sunset[selectedDayIdx];
  const selectedUv = daily.uv_index_max[selectedDayIdx];
  const selectedRain = daily.precipitation_sum[selectedDayIdx];
  const selectedWind = daily.wind_speed_10m_max[selectedDayIdx];

  const weatherDetails = getWeatherDetails(selectedWeatherCode, true);
  const SelectedIcon = weatherDetails.icon;

  // Utility to format sunrise/sunset time beautifully
  const formatTimeStr = (isoStr: string) => {
    try {
      const date = new Date(isoStr);
      if (isNaN(date.getTime())) return isoStr.substring(11, 16);
      return date.toLocaleTimeString("en-US", { hour: "numeric", minute: "2-digit" });
    } catch (e) {
      return isoStr;
    }
  };

  return (
    <div id="forecast-section" className="bg-slate-800/60 border border-slate-700/70 rounded-2xl p-5 md:p-6 shadow-xl backdrop-blur-sm">
      <div className="flex items-center justify-between mb-5">
        <h3 className="text-lg md:text-xl font-sans font-bold text-slate-100 flex items-center">
          <Sun className="h-5 w-5 mr-2 text-indigo-400" />
          7-Day Weather Intelligence
        </h3>
        <p className="text-xs font-mono text-slate-400">Click a day to view extra metrics</p>
      </div>

      {/* 7 Daily Columns */}
      <div id="forecast-days-grid" className="grid grid-cols-4 sm:grid-cols-7 gap-2 md:gap-3 overflow-x-auto pb-2">
        {daily.time.map((time, idx) => {
          const isSelected = selectedDayIdx === idx;
          const details = getWeatherDetails(daily.weather_code[idx], true);
          const Icon = details.icon;

          return (
            <button
              key={time}
              id={`forecast-day-btn-${idx}`}
              onClick={() => setSelectedDayIdx(idx)}
              className={`flex flex-col items-center p-3 rounded-xl border transition-all duration-300 text-center flex-shrink-0 group ${
                isSelected
                  ? "bg-indigo-600 border-indigo-400 text-white shadow-lg scale-105"
                  : "bg-slate-800 border-slate-700 text-slate-300 hover:bg-slate-700/50 hover:border-slate-600"
              }`}
            >
              <span className="text-xs font-semibold tracking-wide uppercase opacity-90 block">
                {idx === 0 ? "Today" : formatDate(time, "weekday")}
              </span>
              <span className="text-[10px] font-mono tracking-wider opacity-60 block mt-0.5">
                {formatDate(time, "short")}
              </span>

              <div className="my-3.5 p-1.5 rounded-lg bg-slate-900/25 border border-white/5 group-hover:scale-110 transition-transform">
                <Icon className={`h-6 w-6 ${isSelected ? "text-white" : details.iconColor}`} />
              </div>

              <div className="font-sans text-xs md:text-sm font-bold block">
                {Math.round(daily.temperature_2m_max[idx])}°
              </div>
              <div className="font-sans text-[10px] md:text-xs opacity-60 block">
                {Math.round(daily.temperature_2m_min[idx])}°
              </div>

              {daily.precipitation_sum[idx] > 0 && (
                <span className="mt-1.5 text-[9px] font-semibold text-blue-300 flex items-center justify-center">
                  <CloudRain className="h-2.5 w-2.5 mr-0.5" />
                  {daily.precipitation_sum[idx].toFixed(1)}m
                </span>
              )}
            </button>
          );
        })}
      </div>

      {/* Interactive Daily Details Expanded Drawer */}
      <div
        id="forecast-details-panel"
        className="mt-6 p-4 rounded-xl border border-slate-700/50 bg-slate-900/40 grid grid-cols-2 sm:grid-cols-4 gap-4 animate-fadeIn transition-all duration-300"
      >
        <div className="col-span-2 sm:col-span-4 flex items-center space-x-3 pb-2 border-b border-slate-800">
          <div className="p-1.5 bg-slate-800 border border-slate-700 rounded-lg">
            <SelectedIcon className={`h-5 w-5 ${weatherDetails.iconColor}`} />
          </div>
          <div>
            <h4 className="text-sm font-sans font-bold text-slate-200">
              {selectedDayIdx === 0 ? "Today's Forecast Details" : `${formatDate(selectedDate, "full")} Details`}
            </h4>
            <p className="text-xs text-slate-400 capitalize">{weatherDetails.description}</p>
          </div>
        </div>

        <div className="p-3 bg-slate-800/30 rounded-lg border border-slate-800 flex items-center space-x-3">
          <Sunrise className="h-5 w-5 text-amber-400 flex-shrink-0" />
          <div>
            <span className="block text-[10px] font-mono text-slate-400 uppercase tracking-wide">Sunrise</span>
            <span id="detail-sunrise" className="text-xs font-semibold text-slate-200">
              {formatTimeStr(selectedSunrise)}
            </span>
          </div>
        </div>

        <div className="p-3 bg-slate-800/30 rounded-lg border border-slate-800 flex items-center space-x-3">
          <Sunset className="h-5 w-5 text-orange-400 flex-shrink-0" />
          <div>
            <span className="block text-[10px] font-mono text-slate-400 uppercase tracking-wide">Sunset</span>
            <span id="detail-sunset" className="text-xs font-semibold text-slate-200">
              {formatTimeStr(selectedSunset)}
            </span>
          </div>
        </div>

        <div className="p-3 bg-slate-800/30 rounded-lg border border-slate-800 flex items-center space-x-3">
          <ShieldAlert className="h-5 w-5 text-rose-400 flex-shrink-0" />
          <div>
            <span className="block text-[10px] font-mono text-slate-400 uppercase tracking-wide">Max UV Index</span>
            <span id="detail-uv" className={`text-xs font-semibold ${selectedUv > 7 ? "text-rose-400" : selectedUv > 4 ? "text-amber-400" : "text-emerald-400"}`}>
              {selectedUv} ({selectedUv > 7 ? "Very High" : selectedUv > 4 ? "Moderate" : "Low"})
            </span>
          </div>
        </div>

        <div className="p-3 bg-slate-800/30 rounded-lg border border-slate-800 flex items-center space-x-3">
          <Wind className="h-5 w-5 text-emerald-400 flex-shrink-0" />
          <div>
            <span className="block text-[10px] font-mono text-slate-400 uppercase tracking-wide">Max Wind</span>
            <span id="detail-wind" className="text-xs font-semibold text-slate-200">
              {selectedWind} km/h
            </span>
          </div>
        </div>
      </div>
    </div>
  );
}
